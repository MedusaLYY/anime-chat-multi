export function sendSSEEvent(res, data, event = null) {
  if (event) {
    res.write(`event: ${event}\n`)
  }
  res.write(`data: ${JSON.stringify(data)}\n\n`)
}

function processSSEBuffer(buffer, res, onChunk) {
  const lines = buffer.split('\n')
  let remainder = lines.pop() || ''

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed.startsWith('event: ') || !trimmed.startsWith('data: ')) continue
    const payload = trimmed.slice(6)

    if (payload === '[DONE]') {
      sendSSEEvent(res, { type: 'done' })
      return { done: true, remainder }
    }

    try {
      const parsed = JSON.parse(payload)

      // OpenAI format
      const openaiContent = parsed.choices?.[0]?.delta?.content
      if (openaiContent && onChunk) {
        onChunk(openaiContent)
        continue
      }

      // Anthropic format
      if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
        if (parsed.delta.text && onChunk) onChunk(parsed.delta.text)
        continue
      }

      if (parsed.type === 'message_stop') {
        sendSSEEvent(res, { type: 'done' })
        return { done: true, remainder }
      }
    } catch {
      // skip malformed chunks
    }
  }

  return { done: false, remainder }
}

export function pipeStreamToSSE(upstreamResponse, res, onChunk) {
  const body = upstreamResponse.body

  // Web Streams API (Node.js fetch returns ReadableStream)
  if (body && typeof body.getReader === 'function') {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    ;(async () => {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const result = processSSEBuffer(buffer, res, onChunk)
          buffer = result.remainder
          if (result.done) break
        }
        if (!res.writableEnded) {
          sendSSEEvent(res, { type: 'done' })
          res.end()
        }
      } catch (err) {
        sendSSEEvent(res, { type: 'error', message: err.message })
        res.end()
      }
    })()
    return
  }

  // Node.js stream fallback
  const decoder = new TextDecoder()
  let buffer = ''

  body.on('data', (chunk) => {
    buffer += decoder.decode(chunk, { stream: true })
    const result = processSSEBuffer(buffer, res, onChunk)
    buffer = result.remainder
  })

  body.on('end', () => {
    if (!res.writableEnded) {
      sendSSEEvent(res, { type: 'done' })
      res.end()
    }
  })

  body.on('error', (err) => {
    sendSSEEvent(res, { type: 'error', message: err.message })
    res.end()
  })
}
