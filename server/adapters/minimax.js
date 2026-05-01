import { LLMAdapter } from './base.js'

const BASE_URL = 'https://api.minimaxi.com/v1'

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
      throw Object.assign(new Error(`MiniMax API ${res.status}: ${body}`), { status: res.status })
    } catch (err) {
      clearTimeout(timeout)
      if (err.name === 'AbortError') throw Object.assign(new Error('MiniMax API timeout'), { name: 'TimeoutError' })
      if (attempt === retries) throw err
      const delay = Math.min(1000 * 2 ** (attempt - 1), 8000)
      await new Promise((r) => setTimeout(r, delay))
    }
  }
}

export class MiniMaxAdapter extends LLMAdapter {
  constructor(apiKey) {
    super()
    this.apiKey = apiKey
    this.headers = {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    }
  }

  async chat(messages, options = {}) {
    const res = await fetchWithRetry(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: options.model || 'MiniMax-M2.5-highspeed',
        messages,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature ?? 0.7,
        stream: false,
      }),
    })
    const payload = await res.json()
    return payload.choices[0].message.content
  }

  async chatStream(messages, options = {}) {
    const res = await fetchWithRetry(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: options.model || 'MiniMax-M2.5-highspeed',
        messages,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature ?? 0.7,
        stream: true,
      }),
    })
    return res
  }

  async tts(text, voiceConfig = {}) {
    const res = await fetchWithRetry(`${BASE_URL}/t2a_v2`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: voiceConfig.model || 'speech-2.8-hd',
        text,
        stream: false,
        output_format: 'hex',
        voice_setting: {
          voice_id: voiceConfig.voiceId || 'female-shaonv',
          speed: voiceConfig.speed || 1,
          vol: 1,
          pitch: 0,
        },
        audio_setting: {
          sample_rate: 32000,
          bitrate: 128000,
          format: 'mp3',
          channel: 1,
        },
      }),
    })
    const payload = await res.json()
    return Buffer.from(payload.data.audio, 'hex')
  }
}
