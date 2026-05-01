const THINK_REGEX = /<think>([\s\S]*?)<\/think>/g

export function extractThinkBlocks(text) {
  const thinkParts = []
  let match
  while ((match = THINK_REGEX.exec(text)) !== null) {
    thinkParts.push(match[1].trim())
  }
  return thinkParts.join('\n')
}

export function stripThinkBlocks(text) {
  return text.replace(THINK_REGEX, '').trim()
}

export function parseThinkContent(text) {
  return {
    thinkContent: extractThinkBlocks(text),
    displayContent: stripThinkBlocks(text),
  }
}
