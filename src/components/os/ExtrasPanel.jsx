import {useState,useEffect,useRef} from 'react'
import {ArrowLeft,ArrowRight,X,Calendar,CloudSun,Users,Github,Maximize,Music2,Monitor,Settings,Columns2,Sun,Volume2} from 'lucide-react'

const names={widgets:'Widgets',notifications:'Notification Center',controls:'Control Center',customize:'Customize desktop'}
const labels=['Calendar','Weather','Visitors','GitHub','Spotify']
const defaults=['Finder','VS Code','Safari','GitHub','Résumé','Spotify']
const available=icons=>icons.filter(([name])=>!['Mission Control','About','Résumé'].includes(name))
export function dockItems(icons,p){
  const all=available(icons)
  const order=p.order||[]
  return all.filter(([n])=>n==='Launchpad'||!p.hidden?.includes(n)).sort(([a],[b])=>
    (order.includes(a)?order.indexOf(a):99)-(order.includes(b)?order.indexOf(b):99))
}
const cache=new Map()
function useSource(url,enabled){
  const [data,set]=useState(null)
  useEffect(()=>{
    if(!enabled)return
    let live=true
    function refresh(){
      if(document.hidden)return
      const old=cache.get(url)
      if(!old||Date.now()-old.time>120000)cache.set(url,{time:Date.now(),promise:
        fetch(url,{credentials:'omit',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():false).catch(()=>false)})
      cache.get(url).promise.then(v=>{if(live)set(v)})
    }
    refresh()
    const timer=setInterval(refresh,300000)
    return ()=>{live=false;clearInterval(timer)}
  },[url,enabled])
  return data
}
const git='https://api.github.com/users/23f2004548/events/public?per_page=100'
const weather='https://api.open-meteo.com/v1/forecast?latitude=23.7957&longitude=86.4304&current=temperature_2m,weather_code'
const status=v=>v===null?'Loading…':'Unavailable'
const dateText=d=>new Date(d).toLocaleDateString('en-GB',{month:'short',day:'numeric'})
function Widgets({s,visitors,dock}){
  const visible=n=>!s.prefs.off?.includes(n)
  const events=useSource(git,visible('GitHub'))
  const temp=useSource(weather,visible('Weather'))
  const [month,change]=useState(0)
  const [now,tick]=useState(()=>new Date())
  useEffect(()=>{const t=setInterval(()=>tick(new Date()),60000);return ()=>clearInterval(t)},[])
  const first=new Date(now.getFullYear(),now.getMonth()+month,1)
  const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
  const {stats,online}=visitors
  const w=temp?.current
  const totals=Array.from({length:28},(_,i)=>{
    const date=new Date(+now-(27-i)*86400000).toISOString().slice(0,10)
    return [date,Array.isArray(events)?events.filter(e=>e.created_at.startsWith(date)).length:0]
  })
  return <div className="dx-grid">
    {visible('Calendar')&&<section className="dx-calendar">
      <div><Calendar/>{first.toLocaleDateString('en-US',{month:'short',year:'numeric'})}
        <button aria-label="Previous month" onClick={()=>change(month-1)}>‹</button><button aria-label="Next month" onClick={()=>change(month+1)}>›</button></div>
      <div className="dx-days">{'SMTWTFS'.split('').map((d,i)=><b key={i}>{d}</b>)}{Array.from({length:first.getDay()+days},(_,i)=>{
        const n=i-first.getDay()+1
        return <span key={i} data-today={!month&&n===now.getDate()}>{n>0?n:''}</span>
      })}</div>
    </section>}
    {visible('Weather')&&<section className="dx-weather">
      <div><CloudSun/> Dhanbad</div>
      <strong>{w?Math.round(w.temperature_2m)+'°C':status(temp)}</strong>
      {w&&<span>{w.weather_code===0?'Clear':w.weather_code<4?'Cloudy':w.weather_code<50?'Fog':w.weather_code<70?'Rain':w.weather_code<80?'Snow':w.weather_code<90?'Showers':'Storms'}</span>}
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo ↗</a>
    </section>}
    {visible('Visitors')&&<section><div><Users/>Visitors</div><strong>{stats?.count??'—'}</strong>
      <span>{stats?stats.days[6].visitors+' today':'Live site only'}</span><span>{online==null?'':online+' online'}</span></section>}
    {visible('GitHub')&&<section><button onClick={()=>dock('GitHub')}><Github/> GitHub ↗</button>
      <div className="dx-heat">{totals.map(([d,n])=><i key={d} title={d+' · '+n+' public events'} style={{background:n?'hsl(146 62% '+Math.min(73,32+n*9)+'%)':'#ffffff25'}}/>)}</div>
      <span>{Array.isArray(events)?totals.reduce((a,b)=>a+b[1],0)+' public events · 28d sample':status(events)}</span></section>}
    {visible('Spotify')&&<section className="dx-music"><Music2/><b>Spotify</b><button onClick={s.miniPlayer}>Mini player ↗</button></section>}
  </div>
}
function Notices({s,visitors,dock}){
  const events=useSource(git,true)
  const commits=useSource('https://api.github.com/repos/23f2004548/my-portfolio/commits?sha=3d-portfolio&per_page=3',true)
  const {stats,online}=visitors
  const items=[]
  if(stats)items.push(['views-'+stats.days[6].date+'-'+stats.count,'Visitors',stats.count+' total · '+stats.days[6].visitors+' today'+(online==null?'':' · '+online+' online'),()=>s.drawer('widgets')])
  if(Array.isArray(commits))commits.forEach(c=>items.push([c.sha,'Portfolio update · '+dateText(c.commit.author.date),c.commit.message.split('\n')[0],()=>dock('GitHub')]))
  if(Array.isArray(events))events.slice(0,6).forEach(e=>items.push([e.id,'GitHub · '+dateText(e.created_at),e.type.replace('Event','')+' · '+e.repo.name,()=>dock('GitHub')]))
  const unread=items.filter(([id])=>!s.prefs.read?.includes(id))
  return <div className="dx-notices">
    <button onClick={()=>s.configure('read',unread.length?items.map(([id])=>id):[])}>{unread.length?'Clear notifications':'Show recent'}</button>
    {unread.map(([id,label,body,action])=><button key={id} onClick={action}><small>{label}</small>{body}</button>)}
    {!unread.length&&<p>{events===null||commits===null?'Checking activity…':'No new notifications'}</p>}
    {(!events||!commits)&&events!==null&&commits!==null&&<small>GitHub activity may be unavailable.</small>}
    {!stats&&<small>Visitor updates appear on the live site.</small>}
  </div>
}
function Control({s}){
  const p=s.prefs
  const [native,set]=useState(!!document.fullscreenElement)
  const full=native||s.immersive
  useEffect(()=>{const sync=()=>set(!!document.fullscreenElement);document.addEventListener('fullscreenchange',sync);return ()=>document.removeEventListener('fullscreenchange',sync)},[])
  async function fullscreen(){
    if(s.immersive){s.setImmersive(false);return}
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{if(!document.fullscreenElement)s.setImmersive(true)}
  }
  return <>
    <div className="dx-grid">
      <button onClick={()=>s.mode(s.appearance==='light'?'dark':'light')}><Sun/>{s.appearance==='light'?'Dark':'Light'} mode</button>
      <button onClick={fullscreen}><Maximize/>{full?'Exit fullscreen':'Fullscreen'}</button>
      <button onClick={()=>s.sound(s.muted)}><Volume2/>{s.muted?'Enable sounds':'Mute sounds'}</button>
      <button onClick={s.reveal}><Monitor/>Show desktop</button>
    </div>
    {s.immersive&&<p>Using in-page fullscreen. Press Esc or select Exit fullscreen to return.</p>}
    <label>Brightness · {p.brightness??100}%<input type="range" min="30" max="100" value={p.brightness??100} onChange={e=>s.configure('brightness',+e.target.value)}/></label>
    <label>System volume · {p.volume??70}%<input type="range" min="0" max="100" value={p.volume??70} onChange={e=>s.configure('volume',+e.target.value)}/></label>
    <h3><Columns2/> Window layout</h3>
    <div className="dx-layout">{['left','right','max','free'].map((v,i)=><button key={v} disabled={s.app==='Desktop'} onClick={()=>s.layout(s.app,v)}>{(s.mobile?['Top','Bottom','Fill','Restore']:['Left','Right','Fill','Restore'])[i]}</button>)}</div>
    <p>Alt + arrows to tile or restore · Alt + D to show desktop</p>
    <button onClick={()=>s.drawer('widgets')}>Widgets</button>
    <button onClick={()=>s.drawer('customize')}><Settings/> Customize desktop</button>
  </>
}
function shift(list,a,b){
  const copy=list.slice()
  copy.splice(b,0,copy.splice(a,1)[0])
  return copy
}
function Customize({s,icons}){
  const p=s.prefs
  const [error,fail]=useState('')
  async function upload(e){
    const f=e.target.files[0]
    if(!f)return
    try{
      const bitmap=await createImageBitmap(f)
      const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
      const canvas=document.createElement('canvas')
      canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
      bitmap.close()
      const url=canvas.toDataURL('image/jpeg',.8)
      if(url.length>2000000)throw Error()
      s.configure('wallpaper',url);fail('')
    }catch{fail('Choose a smaller JPG, PNG or WebP image.')}
  }
  const order=available(icons).map(([n])=>n)
  const all=p.order||order
  const shortcuts=p.shortcuts||defaults
  function toggle(key,list,n){s.configure(key,list.includes(n)?list.filter(v=>v!==n):[...list,n])}
  return <>
    <h3>Wallpaper</h3><input type="file" aria-label="Upload wallpaper" accept="image/jpeg,image/png,image/webp" onChange={upload}/>
    {p.wallpaper&&<><button onClick={()=>s.configure('sky','Custom')}>Use uploaded image</button>
      <button onClick={()=>s.configure('wallpaper',null)}>Remove uploaded image</button></>}
    <button onClick={()=>s.configure('sky','Auto')}>Automatic</button>
    {error&&<p>{error}</p>}
    <h3>Widgets</h3>
    {labels.map(n=><label key={n}><input type="checkbox" checked={!p.off?.includes(n)} onChange={()=>toggle('off',p.off||[],n)}/>{n}</label>)}
    <h3>Desktop shortcuts</h3>
    <p>Drag icons on the desktop or use the arrows here.</p>
    {icons.filter(([n])=>n!=='Mission Control').map(([n])=><div key={n} className="dx-row"><label><input type="checkbox" checked={shortcuts.includes(n)} onChange={()=>toggle('shortcuts',shortcuts,n)}/>{n}</label>
      {shortcuts.includes(n)&&<Arrows list={shortcuts} name={n} set={v=>s.configure('shortcuts',v)}/>}</div>)}
    <h3>Dock</h3>
    {all.map(n=><div key={n} className="dx-row"><label><input type="checkbox" checked={!p.hidden?.includes(n)} disabled={n==='Launchpad'} onChange={()=>toggle('hidden',p.hidden||[],n)}/>{n}</label>
      <Arrows list={all} name={n} set={v=>s.configure('order',v)}/></div>)}
    <button onClick={s.reveal}>Show desktop</button>
  </>
}
function Arrows({list,name,set}){
  const i=list.indexOf(name)
  return <><button aria-label={'Move '+name+' earlier'} disabled={!i} onClick={()=>set(shift(list,i,i-1))}><ArrowLeft/></button>
    <button aria-label={'Move '+name+' later'} disabled={i===list.length-1} onClick={()=>set(shift(list,i,i+1))}><ArrowRight/></button></>
}
export function DesktopItems(props){
  const {s,icons,dock}=props
  const order=s.prefs.shortcuts||defaults
  const drag=useRef()
  return <div className="dx-desktop">
    <div className="dx-icons">{order.map((n,i)=>{
      const item=icons.find(([name])=>name===n)
      if(!item)return null
      const [,cls,Icon]=item
      return <button key={n} draggable onDragStart={e=>{drag.current=i;e.dataTransfer.setData('text/plain',n)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag.current!=null)s.configure('shortcuts',shift(order,drag.current,i))}} onDragEnd={()=>drag.current=null} onClick={()=>dock(n)}>
        <span className={cls}><Icon/></span>{n}</button>
    })}</div>
    <div className="dx"><Widgets {...props}/><button onClick={()=>s.drawer('customize')}>Edit desktop</button></div>
  </div>
}
export function ExtrasPanel(props){
  const {s}=props
  return <div className="dx-shade" onPointerDown={e=>{if(e.target===e.currentTarget)s.setTray('')}}>
    <aside className="dx dx-panel" role="dialog" aria-label={names[s.tray]}>
      <header><b>{names[s.tray]}</b><button aria-label="Close panel" onClick={()=>s.setTray('')}><X/></button></header>
      {s.tray==='notifications'?<Notices {...props}/>:s.tray==='controls'?<Control {...props}/>:s.tray==='customize'?<Customize {...props}/>:<><Widgets {...props}/><button onClick={()=>s.drawer('customize')}>Edit widgets</button></>}
    </aside>
  </div>
}
