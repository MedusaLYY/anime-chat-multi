<template>
  <div class="character-switcher">
    <button
      v-for="char in uiStore.characterList"
      :key="char.id"
      class="tab-btn"
      :class="{ active: uiStore.activeCharacterId === char.id }"
      @click="uiStore.switchCharacter(char.id)"
    >
      <span class="avatar">{{ char.name[0] }}</span>
      <span class="name">{{ char.name }}</span>
      <span class="provider">{{ char.provider }}</span>
    </button>
  </div>
</template>

<script setup>
import { useUIStore } from '../stores/ui'

const uiStore = useUIStore()
</script>

<style scoped>
.character-switcher {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  overflow-x: auto;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  transition: all 0.2s;
  white-space: nowrap;
}

.tab-btn:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.tab-btn.active {
  background: var(--color-accent);
  color: white;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.tab-btn.active .avatar {
  background: rgba(255, 255, 255, 0.2);
}

.provider {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--color-border);
  text-transform: uppercase;
}

.tab-btn.active .provider {
  background: rgba(255, 255, 255, 0.15);
}
</style>
