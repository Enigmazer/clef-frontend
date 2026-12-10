import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft, Layers, AlertCircle, Link2, Phone, Info
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import { useStudentSubjectDetail, useTeacherProfile, useActiveHomeworkTopicIds, useHomeworkUpdateCheck, updateHomeworkSnapshot } from '../hooks/useSubjects'
import { getSyllabusUrl, removeYourEnrollment } from '../api/subjects'
import { UnitAccordion } from '../components/CurriculumAccordion'
import HomeworkTab from '../components/subject/HomeworkTab'
import { getErrorMessage } from '../utils/error'

// ─── helpers ──────────────────────────────────────────────────────────────────
function formatDate(instant) {
  if (!instant) return '—'
  return new Date(instant).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function ExpandableDescription({ text }) {
  const [expanded, setExpanded] = useState(false)
  if (!text) return null
  const isLong = text.length > 200
  return (
    <div className="mt-1.5">
      <p className={`text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed break-words whitespace-pre-wrap ${!expanded && isLong ? 'line-clamp-3' : ''}`}>
        {text}
      </p>
      {isLong && (
        <button onClick={() => setExpanded(!expanded)} className="text-xs font-medium text-green-600 dark:text-green-500 hover:text-green-700 dark:hover:text-green-400 mt-1.5 transition-colors">
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function StudentSubjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const subjectId = Number(id)

  // Directly hit the student's read-only endpoint
  const { data: subject, isLoading, isError } = useStudentSubjectDetail(subjectId)

  const [showInfo, setShowInfo] = useState(false)
  const [infoError, setInfoError] = useState('')
  const [isFetchingSyllabus, setIsFetchingSyllabus] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const { data: teacherProfile, isLoading: isTeacherLoading } = useTeacherProfile(subjectId, showInfo)
  const homeworkTopicIds = useActiveHomeworkTopicIds(subjectId)
  const { hasUpdate: hasHomeworkUpdate, maxCreatedAt: hwMaxCreatedAt, maxUpdatedAt: hwMaxUpdatedAt } = useHomeworkUpdateCheck(subjectId)

  useEffect(() => {
    if (activeTab === 'homework' && hasHomeworkUpdate) {
      updateHomeworkSnapshot(subjectId, hwMaxCreatedAt, hwMaxUpdatedAt)
    }
  }, [activeTab, hasHomeworkUpdate, subjectId, hwMaxCreatedAt, hwMaxUpdatedAt])

  const handleViewSyllabus = async () => {
    setInfoError('')
    setIsFetchingSyllabus(true)
    try {
      const res = await getSyllabusUrl(subjectId)
      if (res?.url) {
        const link = document.createElement('a');
        link.href = res.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setInfoError('Syllabus URL not found.')
      }
    } catch (err) {
      setInfoError(getErrorMessage(err, 'Failed to load syllabus.'))
    } finally {
      setIsFetchingSyllabus(false)
    }
  }

  const handleLeaveSubject = async () => {
    setInfoError('')
    setIsLeaving(true)
    try {
      await removeYourEnrollment(subjectId)
      setShowLeaveConfirm(false)
      setShowInfo(false)
      navigate('/enrollments')
    } catch (err) {
      setShowLeaveConfirm(false)
      setInfoError(getErrorMessage(err, 'Failed to leave subject. Please try again.'))
    } finally {
      setIsLeaving(false)
    }
  }

  const currentTopicId = subject?.currentTopic?.id ?? null
  const nextTopicId = subject?.nextTopic?.id ?? null
  const totalTopics = subject?.units?.reduce((a, u) => a + u.topics.length, 0) ?? 0
  const completedTopics = subject?.units?.reduce((a, u) => a + u.topics.filter(t => t.completedAt).length, 0) ?? 0
  const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  const lastTopic = subject?.units?.flatMap(u =>
    u.topics.filter(t => t.completedAt).map(t => ({ ...t, unitTitle: u.title }))
  ).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0] ?? null

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

        <button
          onClick={() => navigate('/enrollments')}
          className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 inline-flex items-center gap-1 mb-6 transition-colors group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          My Learning
        </button>

        {isLoading && (
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 mb-2" />
            <div className="h-4 bg-zinc-100 dark:bg-zinc-900 rounded w-3/4" />
            <div className="h-32 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl mt-6" />
            <div className="h-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl" />
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
            <AlertCircle size={15} />
            Failed to load subject. Your teacher may have archived or locked it.
          </div>
        )}

        {subject && (
          <div className="space-y-6 animate-slide-up">

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">{subject.name}</h1>
                <ExpandableDescription text={subject.description} />
              </div>
              <div className="shrink-0 pt-1">
                <button
                  type="button"
                  onClick={() => { setInfoError(''); setShowInfo(true) }}
                  className="p-2.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-[#222] border border-zinc-200 dark:border-zinc-800 rounded-xl transition-colors shadow-sm"
                  aria-label="Subject Information"
                >
                  <Info size={18} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-zinc-200 dark:border-zinc-800 pt-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2.5 font-medium text-sm transition-colors border-b-2 ${activeTab === 'overview' ? 'border-green-500 text-green-600 dark:text-green-500' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                Overview
              </button>
              <button
                onClick={() => {
                  setActiveTab('homework')
                  if (hasHomeworkUpdate) {
                    updateHomeworkSnapshot(subjectId, hwMaxCreatedAt, hwMaxUpdatedAt)
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2.5 font-medium text-sm transition-colors border-b-2 ${activeTab === 'homework' ? 'border-green-500 text-green-600 dark:text-green-500' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                Homework
                {hasHomeworkUpdate && <span className="w-2 h-2 rounded-full bg-red-500" />}
              </button>
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-in">
                {/* Progress bar */}
                {totalTopics > 0 && (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-6 py-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Progress</span>
                      <span className="text-sm font-bold text-green-600 dark:text-green-400 tabular-nums">{progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progressPct}%` }} />
                    </div>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2.5">{completedTopics} of {totalTopics} topics completed</p>
                  </div>
                )}

                {/* Topic Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Last */}
                  <div className="bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-900/40 rounded-2xl px-5 py-4 flex flex-col justify-between min-h-[96px]">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">Last Taught</p>
                    {lastTopic ? (
                      <div>
                        <p className="text-sm font-semibold text-violet-800 dark:text-violet-300 line-clamp-1">{lastTopic.title}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <p className="text-[11px] text-violet-600/70 dark:text-violet-500/70 truncate">{lastTopic.unitTitle}</p>
                          <span className="text-violet-300 dark:text-violet-700">&middot;</span>
                          <p className="text-[11px] text-violet-600/70 dark:text-violet-500/70 shrink-0">{formatDate(lastTopic.completedAt)}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-violet-700/50 dark:text-violet-400/50 italic">No last topic</p>
                    )}
                  </div>

                  {/* Current */}
                  <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-2xl px-5 py-4 flex flex-col justify-between min-h-[96px]">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-green-600 dark:text-green-500">Currently Teaching</p>
                    {subject.currentTopic
                      ? <div className="mt-2">
                        <p className="text-sm font-semibold text-green-800 dark:text-green-300 line-clamp-1">{subject.currentTopic.title}</p>
                        <p className="text-[11px] text-green-600/70 dark:text-green-500/70 mt-0.5 truncate">{subject.currentTopic.unit?.title}</p>
                      </div>
                      : <p className="text-sm text-green-700/50 dark:text-green-500/50 italic mt-2">Not set</p>}
                  </div>

                  {/* Next */}
                  <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-2xl px-5 py-4 flex flex-col justify-between min-h-[96px]">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Up Next</p>
                    {subject.nextTopic
                      ? <div className="mt-2">
                        <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 line-clamp-1">{subject.nextTopic.title}</p>
                        <p className="text-[11px] text-blue-600/70 dark:text-blue-500/70 mt-0.5 truncate">{subject.nextTopic.unit?.title}</p>
                      </div>
                      : <p className="text-sm text-blue-700/50 dark:text-blue-500/50 italic mt-2">Not set</p>}
                  </div>
                </div>

                {/* Curriculum */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Curriculum</h2>
                  </div>
                  {(!subject.units || subject.units.length === 0) ? (
                    <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl px-6 py-8 text-center">
                      <Layers size={24} className="text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">No units added yet</p>
                    </div>
                  ) : (
                    <div>
                      {subject.units.map(unit => (
                        <UnitAccordion
                          key={unit.id}
                          unit={unit}
                          currentTopicId={currentTopicId}
                          nextTopicId={nextTopicId}
                          homeworkTopicIds={homeworkTopicIds}
                          subjectId={subjectId}
                        />
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {activeTab === 'homework' && (
              <HomeworkTab subjectId={subjectId} isTeacher={false} units={subject?.units} />
            )}

          </div>
        )}

        {/* Modal for Subject Information (Syllabus & Teacher Profile) */}
        <Modal isOpen={showInfo} onClose={() => { setShowInfo(false); setInfoError('') }} title="Subject Information">
          <div className="pt-2 flex flex-col">
            {infoError && (
              <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2.5 text-xs text-red-700 dark:text-red-400 mb-3">
                <AlertCircle size={14} className="shrink-0" />
                <span>{infoError}</span>
              </div>
            )}
            {/* Instructor Section */}
            <div className="py-3 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-sm font-medium text-zinc-900 dark:text-white mb-3">Instructor</h3>
              {isTeacherLoading ? (
                <div className="flex items-center gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3"></div>
                    <div className="h-3 bg-zinc-100 dark:bg-zinc-900 rounded w-1/4"></div>
                  </div>
                </div>
              ) : teacherProfile ? (
                <div className="flex items-start gap-4">
                  <img
                    src={teacherProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacherProfile.fullName || 'Teacher')}&background=random&color=fff`}
                    alt="Teacher avatar"
                    className="w-12 h-12 rounded-full object-cover shrink-0"
                    onError={(e) => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacherProfile.fullName || 'T')}&background=6ee7b7&color=065f46` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{teacherProfile.fullName || 'Tutor'}</p>
                    {teacherProfile.phoneNumbers?.length > 0 ? (
                      <div className="flex flex-col gap-1.5 mt-2">
                        {teacherProfile.phoneNumbers.map((phone, idx) => (
                          <a key={idx} href={`tel:${phone.phoneNumber}`} className="inline-flex items-center gap-2 text-sm text-green-600 dark:text-green-500 hover:text-green-700 dark:hover:text-green-400 transition-colors">
                            <Phone size={13} />
                            {phone.phoneNumber}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">No contact information available</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">Instructor details not found.</p>
              )}
            </div>

            {/* Syllabus Section */}
            <div className="py-4">
              <h3 className="text-sm font-medium text-zinc-900 dark:text-white mb-2">Subject Syllabus</h3>
              {subject?.isSyllabusPdfAvailable ? (
                <button
                  onClick={handleViewSyllabus}
                  disabled={isFetchingSyllabus}
                  className="w-full inline-flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl transition-colors group mt-1 disabled:opacity-50 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
                      <Link2 size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        {isFetchingSyllabus ? 'Opening...' : 'View Syllabus PDF'}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">PDF Document</p>
                    </div>
                  </div>
                  <ChevronLeft size={16} className="text-zinc-400 -scale-x-100 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />
                </button>
              ) : (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 italic mt-1">No syllabus pdf has been uploaded for this subject yet.</p>
              )}
            </div>

            {/* Leave Subject */}
            <div className="pt-4 mt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => setShowLeaveConfirm(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-900/50 rounded-xl transition-colors"
              >
                Leave Subject
              </button>
            </div>
          </div>
        </Modal>

        <ConfirmModal
          isOpen={showLeaveConfirm}
          onClose={() => setShowLeaveConfirm(false)}
          onConfirm={handleLeaveSubject}
          title="Leave Subject"
          message={`Are you sure you want to leave "${subject?.name}"?`}
          confirmText="Yes, Leave"
          variant="danger"
          loading={isLeaving}
        />

      </div>
    </div>
  )
}
