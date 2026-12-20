import { lazy, Suspense, useEffect } from 'react'
import { BMIProvider } from './BMIContext'
import { useAuth } from './useAuth'
import { AuthProvider } from './AuthContext'
import { accountRedirect } from './navigation'

const RecoveryLogin = lazy(() => import('./Login'))
const authCallback =
  /access_token=|error_description=/.test(location.hash) ||
  new URLSearchParams(location.search).has('code')

function AccountGate({ access, children }) {
  const { user, loading, signingOut, recovering } = useAuth()
  const entry = access === 'home' && authCallback ? 'login' : access
  const reset = recovering && (entry === 'login' || access === 'home')
  const redirect = loading || signingOut || reset ? null : accountRedirect(entry, user)

  useEffect(() => {
    if (redirect) location.replace(redirect)
  }, [redirect])

  if (signingOut) return null
  if (reset && access === 'home') {
    return (
      <Suspense fallback={null}>
        <RecoveryLogin />
      </Suspense>
    )
  }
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
    <AuthProvider publicVisit={!authCallback && (access === 'home' || access === 'public')}>
      <AccountGate access={access}>
        <BMIProvider>{children}</BMIProvider>
      </AccountGate>
    </AuthProvider>
  )
}
