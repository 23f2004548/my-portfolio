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
export default function Sandbox({initialMode}) {
  const [mode,select]=useState(initialMode||'Python')
  const [drafts,save]=useState(starters)
  const [cells,edit]=useState(initial)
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
        const code=notebook?cells[i]:drafts[mode]
        let value
        if(remote)value=await compile(mode,code,work.signal)
        else if(mode===html)value=code
        else {
          runtime.current ??=kernel(mode,host.current)
          const execute=await runtime.current
          if(work.signal.aborted)return
          value=await execute(code)
        }
        if(work.signal.aborted)return
        display(old=>({...old,[i]:shell?((old[i]||'')+'$ '+code+'\n'+value.trimEnd()+'\n').slice(-24000):value}))
        if(shell)save(old=>({...old,[mode]:''}))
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
      <select aria-label="Sandbox environment" value={mode} onChange={e=>{reset();select(e.target.value)}}>
        {[book,...Object.keys(starters)].map(m=><option key={m}>{m}</option>)}
      </select>
      <button title="Reset runtime and output" aria-label="Reset runtime" onClick={reset}><RotateCcw/></button>
      {busy?<button onClick={reset}><Square/> Stop</button>:<button className="sb-go" onClick={()=>run(notebook?cells.map((_,i)=>i):[0])}><Play/>{action}</button>}
    </div>
    <div className="sb-page" key={mode}>
      <p>{remote?'Sends this code to Compiler Explorer (godbolt.org). Use public examples only. '+(mode==='Solidity'?'EVM assembly only. No deployment.':''):
        shell?'Local Bash practice · temporary files, no network or full OS. '+(mode==='Git Bash'?'Simulated Git supports init, status, add ., commit -m and log.':'Try pwd, ls, cat sales.csv or grep.'):
        notebook?'Python cells share variables. Run in order or use Shift + Enter. Export to open in Jupyter.':
        mode===html?'Isolated HTML and CSS preview · scripts and external resources disabled.':
        mode==='SQL'?'Local SQLite · first 200 rows per result.':'Local worker · '+(mode==='Python'?'Skulpt Python subset. Use print() for output.':'Use console.log() for output.')}</p>
      {notebook&&<div className="sb-actions"><button onClick={()=>edit([...cells,''])}><Plus/> Cell</button>
        <button onClick={()=>download(cells)}><Download/> .ipynb</button></div>}
      {(notebook?cells:[drafts[mode]]).map((code,i)=><div key={i}>
        {notebook&&<button disabled={busy} onClick={()=>run([i])}><Play/> Run cell {i+1}</button>}
        <textarea spellCheck={false} aria-label={notebook?'Cell '+(i+1):mode+' code'} value={code} rows={shell?2:notebook?3:Math.min(12,Math.max(5,code.split('\n').length+1))}
          disabled={busy} onChange={e=>notebook?edit(cells.map((c,j)=>i===j?e.target.value:c)):save({...drafts,[mode]:e.target.value})}
          onKeyDown={e=>{if(!remote && e.key==='Enter' && (e.shiftKey||shell&&!e.ctrlKey)){e.preventDefault();run([i])}}}/>
        {mode===html ? output[i]!==undefined&&<iframe title="Web preview" sandbox="" srcDoc={policy+output[i]}/> :
          <pre ref={result} role="status">{output[i]??(busy?'Running…':'Output')}</pre>}
      </div>)}
      <small>Switching environments resets execution. Drafts last until the app closes.</small>
    </div>
  </div>
}
