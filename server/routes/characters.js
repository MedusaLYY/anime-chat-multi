import { Router } from 'express'
import { getCharacterList } from '../config/characters.js'
import { getProviderStatus } from '../adapters/registry.js'

const router = Router()

router.get('/', (req, res) => {
  res.json(getCharacterList())
})

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    providers: getProviderStatus(),
    uptime: process.uptime(),
  })
})

export default router
