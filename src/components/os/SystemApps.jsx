import {Poster} from './media'
import {useState,useEffect} from 'react'
import {ChevronLeft,ChevronRight,House,ArrowUpRight,Lock,ArrowRight,X} from 'lucide-react'
import {profile,projects} from '../../portfolioData'

export function tiles({width,height},n){
  const cols=Math.max(1,Math.min(n,Math.ceil(Math.sqrt(n*(width<height ? .55 : 1)))))
  const w=width/cols,h=(height-44)/Math.max(1,Math.ceil(n/cols))
  return Array.from({length:n},(_,i)=>({x:i%cols*w+8,y:40+Math.floor(i/cols)*h,w:w-16,h:h-28}))
}
export function useSky(choice='Auto'){
  const [hour,set]=useState(()=>new Date().getHours())
  useEffect(()=>{const timer=setInterval(()=>set(new Date().getHours()),30000);return ()=>clearInterval(timer)},[])
  return choice!=='Auto'?choice:hour<5||hour>=20?'Midnight':hour<9?'Dawn':hour<17?'Daylight':'Dusk'
}
export function Overlay({icons,s,dock}){
  const [q,set]=useState('')
  const enter=()=>{s.panelTo(null);s.zoom()}
  const apps=icons.filter(([n])=>n!=='Launchpad'&&n.toLowerCase().includes(q.toLowerCase()))
  if(s.panel!=='Launchpad')return <div className="sysveil startup">
    {s.panel==='Boot'?<><img src="./mark.svg" alt=""/><strong>Satyam Kumar</strong><i/></>:
    <><img className="portrait" src="./social/x-avatar.png" alt=""/><strong>Satyam Kumar</strong>
    <button onClick={enter}>Enter portfolio <ArrowRight size={17}/></button>
    <div className="start-links"><button onClick={()=>s.explore('Projects')}>Browse projects</button>
    <button onClick={()=>s.recruit()}>Recruiter mode</button></div></>}
  </div>
  return <div className="sysveil padgrid" role="dialog" aria-label="Launchpad">
    <header><input placeholder="Search apps" aria-label="Search apps" value={q} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&apps.length){e.stopPropagation();dock(apps[0][0])}}}/><button aria-label="Close Launchpad" onClick={enter}><X/></button></header>
    <div>{apps.map(([n,c,Icon],i)=><button key={n} onClick={()=>dock(n)} style={{animationDelay:i*18+'ms'}}><span className={c}><Icon/></span>{n}</button>)}
    {!apps.length&&<p>No matching apps</p>}</div>
    <button onClick={()=>s.panelTo('Login')}><Lock size={15}/> Lock screen</button>
  </div>
}
function Settings({s}){
  const {prefs:p,configure:set}=s
  return <div className="system preferences">
    <h2>Personalize your Mac</h2>
    <fieldset><legend>Wallpaper</legend>
      {['Auto','Waves','Dawn','Daylight','Dusk','Midnight'].map(n=><button key={n} aria-pressed={(p.sky||'Auto')===n} onClick={()=>set('sky',n)}><i data-sky={n}/>{n}</button>)}
      <p>Auto follows sunrise, day, evening and night colors using your local clock.</p>
    </fieldset>
    <fieldset><legend>Appearance</legend>
      {['default','light','dark'].map(n=><button key={n} aria-pressed={s.appearance===n} onClick={()=>s.mode(n)}>{n}</button>)}
    </fieldset>
    <fieldset><legend>Accent color</legend>
      {Object.entries({Iris:'#a896ff',Ocean:'#52baff',Mint:'#54dcb0',Peach:'#ff996a',Rose:'#f485ba'}).map(([n,c])=><button key={n} onClick={()=>set('accent',c)} aria-pressed={p.accent===c}><b style={{background:c}}/>{n}</button>)}
      <button onClick={()=>set('accent',null)}>Reset</button>
    </fieldset>
    {[['System sounds','audio',!s.muted],['Reduce motion','still',p.still],['Increase contrast','contrast',p.contrast]].map(([label,key,on])=><label key={key}>{label}<input type="checkbox" checked={!!on} onChange={()=>key==='audio'?s.sound(!on):set(key,!on)}/></label>)}
    <button onClick={()=>s.panelTo('Boot')}>Replay startup</button>
  </div>
}
const links={GitHub:profile.github,LinkedIn:profile.linkedin,Twitter:'https://x.com/genzneta'}
function Browser({s,dock}){
  const [{list,i},go]=useState({list:['Home'],i:0})
  const page=list[i],item=projects.find(p=>p.name===page)
  const url=links[page]||item?.url
  function visit(n){go({list:[...list.slice(0,i+1),n],i:i+1})}
  return <div className="system safari-page">
    <header>
      <button aria-label="Back" disabled={!i} onClick={()=>go({list,i:i-1})}><ChevronLeft/></button>
      <button aria-label="Forward" disabled={i===list.length-1} onClick={()=>go({list,i:i+1})}><ChevronRight/></button>
      <button aria-label="Home" onClick={()=>visit('Home')}><House/></button>
      <select aria-label="Portfolio sites" value={page} onChange={e=>visit(e.target.value)}>{list[i]==='Live'&&<option>Live</option>}{['Home',...Object.keys(links),...projects.map(p=>p.name)].map(n=><option key={n} value={n}>{n==='Home'?'Favorites':links[n]||n}</option>)}</select>
    </header>
    {page==='Home'?<article><h2>Favorites</h2>{Object.keys(links).map(n=><button key={n} onClick={()=>visit(n)}>{n} ↗</button>)}
    <h2>Project previews</h2>{projects.map(p=><button className="sitecard" key={p.slug} onClick={()=>visit(p.name)}><Poster slug={p.slug}/>{p.name}</button>)}</article>:
    page==='Live'?<iframe title="LinuxMaster website" src="https://quiz-iitm.vercel.app" sandbox="allow-scripts allow-forms allow-same-origin" referrerPolicy="no-referrer"/>:
    <article><small>PORTFOLIO PREVIEW</small><h2>{page}</h2>
    {item&&<Poster className="hero-shot" slug={item.slug}/>}
    <p>{item?.details||profile.bio}</p>
    <button onClick={()=>item?s.open('Finder',item):dock(page)}>{item?'Read case study':'View '+page+' profile'}</button>
    {url==='https://quiz-iitm.vercel.app'&&<button onClick={()=>visit('Live')}>Open in Safari</button>}
    {url&&<a href={url} target="_blank" rel="noreferrer">Visit original <ArrowUpRight size={16}/></a>}</article>}
  </div>
}

// Synthesize two short PCM loops locally. No external audio requests.
function loop(bpm){
  const rate=22050, step=30/bpm, count=Math.round(rate*step*64)
  const buf=new ArrayBuffer(44+2*count),v=new DataView(buf)
  function word(at,str){for(let i=0;i<str.length;i++)v.setUint8(at+i,str.charCodeAt(i))}
  word(0,'RIFF');word(8,'WAVEfmt ');word(36,'data')
  for(const [k,n] of [[4,36+count*2],[16,16],[24,rate],[28,rate*2],[40,count*2]])v.setUint32(k,n,true)
  for(const [k,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(k,n,true)
  const {sin,exp,PI}=Math
  for(let j=0;j<count;j++){
    const t=j/rate,k=Math.floor(t/step),x=t-k*step
    const f=(bpm===88?110:147)*2**([0,-5,3,-2][Math.floor(k/8)%4]/12)
    const note=f*[2,3,4,5,6,4,3,4][k%8]
    const tone=(.23*sin(2*PI*f*x)+.19*sin(2*PI*note*x))*exp(-10*x)*Math.min(1,x*250)
    const kick=k%4===0?.45*sin(2*PI*(46*x+1.7*(1-exp(-55*x))))*exp(-15*x):0
    const noise=(Math.random()-.5)*(k%4===2?.48*exp(-24*x):.15*exp(-90*x))
    v.setInt16(44+2*j,30000*(tone+kick+noise)*Math.min(1,(step-x)*180),true)
  }
  return new Blob([buf],{type:'audio/wav'})
}
function Music(){
  const [track,set]=useState(88),[src,url]=useState('')
  useEffect(()=>{const u=URL.createObjectURL(typeof track==='number'?loop(track):track);url(u);return ()=>URL.revokeObjectURL(u)},[track])
  return <div className="system record">
    <div className="cover"><i/></div>
    <h2>{track===88?'Violet Hour':track===112?'Daybreak':track.name}</h2>
    <small>{track.name?'Local file · This session only':'Generated demo beat · '+track+' BPM'}</small>
    <audio src={src||undefined} controls loop/>
    <button onClick={()=>set(88)}>Violet Hour</button><button onClick={()=>set(112)}>Daybreak</button>
    <p>I founded Insignia at IIT Madras and mentored 50+ students in beat production.</p>
    <label>Play a local recording<input type="file" accept="audio/*" onChange={e=>{if(e.target.files[0])set(e.target.files[0])}}/></label>
  </div>
}
export function SystemApp({name,...props}){
  return name==='Safari'?<Browser {...props}/>:name==='Music'?<Music/>:<Settings {...props}/>
}
