import type { User } from '@supabase/supabase-js'
import type { AuthService, AuthUser } from '../services/types'
import { safeInternalDestination } from '../auth'
import { getSupabaseClient } from './client'

function mapUser(user: User | null): AuthUser | null {
  if (!user?.email) return null
  return { id: user.id, email: user.email }
}

export function createSupabaseAuthService(): AuthService {
  const client = getSupabaseClient()

  return {
    async beginGoogleSignIn(destination) {
      const callbackUrl = new URL('/login', window.location.origin)
      callbackUrl.searchParams.set('oauth', 'google')
      callbackUrl.searchParams.set('from', safeInternalDestination(destination))
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl.toString(),
          scopes: 'openid email profile',
        },
      })
      if (error) throw error
    },

    async confirmPasswordRegistration(email, token) {
      const { data, error } = await client.auth.verifyOtp({ email, token, type: 'signup' })
      if (error) throw error
      const user = mapUser(data.user)
      if (!user) throw new Error('Email confirmation completed without an account.')
      return user
    },

    async handleCallback() {
      const callbackUrl = new URL(window.location.href)
      const code = callbackUrl.searchParams.get('code')
      const callbackError = callbackUrl.searchParams.get('error_description')
        ?? (callbackUrl.searchParams.has('error') ? 'Authentication could not be completed.' : null)
      if (!code && !callbackError) return

      const cleanCallbackUrl = () => {
        callbackUrl.searchParams.delete('code')
        callbackUrl.searchParams.delete('error')
        callbackUrl.searchParams.delete('error_code')
        callbackUrl.searchParams.delete('error_description')
        callbackUrl.searchParams.delete('recovery')
        window.history.replaceState(
          {},
          document.title,
          `${callbackUrl.pathname}${callbackUrl.search}`,
        )
      }

      if (callbackError) {
        cleanCallbackUrl()
        throw new Error('Sign-in was canceled or could not be completed. Please try again.')
      }

      try {
        const { error } = await client.auth.exchangeCodeForSession(code ?? '')
        if (error) throw error
      } finally {
        cleanCallbackUrl()
      }
    },

    async getCurrentUser() {
      const { data, error } = await client.auth.getUser()
      if (error) {
        if (error.name === 'AuthSessionMissingError') return null
        throw error
      }
      return mapUser(data.user)
    },

    onAuthStateChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        listener(mapUser(session?.user ?? null))
      })
      return () => data.subscription.unsubscribe()
    },

    async registerWithPassword({ email, fullName, password }) {
      const confirmationUrl = new URL('/app/profile', window.location.origin)
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: confirmationUrl.toString(),
        },
      })
      if (error) throw error
      return { confirmationRequired: !data.session }
    },

    async requestPasswordReset(email) {
      const resetUrl = new URL('/reset-password', window.location.origin)
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: resetUrl.toString(),
      })
      if (error) throw error
    },

    async resendPasswordRegistration(email) {
      const confirmationUrl = new URL('/app/profile', window.location.origin)
      const { error } = await client.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: confirmationUrl.toString() },
      })
      if (error) throw error
    },

    async sendLoginCode(email) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
        },
      })
      if (error) throw error
    },

    async sendRegistrationCode({ email, fullName }) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          data: { full_name: fullName },
          shouldCreateUser: true,
        },
      })
      if (error) throw error
    },

    async signInWithPassword(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
      const user = mapUser(data.user)
      if (!user) throw new Error('Sign-in completed without an account.')
      return user
    },

    async updatePassword(password) {
      const { error } = await client.auth.updateUser({ password })
      if (error) throw error
    },

    async verifyEmailCode(email, token) {
      const { data, error } = await client.auth.verifyOtp({
        email,
        token,
        type: 'email',
      })
      if (error) throw error
      const user = mapUser(data.user)
      if (!user) throw new Error('The verification code was accepted, but no account was returned.')
      return user
    },

    async signOut() {
      const { error } = await client.auth.signOut()
      if (error) throw error
    },
  }
}
