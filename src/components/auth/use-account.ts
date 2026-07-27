import { useContext } from 'react'
import { AccountContext } from './account-context'

export function useAccount() {
  const context = useContext(AccountContext)
  if (!context) throw new Error('AccountBoundary is missing')
  return context
}
