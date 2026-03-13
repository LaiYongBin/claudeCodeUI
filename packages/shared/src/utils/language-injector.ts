// 语言名称映射
const LANGUAGE_NAMES: Record<string, string> = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  'en-US': 'English',
  'ja-JP': '日本語',
  'ko-KR': '한국어',
}

/**
 * 根据 locale 获取语言名称
 * @param locale - 语言代码，如 'zh-CN'
 * @returns 语言名称，如 '简体中文'
 */
export function getLanguageName(locale: string): string {
  return LANGUAGE_NAMES[locale] ?? locale
}

/**
 * 在用户消息前注入语言指令，告知 Claude 使用指定语言回复
 * 代码内容保持原语言不变
 * @param message - 原始用户消息
 * @param locale - 目标语言代码
 * @returns 注入语言指令后的消息
 */
export function injectLanguageInstruction(message: string, locale: string): string {
  // 英文无需注入指令（默认语言）
  if (locale === 'en-US') return message

  const langName = getLanguageName(locale)
  const instruction = `[请用${langName}回复所有描述性文本和说明。代码保持原语言。]`
  return `${instruction}\n\n${message}`
}

/**
 * 从消息中移除已注入的语言指令（用于显示原始消息）
 * @param message - 可能包含语言指令的消息
 * @returns 去除语言指令后的原始消息
 */
export function stripLanguageInstruction(message: string): string {
  return message.replace(/^\[请用.+?回复所有描述性文本和说明。代码保持原语言。\]\n\n/, '')
}
