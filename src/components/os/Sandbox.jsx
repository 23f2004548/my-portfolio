import { useEffect, useRef, useState } from 'react'
import { Play, Square, RotateCcw, Plus, Download } from 'lucide-react'
import { starters, shells, compilers, compile, kernel, frameDoc } from './sandboxEngine'
import './sandbox.css'

const book='Jupyter-style notebook'
const html='HTML / CSS'
const initial=['sales = [160989, 141745, 171193]\nprint(sum(sales))','print("Best month:", max(sales))']
const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">'
function download(cells){
  const data={nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3',language:'python'}},
    cells:cells.map(source=>({cell_type:'code',metadata:{},source,outputs:[],execution_count:null}))}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.download='portfolio.ipynb'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const types={py:'Python',js:'JavaScript',html,css:html,ipynb:book,sql:'SQL',java:'Java',rs:'Rust',c:'C',cpp:'C++',sol:'Solidity',sh:'Ubuntu',bash:'Git Bash',kali:'Kali'}
const extension=name=>name.split('.').pop().toLowerCase()
const session={files:[{name:'main.py',mode:'Python',text:starters.Python}],current:'main.py'}

export default function Workbench({source,children}) {
  const [project,browse]=useState(source)
  const [files,list]=useState(session.files)
  const [current,select]=useState(session.current)
  const [creating,form]=useState(false)
  const [name,type]=useState('')
  const [error,warn]=useState('')
  const file=files.find(f=>f.name===current)
  function open(next){
    session.current=next
    select(next)
    browse(false)
    form(false)
  }
  function create(e){
    e.preventDefault()
    const filename=name.trim(),ext=extension(filename)
    if(!/^[\w-][\w .-]*\.\w+$/.test(filename)||!Object.hasOwn(types,ext))return warn('Use a filename with a supported extension.')
    if(files.some(f=>f.name.toLowerCase()===filename.toLowerCase()))return warn('That file already exists.')
    const mode=types[ext]
    const text=ext==='css'?'body { background: lavender; color: midnightblue; }':mode===book?'':starters[mode]
    session.files=[...files,{name:filename,mode,text,cells:[...initial]}]
    list(session.files)
    open(filename)
    type('')
  }
  function change(values){
    session.files=files.map(f=>f===file?{...f,...values}:f)
    list(session.files)
  }
  useEffect(()=>{const strip=document.querySelector('.file-strip');if(strip)strip.scrollLeft=strip.querySelector('[aria-current=true]')?.offsetLeft||0},[current])
  return <div className="workbench" onKeyDown={e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s')e.preventDefault()
  }}>
    <nav>
      <button aria-pressed={!project} onClick={()=>browse(false)}>My files</button>
      <button aria-pressed={project} onClick={()=>{form(false);browse(true)}}>Projects</button>
      <button onClick={()=>{warn('');form(true)}}><Plus size={15}/>New file</button>
    </nav>
    {creating && <form onSubmit={create}>
      <div><input autoFocus aria-label="File name" maxLength={68} placeholder="hello.py" value={name} onChange={e=>{type(e.target.value);warn('')}}/>
      <button>Create</button><button type="button" onClick={()=>form(false)}>Cancel</button></div>
      <small>{error || 'Choose a runtime by extension. Files disappear on refresh.'}</small>
      <div className="extensions">{Object.keys(types).map(ext=><button key={ext} type="button" title={types[ext]} onClick={()=>type((name.replace(/\.[^.]*$/,'')|| (ext==='java'?'Main':'example'))+'.'+ext)}>.{ext}</button>)}</div>
    </form>}
    {project?children:<>
      <div className="file-strip"><select aria-label="Temporary file explorer" value={current} onChange={e=>open(e.target.value)}>{files.map(f=><option key={f.name}>{f.name}</option>)}</select>{files.map(f=><button key={f.name} aria-current={f===file} onClick={()=>open(f.name)}>{f.name}</button>)}</div>
      <Editor key={current} file={file} files={files} change={change}/>
      <footer>Temporary files · Cleared on refresh</footer>
    </>}
  </div>
}

function Editor({file,files,change}) {
  const {mode,text,cells}=file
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
    },30000)
    try {
      for(const i of indices){
        const code=notebook?cells[i]:text
        let value
        if(remote)value=await compile(mode,code,work.signal)
        else if(mode===html){
          const page=files.find(f=>extension(f.name)==='html')?.text || '<h1>CSS preview</h1><p>Style this paragraph.</p>'
          value=extension(file.name)==='css'?page+'<style>'+code+'</style>':code+files.filter(f=>extension(f.name)==='css').map(f=>'<style>'+f.text+'</style>').join('')
        }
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
    <iframe hidden key={revision} ref={host} title="Isolated runtime" sandbox="allow-scripts" srcDoc={frameDoc}/>
    <div className="sb-bar">
      <strong>{extension(file.name)==='css'?'CSS':mode}</strong>
      <button title="Reset runtime and output" aria-label="Reset runtime" onClick={reset}><RotateCcw/></button>
      {busy?<button onClick={reset}><Square/> Stop</button>:<button className="sb-go" onClick={()=>run(notebook?cells.map((_,i)=>i):[0])}><Play/>{action}</button>}
    </div>
    <div className="sb-page" key={mode}>
      <p>{remote?'Sends this code to Compiler Explorer (godbolt.org). Use public examples only. '+(mode==='Solidity'?'EVM assembly only. No deployment.':''):
        shell?'Local Bash practice · temporary files, no network or full OS. '+(mode==='Git Bash'?'Simulated Git supports init, status, add ., commit -m and log.':'Try pwd, ls, cat sales.csv or grep.'):
        notebook?'Python cells share variables. Run in order or use Shift + Enter. Export to open in Jupyter.':
        mode===html?'HTML previews include all CSS files. CSS previews use the first HTML file. Scripts and external resources are disabled.':
        mode==='SQL'?'Local SQLite · first 200 rows per result.':'Local worker · '+(mode==='Python'?'Skulpt Python subset. Use print() for output.':'Use console.log() for output.')}</p>
      {notebook&&<div className="sb-actions"><button onClick={()=>edit([...cells,''])}><Plus/> Cell</button>
        <button onClick={()=>download(cells)}><Download/> .ipynb</button></div>}
      {(notebook?cells:[text]).map((code,i)=><div key={i}>
        {notebook&&<button disabled={busy} onClick={()=>run([i])}><Play/> Run cell {i+1}</button>}
        <textarea spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label={notebook?'Cell '+(i+1):mode+' code'} value={code} rows={shell?3:notebook?3:Math.min(12,Math.max(5,code.split('\n').length+1))}
          disabled={busy} onChange={e=>notebook?edit(cells.map((c,j)=>i===j?e.target.value:c)):change({text:e.target.value})}
          onKeyDown={e=>{if(!remote && e.key==='Enter' && (e.shiftKey||e.ctrlKey||e.metaKey)){e.preventDefault();run([i])}}}/>
        {mode===html ? output[i]!==undefined&&<iframe title="Web preview" sandbox="" srcDoc={policy+output[i]}/> :
          <pre ref={result} role="status">{output[i]??(busy?'Running…':'Output')}</pre>}
      </div>)}
      <small>Switching files restarts the runtime.</small>
    </div>
  </div>
}
