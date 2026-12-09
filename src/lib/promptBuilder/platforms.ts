export const PROMPT_PLATFORMS = [
  { id: 'chatgpt', label: 'ChatGPT', kind: 'chat' },
  { id: 'claude', label: 'Claude', kind: 'chat' },
  { id: 'gemini', label: 'Gemini', kind: 'chat' },
  { id: 'grok', label: 'Grok', kind: 'chat' },
  { id: 'copilot', label: 'Copilot', kind: 'chat' },
  { id: 'perplexity', label: 'Perplexity', kind: 'chat' },
  { id: 'meta-ai', label: 'Meta AI', kind: 'chat' },
  { id: 'deepseek', label: 'DeepSeek', kind: 'chat' },
  { id: 'midjourney', label: 'Midjourney', kind: 'image' },
  { id: 'dalle', label: 'DALL·E', kind: 'image' },
  { id: 'ideogram', label: 'Ideogram', kind: 'image' },
] as const

export const OUTPUT_FORMATS = [
  { id: 'auto', label: 'Auto' },
  { id: 'table', label: 'Table' },
  { id: 'code', label: 'Code' },
  { id: 'report', label: 'Report' },
  { id: 'list', label: 'List' },
  { id: 'json', label: 'JSON' },
  { id: 'steps', label: 'Steps' },
] as const

export const MAX_REQUEST_CHARS = 4000

export type PromptPlatformId = (typeof PROMPT_PLATFORMS)[number]['id']
export type OutputFormatId = (typeof OUTPUT_FORMATS)[number]['id']
export type PromptPlatformKind = (typeof PROMPT_PLATFORMS)[number]['kind']

const PLATFORM_IDS = new Set<string>(PROMPT_PLATFORMS.map((platform) => platform.id))
const FORMAT_IDS = new Set<string>(OUTPUT_FORMATS.map((format) => format.id))

export function isPromptPlatform(value: string): value is PromptPlatformId {
  return PLATFORM_IDS.has(value)
}

export function isOutputFormat(value: string): value is OutputFormatId {
  return FORMAT_IDS.has(value)
}

export function promptPlatformLabel(id: PromptPlatformId): string {
  return PROMPT_PLATFORMS.find((platform) => platform.id === id)?.label ?? id
}

export function promptPlatformKind(id: PromptPlatformId): PromptPlatformKind {
  return PROMPT_PLATFORMS.find((platform) => platform.id === id)?.kind ?? 'chat'
}

export interface ParsedPromptBuilderInput {
  platform: PromptPlatformId
  format: OutputFormatId
  request: string
  regenerate: boolean
}

export function parsePromptBuilderInput(
  body: unknown
): { ok: true; value: ParsedPromptBuilderInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Send a JSON body.' }
  }

  const record = body as Record<string, unknown>
  const platform = typeof record.platform === 'string' ? record.platform.trim().toLowerCase() : ''
  if (!isPromptPlatform(platform)) {
    return { ok: false, error: 'Pick a supported AI.' }
  }

  const formatRaw =
    typeof record.format === 'string' && record.format.trim()
      ? record.format.trim().toLowerCase()
      : 'auto'
  if (!isOutputFormat(formatRaw)) {
    return { ok: false, error: 'Pick a supported output format.' }
  }

  const request = typeof record.request === 'string' ? record.request.trim() : ''
  if (!request) {
    return { ok: false, error: 'Describe what you want the prompt to do.' }
  }
  if (request.length > MAX_REQUEST_CHARS) {
    return { ok: false, error: `Keep the request under ${MAX_REQUEST_CHARS} characters.` }
  }

  return {
    ok: true,
    value: {
      platform,
      format: formatRaw,
      request,
      regenerate: record.regenerate === true,
    },
  }
}
