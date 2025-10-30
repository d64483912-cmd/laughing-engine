import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MoreVertical, Share, Edit3, Trash2 } from 'lucide-react'
import { MessageBubble } from './MessageBubble'
import { InputDock } from './InputDock'
import { useStore } from '../store/useStore'
import { cn, scrollToBottom } from '../lib/utils'
import { Chat, Message } from '../types'

interface ChatContainerProps {
  chat: Chat
  onSendMessage: (message: string) => void
  onBack: () => void
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  chat,
  onSendMessage,
  onBack
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const [showMenu, setShowMenu] = React.useState(false)
  const [isRenaming, setIsRenaming] = React.useState(false)
  const [newTitle, setNewTitle] = React.useState(chat.title)
  
  const { renameChat, deleteChat, pinChat } = useStore()
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesContainerRef.current) {
      scrollToBottom(messagesContainerRef.current)
    }
  }, [chat.messages])
  
  const handleRename = () => {
    if (newTitle.trim() && newTitle !== chat.title) {
      renameChat(chat.id, newTitle.trim())
    }
    setIsRenaming(false)
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRename()
    } else if (e.key === 'Escape') {
      setNewTitle(chat.title)
      setIsRenaming(false)
    }
  }
  
  const handleShare = () => {
    // Implement share functionality
    navigator.share?.({
      title: `Nelson-GPT Chat: ${chat.title}`,
      text: `Check out this conversation with Nelson-GPT about pediatric medicine.`,
      url: window.location.href
    }).catch(() => {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
    })
    setShowMenu(false)
  }
  
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this chat?')) {
      deleteChat(chat.id)
      onBack()
    }
    setShowMenu(false)
  }
  
  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }
  
  const regenerateResponse = () => {
    // Get the last user message and regenerate response
    const lastUserMessage = [...chat.messages]
      .reverse()
      .find(msg => msg.role === 'user')
    
    if (lastUserMessage) {
      onSendMessage(lastUserMessage.content)
    }
  }
  
  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <motion.header
        className="h-16 bg-card border-b border-border/30 px-4 flex items-center justify-between shadow-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-inactive rounded-xl transition-colors duration-200"
          >
            <ArrowLeft size={20} className="text-text-secondary" />
          </button>
          
          {isRenaming ? (
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onBlur={handleRename}
              onKeyDown={handleKeyDown}
              className="bg-transparent border-b border-accent text-text-primary font-medium outline-none min-w-[200px]"
              autoFocus
            />
          ) : (
            <div className="flex items-center space-x-2">
              <h1 className="font-medium text-text-primary truncate max-w-[200px] md:max-w-[400px]">
                {chat.title}
              </h1>
              {chat.isPinned && (
                <span className="text-accent text-xs">📌</span>
              )}
            </div>
          )}
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-inactive rounded-xl transition-colors duration-200"
          >
            <MoreVertical size={20} className="text-text-secondary" />
          </button>
          
          <AnimatePresence>
            {showMenu && (
              <motion.div
                className="absolute right-0 top-12 bg-card border border-border/30 rounded-xl shadow-elevation py-1 min-w-[160px] z-50"
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <button
                  onClick={handleShare}
                  className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-inactive transition-colors duration-200 flex items-center space-x-2"
                >
                  <Share size={16} />
                  <span>Share</span>
                </button>
                <button
                  onClick={() => {
                    setIsRenaming(true)
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-inactive transition-colors duration-200 flex items-center space-x-2"
                >
                  <Edit3 size={16} />
                  <span>Rename</span>
                </button>
                <button
                  onClick={() => {
                    pinChat(chat.id)
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-inactive transition-colors duration-200 flex items-center space-x-2"
                >
                  <span className="text-accent">📌</span>
                  <span>{chat.isPinned ? 'Unpin' : 'Pin'}</span>
                </button>
                <div className="border-t border-border/30 my-1" />
                <button
                  onClick={handleDelete}
                  className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-red-50 transition-colors duration-200 flex items-center space-x-2"
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
      
      {/* Messages */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide"
      >
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="popLayout">
            {chat.messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isLast={index === chat.messages.length - 1}
                onCopy={() => copyMessage(message.content)}
                onRegenerate={message.role === 'assistant' ? regenerateResponse : undefined}
              />
            ))}
          </AnimatePresence>
          
          {/* Typing Indicator */}
          {chat.messages.some(m => m.isStreaming) && (
            <motion.div
              className="flex justify-start mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-accentSecondary rounded-full flex items-center justify-center text-white text-sm font-medium">
                  N
                </div>
                <div className="bg-card rounded-message px-4 py-3 shadow-soft border border-border/30">
                  <div className="flex items-center space-x-1 text-text-secondary">
                    <span className="text-sm">Nelson-GPT is thinking</span>
                    <div className="flex space-x-0.5">
                      <motion.div
                        className="w-1 h-1 bg-text-secondary rounded-full"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                      />
                      <motion.div
                        className="w-1 h-1 bg-text-secondary rounded-full"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                      />
                      <motion.div
                        className="w-1 h-1 bg-text-secondary rounded-full"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {/* Input Dock */}
      <InputDock
        mode={chat.mode}
        onSendMessage={onSendMessage}
        onModeChange={(mode) => {
          // Update chat mode if needed
        }}
      />
    </div>
  )
}