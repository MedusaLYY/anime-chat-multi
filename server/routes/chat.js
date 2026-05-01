import { Router } from 'express'
import { getAdapter } from '../adapters/registry.js'
import { getCharacter } from '../config/characters.js'
import { sendSSEEvent, pipeStreamToSSE } from '../utils/sse.js'
import { parseThinkContent } from '../utils/think-parser.js'

const router = Router()

router.post('/:characterId', async (req, res, next) => {
  try {
    const character = getCharacter(req.params.characterId)
    if (!character) return res.status(404).json({ error: '角色不存在' })

    const adapter = getAdapter(character.provider)
    const messages = [
      { role: 'system', content: character.systemPrompt },
      ...(req.body.messages || []),
    ]

    const reply = await adapter.chat(messages, {
      model: req.body.model,
      temperature: req.body.temperature,
    })

    const { thinkContent, displayContent } = parseThinkContent(reply)
    res.json({ reply: displayContent, think: thinkContent })
  } catch (err) {
    next(err)
  }
})

router.post('/:characterId/stream', async (req, res, next) => {
  try {
    const character = getCharacter(req.params.characterId)
    if (!character) return res.status(404).json({ error: '角色不存在' })

    const adapter = getAdapter(character.provider)
    const messages = [
      { role: 'system', content: character.systemPrompt },
      ...(req.body.messages || []),
    ]

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()

    const upstream = await adapter.chatStream(messages, {
      model: req.body.model,
      temperature: req.body.temperature,
    })

    let inThinkBlock = false

    pipeStreamToSSE(upstream, res, (content) => {
      // Split content by think tags to handle transitions within a single chunk
      const parts = content.split(/(<think>|<\/think>)/)

      for (const part of parts) {
        if (part === '<think>') {
          inThinkBlock = true
          sendSSEEvent(res, { type: 'think_start' })
        } else if (part === '</think>') {
          inThinkBlock = false
          sendSSEEvent(res, { type: 'think_end' })
        } else if (part) {
          sendSSEEvent(res, { type: inThinkBlock ? 'think' : 'content', content: part })
        }
      }
    })

    req.on('close', () => {
      if (!res.writableEnded) res.end()
    })
  } catch (err) {
    next(err)
  }
})

export default router
