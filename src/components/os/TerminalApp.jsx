import { useEffect, useRef, useState } from 'react'
import { profile, projects, labs } from '../../portfolioData'
export const help = [
  ['about', 'Bio & background'],
  ['project / projects', 'Open Finder'],
  ['ls', 'Browse project files'],
  ['certificates', 'NPTEL certificates'],
  ['vscode', 'Browse project code'],
  ['pdf', 'Open PDF Reader'],
  ['lab', 'AI concept gallery'],
  ['open <slug>', 'Project details'],
  ['resume', 'View résumé'],
  ['contact', 'Get in touch'],
  ['linkedin', 'Professional profile'],
  ['twitter', 'Twitter / X profile'],
  ['github', 'Public repositories'],
  ['neofetch', 'System profile'],
  ['ask "…"', 'Ask my local AI twin'],
  ['theme <name>', 'cyber / amber / matrix'],
  ['visualize <slug>', 'Project a 3D graph'],
  ['gravity off | on', 'Float desk items'],
  ['back', 'Previous view'],
  ['clear', 'Clear the terminal'],
  ['help', 'Command guide'],
]
function Stream({ text }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let i = 0
    const length = text.split(' ').length
    const id = setInterval(() => {
      setCount(++i)
      if (i >= length) clearInterval(id)
    }, 64)
    return () => clearInterval(id)
  }, [text])
  return (
    <div>
      <em>AI Twin · local simulation</em>
      <br />
      {text.split(' ').slice(0, count).join(' ')}
    </div>
  )
}
function Prompt() {
  return (
    <span className="prompt">
      visitor@ai-lab <b>~</b> <i>%</i>{' '}
    </span>
  )
}
export function Command({ input, run, value, onKey }) {
  return (
    <form
      className="command flex items-center"
      onSubmit={(e) => {
        e.preventDefault()
        const field = e.currentTarget.elements[0]
        run(field.value)
        field.value = ''
      }}
    >
      <Prompt />
      <div className="relative flex-1 min-w-0">
        <input
          ref={input}
          enterKeyHint="go"
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          defaultValue={value}
          onKeyDown={onKey}
          placeholder=" "
        />
        <span className="caret" />
      </div>
    </form>
  )
}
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
      <b>{count.toLocaleString('en-IN')}</b> portfolio {count === 1 ? 'visitor' : 'visitors'}
    </div>
  )
}

function Output({ entry: e, run }) {
  if (e.kind === 'intro')
    return (
      <div className="intro">
        <div className="identity">
          <span>❯</span> whoami
        </div>
        <h1>
          Satyam Kumar<span>.</span>
        </h1>
        <div className="role">
          Data Analyst <span>✦</span> AI Automation
        </div>
        <VisitorTotal />
        <div className="tip">
          Type <button onClick={() => run('help')}>help</button> to explore or{' '}
          <button onClick={() => run('projects')}>projects</button> to see my work.
        </div>
      </div>
    )
  return (
    <div className="entry">
      <div>
        <Prompt />
        {e.command}
      </div>
      {e.kind === 'stream' ? <Stream text={e.text} /> : e.text}
      {e.kind === 'help' && (
        <div className="helpgrid">
          {help.map(([k, v]) => (
            <div key={k}>
              <em>{k}</em> {v}
            </div>
          ))}
        </div>
      )}
      {e.kind === 'ls' &&
        [projects, labs].map((items, i) => (
          <div key={i}>
            <strong>{i ? 'AI Lab · concepts' : 'Selected work'}</strong>{' '}
            {items.map((p) => (
              <button className="slug" key={p.slug} onClick={() => run('open ' + p.slug)}>
                {p.slug}
              </button>
            ))}
          </div>
        ))}
      {e.kind === 'contact' && <a href={'mailto:' + profile.email}>{profile.email}</a>}
      {e.kind === 'neofetch' && (
        <div className="flex gap-6">
          <pre>{'    /\\    \n   /◇ \\   \n  / /\\ \\  \n  \\ \\/ /  \n   \\◇ /   \n    \\/    '}</pre>
          <div>
            <em>satyam@ai-lab</em>
            <br />
            OS · AI-OS v4.2 / zsh
            <br />
            Host · MacBook Pro
            <br />
            Stack · {profile.skills}
            <br />
            Availability · Ask via <a href={'mailto:' + profile.email}>email</a>
          </div>
        </div>
      )}
    </div>
  )
}
export default function TerminalApp(s) {
  const scroll = useRef()
  const shortcuts =
    s.mobile && !s.full
      ? ['help', 'projects', 'certs', 'resume']
      : ['projects', 'certificates', 'resume', 'about', 'contact']
  useEffect(() => {
    const el = scroll.current
    const preview = s.mobile && !s.full && s.entries.length === 1 && s.entries[0].kind === 'intro'
    const bottom = () => (el.scrollTop = preview ? 0 : el.scrollHeight)
    bottom()
    const watcher = new ResizeObserver(bottom)
    watcher.observe(el.firstChild)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [s.entries, s.mobile, s.full])
  return (
    <>
      <div
        className="terminal flex-1 min-h-0 overflow-auto"
        ref={scroll}
        onClick={(e) => {
          if (!e.target.closest('button,a') && !window.getSelection().toString())
            s.input.current?.focus()
        }}
      >
        <div>
          {s.entries.map((e, i) => (
            <Output key={i} entry={e} run={s.run} />
          ))}
          <Command {...s} />
        </div>
      </div>
      <div className="quick flex items-center">
        {shortcuts.map((c) => (
          <button key={c} onClick={() => s.run(c)}>
            {c}
          </button>
        ))}
      </div>
    </>
  )
}
