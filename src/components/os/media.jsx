import {useEffect,useState} from 'react'

const offline=document.getElementById('film-data')
const posters=offline?JSON.parse(offline.textContent):{}
export const film=name=>posters[name]||'./films/'+name

let small={},pending
function load(){
  if(offline)return Promise.resolve()
  return pending??=fetch('./quick.json',{priority:'low'}).then(r=>{
    if(!r.ok)throw Error()
    return r.json()
  }).then(data=>{small=data}).catch(()=>{pending=null})
}
if(!offline&&!navigator.connection?.saveData)load()
export function useSmall(){
  const [images,set]=useState(small)
  useEffect(()=>{let active=true;load().then(()=>{if(active)set(small)})
    return ()=>{active=false}},[])
  return images
}

export function warm(src){
  if(!src||offline||navigator.connection?.saveData)return
  const img=new Image()
  img.fetchPriority='low'
  img.src=src
}
export function Poster({slug,className}){
  const mini=useSmall()[slug]
  const [failed,set]=useState(false)
  return <img className={className} decoding="async" alt="" style={{aspectRatio:'16/9',background:mini?'center/cover url('+mini+')':undefined}}
    src={failed&&mini?mini:film(slug+'.jpg')} onError={()=>set(true)}/>
}

export function PageImage({src,label,zoom,mini,next,download}){
  const [state,set]=useState('loading')
  const [retry,bump]=useState(0)
  useEffect(()=>{
    if(state!=='ready'||!next)return
    const timer=setTimeout(()=>warm(next),300)
    return ()=>clearTimeout(timer)
  },[state,next])
  return <>
    {state==='loading'&&<div role="status" style={{textAlign:'center',color:'white',padding:6}}>Loading full resolution…</div>}
    {state==='error'&&<div role="alert" style={{padding:12,color:'white'}}>Preview unavailable. <button onClick={()=>{set('loading');bump(v=>v+1)}}>Retry</button> · <a href={download} download>Download PDF</a></div>}
    {state!=='ready'&&mini&&<img alt="" className="paper" width="100%" style={{width:zoom+'%'}} src={mini}/>}
    <img key={retry} className="paper" decoding="async" fetchPriority="high"
      onLoad={()=>set('ready')} onError={()=>set('error')} src={src} alt={label}
      style={{display:state==='ready'?'block':'none',width:zoom+'%'}}/>
  </>
}
