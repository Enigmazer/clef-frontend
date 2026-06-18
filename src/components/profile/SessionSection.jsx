import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Globe } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logout as logoutApi, logoutAll as logoutAllApi } from '../../api/auth'
import { Card, SectionTitle, StatusBanner } from './ProfileUI'
import { getErrorMessage } from './helpers'
import { clearSubjectCache } from '../../hooks/useSubjects'
import SettingRow from '../subject/SettingRow'

export default function SessionSection() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [loadingThis, setLoadingThis] = useState(false)
  const [loadingAll, setLoadingAll] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = async () => {
    setLoadingThis(true)
    setError('')
    try {
      await logoutApi()
      clearSubjectCache()
      refreshUser(null)
      navigate('/login', { replace: true })
    } catch {
      clearSubjectCache()
      refreshUser(null)
      navigate('/login', { replace: true })
    }
  }

  const handleLogoutAll = async () => {
    setLoadingAll(true)
    setError('')
    try {
      await logoutAllApi()
      clearSubjectCache()
      refreshUser(null)
      navigate('/login', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Something went wrong.'))
      setLoadingAll(false)
    }
  }

  return (
    <Card>
      <SectionTitle sub="Control where your account is signed in">
        <span className="flex items-center gap-2">
          <LogOut size={15} className="text-green-500" />
          Sessions
        </span>
      </SectionTitle>

      <StatusBanner type="error" message={error} onClose={() => setError('')} />

      <div className="flex flex-col">
        <SettingRow
          title="Sign out"
          description="Sign out of your account on this device."
          action={
            <button
              onClick={handleLogout}
              disabled={loadingThis}
              className="text-sm font-medium px-4 py-2 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <LogOut size={14} />
              {loadingThis ? 'Signing out…' : 'Sign out'}
            </button>
          }
        />
        
        <SettingRow
          title="Sign out everywhere"
          description="End every active session across all devices immediately."
          action={
            <button
              onClick={handleLogoutAll}
              disabled={loadingAll}
              className="text-sm font-medium px-4 py-2 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Globe size={14} />
              {loadingAll ? 'Signing out…' : 'Sign out all'}
            </button>
          }
        />
      </div>
    </Card>
  )
}
