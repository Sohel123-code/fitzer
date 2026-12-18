import { useEffect } from 'react'
import { BMIProvider } from './BMIContext'
import { useAuth } from './useAuth'
import { AuthProvider } from './AuthContext'
import { accountRedirect } from './navigation'

const authCallback =
  /access_token=|error_description=/.test(location.hash) ||
  new URLSearchParams(location.search).has('code')

function AccountGate({ access, children }) {
  const { user, loading, signingOut } = useAuth()
  const entry = access === 'home' && authCallback ? 'login' : access
  const redirect = loading || signingOut ? null : accountRedirect(entry, user)

  useEffect(() => {
    if (redirect) location.replace(redirect)
  }, [redirect])

  if (signingOut) return null
  if (redirect || (loading && access !== 'home' && access !== 'public')) {
    return (
      <div className="session-status" role="status">
        Authenticating athlete session...
      </div>
    )
  }
  return children
}

export default function App({ access, children }) {
  return (
    <AuthProvider>
      <AccountGate access={access}>
        <BMIProvider>{children}</BMIProvider>
      </AccountGate>
    </AuthProvider>
  )
}
