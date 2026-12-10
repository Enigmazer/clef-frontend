import { Suspense, lazy } from 'react'
import { RouterProvider } from 'react-router-dom'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { UploadProvider } from './context/UploadContext'
import router from './router'
import { PlayerProvider } from './context/PlayerContext'
import BackendReadyGate from './components/BackendReadyGate'

/**
 * Wraps a dynamic import with automatic retry logic.
 */
function lazyWithRetry(importFunc) {
  return lazy(() => {
    return new Promise((resolve, reject) => {
      const attemptImport = async (retryCount = 0) => {
        try {
          const module = await importFunc()
          resolve(module)
        } catch (error) {
          if (retryCount < 3) {
            const delay = 1000 * (retryCount + 1)
            setTimeout(() => attemptImport(retryCount + 1), delay)
          } else {
            reject(error)
          }
        }
      }
      attemptImport()
    })
  })
}

const UploadProgressIndicator = lazyWithRetry(() => import('./components/UploadProgressIndicator'))
const MaterialPlayerModal = lazyWithRetry(() => import('./components/MaterialPlayerModal'))
const MiniPlayer = lazyWithRetry(() => import('./components/MiniPlayer'))
const PersistentAudio = lazyWithRetry(() => import('./components/PersistentAudio'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = error?.response?.status
        // Do not retry client/auth/not-found errors (4xx); retry transient network/5xx errors once
        if (status && status >= 400 && status < 500) return false
        return failureCount < 1
      },
      // Treat cached data as fresh for 30 s — avoids redundant refetches
      // every time the user navigates between pages (default is 0).
      staleTime: 30_000,
    },
  },
})

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <PlayerProvider>
          <UploadProvider>
            <AuthProvider>
              <BackendReadyGate>
                <RouterProvider router={router} />
                <Suspense fallback={null}>
                  <UploadProgressIndicator />
                  <PersistentAudio />
                  <MaterialPlayerModal />
                  <MiniPlayer />
                </Suspense>
              </BackendReadyGate>
              <SpeedInsights />
            </AuthProvider>
          </UploadProvider>
        </PlayerProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
