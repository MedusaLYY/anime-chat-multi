<template>
  <div class="dual-live2d" ref="rootRef">
    <div class="shared-canvas-wrap" ref="canvasWrapRef"></div>
    <div class="overlay">
      <div
        v-for="charId in characterIds"
        :key="charId"
        class="char-label"
        :class="{ speaking: currentSpeaker === charId }"
      >
        <span class="name">{{ getChar(charId).name }}</span>
        <span v-if="currentSpeaker === charId" class="speaking-indicator">说话中</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { getCharacter } from '../config/characters'
import { Live2DManager } from '../services/live2d-manager'
import { AudioAnalyzer } from '../services/audio-analyzer'

const props = defineProps({
  characterIds: { type: Array, default: () => ['nahida', 'hutao'] },
  currentSpeaker: { type: String, default: null },
  audioUrl: { type: String, default: '' },
  expressions: { type: Object, default: () => ({}) },
})

const rootRef = ref(null)
const canvasWrapRef = ref(null)

const managers = {}
let activeAudio = null
let activeRaf = null
let activeAnalyzer = null

function stopCurrentAudio() {
  if (activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null }
  if (activeAnalyzer) { activeAnalyzer.disconnect(); activeAnalyzer = null }
  if (activeAudio) { activeAudio.pause(); activeAudio.src = ''; activeAudio = null }
}

function getChar(id) {
  return getCharacter(id) || { name: id }
}

onMounted(async () => {
  const w = canvasWrapRef.value?.clientWidth || 800
  const h = canvasWrapRef.value?.clientHeight || 600

  const ok = await Live2DManager.ensureShared(canvasWrapRef.value, w, h)
  if (!ok) return

  Live2DManager.patchInteraction()

  // Position models: left half = nahida, right half = hutao
  for (let i = 0; i < props.characterIds.length; i++) {
    const charId = props.characterIds[i]
    const config = getCharacter(charId)
    if (!config?.live2d?.modelPath) continue

    const mgr = new Live2DManager()
    await mgr.init(canvasWrapRef.value)
    mgr.setExpressionMap(config.live2d.expressions || {})
    await mgr.loadModel(config.live2d.modelPath, 1.0)

    // Auto-scale and position in left/right half
    if (mgr.model) {
      const halfW = w / 2
      const modelW = mgr.model.width
      const modelH = mgr.model.height
      const fitScale = Math.min(halfW / modelW, h / modelH) * 0.85
      mgr.model.scale.set(fitScale)
      mgr.model.x = halfW / 2 + halfW * i
      mgr.model.y = h / 2
    }

    managers[charId] = mgr
  }
})

// Expression changes
watch(() => props.expressions, (exprs) => {
  for (const [charId, expr] of Object.entries(exprs)) {
    if (managers[charId]) managers[charId].setExpression(expr)
  }
}, { deep: true })

// Lip sync on audio
watch(() => props.audioUrl, (url) => {
  stopCurrentAudio()
  if (!url) return
  const speaker = props.currentSpeaker
  if (!speaker || !managers[speaker]) return

  const mgr = managers[speaker]
  const audio = new Audio(url)
  activeAudio = audio

  const analyzer = new AudioAnalyzer()
  activeAnalyzer = analyzer

  audio.addEventListener('canplaythrough', () => {
    analyzer.connectAudioElement(audio)
    audio.play()
    const loop = () => {
      mgr.updateLipSync(analyzer.getVolume())
      activeRaf = requestAnimationFrame(loop)
    }
    activeRaf = requestAnimationFrame(loop)
  }, { once: true })

  audio.addEventListener('ended', () => {
    stopCurrentAudio()
    mgr.updateLipSync(0)
  }, { once: true })

  audio.load()
})

onUnmounted(() => {
  for (const mgr of Object.values(managers)) mgr.destroy()
})
</script>

<style scoped>
.dual-live2d {
  position: relative;
  height: 100%;
  overflow: hidden;
}

.shared-canvas-wrap {
  width: 100%;
  height: 100%;
}

.overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  pointer-events: none;
}

.char-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 8px 8px 0 0;
  font-size: 14px;
  color: #2e7d32;
}

.char-label .name {
  font-weight: 600;
  color: #1b5e20;
}

.char-label.speaking {
  box-shadow: 0 0 12px rgba(124, 92, 255, 0.5);
}

.speaking-indicator {
  font-size: 12px;
  color: var(--color-accent);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
