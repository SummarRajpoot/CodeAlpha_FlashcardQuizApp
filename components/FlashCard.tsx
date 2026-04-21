"use client"

import { motion } from "framer-motion"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface FlashCardProps {
  question: string
  answer: string
  isFlipped: boolean
  onFlip: () => void
}

export default function FlashCard({ question, answer, isFlipped, onFlip }: FlashCardProps) {
  return (
    <div 
      className="w-full h-[220px] perspective-1000 cursor-pointer group"
      onClick={onFlip}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        {/* Front Face */}
        <div 
          className={cn(
            "absolute inset-0 backface-hidden rounded-2xl border border-border shadow-xl",
            "bg-[#111111] border-[#222222] p-6 flex flex-col items-center justify-center text-center"
          )}
        >
          <div className="absolute top-4 left-6 text-[10px] uppercase tracking-widest text-secondary font-bold">
            Q
          </div>
          <p className="font-heading text-[18px] text-white leading-relaxed max-w-[80%]">
            {question}
          </p>
          <div className="absolute bottom-4 text-xs text-secondary/60 group-hover:text-accent transition-colors">
            Click to flip
          </div>
        </div>

        {/* Back Face */}
        <div 
          className={cn(
            "absolute inset-0 backface-hidden rounded-2xl border shadow-xl rotate-y-180",
            "bg-[#1a1a2e] border-[#6366f1] p-6 flex flex-col items-center justify-center text-center"
          )}
        >
          <div className="absolute top-4 left-6 text-[10px] uppercase tracking-widest text-accent font-bold">
            A
          </div>
          <p className="font-heading text-[18px] text-white leading-relaxed max-w-[80%]">
            {answer}
          </p>
          <div className="absolute bottom-4 text-xs text-secondary/60 group-hover:text-accent transition-colors">
            Click to flip back
          </div>
        </div>
      </motion.div>
    </div>
  )
}
