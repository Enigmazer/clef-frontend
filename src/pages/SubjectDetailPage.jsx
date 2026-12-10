import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft, Lock, LockOpen, Archive, ArchiveRestore,
  AlertCircle, Settings, Trash2, X, Save, CirclePlay, SkipForward, Sparkles,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Modal from '../components/Modal'
import {
  useTeacherSubjectDetail,
  useLockUnlockSubject, useArchiveUnarchiveSubject,
  useUpdateSubject, useUploadSyllabus, useDeleteSyllabus, useSetCurrentTopic,
  useSetNextTopic, useDeleteSubject, useActiveHomeworkTopicIds,
  useHomeworkUpdateCheck, updateHomeworkSnapshot
} from '../hooks/useSubjects'
import { getSyllabusUrl } from '../api/subjects'
import { useToggleTopicComplete } from '../hooks/useTopics'
import ConfirmModal from '../components/ConfirmModal'
import { UnitAccordion } from '../components/CurriculumAccordion'
import { formatDate, getErrorMsg } from '../components/subject/helpers'
import JoinCodePill from '../components/subject/JoinCodePill'
import SettingRow from '../components/subject/SettingRow'
import TopicPickerModal from '../components/subject/TopicPickerModal'
import HomeworkTab from '../components/subject/HomeworkTab'
import EnrolledStudentsTab from '../components/subject/EnrolledStudentsTab'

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

export default function SubjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const subjectId = Number(id)
  const { data: subject, isLoading, isError } = useTeacherSubjectDetail(subjectId)

  // Edit mode
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  // Modals & Overlays
  const [showSettings, setShowSettings] = useState(false)
  const [isFetchingSyllabus, setIsFetchingSyllabus] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  const lockMutation = useLockUnlockSubject(subjectId)
  const archiveMutation = useArchiveUnarchiveSubject(subjectId)
  const updateMutation = useUpdateSubject(subjectId)
  const uploadSyllabusMutation = useUploadSyllabus(subjectId)
  const deleteSyllabusMutation = useDeleteSyllabus(subjectId)
  const currentMutation = useSetCurrentTopic(subjectId)
  const nextMutation = useSetNextTopic(subjectId)
  const deleteMutation = useDeleteSubject()
  const toggleCompleteMutation = useToggleTopicComplete(subjectId)
  const homeworkTopicIds = useActiveHomeworkTopicIds(subjectId)
  const { hasUpdate: hasHomeworkUpdate, maxCreatedAt: hwMaxCreatedAt, maxUpdatedAt: hwMaxUpdatedAt } = useHomeworkUpdateCheck(subjectId)

  const [topicPicker, setTopicPicker] = useState(null) // 'current' | 'next' | null
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showSyllabusDeleteConfirm, setShowSyllabusDeleteConfirm] = useState(false)

  useEffect(() => {
    if (activeTab === 'homework' && hasHomeworkUpdate) {
      updateHomeworkSnapshot(subjectId, hwMaxCreatedAt, hwMaxUpdatedAt)
    }
  }, [activeTab, hasHomeworkUpdate, subjectId, hwMaxCreatedAt, hwMaxUpdatedAt])

  // Inline errors
  const [actionError, setActionError] = useState('')

  const currentTopicId = subject?.currentTopic?.id ?? null
  const nextTopicId = subject?.nextTopic?.id ?? null
  const totalTopics = subject?.units?.reduce((a, u) => a + u.topics.length, 0) ?? 0
  const completedTopics = subject?.units?.reduce((a, u) => a + u.topics.filter(t => t.completedAt).length, 0) ?? 0
  const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0
  const isSyllabusCompleted = totalTopics > 0 && completedTopics === totalTopics

  // Availability calculation for pickers
  const allUncompleted = subject?.units?.flatMap(u => u.topics.filter(t => !t.completedAt)) || []
  const availableForCurrent = allUncompleted.filter(t => t.id !== nextTopicId).length
  const availableForNext = allUncompleted.filter(t => t.id !== currentTopicId).length

  // Find the topic with the most recent completedAt across all units
  const lastTopic = subject?.units?.flatMap(u =>
    u.topics.filter(t => t.completedAt).map(t => ({ ...t, unitTitle: u.title }))
  ).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0] ?? null

  const openEdit = () => {
    setEditName(subject.name)
    setEditDesc(subject.description ?? '')
    setIsEditing(true)
    setActionError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      setActionError('Subject name is required')
      return
    }
    const newName = editName.trim()
    const newDesc = editDesc.trim() || null

    const payload = {}
    if (newName !== subject.name) payload.name = newName
    if (newDesc !== (subject.description || null)) payload.description = newDesc

    if (Object.keys(payload).length === 0) {
      setIsEditing(false)
      return
    }

    setActionError('')
    try {
      await updateMutation.mutateAsync(payload)
      setIsEditing(false)
    } catch (err) {
      setActionError(getErrorMsg(err))
    }
  }

  const handleLock = async () => {
    setActionError('')
    try { await lockMutation.mutateAsync() }
    catch (err) { setActionError(getErrorMsg(err)) }
  }

  const handleArchive = async () => {
    setActionError('')
    try { await archiveMutation.mutateAsync() }
    catch (err) { setActionError(getErrorMsg(err)) }
  }

  const handleUploadSyllabus = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      setActionError('Only PDF files are supported.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setActionError('File size must be 2MB or less.')
      return
    }

    setActionError('')
    try {
      await uploadSyllabusMutation.mutateAsync(file)
    } catch (err) {
      setActionError(getErrorMsg(err))
    }
    e.target.value = null // reset
  }

  const handleDeleteSyllabus = () => {
    setShowSyllabusDeleteConfirm(true)
  }

  const handleConfirmDeleteSyllabus = async () => {
    setActionError('')
    try {
      await deleteSyllabusMutation.mutateAsync()
      setShowSyllabusDeleteConfirm(false)
    } catch (err) {
      setActionError(getErrorMsg(err))
      setShowSyllabusDeleteConfirm(false)
    }
  }

  const handleViewSyllabus = async () => {
    setActionError('')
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
        setActionError('Syllabus URL not found.')
      }
    } catch (err) {
      setActionError(getErrorMsg(err))
    } finally {
      setIsFetchingSyllabus(false)
    }
  }

  const handlePickTopic = async (topic, unit, mode) => {
    setActionError('')
    try {
      if (mode === 'current') await currentMutation.mutateAsync({ topicId: topic.id, unitId: unit.id })
      else await nextMutation.mutateAsync({ topicId: topic.id, unitId: unit.id })
    } catch (err) { setActionError(getErrorMsg(err)) }
  }

  const handleDelete = async () => {
    setActionError('')
    try {
      await deleteMutation.mutateAsync(subjectId)
      navigate('/subjects', { replace: true })
    } catch (err) { setActionError(getErrorMsg(err)) }
  }

  const handleToggleComplete = async (unitId, topicId) => {
    setActionError('')
    try {
      await toggleCompleteMutation.mutateAsync({ unitId, topicId })
    } catch (err) { setActionError(getErrorMsg(err)) }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

        <button
          onClick={() => navigate('/subjects')}
          className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 inline-flex items-center gap-1 mb-6 transition-colors group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          My Teaching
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
            Failed to load subject. Please go back and try again.
          </div>
        )}

        {subject && (
          <div className="space-y-6 animate-slide-up">

            {/* Global action error */}
            {actionError && (
              <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400 animate-slide-up">
                <AlertCircle size={15} className="shrink-0" />
                <span className="flex-1">{actionError}</span>
                <button type="button" onClick={() => setActionError('')} aria-label="Dismiss error"><X size={13} className="opacity-50 hover:opacity-100" aria-hidden="true" /></button>
              </div>
            )}

            {/* Title Block */}
            {isEditing ? (
              <div className="bg-white dark:bg-zinc-900 border border-green-300 dark:border-green-800 rounded-xl p-5 space-y-3 animate-fade-in shadow-sm">
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder="Subject name"
                  className="w-full text-lg font-bold bg-transparent text-zinc-900 dark:text-white border-b border-zinc-200 dark:border-zinc-800 pb-2 outline-none focus:border-green-500 transition-colors"
                  autoFocus
                />
                <textarea
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  placeholder="Description (optional)"
                  rows={2}
                  className="w-full text-sm bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
                <div className="flex gap-2">
                  <button onClick={handleSaveEdit} disabled={updateMutation.isPending} className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                    <Save size={13} /> {updateMutation.isPending ? 'Saving…' : 'Save'}
                  </button>
                  <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-800 rounded-xl transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">{subject.name}</h1>
                  <ExpandableDescription text={subject.description} />

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {subject.locked && (
                      <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/40">
                        <Lock size={11} /> Locked
                      </span>
                    )}
                    {subject.archived && (
                      <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700/50">
                        <Archive size={11} /> Archived
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSettings(true)}
                    aria-label="Subject settings"
                    className="p-2.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-[#222] border border-zinc-200 dark:border-zinc-800 rounded-xl transition-colors shadow-sm"
                  >
                    <Settings size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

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
              <button
                onClick={() => setActiveTab('students')}
                className={`px-4 py-2.5 font-medium text-sm transition-colors border-b-2 ${activeTab === 'students' ? 'border-green-500 text-green-600 dark:text-green-500' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                Students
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
                  <button
                    disabled={subject.archived || subject.units?.length === 0 || (availableForCurrent === 0 && !subject.currentTopic)}
                    onClick={() => setTopicPicker('current')}
                    className={`flex flex-col justify-between text-left px-5 py-4 rounded-2xl border transition-all relative group min-h-[96px]
                      ${subject.currentTopic
                        ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/40 hover:bg-green-100/70 dark:hover:bg-green-900/30'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-green-400/60 dark:hover:border-green-700/60 hover:shadow-sm'
                      }
                      disabled:opacity-60 disabled:cursor-not-allowed
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${subject.currentTopic ? 'text-green-600 dark:text-green-500' : 'text-zinc-400 dark:text-zinc-500'
                        }`}>Currently Teaching</p>
                      <div className={`p-1 rounded-full transition-colors ${subject.currentTopic ? 'bg-green-200/50 dark:bg-green-900/50 text-green-700 dark:text-green-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                        } group-hover:bg-green-500 group-hover:text-white`}>
                        <CirclePlay size={13} />
                      </div>
                    </div>
                    {subject.currentTopic ? (
                      <div className="mt-2">
                        <p className="text-sm font-semibold text-green-800 dark:text-green-300 line-clamp-1">{subject.currentTopic.title}</p>
                        <p className="text-[11px] text-green-600/70 dark:text-green-500/70 mt-0.5 truncate">{subject.currentTopic.unit?.title}</p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 italic">
                          {isSyllabusCompleted ? "Syllabus Completed" : "Not set"}
                        </p>
                        {!isSyllabusCompleted && (
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Click to select current topic</p>
                        )}
                      </div>
                    )}
                  </button>

                  {/* Next */}
                  <button
                    disabled={subject.archived || subject.units?.length === 0 || (availableForNext === 0 && !subject.nextTopic)}
                    onClick={() => setTopicPicker('next')}
                    className={`flex flex-col justify-between text-left px-5 py-4 rounded-2xl border transition-all relative group min-h-[96px]
                      ${subject.nextTopic
                        ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/40 hover:bg-blue-100/70 dark:hover:bg-blue-950/40'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-blue-400/60 dark:hover:border-blue-700/60 hover:shadow-sm'
                      }
                      disabled:opacity-60 disabled:cursor-not-allowed
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${subject.nextTopic ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400 dark:text-zinc-500'
                        }`}>Up Next</p>
                      <div className={`p-1 rounded-full transition-colors ${subject.nextTopic ? 'bg-blue-200/50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                        } group-hover:bg-blue-500 group-hover:text-white`}>
                        <SkipForward size={13} />
                      </div>
                    </div>
                    {subject.nextTopic ? (
                      <div className="mt-2">
                        <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 line-clamp-1">{subject.nextTopic.title}</p>
                        <p className="text-[11px] text-blue-600/70 dark:text-blue-500/70 mt-0.5 truncate">{subject.nextTopic.unit?.title}</p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 italic">
                          {isSyllabusCompleted ? "Syllabus Completed" : "Not set"}
                        </p>
                        {!isSyllabusCompleted && (
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Click to select next topic</p>
                        )}
                      </div>
                    )}
                  </button>
                </div>

                {/* Curriculum */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Curriculum</h2>
                    {!subject.archived && (
                      <button
                        onClick={() => navigate(`/subjects/${id}/units`)}
                        className="flex items-center gap-1.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 active:scale-95 px-4 py-2 rounded-xl transition-all"
                      >
                        Manage Curriculum
                      </button>
                    )}
                  </div>
                  {(!subject.units || subject.units.length === 0) ? (
                    <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl px-6 py-8 text-center">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <Sparkles size={22} className="text-green-500 dark:text-green-400" />
                      </div>
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">No units added yet</p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">Auto-populate from your syllabus PDF, or add units manually.</p>
                      {!subject.archived && (
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                          <button
                            onClick={() => navigate(`/subjects/${id}/units`, { state: { openParseModal: true } })}
                            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                          >
                            <Sparkles size={13} />
                            Get syllabus from PDF
                          </button>
                          <button
                            onClick={() => navigate(`/subjects/${id}/units`)}
                            className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                          >
                            Or add manually →
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {subject.units.map(unit => (
                        <UnitAccordion
                          key={unit.id}
                          unit={unit}
                          currentTopicId={currentTopicId}
                          nextTopicId={nextTopicId}
                          homeworkTopicIds={homeworkTopicIds}
                          onToggleComplete={handleToggleComplete}
                          isArchived={subject.archived}
                          subjectId={subjectId}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'homework' && (
              <HomeworkTab subjectId={subjectId} isTeacher={true} units={subject.units} />
            )}

            {activeTab === 'students' && (
              <EnrolledStudentsTab subjectId={subjectId} />
            )}

          </div>
        )}

        {/* Settings Modal */}
        <Modal isOpen={showSettings} onClose={() => setShowSettings(false)} title="Subject Settings">
          <div className="pt-2">
            {subject?.archived ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <ArchiveRestore size={28} className="text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">Subject is archived</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-5">Unarchive it to manage settings, edit curriculum, and set topics.</p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={handleArchive}
                    disabled={archiveMutation.isPending}
                    className="flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl px-4 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArchiveRestore size={14} />
                    {archiveMutation.isPending ? 'Unarchiving…' : 'Unarchive Subject'}
                  </button>
                  <button
                    onClick={() => { setShowSettings(false); setShowDeleteConfirm(true) }}
                    className="flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-xl px-4 py-2 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="flex flex-col">
                  <SettingRow
                    title="Subject Details"
                    description="Rename the subject or update its description."
                    action={<button onClick={() => { setShowSettings(false); openEdit() }} className="text-sm text-green-600 dark:text-green-400 hover:text-green-700 font-medium transition-colors">Edit details</button>}
                  />

                  <SettingRow
                    title="Join Code"
                    description="Share this 6-character code with your students so they can enroll in this subject."
                    action={<JoinCodePill code={subject?.joinCode} />}
                  />

                  <SettingRow
                    title="Enrollment"
                    description={subject?.locked ? 'Locked — new students cannot join.' : 'Open — students can join with the join code.'}
                    action={
                      <button
                        onClick={handleLock}
                        disabled={lockMutation.isPending}
                        className="flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {lockMutation.isPending
                          ? <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          : subject?.locked ? <LockOpen size={12} /> : <Lock size={12} />}
                        {subject?.locked ? 'Unlock' : 'Lock'}
                      </button>
                    }
                  />

                  <SettingRow
                    title="Syllabus"
                    description="Upload a syllabus PDF file (Max 2MB)."
                    action={
                      <div className="flex items-center justify-end gap-2">
                        {subject?.isSyllabusPdfAvailable ? (
                          <>
                            <button
                              onClick={handleViewSyllabus}
                              disabled={isFetchingSyllabus}
                              className="text-green-600 dark:text-green-400 hover:underline truncate max-w-[120px] text-xs font-medium py-1 disabled:opacity-50"
                            >
                              {isFetchingSyllabus ? 'Opening...' : 'View Syllabus PDF'}
                            </button>
                            <button type="button" onClick={handleDeleteSyllabus} disabled={deleteSyllabusMutation.isPending} className="text-red-500 hover:text-red-700 p-1 rounded-md transition-colors disabled:opacity-50" title="Delete Syllabus" aria-label="Delete syllabus">
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </>
                        ) : (
                          <label className="cursor-pointer text-sm text-green-600 dark:text-green-400 hover:text-green-700 font-medium transition-colors">
                            {uploadSyllabusMutation.isPending ? 'Uploading...' : '+ Upload PDF'}
                            <input
                              type="file"
                              accept="application/pdf"
                              className="hidden"
                              onChange={handleUploadSyllabus}
                              disabled={uploadSyllabusMutation.isPending}
                            />
                          </label>
                        )}
                      </div>
                    }
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-2">
                  <button
                    onClick={() => { setShowSettings(false); handleArchive() }}
                    disabled={archiveMutation.isPending}
                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Archive size={12} />
                    {archiveMutation.isPending ? 'Archiving…' : 'Archive Subject'}
                  </button>
                  <button
                    onClick={() => { setShowSettings(false); setShowDeleteConfirm(true) }}
                    className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                  >
                    <Trash2 size={12} />
                    Delete Subject
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>

        {/* Topic picker modal */}
        {subject?.units && topicPicker && !subject.archived && (
          <TopicPickerModal
            isOpen={!!topicPicker}
            onClose={() => setTopicPicker(null)}
            units={subject.units}
            mode={topicPicker}
            currentId={currentTopicId}
            nextId={nextTopicId}
            onPick={(topic, unit) => handlePickTopic(topic, unit, topicPicker)}
          />
        )}

        {/* Delete confirm modal */}
        <ConfirmModal
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          title="Delete subject"
          message={
            <>
              This will permanently delete <strong className="text-zinc-900 dark:text-white">{subject?.name}</strong> and all its units and topics. This action cannot be undone.
            </>
          }
          confirmText="Delete"
          loading={deleteMutation.isPending}
        />

        {/* Syllabus delete confirm modal */}
        <ConfirmModal
          isOpen={showSyllabusDeleteConfirm}
          onClose={() => setShowSyllabusDeleteConfirm(false)}
          onConfirm={handleConfirmDeleteSyllabus}
          title="Delete Syllabus"
          message="Are you sure you want to delete the syllabus PDF? This action cannot be undone."
          confirmText="Delete Syllabus"
          loading={deleteSyllabusMutation.isPending}
        />

      </div>
    </div>
  )
}
