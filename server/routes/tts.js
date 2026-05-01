import { Router } from 'express'
import { getAdapter } from '../adapters/registry.js'
import { getCharacter } from '../config/characters.js'

const router = Router()

router.post('/:characterId', async (req, res, next) => {
  try {
    const character = getCharacter(req.params.characterId)
    if (!character) return res.status(404).json({ error: '角色不存在' })

    const { text } = req.body
    if (!text) return res.status(400).json({ error: '缺少 text 参数' })

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15_000)

    try {
      // MiMo provider has no TTS — use MiniMax directly
      const adapter = character.provider === 'mimo'
        ? getAdapter('minimax')
        : getAdapter(character.provider)
      const audioBuffer = await adapter.tts(text, {
        voiceId: character.ttsVoiceId || 'female-shaonv',
        model: 'speech-2.8-hd',
        speed: character.ttsSpeed || 1,
      })

      clearTimeout(timeout)
      res.setHeader('Content-Type', 'audio/mpeg')
      res.send(audioBuffer)
    } catch (err) {
      clearTimeout(timeout)
      if (err.name === 'AbortError') {
        return res.status(504).json({ error: 'TTS 合成超时' })
      }
      throw err
    }
  } catch (err) {
    next(err)
  }
})

export default router
