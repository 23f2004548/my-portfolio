import { useState } from 'react'
import { BookOpen, ChartColumn, SlidersHorizontal, Sparkles, Database, ArrowRight, Play, RotateCcw, ArrowUpRight } from 'lucide-react'
import initSqlJs from 'sql.js'
import wasm from 'sql.js/dist/sql-wasm.wasm?url'
import { fields, filterSales, summarize, money, project, queries, runQuery } from './bdmEngine'
import { answer } from './bdmAnswers'
import { figures } from './bdmData'
import './bdmTools.css'

const tabs = [['Brief',BookOpen],['Dashboard',ChartColumn],['What if',SlidersHorizontal],['Ask AI',Sparkles],['SQL lab',Database]]
const dimensions = {month:'Month',weekday:'Weekday',channel:'Order type',dish:'Dish'}
const empty = [0,0,0]
const difference = n => (n>0?'+':'')+n+'%'
const pct = (v,total) => total ? (100*v/total).toFixed(1)+'%' : '—'

function Brief({figure,chapter,open}) {
  return <>
    <div className="bt-kicker">Executive summary · 1 minute</div>
    <h3>How could seven tables earn more?</h3>
    <p>I analysed 703 bills, October inventory and 42 dishes at Handi Masters. Sales of ₹4,73,927 left ₹1,88,157 after food costs, a 39.70% gross margin. I found three opportunities to protect that margin.</p>
    <div className="bt-insights">
      {[
        ['56.5%','Dinner rush','Three hours drove over half of sales. Prepare before dinner and trial a short lunch menu.',2],
        ['8×','Curd purchases','The kitchen bought 32 litres and used four. Order smaller batches and log actual discards.',9],
        ['₹12,980','Thali profit','Just 59 Non-Veg Thalis earned more than 129 small Chicken Handis at menu prices. Give the thali more space.',14],
      ].map(([n,label,detail,id])=><button key={label} onClick={()=>figure(id)}>
        <span>{label}<ArrowUpRight size={16}/></span><strong>{n}</strong>{detail}
      </button>)}
    </div>
    <p>I proposed a 100-day trial. I’d track daily profit, stockouts and main-course wait times before expanding. The trial has no measured results yet.</p>
    <div className="bt-row"><button className="bt-action" onClick={()=>open(1)}>Explore sales <ArrowRight/></button>
    <button onClick={()=>chapter(0)}>Read the full story <BookOpen/></button></div>
  </>
}

function Dashboard({filters,update,base,open}) {
  const [group,groupBy]=useState('month')
  const [metric,measure]=useState('revenue')
  const rows=fields[group].filter(v=>!filters[group] || filters[group]===v)
    .map(value=>({value,...summarize(filterSales({...filters,[group]:value}))}))
  if(group==='dish') rows.sort((a,b)=>b[metric]-a[metric])
  const max=Math.max(...rows.map(r=>r[metric]),1)
  return <>
    <div className="bt-kicker">Recorded sales · August – October 2025</div>
    <h3>Sales dashboard</h3>
    <div className="bt-filters">
      {Object.entries(fields).map(([key,options])=><label key={key}>{dimensions[key]}
        <select value={filters[key] || ''} onChange={e=>update({...filters,[key]:e.target.value})}>
          <option value="">All</option>{options.map(v=><option key={v}>{v}</option>)}
        </select>
      </label>)}
    </div>
    <div className="bt-row">
      <button onClick={()=>update({})}><RotateCcw/> Reset filters</button>
      <button className="bt-action" disabled={!base.orders} onClick={()=>open(2)}>Model this selection <ArrowRight/></button>
    </div>
    {base.orders ? <>
      <dl aria-live="polite">{[['Sales',money(base.revenue)],['Unique bills',base.orders],['Units sold',base.units],['Gross profit',money(base.profit)]].map(([label,v])=>
        <div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>
      <div className="bt-split">
        <select aria-label="Dashboard metric" value={metric} onChange={e=>measure(e.target.value)}>
          <option value="revenue">Sales</option><option value="profit">Gross profit</option>
          <option value="orders">Bills</option><option value="units">Units sold</option>
        </select>
        <select aria-label="Group results by" value={group} onChange={e=>groupBy(e.target.value)}>
          {Object.entries(dimensions).map(([k,label])=><option value={k} key={k}>By {label.toLowerCase()}</option>)}
        </select>
      </div>
      <div className="bt-bars">{rows.map(r=><button key={r.value} aria-pressed={filters[group]===r.value}
        onClick={()=>update({...filters,[group]:filters[group]===r.value?'':r.value})}>
        <span>{r.value}</span><i><em style={{width:r[metric]/max*100+'%'}}/></i>
        <b>{['orders','units'].includes(metric)?r[metric]:money(r[metric])}</b>
      </button>)}</div>
      <small>Select a bar to filter. Select again to clear. A bill can include several dishes. Dish sales include only the matching lines. Gross profit uses recorded prices less menu-sheet food costs.</small>
    </> : <p role="status">No bills match these filters. Try another dish or reset the filters.</p>}
  </>
}

function Simulator({base,filters,open,changes,adjust}) {
  const estimate=project(base,changes)
  const delta=estimate.profit-base.profit
  const high=Math.max(1,Math.abs(estimate.profit),base.profit)
  return <>
    <div className="bt-kicker">Scenario · Projections only</div>
    <h3>What happens to gross profit?</h3>
    <div className="bt-row"><button onClick={()=>open(1)}>{Object.values(filters).filter(Boolean).join(' · ') || 'All sales'} · Change filters</button></div>
    {!base.orders ? <p>No orders to model. Change the dashboard filters.</p> : <>
      <div className="bt-simulation">
        <div>{['Selling price','Food cost per unit','Order volume'].map((label,i)=>
          <label key={label}>{label} <output>{difference(changes[i])}</output>
            <input aria-label={label} type="range" min={-30} max={30} step={1} value={changes[i]}
              onChange={e=>adjust(changes.map((v,j)=>i===j?Number(e.target.value):v))}/>
          </label>)}
          <div className="bt-row"><button onClick={()=>adjust([0,10,0])}>Food cost +10%</button><button onClick={()=>adjust(empty)}><RotateCcw/> Reset</button></div>
        </div>
        <div className="bt-result" aria-live="polite">
          <small>Projected gross profit</small>
          <strong>{money(estimate.profit)}</strong>
          <span>{delta===0?'Same as recorded':money(Math.abs(delta))+(delta>0?' more':' less')}</span>
          {[['Recorded',base],['Projected',estimate]].map(([name,row])=><div key={name}>
            {name} · {money(row.profit)}
            <i><em style={{width:Math.abs(row.profit)/high*100+'%',background:row.profit<0?'#a63d39':undefined}}/></i>
          </div>)}
        </div>
      </div>
      <p>{estimate.orders} bills · {money(estimate.revenue)} sales · {money(estimate.cost)} food costs · {pct(estimate.profit,estimate.revenue)} gross margin</p>
      <small>For the selected period, I scale sales and food costs by the projected whole bill count, then apply the two price changes separately. The basket mix stays fixed. Demand changes only with the volume slider. Overhead is excluded.</small>
    </>}
  </>
}

function Ask({figure,chapter,seeSales}) {
  const [input,type]=useState('')
  const [reply,setReply]=useState(null)
  function ask(q) {
    if(!q.trim()) return
    setReply([q.trim(),...answer(q.trim())])
    type('')
  }
  const [question,id,text,filters]=reply || []
  return <>
    <div className="bt-kicker">Ask AI · Report Q&A</div>
    <h3>What would you like to know?</h3>
    <form onSubmit={e=>{e.preventDefault();ask(input)}}>
      <input aria-label="Ask about the restaurant" maxLength={240} placeholder="Ask about sales, stock or the menu…" value={input} onChange={e=>type(e.target.value)}/>
      <button className="bt-action" disabled={!input.trim()}>Ask <ArrowRight/></button>
    </form>
    <div className="bt-row">{['Why buy less curd?','What were October sales?','Which dish made the most profit?','What did you recommend?'].map(q=>
      <button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
    {reply && <div className="bt-response" role="status">
      <b>{question}</b><p>{text}</p>
      <div className="bt-row">
        {id>0 && <button onClick={()=>figure(id)}>Figure 1.{id} · PDF p. {figures[id-1][1]} <ArrowUpRight/></button>}
        {id<0 && <button onClick={()=>chapter(-id-1)}>Read section {-id} <ArrowUpRight/></button>}
        {id===0 && <button onClick={()=>seeSales(filters)}>Check the sales data <ArrowRight/></button>}
      </div>
    </div>}
    <small>A local text classifier matches your question to report answers. Sales lookups use the workbook. It can miss context, so check the linked evidence. Questions stay on this device.</small>
  </>
}

function Lab() {
  const [key,change]=useState(Object.keys(queries)[0])
  const [result,display]=useState(null)
  const [status,setStatus]=useState('')
  const [page,turn]=useState(0)
  const limit=8
  async function run() {
    setStatus('Running…')
    display(null)
    turn(0)
    try {
      const SQL=await initSqlJs({locateFile:()=>wasm})
      display(runQuery(SQL,key))
      setStatus('')
    } catch {
      setStatus('SQLite could not load. Reconnect and run the query again.')
    }
  }
  return <>
    <div className="bt-kicker">Data lab · SQLite</div>
    <h3>Query the restaurant records</h3>
    <p>Explore two grouped tables. <b>totals</b> has 42 month, weekday and channel combinations. <b>sales</b> splits them into 947 dish rows. Use totals to count unique bills across dishes.</p>
    <select aria-label="SQL query" disabled={status==='Running…'} value={key} onChange={e=>{change(e.target.value);display(null);setStatus('')}}>
      {Object.keys(queries).map(q=><option key={q}>{q}</option>)}
    </select>
    <pre><code>{queries[key]}</code></pre>
    <div className="bt-row"><button className="bt-action" disabled={status==='Running…'} onClick={run}><Play/> Run SQL</button>
      <small role="status">{status || (result?result.values.length+' rows · Amounts in ₹':'Read-only · Runs on your device')}</small></div>
    {result && <>
      <div className="bd-table" tabIndex={0} role="region" aria-label="SQL results">
        <table><thead><tr>{result.columns.map(v=><th scope="col" key={v}>{v}</th>)}</tr></thead>
          <tbody>{result.values.slice(page*limit,(page+1)*limit).map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {result.values.length>limit && <div className="bt-row"><button disabled={!page} onClick={()=>turn(page-1)}>Previous</button>
        {page+1} / {Math.ceil(result.values.length/limit)}
        <button disabled={(page+1)*limit>=result.values.length} onClick={()=>turn(page+1)}>Next</button></div>}
      <small>Recorded sales can differ from menu prices in Figure 1.14. Cost uses menu-sheet unit costs multiplied by quantities sold.</small>
    </>}
  </>
}

export default function BdmTools({anchor,figure,chapter}) {
  const [tab,open]=useState(0)
  const [filters,update]=useState({})
  const [changes,adjust]=useState(empty)
  const base=summarize(filterSales(filters))
  return <div className="bt" ref={anchor}>
    <div className="bt-nav" role="group" aria-label="Case study tools">
      {tabs.map(([name,Icon],i)=><button key={name} aria-pressed={i===tab} onClick={()=>open(i)}><Icon/>{name}</button>)}
    </div>
    <div className="bt-pane">
      {tab===0 && <Brief {...{figure,chapter,open}}/>}
      {tab===1 && <Dashboard {...{filters,update,base,open}}/>}
      {tab===2 && <Simulator {...{base,filters,open,changes,adjust}}/>}
      {tab===3 && <Ask {...{figure,chapter}} seeSales={f=>{update(f);open(1)}}/>}
      {tab===4 && <Lab/>}
    </div>
  </div>
}
