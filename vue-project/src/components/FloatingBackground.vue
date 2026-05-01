<template>
  <div class="floating-bg" ref="bgRef">
    <div
      v-for="(img, i) in items"
      :key="i"
      class="float-item"
      :class="{ dragging: img.dragging }"
      :style="{
        left: img.x + '%',
        top: `calc(${img.y}% + ${img.parallaxOffset}px)`,
        width: img.size + 'px',
        height: img.size + 'px',
        opacity: img.dragging ? 1 : img.opacity,
        animationDuration: img.animDur + 's',
        animationDelay: img.animDelay + 's',
        zIndex: img.dragging ? 100 : 1,
      }"
      @pointerdown.prevent.left="startDrag($event, i)"
    >
      <img :src="img.src" :alt="`bg-${i}`" draggable="false" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'

const bgRef = ref(null)

const files = [
  '141b7677c961e480d0bd05f2a44bb788.png',
  '304873ea310dda66b54eccf83f2930df.png',
  '702a5063e98aaa8daaff8408accf4253.png',
  '81643750e4d55fb941094e095a7f8671.png',
  '9dcf86650e45f0a21acadcd656b94a3e.png',
  'aad72cb22390cb50075911024814480c.png',
  'b232d5bf1bc76a617e22e497c6fb6ba7.png',
  'ead13671fa48fae93ce2c664cda35523.png',
  'f.png',
]

const COLS = 3
const ROWS = 3
const COUNT = COLS * ROWS
const cellW = 90 / COLS
const cellH = 90 / ROWS

const items = reactive(
  Array.from({ length: COUNT }, (_, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    return {
      src: `/images/bg/${files[i % files.length]}`,
      x: col * cellW + Math.random() * (cellW - 8) + 2,
      y: row * cellH + Math.random() * (cellH - 8) + 2,
      size: 100 + Math.random() * 100,
      opacity: 0.8 + Math.random() * 0.2,
      parallax: 0.3 + Math.random() * 0.5,
      animDur: 4 + Math.random() * 6,
      animDelay: Math.random() * 3,
      dragging: false,
      parallaxOffset: 0,
    }
  })
)

let dragIdx = -1
let startMX = 0
let startMY = 0
let startPX = 0
let startPY = 0

function startDrag(e, idx) {
  dragIdx = idx
  const img = items[idx]
  img.dragging = true
  startMX = e.clientX
  startMY = e.clientY
  startPX = img.x
  startPY = img.y
  document.addEventListener('pointermove', onDrag)
  document.addEventListener('pointerup', stopDrag)
}

function onDrag(e) {
  if (dragIdx < 0) return
  const img = items[dragIdx]
  const rect = bgRef.value.getBoundingClientRect()
  const dx = ((e.clientX - startMX) / rect.width) * 100
  const dy = ((e.clientY - startMY) / rect.height) * 100
  img.x = Math.max(0, Math.min(90, startPX + dx))
  img.y = Math.max(0, Math.min(90, startPY + dy))
  img.parallaxOffset = 0
}

function stopDrag() {
  if (dragIdx >= 0) {
    items[dragIdx].dragging = false
  }
  dragIdx = -1
  document.removeEventListener('pointermove', onDrag)
  document.removeEventListener('pointerup', stopDrag)
}

function onScroll() {
  const sy = window.scrollY || 0
  for (const img of items) {
    if (!img.dragging) {
      img.parallaxOffset = -sy * img.parallax
    }
  }
}

function onWheel(e) {
  for (const img of items) {
    if (!img.dragging) {
      img.y += e.deltaY * 0.02 * img.parallax
    }
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('wheel', onWheel, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('wheel', onWheel)
  document.removeEventListener('pointermove', onDrag)
  document.removeEventListener('pointerup', stopDrag)
})
</script>

<style scoped>
.floating-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: visible;
  z-index: 2;
  pointer-events: none;
}

.float-item {
  position: absolute;
  cursor: grab;
  pointer-events: auto;
  animation: floatAnim ease-in-out infinite alternate;
  will-change: transform;
}

.float-item.dragging {
  cursor: grabbing;
  animation: none !important;
}

.float-item img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.2));
  user-select: none;
  pointer-events: none;
}

@keyframes floatAnim {
  0% {
    transform: translateY(0px) rotate(-3deg) scale(1);
  }
  50% {
    transform: translateY(-15px) rotate(2deg) scale(1.05);
  }
  100% {
    transform: translateY(-30px) rotate(-2deg) scale(1);
  }
}
</style>
