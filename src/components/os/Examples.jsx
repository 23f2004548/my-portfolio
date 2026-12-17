import { useState, useEffect, useRef } from 'react'
import { Play, X } from 'lucide-react'
import core from 'skulpt/dist/skulpt.min.js?url'
import stdlib from 'skulpt/dist/skulpt-stdlib.js?url'

const demos=[
  ['Python','Dish profit','Thalis sold',59,n=>`# Menu-sheet contribution in rupees
units = ${n}
profit = units * 220
print("Gross profit:", profit)
print("Ahead of Chicken Handi:", profit > 9675)`],
  ['JavaScript','Stock alerts','Reorder threshold',10,n=>`const stock = { rice: 12, curd: 4, oil: 10 }
const limit = ${n}
for (const [item, count] of Object.entries(stock)) {
  if (count < limit) console.log(item, count)
}
console.log("Stock check complete")`],
  ['Python','Quiz score','Correct answers out of 10',8,n=>`correct = ${n}
percent = correct * 10
print("Score:", percent, "%")
print("Pass" if percent >= 60 else "Try again")`],
  ['JavaScript','Target tracker','Sales target in rupees',160000,n=>`const sales = [160989, 141745, 171193]
const target = ${n}
const hits = sales.filter(value => value >= target)
console.log("Months on target:", hits.length)
console.log("Peak sales:", Math.max(...sales))`],
]
let runtime
async function python() {
  runtime ??= Promise.all([core,stdlib].map(async src=>{
    const response=await fetch(src)
    if(!response.ok) throw Error('Runtime unavailable')
    return response.text()
  })).catch(error=>{runtime=null;throw error})
  return (await runtime).join('\n;\n')
}

export default function Examples({close}) {
  const [id,choose]=useState(0)
  const [input,change]=useState('59')
  const [language,name,label,,source]=demos[id]
  const value=Number(input)
  const valid=input!=='' && Number.isInteger(value) && value>=0 && value<=(id===2?10:10000000)
  const code=source(valid?value:0)
  const [output,print]=useState('')
  const [busy,setBusy]=useState(false)
  const job=useRef()
  useEffect(()=>()=>job.current?.(),[])
  async function run() {
    if(!valid || busy)return
    setBusy(true)
    print('Running…')
    let worker,url,timer,done=false
    function finish(text) {
      if(done)return
      done=true
      worker?.terminate()
      if(url)URL.revokeObjectURL(url)
      clearTimeout(timer)
      if(text!==undefined){print(text);setBusy(false)}
    }
    job.current=()=>finish()
    timer=setTimeout(()=>finish('Run timed out. Try again.'),18000)
    try {
      // Only the four templates above and a bounded integer enter the worker.
      const script=language==='Python' ? (await python())+'\n;\n'+`
        let result = ""
        Sk.configure({output:s=>result+=s, __future__:Sk.python3,
          read:path=>Sk.builtinFiles.files[path]})
        Sk.importMainWithBody("main", false, ${JSON.stringify(code)}, false)
        postMessage(result)
      ` : `let result=""
        console.log=(...args)=>result+=args.join(" ")+"\\n"
        ${code}
        postMessage(result)`
      if(done)return
      url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
      worker=new Worker(url)
      worker.onmessage=e=>finish(e.data)
      worker.onerror=()=>finish('Could not run the example. Try again.')
    } catch { finish('Runtime unavailable. Check your connection and retry.') }
  }
  return <div className="examples">
    <div><b>Run examples</b><button aria-label="Return to source" onClick={close}><X size={18}/></button></div>
    <select aria-label="Choose coding example" disabled={busy} value={id} onChange={e=>{
      const next=Number(e.target.value)
      choose(next);change(String(demos[next][3]));print('')
    }}>{demos.map(([lang,title],i)=><option key={title} value={i}>{lang} · {title}</option>)}</select>
    <label>{label}<input type="number" min="0" max={id===2?10:10000000} disabled={busy} value={input} onChange={e=>{change(e.target.value);print('')}}/></label>
    {valid?<pre>{code}</pre>:<p>Enter a whole number from 0 to {id===2?10:'10,000,000'}.</p>}
    <button className="run-now" disabled={busy||!valid} onClick={run}><Play size={15}/>Run {language}</button>
    <small>OUTPUT · {name}</small>
    <pre role="status">{output || 'Change the input or run the example.'}</pre>
  </div>
}
