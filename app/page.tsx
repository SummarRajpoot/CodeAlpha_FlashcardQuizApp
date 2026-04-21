"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, ChevronLeft, ChevronRight, Brain, Trash2, Pencil, Shuffle } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import FlashCard from "@/components/FlashCard"
import CardModal from "@/components/CardModal"

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface Flashcard {
  id: string
  question: string
  answer: string
}

interface Toast {
  message: string
  id: number
}

const DEFAULT_CARDS: Flashcard[] = [
  { id: "1", question: "What is React?", answer: "A JavaScript library for building user interfaces" },
  { id: "2", question: "What is useState?", answer: "A React Hook that lets you add state to functional components" },
  { id: "3", question: "What is Tailwind CSS?", answer: "A utility-first CSS framework for rapid UI development" },
]

export default function FlashcardPage() {
  const [cards, setCards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<"add" | "edit">("add")
  const [mounted, setMounted] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("flashcards")
    if (saved && JSON.parse(saved).length > 0) {
      setCards(JSON.parse(saved))
    } else {
      setCards(DEFAULT_CARDS)
    }
    setMounted(true)
  }, [])

  // Save to localStorage when cards change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem("flashcards", JSON.stringify(cards))
    }
  }, [cards, mounted])

  const showToast = (message: string) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { message, id }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2000)
  }

  const nextCard = useCallback(() => {
    if (currentIndex >= cards.length - 1) return
    setIsFlipped(false)
    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1)
    }, 150)
  }, [currentIndex, cards.length])

  const prevCard = useCallback(() => {
    if (currentIndex <= 0) return
    setIsFlipped(false)
    setTimeout(() => {
      setCurrentIndex((prev) => prev - 1)
    }, 150)
  }, [currentIndex])

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return // Don't trigger if modal is open

      switch (e.key) {
        case "ArrowRight":
          nextCard()
          break
        case "ArrowLeft":
          prevCard()
          break
        case " ":
          e.preventDefault() // Prevent scroll
          toggleFlip()
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [nextCard, prevCard, toggleFlip, isModalOpen])

  const handleSaveCard = (question: string, answer: string) => {
    if (modalMode === "add") {
      const card: Flashcard = {
        id: crypto.randomUUID(),
        question,
        answer,
      }
      setCards([...cards, card])
      setCurrentIndex(cards.length)
      showToast("Card added!")
    } else {
      const updated = cards.map((c, i) =>
        i === currentIndex ? { ...c, question, answer } : c
      )
      setCards(updated)
      showToast("Card updated!")
    }
    setIsFlipped(false)
  }

  const deleteCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const updated = cards.filter((c) => c.id !== id)
    setCards(updated)
    if (currentIndex >= updated.length && updated.length > 0) {
      setCurrentIndex(updated.length - 1)
    }
    setIsFlipped(false)
    showToast("Card deleted!")
  }

  const shuffleCards = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5)
    setCards(shuffled)
    setCurrentIndex(0)
    setIsFlipped(false)
    showToast("Deck shuffled!")
  }

  const openAddModal = () => {
    setModalMode("add")
    setIsModalOpen(true)
  }

  const openEditModal = (e: React.MouseEvent) => {
    e.stopPropagation()
    setModalMode("edit")
    setIsModalOpen(true)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-accent/30 flex flex-col">
      {/* Progress Bar */}
      {cards.length > 0 && (
        <div className="fixed top-0 left-0 w-full h-[3px] bg-[#222] z-50">
          <motion.div
            className="h-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      {/* Header */}
      <header className="px-6 py-8 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <Brain size={24} />
            </div>
            <h1 className="text-2xl font-heading font-semibold tracking-tight">FlashCard</h1>
          </div>

          {cards.length > 0 && (
            <div className="hidden sm:flex items-center gap-3">
              <div className="bg-[#111] border border-[#222] px-2.5 py-1 rounded-full text-[10px] font-bold text-secondary uppercase tracking-widest">
                {cards.length} Cards
              </div>
              <button
                onClick={shuffleCards}
                className="p-2 text-secondary hover:text-accent transition-colors rounded-lg hover:bg-accent/5"
                title="Shuffle Deck"
              >
                <Shuffle size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {cards.length > 0 && (
            <div className="hidden md:block text-secondary text-sm font-medium">
              <span className="text-primary">{currentIndex + 1}</span> / {cards.length}
            </div>
          )}
          <button
            onClick={openAddModal}
            className="bg-accent hover:bg-accent/90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20 flex items-center gap-2"
          >
            <Plus size={16} /> Add Card
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-1/4 -left-20 w-64 h-64 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

        <AnimatePresence mode="wait">
          {cards.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center max-w-sm"
            >
              <div className="mb-6 mx-auto w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center text-secondary">
                <Plus size={32} />
              </div>
              <h2 className="text-xl font-heading mb-2">No flashcards yet</h2>
              <p className="text-secondary mb-8 leading-relaxed">
                Your deck is empty. Add a card to start learning!
              </p>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-full font-medium transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20"
              >
                <Plus size={18} />
                Add your first card
              </button>
            </motion.div>
          ) : (
            <div className="w-full max-w-2xl flex flex-col items-center gap-8">
              <div className="w-full relative group perspective-1000">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={cards[currentIndex].id}
                    initial={{ opacity: 0, x: 20, rotate: 1 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: -20, rotate: -1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="w-full"
                  >
                    <FlashCard
                      question={cards[currentIndex].question}
                      answer={cards[currentIndex].answer}
                      isFlipped={isFlipped}
                      onFlip={toggleFlip}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Hover Actions */}
                <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    onClick={openEditModal}
                    className="w-9 h-9 rounded-full bg-[#111] border border-[#222] flex items-center justify-center text-secondary hover:text-accent transition-all hover:scale-110 shadow-lg"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={(e) => deleteCard(cards[currentIndex].id, e)}
                    className="w-9 h-9 rounded-full bg-[#111] border border-[#222] flex items-center justify-center text-secondary hover:text-red-500 transition-all hover:scale-110 shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Toggle Flip Button */}
              <button
                onClick={toggleFlip}
                className="bg-accent hover:bg-accent/90 text-white px-10 py-4 rounded-full font-semibold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-accent/20"
              >
                {isFlipped ? "Hide Answer" : "Show Answer"}
              </button>

              {/* Navigation Controls */}
              <div className="w-full flex items-center justify-between mt-4">
                <button
                  onClick={prevCard}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 text-xs font-bold tracking-widest transition-all hover:text-accent disabled:opacity-20 px-4 py-2"
                >
                  <ChevronLeft size={18} /> PREVIOUS
                </button>

                {/* Dot Indicators */}
                <div className="flex items-center gap-2">
                  {cards.map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "w-1.5 h-1.5 rounded-full transition-all duration-300",
                        idx === currentIndex ? "bg-accent scale-150 shadow-[0_0_8px_rgba(99,102,241,0.5)]" : "bg-[#222]"
                      )}
                    />
                  ))}
                </div>

                <button
                  onClick={nextCard}
                  disabled={currentIndex === cards.length - 1}
                  className="flex items-center gap-2 text-xs font-bold tracking-widest transition-all hover:text-accent disabled:opacity-20 px-4 py-2"
                >
                  NEXT <ChevronRight size={18} />
                </button>
              </div>

              <div className="text-[10px] uppercase tracking-[0.2em] text-secondary/30 font-bold mt-2">
                ← → navigate  •  space to flip
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <CardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCard}
        title={modalMode === "add" ? "Add New Card" : "Edit Card"}
        editCard={modalMode === "edit" ? cards[currentIndex] : null}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-12 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none z-[200]">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-[#111] border-l-4 border-accent text-white px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 min-w-[200px]"
            >
              <span className="text-sm font-medium">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <footer className="mt-auto bg-[#0d0d0d] border-t border-[#222] px-6 py-10 md:px-12 text-[13px] text-[#666]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-10 md:gap-6">
          {/* Left Side */}
          <div className="flex flex-col gap-1">
            <h3 className="text-accent font-bold tracking-tight text-base mb-2">FlashCard</h3>
            <div className="flex flex-col gap-[4px]">
              <p className="text-[15px] text-[#aaaaaa] font-[500] leading-tight">
                Turn confusion into confidence
              </p>
              <p className="text-[12px] text-[#555555] leading-tight">
                Study smarter with interactive flashcards
              </p>
              <p className="text-[12px] text-[#555555] leading-tight">
                Create, flip, and master any topic at your own pace
              </p>
              <p className="text-[12px] text-[#555555] leading-tight">
                Built for students who take learning seriously
              </p>
              <p className="text-[12px] text-[#555555] leading-tight">
                Your personal revision tool — always ready, always helpful
              </p>
            </div>
          </div>

          {/* Center */}
          <div className="md:text-center space-y-1">
            <p className="font-medium text-[#888]">Built for CodeAlpha Internship — App Development Track</p>
            <p className="text-[11px] uppercase tracking-widest font-bold text-[#444]">Task 1 of 3</p>
          </div>

          {/* Right Side */}
          <div className="space-y-2 md:text-right">
            <p className="font-medium text-[#888]">Developed by M.Sun</p>
            <div className="flex items-center md:justify-end gap-4">
              <a
                href="https://github.com/SummarRajpoot"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors underline-offset-4 hover:underline"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/rana-summar-295a1a262/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors underline-offset-4 hover:underline"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-8 border-t border-[#222]/50 text-center">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#444]">
            © 2025 M.Sun Rajpoot · CodeAlpha Internship
          </p>
        </div>
      </footer>
    </div>
  )
}
