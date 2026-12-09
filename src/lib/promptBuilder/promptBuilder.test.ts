import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_REQUEST_CHARS,
  parsePromptBuilderInput,
} from './platforms'
import {
  PLATFORM_STYLE_NOTES,
  buildPromptBuilderSystemPrompt,
  buildPromptBuilderUserMessage,
  sanitizeBuiltPrompt,
} from './promptText'
import {
  PROMPT_BUILDER_LIMITS,
  clientIpFromHeaders,
  decideMemoryLimit,
  rateLimitMessage,
} from './rateLimit'

const HOCKEY =
  "i want to make a list of all the hockey teams currently in the NHL their stats as well as their players and stats with sorting options. Then give me your predictions on this year's worlds team roster."

test('parse accepts a platform, format, and request', () => {
  const parsed = parsePromptBuilderInput({
    platform: 'Claude',
    format: 'TABLE',
    request: '  list the teams  ',
    regenerate: true,
  })
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return
  assert.equal(parsed.value.platform, 'claude')
  assert.equal(parsed.value.format, 'table')
  assert.equal(parsed.value.request, 'list the teams')
  assert.equal(parsed.value.regenerate, true)
})

test('parse rejects unknown platforms, formats, empty text, and overlong text', () => {
  assert.equal(parsePromptBuilderInput({ platform: 'chatgpt', request: 'hi' }).ok, true)
  const badPlatform = parsePromptBuilderInput({ platform: 'bing', request: 'hi' })
  assert.equal(badPlatform.ok, false)
  const badFormat = parsePromptBuilderInput({ platform: 'chatgpt', format: 'poem', request: 'hi' })
  assert.equal(badFormat.ok, false)
  const empty = parsePromptBuilderInput({ platform: 'chatgpt', request: '   ' })
  assert.equal(empty.ok, false)
  const huge = parsePromptBuilderInput({
    platform: 'chatgpt',
    request: 'a'.repeat(MAX_REQUEST_CHARS + 1),
  })
  assert.equal(huge.ok, false)
})

test('system prompt splits multi-part asks and tailors each platform', () => {
  const prompt = buildPromptBuilderSystemPrompt()
  assert.match(prompt, /numbered tasks/)
  assert.match(prompt, /NHL/)
  assert.match(prompt, /World Championship/)
  assert.match(prompt, /sensible defaults/)
  assert.match(prompt, /Never invent a calendar year/)
  assert.match(prompt, /current-data/)
  assert.match(prompt, /ONLY|only the finished prompt/i)
  assert.match(PLATFORM_STYLE_NOTES.claude, /<role>/)
  assert.match(PLATFORM_STYLE_NOTES.chatgpt, /canvas/)
  assert.match(PLATFORM_STYLE_NOTES.gemini, /Google Search/)
  assert.match(PLATFORM_STYLE_NOTES.perplexity, /citation/)
  assert.match(PLATFORM_STYLE_NOTES.grok, /X search/)
  assert.match(PLATFORM_STYLE_NOTES.copilot, /Excel/)
  assert.match(PLATFORM_STYLE_NOTES['meta-ai'], /plain language/)
  assert.match(PLATFORM_STYLE_NOTES.deepseek, /schema/)
  assert.match(PLATFORM_STYLE_NOTES.midjourney, /--ar/)
  assert.match(PLATFORM_STYLE_NOTES.midjourney, /--v/)
  assert.match(PLATFORM_STYLE_NOTES.dalle, /natural-language/)
  assert.match(PLATFORM_STYLE_NOTES.ideogram, /quotes/)
  assert.ok(prompt.includes(PLATFORM_STYLE_NOTES.claude))
})

test('user message carries the request, format, and regenerate flag', () => {
  const message = buildPromptBuilderUserMessage({
    platform: 'chatgpt',
    format: 'table',
    request: HOCKEY,
    regenerate: false,
  })
  assert.match(message, /ChatGPT/)
  assert.match(message, /table/)
  assert.match(message, /NHL/)
  assert.doesNotMatch(message, /regeneration/)

  const again = buildPromptBuilderUserMessage({
    platform: 'claude',
    format: 'auto',
    request: HOCKEY,
    regenerate: true,
  })
  assert.match(again, /regeneration/)
})

test('sanitize strips a fence and a short preamble', () => {
  const cleaned = sanitizeBuiltPrompt('```markdown\nHere\'s your polished prompt:\n# Role\nDo the work\n```')
  assert.match(cleaned, /# Role/)
  assert.doesNotMatch(cleaned, /```/)
  assert.doesNotMatch(cleaned, /Here's your polished prompt/i)
})

test('memory rate limit allows 10 per minute and blocks the 11th', () => {
  const store = new Map()
  const now = Date.UTC(2026, 11, 9, 12, 0, 10)
  for (let i = 0; i < PROMPT_BUILDER_LIMITS.perMinute; i += 1) {
    const result = decideMemoryLimit(store, 'ip-a', now)
    assert.equal(result.allowed, true)
  }
  const blocked = decideMemoryLimit(store, 'ip-a', now)
  assert.equal(blocked.allowed, false)
  assert.equal(blocked.scope, 'minute')
  assert.match(rateLimitMessage(blocked), /10 per minute/)
  const other = decideMemoryLimit(store, 'ip-b', now)
  assert.equal(other.allowed, true)
  const nextMinute = decideMemoryLimit(store, 'ip-a', now + 60_000)
  assert.equal(nextMinute.allowed, true)
})

test('memory rate limit enforces the daily cap', () => {
  const store = new Map()
  const start = Date.UTC(2026, 11, 9, 0, 0, 5)
  let last = decideMemoryLimit(store, 'ip-day', start)
  for (let i = 1; i < PROMPT_BUILDER_LIMITS.perDay; i += 1) {
    const minute = start + i * 60_000
    last = decideMemoryLimit(store, 'ip-day', minute)
    assert.equal(last.allowed, true)
  }
  const blocked = decideMemoryLimit(store, 'ip-day', start + PROMPT_BUILDER_LIMITS.perDay * 60_000)
  assert.equal(blocked.allowed, false)
  assert.equal(blocked.scope, 'day')
  const nextDay = decideMemoryLimit(store, 'ip-day', start + 24 * 60 * 60 * 1000)
  assert.equal(nextDay.allowed, true)
})

test('client ip uses the first forwarded address', () => {
  const headers = new Headers({ 'x-forwarded-for': '203.0.113.8, 10.0.0.1' })
  assert.equal(clientIpFromHeaders(headers), '203.0.113.8')
  assert.equal(clientIpFromHeaders(new Headers()), 'unknown')
})
