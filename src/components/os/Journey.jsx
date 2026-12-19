import {useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {projects} from '../../portfolioData'
const stops=[
 ['Dhanbad',[23.7957,86.4304],'Home base · I build software and explore how data can improve day-to-day decisions.'],
 ['IIT Madras, Chennai',[12.9915,80.2337],'Education · BS in Data Science and Applications. I also founded Insignia and mentored 50+ students.']
]
export default function Journey({s}){
 const root=useRef(),map=useRef(),[i,set]=useState(0)
 useEffect(()=>{
   const m=map.current=L.map(root.current,{attributionControl:false}).setView([18,83],4)
   L.control.attribution({prefix:false}).addTo(m)
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m)
   const points=stops.map(x=>x[1])
   L.polyline(points,{dashArray:'6 8',color:'#365ffa'}).addTo(m)
   stops.forEach(([n,p],j)=>L.circleMarker(p,{radius:9,weight:3,color:'white',fillColor:'#235fff',fillOpacity:1}).addTo(m).bindTooltip(n,{permanent:true}).on('click',()=>set(j)))
   const watch=new ResizeObserver(()=>m.invalidateSize())
   watch.observe(root.current)
   return ()=>{watch.disconnect();m.remove()}
 },[])
 return <div><small>MAPS · INDIA</small><h2>My journey</h2>
   <div className="journey-map" ref={root}/>
   {stops.map(([n,p],j)=><button key={n} aria-pressed={i===j} onClick={()=>{set(j);map.current.setView(p,10)}}>{n}</button>)}
   <button onClick={()=>map.current.fitBounds(stops.map(x=>x[1]),{padding:[35,35]})}>Both places</button>
   <p>{stops[i][2]}</p><h3>Selected work</h3>
   {projects.map(p=><button key={p.slug} onClick={()=>s.open('Finder',p)}>{p.name}</button>)}</div>
}
