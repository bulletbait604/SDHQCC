'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, Copy, Loader2, RefreshCw, Sparkles } from 'lucide-react'
import {
  MAX_REQUEST_CHARS,
  OUTPUT_FORMATS,
  PROMPT_PLATFORMS,
  promptPlatformKind,
  promptPlatformLabel,
  type OutputFormatId,
  type PromptPlatformId,
} from '@/lib/promptBuilder/platforms'

interface PromptBuilderTabProps {
  darkMode: boolean
  subtitleClasses: string
  description: string
}

type Banner = { kind: 'error' | 'rate'; message: string }

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.left = '-9999px'
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    el.remove()
  }
}

export default function PromptBuilderTab({
  darkMode,
  subtitleClasses,
  description,
}: PromptBuilderTabProps) {
  const [platform, setPlatform] = useState<PromptPlatformId>('chatgpt')
  const [format, setFormat] = useState<OutputFormatId>('auto')
  const [request, setRequest] = useState('')
  const [prompt, setPrompt] = useState('')
  const [promptPlatform, setPromptPlatform] = useState<PromptPlatformId>('chatgpt')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [banner, setBanner] = useState<Banner | null>(null)
  const [available, setAvailable] = useState<boolean | null>(null)
  const [missing, setMissing] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetch('/api/prompt-builder', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        setAvailable(Boolean(data.available))
        setMissing(typeof data.missing === 'string' ? data.missing : null)
      })
      .catch(() => {
        if (!cancelled) setAvailable(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const fieldClass = `w-full min-h-11 rounded-md border px-3 py-2 ${
    darkMode
      ? 'bg-sdhq-dark-800 border-sdhq-dark-600 text-white placeholder-gray-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
  }`
  const labelClass = `mb-2 block text-base font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`
  const panelClass = `rounded-lg border-2 p-4 ${
    darkMode ? 'bg-sdhq-dark-700 border-sdhq-cyan-500/30' : 'bg-gray-50 border-sdhq-cyan-300 shadow-md'
  }`
  const outputPanelClass = `rounded-lg border-2 p-4 ${
    darkMode ? 'bg-sdhq-dark-700 border-sdhq-green-500/30' : 'bg-gray-50 border-sdhq-cyan-300 shadow-md'
  }`

  const generate = async (regenerate: boolean) => {
    const text = request.trim()
    if (!text) {
      setBanner({ kind: 'error', message: 'Describe what you want the prompt to do.' })
      return
    }
    if (text.length > MAX_REQUEST_CHARS) {
      setBanner({
        kind: 'error',
        message: `Keep the request under ${MAX_REQUEST_CHARS} characters.`,
      })
      return
    }

    setLoading(true)
    setBanner(null)
    setCopied(false)
    try {
      const res = await fetch('/api/prompt-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ platform, format, request: text, regenerate }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        prompt?: string
        error?: string
        code?: string
        platform?: PromptPlatformId
      }
      if (!res.ok) {
        const message = data.error || 'Could not write that prompt. Try again.'
        setBanner({ kind: data.code === 'rate_limit' ? 'rate' : 'error', message })
        return
      }
      if (!data.prompt) {
        setBanner({ kind: 'error', message: 'The model returned an empty prompt. Try again.' })
        return
      }
      setPrompt(data.prompt)
      setPromptPlatform(data.platform || platform)
    } catch {
      setBanner({ kind: 'error', message: 'Could not reach the prompt builder. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  const onCopy = async () => {
    if (!prompt) return
    try {
      await copyText(prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setBanner({ kind: 'error', message: 'Could not copy. Select the prompt and copy it manually.' })
    }
  }

  const chatPlatforms = PROMPT_PLATFORMS.filter((item) => item.kind === 'chat')
  const imagePlatforms = PROMPT_PLATFORMS.filter((item) => item.kind === 'image')
  const overLimit = request.trim().length > MAX_REQUEST_CHARS

  return (
    <div className="p-0">
      <div className="mb-4 flex flex-col items-center text-center">
        <p className={`mb-1 text-sm ${darkMode ? 'text-sdhq-green-400' : 'text-sdhq-green-600'}`}>
          Powered By: Gemini 2.5 Flash
        </p>
        <p className={`max-w-2xl text-sm ${darkMode ? 'text-sdhq-green-400' : 'text-sdhq-green-600'}`}>
          {description}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={panelClass}>
          <h4 className={`mb-4 font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Your request</h4>

          <div className="mb-4">
            <label htmlFor="prompt-builder-platform" className={labelClass}>
              Target AI
            </label>
            <select
              id="prompt-builder-platform"
              value={platform}
              onChange={(event) => setPlatform(event.target.value as PromptPlatformId)}
              className={fieldClass}
            >
              <optgroup label="Chat">
                {chatPlatforms.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Image">
                {imagePlatforms.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            </select>
            {promptPlatformKind(platform) === 'image' ? (
              <p className={`mt-2 text-xs ${subtitleClasses}`}>
                Image prompts cover subject, style, lighting, and composition. Midjourney also gets
                parameter syntax such as --ar and --v.
              </p>
            ) : null}
          </div>

          <div className="mb-4">
            <label htmlFor="prompt-builder-format" className={labelClass}>
              Output format
            </label>
            <select
              id="prompt-builder-format"
              value={format}
              onChange={(event) => setFormat(event.target.value as OutputFormatId)}
              className={fieldClass}
            >
              {OUTPUT_FORMATS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label htmlFor="prompt-builder-request" className={labelClass}>
              Plain-language request
            </label>
            <textarea
              id="prompt-builder-request"
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              rows={7}
              maxLength={MAX_REQUEST_CHARS + 200}
              placeholder="Example: a sortable list of current NHL teams, their stats, and their players, plus a prediction for this year's Worlds roster."
              className={`${fieldClass} min-h-36 resize-y`}
            />
            <p className={`mt-1 text-right text-xs ${overLimit ? 'text-red-400' : subtitleClasses}`}>
              {request.trim().length}/{MAX_REQUEST_CHARS}
            </p>
          </div>

          {banner ? (
            <p
              role="alert"
              className={`mb-4 rounded-xl border px-3 py-2 text-sm ${
                banner.kind === 'rate'
                  ? darkMode
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
                  : darkMode
                    ? 'border-red-500/30 bg-red-500/10 text-red-300'
                    : 'border-red-300 bg-red-50 text-red-700'
              }`}
            >
              {banner.message}
            </p>
          ) : null}

          <Button
            type="button"
            onClick={() => void generate(false)}
            disabled={loading || available === false || !request.trim() || overLimit}
            className="w-full bg-gradient-to-r from-sdhq-cyan-500 to-sdhq-green-500 text-black"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Writing prompt...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate prompt
              </>
            )}
          </Button>
          <p className={`mt-2 text-xs ${subtitleClasses}`}>
            {available === false
              ? `Generate is off until ${missing || 'GEMINI_API'} is available. No new key was added.`
              : '10 prompts per minute and 60 per day from this network. The result is a prompt, not the answer.'}
          </p>
        </div>

        <div className={outputPanelClass}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h4 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {prompt ? `Prompt for ${promptPlatformLabel(promptPlatform)}` : 'Finished prompt'}
            </h4>
            {prompt ? (
              <Button type="button" variant="outline" size="sm" onClick={() => void onCopy()}>
                {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            ) : null}
          </div>
          <p className="sr-only" aria-live="polite">
            {copied ? 'Prompt copied' : ''}
          </p>

          {prompt ? (
            <pre
              className={`max-h-[70vh] overflow-auto whitespace-pre-wrap break-words rounded-lg p-3 text-sm leading-relaxed ${
                darkMode ? 'bg-sdhq-dark-800 text-gray-100' : 'bg-white text-gray-800'
              }`}
            >
              {prompt}
            </pre>
          ) : (
            <div className="py-8 text-center">
              {loading ? (
                <Loader2 className="mx-auto mb-3 h-12 w-12 animate-spin text-sdhq-cyan-400" />
              ) : (
                <Sparkles className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              )}
              <p className={subtitleClasses}>
                {loading
                  ? 'Writing a prompt for the AI you picked.'
                  : 'No prompt yet. Describe the job and click Generate prompt.'}
              </p>
            </div>
          )}

          {prompt ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => void generate(true)}
              disabled={loading}
              className="mt-3 w-full"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
