import { RateLimiterMemory } from 'rate-limiter-flexible'
import { Request, Response, NextFunction } from 'express'
import { logger } from '../config/logger'

// Create rate limiters for different endpoints
const chatRateLimiter = new RateLimiterMemory({
  keyGenerator: (req: Request) => req.ip,
  points: 30, // Number of requests
  duration: 60, // Per 60 seconds
  blockDuration: 60, // Block for 60 seconds if limit exceeded
})

const generalRateLimiter = new RateLimiterMemory({
  keyGenerator: (req: Request) => req.ip,
  points: 100, // Number of requests
  duration: 60, // Per 60 seconds
  blockDuration: 30, // Block for 30 seconds if limit exceeded
})

export async function rateLimiter(req: Request, res: Response, next: NextFunction) {
  try {
    // Use stricter limits for chat endpoints
    const limiter = req.path.startsWith('/api/chat') ? chatRateLimiter : generalRateLimiter
    
    await limiter.consume(req.ip)
    next()
  } catch (rateLimiterRes) {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`, {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent')
    })
    
    const remainingPoints = rateLimiterRes?.remainingPoints ?? 0
    const msBeforeNext = rateLimiterRes?.msBeforeNext ?? 0
    
    res.set({
      'Retry-After': Math.round(msBeforeNext / 1000) || 1,
      'X-RateLimit-Limit': req.path.startsWith('/api/chat') ? '30' : '100',
      'X-RateLimit-Remaining': remainingPoints.toString(),
      'X-RateLimit-Reset': new Date(Date.now() + msBeforeNext).toISOString()
    })
    
    res.status(429).json({
      success: false,
      error: 'Too many requests. Please try again later.',
      retryAfter: Math.round(msBeforeNext / 1000)
    })
  }
}