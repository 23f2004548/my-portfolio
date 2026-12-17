import { get, put, BlobPreconditionFailedError } from '@vercel/blob'

const file = 'visitors.json'
const origin = 'https://satyam-kumar-3d-portfolio.vercel.app'

async function total(increment) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await get(file, { access: 'private', useCache: false })
    const count = current ? await new Response(current.stream).json() : 0
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid total')
    if (!increment) return count
    try {
      // Create only on the first visit, then compare ETags to avoid losing concurrent writes.
      await put(file, String(count + 1), {
        access: 'private',
        addRandomSuffix: false,
        ...(current ? { ifMatch: current.blob.etag } : { allowOverwrite: false }),
      })
      return count + 1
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
    const count = await total(record && !seen)
    if (record && !seen) {
      res.setHeader('Set-Cookie', '__Host-portfolioSeen=1; Path=/; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax')
    }
    if (!record) res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30')
    return res.status(200).json({ count })
  } catch (error) {
    console.error('Counter unavailable', error.name)
    return res.status(503).end()
  }
}
