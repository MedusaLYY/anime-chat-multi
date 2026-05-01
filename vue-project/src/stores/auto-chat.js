import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getCharacter } from '../config/characters'
import { selectExpression } from '../services/emotion-selector'

const CHARACTER_IDS = ['nahida', 'hutao']

export const useAutoChatStore = defineStore('auto-chat', () => {
  const messages = ref([])
  const isRunning = ref(false)
  const isStreaming = ref(false)
  const isSpeaking = ref(false)
  const currentSpeaker = ref(null)
  const roundCount = ref(0)
  const maxRounds = ref(10)
  const audioUrl = ref('')
  const currentExpression = ref({ nahida: '', hutao: '' })
  const draft = ref('')
  let abortController = null
  let stopRequested = false

  function addMessage(characterId, content, extra = {}) {
    messages.value = [...messages.value, {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      characterId,
      content,
      thinkContent: extra.thinkContent || '',
      timestamp: new Date().toISOString(),
      ...extra,
    }]
  }

  function buildLLMMessages(speakerId) {
    const speaker = getCharacter(speakerId)
    const otherId = CHARACTER_IDS.find((id) => id !== speakerId)
    const result = []

    for (const msg of messages.value) {
      if (!msg.content) continue
      if (msg.characterId === 'user') {
        result.push({ role: 'user', content: msg.content })
      } else if (msg.characterId === speakerId) {
        result.push({ role: 'assistant', content: msg.content })
      } else {
        result.push({ role: 'user', content: `[${getCharacter(otherId).name}]: ${msg.content}` })
      }
    }

    return result.slice(-20)
  }

  async function generateReply(speakerId) {
    const speaker = getCharacter(speakerId)
    currentSpeaker.value = speakerId
    isStreaming.value = true

    const assistantMsg = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      characterId: speakerId,
      content: '',
      thinkContent: '',
      timestamp: new Date().toISOString(),
    }
    messages.value = [...messages.value, assistantMsg]

    abortController = new AbortController()
    let contentBuffer = ''
    let thinkBuffer = ''

    try {
      const res = await fetch(`/api/chat/${speakerId}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: buildLLMMessages(speakerId) }),
        signal: abortController.signal,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data: ')) continue

          try {
            const event = JSON.parse(trimmed.slice(6))
            if (event.type === 'think') {
              thinkBuffer += event.content
              const lastMsg = messages.value[messages.value.length - 1]
              if (lastMsg) lastMsg.thinkContent = thinkBuffer
            } else if (event.type === 'content') {
              contentBuffer += event.content
              const lastMsg = messages.value[messages.value.length - 1]
              if (lastMsg) lastMsg.content = contentBuffer
            } else if (event.type === 'done') {
              break
            }
          } catch {}
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        const lastMsg = messages.value[messages.value.length - 1]
        if (lastMsg && !lastMsg.content) {
          lastMsg.content = `[错误: ${err.message}]`
        }
      }
    } finally {
      isStreaming.value = false
      abortController = null
    }

    // Emotion
    if (contentBuffer) {
      const { emotion } = await selectExpression(contentBuffer, speaker)
      currentExpression.value = { ...currentExpression.value, [speakerId]: emotion }
    }

    return contentBuffer
  }

  function playAudio(text, characterId) {
    return new Promise((resolve) => {
      isSpeaking.value = true

      fetch(`/api/tts/${characterId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
        .then((res) => {
          if (!res.ok) throw new Error(`TTS ${res.status}`)
          return res.blob()
        })
        .then((blob) => {
          const url = URL.createObjectURL(blob)
          audioUrl.value = url

          const audio = new Audio(url)
          audio.addEventListener('ended', () => {
            isSpeaking.value = false
            audioUrl.value = ''
            resolve()
          })
          audio.addEventListener('error', () => {
            isSpeaking.value = false
            audioUrl.value = ''
            resolve()
          })
          audio.play().catch(() => {
            isSpeaking.value = false
            resolve()
          })
        })
        .catch(() => {
          isSpeaking.value = false
          resolve()
        })
    })
  }

  async function startAutoChat(topic) {
    if (isRunning.value) return
    if (!topic.trim()) return

    isRunning.value = true
    stopRequested = false
    roundCount.value = 0
    messages.value = []

    addMessage('user', topic.trim())

    const speakers = [...CHARACTER_IDS]
    let speakerIdx = 0

    for (let round = 0; round < maxRounds.value; round++) {
      if (stopRequested) break

      const speakerId = speakers[speakerIdx % speakers.length]
      roundCount.value = round + 1

      try {
        const reply = await generateReply(speakerId)
        if (stopRequested) break

        if (reply) {
          await playAudio(reply, speakerId)
        }
      } catch (err) {
        // round error, continue to next
      }

      if (stopRequested) break

      speakerIdx++

      // Brief pause between turns
      await new Promise((r) => setTimeout(r, 500))
    }

    isRunning.value = false
    currentSpeaker.value = null
  }

  function interject(content) {
    if (!content.trim()) return
    addMessage('user', content.trim())
  }

  function stopAutoChat() {
    stopRequested = true
    if (abortController) {
      abortController.abort()
    }
    isRunning.value = false
    isStreaming.value = false
    isSpeaking.value = false
    currentSpeaker.value = null
  }

  return {
    messages,
    isRunning,
    isStreaming,
    isSpeaking,
    currentSpeaker,
    roundCount,
    maxRounds,
    audioUrl,
    currentExpression,
    draft,
    startAutoChat,
    stopAutoChat,
    interject,
    addMessage,
  }
})
