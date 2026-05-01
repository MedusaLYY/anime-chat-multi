import { LLMAdapter } from './base.js'

const BASE_URL = 'https://token-plan-cn.xiaomimimo.com/anthropic'

async function fetchWithRetry(url, options, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30_000)

    try {
      const res = await fetch(url, { ...options, signal: controller.signal })
      clearTimeout(timeout)

      if (res.ok) return res

      if ((res.status === 429 || res.status >= 500) && attempt < retries) {
        const delay = Math.min(1000 * 2 ** (attempt - 1), 8000)
        await new Promise((r) => setTimeout(r, delay))
        continue
      }

      const body = await res.text()
      throw Object.assign(new Error(`MiMo API ${res.status}: ${body}`), { status: res.status })
    } catch (err) {
      clearTimeout(timeout)
      if (err.name === 'AbortError') throw Object.assign(new Error('MiMo API timeout'), { name: 'TimeoutError' })
      if (attempt === retries) throw err
      const delay = Math.min(1000 * 2 ** (attempt - 1), 8000)
      await new Promise((r) => setTimeout(r, delay))
    }
  }
}

function toAnthropicMessages(messages) {
  const systemParts = []
  const anthropicMsgs = []

  for (const msg of messages) {
    if (msg.role === 'system') {
      systemParts.push(msg.content)
    } else {
      anthropicMsgs.push({ role: msg.role, content: msg.content })
    }
  }

  // Merge consecutive same-role messages (Anthropic requires alternating)
  const merged = []
  for (const msg of anthropicMsgs) {
    if (merged.length > 0 && merged[merged.length - 1].role === msg.role) {
      merged[merged.length - 1].content += '\n\n' + msg.content
    } else {
      merged.push({ ...msg })
    }
  }

  return { system: systemParts.join('\n'), messages: merged }
}

export class MiMoAdapter extends LLMAdapter {
  constructor(apiKey) {
    super()
    this.apiKey = apiKey
    this.headers = {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    }
  }

  async chat(messages, options = {}) {
    const { system, messages: anthropicMsgs } = toAnthropicMessages(messages)

    const body = {
      model: options.model || 'mimo-v2.5-pro',
      max_tokens: options.maxTokens || 1024,
      messages: anthropicMsgs,
    }
    if (system) body.system = system

    const res = await fetchWithRetry(`${BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    })
    const payload = await res.json()
    const textBlock = payload.content?.find((b) => b.type === 'text')
    return textBlock?.text || ''
  }

  async chatStream(messages, options = {}) {
    const { system, messages: anthropicMsgs } = toAnthropicMessages(messages)

    const body = {
      model: options.model || 'mimo-v2.5-pro',
      max_tokens: options.maxTokens || 1024,
      messages: anthropicMsgs,
      stream: true,
    }
    if (system) body.system = system

    const res = await fetchWithRetry(`${BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    })
    return res
  }

  async tts(text, voiceConfig = {}) {
    // MiMo TTS not available via Anthropic endpoint
    // Return empty buffer — caller should handle gracefully
    return Buffer.alloc(0)
  }
}
