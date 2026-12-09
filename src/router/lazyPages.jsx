import { lazy } from 'react'

/**
 * Wraps a dynamic import with automatic retry logic to handle transient network failures.
 * Retries up to 3 times with exponential backoff before failing.
 */
function lazyWithRetry(importFunc) {
  return lazy(() => {
    return new Promise((resolve, reject) => {
      const attemptImport = async (retryCount = 0) => {
        try {
          const module = await importFunc()
          resolve(module)
        } catch (error) {
          // Retry up to 3 times with exponential backoff (1s, 2s, 3s)
          if (retryCount < 3) {
            const delay = 1000 * (retryCount + 1)
            setTimeout(() => attemptImport(retryCount + 1), delay)
          } else {
            // All retries exhausted
            reject(error)
          }
        }
      }
      attemptImport()
    })
  })
}

export const LandingPage = lazyWithRetry(() => import('../pages/LandingPage'))
export const LoginPage = lazyWithRetry(() => import('../pages/LoginPage'))
export const CreateSubjectPage = lazyWithRetry(() => import('../pages/CreateSubjectPage'))
export const UnitsPage = lazyWithRetry(() => import('../pages/UnitsPage'))
export const EnrollmentsPage = lazyWithRetry(() => import('../pages/EnrollmentsPage'))
export const ProfilePage = lazyWithRetry(() => import('../pages/ProfilePage'))
export const TwoFAVerifyPage = lazyWithRetry(() => import('../pages/TwoFAVerifyPage'))
export const NotFoundPage = lazyWithRetry(() => import('../pages/NotFoundPage'))
export const PrivacyPage = lazyWithRetry(() => import('../pages/PrivacyPage'))
export const TermsPage = lazyWithRetry(() => import('../pages/TermsPage'))
export const SupportPage = lazyWithRetry(() => import('../pages/SupportPage'))
export const ResetPasswordPage = lazyWithRetry(() => import('../pages/ResetPasswordPage'))
export const ForgotPasswordPage = lazyWithRetry(() => import('../pages/ForgotPasswordPage'))
