import { useState, useRef } from 'react'
import { AlertCircle } from 'lucide-react'
import Modal from '../../components/Modal'

export default function UploadContentModal({ isOpen, onClose, unit, uploadMaterialMutation }) {
  const fileInputRef = useRef(null)
  const pendingTopicIdRef = useRef(null)
  const [error, setError] = useState('')

  const handleClose = () => {
    setError('')
    onClose()
  }

  const handleTopicClick = (topicId) => {
    setError('')
    pendingTopicIdRef.current = topicId
    if (fileInputRef.current) fileInputRef.current.value = ''
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    const topicId = pendingTopicIdRef.current
    if (!file || !topicId) return

    const allowedTypes = [
      "audio/mpeg", "audio/mp4", "video/mp4", "video/x-matroska",
      "application/pdf", "image/jpeg", "image/png", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Unsupported file type. Please upload a valid document, image, or media file.")
      e.target.value = ''
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be 50MB or less.")
      e.target.value = ''
      return
    }

    e.target.value = ''
    handleClose()
    // Errors are surfaced via UploadContext / UploadProgressIndicator
    uploadMaterialMutation.mutate({ unitId: unit.id, topicId, file })
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={`Add Content to ${unit.title}`}>
      <div className="pt-2 pb-4">
        <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-4 px-2">Select a topic to upload your material to:</p>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2.5 text-xs text-red-700 dark:text-red-400 mb-3 mx-1">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="audio/mpeg,audio/mp4,video/mp4,video/x-matroska,application/pdf,image/jpeg,image/png,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />

        <div className="space-y-2 px-1 max-h-[60vh] overflow-y-auto">
          {unit.topics.length === 0 ? (
            <p className="text-xs text-zinc-400 italic">No topics available in this unit.</p>
          ) : (
            unit.topics.map(topic => (
              <button
                type="button"
                key={topic.id}
                onClick={() => handleTopicClick(topic.id)}
                className="w-full text-left px-4 py-3 bg-zinc-50 hover:bg-green-50 dark:bg-zinc-900 dark:hover:bg-[#222] border border-zinc-100 dark:border-zinc-800 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-200 transition-colors"
              >
                {topic.title}
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
