import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic } from 'lucide-react'
import { ChatMode } from '../types'
import { useStore } from '../store/useStore'
import { cn } from '../lib/utils'

interface WelcomeInputProps {
  onSubmit: (message: string, mode: ChatMode) => void
}

export const WelcomeInput: React.FC<WelcomeInputProps> = ({ onSubmit }) => {
  const [message, setMessage] = useState('')
  const [selectedMode, setSelectedMode] = useState<ChatMode>('academic')
  const [isAnimating, setIsAnimating] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isAnimating) return
    
    setIsAnimating(true)
    onSubmit(message, selectedMode)
    
    // Clear input after animation starts
    setTimeout(() => {
      setMessage('')
      setIsAnimating(false)
    }, 400)
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }
  
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      const maxHeight = window.innerHeight * 0.2 // Max 20% of viewport
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    }
  }
  
  React.useEffect(() => {
    adjustTextareaHeight()
  }, [message])
  
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen px-4 py-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* Nelson-GPT Brand */}
      <motion.div
        className="mb-12"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <h1 className="text-2xl font-semibold text-text-primary text-center">
          Nelson-GPT
        </h1>
        <p className="text-text-secondary text-center mt-2 text-sm">
          Pediatric Knowledge at Your Fingertips
        </p>
      </motion.div>
      
      {/* Hero Input Container */}
      <motion.div
        className={cn(
          "w-full max-w-2xl transition-all duration-400 ease-out",
          isAnimating && "transform translate-y-[60vh] scale-75"
        )}
        layout
      >
        <motion.form
          onSubmit={handleSubmit}
          className="bg-card rounded-xl shadow-soft border border-border/50 overflow-hidden"
          style={{ minHeight: '30vh' }}
          whileHover={{ boxShadow: 'rgba(0,0,0,0.08) 0 6px 25px' }}
          transition={{ duration: 0.2 }}
        >
          {/* Mode Toggle */}
          <div className="p-4 border-b border-border/30">
            <label className="block text-sm font-medium text-text-secondary mb-3">
              Mode
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setSelectedMode('academic')}
                className={cn(
                  "flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  selectedMode === 'academic'
                    ? "bg-accent text-white shadow-sm"
                    : "bg-inactive text-text-secondary hover:bg-border/50"
                )}
              >
                🔍 Academic
              </button>
              <button
                type="button"
                onClick={() => setSelectedMode('clinical')}
                className={cn(
                  "flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  selectedMode === 'clinical'
                    ? "bg-accentSecondary text-white shadow-sm"
                    : "bg-inactive text-text-secondary hover:bg-border/50"
                )}
              >
                ⚕️ Clinical
              </button>
            </div>
          </div>
          
          {/* Main Input Area */}
          <div className="p-4 flex-1 flex flex-col">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Nelson-GPT anything..."
              className={cn(
                "w-full resize-none border-0 outline-none bg-transparent",
                "text-text-primary placeholder:text-text-secondary/60",
                "text-base leading-relaxed min-h-[120px]"
              )}
              style={{ height: 'auto' }}
              disabled={isAnimating}
            />
            
            {/* Bottom Actions */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
              <button
                type="button"
                className="p-2 text-text-secondary hover:text-accent transition-colors duration-200"
                disabled={isAnimating}
              >
                <Mic size={20} />
              </button>
              
              <motion.button
                type="submit"
                disabled={!message.trim() || isAnimating}
                className={cn(
                  "w-11 h-11 rounded-full flex items-center justify-center",
                  "transition-all duration-200 shadow-sm",
                  message.trim() && !isAnimating
                    ? "bg-accent hover:bg-accent-hover text-white hover:shadow-md"
                    : "bg-inactive text-text-secondary cursor-not-allowed"
                )}
                whileHover={message.trim() && !isAnimating ? { scale: 1.05 } : {}}
                whileTap={message.trim() && !isAnimating ? { scale: 0.95 } : {}}
              >
                <Send size={18} className={message.trim() && !isAnimating ? "translate-x-0.5" : ""} />
              </motion.button>
            </div>
          </div>
        </motion.form>
      </motion.div>
      
      {/* Welcome Suggestions */}
      <AnimatePresence>
        {!isAnimating && (
          <motion.div
            className="mt-8 max-w-2xl w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { text: "Kawasaki disease diagnostic criteria", icon: "🔍" },
                { text: "Neonatal hypoglycemia management", icon: "⚕️" },
                { text: "Adolescent depression screening", icon: "🧠" },
                { text: "Immunization schedule updates", icon: "💉" },
              ].map((suggestion, index) => (
                <motion.button
                  key={index}
                  onClick={() => setMessage(suggestion.text)}
                  className={cn(
                    "p-3 text-left rounded-xl border border-border/50 bg-card",
                    "hover:border-accent/30 hover:bg-accent/5 transition-all duration-200",
                    "text-sm text-text-secondary"
                  )}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="mr-2">{suggestion.icon}</span>
                  {suggestion.text}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}