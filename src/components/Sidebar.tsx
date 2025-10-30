import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  MessageSquare, 
  Pin, 
  Search, 
  Settings, 
  User, 
  LogOut, 
  ChevronLeft,
  Edit3,
  Trash2,
  MoreHorizontal
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatTimestamp, cn, truncateText } from '../lib/utils'
import { Chat } from '../types'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const {
    chats,
    currentChat,
    user,
    createChat,
    setCurrentChat,
    deleteChat,
    renameChat,
    pinChat
  } = useStore()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [showMenu, setShowMenu] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  
  // Filter and sort chats
  const filteredChats = chats
    .filter(chat => 
      chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.messages.some(msg => 
        msg.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    )
    .sort((a, b) => {
      // Pinned chats first
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      // Then by updatedAt
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  
  const handleNewChat = () => {
    const chatId = createChat('academic')
    setCurrentChat(chatId)
    onClose()
  }
  
  const handleChatClick = (chat: Chat) => {
    setCurrentChat(chat.id)
    onClose()
  }
  
  const handleRename = (chatId: string, newTitle: string) => {
    if (newTitle.trim() && newTitle !== chats.find(c => c.id === chatId)?.title) {
      renameChat(chatId, newTitle.trim())
    }
    setEditingId(null)
    setEditTitle('')
  }
  
  const startEditing = (chat: Chat) => {
    setEditingId(chat.id)
    setEditTitle(chat.title)
    setShowMenu(null)
  }
  
  const handleKeyDown = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === 'Enter') {
      handleRename(chatId, editTitle)
    } else if (e.key === 'Escape') {
      setEditingId(null)
      setEditTitle('')
    }
  }
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Sidebar */}
          <motion.div
            className="fixed left-0 top-0 h-full w-80 bg-card border-r border-border/30 z-50 flex flex-col shadow-elevation"
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="p-4 border-b border-border/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-white text-sm font-medium">
                    N
                  </div>
                  <div>
                    <div className="font-medium text-text-primary">Nelson-GPT</div>
                    <div className="text-xs text-text-secondary">Pediatric AI Assistant</div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-inactive rounded-lg transition-colors lg:hidden"
                >
                  <ChevronLeft size={18} className="text-text-secondary" />
                </button>
              </div>
              
              {/* New Chat Button */}
              <button
                onClick={handleNewChat}
                className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-2.5 px-4 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Plus size={18} />
                <span>New Chat</span>
              </button>
            </div>
            
            {/* Search */}
            <div className="p-4 border-b border-border/30">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-border/50 rounded-xl text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
            </div>
            
            {/* Chat List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {filteredChats.length === 0 ? (
                <div className="p-4 text-center text-text-secondary">
                  {searchQuery ? 'No chats found' : 'No chats yet'}
                </div>
              ) : (
                <div className="p-2">
                  {/* Pinned Chats */}
                  {filteredChats.some(chat => chat.isPinned) && (
                    <div className="mb-4">
                      <div className="px-2 py-1 text-xs font-medium text-text-secondary uppercase tracking-wide flex items-center space-x-1">
                        <Pin size={12} />
                        <span>Pinned</span>
                      </div>
                      {filteredChats
                        .filter(chat => chat.isPinned)
                        .map((chat) => (
                          <ChatItem
                            key={chat.id}
                            chat={chat}
                            isActive={currentChat?.id === chat.id}
                            isEditing={editingId === chat.id}
                            editTitle={editTitle}
                            showMenu={showMenu === chat.id}
                            onChatClick={handleChatClick}
                            onMenuToggle={(id) => setShowMenu(showMenu === id ? null : id)}
                            onStartEditing={startEditing}
                            onRename={handleRename}
                            onDelete={deleteChat}
                            onPin={pinChat}
                            onEditTitleChange={setEditTitle}
                            onKeyDown={handleKeyDown}
                          />
                        ))}
                    </div>
                  )}
                  
                  {/* Recent Chats */}
                  <div>
                    {filteredChats.some(chat => chat.isPinned) && (
                      <div className="px-2 py-1 text-xs font-medium text-text-secondary uppercase tracking-wide">
                        Recent
                      </div>
                    )}
                    {filteredChats
                      .filter(chat => !chat.isPinned)
                      .map((chat) => (
                        <ChatItem
                          key={chat.id}
                          chat={chat}
                          isActive={currentChat?.id === chat.id}
                          isEditing={editingId === chat.id}
                          editTitle={editTitle}
                          showMenu={showMenu === chat.id}
                          onChatClick={handleChatClick}
                          onMenuToggle={(id) => setShowMenu(showMenu === id ? null : id)}
                          onStartEditing={startEditing}
                          onRename={handleRename}
                          onDelete={deleteChat}
                          onPin={pinChat}
                          onEditTitleChange={setEditTitle}
                          onKeyDown={handleKeyDown}
                        />
                      ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t border-border/30 space-y-2">
              <button className="w-full flex items-center space-x-3 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-inactive rounded-xl transition-colors duration-200">
                <Settings size={18} />
                <span className="text-sm">Settings</span>
              </button>
              <button className="w-full flex items-center space-x-3 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-inactive rounded-xl transition-colors duration-200">
                <User size={18} />
                <span className="text-sm">Profile</span>
              </button>
              <button className="w-full flex items-center space-x-3 px-3 py-2 text-text-secondary hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors duration-200">
                <LogOut size={18} />
                <span className="text-sm">Sign Out</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// Chat Item Component
interface ChatItemProps {
  chat: Chat
  isActive: boolean
  isEditing: boolean
  editTitle: string
  showMenu: boolean
  onChatClick: (chat: Chat) => void
  onMenuToggle: (id: string) => void
  onStartEditing: (chat: Chat) => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
  onPin: (id: string) => void
  onEditTitleChange: (title: string) => void
  onKeyDown: (e: React.KeyboardEvent, id: string) => void
}

const ChatItem: React.FC<ChatItemProps> = ({
  chat,
  isActive,
  isEditing,
  editTitle,
  showMenu,
  onChatClick,
  onMenuToggle,
  onStartEditing,
  onRename,
  onDelete,
  onPin,
  onEditTitleChange,
  onKeyDown
}) => {
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this chat?')) {
      onDelete(chat.id)
    }
  }
  
  return (
    <div className="relative mb-1">
      <div
        className={cn(
          "group flex items-center space-x-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200",
          isActive
            ? "bg-accent/10 border border-accent/20"
            : "hover:bg-inactive"
        )}
        onClick={() => !isEditing && onChatClick(chat)}
      >
        <MessageSquare size={16} className={cn(
          "flex-shrink-0",
          isActive ? "text-accent" : "text-text-secondary"
        )} />
        
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              value={editTitle}
              onChange={(e) => onEditTitleChange(e.target.value)}
              onBlur={() => onRename(chat.id, editTitle)}
              onKeyDown={(e) => onKeyDown(e, chat.id)}
              className="w-full bg-transparent border-b border-accent text-sm text-text-primary outline-none"
              autoFocus
            />
          ) : (
            <>
              <div className={cn(
                "text-sm font-medium truncate",
                isActive ? "text-accent" : "text-text-primary"
              )}>
                {truncateText(chat.title, 25)}
              </div>
              <div className="text-xs text-text-secondary mt-0.5">
                {formatTimestamp(chat.updatedAt)} • {chat.messages.length} messages
              </div>
            </>
          )}
        </div>
        
        {!isEditing && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onMenuToggle(chat.id)
            }}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background rounded transition-all duration-200"
          >
            <MoreHorizontal size={14} className="text-text-secondary" />
          </button>
        )}
      </div>
      
      {/* Context Menu */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            className="absolute right-2 top-12 bg-card border border-border/30 rounded-xl shadow-elevation py-1 min-w-[140px] z-10"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <button
              onClick={() => onStartEditing(chat)}
              className="w-full px-3 py-2 text-left text-xs text-text-primary hover:bg-inactive transition-colors duration-200 flex items-center space-x-2"
            >
              <Edit3 size={12} />
              <span>Rename</span>
            </button>
            <button
              onClick={() => {
                onPin(chat.id)
                onMenuToggle('')
              }}
              className="w-full px-3 py-2 text-left text-xs text-text-primary hover:bg-inactive transition-colors duration-200 flex items-center space-x-2"
            >
              <Pin size={12} />
              <span>{chat.isPinned ? 'Unpin' : 'Pin'}</span>
            </button>
            <div className="border-t border-border/30 my-1" />
            <button
              onClick={handleDelete}
              className="w-full px-3 py-2 text-left text-xs text-red-500 hover:bg-red-50 transition-colors duration-200 flex items-center space-x-2"
            >
              <Trash2 size={12} />
              <span>Delete</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}