import { useState } from 'react'
import { Users, UserMinus, AlertCircle, X } from 'lucide-react'
import { useEnrolledStudents, useRemoveEnrollment } from '../../hooks/useSubjects'
import ConfirmModal from '../ConfirmModal'
import { formatDate, getErrorMsg } from './helpers'

export default function EnrolledStudentsTab({ subjectId }) {
  const { data: students = [], isLoading, isError } = useEnrolledStudents(subjectId)
  const removeMutation = useRemoveEnrollment(subjectId)

  const [studentToRemove, setStudentToRemove] = useState(null)
  const [removeError, setRemoveError] = useState('')

  const handleConfirmRemove = async () => {
    if (!studentToRemove) return
    setRemoveError('')
    try {
      await removeMutation.mutateAsync(studentToRemove.id)
      setStudentToRemove(null)
    } catch (err) {
      setStudentToRemove(null)
      setRemoveError(getErrorMsg(err))
    }
  }

  return (
    <div className="py-2 animate-fade-in">
      <div className="flex sm:items-center justify-between mb-4 flex-col sm:flex-row gap-3">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white hidden md:block">Enrolled Students</h2>
        <div className="text-sm text-zinc-500 dark:text-zinc-400 font-medium ml-auto">
          {isLoading ? 'Loading...' : isError ? '' : `${students.length} student${students.length === 1 ? '' : 's'} enrolled`}
        </div>
      </div>

      {removeError && (
        <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400 mb-4">
          <AlertCircle size={15} className="shrink-0" />
          <span className="flex-1">{removeError}</span>
          <button type="button" onClick={() => setRemoveError('')} aria-label="Dismiss error" className="opacity-60 hover:opacity-100">
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl" />
          <div className="h-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl" />
          <div className="h-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl" />
        </div>
      ) : isError ? (
        <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={15} className="shrink-0" />
          Failed to load enrolled students. Please refresh and try again.
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl px-6 py-10 text-center">
          <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Users size={22} className="text-zinc-400" />
          </div>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">No students enrolled</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Share the join code with your students so they can join this subject.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
          <ul className="divide-y divide-zinc-100 dark:divide-[#222]">
            {students.map((student) => (
              <li key={student.id} className="flex items-center gap-4 p-4 hover:bg-zinc-50 dark:hover:bg-[#111] transition-colors">
                <div className="shrink-0 relative">
                  {student.avatarUrl ? (
                    <img
                      src={student.avatarUrl}
                      alt={student.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-[#333]"
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex' }}
                    />
                  ) : null}
                  <div
                    className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 flex items-center justify-center text-sm font-bold border border-green-200 dark:border-green-900"
                    style={{ display: student.avatarUrl ? 'none' : 'flex' }}
                  >
                    {student.fullName?.[0]?.toUpperCase() ?? '?'}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                    {student.fullName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {student.email || 'No email provided'}
                  </p>
                </div>
                
                <div className="shrink-0 text-right pr-4 hidden sm:block">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Joined</p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{formatDate(student.joinedAt)}</p>
                </div>
                
                <div className="shrink-0">
                  <button
                    onClick={() => setStudentToRemove(student)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 bg-zinc-50 hover:bg-red-50 dark:bg-zinc-950 dark:hover:bg-red-950/30 border border-zinc-200 hover:border-red-200 dark:border-[#333] dark:hover:border-red-900/50 rounded-lg transition-colors"
                  >
                    <UserMinus size={14} />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmModal
        isOpen={!!studentToRemove}
        onClose={() => setStudentToRemove(null)}
        onConfirm={handleConfirmRemove}
        title="Remove Student"
        message={`Are you sure you want to remove ${studentToRemove?.fullName} from this subject? They will lose access to all curriculum and homework.`}
        confirmText="Remove"
        loading={removeMutation.isPending}
      />
    </div>
  )
}
