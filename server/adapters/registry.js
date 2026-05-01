import { MiMoAdapter } from './mimo.js'
import { MiniMaxAdapter } from './minimax.js'

const adapters = new Map()

if (process.env.MIMO_API_KEY) {
  adapters.set('mimo', new MiMoAdapter(process.env.MIMO_API_KEY))
} else {
  console.warn('[WARN] MIMO_API_KEY not set — MiMo adapter disabled')
}

if (process.env.MINIMAX_API_KEY) {
  adapters.set('minimax', new MiniMaxAdapter(process.env.MINIMAX_API_KEY))
} else {
  console.warn('[WARN] MINIMAX_API_KEY not set — MiniMax adapter disabled')
}

export function getAdapter(providerId) {
  const adapter = adapters.get(providerId)
  if (!adapter) {
    throw Object.assign(new Error(`Provider "${providerId}" not available`), { status: 503 })
  }
  return adapter
}

export function getProviderStatus() {
  return {
    mimo: adapters.has('mimo'),
    minimax: adapters.has('minimax'),
  }
}
