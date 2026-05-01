import { Router } from 'express'
import { getAdapter } from '../adapters/registry.js'
import { getCharacter } from '../config/characters.js'

const router = Router()

const EMOTION_CATEGORIES = [
  'Happy', 'Angry', 'Sad', 'Shy', 'Kusa', 'StarEye',
  'Wink', 'HalfEyes', 'Black', 'Sad2', 'ShyNormal', 'HandChange', 'MouthChange',
]

router.post('/', async (req, res, next) => {
  try {
    const { text, characterId } = req.body
    if (!text) return res.status(400).json({ error: '缺少 text 参数' })

    const character = getCharacter(characterId)
    if (!character) return res.status(404).json({ error: '角色不存在' })

    const adapter = getAdapter(character.provider)
    const prompt = `分析以下文本的情绪，只返回一个情绪类别名称，不要返回其他内容。
可选类别：${EMOTION_CATEGORIES.join(', ')}

文本：${text}

情绪类别：`

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5_000)

    try {
      const reply = await adapter.chat([{ role: 'user', content: prompt }], { maxTokens: 20 })
      clearTimeout(timeout)

      const emotion = EMOTION_CATEGORIES.find((e) =>
        reply.toLowerCase().includes(e.toLowerCase())
      ) || 'Wink'

      res.json({ emotion })
    } catch (err) {
      clearTimeout(timeout)
      res.json({ emotion: 'Wink' })
    }
  } catch (err) {
    next(err)
  }
})

export default router
