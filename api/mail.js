import { compose } from '../src/mail.js'

const limits = new Map()
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  const ready = !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM)
  if(req.method==='GET') return res.json({ready})
  if(req.method!=='POST') return res.status(405).end()
  if(!ready) return res.status(503).end()
  if(!req.headers['content-type']?.startsWith('application/json') ||
    (req.headers.origin && req.headers.origin !== 'https://'+req.headers.host))
    return res.status(403).end()
  let mail
  try { mail=compose(req.body) } catch {return res.status(400).end()}
  const ip=req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'local'
  const now=Date.now()
  for(const [key,v] of limits) if(v.until<now) limits.delete(key)
  if(!limits.has(ip)) limits.set(ip,{until:now+600000,count:0})
  if(++limits.get(ip).count>5) return res.status(429).end()
  try {
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({from:process.env.MAIL_FROM,to:[mail.to],reply_to:req.body.email,
        subject:mail.subject,text:mail.text,attachments:mail.calendar ?
          [{filename:'appointment.ics',content:Buffer.from(mail.calendar).toString('base64')}] : undefined})
    })
    if(response.ok && (await response.json()).id) return res.json({accepted:true})
  } catch {}
  return res.status(502).end()
}
