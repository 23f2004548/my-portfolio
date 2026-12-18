import {useState,useEffect,useRef} from 'react'
import {Folder,FileCode2,ArrowUp, Pencil} from 'lucide-react'
import {useDrive,command,create,move,openFile,leaf,dir,extension,html} from './drive'

export function Explorer({launch}){
 const {files}=useDrive()
 const [folder,go]=useState('')
 const [action,start]=useState('')
 const [value,set]=useState('')
 const [error,report]=useState('')
 const here=files.some(f=>f.name===folder)?folder:''
 const path=v=>[here,v].filter(Boolean).join('/')
 function drop(e,dest){
   e.preventDefault();e.stopPropagation()
   const from=e.dataTransfer.getData('application/x-desk')
   if(from)try{move(from,[dest,leaf(from)].filter(Boolean).join('/'));report('')}catch(err){report(err.message)}
 }
 function begin(key,name=''){start(key);set(name);report('')}
 function submit(e){
   e.preventDefault()
   try{
     if(action==='File'||action==='Folder')create(path(value),action==='Folder')
     else move(action,value)
     begin('')
   }catch(err){report(err.message)}
 }
 return <div className="drive-ui">
   <div><button onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,dir(here))} onClick={()=>go(dir(here))}><ArrowUp size={15}/> /{here}</button>
   <button onClick={()=>begin('File')}>+ File</button><button onClick={()=>begin('Folder')}>+ Folder</button></div>
   {action&&<form onSubmit={submit}><input aria-label="Workspace path" autoFocus required placeholder={action==='File'?'demo.py':'Folder or path'} value={value} onChange={e=>set(e.target.value)}/><button>Save</button><button type="button" onClick={()=>begin('')}>Cancel</button></form>}
   {error&&<p role="alert">{error}</p>}
   {files.filter(f=>dir(f.name)===here).sort((a,b)=>Number(b.folder)-Number(a.folder)||a.name.localeCompare(b.name)).map(f=>
    <div key={f.name} draggable onDragStart={e=>e.dataTransfer.setData('application/x-desk',f.name)} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,f.folder?f.name:here)}>
      <button onClick={()=>{if(f.folder)go(f.name);else{openFile(f.name);launch()}}}>{f.folder?<Folder/>:<FileCode2/>}{leaf(f.name)}</button>
      <button aria-label={'Rename or move '+f.name} onClick={()=>begin(f.name,f.name)}><Pencil size={15}/></button>
    </div>)}
   <small>Drag onto a folder or edit the path to move. Refresh clears this workspace.</small>
 </div>
}
export function Console(){
 const {cwd,history}=useDrive()
 const [line,set]=useState('')
 const area=useRef()
 useEffect(()=>{area.current.scrollTop=area.current.scrollHeight},[history])
 return <div className="drive-console">
  <pre ref={area}>{history.join('\n')||'Workspace shell · type help'}</pre>
  <form onSubmit={e=>{e.preventDefault();command(line);set('')}}><span>/{cwd} $</span><input autoFocus aria-label="Integrated terminal" autoComplete="off" value={line} onChange={e=>set(e.target.value)}/></form>
 </div>
}
const keywords='let const var function return class if else for while new public static void int double float char include import from def print range in as True False None async await export fn mut struct use console log document querySelector getElementById addEventListener length map filter reduce SELECT FROM WHERE GROUP BY ORDER INSERT INTO VALUES CREATE TABLE JOIN LIMIT COUNT SUM MAX MIN echo grep git'.split(' ')
function highlight(source){
 return source.split(/(#[^\n]*|\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b\w+\b)/g).map((t,i)=>{
  const color=/^(#|\/\/)/.test(t)?'#88bc89':/^["']/.test(t)?'#ebae90':/^\d/.test(t)?'#b6db9e':keywords.includes(t)?'#86bcff':null
  return color?<span key={i} style={{color}}>{t}</span>:t
 })
}
export function Pad({value,onChange,onKeyDown,label,rows,disabled}){
 const input=useRef(),bg=useRef(),nums=useRef()
 const [prefix,set]=useState('')
 const [index,pick]=useState(0)
 const options=prefix?[...new Set([...keywords,...value.match(/[a-zA-Z_]\w*/g)||[]])].filter(w=>w.toLowerCase().startsWith(prefix.toLowerCase())&&w!==prefix).slice(0,6):[]
 function insert(word){
  const el=input.current,pos=el.selectionStart
  el.setRangeText(word,pos-(word==='  '?0:prefix.length),el.selectionEnd,'end')
  onChange({target:el});set('');el.focus()
 }
 function keys(e){
  if(options.length&&['ArrowDown','ArrowUp','Escape','Tab'].includes(e.key)){
   e.preventDefault();e.stopPropagation()
   if(e.key==='Escape')set('')
   else if(e.key==='Tab')insert(options[index]||options[0])
   else pick((index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length)
  }else if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();insert('  ')}
  else onKeyDown(e)
 }
 return <div className="pad" style={{height:(rows*22+22)+'px'}}>
  <pre ref={nums}>{value.split('\n').map((_,i)=>i+1).join('\n')}</pre>
  <pre ref={bg} aria-hidden="true">{highlight(value)}{'\n'}</pre>
  <textarea aria-label={label} ref={input} disabled={disabled} spellCheck={false} autoCapitalize="off" wrap="off" value={value}
   onScroll={e=>{bg.current.scrollTop=nums.current.scrollTop=e.target.scrollTop;bg.current.scrollLeft=e.target.scrollLeft}}
   onKeyDown={keys} onClick={()=>set('')} onBlur={()=>set('')}
   onChange={e=>{onChange(e);pick(0);set(e.target.value.slice(0,e.target.selectionStart).match(/[a-zA-Z_]\w+$/)?.[0]||'')}}/>
  {!!options.length&&<div>{options.map((o,i)=><button key={o} aria-current={index===i} onMouseDown={e=>e.preventDefault()} onClick={()=>insert(o)}>{o}</button>)}</div>}
 </div>
}
export function Preview({file,files}){
 const [page,set]=useState('')
 useEffect(()=>{
  const delay=setTimeout(()=>{
   const siblings=files.filter(f=>dir(f.name)===dir(file.name))
   const ext=e=>siblings.filter(f=>extension(f.name)===e)
   const doc=new DOMParser().parseFromString((extension(file.name)==='html'?file:ext('html')[0])?.text||'<h1>Hello, web!</h1>','text/html')
   const find=p=>siblings.find(f=>leaf(f.name)===p.replace(/^\.\//,''))
   const used=new Set()
   for(const tag of doc.querySelectorAll('link[href],script[src]')){
    const local=find(tag.getAttribute('href')||tag.getAttribute('src')||'')
    if(!local)continue
    used.add(local)
    const el=doc.createElement(tag.tagName==='LINK'?'style':'script')
    el.textContent=local.text;tag.replaceWith(el)
   }
   for(const f of [...ext('css'),...ext('js')]){
    if(used.has(f))continue
    const el=doc.createElement(extension(f.name)==='js'?'script':'style')
    el.textContent=f.text;doc.body.append(el)
   }
   set('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">'+doc.documentElement.outerHTML)
  },400)
  return ()=>clearTimeout(delay)
 },[files,file])
 return <iframe title="Live website" sandbox="allow-scripts" srcDoc={page}/>
}
export function Markdown({text}){
 return <div className="md-view">{text.split('\n').map((line,i)=>line.startsWith('#')?<h3 key={i}>{line.replace(/^#+ /,'')}</h3>:<div key={i}>{line.split('**').map((t,j)=>j%2?<b key={j}>{t}</b>:t)}</div>)}</div>
}
export function Result({text}){
 const [plain,raw]=text.split('::CHART::')
 let data
 try{data=JSON.parse(raw)}catch{}
 const [labels,values]=Array.isArray(data)?data:[]
 return <><pre role="status">{plain||'Output'}</pre>
 {Array.isArray(labels)&&Array.isArray(values)&&values.length>0&&values.every(Number.isFinite)&&<div className="cell-chart">
 {values.slice(0,50).map((v,i)=><div key={i} title={String(labels[i])+' · '+v}><span>{String(labels[i])}</span><i style={{width:100*Math.abs(v)/Math.max(1,...values.slice(0,50).map(Math.abs))+'%'}}/><b>{v}</b></div>)}</div>}</>
}
