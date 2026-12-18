import {useState} from 'react'
import {Mail,Download,CalendarDays} from 'lucide-react'
import {profile} from '../../portfolioData'

const pad=n=>String(n).padStart(2,'0')
const local=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+'T'+pad(d.getHours())+':'+pad(d.getMinutes())
const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
function format(d,timeZone){
  return new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'short',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(d)
}
function prepare(form){
  const start=new Date(form.when),end=new Date(+start+Number(form.duration)*60000)
  const subject='Interview request — '+form.role.trim()
  const body=['Hi Satyam,','',form.name.trim()+' would like to arrange a '+form.duration+'-minute conversation about '+form.role.trim()+'.','',format(start,'Asia/Kolkata')+' (India)',format(start,zone)+' ('+zone+')','',form.notes.trim(),'Please confirm this time or suggest an alternative.','','Thank you,',form.name.trim(),form.email].join('\r\n')
  const uid=crypto.randomUUID?.()||String(Date.now())
  const invite=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Satyam Kumar//Interview//EN','METHOD:REQUEST',
    'BEGIN:VEVENT','UID:'+uid+'@portfolio.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),
    'SUMMARY:Interview with Satyam Kumar','STATUS:TENTATIVE','SEQUENCE:0',
    'ORGANIZER:mailto:'+form.email,'ATTENDEE;RSVP=TRUE:mailto:'+profile.email,
    'DESCRIPTION:Proposed time pending confirmation from Satyam Kumar.',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  return {body,href:'mailto:'+profile.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body),ics:'data:text/calendar;charset=utf-8,'+encodeURIComponent(invite)}
}
export default function Meeting(){
  const [draft,show]=useState(),[error,fail]=useState('')
  const [form,set]=useState({name:'',role:'',email:'',when:'',duration:'30',notes:''})
  function field(key){
    return {value:form[key],onChange:e=>{set({...form,[key]:e.target.value});show(null);fail('')}}
  }
  const time=new Date(form.when)
  function submit(e){
    e.preventDefault()
    if(!(time>new Date())||local(time)!==form.when)return fail('Choose a valid future time in your time zone.')
    if(!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/i.test(form.email))return fail('Check the organizer email address.')
    show(prepare(form))
    e.currentTarget.closest('.rc-content').scrollTop=0
  }
  return <div className="rc-pane rc-meeting">
    <small>INTERVIEW REQUEST</small>
    <h2>{draft?'Review and send':'Propose a time'}</h2>
    {draft?<div>
      <p>Download the calendar invite, then attach it to your email draft. Satyam will confirm by reply. Nothing has been sent yet.</p>
      <div className="rc-actions"><a download="Interview-Satyam-Kumar.ics" href={draft.ics}><Download/>Calendar invite</a><a className="primary" href={draft.href}><Mail/>Open email draft</a>
      <button onClick={()=>show(null)}>Edit request</button></div>
      <p>To {profile.email}</p><pre>{draft.body}</pre>
    </div>:<>
      <p>Choose a time in {zone}. You’ll get an email draft and a calendar invite. Availability is confirmed by reply.</p>
      <form onSubmit={submit}>
        <label>Your name<input required maxLength={60} pattern=".*\S.*" autoComplete="name" {...field('name')}/></label>
        <label>Work email<input required type="email" maxLength={100} autoComplete="email" {...field('email')}/></label>
        <label className="wide">Role and company<input required maxLength={96} pattern=".*\S.*" placeholder="Data analyst at…" {...field('role')}/></label>
        <label>Local date and time<input type="datetime-local" required min={local(new Date())} {...field('when')}/></label>
        <label>Duration<select {...field('duration')}>{[15,30,45,60].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label>
        {Number.isFinite(+time)&&<p className="wide" aria-live="polite">Satyam’s time in India · {format(time,'Asia/Kolkata')}</p>}
        <label className="wide">Agenda or meeting link (optional)<textarea maxLength={300} rows={2} {...field('notes')}/></label>
        {error&&<p className="wide" role="alert">{error}</p>}
        <button className="primary wide"><CalendarDays/>Prepare request</button>
      </form>
    </>}
  </div>
}
