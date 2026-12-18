import {useEffect,useState} from 'react'
const cache=new Map()
function useGit(path){
 const [result,set]=useState(null)
 useEffect(()=>{
   let alive=true
   set(null)
   if(!cache.has(path)) cache.set(path,fetch('https://api.github.com/'+path,{credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>{cache.delete(path);return false}))
   cache.get(path).then(r=>{if(alive)set(r)})
   return ()=>{alive=false}
 },[path])
 return result
}
export function Activity(){
 const events=useGit('users/23f2004548/events/public?per_page=100')
 const [day,choose]=useState('')
 if(!events)return <p>{events===false?'GitHub public activity unavailable.':'Loading public activity…'}</p>
 const dates=Array.from({length:28},(_,i)=>new Date(Date.now()-(27-i)*86400000).toISOString().slice(0,10))
 const list=events.filter(e=>e.created_at.slice(0,10)>=dates[0])
 return <div className="git-activity">
 <b>Public contributions · 28 days</b>
 <div>{dates.map(d=>{
  const n=list.filter(e=>e.created_at.startsWith(d)).length
  return <button key={d} aria-label={d+' · '+n+' events'} title={d+' · '+n+' events'} aria-pressed={day===d} style={{background:n?'hsl(152 52% '+Math.min(72,25+n*9)+'%)':'#293544'}} onClick={()=>choose(day===d?'':d)}/>
 })}</div>
 <small>{day||'Recent activity'} · Up to 100 public GitHub events, UTC</small>
 {list.filter(e=>!day||e.created_at.startsWith(day)).slice(0,4).map(e=><p key={e.id}>{e.created_at.slice(5,10)} · {e.type.replace('Event','')} · {e.repo.name.split('/')[1]}</p>)}
 {!list.some(e=>!day||e.created_at.startsWith(day))&&<p>No events in this sample.</p>}
 </div>
}
export function Repo({name,back}){
 const branch=name==='my-portfolio'?'3d-portfolio':''
 const [path,go]=useState('')
 const [file,read]=useState('')
 const [page,turn]=useState(1)
 const base='repos/23f2004548/'+encodeURIComponent(name)
 const commits=useGit(base+'/commits?per_page=5&page='+page+(branch?'&sha='+branch:''))
 const tree=useGit(base+'/contents/'+path.split('/').map(encodeURIComponent).join('/')+(branch?'?ref='+branch:''))
 let body=''
 if(tree?.content)try{body=new TextDecoder().decode(Uint8Array.from(atob(tree.content),c=>c.charCodeAt(0))).slice(0,40000)}catch{}
 return <div className="git-detail">
 <button onClick={back}>← All repositories</button><h3>{name} {branch}</h3>
 <button onClick={()=>go(path.split('/').slice(0,-1).join('/'))} disabled={!path}>↑ /{path}</button>
 {Array.isArray(tree)?<div className="git-files">{tree.map(t=><button key={t.path} onClick={()=>go(t.path)}>{t.type==='dir'?'▸ ':'· '}{t.name}</button>)}</div>:
 tree===null?'Loading files…':<pre>{body||'Preview unavailable. Open on GitHub for the full file.'}</pre>}
 <h3>Commit history</h3>
 {commits?commits.map(c=><div key={c.sha}><button onClick={()=>read(file===c.sha?'':c.sha)}>{c.sha.slice(0,7)} · {c.commit.message.split('\n')[0]}</button>
 {file===c.sha&&<p>{c.commit.author.name} · {c.commit.author.date.slice(0,10)}<br/>{c.commit.message}</p>}</div>):commits===false?'History unavailable.':'Loading history…'}
 <button disabled={page===1} onClick={()=>turn(page-1)}>Newer</button>
 <button disabled={commits?.length!==5} onClick={()=>turn(page+1)}>Older</button>
 <a href={'https://github.com/23f2004548/'+encodeURIComponent(name)+(branch?'/tree/'+branch:'')} target="_blank" rel="noreferrer">Open on GitHub ↗</a>
 </div>
}
