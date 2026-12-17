import { get, put, BlobPreconditionFailedError } from '@vercel/blob'

const file = 'visitors.json'
const origin = 'https://satyam-kumar-3d-portfolio.vercel.app'

function week(now) {
  const local = now + 330 * 60000
  return Array.from({ length: 7 }, (_, i) =>
    new Date(local - (6 - i) * 86400000).toISOString().slice(0, 10))
}

async function total(days, newVisitor, newDay) {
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
    const next = { count: count + Number(newVisitor), start, daily: recent }
    const result = {
      count: next.count,
      days: days.map(date => ({ date, visitors: recent[date] ?? null })),
    }
    if (!newVisitor && !newDay) return result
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
  const seen = /(?:^|;\s*)__Host-portfolioSeen=1(?:;|$)/.test(req.headers.cookie || '')
  try {
    const days = week(Date.now())
    const today = days[6]
    const countedToday = (req.headers.cookie || '').split(/;\s*/).includes('__Host-portfolioDay=' + today)
    const stats = await total(days, record && !seen, record && !countedToday)
    const cookies = []
    const flags = '; Path=/; HttpOnly; Secure; SameSite=Lax'
    if (record && !seen) cookies.push('__Host-portfolioSeen=1; Max-Age=34560000' + flags)
    if (record && !countedToday) cookies.push('__Host-portfolioDay=' + today + '; Max-Age=86400' + flags)
    if (cookies.length) res.setHeader('Set-Cookie', cookies)
    if (!record) res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30')
    return res.status(200).json(stats)
  } catch (error) {
    console.error('Counter unavailable', error.name)
    return res.status(503).end()
  }
}
