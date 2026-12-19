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
    <button onClick={()=>s.explore('Projects')}>Browse projects</button></>}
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
    <button onClick={()=>s.drawer('customize')}>Customize desktop and dock</button>
    <fieldset><legend>Wallpaper</legend>
      {['Auto','Waves','Dawn','Daylight','Dusk','Midnight'].map(n=><button key={n} aria-pressed={(p.sky||'Auto')===n} onClick={()=>set('sky',n)}><i data-sky={n}/>{n}</button>)}
      <p>Auto follows sunrise, day, evening and night colors using your local clock.</p>
    </fieldset>
    <fieldset><legend>3D room lighting</legend>
      {['Auto','Day','Sunset','Night'].map(n=><button key={n} aria-pressed={(p.room||'Auto')===n} onClick={()=>set('room',n)}>{n}</button>)}
      <p>Choose Desk view to see the lighting and keyboard.</p>
    </fieldset>
    {[['Dynamic Island','island'],['Magnetic pointer','magnet']].map(([label,k])=><label key={k}>{label}<input type="checkbox" checked={p[k]!==false} onChange={()=>set(k,!p[k])}/></label>)}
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
function saved(key){
  try{const v=JSON.parse(localStorage.getItem('safari-'+key));return Array.isArray(v)?v.filter(n=>typeof n==='string'):[]}catch{return []}
}
function Browser({s,dock}){
  const [tabs,setTabs]=useState([{list:['Home'],i:0}])
  const [current,pick]=useState(0)
  const [panel,setPanel]=useState('')
  const [marks,saveMarks]=useState(()=>saved('marks'))
  const [history,saveHistory]=useState(()=>saved('history'))
  const {list,i}=tabs[current]
  const page=list[i],item=projects.find(p=>p.name===page)
  const url=links[page]||item?.url
  const title=n=>n==='Live'?'LinuxMaster · Live':n==='Home'?'Favorites':n
  function save(key,arr){
    if(key==='history')saveHistory(arr)
    else saveMarks(arr)
    try{localStorage.setItem('safari-'+key,JSON.stringify(arr))}catch{}
  }
  function go(tab){
    setPanel('')
    setTabs(tabs.map((t,j)=>j===current?tab:t))
    const n=tab.list[tab.i]
    if(n!=='Home')save('history',[n,...history].slice(0,60))
  }
  function visit(n){go({list:[...list.slice(0,i+1),n],i:i+1})}
  function add(){pick(tabs.length);setTabs([...tabs,{list:['Home'],i:0}]);setPanel('')}
  function close(j){
    setPanel('')
    if(tabs.length===1){setTabs([{list:['Home'],i:0}]);return}
    setTabs(tabs.filter((_,k)=>k!==j))
    pick(Math.min(current-(current>j?1:0),tabs.length-2))
  }
  return <div className="system safari-page">
    <div className="sf-tabs">
      {tabs.map(({list,i},j)=><div key={j} data-selected={current===j}>
        <button aria-pressed={current===j} onClick={()=>{pick(j);setPanel('')}}>{title(list[i])}</button>
        <button aria-label={'Close tab '+(j+1)} onClick={()=>close(j)}>×</button>
      </div>)}
      <button aria-label="New tab" onClick={add}>＋</button>
    </div>
    <header>
      <button aria-label="Back" disabled={!i} onClick={()=>go({list,i:i-1})}><ChevronLeft/></button>
      <button aria-label="Forward" disabled={i===list.length-1} onClick={()=>go({list,i:i+1})}><ChevronRight/></button>
      <button aria-label="Home" onClick={()=>visit('Home')}><House/></button>
      <select aria-label="Portfolio sites" value={page} onChange={e=>visit(e.target.value)}>{list[i]==='Live'&&<option>Live</option>}{['Home',...Object.keys(links),...projects.map(p=>p.name)].map(n=><option key={n} value={n}>{n==='Home'?'Favorites':links[n]||n}</option>)}</select>
      <button aria-label="Bookmark page" aria-pressed={marks.includes(page)} disabled={page==='Home'} onClick={()=>save('marks',marks.includes(page)?marks.filter(n=>n!==page):[page,...marks])}>{marks.includes(page)?'★':'☆'}</button>
    </header>
    <div className="sf-links">{['Bookmarks','History'].map(n=><button key={n} aria-pressed={panel===n} onClick={()=>setPanel(panel===n?'':n)}>{n}</button>)}
    {marks.slice(0,3).map(n=><button key={n} onClick={()=>visit(n)}>{title(n)}</button>)}</div>
    {panel&&<article><h2>{panel}</h2>
      {panel==='History'&&<button onClick={()=>save('history',[])}>Clear history</button>}
      {(panel==='History'?history:marks).map((n,j)=><div key={j}><button onClick={()=>visit(n)}>{title(n)}</button>
        {panel==='Bookmarks'&&<button aria-label={'Remove '+title(n)} onClick={()=>save('marks',marks.filter(v=>v!==n))}>×</button>}</div>)}
      {!(panel==='History'?history:marks).length&&<p>No entries yet.</p>}
    </article>}
    <div className="sf-body" hidden={!!panel} key={current+page}>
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
  </div>
}

export function SpotifyIcon(){
  return <svg viewBox="0 0 32 32" aria-hidden="true" fill="none">
    <circle cx="16" cy="16" r="15" fill="#1ed760"/>
    <g stroke="#101010" strokeLinecap="round">
      <path d="M6 11.3Q16 8 26 13" strokeWidth="2.9"/>
      <path d="M7.5 16.1Q16 13.3 24.4 17.6" strokeWidth="2.4"/>
      <path d="M9 20.6Q16 18.4 22.5 22" strokeWidth="2"/>
    </g>
  </svg>
}
const mixes=[
  ['lofi beats','playlist/37i9dQZF1DWWQRwui0ExPn'],
  ['Peaceful Piano','playlist/37i9dQZF1DX4sWSpwq3LiO'],
  ['RapCaviar','playlist/37i9dQZF1DX0XUsuxWHRQd']
]
function Spotify(){
  const [path,select]=useState(mixes[0][1])
  const [input,type]=useState('')
  const [error,warn]=useState(false)
  function openLink(e){
    e.preventDefault()
    const m=input.trim().match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/|embed\/)?((?:album|artist|episode|playlist|show|track)\/[a-zA-Z0-9]{22})\/?(?:[?#].*)?$/)
    if(!m){warn(true);return}
    select(m[1]);warn(false);type('')
  }
  return <div className="sp-window">
    <header><strong><SpotifyIcon/>Spotify</strong>
      <a href={'https://open.spotify.com/'+path} target="_blank" rel="noopener noreferrer">Open in Spotify <ArrowUpRight size={15}/></a>
    </header>
    <form onSubmit={openLink}>
      <input aria-label="Spotify link" value={input} onChange={e=>{type(e.target.value);warn(false)}} placeholder="Paste a Spotify link" maxLength={1024}/>
      <button type="submit">Load</button>
    </form>
    {error&&<p role="alert">Use an open.spotify.com link for a track, playlist, album, artist, show or episode.</p>}
    <div className="sp-mixes">{mixes.map(([name,id])=><button key={id} aria-pressed={id===path} onClick={()=>{select(id);warn(false);type('')}}>{name}</button>)}</div>
    <iframe key={path} title="Spotify player" src={'https://open.spotify.com/embed/'+path+'?theme=0'} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"/>
  </div>
}
export function SystemApp({name,...props}){
  return name==='Safari'?<Browser {...props}/>:name==='Spotify'?<Spotify/>:<Settings {...props}/>
}
