const DEFAULT_KEYWORDS = {
  Happy: [
    '开心', '高兴', '太棒了', '哈哈', 'nice', '666', '快乐', '幸福', '耶',
    '好开心', '太好了', '真好', '棒', '赞', '厉害', '优秀', '完美', '绝了',
    '太强了', '好耶', '嘻嘻', '开心心', '美滋滋', '爽', '爱了', '太赞了',
  ],
  Angry: [
    '生气', '讨厌', '滚', '靠', '愤怒', '烦死了', '气死', '可恶', '混蛋',
    '该死', '去死', '垃圾', '废物', '白痴', '傻逼', '怒', '火大', '受不了',
    '太过分了', '气人', '恼火', '暴怒', '怒了',
  ],
  Sad: [
    '伤心', '哭', '失望', '孤独', '难过', '心痛', '悲伤', '泪', '寂寞',
    '想哭', '心碎', '痛苦', '委屈', '可怜', '难受', '心疼', '伤感', '落泪',
    '呜呜', '惨', '不幸', '遗憾', '惋惜',
  ],
  Shy: [
    '害羞', '喜欢你', '脸红', '不好意思', '腼腆', '暗恋', '心动', '甜蜜',
    '讨厌啦', '人家', '羞', '矜持', '紧张', '忐忑', '小鹿乱撞',
  ],
  Kusa: [
    '哈哈哈', '笑死', 'xswl', '太搞笑了', '笑哭了', '笑不活了', '乐',
    '搞笑', '逗', '笑喷', '哈哈哈哈', '笑得', '笑死我了', '笑到', '太逗了',
    '有趣', '好玩', '逗死了',
  ],
  StarEye: [
    '太牛了', 'wow', '震惊', '天哪', '我的天', '不可思议', 'amazing',
    '太强了', '厉害了', '神了', '无敌', '逆天', '开挂', '太厉害了', '膜拜',
    '大神', '佩服', '惊叹', '震撼',
  ],
  Wink: [
    '好的', '没问题', 'ok', '明白', '了解', '收到', '知道了', '嗯', '行',
    '可以', '好', '对', '是的', '当然', '确定', '同意', '遵命',
  ],
  HalfEyes: [
    '困', '累', '无聊', '疲惫', '犯困', '想睡觉', '好累', '无聊死了',
    '没意思', '烦', '懒', '不想动', '躺平', '摆烂', '摸鱼', '发呆',
    '好无聊', '困了', '打瞌睡',
  ],
  Black: [
    '黑化', '崩溃', '邪恶', '毁灭', '堕落', '黑暗', '暴走', '发疯',
    '疯狂', '变态', '扭曲', '阴暗', '恐怖', '可怕', '地狱', '恶魔',
    '杀', '死', '血', '绝望',
  ],
  Sad2: [
    '大哭', '撕心裂肺', '痛哭', '嚎啕', '泣不成声', '泪流满面', '肝肠寸断',
    '悲痛欲绝', '泣', '哭得', '哭到', '崩溃大哭', '放声大哭',
  ],
  ShyNormal: [
    '温柔', '安静', '岁月静好', '恬静', '平和', '温馨', '宁静', '祥和',
    '温暖', '柔软', '安心', '舒适', '惬意', '悠然', '淡然',
  ],
  HandChange: [
    '切换', '变身', '换装', '改变', '转化', '进化', '觉醒', '爆发',
    '力量', '变身了', '新模式', '升级',
  ],
  MouthChange: [
    '吃', '美食', '火锅', '好吃', '饿了', '想吃', '零食', '蛋糕',
    '奶茶', '烧烤', '大餐', '馋', '食欲', '美味', '好喝', '干饭',
    '干杯', '下午茶',
  ],
}

function matchKeywords(text, keywords) {
  const lowerText = text.toLowerCase()
  for (const [emotion, words] of Object.entries(keywords)) {
    for (const word of words) {
      if (lowerText.includes(word.toLowerCase())) {
        return emotion
      }
    }
  }
  return null
}

export function selectByKeywords(text, characterKeywords) {
  if (characterKeywords && typeof characterKeywords === 'object') {
    // Character keywords first — they override defaults
    const hit = matchKeywords(text, characterKeywords)
    if (hit) return hit
    return matchKeywords(text, DEFAULT_KEYWORDS)
  }
  return matchKeywords(text, DEFAULT_KEYWORDS)
}

export async function selectByLLM(text, characterId) {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)

    const res = await fetch('/api/emotion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, characterId }),
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!res.ok) return 'Wink'
    const data = await res.json()
    return data.emotion || 'Wink'
  } catch {
    return 'Wink'
  }
}

export async function selectExpression(text, characterConfig) {
  const keywordResult = selectByKeywords(text, characterConfig.emotionKeywords)
  if (keywordResult) {
    return { emotion: keywordResult, source: 'keyword' }
  }

  const llmResult = await selectByLLM(text, characterConfig.id)
  if (llmResult && llmResult !== 'Wink') {
    return { emotion: llmResult, source: 'llm' }
  }

  return { emotion: 'Wink', source: 'default' }
}
