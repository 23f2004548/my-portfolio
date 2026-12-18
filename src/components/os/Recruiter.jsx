import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ChevronRight,ChevronLeft,Play,Pause,X,Volume2,VolumeX,Send,Download,CalendarDays,FileText,Mail,Check,Copy} from 'lucide-react'
import {profile,projects} from '../../portfolioData'
import {respond} from './interview'
import Meeting from './Meeting'
import './recruiter.css'

const milestones=[
  ['2023 – 2027','Education','BS in Data Science and Applications','IIT Madras · Expected graduation in 2027. My coursework connects statistics, programming and business analysis.','resume'],
  ['2023 – 2024','Leadership','Adhyayan Society','I worked on outreach for talks by senior civil service officers at IIT Madras.','resume'],
  ['Jan – Apr 2024','Projects','Trekking Management',projects[3].details,3],
  ['2024','Leadership','Paradox AI music workshop','I helped run the AI Music Making workshop and managed event logistics at IIT Madras.','resume'],
  ['2025','Projects','Retail AI Automation',projects[0].details,0],
  ['2025 – present','Leadership','Founder of Insignia','I built a beat production community at IIT Madras, organized jam sessions and mentored over 50 students.','resume'],
  ['Aug – Oct 2025','Projects','Restaurant Analytics',projects[1].details,1],
  ['Jan – Apr 2026','Certifications','Cloud Computing · Elite','NPTEL through IIT Kharagpur.','cloud'],
  ['Jul – Oct 2026','Certifications','Ethical Hacking','NPTEL through IIT Kharagpur.','ethical'],
  ['2027 · Expected','Education','Graduation','Expected completion of my BS in Data Science and Applications at IIT Madras.','resume'],
]
function Timeline({s}){
  const [filter,pick]=useState('All')
  return <div className="rc-pane">
    <h2>Education, work and community</h2>
    <div className="rc-filters">{['All','Education','Projects','Leadership','Certifications'].map(n=><button key={n} aria-pressed={filter===n} onClick={()=>pick(n)}>{n}</button>)}</div>
    <ol className="rc-line">{milestones.filter(m=>filter==='All'||filter===m[1]).map(([date,type,name,detail,target],i)=>
      <li key={name}><details open={i===0}><summary><small>{date} · {type}</small><strong>{name}</strong><ChevronRight/></summary>
      <p>{detail}</p><button className="rc-link" onClick={()=>typeof target==='number'?s.open('Finder',projects[target]):s.view('pdf',target)}>{typeof target==='number'?'Read case study':target==='resume'?'View résumé':'Open certificate'} <ArrowUpRight/></button>
      </details></li>)}</ol>
  </div>
}
function Overview({s}){
  const [copied,set]=useState(false)
  async function share(){
    try{await navigator.clipboard.writeText(location.href.split('#')[0]+'#recruiter');set(true);setTimeout(()=>set(false),2000)}
    catch{set('manual')}
  }
  return <div className="rc-pane">
    <section className="rc-hero">
      <div className="rc-id"><img src="./social/x-avatar.png" alt=""/><div><small>DATA ANALYSIS & AI AUTOMATION</small><h1>Satyam Kumar</h1><p>IIT Madras · BS, 2027 expected · Dhanbad, India</p></div></div>
      <p>I turn sales and inventory data into decisions about what to stock, when to staff a kitchen and which requests a store can resolve on its own.</p>
      <div className="rc-actions">
        <button className="primary" onClick={()=>s.recruit('Meet')}><CalendarDays/>Request interview</button>
        <button onClick={()=>s.view('pdf','resume')}><FileText/>Résumé</button>
        <button onClick={()=>s.setTour(true)}><Play/>Guided tour</button>
        <button onClick={share}>{copied===true?<Check/>:<Copy/>}{copied===true?'Copied':'Share'}</button>
      </div>
      {copied==='manual'&&<input readOnly onFocus={e=>e.target.select()} value={location.href.split('#')[0]+'#recruiter'}/>}
    </section>
    <div className="rc-stats">{[['80%','fewer store escalations',0],['703','orders analyzed',1],['50+','students mentored','Timeline']].map(([v,k,n])=><button key={k} onClick={()=>typeof n==='number'?s.open('Finder',projects[n]):s.recruit(n)}><strong>{v}</strong>{k}</button>)}</div>
    <h2>Selected work</h2>
    {projects.map((p,i)=><button key={p.slug} className="rc-project" onClick={()=>s.open('Finder',p)}>
      <small>0{i+1}</small><span><strong>{p.name}</strong><p>{p.summary}</p></span><ChevronRight/>
    </button>)}
    <h2>Tools and methods</h2><p>{profile.skills}</p>
    <h2>Education and leadership</h2><p>BS in Data Science and Applications at IIT Madras, 2023–2027. NPTEL certificates in cloud computing and ethical hacking.</p><p>{profile.experience}</p>
    <div className="rc-actions"><a href={'mailto:'+profile.email}><Mail/>{profile.email}</a><a href="./Satyam-Kumar-Resume.pdf" download><Download/>Download résumé</a></div>
  </div>
}
function Ask({s}){
  const [list,write]=useState([]),[value,set]=useState(''),[busy,wait]=useState(false)
  const log=useRef()
  useEffect(()=>{log.current.scrollTop=log.current.scrollHeight},[list,busy])
  async function ask(q){
    q=q.trim()
    if(!q||busy)return
    set('');wait(true)
    const last=list.at(-1)?.target
    write(items=>[...items,{q}])
    try{
      const result=await respond(q,last)
      write(items=>[...items,result])
    }finally{wait(false)}
  }
  return <div className="rc-chat">
    <div ref={log} className="rc-log" role="log" aria-live="polite">
      <small>INTERVIEW ASSISTANT</small>
      <h2>What would you like to know?</h2>
      <p>Ask about Satyam’s projects, skills or experience. Answers use his portfolio and résumé. Questions stay in this browser.</p>
      {list.map(({q,text,target,ai},i)=>q?<div key={i} className="rc-q">{q}</div>:<div key={i} className="rc-a">
        <small>{ai?'ON-DEVICE AI':'PORTFOLIO SEARCH'}</small><p>{text}</p>
        <button className="rc-link" onClick={()=>typeof target==='number'?s.open('Finder',projects[target]):target==='Meet'||target==='Timeline'?s.recruit(target):s.view('pdf',target||'resume')}>
          {typeof target==='number'?projects[target].name:target==='Meet'?'Request interview':target==='Timeline'?'See timeline':target==='bdm'?'Open report':target==='cloud'||target==='ethical'?'Open certificate':'View résumé'}<ArrowUpRight/>
        </button></div>)}
      {busy&&<p>Checking the portfolio…</p>}
    </div>
    <div className="rc-filters">{['How did he reduce escalations?','What did the BDM analysis find?','Which tools does he use?'].map(q=><button key={q} disabled={busy} onClick={()=>ask(q)}>{q}</button>)}</div>
    <form onSubmit={e=>{e.preventDefault();ask(value)}}><input maxLength={480} value={value} onChange={e=>set(e.target.value)} aria-label="Interview question" placeholder="Ask about a project or skill…"/><button className="primary" aria-label="Ask question" disabled={busy||!value.trim()}><Send/></button></form>
  </div>
}
export default function Recruiter({s,tab}){
  return <div className="rc" data-tab={tab}>
    <nav aria-label="Recruiter mode">{['Overview','Ask','Timeline','Meet'].map(n=><button key={n} aria-current={tab===n?'page':undefined} onClick={()=>s.recruit(n)}>{n}</button>)}</nav>
    <div className="rc-content" hidden={tab!=='Overview'}><Overview s={s}/></div>
    <div className="rc-content" hidden={tab!=='Ask'}><Ask s={s}/></div>
    <div className="rc-content" hidden={tab!=='Timeline'}><Timeline s={s}/></div>
    <div className="rc-content" hidden={tab!=='Meet'}><Meeting/></div>
  </div>
}

const stops=[
  ['Overview','Meet Satyam','Satyam studies data science at I I T Madras. His retail automation project reduced store escalations by eighty percent.'],
  ['Finder','Explore projects','Finder holds the case studies. Restaurant Analytics shows how Satyam used seven hundred and three orders to plan staffing and reduce food waste.'],
  ['VS Code','Inspect the code','In V S Code, open Projects to read the implementation. You can also run your own code in a temporary workspace.'],
  ['Timeline','Follow the timeline','Explore the timeline for his capstones, two N P T E L certificates, and work mentoring more than fifty students.'],
  ['Ask','Ask a question','The interview assistant can explain the project decisions and point you to supporting evidence.'],
  ['Meet','Get in touch','Propose a time for an interview. The meeting is confirmed only after Satyam replies.']
]
export function Tour({s}){
  const [step,go]=useState(0),[paused,pause]=useState(false),[voice,talk]=useState(!!window.speechSynthesis)
  const [dest,title,script]=stops[step]
  const last=step===stops.length-1
  function advance(){if(last)s.setTour(false);else go(step+1)}
  useEffect(()=>{
    if(dest==='Finder')s.explore('Projects')
    else if(dest==='VS Code')s.windows.some(w=>w.name===dest)?s.show(dest):s.view('code','temporary')
    else s.recruit(dest)
  },[step])
  useEffect(()=>{
    if(paused)return
    let timer,closed=false
    const synth=window.speechSynthesis
    function schedule(ms){clearTimeout(timer);if(!closed)timer=setTimeout(advance,ms)}
    schedule(Math.max(6600,script.split(' ').length*420))
    if(voice&&synth){
      const speech=new SpeechSynthesisUtterance(script)
      speech.lang='en-IN'
      speech.voice=synth.getVoices().find(v=>v.lang==='en-IN')||synth.getVoices().find(v=>v.lang.startsWith('en'))||null
      speech.onstart=()=>schedule(25000)
      speech.onend=()=>schedule(850)
      speech.onerror=()=>{if(!closed)talk(false)}
      synth.speak(speech)
    }
    return ()=>{closed=true;clearTimeout(timer);if(voice)synth?.cancel()}
  },[step,paused,voice])
  return <aside className="rc-tour" role="dialog" aria-label="Guided tour">
    <div><strong>{step+1} / {stops.length} · {title}</strong><p aria-live="polite">{script.replace('I I T','IIT').replace('V S','VS').replace('N P T E L','NPTEL')}</p></div>
    <footer>
      <button aria-label="Previous stop" disabled={!step} onClick={()=>go(step-1)}><ChevronLeft/></button>
      <button aria-label={paused?'Resume tour':'Pause tour'} onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}</button>
      <button aria-label={voice?'Mute narration':'Enable narration'} disabled={!window.speechSynthesis} onClick={()=>talk(!voice)}>{voice?<Volume2/>:<VolumeX/>}</button>
      <button onClick={advance}>{last?'Finish':'Next'}<ChevronRight/></button>
      <button aria-label="End tour" onClick={()=>s.setTour(false)}><X/></button>
    </footer>
  </aside>
}
