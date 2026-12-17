import { useEffect, useState, useLayoutEffect, useRef } from 'react'
import {
  Wifi,
  BatteryFull,
  Search,
  SlidersHorizontal,
  Terminal,
  FileText,
  Mail,
  Github,
  Linkedin,
  Twitter,
  UserRound,
  Users,
} from 'lucide-react'
import AppWindow from './AppWindow'
import Social from './Social'
import FinderApp from './FinderApp'
import ProjectReader from './ProjectReader'
import TerminalApp from './TerminalApp'
import { CodeMark, PdfMark, Viewer } from './Viewers'
import { profile, themes } from '../../portfolioData'
let firstVisit
async function visitorCount(record = false) {
  const response = await fetch('/api/visitors', record
    ? { method: 'POST', headers: { 'X-Portfolio-Visit': '1' } }
    : {})
  if (!response.ok) throw new Error('Counter unavailable')
  const { count } = await response.json()
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid count')
  return count
}

function VisitorTotal() {
  const [count, setCount] = useState(null)
  useEffect(() => {
    if (location.hostname !== 'satyam-kumar-3d-portfolio.vercel.app') return
    let active = true
    function update(value) {
      if (active) setCount(previous => Math.max(previous ?? 0, value))
    }
    const visit = () => visitorCount(navigator.cookieEnabled)
    firstVisit ??= (navigator.locks ? navigator.locks.request('portfolio-visit', visit) : visit())
      .catch(() => visitorCount())
    firstVisit.then(update).catch(() => { firstVisit = null })
    const timer = setInterval(() => {
      if (!document.hidden) visitorCount().then(update).catch(() => {})
    }, 60000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  if (count === null) return null
  return (
    <div className="visitor-total" title="Total since counter launch · one per browser cookie">
      <Users aria-hidden="true" />
      <b>{count.toLocaleString('en-IN')}</b> {count === 1 ? 'visitor' : 'visitors'}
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
const icons = [
  ['Finder', 'find', Finder],
  ['Terminal', 'term', Terminal],
  ['VS Code', 'code-dock', CodeMark],
  ['PDF Reader', 'pdf-dock', PdfMark],
  ['About', 'about', UserRound],
  ['Résumé', 'doc', FileText],
  ['GitHub', 'git', Github],
  ['LinkedIn', 'linkedin', Linkedin],
  ['Twitter', 'twitter', Twitter],
]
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
  function dock(name) {
    if (name === 'About') return s.run('about')
    if (name === 'Résumé') return s.view('pdf', 'resume')
    if (name === 'Terminal' && s.mobile) return s.typeCommand()
    if (windows.some((w) => w.name === name)) {
      s.show(name)
      s.zoom()
    } else if (name === 'VS Code') s.view('code', 'linuxmaster')
    else if (name === 'PDF Reader') s.view('pdf', 'resume')
    else open(name)
  }
  return (
    <section
      className={'os ' + (s.full ? 'standalone ' : '') + s.theme}
      style={{ '--accent': themes[s.theme], ...s.displaySize }}
      onClickCapture={(e) => {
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
      <div className="menubar flex items-center">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.3 1c0 2.8-2.3 5-4.9 5.1C12.2 3.5 14.6 1.2 17.3 1ZM20 8c-2.8-3.4-5.7-.9-8-.9-2.6 0-4.9-2.1-7.7.6-4.8 4.6 1 15.2 4.4 15.2 1.4 0 2.2-.9 3.9-.9s2.4.9 3.9.9c1.9-.1 3.8-3.4 4.6-5.5-3.5-1.3-4.9-6.4-1.1-9.4Z" />
        </svg>
        <b>{app === 'Desktop' ? 'Finder' : app}</b>
        <span className="os-version">AI-OS v4.2</span>
        <div className="spacer flex-1" />
        <VisitorTotal />
        <BatteryFull />
        <Wifi />
        <Search />
        <SlidersHorizontal />
        <Clock />
      </div>
      <div
        className="workspace"
        style={{ visibility: s.reading ? 'hidden' : undefined }}
        inert={s.reading}
      >

        <div className="desk-area" ref={area}>
          {size &&
            icons.map(([name, , Icon]) => {
              const z = windows.findIndex((win) => win.name === name)
              if (z < 0) return null
              const win = windows[z],
                active = app === name && !s.reading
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
                  key={name}
                  stage={size}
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
                    name === 'Terminal' ? (
                      <TerminalApp {...props} />
                    ) : name === 'Finder' ? (
                      <FinderApp key={s.folder} {...props} />
                    ) : viewer ? (
                      <Viewer win={win} active={active} compact={compact} />
                    ) : (
                      <Social name={name} run={s.run} />
                    )
                  }
                </AppWindow>
              )
            })}
        </div>
        <div className="dock flex items-center">
          {icons.map(([name, cls, Icon]) => {
            const entry = windows.find((w) => w.name === name)
            return (
              <button
                key={name}
                aria-label={name}
                data-icon={name}
                title={entry?.minimized ? 'Restore ' + name : name}
                data-status={entry?.minimized ? 'minimized' : entry ? 'open' : undefined}
                className={cls}
                onClick={() => dock(name)}
              >
                <Icon />
              </button>
            )
          })}
          <a title="Email" aria-label="Email" href={'mailto:' + profile.email} className="mail">
            <Mail />
          </a>
        </div>
      </div>
      {s.reading && <ProjectReader key={s.project.slug} {...s} />}
    </section>
  )
}
