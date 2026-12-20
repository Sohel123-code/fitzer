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

const expired = /error_code=otp_expired/.test(location.hash + location.search)

export default function Login() {
  const { signIn, signUp, signInWithGoogle, recovering } = useAuth()
  const [mode, setMode] = useState(expired ? 'forgot' : 'signin')
  const [confirmation, setConfirmation] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [pending, setPending] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(expired ? 'This link expired. Request a new one.' : '')
  const [success, setSuccess] = useState('')
  const signingUp = !recovering && mode === 'signup'
  const forgot = !recovering && mode === 'forgot'
  const loading = pending !== null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setPending('email')

    try {
      if (recovering) {
        if (password.length < 6 || !password.trim()) {
          throw new Error('Enter a password with at least 6 characters.')
        }
        if (password !== confirmation) throw new Error('The passwords do not match.')
        const { supabase } = await import('./lib/supabaseClient')
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        setPassword('')
        setConfirmation('')
        setSuccess('Password updated. You can continue to Fitzer.')
        return
      }
      const address = email.trim().toLowerCase()
      if (!isValidEmail(address)) {
        setError('Enter a valid email address, such as you@example.com.')
        return
      }
      if (forgot) {
        const { supabase } = await import('./lib/supabaseClient')
        const { error } = await supabase.auth.resetPasswordForEmail(address, {
          redirectTo: new URL('/login.html', location.origin).href,
        })
        if (error) throw error
        setSuccess('If an account matches this address, check your inbox for a reset link.')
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

  function switchMode(next) {
    setMode(next)
    setError('')
    setSuccess('')
    setShowPassword(false)
    setPassword('')
  }

  const PasswordIcon = showPassword ? EyeOff : Eye
  const view = recovering ? 'reset' : mode
  const [title, submitLabel, pendingLabel] = {
    signin: ['Welcome back', 'Sign in', 'Signing in…'],
    signup: ['Create your account', 'Create account', 'Creating account…'],
    forgot: ['Forgot password?', 'Send reset link', 'Sending…'],
    reset: ['Choose a new password', 'Save password', 'Saving…'],
  }[view]

  return (
    <>
      <Header />
      <main className="login-page">
        <div className="login-layout">
          <div className="login-panel">
            <form className="login-form" aria-labelledby="login-title" onSubmit={handleSubmit}>
              <div className="login-heading">
                <h1 id="login-title">{title}</h1>
                {!recovering && (
                  <p>
                    {forgot
                      ? 'Enter your account email to receive a reset link.'
                      : signingUp
                        ? 'Already have an account?'
                        : 'New to Fitzer?'}{' '}
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => switchMode(view === 'signin' ? 'signup' : 'signin')}
                    >
                      {view === 'signin' ? 'Create an account' : 'Back to sign in'}
                    </button>
                  </p>
                )}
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
              {!recovering && (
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
              )}
              {!forgot && !(recovering && success) && (
                <AccountField
                  id="password"
                  label={recovering ? 'New password' : 'Password'}
                  icon={LockKeyhole}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={signingUp || recovering ? 'new-password' : 'current-password'}
                  placeholder={signingUp || recovering ? '6+ characters' : 'Enter password'}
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
              )}
              {recovering && !success && (
                <AccountField
                  id="confirmation"
                  label="Confirm new password"
                  icon={LockKeyhole}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                />
              )}
              {view === 'signin' && (
                <div className="login-heading" style={{ textAlign: 'right', margin: 0 }}>
                  <button type="button" disabled={loading} onClick={() => switchMode('forgot')}>
                    Forgot password?
                  </button>
                </div>
              )}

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

              {recovering && success ? (
                <a className="login-action login-submit" href="/login">
                  Continue
                </a>
              ) : (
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
              )}
              {!forgot && !recovering && (
                <>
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
                </>
              )}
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
