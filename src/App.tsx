import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { WelcomeInput } from './components/WelcomeInput'
import { ChatContainer } from './components/ChatContainer'
import { Sidebar } from './components/Sidebar'
import { useStore } from './store/useStore'
import { ChatService } from './services/ChatService'
import { ChatMode } from './types'
import { Menu } from 'lucide-react'
import { cn } from './lib/utils'

function App() {
  const {
    isWelcomeScreen,
    currentChat,
    sidebarOpen,
    setSidebarOpen,
    setWelcomeScreen,
    createChat,
    setCurrentChat,
    addMessage,
    updateMessage,
    setLoading,
    setError
  } = useStore()
  
  // Initialize chat service
  const chatService = new ChatService()
  
  // Handle new message from welcome screen
  const handleWelcomeMessage = async (message: string, mode: ChatMode) => {
    try {
      setLoading(true)
      setError(undefined)
      
      // Create new chat and add user message
      const chatId = createChat(mode)
      addMessage(chatId, {
        content: message,
        role: 'user'
      })
      
      // Add streaming assistant message
      const assistantMessageId = Date.now().toString()
      addMessage(chatId, {
        content: '',
        role: 'assistant',
        isStreaming: true
      })
      
      // Start streaming response
      await chatService.sendMessage({
        query: message,
        mode,
        chatId
      }, {
        onChunk: (chunk) => {
          updateMessage(chatId, assistantMessageId, {
            content: chunk.content,
            isStreaming: !chunk.isComplete,
            citations: chunk.citations,
            followUps: chunk.followUps
          })
        },
        onError: (error) => {
          setError(error)
          updateMessage(chatId, assistantMessageId, {
            content: 'Sorry, I encountered an error while processing your request. Please try again.',
            isStreaming: false
          })
        },
        onComplete: () => {
          updateMessage(chatId, assistantMessageId, {
            isStreaming: false
          })
        }
      })
      
      setWelcomeScreen(false)
    } catch (error) {
      console.error('Error sending message:', error)
      setError('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  // Handle message from chat screen
  const handleChatMessage = async (message: string) => {
    if (!currentChat) return
    
    try {
      setLoading(true)
      setError(undefined)
      
      // Add user message
      addMessage(currentChat.id, {
        content: message,
        role: 'user'
      })
      
      // Add streaming assistant message
      const assistantMessageId = Date.now().toString()
      addMessage(currentChat.id, {
        content: '',
        role: 'assistant',
        isStreaming: true
      })
      
      // Start streaming response
      await chatService.sendMessage({
        query: message,
        mode: currentChat.mode,
        chatId: currentChat.id
      }, {
        onChunk: (chunk) => {
          updateMessage(currentChat.id, assistantMessageId, {
            content: chunk.content,
            isStreaming: !chunk.isComplete,
            citations: chunk.citations,
            followUps: chunk.followUps
          })
        },
        onError: (error) => {
          setError(error)
          updateMessage(currentChat.id, assistantMessageId, {
            content: 'Sorry, I encountered an error while processing your request. Please try again.',
            isStreaming: false
          })
        },
        onComplete: () => {
          updateMessage(currentChat.id, assistantMessageId, {
            isStreaming: false
          })
        }
      })
    } catch (error) {
      console.error('Error sending message:', error)
      setError('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  const handleBackToWelcome = () => {
    setWelcomeScreen(true)
    setCurrentChat('')
  }
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle sidebar with Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSidebarOpen(!sidebarOpen)
      }
      
      // New chat with Cmd/Ctrl + N
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        const chatId = createChat('academic')
        setCurrentChat(chatId)
        setWelcomeScreen(false)
      }
      
      // Close sidebar with Escape
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false)
      }
      
      // Focus search with /
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        const activeElement = document.activeElement
        if (activeElement?.tagName !== 'INPUT' && activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault()
          setSidebarOpen(true)
          // Focus search input after a short delay
          setTimeout(() => {
            const searchInput = document.querySelector('input[placeholder="Search chats..."]') as HTMLInputElement
            searchInput?.focus()
          }, 100)
        }
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen, setSidebarOpen, createChat, setCurrentChat, setWelcomeScreen])
  
  return (
    <Router>
      <div className="h-screen bg-background overflow-hidden">
        {/* Main Content */}
        <div className="relative h-full flex">
          {/* Sidebar */}
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />
          
          {/* Main Area */}
          <div className="flex-1 flex flex-col relative">
            {/* Mobile Header */}
            {!isWelcomeScreen && (
              <div className={cn(
                "lg:hidden bg-card border-b border-border/30 px-4 py-3 flex items-center justify-between",
                sidebarOpen && "hidden"
              )}>
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 hover:bg-inactive rounded-xl transition-colors duration-200"
                >
                  <Menu size={20} className="text-text-secondary" />
                </button>
                <div className="text-sm font-medium text-text-primary">
                  Nelson-GPT
                </div>
                <div className="w-10" /> {/* Spacer for centering */}
              </div>
            )}
            
            {/* Content Area */}
            <div className="flex-1 relative overflow-hidden">
              <AnimatePresence mode="wait">
                {isWelcomeScreen ? (
                  <WelcomeInput 
                    key="welcome"
                    onSubmit={handleWelcomeMessage} 
                  />
                ) : currentChat ? (
                  <ChatContainer
                    key={`chat-${currentChat.id}`}
                    chat={currentChat}
                    onSendMessage={handleChatMessage}
                    onBack={handleBackToWelcome}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-text-secondary">
                      <div className="text-lg mb-2">No chat selected</div>
                      <div className="text-sm">Choose a chat from the sidebar or start a new conversation</div>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        
        {/* Desktop Sidebar Toggle */}
        {!sidebarOpen && !isWelcomeScreen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="hidden lg:block fixed top-4 left-4 p-2 bg-card hover:bg-inactive border border-border/30 rounded-xl shadow-soft transition-all duration-200 z-30"
          >
            <Menu size={18} className="text-text-secondary" />
          </button>
        )}
        
        {/* Keyboard Shortcut Overlay */}
        <div className="fixed bottom-4 right-4 text-xs text-text-secondary/40 space-y-1 pointer-events-none hidden lg:block">
          <div>Press <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">⌘K</kbd> for sidebar</div>
          <div>Press <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">/</kbd> to search</div>
          <div>Press <kbd className="px-1 py-0.5 bg-inactive rounded text-[10px]">⌘N</kbd> for new chat</div>
        </div>
      </div>
    </Router>
  )
}

export default App