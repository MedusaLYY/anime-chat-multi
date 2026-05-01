import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { getCharacter, getCharacterProvider } from '../config/characters'
import { selectExpression } from '../services/emotion-selector'

export function createCharacterStore(characterId) {
  const char = getCharacter(characterId)
  const provider = getCharacterProvider(characterId)

  return defineStore(`chat-${characterId}`, () => {
    const messages = ref([])
    const draft = ref('')
    const isThinking = ref(false)
    const isStreaming = ref(false)
    const isSpeaking = ref(false)
    const currentExpression = ref('')
    const currentAudio = ref(null)
    const audioUrl = ref('')
    let abortController = null

    const statusLabel = computed(() => {
      if (isThinking.value) return '思考中...'
      if (isStreaming.value) return '回复中...'
      if (isSpeaking.value) return '语音播放中'
      return '空闲'
    })

    const STORAGE_KEY = `chat-${characterId}`
    const MAX_MESSAGES = 50

    function saveToStorage() {
      try {
        const toSave = messages.value.slice(-MAX_MESSAGES).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          thinkContent: m.thinkContent || '',
          timestamp: m.timestamp,
        }))
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
      } catch {}
    }

    function loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          messages.value = JSON.parse(raw)
        }
      } catch {}
    }

    loadFromStorage()

    function addMessage(role, content, extra = {}) {
      messages.value = [...messages.value, {
        id: Date.now().toString(),
        role,
        content,
        thinkContent: extra.thinkContent || '',
        timestamp: new Date().toISOString(),
        ...extra,
      }]
      saveToStorage()
    }

    async function sendMessageStream(text) {
      if (!text.trim() || isThinking.value || isStreaming.value) return

      addMessage('user', text.trim())
      draft.value = ''

      const assistantMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        thinkContent: '',
        timestamp: new Date().toISOString(),
      }
      messages.value = [...messages.value, assistantMsg]

      isThinking.value = true
      isStreaming.value = true
      abortController = new AbortController()

      let thinkBuffer = ''
      let contentBuffer = ''
      let inThinkBlock = false

      try {
        const res = await fetch(`/api/chat/${characterId}/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: messages.value
              .filter((m) => m.role === 'user' || m.role === 'assistant')
              .slice(-20)
              .map((m) => ({ role: m.role, content: m.content })),
          }),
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

              if (event.type === 'think_start') {
                inThinkBlock = true
                isThinking.value = false
              } else if (event.type === 'think_end') {
                inThinkBlock = false
              } else if (event.type === 'think') {
                thinkBuffer += event.content
                const lastMsg = messages.value[messages.value.length - 1]
                if (lastMsg) lastMsg.thinkContent = thinkBuffer
              } else if (event.type === 'content') {
                isThinking.value = false
                contentBuffer += event.content
                const lastMsg = messages.value[messages.value.length - 1]
                if (lastMsg) lastMsg.content = contentBuffer
              } else if (event.type === 'done') {
                break
              } else if (event.type === 'error') {
                throw new Error(event.message)
              }
            } catch (parseErr) {
              if (parseErr.message !== 'Unexpected end of JSON input') {
                // skip
              }
            }
          }
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          const lastMsg = messages.value[messages.value.length - 1]
          if (lastMsg && !lastMsg.content) {
            lastMsg.content = '[已取消]'
          }
        } else {
          const lastMsg = messages.value[messages.value.length - 1]
          if (lastMsg && !lastMsg.content) {
            lastMsg.content = `[错误: ${err.message}]`
          }
        }
      } finally {
        isThinking.value = false
        isStreaming.value = false
        abortController = null
      }

      // Emotion selection + TTS
      if (contentBuffer) {
        const { emotion } = await selectExpression(contentBuffer, char)
        currentExpression.value = emotion
        await requestSpeech(contentBuffer)
      }
    }

    async function requestSpeech(text) {
      isSpeaking.value = true
      try {
        const res = await fetch(`/api/tts/${characterId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (!res.ok) throw new Error(`TTS failed: ${res.status}`)
        const blob = await res.blob()

        if (currentAudio.value) {
          currentAudio.value.pause()
          currentAudio.value = null
        }

        const url = URL.createObjectURL(blob)
        audioUrl.value = url
      } catch (err) {
        console.error('TTS error:', err)
        isSpeaking.value = false
      }
    }

    function cancelStream() {
      if (abortController) {
        abortController.abort()
      }
    }

    function clearHistory() {
      messages.value = []
      localStorage.removeItem(`chat-${characterId}`)
    }

    return {
      messages,
      draft,
      isThinking,
      isStreaming,
      isSpeaking,
      currentExpression,
      currentAudio,
      audioUrl,
      statusLabel,
      sendMessageStream,
      requestSpeech,
      cancelStream,
      clearHistory,
    }
  })
}

export const useNahidaChat = createCharacterStore('nahida')
export const useRaidenChat = createCharacterStore('raiden')
export const useHutaoChat = createCharacterStore('hutao')
