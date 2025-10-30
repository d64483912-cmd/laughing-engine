import React from 'react'
import { motion } from 'framer-motion'
import { Copy, ThumbsUp, ThumbsDown, RotateCcw, ExternalLink } from 'lucide-react'
import { Message, Citation } from '../types'
import { cn } from '../lib/utils'
import { formatTimestamp } from '../lib/utils'

interface MessageBubbleProps {
  message: Message
  isLast?: boolean
  onRegenerate?: () => void
  onCopy?: () => void
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isLast, 
  onRegenerate,
  onCopy 
}) => {
  const isUser = message.role === 'user'
  const isStreaming = message.isStreaming
  
  return (
    <motion.div
      className={cn(
        "flex w-full mb-6",
        isUser ? "justify-end" : "justify-start"
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className={cn(
        "flex max-w-[85%] md:max-w-[75%]",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        {/* Avatar */}
        <div className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
          isUser 
            ? "bg-accent text-white ml-3" 
            : "bg-accentSecondary text-white mr-3"
        )}>
          {isUser ? "You" : "N"}
        </div>
        
        {/* Message Content */}
        <div className={cn(
          "message-bubble",
          isUser 
            ? "bg-userMessage" 
            : "bg-card shadow-soft border border-border/30"
        )}>
          {/* Message Text */}
          <div className={cn(
            "text-text-primary leading-relaxed",
            isStreaming && "typing-indicator"
          )}>
            {message.content}
            {isStreaming && (
              <motion.span
                className="inline-block w-1 h-4 bg-accent ml-1"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            )}
          </div>
          
          {/* Citations */}
          {message.citations && message.citations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/20">
              <div className="text-xs text-text-secondary mb-2 font-medium">
                Sources
              </div>
              <div className="space-y-2">
                {message.citations.map((citation, index) => (
                  <motion.div
                    key={citation.id}
                    className={cn(
                      "p-2 rounded-lg bg-background/50 border border-border/30",
                      "hover:border-accent/30 transition-colors duration-200"
                    )}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="text-xs font-medium text-text-primary flex items-center">
                          <span className="w-5 h-5 bg-accent/10 text-accent rounded text-[10px] flex items-center justify-center mr-2">
                            {index + 1}
                          </span>
                          {citation.title}
                        </div>
                        <div className="text-xs text-text-secondary mt-1 line-clamp-2">
                          {citation.snippet}
                        </div>
                        <div className="text-xs text-text-secondary/60 mt-1">
                          {citation.source}
                        </div>
                      </div>
                      {citation.url && (
                        <a
                          href={citation.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 p-1 text-text-secondary hover:text-accent transition-colors"
                        >
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          
          {/* Follow-up Questions */}
          {message.followUps && message.followUps.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/20">
              <div className="text-xs text-text-secondary mb-2 font-medium">
                Follow up
              </div>
              <div className="flex flex-wrap gap-2">
                {message.followUps.map((followUp, index) => (
                  <button
                    key={index}
                    className={cn(
                      "px-3 py-1.5 text-xs rounded-full",
                      "border border-accent/30 text-accent hover:bg-accent/5",
                      "transition-colors duration-200"
                    )}
                    onClick={() => {
                      // Handle follow-up click
                      console.log('Follow up clicked:', followUp)
                    }}
                  >
                    {followUp}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Message Actions */}
          {!isUser && !isStreaming && (
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/20">
              <div className="text-xs text-text-secondary">
                {formatTimestamp(message.timestamp)}
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={onCopy}
                  className="p-1.5 text-text-secondary hover:text-accent transition-colors duration-200"
                  title="Copy message"
                >
                  <Copy size={14} />
                </button>
                <button
                  className="p-1.5 text-text-secondary hover:text-accentSecondary transition-colors duration-200"
                  title="Good response"
                >
                  <ThumbsUp size={14} />
                </button>
                <button
                  className="p-1.5 text-text-secondary hover:text-red-500 transition-colors duration-200"
                  title="Poor response"
                >
                  <ThumbsDown size={14} />
                </button>
                {isLast && onRegenerate && (
                  <button
                    onClick={onRegenerate}
                    className="p-1.5 text-text-secondary hover:text-accent transition-colors duration-200"
                    title="Regenerate response"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>
          )}
          
          {/* User message timestamp */}
          {isUser && (
            <div className="text-xs text-text-secondary/60 mt-2 text-right">
              {formatTimestamp(message.timestamp)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}