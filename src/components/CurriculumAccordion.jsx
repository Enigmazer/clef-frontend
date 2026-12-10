import { useState } from 'react'
import { ChevronDown, ChevronRight, Layers, BookOpen, CheckSquare, Square } from 'lucide-react'
import TopicMaterialPill from './TopicMaterialPill'

// ─── helpers ──────────────────────────────────────────────────────────────────
function formatDate(instant) {
  if (!instant) return '—'
  return new Date(instant).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── TopicRow ─────────────────────────────────────────────────────────────────
// Props:
//   topic             – topic object
//   isCurrent         – bool
//   isNext            – bool
//   isDone            – bool
//   isInHomework      – bool  ← topic is part of an active (future-due) homework
//   subjectId         – number
//   unitId            – number
//   isArchived        – bool (teacher only, optional)
//   onToggleComplete  – (unitId, topicId) => void (teacher only, optional)
function TopicRow({ topic, isCurrent, isNext, isDone, isInHomework, subjectId, unitId, isArchived, onToggleComplete }) {
  const [materialsOpen, setMaterialsOpen] = useState(false)
  const isTeacher = typeof onToggleComplete === 'function'

  return (
    <div className={`flex flex-col relative ${
      isCurrent ? 'bg-green-50 dark:bg-green-950/30'
      : isNext   ? 'bg-blue-50/50 dark:bg-blue-950/20'
      : isInHomework ? 'bg-amber-50/60 dark:bg-amber-900/10'
      : ''
    }`}>

      <div
        className="flex items-start gap-4 px-10 py-3 cursor-pointer group/row hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
        onClick={() => setMaterialsOpen(o => !o)}
      >
        <div className="flex flex-col flex-1 min-w-0 pr-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5 min-w-0">
              {/* Teacher-only: Mobile Left-side Checkbox Toggle */}
              {isTeacher && !isArchived && (
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); onToggleComplete(unitId, topic.id) }}
                  aria-label={isDone ? `Mark "${topic.title}" incomplete` : `Mark "${topic.title}" complete`}
                  aria-pressed={isDone}
                  className="sm:hidden mt-[3px] shrink-0 text-zinc-400 dark:text-zinc-500 hover:text-green-500 transition-colors"
                >
                  {isDone ? <CheckSquare size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" /> : <Square size={16} aria-hidden="true" />}
                </button>
              )}
              <span className={`text-sm ${
                isDone      ? 'text-zinc-400 dark:text-zinc-500 line-through'
                : isCurrent ? 'text-green-700 dark:text-green-400 font-medium'
                : isInHomework ? 'text-zinc-800 dark:text-zinc-200 font-medium'
                : 'text-zinc-700 dark:text-zinc-300'
              }`}>
                {topic.title}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Teacher-only: mark complete/incomplete button (PC) */}
              {isTeacher && !isArchived && (
                <div className="hidden sm:flex opacity-0 group-hover/row:opacity-100 transition-opacity items-center pr-3 border-r border-zinc-200 dark:border-[#333]">
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); onToggleComplete(unitId, topic.id) }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isDone
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                        : 'bg-green-500 hover:bg-green-600 text-white shadow-sm'
                    }`}
                  >
                    {isDone ? 'Mark incomplete' : 'Mark complete'}
                  </button>
                </div>
              )}

              {/* Status badges — priority: Current > Next > HW > Done-date */}
              <div className="flex items-center gap-1.5">
                {isCurrent && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-md">
                    Current
                  </span>
                )}
                {isNext && !isCurrent && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-md">
                    Next
                  </span>
                )}
                {isInHomework && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-2 py-0.5 rounded-md">
                    <BookOpen size={9} />
                    HW
                  </span>
                )}
                {isDone && (
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {formatDate(topic.completedAt)}
                  </span>
                )}
              </div>

              <div className="text-zinc-400 shrink-0 ml-1">
                {topic.topicMaterials?.length > 0 && (
                  materialsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />
                )}
              </div>
            </div>
          </div>

          {materialsOpen && topic.topicMaterials?.length > 0 && (
            <div className="flex flex-col gap-2 mt-4 mb-2" onClick={e => e.stopPropagation()}>
              {topic.topicMaterials.map(mat => (
                <TopicMaterialPill
                  key={mat.id}
                  subjectId={subjectId}
                  unitId={unitId}
                  topicId={topic.id}
                  material={mat}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── UnitAccordion ────────────────────────────────────────────────────────────
// Props:
//   unit              – unit object (with .topics array)
//   currentTopicId    – number | null
//   nextTopicId       – number | null
//   homeworkTopicIds  – Set<number>  topics that have active (future-due) homework
//   subjectId         – number
//   isArchived        – bool (teacher only, optional)
//   onToggleComplete  – (unitId, topicId) => void (teacher only, optional)
export function UnitAccordion({ unit, currentTopicId, nextTopicId, homeworkTopicIds, subjectId, isArchived, onToggleComplete }) {
  const [open, setOpen] = useState(true)
  const completedCount = unit.topics.filter(t => t.completedAt).length
  const hwCount = unit.topics.filter(t => homeworkTopicIds?.has(t.id)).length

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden mb-3 last:mb-0">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors outline-none text-left"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
          <Layers size={15} className="text-green-500 shrink-0" />
          <span className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{unit.title}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Homework badge on the unit — only shown when some topics in this unit have homework */}
          {hwCount > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-2 py-0.5 rounded-md">
              <BookOpen size={9} />
              {hwCount} HW
            </span>
          )}

          <div className="flex items-center gap-3 pl-2 border-l border-zinc-200 dark:border-[#333]">
            <span className="text-xs text-zinc-400 dark:text-zinc-500 hidden sm:inline">
              {completedCount}/{unit.topics.length} done
            </span>
            {open
              ? <ChevronDown size={15} className="text-zinc-400 shrink-0" />
              : <ChevronRight size={15} className="text-zinc-400 shrink-0" />}
          </div>
        </div>
      </button>

      {open && (
        <div className="divide-y divide-zinc-100 dark:divide-[#2a2a2a] bg-zinc-50 dark:bg-zinc-950 animate-fade-in">
          {unit.topics.length === 0 && (
            <p className="px-10 py-3 text-xs text-zinc-400 italic">No topics in this unit.</p>
          )}
          {unit.topics.map(topic => (
            <TopicRow
              key={topic.id}
              topic={topic}
              isCurrent={topic.id === currentTopicId}
              isNext={topic.id === nextTopicId}
              isDone={!!topic.completedAt}
              isInHomework={homeworkTopicIds?.has(topic.id) ?? false}
              subjectId={subjectId}
              unitId={unit.id}
              isArchived={isArchived}
              onToggleComplete={onToggleComplete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
