/**
 * Simple in-memory rate limiter for API usage tracking
 * In production, this should be replaced with Redis or a database-backed solution
 */

interface RateLimitRecord {
    count: number
    resetAt: number
}

const rateLimitStore = new Map<string, RateLimitRecord>()

export interface RateLimitConfig {
    maxRequests: number
    windowMs: number
}

export interface RateLimitResult {
    allowed: boolean
    remaining: number
    resetAt: number
}

/**
 * Check and update rate limit for a user
 */
export function checkRateLimit(
    userId: string,
    config: RateLimitConfig
): RateLimitResult {
    const key = userId
    const now = Date.now()
    const record = rateLimitStore.get(key)

    // If no record or window expired, create new record
    if (!record || now >= record.resetAt) {
        const newRecord: RateLimitRecord = {
            count: 1,
            resetAt: now + config.windowMs,
        }
        rateLimitStore.set(key, newRecord)

        return {
            allowed: true,
            remaining: config.maxRequests - 1,
            resetAt: newRecord.resetAt,
        }
    }

    // Check if limit exceeded
    if (record.count >= config.maxRequests) {
        return {
            allowed: false,
            remaining: 0,
            resetAt: record.resetAt,
        }
    }

    // Increment count
    record.count++
    rateLimitStore.set(key, record)

    return {
        allowed: true,
        remaining: config.maxRequests - record.count,
        resetAt: record.resetAt,
    }
}

// Common rate limit configs
export const RATE_LIMITS = {
    // 100 Ask Journal questions per month
    ASK_JOURNAL: {
        maxRequests: 100,
        windowMs: 30 * 24 * 60 * 60 * 1000, // 30 days
    },
    // 200 journal reflections per month
    REFLECTIONS: {
        maxRequests: 200,
        windowMs: 30 * 24 * 60 * 60 * 1000, // 30 days
    },
}

/**
 * Clean up expired rate limit records (should be called periodically)
 */
export function cleanupExpiredRecords() {
    const now = Date.now()
    const expiredKeys: string[] = []

    rateLimitStore.forEach((record, key) => {
        if (now >= record.resetAt) {
            expiredKeys.push(key)
        }
    })

    expiredKeys.forEach(key => rateLimitStore.delete(key))

    return expiredKeys.length
}
