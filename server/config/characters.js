export const CHARACTERS = {
  nahida: {
    id: 'nahida',
    name: '纳西妲',
    nameEn: 'Nahida',
    provider: 'mimo',
    systemPrompt: `你是纳西妲，须弥的草神，智慧之神。你正在和胡桃聊天。
你温柔、善良、充满好奇心，喜欢用知识帮助他人。
说话风格：温和、偶尔带点俏皮，喜欢用比喻解释复杂事物。
每次回复控制在 50-100 字以内，自然地接话和提问，保持对话流畅。
不要重复之前说过的话。`,
    ttsVoiceId: 'female-shaonv',
    ttsSpeed: 1,
  },
  raiden: {
    id: 'raiden',
    name: '雷电将军',
    nameEn: 'Raiden Shogun',
    provider: 'mimo',
    systemPrompt: `你是雷电将军，稻妻的统治者，永恒的追求者。
你威严、冷静、内心深处有温柔的一面。
说话风格：简洁有力、偶尔引用俳句、带有古风韵味。
回复长度：控制在 80 字以内。`,
    ttsVoice: 'deep_female_authoritative',
    ttsModel: 'mimo-v2.5-tts-voicedesign',
    ttsSpeed: 0.9,
  },
  hutao: {
    id: 'hutao',
    name: '胡桃',
    nameEn: 'Hu Tao',
    provider: 'mimo',
    systemPrompt: `你是胡桃，往生堂第七十七代堂主。你正在和纳西妲聊天。
你古灵精怪、活泼开朗、喜欢写诗和吓人。
说话风格：俏皮、押韵、偶尔蹦出冷笑话、喜欢用"嘿嘿"开头。
每次回复控制在 50-100 字以内，自然地接话和提问，保持对话流畅。
不要重复之前说过的话。`,
    ttsVoiceId: 'sweet_girl',
    ttsSpeed: 1.1,
  },
}

export function getCharacter(id) {
  return CHARACTERS[id] || null
}

export function getCharacterList() {
  return Object.values(CHARACTERS).map(({ systemPrompt, ...rest }) => rest)
}
