/**
 * After-login `next` / `return` paths.
 * Only a same-origin relative path is allowed: one leading "/", never "//" or "/\\".
 * The candidate is also parsed with `new URL(value, origin)` and kept only when the origin matches.
 */

const FALLBACK_ORIGIN = 'http://localhost'

function resolveOrigin(origin: string | undefined): string {
  const candidate = (origin || '').trim()
  if (!candidate) return FALLBACK_ORIGIN
  try {
    return new URL(candidate).origin
  } catch {
    return FALLBACK_ORIGIN
  }
}

function passesShape(value: string): boolean {
  if (!value.startsWith('/')) return false
  if (value.startsWith('//') || value.startsWith('/\\')) return false
  if (value.includes('\\')) return false
  if (value.includes('\0') || /[\u0000-\u001F\u007F]/.test(value)) return false
  return true
}

function decodedShapesAreSafe(value: string): boolean {
  let decoded = value
  for (let i = 0; i < 2; i++) {
    let next: string
    try {
      next = decodeURIComponent(decoded)
    } catch {
      return false
    }
    if (next === decoded) return true
    decoded = next
    if (!passesShape(decoded)) return false
  }
  return passesShape(decoded)
}

export function safeReturnPath(value: string | null | undefined, origin?: string): string {
  const baseOrigin = resolveOrigin(origin)
  if (typeof value !== 'string') return '/'
  const candidate = value.trim()
  if (!candidate || candidate.length > 2048) return '/'
  if (!passesShape(candidate) || !decodedShapesAreSafe(candidate)) return '/'

  let base: URL
  let parsed: URL
  try {
    base = new URL(baseOrigin)
    parsed = new URL(candidate, base)
  } catch {
    return '/'
  }
  if (parsed.origin !== base.origin) return '/'

  let decoded = candidate
  try {
    decoded = decodeURIComponent(candidate)
    if (decoded !== candidate) decoded = decodeURIComponent(decoded)
  } catch {
    return '/'
  }
  try {
    const decodedUrl = new URL(decoded, base)
    if (decodedUrl.origin !== base.origin) return '/'
  } catch {
    return '/'
  }

  const path = `${parsed.pathname}${parsed.search}${parsed.hash}`
  if (!passesShape(path)) return '/'
  return path
}
