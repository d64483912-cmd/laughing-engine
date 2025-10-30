import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AppState, Chat, Message, ChatMode, User } from '../types'
import { generateId } from '../lib/utils'
import localforage from 'localforage'

interface StoreActions {
  // Chat actions
  createChat: (mode: ChatMode) => string
  addMessage: (chatId: string, message: Omit<Message, 'id' | 'timestamp'>) => void
  updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => void
  deleteChat: (chatId: string) => void
  renameChat: (chatId: string, title: string) => void
  pinChat: (chatId: string) => void
  setCurrentChat: (chatId: string) => void
  clearCurrentChat: () => void
  
  // UI actions
  setSidebarOpen: (open: boolean) => void
  setWelcomeScreen: (show: boolean) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | undefined) => void
  
  // User actions
  setUser: (user: User) => void
  updatePreferences: (preferences: Partial<User['preferences']>) => void
}

type Store = AppState & StoreActions

// Configure localforage for better persistence
localforage.config({
  name: 'nelson-gpt',
  storeName: 'app_data',
  description: 'Nelson-GPT application data'
})

export const useStore = create<Store>()(persist(
  (set, get) => ({
    // Initial state
    chats: [],
    isLoading: false,
    sidebarOpen: false,
    isWelcomeScreen: true,
    
    // Chat actions
    createChat: (mode: ChatMode) => {
      const chatId = generateId()
      const newChat: Chat = {
        id: chatId,
        title: 'New Chat',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        mode,
      }
      
      set(state => ({
        chats: [newChat, ...state.chats],
        currentChat: newChat,
        isWelcomeScreen: false
      }))
      
      return chatId
    },
    
    addMessage: (chatId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
      const newMessage: Message = {
        ...message,
        id: generateId(),
        timestamp: new Date(),
      }
      
      set(state => {
        const updatedChats = state.chats.map(chat => {
          if (chat.id === chatId) {
            const updatedChat = {
              ...chat,
              messages: [...chat.messages, newMessage],
              updatedAt: new Date(),
              title: chat.messages.length === 0 && message.role === 'user' 
                ? message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '')
                : chat.title
            }
            return updatedChat
          }
          return chat
        })
        
        return {
          chats: updatedChats,
          currentChat: state.currentChat?.id === chatId 
            ? updatedChats.find(c => c.id === chatId)
            : state.currentChat
        }
      })
    },
    
    updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => {
      set(state => {
        const updatedChats = state.chats.map(chat => {
          if (chat.id === chatId) {
            return {
              ...chat,
              messages: chat.messages.map(msg => 
                msg.id === messageId ? { ...msg, ...updates } : msg
              ),
              updatedAt: new Date()
            }
          }
          return chat
        })
        
        return {
          chats: updatedChats,
          currentChat: state.currentChat?.id === chatId 
            ? updatedChats.find(c => c.id === chatId)
            : state.currentChat
        }
      })
    },
    
    deleteChat: (chatId: string) => {
      set(state => ({
        chats: state.chats.filter(chat => chat.id !== chatId),
        currentChat: state.currentChat?.id === chatId ? undefined : state.currentChat,
        isWelcomeScreen: state.currentChat?.id === chatId
      }))
    },
    
    renameChat: (chatId: string, title: string) => {
      set(state => ({
        chats: state.chats.map(chat => 
          chat.id === chatId ? { ...chat, title, updatedAt: new Date() } : chat
        )
      }))
    },
    
    pinChat: (chatId: string) => {
      set(state => ({
        chats: state.chats.map(chat => 
          chat.id === chatId ? { ...chat, isPinned: !chat.isPinned } : chat
        )
      }))
    },
    
    setCurrentChat: (chatId: string) => {
      set(state => ({
        currentChat: state.chats.find(chat => chat.id === chatId),
        isWelcomeScreen: false
      }))
    },
    
    clearCurrentChat: () => {
      set({ currentChat: undefined, isWelcomeScreen: true })
    },
    
    // UI actions
    setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
    setWelcomeScreen: (show: boolean) => set({ isWelcomeScreen: show }),
    setLoading: (loading: boolean) => set({ isLoading: loading }),
    setError: (error: string | undefined) => set({ error }),
    
    // User actions
    setUser: (user: User) => set({ user }),
    updatePreferences: (preferences: Partial<User['preferences']>) => {
      set(state => ({
        user: state.user ? {
          ...state.user,
          preferences: { ...state.user.preferences, ...preferences }
        } : undefined
      }))
    },
  }),
  {
    name: 'nelson-gpt-storage',
    storage: {
      getItem: async (name: string) => {
        const value = await localforage.getItem(name)
        return value as string
      },
      setItem: async (name: string, value: string) => {
        await localforage.setItem(name, value)
      },
      removeItem: async (name: string) => {
        await localforage.removeItem(name)
      },
    },
    partialize: (state) => ({
      chats: state.chats,
      user: state.user,
    }),
  }
))