export function safeInternalDestination(value: unknown, fallback = '/app') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return fallback
  try {
    const base = new URL('https://artifact-academy.invalid')
    const destination = new URL(value, base)
    return destination.origin === base.origin
      ? `${destination.pathname}${destination.search}${destination.hash}`
      : fallback
  } catch {
    return fallback
  }
}

export function passwordValidationMessage(password: string) {
  if (password.length < 10) return 'Use at least 10 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least one letter and one number.'
  }
  return null
}

export function isGoogleAuthEnabled(value: unknown = import.meta.env.VITE_GOOGLE_AUTH_ENABLED) {
  return typeof value === 'string' && value.toLowerCase() === 'true'
}
