<template>
  <div class="live2d-viewer" ref="containerRef">
    <div class="placeholder" v-if="!modelLoaded">
      <span>{{ characterName }}</span>
      <small>Live2D 模型待加载</small>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { Live2DManager } from '../services/live2d-manager'
import { AudioAnalyzer } from '../services/audio-analyzer'
import { getCharacter } from '../config/characters'

const props = defineProps({
  characterId: { type: String, required: true },
  characterName: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  expression: { type: String, default: '' },
})

const containerRef = ref(null)
const modelLoaded = ref(false)

let manager = null
let audioAnalyzer = null
let lipSyncRaf = null
let currentAudio = null

onMounted(async () => {
  const config = getCharacter(props.characterId)
  if (!config) return

  manager = new Live2DManager()
  const initialized = await manager.init(containerRef.value)
  if (!initialized) return

  manager.setExpressionMap(config.live2d?.expressions || {})
  const loaded = await manager.loadModel(
    config.live2d?.modelPath,
    config.live2d?.scale || 1.0
  )
  modelLoaded.value = loaded

  audioAnalyzer = new AudioAnalyzer()
})

watch(
  () => props.expression,
  (expr) => {
    if (expr && manager) {
      manager.setExpression(expr)
    }
  }
)

watch(
  () => props.audioUrl,
  (url) => {
    if (!url || !manager || !audioAnalyzer) return

    stopAudio()

    const audio = new Audio(url)
    currentAudio = audio

    audio.addEventListener('canplaythrough', () => {
      audioAnalyzer.connectAudioElement(audio)
      audio.play()

      const lipSyncLoop = () => {
        const volume = audioAnalyzer.getVolume()
        manager.updateLipSync(volume)
        lipSyncRaf = requestAnimationFrame(lipSyncLoop)
      }
      lipSyncRaf = requestAnimationFrame(lipSyncLoop)
    }, { once: true })

    audio.addEventListener('ended', () => {
      stopAudio()
      manager.updateLipSync(0)
    }, { once: true })

    audio.load()
  }
)

function stopAudio() {
  if (lipSyncRaf) {
    cancelAnimationFrame(lipSyncRaf)
    lipSyncRaf = null
  }
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.src = ''
    currentAudio = null
  }
  if (audioAnalyzer) {
    audioAnalyzer.disconnect()
  }
}

onUnmounted(() => {
  stopAudio()
  if (manager) {
    manager.destroy()
    manager = null
  }
})
</script>

<style scoped>
.live2d-viewer {
  width: 100%;
  height: 100%;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface);
  border-radius: var(--radius);
  overflow: hidden;
  position: relative;
}

.live2d-viewer canvas {
  display: block;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
}

.placeholder span {
  font-size: 24px;
  font-weight: 600;
}

.placeholder small {
  font-size: 12px;
}
</style>
