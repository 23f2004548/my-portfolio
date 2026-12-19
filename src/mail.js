import { profile } from './portfolioData.js'

export function compose(d) {
  const { name, email, subject, message, start, duration } = d
  if (![name,email,subject,message].every(v=>typeof v==='string' && v.trim()) ||
      name.length>80 || email.length>254 || subject.length>140 || message.length>4000 ||
      /[\r\n]/.test(name+subject+email) || !/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(email))
    throw Error('Check your name, email, subject and message.')
  let text = message.trim() + '\n\n' + name.trim() + '\n' + email
  let calendar
  if (start) {
    const date = new Date(start)
    if (!(date.getTime()>Date.now()) || ![15,30,45,60].includes(duration))
      throw Error('Choose a future date and time.')
    const ist=new Date(+date+19800000)
    if(duration!==30 || [0,6].includes(ist.getUTCDay()) || ![17,18].includes(ist.getUTCHours()) || ![0,30].includes(ist.getUTCMinutes()) || ist.getUTCSeconds() || ist.getUTCMilliseconds())
      throw Error('Choose a weekday slot between 5 and 7 pm IST.')
    const stamp = t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
    const india = date.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'full',timeStyle:'short'})
    text += '\n\nProposed appointment · '+india+' IST ('+duration+' minutes)\n'+date.toUTCString()+'\nPlease reply to confirm or suggest another time.'
    calendar = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Satyam Kumar//Portfolio//EN','METHOD:PUBLISH',
      'BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@portfolio.invalid','DTSTAMP:'+stamp(Date.now()),
      'DTSTART:'+stamp(date),'DTEND:'+stamp(+date+duration*60000),'STATUS:TENTATIVE',
      'SUMMARY:Proposed meeting with Satyam Kumar','END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }
  return {to:profile.email, subject:(start?'Appointment request · ':'')+subject.trim(),text,calendar}
}
