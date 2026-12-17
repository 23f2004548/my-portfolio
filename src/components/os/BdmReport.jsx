import { useState } from 'react'
import { ArrowUpDown, Globe2 } from 'lucide-react'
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

const tables = {
  sources: ['What I measured · August–October 2025',
    ['Source','Scope','Question'],
    ['Sales','703 orders','When and how did people buy?'],
    ['Inventory','October only','How long could stock last?'],
    ['Menu prices','42 dishes','What did each sale contribute?']],
  stock: ['October purchases and usage · PDF pp. 11–13',
    ['Ingredient','Bought','Used','Ratio'],
    ['Curd','32 L','4 L','8.00×'],
    ['Tomatoes','90 kg','20 kg','4.50×'],
    ['Paneer','34 kg','8.2 kg','4.15×']],
  menu: ['Selected dishes at menu-sheet prices · PDF pp. 14, 19',
    ['Dish','Units','Profit / unit','Profit'],
    ['Non-Veg Thali','59','₹220','₹12,980'],
    ['Chicken Handi 250 g','129','₹75','₹9,675'],
    ['Mushroom Dehati Full','61','₹150','₹9,150'],
    ['Mutton Handi 500 g','44','₹180','₹7,920'],
    ['Chicken Handi 500 g','43','₹165','₹7,095'],
    ['Egg Curry Full','78','₹90','₹7,020']],
  channels: ['Average order value by channel · PDF p. 15',
    ['Channel','Orders','Sales','Per bill'],
    ['Dine-in','505','₹4,14,374','₹820.54'],
    ['Takeaway','198','₹59,553','₹300.77']],
  plan: ['Proposed trials and measures · PDF pp. 17–20',
    ['By','Action','What I’d check'],
    ['Day 30','Prep before dinner and offer a quick side','Wait time and starter share'],
    ['Day 30','Set stock limits by ingredient','Discards and stockouts'],
    ['Day 60','Pilot Express Lunch','Lunch and daily profit'],
    ['Day 100','Test takeaway bundles','Profit after packaging'],
    ['Day 100','Feature thalis and small Handis','Profit per bill'],
    ['Day 100','Promote signature and vegetarian dishes','Dish mix and margin']],
}

const cards = [
  ['How much of sales remained after food cost?', '39.70% · ₹1,88,157 divided by ₹4,73,927, before overhead.'],
  ['Which three hours earned over half of sales?', '6–8:59 pm · ₹2,67,566 across the three months.'],
  ['How much curd did the kitchen buy for each litre used?', '8 litres · 32 bought ÷ 4 used. The gap signals risk.'],
  ['Why feature the Non-Veg Thali?', '59 sales × ₹220 earned ₹12,980, the largest dish contribution.'],
  ['How much more was a dine-in bill worth?', '₹519.77 more · ₹820.54 compared with ₹300.77.'],
  ['How would I judge the starter trial?', 'Beat the 19.8% baseline while protecting profit and main-course timing.'],
]

function Card({ pair, number }) {
  const [open, flip] = useState(false)
  return <button className="bd-flash" aria-pressed={open} onClick={()=>flip(!open)}>
    <span className="bd-kicker">0{number} / {open ? 'Answer' : 'Question'}</span>
    <strong>{pair[Number(open)]}</strong>
    <small>{open ? 'Show question' : 'Reveal answer'} ↻</small>
  </button>
}

export function BdmBlock({ block }) {
  if (block.cards) return <div className="bd-report bd-deck">
    {cards.map((pair,i)=><Card key={pair[0]} pair={pair} number={i+1}/>)}
  </div>
  if (block.table) {
    const [caption, headers, ...rows] = tables[block.table]
    return <div className="bd-report">
      <div className={'bd-table '+block.table} tabIndex={0} role="region" aria-label={caption}>
        <table>
          <caption>{caption}</caption>
          <thead><tr>{headers.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map(([label,...cells])=><tr key={cells.join()}>
            <th scope="row">{label}</th>{cells.map((v,i)=><td key={i}>{v}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  }
  const index = block.figure - 1
  const [name,page,note,...series] = figures[index]
  return <div className="bd-report" data-figure={block.figure} tabIndex={-1} role="group" aria-label={name}>
    <div className="bd-card">
      <div className="bd-kicker">Figure 1.{block.figure} · PDF page {page}</div>
      <h3>{name}</h3>
      {index===9 ? <Matrix/> : index===12 ? <Locations/> : <Bars key={index} index={index} series={series}/>}
      <p>{note}</p>
      {[9,13].includes(index) && <small>These figures use the menu price sheet. Twelve dishes have different prices in the sales records, which supply the summary revenue.</small>}
    </div>
  </div>
}

export default function BdmReport({ anchor, onFigure }) {
  return <div className="bd-report" role="region" aria-label="Handi Masters analysis">
    <div className="bd-kicker">Handi Masters · Varanasi · Aug–Oct 2025</div>
    <h2>Where could the kitchen earn more?</h2>
    <p>In three hours each evening, the restaurant made over half its sales. I proposed a short lunch menu, smaller deliveries of perishables and a four-week trial of quick starters during the Handi wait.</p>
    <dl>{[['Sales','₹4,73,927'],['Food cost','₹2,85,770'],['Gross profit','₹1,88,157'],['Gross margin','39.70%']].map(([label,value])=>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="bd-nav" ref={anchor}>
      <select aria-label="Report figure" value="" onChange={e=>onFigure(Number(e.target.value))}>
        <option value="" disabled>Jump to any of the 14 figures</option>
        {figures.map(([label],i)=><option key={label} value={i+1}>1.{i+1} · {label}</option>)}
      </select>
    </div>
  </div>
}
