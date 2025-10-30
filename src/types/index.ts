export interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  citations?: Citation[]
  followUps?: string[]
  isStreaming?: boolean
}

export interface Citation {
  id: string
  title: string
  url?: string
  snippet: string
  source: string
}

export interface Chat {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
  isPinned?: boolean
  mode: ChatMode
}

export type ChatMode = 'academic' | 'clinical'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  preferences: UserPreferences
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  fontSize: 'small' | 'medium' | 'large'
  defaultMode: ChatMode
  enableNotifications: boolean
  enableVoice: boolean
}

export interface AppState {
  currentChat?: Chat
  chats: Chat[]
  user?: User
  isLoading: boolean
  error?: string
  sidebarOpen: boolean
  isWelcomeScreen: boolean
}

export interface RAGResponse {
  content: string
  citations: Citation[]
  followUps: string[]
  confidence: number
}

export interface SearchQuery {
  query: string
  mode: ChatMode
  chatId?: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface StreamResponse {
  content: string
  isComplete: boolean
  citations?: Citation[]
  followUps?: string[]
}