import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getMe } from '../api/users'
import { logout as logoutApi } from '../api/auth'
import { tokenStore } from '../api/tokenStore'
import { clearSubjectCache } from '../hooks/useSubjects'

const AuthContext = createContext(null)
const LOGOUT_SYNC_KEY = 'clef_logout_event'

function broadcastLogout() {
  try {
    localStorage.setItem(LOGOUT_SYNC_KEY, String(Date.now()))
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Handle OAuth2 success redirect: backend sends /dashboard#at=<accessToken>
    // Fragment is browser-only — never sent to servers, not visible in logs
    //
    // IMPORTANT: skip extraction on /reset-password — that page owns the token
    // and uses it as a one-shot Bearer credential, not a session token.
    const hash = window.location.hash
    const isResetPassword = window.location.pathname === '/reset-password'
    if (hash.startsWith('#at=') && !isResetPassword) {
      tokenStore.set(hash.slice(4))
      // Remove the fragment from the URL immediately — token must not sit in the address bar
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }

    // On page refresh the memory token is gone.
    // getMe() will 401 → axios interceptor refreshes via the Strict cookie → retries getMe()
    getMe()
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false))
  }, [])

  const clearClientSession = useCallback((shouldBroadcast = true) => {
    clearSubjectCache()
    tokenStore.clear()
    queryClient.clear()
    setUser(null)
    if (shouldBroadcast) {
      broadcastLogout()
    }
  }, [queryClient])

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === LOGOUT_SYNC_KEY && e.newValue) {
        clearClientSession(false)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [clearClientSession])

  // Call after a successful login or 2FA verify API response
  const onLoginSuccess = (accessToken, userData) => {
    queryClient.clear()
    tokenStore.set(accessToken)
    setUser(userData)
  }

  const logout = async () => {
    try {
      await logoutApi()
    } catch {
      // proceed regardless
    }
    clearClientSession()
    window.location.href = '/login'
  }

  const refreshUser = useCallback((data) => setUser(data), [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        refreshUser,
        onLoginSuccess,
        clearClientSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
