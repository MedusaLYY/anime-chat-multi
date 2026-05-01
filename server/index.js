import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import chatRouter from './routes/chat.js'
import ttsRouter from './routes/tts.js'
import emotionRouter from './routes/emotion.js'
import charactersRouter from './routes/characters.js'
import { rateLimiter } from './middleware/rate-limiter.js'
import { errorHandler } from './middleware/error-handler.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))

// Routes
app.use('/api/characters', charactersRouter)
app.use('/api/chat', rateLimiter('chat'), chatRouter)
app.use('/api/tts', rateLimiter('tts'), ttsRouter)
app.use('/api/emotion', rateLimiter('emotion'), emotionRouter)

// Error handling
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
