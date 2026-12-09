import { createHash } from 'node:crypto'
import { MongoClient, type Collection } from 'mongodb'

export const PROMPT_BUILDER_LIMITS = {
  perMinute: 10,
  perDay: 60,
} as const

export interface RateLimitDecision {
  allowed: boolean
  scope: 'minute' | 'day' | null
  retryAfterSeconds: number
  minuteRemaining: number
  dayRemaining: number
  store: 'memory' | 'mongo'
}

interface MemoryBucket {
  minuteStart: number
  minuteCount: number
  dayKey: string
  dayCount: number
}

type CounterDoc = {
  _id: string
  count: number
  expireAt: Date
}

const memoryStore = new Map<string, MemoryBucket>()
let mongoClientPromise: Promise<MongoClient> | null = null
let mongoDownUntil = 0
let mongoIndexReady = false

export function rateLimitSubject(ip: string): string {
  return createHash('sha256').update(`sdhq-prompt-builder:${ip}`).digest('hex').slice(0, 24)
}

export function utcDayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10)
}

function retryAfterMinute(now: number): number {
  const elapsed = now % 60_000
  return Math.max(1, Math.ceil((60_000 - elapsed) / 1000))
}

function retryAfterDay(now: number): number {
  const date = new Date(now)
  const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1)
  return Math.max(1, Math.ceil((next - now) / 1000))
}

function decision(input: {
  allowed: boolean
  scope: 'minute' | 'day' | null
  retryAfterSeconds: number
  minuteCount: number
  dayCount: number
  store: 'memory' | 'mongo'
}): RateLimitDecision {
  return {
    allowed: input.allowed,
    scope: input.scope,
    retryAfterSeconds: input.allowed ? 0 : input.retryAfterSeconds,
    minuteRemaining: Math.max(0, PROMPT_BUILDER_LIMITS.perMinute - input.minuteCount),
    dayRemaining: Math.max(0, PROMPT_BUILDER_LIMITS.perDay - input.dayCount),
    store: input.store,
  }
}

export function decideMemoryLimit(
  store: Map<string, MemoryBucket>,
  subject: string,
  now = Date.now()
): RateLimitDecision {
  const minuteStart = Math.floor(now / 60_000) * 60_000
  const dayKey = utcDayKey(now)
  const bucket = store.get(subject) ?? { minuteStart, minuteCount: 0, dayKey, dayCount: 0 }

  if (bucket.minuteStart !== minuteStart) {
    bucket.minuteStart = minuteStart
    bucket.minuteCount = 0
  }
  if (bucket.dayKey !== dayKey) {
    bucket.dayKey = dayKey
    bucket.dayCount = 0
  }

  if (store.size > 5000) {
    const stale: string[] = []
    store.forEach((entry, key) => {
      if (entry.dayKey !== dayKey) stale.push(key)
    })
    stale.forEach((key) => store.delete(key))
  }

  if (bucket.dayCount >= PROMPT_BUILDER_LIMITS.perDay) {
    store.set(subject, bucket)
    return decision({
      allowed: false,
      scope: 'day',
      retryAfterSeconds: retryAfterDay(now),
      minuteCount: bucket.minuteCount,
      dayCount: bucket.dayCount,
      store: 'memory',
    })
  }

  if (bucket.minuteCount >= PROMPT_BUILDER_LIMITS.perMinute) {
    store.set(subject, bucket)
    return decision({
      allowed: false,
      scope: 'minute',
      retryAfterSeconds: retryAfterMinute(now),
      minuteCount: bucket.minuteCount,
      dayCount: bucket.dayCount,
      store: 'memory',
    })
  }

  bucket.minuteCount += 1
  bucket.dayCount += 1
  store.set(subject, bucket)
  return decision({
    allowed: true,
    scope: null,
    retryAfterSeconds: 0,
    minuteCount: bucket.minuteCount,
    dayCount: bucket.dayCount,
    store: 'memory',
  })
}

function mongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  if (!mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    })
    mongoClientPromise = client.connect().catch((error: unknown) => {
      mongoClientPromise = null
      throw error
    })
  }
  return mongoClientPromise
}

async function counterCollection(): Promise<Collection<CounterDoc>> {
  const client = await mongoClient()
  const collection = client.db('sdhq').collection<CounterDoc>('promptBuilderRate')
  if (!mongoIndexReady) {
    await collection.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 })
    mongoIndexReady = true
  }
  return collection
}

async function bumpCounter(
  collection: Collection<CounterDoc>,
  id: string,
  ttlMs: number
): Promise<number> {
  const updated = await collection.findOneAndUpdate(
    { _id: id },
    {
      $inc: { count: 1 },
      $setOnInsert: { expireAt: new Date(Date.now() + ttlMs) },
    },
    { upsert: true, returnDocument: 'after' }
  )
  const count = updated.value?.count
  if (typeof count !== 'number') throw new Error('Rate limit counter did not return a count')
  return count
}

async function decideMongoLimit(subject: string, now: number): Promise<RateLimitDecision> {
  const collection = await counterCollection()
  const minuteId = `${subject}:m:${Math.floor(now / 60_000)}`
  const dayId = `${subject}:d:${utcDayKey(now)}`
  const [minuteCount, dayCount] = await Promise.all([
    bumpCounter(collection, minuteId, 2 * 60_000),
    bumpCounter(collection, dayId, 2 * 24 * 60 * 60 * 1000),
  ])

  if (dayCount > PROMPT_BUILDER_LIMITS.perDay) {
    return decision({
      allowed: false,
      scope: 'day',
      retryAfterSeconds: retryAfterDay(now),
      minuteCount,
      dayCount,
      store: 'mongo',
    })
  }
  if (minuteCount > PROMPT_BUILDER_LIMITS.perMinute) {
    return decision({
      allowed: false,
      scope: 'minute',
      retryAfterSeconds: retryAfterMinute(now),
      minuteCount,
      dayCount,
      store: 'mongo',
    })
  }
  return decision({
    allowed: true,
    scope: null,
    retryAfterSeconds: 0,
    minuteCount,
    dayCount,
    store: 'mongo',
  })
}

export async function consumePromptBuilderRateLimit(ip: string, now = Date.now()): Promise<RateLimitDecision> {
  const subject = rateLimitSubject(ip)
  if (process.env.MONGODB_URI && Date.now() >= mongoDownUntil) {
    try {
      return await decideMongoLimit(subject, now)
    } catch (error) {
      mongoDownUntil = Date.now() + 60_000
      console.warn(
        '[prompt-builder] rate limit store unavailable, using memory:',
        error instanceof Error ? error.message : 'unknown'
      )
    }
  }
  return decideMemoryLimit(memoryStore, subject, now)
}

export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first.slice(0, 80)
  }
  const real = headers.get('x-real-ip')?.trim()
  if (real) return real.slice(0, 80)
  return 'unknown'
}

export function rateLimitMessage(result: RateLimitDecision): string {
  if (result.scope === 'day') {
    return `Daily prompt limit reached for this network (${PROMPT_BUILDER_LIMITS.perDay} per day). Try again tomorrow.`
  }
  const seconds = Math.max(1, result.retryAfterSeconds)
  return `Too many prompts from this network. You can generate ${PROMPT_BUILDER_LIMITS.perMinute} per minute. Try again in ${seconds} seconds.`
}
