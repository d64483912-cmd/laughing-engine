import { Router } from 'express'
import { DatabaseService } from '../services/DatabaseService'
import { logger } from '../config/logger'
import { asyncHandler } from '../middleware/asyncHandler'

const router = Router()
const dbService = DatabaseService.getInstance()

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${days}d ${hours}h ${minutes}m`
}

/**
 * GET /api/health
 * Basic health check endpoint
 */
router.get('/', asyncHandler(async (req, res) => {
  const startTime = Date.now()
  
  try {
    const dbHealthy = await dbService.healthCheck()
    const responseTime = Date.now() - startTime
    
    const healthStatus = {
      status: dbHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      responseTime,
      services: {
        database: dbHealthy ? 'healthy' : 'unhealthy',
        api: 'healthy'
      }
    }
    
    const statusCode = dbHealthy ? 200 : 503
    res.status(statusCode).json({ success: dbHealthy, data: healthStatus })
  } catch (error) {
    logger.error('Health check error:', error)
    res.status(503).json({
      success: false,
      data: { status: 'unhealthy', error: 'Internal server error' }
    })
  }
}))

export { router as healthRoutes }