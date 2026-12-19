import {useState,useEffect,useRef,lazy,Suspense} from 'react'
import {film} from './media'
import {openFile,create,useDrive} from './drive'
import {QRCodeSVG} from 'qrcode.react'
import {Mic,PhoneOff,Send,ArrowUpRight,Copy} from 'lucide-react'
import {profile,projects,answer} from '../../portfolioData'
import './collection.css'
const Journey=lazy(()=>import('./Journey'))
const base='https://satyam-kumar-3d-portfolio.vercel.app/'
const links=[['Résumé',base+'Satyam-Kumar-Resume.pdf'],['Contact card','BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Satyam Kumar\r\nN:Kumar;Satyam;;;\r\nEMAIL:'+profile.email+'\r\nURL:'+base+'\r\nEND:VCARD'],...projects.map(p=>[p.name,base+'#project/'+p.slug]),['Book a meeting',profile.booking]]
function Share(){
  const [index,choose]=useState(0), [msg,set]=useState('')
  const [title,value]=links[index]
  return <div className="drop-card"><div><small>AIRDROP · QR SHARE</small><h2>Take it with you</h2>
    <p>Scan with a phone camera. No pairing required.</p>
    <select aria-label="Share item" value={index} onChange={e=>{choose(+e.target.value);set('')}}>{links.map(([n],i)=><option key={n} value={i}>{n}</option>)}</select>
    <p><button onClick={async()=>{try{await navigator.clipboard.writeText(value);set('Copied')}catch{set('Use the QR code to share.')}}}><Copy/> Copy {index===1?'card':'link'}</button>
    {index===1?<a href={'data:text/vcard;charset=utf-8,'+encodeURIComponent(value)} download="Satyam.vcf">Save contact</a>:navigator.share&&<button onClick={()=>navigator.share({title,url:value}).catch(()=>{})}>Share</button>}</p>
    <output>{msg}</output></div><figure><QRCodeSVG value={value} size={194} marginSize={4} level="M" title={title}/><figcaption>{title}</figcaption></figure></div>
}
function Voice({s,dock,active}){
  const [q,type]=useState(''),[reply,set]=useState('Ask about my experience or say “Open projects”.'),[listening,listen]=useState(false)
  const mic=useRef(null),request=useRef(0)
  const [engine,describe]=useState('Portfolio answers')
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  useEffect(()=>{if(!active)listen(false);return ()=>{request.current++;mic.current?.abort();mic.current=null}},[active])
  async function ask(raw){
    const text=raw.trim().replace(/[.?!]+$/,'')
    if(!text)return
    const id=++request.current
    type(text)
    const cmd=text.toLowerCase().replace(/^(please |hey siri )/,'').replace(/^(open|launch|show me|go to|show) (my |the )?/,'')
    const app=s.apps.find(([n])=>n.toLowerCase()===cmd)
    const project=projects.find(p=>cmd===p.name.toLowerCase()||cmd===p.slug)
    const actions={projects:'projects',resume:'resume',certificates:'certificates',settings:'settings',widgets:'widgets','vs code':'vscode','git hub':'github','air drop':'airdrop','face time':'facetime','book a meeting':'book',contact:'mail'}
    if(project)s.open('Finder',project)
    else if(app)dock(app[0])
    else if(Object.hasOwn(actions,cmd))s.run(actions[cmd])
    else {
      describe('Portfolio answers')
      set(answer(text))
      let model
      try {
        // Never initiate a background model download or send typed questions off-device.
        if(await window.LanguageModel?.availability()!=='available'||id!==request.current)return
        model=await window.LanguageModel.create()
        if(id!==request.current)return
        const facts=[profile.bio,profile.skills,profile.experience,...projects.map(p=>p.name+' '+p.details)]
        const response=await model.prompt('Answer questions about Satyam Kumar in two sentences using only these facts. Say when you do not know. '+facts.join('\n')+'\nQuestion: '+text.slice(0,500))
        if(id===request.current&&response){set(response);describe('On-device AI')}
      }catch{/* The portfolio lookup remains available on unsupported devices. */}
      finally{model?.destroy()}
      return
    }
    set('Opened '+cmd+'.')
  }
  function record(){
    if(listening){mic.current?.stop();return}
    const rec=new Recognition()
    mic.current=rec;rec.lang='en-IN'
    rec.onresult=e=>{if(mic.current===rec)ask(e.results[0][0].transcript)}
    rec.onend=()=>listen(false)
    rec.onerror=e=>{if(e.error!=='aborted')set('Voice input unavailable. Type a question instead.')}
    try{rec.start();listen(true)}catch{set('Try typing instead.')}
  }
  return <div className="voicebox"><button disabled={!Recognition} aria-label="Voice input" aria-pressed={listening} onClick={record}><Mic/></button>
    <small>{listening?'Listening…':Recognition?'Tap to speak · Voice uses your browser’s speech service':'Text mode · Speech recognition unavailable'}</small>
    <h2 aria-live="polite">{reply}</h2><small>{engine}</small><form onSubmit={e=>{e.preventDefault();ask(q)}}><input aria-label="Ask Siri" value={q} onChange={e=>type(e.target.value)} placeholder="Ask about Satyam…"/><button aria-label="Ask"><Send/></button></form>
    {['What are your skills?','Open projects','Open Mail'].map(t=><button key={t} onClick={()=>ask(t)}>{t}</button>)}</div>
}
function Intro({s,active,dock}){
  const player=useRef(null)
  useEffect(()=>{if(!active)player.current?.pause()},[active])
  return <div className="intro"><small>FACETIME · RECORDED INTRODUCTION</small><h2>Satyam Kumar</h2>
    <video ref={player} src={film("intro.mp4")} controls playsInline preload="metadata" poster={film("intro.jpg")}/>
    <p>Project reel · No camera or microphone needed</p>
    <button onClick={()=>dock('Mail')}>Write to me</button><button onClick={()=>s.run('book')}>Book a call</button>
    <button className="hang" aria-label="End introduction" onClick={()=>s.hide('FaceTime')}><PhoneOff/></button></div>
}
function Activity(){
  const [data,set]=useState(null),[err,fail]=useState(false),[version,refresh]=useState(0)
  useEffect(()=>{
    let live=true
    const controller=new AbortController()
    async function update(){
      if(document.hidden)return
      try{
        const [repos,events,commits]=await Promise.all(['users/23f2004548/repos?sort=pushed&per_page=100','users/23f2004548/events/public?per_page=100','repos/23f2004548/my-portfolio/commits?sha=3d-portfolio&per_page=6'].map(async path=>{
          const r=await fetch('https://api.github.com/'+path,{signal:controller.signal})
          if(!r.ok)throw Error()
          return r.json()
        }))
        if(live){set({repos,events,commits,now:new Date()});fail(false)}
      }catch{if(live)fail(true)}
    }
    update()
    const t=setInterval(update,120000)
    document.addEventListener('visibilitychange',update)
    return ()=>{live=false;controller.abort();clearInterval(t);document.removeEventListener('visibilitychange',update)}
  },[version])
  const days=Array.from({length:84},(_,i)=>new Date(Date.now()-(83-i)*86400000).toISOString().slice(0,10))
  return <div><small>GITHUB · @23F2004548</small><h2>Public activity</h2>
    <button onClick={()=>refresh(version+1)}>Refresh</button> {err?'GitHub unavailable or rate limited.':data?'Updated '+data.now.toLocaleTimeString():'Loading GitHub…'}
    {data&&<><div className="heat">{days.map(d=>{
      const n=data.events.filter(e=>e.created_at.startsWith(d)).length
      return <i key={d} title={d+' · '+n+' events'} style={{background:n?'hsl(151 64% '+Math.min(72,23+7*n)+'%)':undefined}}/>
    })}</div><p>12 weeks · Based on the latest {data.events.length} public events returned by GitHub. Empty days may have no available data.</p>
    <h3>Portfolio commits</h3>{data.commits.map(c=><a className="repo" target="_blank" rel="noreferrer" key={c.sha} href={c.html_url}>{c.commit.message.split('\n')[0]} <small>{c.sha.slice(0,7)}</small></a>)}
    <h3>Public repositories</h3>{data.repos.map(r=><a className="repo" key={r.id} href={r.html_url} target="_blank" rel="noreferrer">{r.name} · {r.language||'Source'} · ★ {r.stargazers_count}<ArrowUpRight/></a>)}</>}</div>
}
const descriptions={'Maps':'Follow my journey across India.',Siri:'Ask about my work or open an app by voice.',AirDrop:'Scan to save a project, résumé or contact.',FaceTime:'Watch my project introduction.',Activity:'Explore my public GitHub history.','AI Lab':'Explore machine learning concepts.','Notebook':'Run Python notebooks in VS Code.','Install':'Keep this portfolio on your home screen.'}
function Store({s,dock}){
  const {files}=useDrive()
  function notebook(){
    const existing=files.find(f=>f.name.endsWith('.ipynb'))
    openFile(existing?.name||create('notebook.ipynb'))
    s.run('vscode')
  }
  const [prompt,save]=useState(window.installPortfolio),[msg,set]=useState('')
  useEffect(()=>{function update(){save(window.installPortfolio)}window.addEventListener('install-ready',update);return()=>window.removeEventListener('install-ready',update)},[])
  async function install(){
    if(!prompt){set('Use your browser’s Install app option, or Share → Add to Home Screen on iPhone.');return}
    await prompt.prompt();const result=await prompt.userChoice
    window.installPortfolio=null;save(null);set(result.outcome==='accepted'?'Installation accepted.':'Installation canceled.')
  }
  return <div><small>APP STORE · SATYAM’S MAC</small><h2>Explore the collection</h2>
    <p role="status">{msg}</p><div className="store-grid">{Object.entries(descriptions).map(([name,desc])=>{
      const item=s.apps.find(([n])=>n===name),Icon=item?.[2]||ArrowUpRight
      return <article key={name}><Icon/><h3>{name}</h3><p>{desc}</p><button onClick={()=>name==='Install'?install():item?dock(name):name==='Notebook'?notebook():s.run('lab')}>{name==='Install'?'Install portfolio':'Open'}</button></article>
    })}</div></div>
}
export default function Collection(props){
  const View={Maps:Journey,AirDrop:Share,Siri:Voice,FaceTime:Intro,Activity,'App Store':Store}[props.name]
  return <div className={'collection '+props.name.replace(' ','-')}><Suspense fallback="Opening…"><View {...props}/></Suspense></div>
}
