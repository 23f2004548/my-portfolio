import { useEffect, useState } from 'react'
import {
  Wifi,
  BatteryFull,
  Search,
  SlidersHorizontal,
  Terminal,
  FileText,
  Mail,
  Github,
  UserRound,
} from 'lucide-react'
import FinderApp from './FinderApp'
import ProjectReader from './ProjectReader'
import TerminalApp from './TerminalApp'
import { CodeMark, PdfMark, Viewer } from './Viewers'
import { profile, themes } from '../../portfolioData'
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
export default function Desktop(s) {
  const [large, resize] = useState(false)
  useEffect(() => resize(s.app === 'Finder'), [s.app])
  const { app, open, run } = s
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
      {s.viewer ? (
        <Viewer {...s} />
      ) : s.reading ? (
        <ProjectReader key={s.project.slug} {...s} />
      ) : (
        <>
          <div className="menubar flex items-center">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.3 1c0 2.8-2.3 5-4.9 5.1C12.2 3.5 14.6 1.2 17.3 1ZM20 8c-2.8-3.4-5.7-.9-8-.9-2.6 0-4.9-2.1-7.7.6-4.8 4.6 1 15.2 4.4 15.2 1.4 0 2.2-.9 3.9-.9s2.4.9 3.9.9c1.9-.1 3.8-3.4 4.6-5.5-3.5-1.3-4.9-6.4-1.1-9.4Z" />
            </svg>
            <b>{app === 'Desktop' ? 'Finder' : app}</b>
            <span>AI-OS v4.2</span>
            <div className="spacer flex-1" />
            <BatteryFull />
            <Wifi />
            <Search />
            <SlidersHorizontal />
            <Clock />
          </div>
          {app !== 'Desktop' && (
            <div
              className={
                'window flex flex-col ' +
                (app === 'Finder' ? 'explorer-window ' : '') +
                (large ? 'expanded' : '')
              }
            >
              <div className="titlebar flex items-center justify-center">
                <div className="lights flex">
                  <button title="Close" onClick={() => open('Desktop')} />
                  <button title="Minimize" onClick={() => open('Desktop')} />
                  <button title="Zoom window" onClick={() => resize(!large)} />
                </div>
                {app === 'Terminal' ? 'satyam — zsh' : 'Finder — ' + s.folder}
              </div>
              {app === 'Terminal' ? <TerminalApp {...s} /> : <FinderApp key={s.folder} {...s} />}
            </div>
          )}
          <div className="dock flex items-center">
            <button aria-label="Finder" title="Finder" className="find" onClick={() => open('Finder')}>
              <Finder />
            </button>
            <button
              aria-label="Terminal"
              title="Terminal"
              className="term"
              onClick={s.mobile ? s.typeCommand : () => open('Terminal')}
            >
              <Terminal />
            </button>
            <button
              title="VS Code"
              aria-label="VS Code"
              className="code-dock"
              onClick={() => s.view('code', 'linuxmaster')}
            >
              <CodeMark />
            </button>
            <button
              title="PDF Reader"
              aria-label="PDF Reader"
              className="pdf-dock"
              onClick={() => s.view('pdf', 'resume')}
            >
              <PdfMark />
            </button>
            <button title="About" className="about" onClick={() => run('about')}>
              <UserRound />
            </button>
            <button title="Résumé" className="doc" onClick={() => s.view('pdf', 'resume')}>
              <FileText />
            </button>
            <i />
            <a title="GitHub" href={profile.github} target="_blank" className="git">
              <Github />
            </a>
            <a title="Email" href={'mailto:' + profile.email} className="mail">
              <Mail />
            </a>
          </div>
        </>
      )}
    </section>
  )
}
