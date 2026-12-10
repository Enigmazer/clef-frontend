import { useMemo } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Plus, Users, ChevronRight, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { useTeacherSubjects, useStudentSubjects } from '../hooks/useSubjects'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const { user } = useAuth()

  // Redirect single-role users before mounting dashboard queries
  if (user?.hideTeacherSection) return <Navigate to="/enrollments" replace />
  if (user?.hideStudentSection) return <Navigate to="/subjects" replace />

  return <DashboardContent user={user} />
}

function DashboardContent({ user }) {
  const navigate = useNavigate()
  const firstName = user?.fullName?.split(' ')[0] ?? ''

  const { data: teaching = [], isLoading: teachingLoading, isError: teachingError } = useTeacherSubjects()
  const { data: enrolled = [], isLoading: enrolledLoading, isError: enrolledError } = useStudentSubjects()

  const isLoading = teachingLoading || enrolledLoading
  const hasError = teachingError || enrolledError

  const recentSubjects = useMemo(() => {
    if (teachingLoading || enrolledLoading) return []
    const all = [
      ...teaching.map(s => ({ ...s, _role: 'teacher' })),
      ...enrolled.map(s => ({ ...s, _role: 'student' })),
    ]
    all.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    return all.slice(0, 3)
  }, [teaching, enrolled, teachingLoading, enrolledLoading])

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">

        {/* ── Greeting ───────────────────────────────────── */}
        <div className="mb-12">
          <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
            {todayStr}
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight mb-8">
            {getGreeting()}{firstName ? `, ${firstName}` : ''}
          </h1>

          {/* Quick actions */}
          <div className="flex flex-wrap items-start gap-3">
            <button
              onClick={() => navigate('/subjects/new')}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all"
            >
              <Plus size={15} />
              Create subject
            </button>
            <button
              onClick={() => navigate('/enrollments', { state: { openJoin: true } })}
              className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl border transition-all active:scale-95 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
            >
              <Users size={15} />
              Join with code
            </button>
          </div>
        </div>

        {hasError && (
          <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400 mb-8">
            <AlertCircle size={15} className="shrink-0" />
            Some dashboard data failed to load. Please refresh to try again.
          </div>
        )}

        {/* ── Stats ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-6 py-5">
            <p className="text-4xl font-bold text-zinc-900 dark:text-white tabular-nums mb-1">
              {isLoading
                ? <span className="text-zinc-200 dark:text-zinc-800">—</span>
                : teaching.length}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Subjects teaching</p>
          </div>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-6 py-5">
            <p className="text-4xl font-bold text-zinc-900 dark:text-white tabular-nums mb-1">
              {isLoading
                ? <span className="text-zinc-200 dark:text-zinc-800">—</span>
                : enrolled.length}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Subjects Learning</p>
          </div>
        </div>

        {/* ── Jump Back In ───────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">
            Jump back in
          </p>

          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-28 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          )}

          {!isLoading && recentSubjects.length === 0 && (
            <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center">
              <p className="text-sm text-zinc-400 dark:text-zinc-500">
                No recent activity yet. Create or join a subject to get started.
              </p>
            </div>
          )}

          {!isLoading && recentSubjects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentSubjects.map(subject => (
                <div
                  key={`${subject._role}-${subject.id}`}
                  onClick={() => navigate(
                    subject._role === 'teacher'
                      ? `/subjects/${subject.id}`
                      : `/enrollments/${subject.id}`
                  )}
                  className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-green-500/50 dark:hover:border-green-500/40 rounded-2xl p-5 cursor-pointer transition-all hover:shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-lg ${
                      subject._role === 'teacher'
                        ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                    }`}>
                      {subject._role === 'teacher' ? 'Teaching' : 'Learning'}
                    </span>
                    <ChevronRight
                      size={15}
                      className="text-zinc-300 dark:text-zinc-700 group-hover:text-green-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5"
                    />
                  </div>

                  <h3 className="font-semibold text-zinc-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors line-clamp-1 text-base mb-1.5">
                    {subject.name}
                  </h3>

                  <p className="text-xs text-zinc-400 dark:text-zinc-500 line-clamp-1 mt-auto">
                    {subject._role === 'teacher'
                      ? (subject.description || 'Manage your subject')
                      : subject.teacherName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
