// Singleton PIXI app shared across all Live2D models
let sharedApp = null
let sharedPIXI = null
let sharedLive2DModel = null
let sharedInteractionPatched = false

export class Live2DManager {
  constructor() {
    this.model = null
    this.expressionMap = {}
    this.blinkTimer = null
    this.container = null
    this.canvas = null
  }

  static async ensureShared(container, width, height) {
    if (sharedApp) return true

    if (!window.Live2DCubismCore) {
      console.error('[Live2D] Cubism Core SDK not loaded')
      return false
    }

    try {
      sharedPIXI = await import('pixi.js')
      const mod = await import('pixi-live2d-display/cubism4')
      sharedLive2DModel = mod.Live2DModel

      sharedLive2DModel.registerTicker(sharedPIXI.Ticker)

      const canvas = document.createElement('canvas')
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      container.appendChild(canvas)

      sharedApp = new sharedPIXI.Application({
        view: canvas,
        width: width || canvas.clientWidth || 800,
        height: height || canvas.clientHeight || 600,
        backgroundAlpha: 0,
        antialias: true,
      })

      return true
    } catch (err) {
      console.error('[Live2D] shared init failed:', err)
      return false
    }
  }

  static patchInteraction() {
    if (sharedInteractionPatched || !sharedApp) return
    const interaction = sharedApp.renderer.plugins.interaction
    if (interaction && typeof interaction.on !== 'function') {
      const canvasEl = sharedApp.view
      const listeners = new Map()
      interaction.on = function (event, fn, ctx) {
        const handler = (e) => fn.call(ctx, e)
        listeners.set(fn, handler)
        canvasEl.addEventListener(event, handler)
      }
      interaction.off = function (event, fn) {
        const handler = listeners.get(fn)
        if (handler) {
          canvasEl.removeEventListener(event, handler)
          listeners.delete(fn)
        }
      }
      sharedInteractionPatched = true
    }
  }

  async init(container) {
    this.container = container
    // No-op — use DualLive2D to init the shared app
    return !!sharedApp
  }

  async loadModel(modelPath, scale = 1.0) {
    if (!sharedApp || !sharedLive2DModel) return false

    try {
      this.model = await sharedLive2DModel.from(modelPath)

      this.model.scale.set(scale)
      this.model.anchor.set(0.5, 0.5)

      const { width, height } = sharedApp.screen
      this.model.x = width / 2
      this.model.y = height / 2

      sharedApp.stage.addChild(this.model)
      this.startBlink()
      return true
    } catch (err) {
      console.error('[Live2D] model load failed:', err)
      return false
    }
  }

  setExpression(emotionName) {
    if (!this.model || !this.expressionMap[emotionName]) return
    try {
      this.model.expression(this.expressionMap[emotionName])
    } catch {}
  }

  setExpressionMap(map) {
    this.expressionMap = map || {}
  }

  startBlink() {
    this.stopBlink()
    const blink = () => {
      if (!this.model?.internalModel?.coreModel) return
      const core = this.model.internalModel.coreModel
      const origL = core.getParameterValueById('ParamEyeLOpen')
      const origR = core.getParameterValueById('ParamEyeROpen')
      core.setParameterValueById('ParamEyeLOpen', 0)
      core.setParameterValueById('ParamEyeROpen', 0)
      setTimeout(() => {
        core.setParameterValueById('ParamEyeLOpen', origL)
        core.setParameterValueById('ParamEyeROpen', origR)
      }, 100)
    }
    const schedule = () => {
      this.blinkTimer = setTimeout(() => { blink(); schedule() }, 3000 + Math.random() * 2000)
    }
    schedule()
  }

  stopBlink() {
    if (this.blinkTimer) { clearTimeout(this.blinkTimer); this.blinkTimer = null }
  }

  updateLipSync(volume) {
    if (!this.model?.internalModel?.coreModel) return
    this.model.internalModel.coreModel.setParameterValueById('ParamMouthOpenY', volume)
  }

  destroy() {
    this.stopBlink()
    if (this.model && sharedApp) {
      sharedApp.stage.removeChild(this.model)
      this.model.destroy()
      this.model = null
    }
  }
}

export { sharedApp, sharedPIXI, sharedLive2DModel }
