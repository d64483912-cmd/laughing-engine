# Nelson-GPT 🩺

**Pediatric Knowledge at Your Fingertips**

A cutting-edge AI-powered chat application designed specifically for pediatric medicine, featuring a pixel-perfect Perplexity-UI clone with warm professional theming and advanced RAG (Retrieval-Augmented Generation) capabilities.

![Nelson-GPT Screenshot](https://via.placeholder.com/800x400/E67E22/FFFFFF?text=Nelson-GPT+Interface)

## ✨ Features

### 🎨 **Beautiful UI/UX**
- **Pixel-perfect Perplexity clone** with custom warm color palette
- **Unique welcome screen** with large, centered chat input (⅓ viewport height)
- **Smooth 60fps animations** powered by Framer Motion
- **Responsive design** optimized for mobile and desktop
- **Professional warm theming** (amber, beige, gray tones - no blue)

### 🧠 **Advanced AI Capabilities**
- **Dual Mode System:**
  - 🔍 **Academic Mode**: In-depth pathophysiology, research, and educational content
  - ⚕️ **Clinical Mode**: Practical diagnostic criteria, treatment protocols, and clinical decision-making
- **RAG Pipeline**: Semantic search through Nelson Textbook of Pediatrics
- **Streaming Responses**: Real-time AI responses with typing indicators
- **Smart Citations**: Automatic source referencing and expandable citations
- **Follow-up Suggestions**: Contextual next questions based on conversation

### 🛠 **Technical Stack**
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Animations**: Framer Motion for smooth transitions
- **State Management**: Zustand with LocalForage persistence
- **Backend**: Express.js + TypeScript
- **Database**: Neon PostgreSQL + pgvector for semantic search
- **AI Models**: Mistral API + HuggingFace sentence-transformers
- **Deployment Ready**: Docker support and production configs

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** database (we recommend [Neon](https://neon.tech))
- **API Keys**: Mistral AI and HuggingFace (optional: OpenAI)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/nelson-gpt.git
   cd nelson-gpt
   ```

2. **Install dependencies** (frontend + backend)
   ```bash
   npm run setup
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Database (Neon PostgreSQL)
   DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
   
   # AI Service API Keys
   MISTRAL_API_KEY=your-mistral-api-key
   HF_API_KEY=your-huggingface-api-key
   
   # Server
   PORT=3001
   NODE_ENV=development
   ```

4. **Database Setup**
   ```bash
   cd server
   npm run db:migrate
   npm run db:seed  # Optional: Load sample Nelson content
   ```

5. **Start Development Servers**
   ```bash
   npm run start:full
   ```
   
   This starts both:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## 📖 Usage Guide

### Welcome Screen Experience

1. **Launch Application** → Large centered input appears
2. **Select Mode** → Choose Academic 🔍 or Clinical ⚕️
3. **Ask Question** → Type your pediatric medicine query
4. **Smooth Transition** → Input animates to footer, chat begins
5. **Interactive Chat** → Continue conversation with citations and follow-ups

### Sample Queries

**Clinical Mode:**
```
Kawasaki disease diagnostic criteria and treatment protocol
Neonatal hypoglycemia management in IDM infants
Asthma exacerbation treatment in 5-year-old
```

**Academic Mode:**
```
Pathophysiology of congenital heart disease in newborns
Immunological development during infancy
Pediatric pharmacokinetics differences from adults
```

## 🏗 Architecture

### Frontend Architecture
```
src/
├── components/
│   ├── WelcomeInput.tsx     # Hero input with mode toggle
│   ├── ChatContainer.tsx    # Main chat interface
│   ├── MessageBubble.tsx    # User/AI message display
│   ├── InputDock.tsx        # Footer input bar
│   └── Sidebar.tsx          # Navigation and chat history
├── store/
│   └── useStore.ts          # Zustand state management
├── services/
│   └── ChatService.ts       # API communication
└── types/
    └── index.ts             # TypeScript definitions
```

### Backend Architecture
```
server/src/
├── routes/
│   ├── chat.ts              # Chat API endpoints
│   └── health.ts            # Health check endpoints
├── services/
│   ├── RAGService.ts        # RAG pipeline implementation
│   └── DatabaseService.ts   # PostgreSQL + pgvector
├── middleware/
│   ├── errorHandler.ts      # Error handling
│   ├── rateLimiter.ts       # Rate limiting
│   └── validateRequest.ts   # Input validation
└── config/
    └── logger.ts            # Winston logging
```

### RAG Pipeline Flow

1. **Query Embedding** → HuggingFace MiniLM-L6-v2 (384D vectors)
2. **Semantic Search** → PostgreSQL + pgvector cosine similarity
3. **Context Retrieval** → Top-k relevant Nelson Textbook chunks
4. **Response Generation** → Mistral API with retrieved context
5. **Citation Extraction** → Automatic source linking
6. **Follow-up Generation** → Smart next question suggestions

## 🔧 API Endpoints

### Chat API

**POST `/api/chat/query`**
```json
{
  "query": "Kawasaki disease symptoms",
  "mode": "clinical",
  "sessionId": "uuid",
  "stream": true
}
```

**GET `/api/chat/history/:sessionId`**
- Retrieve chat history for a session

**GET `/api/health`**
- System health check with database status

### Response Format
```json
{
  "success": true,
  "data": {
    "content": "Response text...",
    "citations": [...],
    "followUps": [...],
    "confidence": 0.95,
    "processingTime": 1200
  }
}
```

## 🎨 Design System

### Color Palette
```css
/* Warm Professional Theme */
--background: #F9F9F9;
--card: #FFFFFF;
--accent: #E67E22;          /* Primary amber */
--accent-hover: #D35400;    /* Darker amber */
--accent-secondary: #27AE60; /* Clinical green */
--text-primary: #1A1A1A;
--text-secondary: #555555;
--border: #E0E0E0;
--user-message: #F4EFEA;
```

### Typography
- **Font**: Inter (Google Fonts)
- **Base Size**: 16px
- **Hierarchy**: Consistent scaling and spacing

### Animation Guidelines
- **Duration**: 200-400ms for UI transitions
- **Easing**: Spring physics for natural motion
- **Performance**: 60fps target, GPU acceleration

## 🚀 Deployment

### Production Build

```bash
# Build both frontend and backend
npm run build:full

# Start production server
NODE_ENV=production npm run server:start
```

### Docker Deployment

```dockerfile
# Multi-stage build for optimized production
FROM node:18-alpine as builder
WORKDIR /app
COPY . .
RUN npm run setup && npm run build:full

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server/dist ./server/dist
EXPOSE 3001
CMD ["npm", "run", "server:start"]
```

### Environment Variables (Production)

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=your-production-db-url
MISTRAL_API_KEY=your-production-key
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_MAX_REQUESTS=50
```

## 🧪 Testing

### Frontend Testing
```bash
npm run test          # Run Vitest tests
npm run test:ui       # Visual test runner
```

### Backend Testing
```bash
cd server
npm test              # API endpoint tests
npm run test:db       # Database integration tests
```

### Manual Testing Checklist

- [ ] Welcome screen → Chat transition animation
- [ ] Mode toggle functionality (Academic/Clinical)
- [ ] Real-time streaming responses
- [ ] Citation expansion and links
- [ ] Follow-up question generation
- [ ] Mobile responsiveness
- [ ] Sidebar navigation and chat history
- [ ] Error handling and rate limiting

## 🛠 Development

### Code Style
- **Prettier** + **ESLint** for consistent formatting
- **TypeScript** strict mode enabled
- **Conventional Commits** for version control

### Performance Optimization
- **Code Splitting**: React.lazy for large components
- **Image Optimization**: WebP format with fallbacks
- **Caching**: LocalForage for client-side persistence
- **Database**: Optimized vector similarity queries

### Contributing Guidelines

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Support

- **Documentation**: [Wiki](https://github.com/your-username/nelson-gpt/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/nelson-gpt/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/nelson-gpt/discussions)

## 🎯 Roadmap

### Short Term
- [ ] Voice input/output support
- [ ] Multi-language support
- [ ] Enhanced citation linking
- [ ] Advanced search filters

### Long Term
- [ ] Integration with EHR systems
- [ ] Clinical decision support tools
- [ ] Collaborative features for medical teams
- [ ] Mobile app development

---

**Built with ❤️ for the pediatric medical community**

*Nelson-GPT: Making pediatric knowledge more accessible, one conversation at a time.*