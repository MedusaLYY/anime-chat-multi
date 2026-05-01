import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getCharacterList } from '../config/characters'

export const useUIStore = defineStore('ui', () => {
  const activeCharacterId = ref('nahida')
  const characterList = ref(getCharacterList())
  const isGlobalMuted = ref(false)

  function switchCharacter(id) {
    activeCharacterId.value = id
  }

  function toggleMute() {
    isGlobalMuted.value = !isGlobalMuted.value
  }

  return {
    activeCharacterId,
    characterList,
    isGlobalMuted,
    switchCharacter,
    toggleMute,
  }
})
