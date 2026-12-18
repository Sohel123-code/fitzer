import { useState } from 'react'
import {
  ArrowRight,
  AtSign,
  Cloud,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Target,
  User,
} from 'lucide-react'
import Header from './Header'
import { isValidEmail } from './lib/email'
import { useAuth } from './useAuth'
import './login.css'

function AccountField({ label, icon, children, ...input }) {
  const Icon = icon
  return (
    <div className="login-field">
      <label htmlFor={input.id}>{label}</label>
      <div className="login-input">
        <Icon size={18} aria-hidden="true" />
        <input name={input.id} {...input} />
        {children}
      </div>
    </div>
  )
}

function LoginArtwork() {
  return (
    <figure className="login-art">
      <div className="login-art-photo" aria-hidden="true">
        <div className="login-weights" />
      </div>
      <blockquote>
        “No great thing is <span>created suddenly.”</span>
      </blockquote>
      <figcaption>Epictetus</figcaption>
    </figure>
  )
}

export default function Login() {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [pending, setPending] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const signingUp = mode === 'signup'
  const loading = pending !== null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setPending('email')

    try {
      const address = email.trim().toLowerCase()
      if (!isValidEmail(address)) {
        setError('Enter a valid email address, such as you@example.com.')
        return
      }
      if (!signingUp) {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter both email and password.')
        }
        await signIn(address, password)
      } else {
        if (!email.trim() || !password.trim() || !name.trim()) {
          throw new Error('Please fill in your name, email, and password.')
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.')
        }
        const result = await signUp(address, password, name.trim(), username.trim())
        setSuccess(
          result.session
            ? 'Account created! Setting up your athletic profile...'
            : 'Check your email to confirm your account before signing in.',
        )
      }
    } catch (err) {
      let msg = err.message || 'Authentication failed. Please check your credentials.'
      if (err.code === 'email_not_confirmed') {
        msg = 'Confirm your email using the link in your inbox, then sign in.'
      } else if (msg.includes('Invalid login credentials')) {
        msg = 'Invalid email or password. Please try again or create an account.'
      } else if (msg.includes('User already registered')) {
        msg = 'An account with this email already exists. Please sign in.'
      }
      setError(msg)
    } finally {
      setPending(null)
    }
  }

  const handleGoogleLogin = async () => {
    setError('')
    setSuccess('')
    setPending('google')
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(
        err.message?.startsWith('Google sign-in')
          ? err.message
          : 'Unable to sign in with Google. Please try again.',
      )
      setPending(null)
    }
  }

  function switchMode() {
    setMode(signingUp ? 'signin' : 'signup')
    setError('')
    setSuccess('')
    setShowPassword(false)
    setPassword('')
  }

  const PasswordIcon = showPassword ? EyeOff : Eye
  const submitLabel = signingUp ? 'Create account' : 'Sign in'
  const pendingLabel = signingUp ? 'Creating account…' : 'Signing in…'

  return (
    <>
      <Header />
      <main className="login-page">
        <div className="login-layout">
          <div className="login-panel">
            <form className="login-form" aria-labelledby="login-title" onSubmit={handleSubmit}>
              <div className="login-heading">
                <h1 id="login-title">{signingUp ? 'Create your account' : 'Welcome back'}</h1>
                <p>
                  {signingUp ? 'Already have an account?' : 'New to Fitzer?'}{' '}
                  <button type="button" disabled={loading} onClick={switchMode}>
                    {signingUp ? 'Sign in' : 'Create an account'}
                  </button>
                </p>
              </div>

              {signingUp && (
                <div className="login-names">
                  <AccountField
                    id="name"
                    label="Full name"
                    icon={User}
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Johnson"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                  <AccountField
                    id="username"
                    label={
                      <>
                        Username <span>(optional)</span>
                      </>
                    }
                    icon={AtSign}
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    placeholder="alexj"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                  />
                </div>
              )}
              <AccountField
                id="email"
                label="Email address"
                icon={Mail}
                type="email"
                maxLength={254}
                autoComplete={signingUp ? 'email' : 'username'}
                autoCapitalize="none"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <AccountField
                id="password"
                label="Password"
                icon={LockKeyhole}
                type={showPassword ? 'text' : 'password'}
                autoComplete={signingUp ? 'new-password' : 'current-password'}
                placeholder={signingUp ? '6+ characters' : 'Enter password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              >
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <PasswordIcon size={18} aria-hidden="true" />
                </button>
              </AccountField>

              {error && (
                <p className="login-message" role="alert">
                  {error}
                </p>
              )}
              {success && (
                <p className="login-message" role="status">
                  {success}
                </p>
              )}

              <button type="submit" className="login-action login-submit" disabled={loading}>
                {pending === 'email' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {pendingLabel}
                  </>
                ) : (
                  <>
                    {submitLabel}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
              <div className="login-divider">or</div>
              <button
                type="button"
                className="login-action login-google"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                {pending === 'google' ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                {signingUp ? 'Sign up with Google' : 'Continue with Google'}
              </button>
            </form>
            <LoginArtwork />
          </div>

          <ul className="login-benefits" role="list">
            <li>
              <ShieldCheck size={17} />
              Secure sign-in
            </li>
            <li>
              <Cloud size={17} />
              Synced workouts and posture logs
            </li>
            <li>
              <Target size={17} />
              Saved diet goals and personal records
            </li>
          </ul>
        </div>
      </main>
    </>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
      />
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
      />
      <path
        fill="#FBBC05"
        d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.1-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.2c0 2.8.7 5.5 1.9 7.9l3.7-2.9c-.2-.7-.4-1.5-.4-2.3z"
      />
      <path
        fill="#34A853"
        d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16.5C3.7 20.9 7.5 23.5 12 23.5z"
      />
    </svg>
  )
}
