import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Send, Mic, Square } from 'lucide-react'
import { ChatMode } from '../types'
import { cn } from '../lib/utils'

interface InputDockProps {
  mode: ChatMode
  onSendMessage: (message: string) => void
  onModeChange: (mode: ChatMode) => void
  isLoading?: boolean
  onStop?: () => void
}

export const InputDock: React.FC<InputDockProps> = ({
  mode,
  onSendMessage,
  onModeChange,
  isLoading = false,
  onStop
}) => {
  const [message, setMessage] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isLoading) return
    
    onSendMessage(message)
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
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
      const maxHeight = 120 // Max height in pixels
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    }
  }
  
  React.useEffect(() => {
    adjustTextareaHeight()
  }, [message])
  
  const handleVoiceToggle = () => {
    setIsRecording(!isRecording)
    // Implement voice recording logic here
  }
  
  return (
    <motion.div
      className="bg-card border-t border-border/30 p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Mode Toggle (Mini) */}
        <div className="flex justify-center mb-3">
          <div className="flex bg-inactive rounded-xl p-1">
            <button
              onClick={() => onModeChange('academic')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200",
                mode === 'academic'
                  ? "bg-accent text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              🔍 Academic
            </button>
            <button
              onClick={() => onModeChange('clinical')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200",
                mode === 'clinical'
                  ? "bg-accentSecondary text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              ⚕️ Clinical
            </button>
          </div>
        </div>
        
        {/* Input Container */}
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-end space-x-3 bg-card rounded-xl border border-border/50 shadow-soft p-3">
            {/* Voice Button */}
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={cn(
                "flex-shrink-0 p-2 rounded-lg transition-all duration-200",
                isRecording
                  ? "bg-red-500 text-white"
                  : "text-text-secondary hover:text-accent hover:bg-accent/5"
              )}
              disabled={isLoading}
            >
              <Mic size={20} />
            </button>
            
            {/* Text Input */}
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Nelson-GPT anything..."
                className={cn(
                  "w-full resize-none border-0 outline-none bg-transparent",
                  "text-text-primary placeholder:text-text-secondary/60",
                  "text-sm leading-relaxed min-h-[20px] max-h-[120px]"
                )}
                style={{ height: 'auto' }}
                disabled={isLoading}
                rows={1}
              />
            </div>
            
            {/* Send/Stop Button */}
            {isLoading ? (
              <button
                type="button"
                onClick={onStop}
                className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                  "bg-red-500 hover:bg-red-600 text-white transition-colors duration-200"
                )}
              >
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <motion.button
                type="submit"
                disabled={!message.trim()}
                className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                  "transition-all duration-200",
                  message.trim()
                    ? "bg-accent hover:bg-accent-hover text-white hover:shadow-md"
                    : "bg-inactive text-text-secondary cursor-not-allowed"
                )}
                whileHover={message.trim() ? { scale: 1.05 } : {}}
                whileTap={message.trim() ? { scale: 0.95 } : {}}
              >
                <Send size={14} className={message.trim() ? "translate-x-0.5" : ""} />
              </motion.button>
            )}
          </div>
          
          {/* Input Help Text */}
          <div className="flex items-center justify-between mt-2 px-1">
            <div className="text-xs text-text-secondary/60">
              Press <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">↵</kbd> to send, 
              <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">Shift</kbd> + 
              <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">↵</kbd> for new line
            </div>
            {message.length > 0 && (
              <div className="text-xs text-text-secondary/60">
                {message.length} characters
              </div>
            )}
          </div>
        </form>
      </div>
    </motion.div>
  )
}