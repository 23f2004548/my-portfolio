import { useEffect, useState, useLayoutEffect, useRef } from 'react'
import {
  Wifi,
  BatteryFull,
  Search,
  Sun, Moon, NotebookPen,
  Terminal,
  FileText,
  Github,
  Linkedin,
  Twitter,
  UserRound,
  Users,
  Globe,
  X,
} from 'lucide-react'
import AppWindow from './AppWindow'
import Social from './Social'
import FinderApp from './FinderApp'
import {lazy,Suspense} from 'react'
import {warm} from './media'
const loadReader=()=>import('./ProjectReader')
const ProjectReader=lazy(loadReader)
import TerminalApp from './TerminalApp'
import { CodeMark, PdfMark, Viewer } from './Viewers'
import { themes } from '../../portfolioData'
import './visitors.css'

const liveSite = location.hostname === 'satyam-kumar-3d-portfolio.vercel.app'
let latest
let pending
async function loadStats() {
  const date = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10)
  const record = navigator.cookieEnabled && latest?.days.at(-1).date !== date
  const response = await fetch('/api/visitors', {
    signal: AbortSignal.timeout(10000),
    ...(record ? { method: 'POST', headers: { 'X-Portfolio-Visit': '1' } } : {}),
  })
  if (!response.ok) throw new Error('Counter unavailable')
  const data = await response.json()
  if (!Number.isSafeInteger(data.count) || data.days?.length !== 7) throw new Error('Invalid stats')
  if (!latest || data.count > latest.count ||
      (data.count === latest.count && (data.days[6].date > latest.days[6].date ||
       (data.days[6].date === latest.days[6].date && data.days[6].visitors >= latest.days[6].visitors)))) {
    latest = data
  }
  return latest
}

function refreshStats() {
  if (!pending) {
    pending = (navigator.locks ? navigator.locks.request('portfolio-visit', loadStats) : loadStats())
      .finally(() => { pending = null })
  }
  return pending
}

const number = n => n.toLocaleString('en-IN')
const flags = import.meta.glob('/node_modules/country-flag-icons/3x2/*.svg', {
  eager: true, query: '?url&no-inline', import: 'default',
})
const regions = new Intl.DisplayNames(['en'], { type: 'region' })

function VisitorCountries({ count, countries = {} }) {
  const rows = Object.entries(countries).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
  const unknown = count - rows.reduce((sum, [, value]) => sum + value, 0)
  if (unknown > 0) rows.push(['', unknown])
  return (
    <div className="visitor-countries">
      <div className="visit-heading"><strong>Countries</strong><small>All time</small></div>
      <ul aria-label="Visitors by country">
        {rows.map(([code, value]) => (
          <li key={code || 'unknown'}>
            {code ? <img src={flags['/node_modules/country-flag-icons/3x2/' + code + '.svg']}
              alt="" width="21" height="14" /> : <Globe aria-hidden="true" />}
            <span>{code ? regions.of(code) : 'Unknown'}</span>
            <b>{number(value)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

let presenceRequest
async function checkIn() {
  const response = await fetch('/api/visitors', {
    method: 'POST',
    headers: { 'X-Portfolio-Visit': '1', 'X-Portfolio-Presence': '1' },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('Presence unavailable')
  const { online } = await response.json()
  if (!Number.isSafeInteger(online) || online < 0) throw new Error('Invalid presence')
  return online
}

function useOnline(open) {
  const [online, setOnline] = useState(null)
  useEffect(() => {
    if (!navigator.cookieEnabled || !liveSite) return
    let active = true
    let timer
    function refresh() {
      clearTimeout(timer)
      if (document.hidden) {
        setOnline(null)
        return
      }
      // Serialize initial cookie assignment across tabs and share in-flight requests on remount.
      presenceRequest ??= (navigator.locks ? navigator.locks.request('portfolio-presence', checkIn) : checkIn())
        .finally(() => { presenceRequest = null })
      presenceRequest.catch(() => null).then(value => {
        if (!active || document.hidden) return
        setOnline(value)
        timer = setTimeout(refresh, open || value === null ? 15000 : 45000)
      })
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [open])
  return online
}

function VisitorTotal({publish,open,setOpen}) {
  const [stats, setStats] = useState(latest)
  const [failed, setFailed] = useState(false)
  const online = useOnline(open)
  useEffect(()=>publish({stats,online}),[stats,online,publish])
  const root = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (!liveSite) return
    let active = true
    let timer
    function refresh() {
      clearTimeout(timer)
      if (!document.hidden) refreshStats().then(value => {
        if (!active) return
        setStats(value)
        setFailed(false)
        timer = setTimeout(refresh, 60000)
      }).catch(() => {
        if (!active) return
        setFailed(true)
        timer = setTimeout(refresh, 10000)
      })
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      active = false
      clearTimeout(timer)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (!open) return
    function outside(e) {
      if (!root.current?.contains(e.target)) setOpen(false)
    }
    function escape(e) {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      close()
    }
    document.addEventListener('pointerdown', outside, true)
    window.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('keydown', escape, true)
    }
  }, [open])
  const { count, days = [] } = stats || {}
  const total = stats ? number(count) : '—'
  const liveText = online === null ? '— online' : number(online) + ' online'
  const totalText = count === 1 ? 'visitor' : 'visitors'
  const max = Math.max(1, ...days.map(day => day.visitors ?? 0))
  return (
    <div ref={root} className="visitor-menu">
      <button className="visitor-total" ref={trigger} aria-expanded={open}
        aria-label={total + ' ' + totalText + ', ' + (online === null ? 'online count unavailable' : liveText)}
        aria-haspopup="dialog" onClick={() => setOpen(!open)} title="Visitor statistics">
        <Users aria-hidden="true" />
        <b>{total}</b> <span className="total-label">{totalText}</span>
        <span className="live-count" data-live={online !== null}>{liveText}</span>
      </button>
      {open && (
        <section className="visitor-panel" role="dialog" aria-label="Visitor statistics">
          <div className="visit-heading">
            <strong>Portfolio visitors</strong>
            <span className="live-count" data-live={online !== null} role="status"
              title="Browsers active in the last 90 seconds, including yours">
              {online === null ? '—' : number(online)} online now
            </span>
            <button aria-label="Close visitor statistics" onClick={close}><X /></button>
          </div>
          {!liveSite ? <p>Live counts are available on the production site.</p> :
            failed ? <p role="status">Visitor totals unavailable. Retrying…</p> :
            !stats && <p role="status">Loading visitor totals…</p>}
          {stats && <>
          <dl>
            <div><dt>Today’s visitors</dt><dd>{number(days[6].visitors)}</dd></div>
            <div><dt>Total visitors</dt><dd>{number(count)}</dd></div>
          </dl>
          <div className="visit-heading"><strong>Last 7 days</strong><small>IST</small></div>
          <ol aria-label="Daily visitors">
            {days.map(({ date, visitors }, i) => {
              const label = new Date(date).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', timeZone: 'UTC',
              })
              const description = label + ' · ' + (visitors === null ? 'No data' : number(visitors) + ' visitors')
              return (
                <li key={date} aria-label={description} title={description}>
                  <span>{visitors === null ? '—' : number(visitors)}</span>
                  <div><i style={{ height: (visitors || 0) / max * 100 + '%' }} /></div>
                  <small>{i === 6 ? 'Today' : label}</small>
                </li>
              )
            })}
          </ol>
          <VisitorCountries count={count} countries={stats.countries} />
          <p>One per browser cookie{days.some(d => d.visitors === null) && ' · — No data'}</p>
          </>}
        </section>
      )}
    </div>
  )
}

function Clock() {
  const [time, tick] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 5000)
    return () => clearInterval(id)
  }, [])
  return <span>{time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
}
function Finder() {
  return (
    <svg viewBox="0 0 60 60" className="face">
      <path fill="#e4f5ff" d="M34 0H60V60H32Q28 49 29 36H20Q21 14 34 0" />
      <path
        stroke="#071738"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        d="M14 16v6M44 16v6M10 40Q29 56 50 40"
      />
    </svg>
  )
}

import './windows.css'
import { Spotlight, Notes } from './DeskExtras'
import './extras.css'
import {Compass,Settings,LayoutGrid,PanelsTopLeft} from 'lucide-react'
import {SpotifyIcon,SystemApp,Overlay,useSky,tiles} from './SystemApps'
import './system.css'
import {Bell,SlidersHorizontal} from 'lucide-react'
import {ExtrasPanel,DesktopItems,dockItems} from './ExtrasPanel'
import './extrasPanel.css'
import MailApp from './MailApp'
function MailIcon(){return (<svg viewBox="0 0 64 64" aria-hidden="true" fill="white" stroke="none">
              <path d="M6 14Q7 12 11 12H53Q57 12 58 14L35 33Q32 35.5 29 33Z"/>
              <path d="M4 17 22 32 4 47ZM60 17 42 32 60 47Z"/>
              <path d="M6 50 24.5 34 27 36Q32 40 37 36L39.5 34 58 50Q57 52 53 52H11Q7 52 6 50Z"/>
            </svg>)}
import {MapPinned,Mic,Radio,Video,AppWindow as StoreIcon,ChartNoAxesCombined} from 'lucide-react'
import {Island,Pointer} from './Island'
const Collection=lazy(()=>import('./Collection'))
const extras=[['App Store','app-store',StoreIcon],['Maps','maps',MapPinned],['Siri','siri',Mic],['FaceTime','face',Video],['AirDrop','airdrop',Radio],['Activity','activity',ChartNoAxesCombined]]
const articleIcon = ['Article', 'doc', FileText]
const icons = [
  ['Launchpad','launcher',LayoutGrid],
  ['Safari','safari',Compass],
  ['Spotify','spotify-icon',SpotifyIcon],
  ['System Settings','settings',Settings],
  ['Mission Control','mission',PanelsTopLeft],
  ['Finder', 'find', Finder],
  ['Terminal', 'term', Terminal],
  ['VS Code', 'code-dock', CodeMark],
  ['Notes', 'note-icon', NotebookPen],
  ['PDF Reader', 'pdf-dock', PdfMark],
  ['About', 'about', UserRound],
  ['Résumé', 'doc', FileText],
  ['GitHub', 'git', Github],
  ['LinkedIn', 'linkedin', Linkedin],
  ['Twitter', 'twitter', Twitter],
  ['Mail','mail',MailIcon],
]
const apps=[...icons,...extras]
export default function Desktop(s) {
  const { app, windows, open } = s
  const area = useRef(null)
  const [size, setSize] = useState(null)
  useLayoutEffect(() => {
    const el = area.current
    function fit() {
      const width = el.clientWidth,
        height = el.clientHeight
      if (width && height)
        setSize((last) => (last?.width === width && last.height === height ? last : { width, height }))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const [visitors,publish]=useState({})
  const sky=useSky(s.prefs.sky)
  const wallpaper=s.prefs.sky==='Custom'?s.prefs.wallpaper:null
  const overview=s.panel==='Mission Control'&&size?tiles(size,windows.length):null
  function dock(name) {
    s.setTray('')
    s.panelTo(null)
    if(name==='Launchpad'||name==='Mission Control'){s.zoom();s.panelTo(name);return}
    if (name === 'About') return s.run('about')
    if (name === 'Résumé') return s.view('pdf', 'resume')
    if (name === 'Terminal' && s.mobile) return s.typeCommand()
    if (windows.some((w) => w.name === name)) {
      s.show(name)
      s.zoom()
    } else if (name === 'VS Code') s.view('code', 'temporary')
    else if (name === 'PDF Reader') s.view('pdf', 'resume')
    else open(name)
  }
  return (
    <section
      data-appearance={s.appearance}
      data-still={s.prefs.still} data-bold={s.prefs.contrast} data-sky={sky}
      className={'os ' + (s.full ? 'standalone ' : '') + s.theme}
      style={{ '--accent': s.prefs.accent||themes[s.theme], ...s.displaySize, ...(wallpaper?{background:'center/cover url('+wallpaper+')'}:{}) }}
      onClickCapture={(e) => {
        if (e.target.closest('.visitor-menu')) return
        if (
          s.mobile &&
          !s.full &&
          app === 'Terminal' &&
          e.target.closest('.terminal') &&
          !e.target.closest('a,button')
        ) {
          e.stopPropagation()
          s.typeCommand()
          return
        }
        if (!s.focus) s.zoom()
      }}
    >
      <div className="menubar flex items-center" data-startup={s.panel==='Boot'||s.panel==='Login'}
        inert={s.panel==='Launchpad'}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.3 1c0 2.8-2.3 5-4.9 5.1C12.2 3.5 14.6 1.2 17.3 1ZM20 8c-2.8-3.4-5.7-.9-8-.9-2.6 0-4.9-2.1-7.7.6-4.8 4.6 1 15.2 4.4 15.2 1.4 0 2.2-.9 3.9-.9s2.4.9 3.9.9c1.9-.1 3.8-3.4 4.6-5.5-3.5-1.3-4.9-6.4-1.1-9.4Z" />
        </svg>
        <b>{app === 'Desktop' ? 'Finder' : app}</b>
        <button className="os-tool" title="Mission Control" aria-label="Mission Control" onClick={()=>dock('Mission Control')}><PanelsTopLeft/></button>
        <button aria-label="Browse App Store" className="os-tool store-shortcut" title="App Store" onClick={()=>dock("App Store")}><StoreIcon/></button><div className="spacer flex-1" />
        <VisitorTotal publish={publish} open={s.visitorsOpen} setOpen={s.setVisitorsOpen}/>
        <BatteryFull/>
        <Wifi/>
        <button className="os-tool" aria-label="Notification Center" title="Notifications · Alt N" onClick={()=>s.drawer('notifications')}><Bell/></button>
        <button className="os-tool" aria-label="Control Center" title="Control Center · Alt C" onClick={()=>s.drawer('controls')}><SlidersHorizontal/></button>
        <button className="os-tool" aria-label="Spotlight search" title="Spotlight (Ctrl or ⌘ + Space)" onClick={()=>{s.zoom();s.searchDesk(true)}}><Search/></button>
        <button className="os-tool" aria-label={s.appearance==='light'?'Switch to dark mode':'Switch to light mode'} title="Change appearance" onClick={()=>s.mode(s.appearance==='light'?'dark':'light')}>
          {s.appearance==='light'?<Moon/>:<Sun/>}
        </button>
        <button className="widget-clock" aria-label="Widgets" title="Widgets · Alt W" onClick={()=>s.drawer('widgets')}><Clock/></button>
      </div>
      <div
        className="workspace"
        inert={!!s.tray || s.spotlight || (!!s.panel && !overview)}
      >

        <div className="desk-area" ref={area} data-overview={!!overview}>
          {!overview&&!s.panel&&windows.every(w=>w.minimized||w.mini)&&<DesktopItems {...{icons,s,dock,visitors}}/>}
          {size &&
            [...apps, articleIcon].map(([name, , Icon]) => {
              const z = windows.findIndex((win) => win.name === name)
              if (z < 0) return null
              const win = windows[z],
                active = app === name
              const viewer = name === 'VS Code' || name === 'PDF Reader'
              const title =
                name === 'Terminal' ? (
                  'satyam — zsh'
                ) : name === 'Finder' ? (
                  'Finder — ' + s.folder
                ) : (
                  <>
                    <Icon />
                    {name}
                  </>
                )
              const props = { ...s, input: active ? s.input : undefined }
              return (
                <AppWindow
                  key={name} layout={s.layout}
                  overview={overview?.[z]} stage={size}
                  win={win}
                  active={active}
                  z={z + 1}
                  focus={s.show}
                  hide={s.hide}
                  mobile={s.mobile}
                  title={title}
                  back={viewer ? s.backFrom : null}
                >
                  {(compact) =>
                    extras.some(([n])=>n===name) ? <Suspense fallback={<p>Opening…</p>}><Collection {...{name,active,dock,s:{...s,apps}}}/></Suspense> :
                    name === 'Mail' ? <MailApp booking={win.booking}/>  : name === 'Article' ? (
                      <Suspense fallback={<div role="status">Opening {win.project.name}…</div>}>
                        <ProjectReader key={win.project.slug} {...s} project={win.project} />
                      </Suspense>
                    ) : ['Spotify','Safari','System Settings'].includes(name)? <SystemApp name={name} s={s} dock={dock}/> :
                    name === 'Terminal' ? (
                      <TerminalApp {...props} />
                    ) : name === 'Finder' ? (
                      <FinderApp key={s.folder} {...props} />
                    ) : name === 'Notes' ? (
                      <Notes key={win.note ?? 'home'} initial={win.note} open={open}/>
                    ) : viewer ? (
                      <Viewer win={win} active={active && !s.panel && !s.tray && !s.spotlight} compact={compact} />
                    ) : (
                      <Social name={name} run={s.run} />
                    )
                  }
                </AppWindow>
              )
            })}
          {overview && <div className="overview">
            <button className="done" onClick={()=>s.panelTo(null)}>Mission Control · Done</button>
            {!windows.length&&<p>No open windows</p>}
            {windows.map((win,i)=>{const t=overview[i];return <button className="pick" key={win.name} style={{left:t.x,top:t.y,width:t.w,height:t.h}} onClick={()=>s.show(win.name)}><span>{win.name}{win.minimized?' · Minimized':''}</span></button>})}
          </div>}
        </div>
        <div className="dock flex items-center">
          {dockItems(icons,s.prefs).concat(windows.some(w=>w.name==='Article') ? [articleIcon] : []).map(([name, cls, Icon]) => {
            const entry = windows.find((w) => w.name === name)
            return (
              <button
                key={name}
                aria-label={name}
                data-icon={name}
                title={entry?.minimized ? 'Restore ' + name : name}
                data-status={entry?.minimized ? 'minimized' : entry ? 'open' : undefined}
                className={cls}
                onPointerEnter={()=>{
                  if(name==='PDF Reader')warm('./library/resume-1.webp')
                  if(name==='Finder')loadReader().catch(()=>{})
                }}
                onClick={() => dock(name)}
              >
                <Icon />
              </button>
            )
          })}
        </div>
      </div>
      {s.panel&& !overview && <Overlay icons={apps} dock={dock} s={s}/>}
      {s.tray&&!s.panel&&<ExtrasPanel {...{s,dock,icons,visitors}}/>}
      <div aria-hidden="true" className="desktop-shade" style={{opacity:1-(s.prefs.brightness??100)/100}}/>
      <Island {...{s,dock,visitors}}/>
      {!s.mobile&&!s.prefs.still&&s.prefs.magnet!==false&&<Pointer/>}
      {s.spotlight && <Spotlight {...s} dock={dock}/>}
    </section>
  )
}
