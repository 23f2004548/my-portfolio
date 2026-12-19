import {useEffect,useState} from 'react'
import {CalendarDays, Send, SquarePen, Trash2, CheckCircle2, Copy, ExternalLink} from 'lucide-react'
import {profile} from '../../portfolioData'
import {compose} from '../../mail'
import './mail.css'

const empty={name:'',email:'',subject:'',message:'',meeting:false,time:'',duration:30}
const key='portfolio-mail-draft'
function restore(){
  try{return {...empty,...JSON.parse(sessionStorage.getItem(key))}}catch{return empty}
}
export default function MailApp({booking}){
  const [requestTime,request]=useState(false)
  const [draft,set]=useState(restore)
  const [ready,enable]=useState(null)
  const [saved,markSaved]=useState(false)
  const [preview,review]=useState(null)
  const [busy,sending]=useState(false)
  const [status,notify]=useState('')
  const [sent,accepted]=useState(false)
  const [discard,confirmDiscard]=useState(false)
  useEffect(()=>{
    let live=true
    async function check(){
      try {
        const r=await fetch('/api/mail',{cache:'no-store',signal:AbortSignal.timeout(5000)})
        const info=await r.json()
        if(live)enable(r.ok && info.ready===true)
      } catch {if(live)enable(false)}
    }
    check()
    window.addEventListener('online',check)
    return ()=>{live=false;window.removeEventListener('online',check)}
  },[])
  function edit(next){
    const data={...draft,...next}
    set(data);notify('');confirmDiscard(false);review(null)
    try{sessionStorage.setItem(key,JSON.stringify(data));markSaved(true)}catch{markSaved(false)}
  }
  function clear(){
    set(empty);notify('');confirmDiscard(false);review(null);markSaved(false);request(false)
    try{sessionStorage.removeItem(key)}catch{}
  }
  useEffect(()=>{if(booking){request(false);accepted(false);edit({meeting:true})}},[booking])
  const date=new Date(draft.time)
  const slots=Array.from({length:28},(_,i)=>new Date(Date.now()+i*86400000+19800000).toISOString().slice(0,10))
    .filter(day=>![0,6].includes(new Date(day).getUTCDay()))
    .flatMap(day=>['17:00','17:30','18:00','18:30'].map(t=>day+'T'+t+':00+05:30'))
    .filter(t=>Date.parse(t)>Date.now())
  const fields={...draft,start:draft.meeting && Number.isFinite(+date)?date.toISOString():null}
  function prepare(){
    if(draft.meeting && !slots.includes(draft.time))throw Error('Choose a date and time.')
    return compose(fields)
  }
  async function send(e){
    e.preventDefault()
    if(busy||ready===null||(draft.meeting&&!requestTime))return
    let mail
    try{mail=prepare()}catch(error){notify(error.message);return}
    if(!preview){review(mail);notify('');return}
    if(!ready)return
    sending(true)
    try{
      const response=await fetch('/api/mail',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields),signal:AbortSignal.timeout(15000)})
      if(response.status===429){notify('Too many requests. Please try again in 10 minutes.');return}
      if(!response.ok || !(await response.json()).accepted) throw Error()
      accepted(draft.meeting?'Appointment request sent. Awaiting confirmation.':'Message sent to Satyam.')
      clear()
    }catch{
      enable(false);notify('Delivery could not be confirmed. Your draft is still here. Sending again may create a duplicate.')
    }finally{sending(false)}
  }
  function download(){
    try{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([prepare().calendar],{type:'text/calendar'}))
      a.download='appointment.ics';a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }catch(error){notify(error.message)}
  }
  const field=(name)=>({name,value:draft[name],required:true,onChange:e=>edit({[name]:e.target.value})})
  if(sent)return <div className="mail-compose mail-done" role="status"><CheckCircle2/>{sent}
    <button onClick={()=>accepted(false)}>New message</button></div>
  const params=preview&&'subject='+encodeURIComponent(preview.subject)+'&body='+encodeURIComponent(preview.text)
  return <form className="mail-compose" onSubmit={send} onKeyDown={event=>{
    if((event.metaKey||event.ctrlKey)&&event.key==='Enter'&&!event.repeat){
      event.preventDefault()
      if(!preview)event.currentTarget.requestSubmit()
    }
    if(event.key==='Escape'&&preview){event.preventDefault();event.stopPropagation();review(null)}
  }}>
    <fieldset disabled={busy}>
      <header>
        <button type="button" aria-pressed={!draft.meeting} onClick={()=>edit({meeting:false})}><SquarePen/> Message</button>
        <button type="button" aria-pressed={draft.meeting} onClick={()=>{request(false);edit({meeting:true})}}><CalendarDays/> Appointment</button>
        <button type="button" aria-label="Discard draft" title="Discard draft" onClick={()=>confirmDiscard(!discard)}><Trash2/></button>
      </header>
      {discard&&<div className="mail-confirm">Discard this draft? <button type="button" onClick={clear}>Discard</button><button type="button" onClick={()=>confirmDiscard(false)}>Cancel</button></div>}
      {preview?<div className="mail-review">
        <div className="mail-envelope"><small>REVIEW MESSAGE</small>
          <h2>{preview.subject}</h2>
          <div>To · Satyam Kumar &lt;{preview.to}&gt;</div>
          <div>Reply to · {draft.email}</div>
        </div>
        <div className="mail-body">{preview.text}</div>
        {status&&<p role="status">{status}</p>}
        <footer>
          <button type="button" onClick={()=>{review(null);notify('')}}>Edit draft</button>
          {draft.meeting&&<button type="button" onClick={download}>Save .ics</button>}
          {ready?<button type="submit"><Send/>{busy?'Sending…':draft.meeting?'Send request':'Send message'}</button>:<>
            <small>Finish sending in Gmail or your email app.{draft.meeting?' Attach the saved calendar invite.':''}</small>
            <button type="button" onClick={async()=>{
              try{await navigator.clipboard.writeText('To: '+preview.to+'\nSubject: '+preview.subject+'\n\n'+preview.text);notify('Message copied.')}
              catch{notify('Select the message above to copy it.')}
            }}><Copy/> Copy</button>
            <a href={'https://mail.google.com/mail/?view=cm&fs=1&to='+preview.to+'&'+params.replace('subject=','su=')} target="_blank" rel="noreferrer">Gmail <ExternalLink/></a>
            <a href={'mailto:'+preview.to+'?'+params}><Send/> Email app</a>
          </>}
        </footer>
      </div>:draft.meeting&&!requestTime?<div className="live-calendar">
        <div><strong>30 min · Google Meet</strong>
          <small>Monday–Friday · 5–7 pm IST</small>
          <a href={profile.booking} target="_blank" rel="noreferrer">Open Google Calendar ↗</a>
          <button type="button" onClick={()=>request(true)}>Request by email</button>
        </div>
        <iframe title="Book a meeting with Satyam Kumar" src={profile.calendar}/>
      </div>:<>
      <div className="mail-row">To <span>Satyam Kumar · {profile.email}</span></div>
      <label className="mail-row">From<input {...field('name')} placeholder="Your name" maxLength={80} autoComplete="name"/></label>
      <label className="mail-row">Reply to<input {...field('email')} type="email" placeholder="you@company.com" maxLength={254} autoComplete="email"/></label>
      <label className="mail-row">Subject<input {...field('subject')} placeholder={draft.meeting?'Interview invitation':'Subject'} maxLength={140}/></label>
      {draft.meeting&&<section>
        <small>Monday–Friday · 5–7 pm IST · 30 minutes per call</small>
        <button type="button" onClick={()=>request(false)}>View live availability</button>
        <small>Request a time by email</small>
        <label>Proposed time · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          <select required aria-label="Proposed time" value={slots.includes(draft.time)?draft.time:''} onChange={e=>edit({time:e.target.value,duration:30})}>
          <option value="">Choose a weekday</option>
          {slots.map(t=><option key={t} value={t}>{new Date(t).toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</option>)}
          </select></label>
        <small>{Number.isFinite(+date)&&date.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})+' IST · '}Subject to Satyam’s confirmation.</small>
      </section>}
      <textarea {...field('message')} aria-label="Message body" placeholder={draft.meeting?'Share the role, agenda or meeting link…':'Write your message…'} maxLength={4000}/>
      {status&&<p role="status">{status}</p>}
      <footer>
        <small>{saved&&draft.message?'Draft saved in this tab · ':''}{draft.message.length}/4000 · {ready===null?'Checking delivery…':ready?'Send directly to Satyam':'Gmail or email app'}
        {draft.meeting && (ready?' Calendar invite included.':' Download and attach the invite.')}</small>
        {draft.meeting&&<button type="button" onClick={download}>Save .ics</button>}
        <button type="submit" disabled={ready===null} title="Ctrl or ⌘ + Enter">Review message</button>
      </footer>
      </>}
    </fieldset>
  </form>
}
