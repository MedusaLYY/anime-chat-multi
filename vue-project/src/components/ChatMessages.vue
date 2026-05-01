<template>
  <div class="chat-messages" ref="containerRef">
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="message"
      :class="[msg.characterId, { user: msg.characterId === 'user' }]"
    >
      <div v-if="msg.characterId !== 'user'" class="avatar">
        {{ getCharName(msg.characterId)[0] }}
      </div>
      <div class="msg-body">
        <div v-if="msg.characterId !== 'user'" class="speaker-name">
          {{ getCharName(msg.characterId) }}
        </div>
        <div v-if="msg.characterId !== 'user' && msg.thinkContent" class="think-block">
          <details>
            <summary>思考过程</summary>
            <p>{{ msg.thinkContent }}</p>
          </details>
        </div>
        <div class="bubble">
          {{ msg.content }}
          <span v-if="!msg.content && isStreaming && isLastMsg(msg)" class="typing-dots">
            <span /><span /><span />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { getCharacter } from '../config/characters'

const props = defineProps({
  messages: { type: Array, default: () => [] },
  isStreaming: { type: Boolean, default: false },
})

const containerRef = ref(null)

function getCharName(id) {
  return getCharacter(id)?.name || id
}

function isLastMsg(msg) {
  return props.messages[props.messages.length - 1]?.id === msg.id
}

watch(
  () => props.messages.length,
  async () => {
    await nextTick()
    const el = containerRef.value
    if (el) el.scrollTop = el.scrollHeight
  }
)

watch(
  () => props.messages[props.messages.length - 1]?.content,
  async () => {
    await nextTick()
    const el = containerRef.value
    if (el) el.scrollTop = el.scrollHeight
  }
)
</script>

<style scoped>
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message {
  display: flex;
  gap: 10px;
  max-width: 85%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.nahida,
.message.hutao,
.message.raiden {
  align-self: flex-start;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.message.hutao .avatar {
  background: #ff6b8a;
}

.message.nahida .avatar {
  background: #7dd3a8;
}

.message.user .avatar {
  background: var(--color-border);
}

.msg-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.speaker-name {
  font-size: 12px;
  color: var(--color-text-muted);
  font-weight: 600;
}

.bubble {
  padding: 10px 14px;
  border-radius: var(--radius);
  line-height: 1.5;
  word-break: break-word;
}

.message.user .bubble {
  background: var(--color-user-msg);
  border-bottom-right-radius: 4px;
}

.message.nahida .bubble,
.message.hutao .bubble,
.message.raiden .bubble {
  background: var(--color-ai-msg);
  border-bottom-left-radius: 4px;
}

.think-block {
  margin-bottom: 2px;
}

.think-block details {
  font-size: 12px;
  color: var(--color-text-muted);
}

.think-block summary {
  cursor: pointer;
  user-select: none;
}

.think-block p {
  margin-top: 4px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-sm);
  white-space: pre-wrap;
  font-size: 12px;
  max-height: 150px;
  overflow-y: auto;
}

.typing-dots {
  display: inline-flex;
  gap: 4px;
  padding: 0 4px;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-text-muted);
  animation: bounce 1.4s infinite;
}

.typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-6px); }
}
</style>
