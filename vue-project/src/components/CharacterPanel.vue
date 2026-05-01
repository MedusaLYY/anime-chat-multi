<template>
  <div class="character-panel">
    <div class="live2d-area">
      <Live2DViewer
        :character-id="characterId"
        :character-name="character.name"
        :audio-url="chatStore.audioUrl"
        :expression="chatStore.currentExpression"
      />
    </div>
    <div class="chat-area">
      <ChatMessages
        :messages="chatStore.messages"
        :is-streaming="chatStore.isStreaming"
      />
      <ChatInput
        v-model="chatStore.draft"
        :disabled="chatStore.isThinking || chatStore.isStreaming"
        @send="chatStore.sendMessageStream"
      />
    </div>
    <div class="status-bar">
      <span class="char-name">{{ character.name }}</span>
      <span class="provider-badge">{{ character.provider }}</span>
      <span class="status">{{ chatStore.statusLabel }}</span>
      <button
        v-if="chatStore.isStreaming"
        class="cancel-btn"
        @click="chatStore.cancelStream"
      >
        取消
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getCharacter } from '../config/characters'
import { createCharacterStore } from '../stores/character-chat'
import Live2DViewer from './Live2DViewer.vue'
import ChatMessages from './ChatMessages.vue'
import ChatInput from './ChatInput.vue'

const props = defineProps({
  characterId: { type: String, required: true },
})

const character = computed(() => getCharacter(props.characterId))
const chatStore = createCharacterStore(props.characterId)()
</script>

<style scoped>
.character-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr auto;
  height: 100%;
  gap: 0;
}

.live2d-area {
  grid-row: 1 / 3;
  padding: 12px;
}

.chat-area {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-left: 1px solid var(--color-border);
}

.status-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-left: 1px solid var(--color-border);
  font-size: 13px;
}

.char-name {
  font-weight: 600;
}

.provider-badge {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--color-border);
  text-transform: uppercase;
}

.status {
  color: var(--color-text-muted);
  margin-left: auto;
}

.cancel-btn {
  padding: 4px 12px;
  background: var(--color-danger);
  color: white;
  border-radius: var(--radius-sm);
  font-size: 12px;
}

@media (max-width: 768px) {
  .character-panel {
    grid-template-columns: 1fr;
    grid-template-rows: 250px 1fr auto;
  }

  .live2d-area {
    grid-row: 1;
  }

  .chat-area {
    grid-row: 2;
    border-left: none;
    border-top: 1px solid var(--color-border);
  }

  .status-bar {
    grid-row: 3;
    border-left: none;
  }
}
</style>
