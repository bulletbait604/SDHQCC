import { NextRequest, NextResponse } from 'next/server'
import {
  PROMPT_BUILDER_MODEL,
  generateBuiltPrompt,
  geminiApiKey,
  publicPromptError,
} from '@/lib/promptBuilder/generate'
import {
  MAX_REQUEST_CHARS,
  OUTPUT_FORMATS,
  PROMPT_PLATFORMS,
  parsePromptBuilderInput,
} from '@/lib/promptBuilder/platforms'
import {
  PROMPT_BUILDER_LIMITS,
  clientIpFromHeaders,
  consumePromptBuilderRateLimit,
  rateLimitMessage,
} from '@/lib/promptBuilder/rateLimit'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 60

function clientMessage(error: unknown): string {
  const message = publicPromptError(error).toLowerCase()
  if (
    message.includes('quota') ||
    message.includes('resource exhausted') ||
    message.includes('429') ||
    message.includes('rate limit')
  ) {
    return 'The prompt builder is busy right now. Try again in a minute.'
  }
  if (message.includes('empty prompt')) {
    return 'The model returned an empty prompt. Try again.'
  }
  return 'Could not write that prompt. Try again.'
}

export async function GET() {
  const configured = Boolean(geminiApiKey())
  return NextResponse.json({
    available: configured,
    missing: configured ? null : 'GEMINI_API',
    model: PROMPT_BUILDER_MODEL,
    limits: PROMPT_BUILDER_LIMITS,
    maxRequestChars: MAX_REQUEST_CHARS,
    platforms: PROMPT_PLATFORMS,
    formats: OUTPUT_FORMATS,
  })
}

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Send a JSON body.' }, { status: 400 })
  }

  const parsed = parsePromptBuilderInput(body)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const forwarded = request.headers.get('x-forwarded-for') || ''
  const realIp = request.headers.get('x-real-ip') || ''
  const limit = await consumePromptBuilderRateLimit(clientIpFromHeaders(request.headers))
  console.info(
    `[prompt-builder] ipshape forwardedParts=${forwarded ? forwarded.split(',').length : 0} firstLen=${forwarded.split(',')[0]?.trim().length || 0} realLen=${realIp.trim().length}`
  )
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: rateLimitMessage(limit),
        code: 'rate_limit',
        scope: limit.scope,
        retryAfterSeconds: limit.retryAfterSeconds,
        limits: PROMPT_BUILDER_LIMITS,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    )
  }

  const apiKey = geminiApiKey()
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Prompt builder needs GEMINI_API, the same key the thumbnail generator and tag generator use. It is not set in this environment.',
        code: 'missing_gemini_api',
      },
      { status: 503 }
    )
  }

  try {
    const result = await generateBuiltPrompt({
      apiKey,
      platform: parsed.value.platform,
      format: parsed.value.format,
      request: parsed.value.request,
      regenerate: parsed.value.regenerate,
    })
    return NextResponse.json({
      prompt: result.prompt,
      platform: parsed.value.platform,
      format: parsed.value.format,
      model: result.model,
      limits: {
        perMinute: PROMPT_BUILDER_LIMITS.perMinute,
        perDay: PROMPT_BUILDER_LIMITS.perDay,
        minuteRemaining: limit.minuteRemaining,
        dayRemaining: limit.dayRemaining,
        store: limit.store,
      },
    })
  } catch (error) {
    console.error('[prompt-builder]', publicPromptError(error))
    const busy = clientMessage(error).includes('busy')
    return NextResponse.json(
      { error: clientMessage(error), code: busy ? 'provider_busy' : 'generation_failed' },
      { status: busy ? 503 : 502 }
    )
  }
}
