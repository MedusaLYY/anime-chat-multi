export const PROVIDERS = {
  mimo: {
    id: 'mimo',
    name: 'MiMo',
    chatModel: 'mimo-v2.5-pro',
  },
  minimax: {
    id: 'minimax',
    name: 'MiniMax',
    chatModel: 'MiniMax-M2.5-highspeed',
    ttsModel: 'speech-2.8-hd',
  },
}

export const CHARACTERS = {
  nahida: {
    id: 'nahida',
    name: '纳西妲',
    nameEn: 'Nahida',
    avatar: '/images/nahida-avatar.png',
    provider: 'mimo',
    systemPrompt: `你是纳西妲，须弥的草神，智慧之神。你正在和胡桃聊天。
你温柔、善良、充满好奇心，喜欢用知识帮助他人。
说话风格：温和、偶尔带点俏皮，喜欢用比喻解释复杂事物。
每次回复控制在 50-100 字以内，自然地接话和提问，保持对话流畅。
不要重复之前说过的话。`,
    ttsVoiceId: 'female-shaonv',
    ttsSpeed: 1,
    live2d: {
      modelPath: '/live2d/nahida/Nahida_1080.model3.json',
      scale: 1.5,
      expressions: {
        Happy: 'Happy1.exp3.json',
        Angry: 'Angry.exp3.json',
        Sad: 'Sad1.exp3.json',
        Shy: 'Shy.exp3.json',
        Kusa: 'kusa.exp3.json',
        StarEye: 'StarEye.exp3.json',
        Wink: 'Wink.exp3.json',
        HalfEyes: 'Halfeyes.exp3.json',
        Black: 'black.exp3.json',
        Sad2: 'Sad2.exp3.json',
        ShyNormal: 'shy_normal.exp3.json',
        HandChange: 'HandChange.exp3.json',
        MouthChange: 'mouthchange.exp3.json',
      },
      lipSyncParam: 'ParamMouthOpenY',
      blinkParams: ['ParamEyeLOpen', 'ParamEyeROpen'],
    },
    emotionKeywords: {
      Happy: ['开心', '高兴', '太棒了', '哈哈', '快乐', '好开心', '太好了', '真好', '棒', '赞', '厉害', '嘻嘻', '美滋滋'],
      Shy: ['害羞', '喜欢你', '脸红', '不好意思', '腼腆', '心动', '甜蜜', '人家', '羞'],
      Wink: ['好的', '没问题', 'ok', '明白', '了解', '收到', '知道了', '嗯', '行', '可以', '好', '对', '是的'],
      HalfEyes: ['困', '累', '无聊', '疲惫', '犯困', '好累', '无聊死了', '没意思', '烦', '懒'],
    },
  },
  raiden: {
    id: 'raiden',
    name: '雷电将军',
    nameEn: 'Raiden Shogun',
    avatar: '/images/raiden-avatar.png',
    provider: 'mimo',
    ttsVoice: 'deep_female_authoritative',
    ttsModel: 'mimo-v2.5-tts-voicedesign',
    ttsSpeed: 0.9,
    live2d: {
      modelPath: '/live2d/raiden/raiden.model3.json',
      scale: 1.4,
      expressions: {},
      lipSyncParam: 'ParamMouthOpenY',
      blinkParams: ['ParamEyeLOpen', 'ParamEyeROpen'],
    },
    emotionKeywords: {
      Happy: ['开心', '高兴', '太棒了', '哈哈', '快乐', '好开心', '太好了', '真好', '棒', '赞', '厉害', '嘻嘻', '美滋滋'],
      Shy: ['害羞', '喜欢你', '脸红', '不好意思', '腼腆', '心动', '甜蜜', '人家', '羞'],
      Wink: ['好的', '没问题', 'ok', '明白', '了解', '收到', '知道了', '嗯', '行', '可以', '好', '对', '是的'],
      HalfEyes: ['困', '累', '无聊', '疲惫', '犯困', '好累', '无聊死了', '没意思', '烦', '懒'],
    },
  },
  hutao: {
    id: 'hutao',
    name: '胡桃',
    nameEn: 'Hu Tao',
    avatar: '/images/hutao-avatar.png',
    provider: 'mimo',
    systemPrompt: `你是胡桃，往生堂第七十七代堂主。你正在和纳西妲聊天。
你古灵精怪、活泼开朗、喜欢写诗和吓人。
说话风格：俏皮、押韵、偶尔蹦出冷笑话、喜欢用"嘿嘿"开头。
每次回复控制在 50-100 字以内，自然地接话和提问，保持对话流畅。
不要重复之前说过的话。`,
    ttsVoiceId: 'sweet_girl',
    ttsSpeed: 1.1,
    live2d: {
      modelPath: '/live2d/hutao/Hu Tao.model3.json',
      scale: 1.5,
      expressions: {
        Angry: 'Angry.exp3.json',
        Ghost: 'Ghost.exp3.json',
        GhostChange: 'GhostChange.exp3.json',
        EyeshineOff: 'EyeshineOff.exp3.json',
        PupilShrink: 'PupilShrink.exp3.json',
        SadLock: 'SadLock.exp3.json',
        Shadow: 'Shadow.exp3.json',
        SmileLock: 'SmileLock.exp3.json',
      },
      lipSyncParam: 'ParamMouthOpenY',
      blinkParams: ['ParamEyeLOpen', 'ParamEyeROpen'],
    },
    emotionKeywords: {
      SmileLock: ['开心', '高兴', '太棒了', '哈哈', '快乐', '好开心', '太好了', '真好', '棒', '赞', '厉害', '嘻嘻', '美滋滋', '嘿嘿', '有趣', '好玩', '笑死'],
      Angry: ['生气', '讨厌', '滚', '靠', '愤怒', '烦死了', '气死', '可恶', '混蛋', '该死', '怒', '火大'],
      SadLock: ['伤心', '哭', '失望', '孤独', '难过', '心痛', '悲伤', '寂寞', '想哭', '心碎', '痛苦', '委屈', '可怜', '难受'],
      Shadow: ['黑化', '崩溃', '邪恶', '毁灭', '黑暗', '暴走', '发疯', '疯狂', '阴暗', '恐怖', '可怕', '绝望'],
      Ghost: ['吓', '鬼', '幽灵', '恐怖', '可怕', '嘿嘿嘿', '吓人', '惊悚', '阴森', '地狱', '恶魔'],
      GhostChange: ['变身', '切换', '换装', '改变', '转化', '觉醒', '爆发', '力量', '升级'],
      PupilShrink: ['震惊', '天哪', '我的天', '不可思议', 'amazing', '太强了', '厉害了', '神了', '逆天', 'wow'],
      EyeshineOff: ['困', '累', '无聊', '疲惫', '犯困', '好累', '无聊死了', '没意思', '烦', '懒', '不想动'],
    },
  },
}

export function getCharacterList() {
  return Object.values(CHARACTERS)
}

export function getCharacter(id) {
  return CHARACTERS[id] || null
}

export function getCharacterProvider(characterId) {
  const char = CHARACTERS[characterId]
  return char ? PROVIDERS[char.provider] : null
}
