import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Activity} from 'lucide-react'
import './island.css'

export function Island({s,dock,visitors}){
  const [notice,set]=useState(null)
  const previous=useRef({})
  const total=visitors.stats?.count
  useEffect(()=>{
    function downloaded(e){
      const link=e.target.closest?.('a[download]')
      if(link)set(['Download · '+(link.download||'File'),'Finder'])
    }
    document.addEventListener('click',downloaded,true)
    return ()=>document.removeEventListener('click',downloaded,true)
  },[])
  useEffect(()=>{
    const last=previous.current
    if(total>last.total)set(['New visitor · '+total+' total','Visitors'])
    else if(s.app!==last.app&&last.app&&!s.panel)set([s.app==='Spotify'?'Spotify · Player opened':s.app==='Article'?s.windows.find(w=>w.name==='Article')?.project.name:s.app,s.app])
    previous.current={total,app:s.app}
  },[total,s.app,s.panel])
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>set(null),2000)
    return ()=>clearTimeout(timer)
  },[notice])
  if(!notice||s.panel||s.tray||s.spotlight||s.visitorsOpen||s.prefs.island===false)return null
  return <button className="island" role="status" onClick={()=>{
    set(null)
    if(notice[1]==='Visitors')s.setVisitorsOpen(true)
    else if(notice[1]!=='Desktop')dock(notice[1])
  }}><Activity/>{notice[0]}</button>
}
export function Pointer(){
 const ring=useRef(null)
 useEffect(()=>{
   if(!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return
   const el=ring.current
   let frame,button
   function clear(){if(button)button.style.removeProperty('translate');button=null}
   function move(e){
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(()=>{
       const next=e.target.closest?.('.dock button,.os-tool,.startup button')
       if(next!==button)clear()
       button=next
       el.style.opacity=e.target.closest?.('input,textarea,iframe,video,.viewer')?'0':'1'
       el.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) scale('+(button?1.6:1)+')'
       if(button){
         const r=button.getBoundingClientRect()
         button.style.translate=(e.clientX-r.left-r.width/2)*.12+'px '+(e.clientY-r.top-r.height/2)*.12+'px'
       }
     })
   }
   function hide(){cancelAnimationFrame(frame);clear();el.style.opacity='0'}
   window.addEventListener('pointermove',move)
   document.addEventListener('pointerleave',hide)
   window.addEventListener('blur',hide)
   return ()=>{hide();window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',hide);window.removeEventListener('blur',hide)}
 },[])
 return createPortal(<i aria-hidden="true" className="pointer-ring" ref={ring}/>,document.body)
}
