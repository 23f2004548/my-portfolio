import { useEffect, useRef, useState } from 'react'
import { Search, X, ArrowUpRight, CornerDownLeft, BookOpen, FileText, Award, Folder, Code2, Layers, NotebookPen } from 'lucide-react'
import { profile, all } from '../../portfolioData'
import { documents } from './Viewers'

const notes = [
  ['Data analysis','One bill, several rows','restaurant-analytics',
    'In the Handi Masters workbook, 2,014 rows represented 703 bills. If I counted rows as orders, a family ordering rice and two curries would look like three separate visits.',
    'How I checked the totals',
    'I counted distinct order IDs and summed recorded line amounts. The price column already included quantity. Multiplying it by quantity again would have inflated revenue from ₹4,73,927 to ₹6,14,887.',
    'A useful SQL habit',
    'Before writing a query, I finish this sentence in plain language. “One row represents …” For sales it was an item on a bill. For the dashboard totals it was one combination of month, weekday and order type.'],
  ['Python','What a full fridge can hide','restaurant-analytics',
    'The kitchen bought 32 litres of curd in October and recorded four litres of use. The gap looked alarming, but the sheet could not tell me how much was thrown away.',
    'Measure the right thing',
    'I compared purchases with usage, then divided closing stock by average daily use. That gave 224.8 days of theoretical cover for curd and only 1.19 days for beetroot.',
    'My next check',
    'I would compare the sheet with a physical count and record each discard separately. That would help distinguish a recording error from a purchasing problem.'],
  ['Learning log','Turning a business question into a tool','retail-ai',
    'The most useful starting point for a retail assistant is a question a store employee can actually answer with data. “Which items need attention?” is much harder to test than “Which products have fewer units than their reorder point?”',
    'Start with a small example',
    'I would use three items with stock below, equal to and above the threshold. The middle case forces a decision about whether equality should trigger an alert.',
    'Make the answer auditable',
    'A useful response shows the item, current balance and threshold together. The employee can then check the recommendation without having to trust a generated explanation.'],
]

export function Notes({initial,open}) {
  const [id,choose]=useState(initial ?? 0)
  const [list,toggle]=useState(initial==null)
  const [filter,find]=useState('')
  const [topic,title,slug,...parts]=notes[id]
  return <div className={'journal '+(list?'index-open':'')}>
    <aside>
      <h2>Notes</h2>
      <input type="search" aria-label="Search notes" placeholder="Search notes" value={filter} onChange={e=>find(e.target.value)}/>
      {notes.map(([tag,name,...text],i)=>[tag,name,...text].join(' ').toLowerCase().includes(filter.toLowerCase()) &&
        <button key={name} aria-current={id===i} onClick={()=>{choose(i);toggle(false)}}><small>{tag}</small>{name}</button>)}
      {!notes.some(n=>n.join(' ').toLowerCase().includes(filter.toLowerCase()))&&<p>No matching notes</p>}
    </aside>
    <article key={id}>
      <button className="all-notes" onClick={()=>toggle(true)}>← All notes</button>
      <small>{topic} · Satyam Kumar</small><h1>{title}</h1>
      {parts.map((part,i)=>i%2?<h3 key={part}>{part}</h3>:<p key={part}>{part}</p>)}
      <button onClick={()=>open('Finder',all.find(p=>p.slug===slug))}>Read the case study <ArrowUpRight size={16}/></button>
    </article>
  </div>
}

export function Spotlight(s) {
  const [query,set]=useState('')
  const [index,pick]=useState(0)
  const field=useRef()
  const root=useRef()
  const close=()=>s.searchDesk(false)
  useEffect(()=>{
    const before=document.activeElement
    field.current.focus({preventScroll:true})
    return ()=>before?.focus({preventScroll:true})
  },[])
  const entries=[
    ...['notifications','widgets','controls','desktop','customize','mini'].map((cmd,i)=>[['Notification Center','Widgets','Control Center','Show desktop','Customize desktop','Spotify mini player'][i],'Desktop',Layers,()=>s.run(cmd),cmd]),
    ...['App Store','AirDrop','FaceTime','Maps','Siri','Activity','Mail','Launchpad','Mission Control','System Settings','Spotify','Safari','Notes','VS Code','Finder','PDF Reader','Terminal','GitHub','LinkedIn','Twitter'].map(name=>[name,'App',Layers,()=>s.dock(name),name==='Spotify'?'music playlists songs':name==='VS Code'?'code examples sandbox run jupyter notebook html css java rust python javascript solidity sql git bash ubuntu kali c++':'']),
    ...all.map(p=>[p.name,p.lab?'AI Lab':'Project',Folder,()=>s.open('Finder',p),[p.slug,p.tags,p.summary,p.slug==='restaurant-analytics'?'bdm':''].join(' ')]),
    ...documents.map(d=>[d.name,d.certificate?'Certificate':'PDF',d.certificate?Award:FileText,()=>s.view('pdf',d.id),d.summary+' '+d.id]),
    ...profile.skills.split(/, | and /).map(skill=>[skill,'Skill · About',Code2,()=>s.run('about')]),
    ...notes.map(([tag,title,,...parts],note)=>[title,'Notes · '+tag,BookOpen,()=>{s.show('Notes',{note,version:Date.now()});s.zoom()},parts.join(' ')]),
    ...['light','dark'].map(mode=>[mode+' mode','Appearance',NotebookPen,()=>s.mode(mode)])
  ]
  const clean=str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const words=clean(query.trim()).split(/\s+/)
  const results=entries.filter(([name,type,,,extra])=>words.every(w=>clean([name,type,extra].join(' ')).includes(w)))
    .sort((a,b)=>Number(clean(b[0]).startsWith(words[0]))-Number(clean(a[0]).startsWith(words[0])))
  function launch(row){ if(row){close();row[3]()} }
  useEffect(()=>{
    const box=root.current, item=box.children[index]
    if(!item)return
    if(item.offsetTop<box.scrollTop)box.scrollTop=item.offsetTop
    else if(item.offsetTop+item.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=item.offsetTop+item.offsetHeight-box.clientHeight
  },[index,query])
  return <div className="spot-shade" onPointerDown={e=>{if(e.target===e.currentTarget)close()}}
    onKeyDown={e=>{
      e.stopPropagation()
      if(e.key==='Escape')close()
      if(e.key==='Tab'){e.preventDefault();field.current.focus()}
      if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();launch(results[index])}
      if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){
        e.preventDefault();pick((index+(e.key==='ArrowDown'?1:-1)+results.length)%results.length)
      }
    }}>
    <div className="spot-box" role="dialog" aria-label="Spotlight" aria-modal="true">
      <div><Search/><input ref={field} aria-label="Search portfolio" placeholder="Search portfolio" value={query} onChange={e=>{set(e.target.value);pick(0)}}/><button aria-label="Close Spotlight" onClick={close}><X/></button></div>
      <section ref={root}>
        {results.map(([name,type,Icon],i)=><button key={name+type} aria-current={index===i} onClick={()=>launch(results[i])}>
          <Icon/><span>{name}</span><small>{type}</small>{index===i&&<CornerDownLeft/>}
        </button>)}
        {!results.length&&<p>No results. Try Python, BDM or NPTEL.</p>}
      </section>
    </div>
  </div>
}
