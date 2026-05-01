<template>
  <div class="home">
    <FloatingBackground />

    <div class="live2d-section">
      <DualLive2D
        :character-ids="characterIds"
        :current-speaker="chatStore.currentSpeaker"
        :audio-url="chatStore.audioUrl"
        :expressions="chatStore.currentExpression"
      />
    </div>

    <div class="chat-section">
      <ChatMessages
        :messages="chatStore.messages"
        :is-streaming="chatStore.isStreaming"
      />
    </div>

    <div class="controls-bar">
      <div class="input-row">
        <input
          v-model="chatStore.draft"
          type="text"
          :placeholder="chatStore.isRunning ? '随时可以插话...' : '输入话题，让她们开始对话...'"
          @keydown.enter="handleSend"
        />
        <button
          v-if="!chatStore.isRunning"
          class="start-btn"
          :disabled="!chatStore.draft?.trim()"
          @click="handleStart"
        >
          开始对话
        </button>
        <template v-else>
          <button
            class="interject-btn"
            :disabled="!chatStore.draft?.trim()"
            @click="handleInterject"
          >
            插话
          </button>
          <button
            class="stop-btn"
            @click="chatStore.stopAutoChat"
          >
            停止
          </button>
        </template>
      </div>
      <div class="status-row">
        <label v-if="!chatStore.isRunning">
          轮数:
          <select v-model.number="chatStore.maxRounds">
            <option :value="4">4</option>
            <option :value="6">6</option>
            <option :value="8">8</option>
            <option :value="10">10</option>
            <option :value="16">16</option>
            <option :value="20">20</option>
          </select>
        </label>
        <span class="status" v-if="chatStore.isRunning">
          第 {{ chatStore.roundCount }}/{{ chatStore.maxRounds }} 轮
          <template v-if="chatStore.currentSpeaker">
            — {{ getCharName(chatStore.currentSpeaker) }}{{ chatStore.isSpeaking ? '正在说话' : '正在思考' }}...
          </template>
        </span>
        <span class="status" v-else-if="chatStore.messages.length > 0">
          对话结束
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAutoChatStore } from '../stores/auto-chat'
import { getCharacter } from '../config/characters'
import DualLive2D from '../components/DualLive2D.vue'
import ChatMessages from '../components/ChatMessages.vue'
import FloatingBackground from '../components/FloatingBackground.vue'

const chatStore = useAutoChatStore()
const characterIds = ['nahida', 'hutao']

function getCharName(id) {
  return getCharacter(id)?.name || id
}

function handleStart() {
  if (chatStore.draft?.trim()) {
    chatStore.startAutoChat(chatStore.draft)
  }
}

function handleInterject() {
  if (chatStore.draft?.trim()) {
    chatStore.interject(chatStore.draft)
    chatStore.draft = ''
  }
}

function handleSend() {
  if (chatStore.isRunning) {
    handleInterject()
  } else {
    handleStart()
  }
}
</script>

<style scoped>
.home {
  position: relative;
  min-height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--color-bg-gradient);
}

.live2d-section {
  position: relative;
  z-index: 3;
  height: 80vh;
  min-height: 500px;
  flex-shrink: 0;
  pointer-events: none;
}

.chat-section {
  position: relative;
  z-index: 1;
  min-height: 40vh;
  pointer-events: none;
}

.controls-bar {
  position: sticky;
  bottom: 0;
  z-index: 4;
  padding: 12px 16px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  pointer-events: auto;
}

.input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.input-row input {
  flex: 1;
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  outline: none;
  font-size: 14px;
  transition: border-color 0.2s;
}

.input-row input:focus {
  border-color: var(--color-accent);
}

.start-btn,
.stop-btn,
.interject-btn {
  padding: 10px 24px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s;
}

.start-btn {
  background: var(--color-accent);
  color: white;
}

.start-btn:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.start-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.interject-btn {
  background: #1976d2;
  color: white;
}

.interject-btn:hover:not(:disabled) {
  background: #1565c0;
}

.interject-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.stop-btn {
  background: var(--color-danger);
  color: white;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.status-row select {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 4px;
  padding: 2px 6px;
  outline: none;
}

.status {
  color: var(--color-accent);
}
</style>
