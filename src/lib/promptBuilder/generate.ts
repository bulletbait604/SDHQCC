import { GoogleGenAI } from '@google/genai'
import {
  buildPromptBuilderSystemPrompt,
  buildPromptBuilderUserMessage,
  sanitizeBuiltPrompt,
} from '@/lib/promptBuilder/promptText'
import type { OutputFormatId, PromptPlatformId } from '@/lib/promptBuilder/platforms'

export const PROMPT_BUILDER_MODEL = 'gemini-2.5-flash'
const MODEL_FALLBACKS = [PROMPT_BUILDER_MODEL, 'gemini-2.5-flash-lite'] as const

export function geminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API?.trim()
  return key || undefined
}

export function publicPromptError(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Prompt generation failed'
  return message.replace(/AIza[\w-]*/gi, '[key]').replace(/sk-[A-Za-z0-9_-]+/g, '[key]').slice(0, 240)
}

function isMissingModel(error: unknown): boolean {
  const message = publicPromptError(error).toLowerCase()
  return message.includes('not found') || message.includes('404') || message.includes('not supported')
}

function isThinkingRejected(error: unknown): boolean {
  const message = publicPromptError(error).toLowerCase()
  return message.includes('thinking')
}

async function generateWithModel(input: {
  apiKey: string
  model: string
  userText: string
  temperature: number
}): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: input.apiKey })
  const contents = [{ role: 'user' as const, parts: [{ text: input.userText }] }]
  const baseConfig = {
    systemInstruction: buildPromptBuilderSystemPrompt(),
    temperature: input.temperature,
    maxOutputTokens: 8192,
  }

  let response
  try {
    response = await ai.models.generateContent({
      model: input.model,
      contents,
      config: {
        ...baseConfig,
        thinkingConfig: { thinkingBudget: 0 },
      },
    })
  } catch (error) {
    if (!isThinkingRejected(error)) throw error
    response = await ai.models.generateContent({
      model: input.model,
      contents,
      config: baseConfig,
    })
  }

  const text = typeof response.text === 'string' ? response.text : ''
  const prompt = sanitizeBuiltPrompt(text)
  if (!prompt) throw new Error('The model returned an empty prompt')
  return prompt
}

export async function generateBuiltPrompt(input: {
  apiKey: string
  platform: PromptPlatformId
  format: OutputFormatId
  request: string
  regenerate: boolean
}): Promise<{ prompt: string; model: string }> {
  const userText = buildPromptBuilderUserMessage(input)
  const temperature = input.regenerate ? 0.7 : 0.4
  let lastError: unknown = null

  for (const model of MODEL_FALLBACKS) {
    try {
      const prompt = await generateWithModel({
        apiKey: input.apiKey,
        model,
        userText,
        temperature,
      })
      return { prompt, model }
    } catch (error) {
      lastError = error
      if (!isMissingModel(error)) throw error
    }
  }

  throw lastError instanceof Error ? lastError : new Error('No compatible Gemini model is available')
}
