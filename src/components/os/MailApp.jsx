import {useEffect,useState} from 'react'
import {CalendarDays, Send, SquarePen, Trash2, CheckCircle2} from 'lucide-react'
import {profile} from '../../portfolioData'
import {compose} from '../../mail'
import './mail.css'

const empty={name:'',email:'',subject:'',message:'',meeting:false,time:'',duration:30}
const key='portfolio-mail-draft'
function restore(){
  try{return {...empty,...JSON.parse(sessionStorage.getItem(key))}}catch{return empty}
}
export default function MailApp(){
  const [draft,set]=useState(restore)
  const [ready,enable]=useState(false)
  const [busy,sending]=useState(false)
  const [status,notify]=useState('')
  const [sent,accepted]=useState(false)
  const [discard,confirmDiscard]=useState(false)
  useEffect(()=>{
    fetch('/api/mail',{cache:'no-store'}).then(r=>r.json()).then(v=>enable(v.ready===true)).catch(()=>{})
  },[])
  function edit(next){
    const data={...draft,...next}
    set(data);notify('');confirmDiscard(false)
    try{sessionStorage.setItem(key,JSON.stringify(data))}catch{}
  }
  function clear(){
    set(empty);notify('');confirmDiscard(false)
    try{sessionStorage.removeItem(key)}catch{}
  }
  const date=new Date(draft.time)
  const fields={...draft,start:draft.meeting && Number.isFinite(+date)?date.toISOString():null}
  function prepare(){
    if(draft.meeting && !fields.start)throw Error('Choose a date and time.')
    return compose(fields)
  }
  async function send(e){
    e.preventDefault()
    if(busy)return
    let mail
    try{mail=prepare()}catch(error){notify(error.message);return}
    if(!ready){
      location.href='mailto:'+mail.to+'?subject='+encodeURIComponent(mail.subject)+'&body='+encodeURIComponent(mail.text)
      notify('Finish sending in your email app. Your draft is still here.')
      return
    }
    sending(true)
    try{
      const response=await fetch('/api/mail',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)})
      if(response.status===429){notify('Too many requests. Please try again in 10 minutes.');return}
      if(!response.ok || !(await response.json()).accepted) throw Error()
      accepted(draft.meeting?'Appointment request sent. Awaiting confirmation.':'Message sent to Satyam.')
      clear()
    }catch{
      enable(false);notify('Delivery could not be confirmed. Your draft is saved. You can use your email app.')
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
  return <form className="mail-compose" onSubmit={send}>
    <fieldset disabled={busy}>
      <header>
        <button type="button" aria-pressed={!draft.meeting} onClick={()=>edit({meeting:false})}><SquarePen/> Message</button>
        <button type="button" aria-pressed={draft.meeting} onClick={()=>edit({meeting:true})}><CalendarDays/> Appointment</button>
        <button type="button" aria-label="Discard draft" title="Discard draft" onClick={()=>confirmDiscard(!discard)}><Trash2/></button>
      </header>
      {discard&&<div className="mail-confirm">Discard this draft? <button type="button" onClick={clear}>Discard</button><button type="button" onClick={()=>confirmDiscard(false)}>Cancel</button></div>}
      <div className="mail-row">To <span>Satyam Kumar · {profile.email}</span></div>
      <label className="mail-row">From<input {...field('name')} placeholder="Your name" maxLength={80} autoComplete="name"/></label>
      <label className="mail-row">Reply to<input {...field('email')} type="email" placeholder="you@company.com" maxLength={254} autoComplete="email"/></label>
      <label className="mail-row">Subject<input {...field('subject')} placeholder={draft.meeting?'Interview invitation':'Subject'} maxLength={140}/></label>
      {draft.meeting&&<section>
        <label>Proposed time · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          <input type="datetime-local" {...field('time')}/></label>
        <label>Duration<select value={draft.duration} onChange={e=>edit({duration:Number(e.target.value)})}>
          {[15,30,45,60].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
        <small>{Number.isFinite(+date)&&date.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})+' IST · '}Subject to Satyam’s confirmation.</small>
      </section>}
      <textarea {...field('message')} aria-label="Message body" placeholder={draft.meeting?'Share the role, agenda or meeting link…':'Write your message…'} maxLength={4000}/>
      {status&&<p role="status">{status}</p>}
      <footer>
        <small>{ready?'Send directly to Satyam':'Finish sending in your email app.'}
        {draft.meeting && (ready?' Calendar invite included.':' Download and attach the invite.')}</small>
        {draft.meeting&&<button type="button" onClick={download}>Save .ics</button>}
        <button type="submit"><Send/>{busy?'Sending…':ready?(draft.meeting?'Send request':'Send'):'Open email app'}</button>
      </footer>
    </fieldset>
  </form>
}
