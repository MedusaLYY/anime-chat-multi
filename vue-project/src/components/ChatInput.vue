<template>
  <div class="chat-input">
    <textarea
      ref="inputRef"
      v-model="model"
      :disabled="disabled"
      :placeholder="disabled ? '请等待回复...' : '输入消息...'"
      rows="1"
      @keydown.enter.exact.prevent="handleSend"
      @input="autoResize"
    />
    <button
      v-if="speechSupported"
      class="mic-btn"
      :class="{ recording: isRecording }"
      :disabled="disabled"
      @click="toggleVoice"
    >
      <span class="mic-icon">{{ isRecording ? '⏹' : '🎤' }}</span>
    </button>
    <button
      class="send-btn"
      :disabled="disabled || !model.trim()"
      @click="handleSend"
    >
      发送
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'send'])
const inputRef = ref(null)
const isRecording = ref(false)
const speechSupported = ref(false)

const model = defineModel()

let recognition = null

onMounted(() => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (SpeechRecognition) {
    speechSupported.value = true
    recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      if (transcript) {
        model.value = (model.value || '') + transcript
      }
    }

    recognition.onend = () => {
      isRecording.value = false
    }

    recognition.onerror = () => {
      isRecording.value = false
    }
  }
})

function toggleVoice() {
  if (isRecording.value) {
    recognition?.stop()
    isRecording.value = false
  } else {
    try {
      recognition?.start()
      isRecording.value = true
    } catch {}
  }
}

function handleSend() {
  if (props.disabled || !model.value?.trim()) return
  emit('send', model.value)
}

function autoResize() {
  nextTick(() => {
    const el = inputRef.value
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 120) + 'px'
    }
  })
}
</script>

<style scoped>
.chat-input {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  align-items: flex-end;
}

textarea {
  flex: 1;
  resize: none;
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  outline: none;
  min-height: 40px;
  max-height: 120px;
  transition: border-color 0.2s;
}

textarea:focus {
  border-color: var(--color-accent);
}

textarea:disabled {
  opacity: 0.5;
}

.mic-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.mic-btn:hover:not(:disabled) {
  background: var(--color-border);
  color: var(--color-text);
}

.mic-btn.recording {
  background: var(--color-danger);
  color: white;
  animation: pulse 1.5s infinite;
}

.mic-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.mic-icon {
  font-size: 16px;
}

.send-btn {
  padding: 10px 20px;
  background: var(--color-accent);
  color: white;
  border-radius: var(--radius-sm);
  font-weight: 600;
  transition: background 0.2s;
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 68, 102, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(255, 68, 102, 0); }
}
</style>
