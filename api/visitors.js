import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import { randomUUID } from 'node:crypto'
import { hasFlag } from 'country-flag-icons'

const file = 'visitors.json'
const origin = 'https://satyam-kumar-3d-portfolio.vercel.app'

// Keep transient presence separate from the permanent visitor totals.
async function heartbeat(id) {
  const path = 'online.json'
  for (let attempt = 0; attempt < 5; attempt++) {
    const blob = await get(path, { access: 'private', useCache: false })
    const saved = blob ? await new Response(blob.stream).json() : {}
    const now = Date.now()
    const active = Object.fromEntries(Object.entries(saved).filter(([, time]) => now - time < 90000))
    // Multiple tabs and popup refreshes can reuse a recent check-in.
    if (now - active[id] < 40000) return Object.keys(active).length
    active[id] = now
    try {
      await put(path, JSON.stringify(active), {
        access: 'private', addRandomSuffix: false, ttlDays: 1,
        ...(blob ? { ifMatch: blob.blob.etag } : { allowOverwrite: false }),
      })
      return Object.keys(active).length
    } catch (error) {
      if (blob && !(error instanceof BlobPreconditionFailedError)) throw error
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 150))
    }
  }
  throw new Error('Presence busy')
}

function week(now) {
  const local = now + 330 * 60000
  return Array.from({ length: 7 }, (_, i) =>
    new Date(local - (6 - i) * 86400000).toISOString().slice(0, 10))
}

async function total(days, newVisitor, newDay, country) {
  const today = days[6]
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await get(file, { access: 'private', useCache: false })
    const saved = current ? await new Response(current.stream).json() : 0
    // The original file contained only an all-time number.
    const { count, start, daily } = typeof saved === 'number'
      ? { count: saved, start: today, daily: {} } : saved
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid total')
    const recent = {}
    for (const day of days) {
      const value = daily[day] ?? 0
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid day')
      if (day >= start) recent[day] = value
    }
    if (newDay) recent[today]++
    // Old totals have no geographic breakdown. Assign each browser only once.
    const countries = { ...saved.countries }
    const known = Object.values(countries).reduce((sum, value) => sum + value, 0)
    const assign = country && (newVisitor || known < count)
    if (assign) countries[country] = (countries[country] ?? 0) + 1
    const next = { count: count + Number(newVisitor), start, daily: recent, countries }
    const result = {
      count: next.count,
      countries,
      days: days.map(date => ({ date, visitors: recent[date] ?? null })),
    }
    if (!newVisitor && !newDay && !assign) return result
    if (saved.start > today || Object.keys(daily).some(date => date > today)) {
      throw new Error('Day changed during request')
    }
    try {
      // Create only on the first visit, then compare ETags to avoid losing concurrent writes.
      await put(file, JSON.stringify(next), {
        access: 'private',
        addRandomSuffix: false,
        ...(current ? { ifMatch: current.blob.etag } : { allowOverwrite: false }),
      })
      return result
    } catch (error) {
      if (current && !(error instanceof BlobPreconditionFailedError)) throw error
      await new Promise(resolve => setTimeout(resolve, 40 + Math.random() * 100))
    }
  }
  throw new Error('Counter busy')
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).end()
  const record = req.method === 'POST'
  if (record && (req.headers.origin !== origin || req.headers['x-portfolio-visit'] !== '1'
      || req.headers.host !== new URL(origin).host)) return res.status(403).end()
  const seen = /(?:^|;\s*)__Host-portfolioSeen=([12])(?:;|$)/.exec(req.headers.cookie || '')?.[1]
  try {
    if (record && req.headers['x-portfolio-presence'] === '1') {
      const session = /(?:^|;\s*)__Host-presence=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.cookie || '')
      const id = session?.[1] ?? randomUUID()
      const online = await heartbeat(id)
      res.setHeader('Set-Cookie', '__Host-presence=' + id + '; Max-Age=300; Path=/; HttpOnly; Secure; SameSite=Lax')
      return res.status(200).json({ online })
    }
    const days = week(Date.now())
    const today = days[6]
    const countedToday = (req.headers.cookie || '').split(/;\s*/).includes('__Host-portfolioDay=' + today)
    const code = req.headers['x-vercel-ip-country']
    const country = record && seen !== '2' && typeof code === 'string' &&
      /^[A-Z]{2}$/.test(code) && hasFlag(code) ? code : null
    const stats = await total(days, record && !seen, record && !countedToday, country)
    const cookies = []
    const flags = '; Path=/; HttpOnly; Secure; SameSite=Lax'
    if (record && (!seen || country)) {
      cookies.push('__Host-portfolioSeen=' + (country ? '2' : '1') + '; Max-Age=34560000' + flags)
    }
    if (record && !countedToday) cookies.push('__Host-portfolioDay=' + today + '; Max-Age=86400' + flags)
    if (cookies.length) res.setHeader('Set-Cookie', cookies)
    if (!record) res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30')
    return res.status(200).json(stats)
  } catch (error) {
    console.error('Counter unavailable', error.name)
    return res.status(503).end()
  }
}
