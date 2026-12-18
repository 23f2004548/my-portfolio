import {useDrive,create,openFile,closeTab,changeFile,extension,types,book,html,leaf} from './drive'
import {Pad,Preview,Explorer,Console,Markdown,Result} from './DevTools'
import { useEffect, useRef, useState } from 'react'
import { Play, Square, RotateCcw, Plus, Download } from 'lucide-react'
import { starters, shells, compilers, compile, kernel, frameDoc } from './sandboxEngine'
import './sandbox.css'

function download(cells,markdown){
  const data={nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3',language:'python'}},
    cells:cells.map((source,i)=>markdown[i]?{cell_type:'markdown',metadata:{},source}:{cell_type:'code',metadata:{},source,outputs:[],execution_count:null})}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.download='portfolio.ipynb'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export default function Workbench({source,children}) {
  const [project,browse]=useState(source)
  const {files,current,tabs}=useDrive()
  const [tree,showTree]=useState(false)
  const [consoleOpen,showConsole]=useState(false)
  const [live,setLive]=useState(false)
  const [creating,form]=useState(false)
  const [name,type]=useState('')
  const [error,warn]=useState('')
  const file=files.find(f=>f.name===current)
  function open(next){
    openFile(next);browse(false);form(false);showTree(false)
  }
  function submit(e){
    e.preventDefault()
    try{open(create(name));type('')}catch(e){warn(e.message)}
  }
  function change(values){changeFile(current,values)}
  useEffect(()=>{const strip=document.querySelector('.file-strip');if(strip)strip.scrollLeft=strip.querySelector('[aria-current=true]')?.offsetLeft||0},[current])
  return <div className="workbench" onKeyDown={e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s')e.preventDefault()
  }}>
    <nav>
      <button aria-label="Workspace explorer" title="Explorer" onClick={()=>{browse(false);showTree(!tree)}}>☰</button>
      <button aria-pressed={!project} onClick={()=>browse(false)}>My files</button>
      <button aria-pressed={project} onClick={()=>{form(false);browse(true)}}>Projects</button>
      <button aria-label="Integrated terminal" title="Terminal" aria-pressed={consoleOpen} onClick={()=>{browse(false);showConsole(!consoleOpen)}}>&gt;_</button>
      <button onClick={()=>{warn('');form(true)}}><Plus size={15}/>New file</button>
    </nav>
    {creating && <form onSubmit={submit}>
      <div><input autoFocus aria-label="File name" maxLength={68} placeholder="hello.py" value={name} onChange={e=>{type(e.target.value);warn('')}}/>
      <button>Create</button><button type="button" onClick={()=>form(false)}>Cancel</button></div>
      <small>{error || 'Choose a runtime by extension. Files disappear on refresh.'}</small>
      <div className="extensions">{Object.keys(types).map(ext=><button key={ext} type="button" title={types[ext]} onClick={()=>type((name.replace(/\.[^.]*$/,'')|| (ext==='java'?'Main':'example'))+'.'+ext)}>.{ext}</button>)}</div>
    </form>}
    {project?children:<>
      <div className="file-strip"><select aria-label="Temporary file explorer" value={current} onChange={e=>open(e.target.value)}>{files.filter(f=>!f.folder).map(f=><option key={f.name}>{f.name}</option>)}</select>{tabs.map(t=><div key={t}><button aria-current={t===current} title={t} onClick={()=>open(t)}>{leaf(t)}</button><button aria-label={'Close '+t} onClick={()=>closeTab(t)}>×</button></div>)}</div>
      {tree&&<Explorer launch={()=>showTree(false)}/>}
      {file?<Editor key={current} file={file} files={files} change={change} live={live} setLive={setLive}/>:<button onClick={()=>showTree(true)}>Browse workspace</button>}
      {consoleOpen&&<Console/>}
      <footer>Temporary files · Cleared on refresh</footer>
    </>}
  </div>
}

function Editor({file,files,change,live,setLive}) {
  const {mode,text,cells,markdown}=file
  const web=mode===html||mode==='JavaScript'
  const edit=cells=>change({cells})
  const [output,display]=useState({})
  const [busy,working]=useState(false)
  const [revision,reload]=useState(0)
  const host=useRef(), runtime=useRef(), active=useRef(), result=useRef()
  const remote=!!compilers[mode], notebook=mode===book, shell=shells.includes(mode)
  function reset(){
    active.current?.abort()
    runtime.current=null
    reload(n=>n+1)
    working(false)
    display({})
  }
  useEffect(()=>()=>active.current?.abort(),[])
  async function run(indices){
    if(busy)return
    const work=new AbortController()
    active.current=work
    working(true)
    const timer=setTimeout(()=>{
      if(work.signal.aborted)return
      reset()
      display({[indices[0]]:'Time limit reached. Session reset.'})
    },notebook?120000:30000)
    try {
      for(const i of indices){
        if(notebook&&markdown[i])continue
        const code=notebook?cells[i]:text
        let value
        if(remote)value=await compile(mode,code,work.signal)
        else if(mode===html){setLive(true);return}
        else {
          runtime.current ??=kernel(mode,host.current)
          const execute=await runtime.current
          if(work.signal.aborted)return
          value=await execute(code)
        }
        if(work.signal.aborted)return
        display(old=>({...old,[i]:shell?((old[i]||'')+'$ '+code+'\n'+value.trimEnd()+'\n').slice(-24000):value}))

      }
    } catch(error) {
      if(!work.signal.aborted)display({[indices[0]]:String(error)})
      runtime.current=null
    } finally {
      clearTimeout(timer)
      if(!work.signal.aborted)working(false)
      requestAnimationFrame(()=>{if(result.current)result.current.scrollTop=result.current.scrollHeight})
    }
  }
  const action=remote?(mode==='Solidity'?'Send & compile':'Send & run'):mode===html?'Preview':notebook?'Run all':'Run'
  return <div className="sb">
    <iframe hidden key={revision} ref={host} title="Isolated runtime" sandbox="allow-scripts" srcDoc={notebook?frameDoc.replace("connect-src 'none'","connect-src https://cdn.jsdelivr.net").replace("blob:; worker","blob: https://cdn.jsdelivr.net; worker"):frameDoc}/>
    <div className="sb-bar">
      <strong>{extension(file.name)==='css'?'CSS':mode}</strong>
      <button title="Reset runtime and output" aria-label="Reset runtime" onClick={reset}><RotateCcw/></button>
      {web&&<button aria-pressed={live} onClick={()=>setLive(!live)}>{live?'Hide live':'Live'}</button>}
      {!['Markdown','Text'].includes(mode)&&(busy?<button onClick={reset}><Square/> Stop</button>:<button className="sb-go" onClick={()=>run(notebook?cells.map((_,i)=>i):[0])}><Play/>{action}</button>)}
    </div>
    <div className="sb-page" key={mode}>
      <p>{remote?'Sends this code to Compiler Explorer (godbolt.org). Use public examples only. '+(mode==='Solidity'?'EVM assembly only. No deployment.':''):
        shell?'Local Bash practice · temporary files, no network or full OS. '+(mode==='Git Bash'?'Simulated Git supports init, status, add ., commit -m and log.':'Try pwd, ls, cat sales.csv or grep.'):
        notebook?'Pyodide · NumPy and pandas download on first run. Use chart(labels, values) for interactive bars.':
        web?'Live combines HTML, CSS and JavaScript in the same folder.':mode==='Text'||mode==='Markdown'?'Temporary document':
        mode==='SQL'?'Local SQLite · first 200 rows per result.':'Local worker · '+(mode==='Python'?'Skulpt Python subset. Use print() for output.':'Use console.log() for output.')}</p>
      {notebook&&<div className="sb-actions"><button onClick={()=>edit([...cells,''])}><Plus/> Cell</button>
        <button onClick={()=>change({cells:[...cells,'# Heading'],markdown:[...cells.map((_,i)=>!!markdown[i]),true]})}>Markdown</button>
        <button onClick={()=>download(cells,markdown)}><Download/> .ipynb</button></div>}
      {(notebook?cells:[text]).map((code,i)=><div key={i}>
        {notebook&&!markdown[i]&&<button disabled={busy} onClick={()=>run([i])}><Play/> Run cell {i+1}</button>}
        <Pad label={notebook?'Cell '+(i+1):mode+' code'} value={code} rows={shell?3:notebook?3:Math.min(12,Math.max(5,code.split('\n').length+1))}
          disabled={busy} onChange={e=>notebook?edit(cells.map((c,j)=>i===j?e.target.value:c)):change({text:e.target.value})}
          onKeyDown={e=>{if(!remote && e.key==='Enter' && (e.shiftKey||e.ctrlKey||e.metaKey)){e.preventDefault();run([i])}}}/>
        {(mode==='Markdown'||(notebook&&markdown[i]))?<Markdown text={code}/>:mode==='Text'?null:mode===html?null:
          <Result text={busy?(notebook?'Loading or running Python…':'Running…'):output[i]??'Output'}/>}
        {web&&live&&<Preview file={file} files={files}/>}
      </div>)}
      <small>Switching files restarts the runtime.</small>
    </div>
  </div>
}
