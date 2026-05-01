export class LLMAdapter {
  async chat(messages, options) {
    throw new Error('Not implemented')
  }

  async chatStream(messages, options) {
    throw new Error('Not implemented')
  }

  async tts(text, voiceConfig) {
    throw new Error('Not implemented')
  }
}
