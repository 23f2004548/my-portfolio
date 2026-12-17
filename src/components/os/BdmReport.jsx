import { useState } from 'react'
import { ChevronLeft, ChevronRight, ArrowUpDown, Globe2 } from 'lucide-react'
import { figures, menu } from './bdmData'
import './bdm.css'

const money = v => '₹' + v.toLocaleString('en-IN')
const colors = { Star:'#60deba', Puzzle:'#94acf9', Dog:'#fa8490', Plowhorse:'#ffb574' }
const focus = (set, i) => ({
  onClick: () => set(i),
  onFocus: () => set(i),
  onMouseEnter: () => set(i),
})
function Bars({ index, series }) {
  const [selected, select] = useState(0)
  const [rank, toggle] = useState(false)
  const {labels, values, unit} = series[selected]
  const [point, pick] = useState(null)
  const max = Math.max(...values)
  const active = point ?? values.indexOf(max)
  const scale = [140,100000,100,100000][index] || (unit === '%' && max <= 100 ? 100 : max || 1)
  const fmt = value => unit === '₹' ? money(value) : value + unit
  const rows = labels.map((_,i)=>i)
  if (rank) rows.sort((a,b)=>values[b]-values[a])
  const columns = index < 4
  const payment = index === 11
  const total = values.reduce((a,b)=>a+b,0)
  const share = v => (v / total * 100).toFixed(1) + '%'
  return <>
    <div className="bd-controls">
      {series.length > 1 && series.map(({label},i)=>
        <button key={label} aria-pressed={selected===i} onClick={()=>{select(i);pick(null);toggle(false)}}>{label}</button>)}
      {!payment && <button aria-pressed={rank} onClick={()=>toggle(!rank)}><ArrowUpDown size={14}/> Rank by value</button>}
    </div>
    <div className="bd-detail" aria-live="polite">
      <b>{labels[active]}</b><strong>{fmt(values[active])}{payment && ' · '+share(values[active])}</strong>
    </div>
    {columns ? <div className="bd-columns">
      {[0,1,2,3,4].map(tick=><small key={tick} style={{bottom:tick*25+'%'}}>
        {unit==='₹' ? '₹'+tick*25+'k' : scale*tick/4}
      </small>)}
      {rows.map(i=><button key={i} {...focus(pick,i)} aria-pressed={i===active} aria-label={labels[i]+' · '+fmt(values[i])}>
        <i style={{height:values[i]/scale*100+'%'}}/><span>{labels[i].slice(0,index<2?2:3)}</span>
      </button>)}
    </div> : <>
      {payment && <div className="bd-stack">{rows.map(i=><button key={i} {...focus(pick,i)}
        aria-label={labels[i]+' '+share(values[i])} style={{width:share(values[i]),background:Object.values(colors)[i]}} />)}</div>}
      <div className="bd-rows">{rows.map(i=>
        <button key={i} {...focus(pick,i)} aria-pressed={i===active}>
          <span>{labels[i]}</span>
          <span className="bd-track"><i style={{width:values[i]/scale*100+'%',background:payment?Object.values(colors)[i]:undefined}}/>
            {index===8 && <em style={{left:100/scale+'%'}}/>}</span>
          <b>{fmt(values[i])}</b>
        </button>)}</div>
    </>}
    <small>{columns && index<2 ? 'Hour of day (24 h) · ' : ''}Select a bar to inspect its value.</small>
  </>
}

function Matrix() {
  const [group, filter] = useState('All')
  const [dish, pick] = useState(menu.find(d=>d.name==='Non-Veg Thali'))
  const visible = menu.filter(d=>group==='All'||group===d.group)
  return <>
    <div className="bd-controls">{['All',...Object.keys(colors)].map(k=>
      <button key={k} style={{color:colors[k]}} aria-pressed={group===k} onClick={()=>{
        filter(k)
        if(k!=='All') pick(menu.find(d=>d.group===k))
      }}>{k}</button>)}</div>
    <select aria-label="Inspect a dish" value={dish.name} onChange={e=>pick(menu.find(d=>d.name===e.target.value))}>
      {visible.map(d=><option key={d.name}>{d.name}</option>)}
    </select>
    <div className="bd-detail"><b style={{color:colors[dish.group]}}>{dish.group} · {dish.units} sold</b>
      <strong>{money(dish.margin)} / unit</strong></div>
    <small>Gross profit per unit (₹)</small>
    <div className="bd-plot">
      {[0,60,120,180,240].map(y=><span key={y} style={{bottom:y/240*100+'%'}}>{y}</span>)}
      {[30,60,90,120,150,180].map(x=><small key={x} style={{left:(x-30)/150*100+'%'}}>{x}</small>)}
      <i/><em/>
      {visible.map(d=><button key={d.name} aria-label={d.name+' · '+d.units+' sold · '+money(d.margin)+' per unit'}
        aria-pressed={d===dish} {...focus(pick,d)}
        style={{left:(d.units-30)/150*100+'%',bottom:d.margin/240*100+'%',background:colors[d.group]}}/>)}
    </div>
    <small>Units sold · Select a dish above to inspect overlapping points.</small>
  </>
}

function Locations() {
  const [near, setNear] = useState(false)
  const page = JSON.parse(document.getElementById('library-data')?.textContent || '{}')['bdm-17.webp']
  return <>
    <div className="bd-controls">
      <button aria-pressed={!near} onClick={()=>setNear(false)}><Globe2 size={14}/> Kalika</button>
      <button aria-pressed={near} onClick={()=>setNear(true)}>Khana Khazana</button>
    </div>
    <div className="bd-map" style={{aspectRatio:near?'201/141':'176/140'}}><img src={page || './library/bdm-17.webp'} alt={near?'Khana Khazana across Chunar Road':'Route from The Rasoi to Kalika'}
      style={near ? {width:'239.3%',left:'-124.4%',top:'-27%'} : {width:'273.3%',left:'-33.5%',top:'-21.4%'}}/></div>
    <small>{near?'Across Chunar Road':'1.1 km by road'} · Google Maps, reproduced in the report</small>
  </>
}

export default function BdmReport({ anchor }) {
  const [index, set] = useState(0)
  const [name,page,note,...series] = figures[index]
  const change = delta => set((index+delta+figures.length)%figures.length)
  return <div className="bd-report" role="region" aria-label="Handi Masters analysis">
    <div className="bd-kicker">Handi Masters · Varanasi · Aug–Oct 2025</div>
    <h2>Project summary</h2>
    <p>I compared 703 orders with October stock records and the cost of 42 dishes. Dinner peaked at 7 pm, when the restaurant served 135 unique customers. Meanwhile, the kitchen bought eight times as much curd as it used.</p>
    <p>I proposed a noon–4 pm lunch trial, smaller purchases of perishables and quick starters during the Handi wait. I’d track lunch profit, stock coverage and starter sales to see which changes work.</p>
    <dl>{[['Sales','₹4,73,927'],['Food cost','₹2,85,770'],['Gross profit','₹1,88,157'],['Gross margin','39.70%']].map(([label,value])=>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="bd-card" ref={anchor}>
      <div className="bd-kicker">Figure 1.{index+1} of 14 · PDF page {page}</div>
      <div className="bd-nav">
        <button aria-label="Previous figure" onClick={()=>change(-1)}><ChevronLeft/></button>
        <select aria-label="Report figure" value={index} onChange={e=>set(Number(e.target.value))}>
          {figures.map(([label],i)=><option key={label} value={i}>{i+1}. {label}</option>)}
        </select>
        <button aria-label="Next figure" onClick={()=>change(1)}><ChevronRight/></button>
      </div>
      <h3>{name}</h3>
      {index===9 ? <Matrix/> : index===12 ? <Locations/> : <Bars key={index} index={index} series={series}/>}
      <p>{note}</p>
      {[9,13].includes(index) && <small>These figures use the menu price sheet. Twelve dishes have different prices in the sales records, which supply the summary revenue.</small>}
    </div>
  </div>
}
