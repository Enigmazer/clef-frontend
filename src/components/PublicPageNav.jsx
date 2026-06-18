import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const LEGAL_PATHS = ['/privacy', '/terms', '/support']

export default function PublicPageNav() {
  const { pathname } = useLocation()
  const isLegalPage = LEGAL_PATHS.includes(pathname)

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-6 flex justify-center pointer-events-none">
      <nav className="w-full max-w-5xl h-14 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200/40 dark:border-zinc-800/40 rounded-full flex items-center justify-between px-6 pointer-events-auto shadow-lg shadow-black/[0.03]">
        {isLegalPage ? (
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>
        ) : (
          <Link to="/" className="flex items-center"><Logo size="sm" /></Link>
        )}

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            to="/login"
            className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold px-4 py-2 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-[0.98]"
          >
            Get started
          </Link>
        </div>
      </nav>
    </div>
  )
}
