import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import { login } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { getMe } from '../api/users'
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'
import { getErrorMessage } from '../utils/error'

const API_URL = import.meta.env.VITE_API_URL

export default function LoginPage() {
  const { onLoginSuccess, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  const [showEmail, setShowEmail] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [failCount, setFailCount] = useState(0)
  const urlError = resolveUrlError(new URLSearchParams(window.location.search).get('error'))
  const [resetSuccess, setResetSuccess] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('reset') === 'success'
  })
  const resetBannerTimer = useRef(null)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isLoading, isAuthenticated, navigate])

  useEffect(() => {
    if (!resetSuccess) return
    window.history.replaceState(null, '', window.location.pathname)
    resetBannerTimer.current = setTimeout(() => setResetSuccess(false), 4000)
    return () => clearTimeout(resetBannerTimer.current)
  }, [resetSuccess])

  const handleOAuth = (provider) => {
    window.location.href = `${API_URL}/oauth2/authorization/${provider}`
  }

  const handleEmailLogin = async () => {
    if (!email || !password) {
      setError('Email and password are required.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await login(email, password)
      // 202 ACCEPTED means 2FA is required — backend has set a tempToken cookie
      if (res.status === 202 || res.data?.twoFactorRequired) {
        navigate('/2fa-verify', { replace: true })
        return
      }
      const user = await getMe()
      onLoginSuccess(res.data.accessToken, user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const newCount = failCount + 1
      setFailCount(newCount)
      setError(getErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col relative overflow-hidden">

      {/* Subtle background glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <div className="w-[600px] h-[600px] rounded-full bg-green-400/5 dark:bg-green-500/5 blur-3xl" />
      </div>

      {/* Floating capsule nav */}
      <div className="sticky top-0 z-50 px-4 pt-3 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-center justify-between h-14 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200/40 dark:border-zinc-800/40 rounded-full px-5 pointer-events-auto shadow-sm">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 flex items-center justify-center px-4 pb-16 pt-6">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-8 w-full max-w-sm shadow-lg dark:shadow-black/30 relative">

          {/* Reset success banner */}
          {resetSuccess && (
            <div className="flex items-start gap-2.5 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/60 rounded-lg px-3 py-2.5 mb-5 animate-fade-in">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              <span>Password reset successfully. Sign in with your new password.</span>
            </div>
          )}

          <div className="flex justify-center mb-3">
            <Logo size="md" />
          </div>

          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white text-center mb-1">
            Welcome to Clef
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-6">
            Sign in to your account
          </p>

          {/* URL-sourced error banner*/}
          {urlError && (
            <div className="flex items-start gap-2.5 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2.5 mb-5 animate-fade-in">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{urlError}</span>
            </div>
          )}

          {/* OAuth buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="w-full flex items-center justify-center gap-3 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors group"
            >
              <GoogleIcon />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                Continue with Google
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth('github')}
              className="w-full flex items-center justify-center gap-3 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors group"
            >
              <GitHubIcon />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                Continue with GitHub
              </span>
            </button>
          </div>
          
          <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-3">
            New to Clef? These buttons also create your account.
          </p>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
            <span className="text-xs text-zinc-400 dark:text-zinc-500">or</span>
            <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
          </div>

          {!showEmail ? (
            <button
              type="button"
              onClick={() => setShowEmail(true)}
              className="w-full text-center text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 cursor-pointer font-medium"
            >
              Sign in with email &amp; password
            </button>
          ) : (
            /* ── email/password step ── */
            <div className="flex flex-col gap-3">
              {error && (
                <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-lg px-3 py-2 space-y-1">
                  <p>{error}</p>
                  {failCount > 2 && (
                    <p className="text-red-500 dark:text-red-400 mt-1">
                      Tip: you may have signed up with Google or GitHub — try those buttons above.
                    </p>
                  )}
                </div>
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleEmailLogin()}
                className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={handleEmailLogin}
                disabled={loading}
                className="w-full bg-green-500 text-white text-sm font-medium rounded-lg px-4 py-2.5 text-center cursor-pointer hover:bg-green-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Maps URL ?error= codes sent by the backend to user-facing messages.
// The FailureHandler uses exception.getMessage() as the error code, and every
// OAuth2AuthenticationException in CustomOAuth2UserService sets message = error code string.
function resolveUrlError(code) {
  switch (code) {
    case 'oauth2_failed':
      return 'Sign-in failed. Please try again.'
    case 'password_reset_unavailable':
      return 'Password reset isn\'t available for this account.'
    case 'provider_mismatch':
      return 'Password reset failed. Please try a different sign-in method or contact support.'
    case 'account_unavailable':
      return 'No account found. Please sign up first.'
    case 'account_disabled':
      return 'Your account has been disabled. Please contact support.'
    case 'unverified_email':
      return 'Your Google account email is not verified. Please verify it with Google and try again.'
    case 'missing_google_email':
      return 'We couldn\'t retrieve your email from Google. Please ensure your Google account has an email address.'
    case 'missing_github_email':
      return 'We couldn\'t retrieve a verified email from GitHub. Please add and verify a primary email in your GitHub settings.'
    case 'missing_provider_id':
    case 'unsupported_provider':
      return 'This sign-in method is not supported. Please use Google or GitHub.'
    default:
      return ''
  }
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-zinc-800 dark:text-zinc-200">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.298 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}
