import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

function NavAvatar({ user }) {
  const [imgError, setImgError] = useState(false)
  const initial = user?.fullName?.[0]?.toUpperCase() ?? '?'
  const cls = 'w-8 h-8 rounded-full'

  if (user?.avatarUrl && !imgError) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.fullName}
        className={`${cls} object-cover`}
        onError={() => setImgError(true)}
      />
    )
  }
  return (
    <div className={`${cls} bg-green-100 dark:bg-green-950/30 flex items-center justify-center text-green-700 dark:text-green-400 text-sm font-semibold`}>
      {initial}
    </div>
  )
}

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/subjects', label: 'Teaching' },
  { to: '/enrollments', label: 'Learning' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const showNavTabs = !user?.hideTeacherSection && !user?.hideStudentSection
  const visibleLinks = showNavTabs ? navLinks : []

  return (
    <div className="sticky top-0 z-50 px-4 pt-3 pb-0 pointer-events-none relative">
      {/* Floating Capsule Nav */}
      <nav className="max-w-5xl mx-auto h-14 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200/40 dark:border-zinc-800/40 rounded-full flex items-center justify-between px-5 pointer-events-auto shadow-sm">
        <div className="flex items-center gap-3 sm:gap-6">
          {visibleLinks.length > 0 && (
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              className="sm:hidden p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-full transition-colors"
            >
              {isMobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          )}
          <Link to="/dashboard" className="shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
            <Logo size="sm" />
          </Link>
          <div className="hidden sm:flex items-center gap-0.5">
            {visibleLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${isActive
                    ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <ThemeToggle />
          <Link
            to="/profile"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <NavAvatar user={user} />
            <span className="text-sm text-zinc-700 dark:text-zinc-300 font-medium hidden sm:block">
              {user?.fullName}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => { setIsMobileMenuOpen(false); logout() }}
            className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors"
          >
            Sign out
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div className="sm:hidden absolute left-4 right-4 top-full mt-2 rounded-2xl bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200/40 dark:border-zinc-800/40 shadow-xl p-3 pointer-events-auto z-50">
          <div className="flex flex-col gap-1">
            {visibleLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive
                    ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
