export function errorHandler(err, req, res, _next) {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}:`, err.message)

  if (err.name === 'TimeoutError' || err.message?.includes('timeout')) {
    return res.status(504).json({ error: '请求超时，请稍后重试', code: 'TIMEOUT' })
  }

  if (err.message?.includes('API key')) {
    return res.status(500).json({ error: '服务配置错误', code: 'CONFIG_ERROR' })
  }

  if (err.status === 429) {
    return res.status(429).json({ error: '请求过于频繁，请稍后重试', code: 'RATE_LIMIT' })
  }

  const status = err.status || 500
  res.status(status).json({
    error: status >= 500 ? '服务器内部错误' : err.message,
    code: err.code || 'UNKNOWN',
  })
}
