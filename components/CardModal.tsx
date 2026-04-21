"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"

interface CardModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (question: string, answer: string) => void
  editCard?: { question: string; answer: string } | null
  title: string
}

export default function CardModal({
  isOpen,
  onClose,
  onSave,
  editCard = null,
  title,
}: CardModalProps) {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [showErrors, setShowErrors] = useState(false)

  // Sync state with props when modal opens
  useEffect(() => {
    if (isOpen) {
      if (editCard) {
        setQuestion(editCard.question)
        setAnswer(editCard.answer)
      } else {
        setQuestion("")
        setAnswer("")
      }
      setShowErrors(false)
    }
  }, [editCard, isOpen])

  const isValid = question.trim().length > 0 && answer.trim().length > 0

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isValid) {
      setShowErrors(true)
      return
    }
    onSave(question, answer)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={onClose}
        >
          {/* Main Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full max-w-[480px] bg-[#111111] border border-[#222222] rounded-[16px] shadow-2xl overflow-hidden pointer-events-auto"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
          >
            {/* Header */}
            <div className="px-8 py-6 flex items-center justify-between border-b border-[#222222]">
              <h2 className="text-xl font-heading font-medium text-white">{title}</h2>
              <button 
                onClick={onClose}
                className="text-secondary hover:text-white transition-colors p-1"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form Content */}
            <div className="p-8 space-y-6">
              {/* Question Field */}
              <div className="space-y-2 relative" style={{ zIndex: 10 }}>
                <label className="text-xs uppercase tracking-widest font-bold text-secondary">
                  Question
                </label>
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  tabIndex={0}
                  style={{ 
                    pointerEvents: 'auto', 
                    position: 'relative', 
                    zIndex: 20 
                  }}
                  className={`w-full bg-[#1a1a1a] border rounded-xl p-4 text-white focus:outline-none focus:border-accent transition-all resize-none placeholder:text-secondary/30 ${
                    showErrors && !question.trim() ? "border-red-500" : "border-[#333]"
                  }`}
                  placeholder="Enter the question..."
                />
                {showErrors && !question.trim() && (
                  <p className="text-red-500 text-[10px] uppercase tracking-wider font-bold">This field is required</p>
                )}
              </div>

              {/* Answer Field */}
              <div className="space-y-2 relative" style={{ zIndex: 10 }}>
                <label className="text-xs uppercase tracking-widest font-bold text-secondary">
                  Answer
                </label>
                <textarea
                  rows={3}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  tabIndex={0}
                  style={{ 
                    pointerEvents: 'auto', 
                    position: 'relative', 
                    zIndex: 20 
                  }}
                  className={`w-full bg-[#1a1a1a] border rounded-xl p-4 text-white focus:outline-none focus:border-accent transition-all resize-none placeholder:text-secondary/30 ${
                    showErrors && !answer.trim() ? "border-red-500" : "border-[#333]"
                  }`}
                  placeholder="Enter the answer..."
                />
                {showErrors && !answer.trim() && (
                  <p className="text-red-500 text-[10px] uppercase tracking-wider font-bold">This field is required</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-4 pt-4 relative" style={{ zIndex: 10 }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-lg border border-[#333] text-secondary hover:bg-[#222] hover:text-white transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!isValid}
                  className={`px-6 py-2.5 rounded-lg bg-accent text-white font-medium shadow-lg transition-all ${
                    isValid 
                      ? "hover:bg-accent/90 shadow-accent/20 cursor-pointer pointer-events-auto" 
                      : "opacity-50 cursor-not-allowed pointer-events-none"
                  }`}
                  style={{ position: 'relative', zIndex: 20 }}
                >
                  Save Card
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
