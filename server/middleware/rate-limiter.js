const clients = new Map()

const LIMITS = {
  chat: { max: 30, windowMs: 60_000 },
  tts: { max: 10, windowMs: 60_000 },
  emotion: { max: 20, windowMs: 60_000 },
}

function getClientKey(req) {
  return req.ip || req.connection?.remoteAddress || 'unknown'
}

function checkLimit(key, limitConfig) {
  const now = Date.now()
  let entry = clients.get(key)

  if (!entry || now > entry.resetTime) {
    entry = { count: 0, resetTime: now + limitConfig.windowMs }
    clients.set(key, entry)
  }

  entry.count++
  return entry.count <= limitConfig.max
}

export function rateLimiter(category) {
  const limitConfig = LIMITS[category] || LIMITS.chat

  return (req, res, next) => {
    const key = `${category}:${getClientKey(req)}`
    if (!checkLimit(key, limitConfig)) {
      return res.status(429).json({ error: '请求过于频繁，请稍后重试', code: 'RATE_LIMIT' })
    }
    next()
  }
}
