import { Pool, Client } from 'pg'
import { logger } from '../config/logger'

export interface DocumentChunk {
  id: string
  content: string
  embedding: number[]
  metadata: {
    source: string
    chapter: string
    section?: string
    page?: number
    chunk_index: number
  }
  created_at: Date
}

export interface SearchResult {
  id: string
  content: string
  similarity: number
  metadata: DocumentChunk['metadata']
}

export class DatabaseService {
  private static instance: DatabaseService
  private pool: Pool
  private isInitialized = false

  private constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService()
    }
    return DatabaseService.instance
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return

    try {
      // Test connection
      const client = await this.pool.connect()
      await client.query('SELECT NOW()')
      client.release()

      // Install pgvector extension if not exists
      await this.installPgVector()

      // Create tables
      await this.createTables()

      this.isInitialized = true
      logger.info('Database service initialized successfully')
    } catch (error) {
      logger.error('Failed to initialize database service:', error)
      throw error
    }
  }

  private async installPgVector(): Promise<void> {
    try {
      await this.pool.query('CREATE EXTENSION IF NOT EXISTS vector')
      logger.info('pgvector extension installed')
    } catch (error) {
      logger.warn('Failed to install pgvector extension:', error)
      // Continue without vector extension for development
    }
  }

  private async createTables(): Promise<void> {
    const createTablesQuery = `
      -- Document chunks table with vector embeddings
      CREATE TABLE IF NOT EXISTS document_chunks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        content TEXT NOT NULL,
        embedding vector(384), -- MiniLM embedding dimension
        metadata JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Create vector similarity search index
      CREATE INDEX IF NOT EXISTS document_chunks_embedding_idx 
      ON document_chunks USING ivfflat (embedding vector_cosine_ops)
      WITH (lists = 100);

      -- Create metadata search indexes
      CREATE INDEX IF NOT EXISTS document_chunks_metadata_source_idx 
      ON document_chunks USING gin ((metadata->>'source'));
      
      CREATE INDEX IF NOT EXISTS document_chunks_metadata_chapter_idx 
      ON document_chunks USING gin ((metadata->>'chapter'));

      -- Chat history table
      CREATE TABLE IF NOT EXISTS chat_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id UUID NOT NULL,
        message TEXT NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
        mode VARCHAR(20) NOT NULL CHECK (mode IN ('academic', 'clinical')),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS chat_history_session_id_idx ON chat_history(session_id);
      CREATE INDEX IF NOT EXISTS chat_history_created_at_idx ON chat_history(created_at DESC);

      -- Usage analytics table
      CREATE TABLE IF NOT EXISTS usage_analytics (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id UUID,
        query TEXT NOT NULL,
        mode VARCHAR(20) NOT NULL,
        response_time_ms INTEGER,
        tokens_used INTEGER,
        similar_chunks_found INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS usage_analytics_created_at_idx ON usage_analytics(created_at DESC);
    `

    await this.pool.query(createTablesQuery)
    logger.info('Database tables created successfully')
  }

  /**
   * Insert document chunks with embeddings
   */
  async insertDocumentChunk(chunk: Omit<DocumentChunk, 'id' | 'created_at'>): Promise<string> {
    const query = `
      INSERT INTO document_chunks (content, embedding, metadata)
      VALUES ($1, $2, $3)
      RETURNING id
    `
    
    const result = await this.pool.query(query, [
      chunk.content,
      `[${chunk.embedding.join(',')}]`, // Convert array to vector format
      JSON.stringify(chunk.metadata)
    ])
    
    return result.rows[0].id
  }

  /**
   * Batch insert document chunks for better performance
   */
  async batchInsertDocumentChunks(chunks: Omit<DocumentChunk, 'id' | 'created_at'>[]): Promise<void> {
    const client = await this.pool.connect()
    
    try {
      await client.query('BEGIN')
      
      const query = `
        INSERT INTO document_chunks (content, embedding, metadata)
        VALUES ($1, $2, $3)
      `
      
      for (const chunk of chunks) {
        await client.query(query, [
          chunk.content,
          `[${chunk.embedding.join(',')}]`,
          JSON.stringify(chunk.metadata)
        ])
      }
      
      await client.query('COMMIT')
      logger.info(`Batch inserted ${chunks.length} document chunks`)
    } catch (error) {
      await client.query('ROLLBACK')
      logger.error('Batch insert failed:', error)
      throw error
    } finally {
      client.release()
    }
  }

  /**
   * Perform semantic similarity search using vector embeddings
   */
  async semanticSearch(
    queryEmbedding: number[], 
    limit: number = 5,
    similarityThreshold: number = 0.7,
    filters?: {
      source?: string
      chapter?: string
    }
  ): Promise<SearchResult[]> {
    let query = `
      SELECT 
        id,
        content,
        metadata,
        1 - (embedding <=> $1) as similarity
      FROM document_chunks
      WHERE 1 - (embedding <=> $1) >= $3
    `
    
    const params: any[] = [
      `[${queryEmbedding.join(',')}]`,
      limit,
      similarityThreshold
    ]
    
    let paramIndex = 4
    
    if (filters?.source) {
      query += ` AND metadata->>'source' = $${paramIndex}`
      params.push(filters.source)
      paramIndex++
    }
    
    if (filters?.chapter) {
      query += ` AND metadata->>'chapter' ILIKE $${paramIndex}`
      params.push(`%${filters.chapter}%`)
      paramIndex++
    }
    
    query += `
      ORDER BY embedding <=> $1
      LIMIT $2
    `
    
    try {
      const result = await this.pool.query(query, params)
      
      return result.rows.map(row => ({
        id: row.id,
        content: row.content,
        similarity: parseFloat(row.similarity),
        metadata: row.metadata
      }))
    } catch (error) {
      logger.error('Semantic search failed:', error)
      // Fallback to text search if vector search fails
      return this.fallbackTextSearch(queryEmbedding.toString(), limit, filters)
    }
  }

  /**
   * Fallback text search when vector search is unavailable
   */
  private async fallbackTextSearch(
    queryText: string,
    limit: number = 5,
    filters?: { source?: string; chapter?: string }
  ): Promise<SearchResult[]> {
    let query = `
      SELECT 
        id,
        content,
        metadata,
        ts_rank(to_tsvector('english', content), plainto_tsquery('english', $1)) as similarity
      FROM document_chunks
      WHERE to_tsvector('english', content) @@ plainto_tsquery('english', $1)
    `
    
    const params: any[] = [queryText, limit]
    let paramIndex = 3
    
    if (filters?.source) {
      query += ` AND metadata->>'source' = $${paramIndex}`
      params.push(filters.source)
      paramIndex++
    }
    
    if (filters?.chapter) {
      query += ` AND metadata->>'chapter' ILIKE $${paramIndex}`
      params.push(`%${filters.chapter}%`)
      paramIndex++
    }
    
    query += `
      ORDER BY similarity DESC
      LIMIT $2
    `
    
    const result = await this.pool.query(query, params)
    
    return result.rows.map(row => ({
      id: row.id,
      content: row.content,
      similarity: parseFloat(row.similarity),
      metadata: row.metadata
    }))
  }

  /**
   * Store chat history
   */
  async storeChatMessage(
    sessionId: string,
    message: string,
    role: 'user' | 'assistant',
    mode: 'academic' | 'clinical',
    metadata: any = {}
  ): Promise<void> {
    const query = `
      INSERT INTO chat_history (session_id, message, role, mode, metadata)
      VALUES ($1, $2, $3, $4, $5)
    `
    
    await this.pool.query(query, [
      sessionId,
      message,
      role,
      mode,
      JSON.stringify(metadata)
    ])
  }

  /**
   * Get chat history for a session
   */
  async getChatHistory(sessionId: string, limit: number = 50): Promise<any[]> {
    const query = `
      SELECT message, role, mode, metadata, created_at
      FROM chat_history
      WHERE session_id = $1
      ORDER BY created_at ASC
      LIMIT $2
    `
    
    const result = await this.pool.query(query, [sessionId, limit])
    return result.rows
  }

  /**
   * Log usage analytics
   */
  async logUsage(
    sessionId: string,
    query: string,
    mode: 'academic' | 'clinical',
    responseTimeMs: number,
    tokensUsed: number,
    similarChunksFound: number
  ): Promise<void> {
    const logQuery = `
      INSERT INTO usage_analytics (
        session_id, query, mode, response_time_ms, tokens_used, similar_chunks_found
      ) VALUES ($1, $2, $3, $4, $5, $6)
    `
    
    await this.pool.query(logQuery, [
      sessionId,
      query,
      mode,
      responseTimeMs,
      tokensUsed,
      similarChunksFound
    ])
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.pool.query('SELECT 1')
      return result.rows.length > 0
    } catch (error) {
      logger.error('Database health check failed:', error)
      return false
    }
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<any> {
    try {
      const [chunksCount, chatCount, usageCount] = await Promise.all([
        this.pool.query('SELECT COUNT(*) as count FROM document_chunks'),
        this.pool.query('SELECT COUNT(*) as count FROM chat_history'),
        this.pool.query('SELECT COUNT(*) as count FROM usage_analytics')
      ])

      return {
        documentChunks: parseInt(chunksCount.rows[0].count),
        chatMessages: parseInt(chatCount.rows[0].count),
        usageRecords: parseInt(usageCount.rows[0].count)
      }
    } catch (error) {
      logger.error('Failed to get database stats:', error)
      return null
    }
  }

  /**
   * Close database connection pool
   */
  async close(): Promise<void> {
    await this.pool.end()
    this.isInitialized = false
    logger.info('Database connection pool closed')
  }
}