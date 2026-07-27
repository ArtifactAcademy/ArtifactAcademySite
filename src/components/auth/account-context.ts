import { createContext } from 'react'
import type { StudentProfile } from '../../lib/services/types'

export interface AccountContextValue {
  profile: StudentProfile
  refreshProfile: () => Promise<StudentProfile>
  setProfile: (profile: StudentProfile) => void
}

export const AccountContext = createContext<AccountContextValue | null>(null)
