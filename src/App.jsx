import { Component, useState, useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import {
  Maximize,
  Volume2,
  VolumeX,
  ArrowUpRight,
  Mouse,
  Move3d,
  Github,
  Linkedin,
  Mail,
  Terminal,
  FolderOpen,
  Minimize,
  X,
} from 'lucide-react'
import Scene from './components/scene/Scene'
import Desktop from './components/os/Desktop'
import { profile, projects, all, themes, answer } from './portfolioData'
import { audio, chime, thock } from './utils/soundEngine'

class RenderGuard extends Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}
const choices = [
  'help',
  'projects',
  'about',
  'resume',
  'certificates',
  'documents',
  'vscode',
  'pdf',
  'contact',
  'ls',
  'neofetch',
  'ask',
  'lab',
  'clear',
  'back',
  'open',
  'visualize',
  'theme',
  'gravity',
]
const phone = matchMedia('(max-width: 767px), (max-width: 1024px) and (max-height: 540px)')
export default function App() {
  const [app, show] = useState('Terminal'),
    [focus, setFocus] = useState(false),
    [flat, setFlat] = useState(false)
  const [mobile, setMobile] = useState(phone.matches)
  const viewport = useRef(null)
  const [muted, mute] = useState(true),
    [theme, setTheme] = useState('cyber'),
    [floating, float] = useState(false)
  const [project, select] = useState(null),
    [holo, projectHolo] = useState(null),
    [folder, setFolder] = useState('Projects'),
    [viewer, setViewer] = useState(null)
  const lab = folder === 'AI Lab'
  const [entries, setEntries] = useState([{ kind: 'intro' }]),
    [value, setValue] = useState('')
  const history = useRef([]),
    cursor = useRef(0),
    deskInput = useRef(null),
    fullInput = useRef(null)
  const full = flat || (mobile && focus)
  const input = full ? fullInput : deskInput
  const reading = !!viewer || (app === 'Finder' && !!project)
  function zoom(on = true) {
    if (!on) {
      if (mobile && input.current) setValue(input.current.value)
      input.current?.blur()
    }
    setFocus(on)
    if (on) projectHolo(null)
  }
  function open(name, p = null) {
    setViewer(null)
    select(p)
    if (name === 'Finder') setFolder(p?.lab ? 'AI Lab' : 'Projects')
    show(name)
    zoom()
  }
  function explore(section = 'Projects') {
    open('Finder')
    setFolder(section)
  }
  function view(kind, id) {
    input.current?.blur()
    setViewer({ kind, id })
    zoom()
  }
  function typeCommand() {
    // Focus in the tap event so mobile browsers can open the software keyboard.
    flushSync(() => open('Terminal'))
    fullInput.current?.focus({ preventScroll: true })
  }
  function run(raw) {
    const command = raw.trim()
    let [cmd, ...rest] = command.toLowerCase().split(/\s+/)
    if (['open', 'cd'].includes(cmd) && rest.length) cmd = rest.shift()
    const arg = rest.join(' '),
      p = all.find((x) => x.slug === arg)
    if (input.current) input.current.value = ''
    setValue('')
    if (!cmd) return
    history.current.push(command)
    cursor.current = history.current.length
    let result = { command }
    show('Terminal')
    switch (cmd) {
      case 'neofetch':
        result.kind = cmd
        break
      case 'help':
        explore('Commands')
        break
      case 'contact':
        explore('Contact')
        break
      case 'about':
        explore('About')
        break
      case 'ask':
        if (arg) {
          result.kind = 'stream'
          result.text = answer(arg)
        } else result.text = 'Try ask "What are your AI skills?"'
        break
      case 'project':
      case 'projects':
      case 'ls':
      case 'files':
      case 'finder':
      case 'explorer':
      case 'lab':
        explore(cmd === 'lab' ? 'AI Lab' : 'Projects')
        break
      case 'resume':
      case 'résumé':
      case 'cv':
      case 'docs':
      case 'documents':
        explore('Documents')
        break
      case 'certification':
      case 'certifications':
      case 'certificates':
      case 'certificate':
      case 'certs':
        explore('Certificates')
        break
      case 'bdm':
        open(
          'Finder',
          projects.find((x) => x.slug === 'restaurant-analytics'),
        )
        break
      case 'code':
      case 'vscode':
        view('code', ['trekking', 'retail-ai', 'linuxmaster'].includes(arg) ? arg : 'linuxmaster')
        break
      case 'pdf':
        view('pdf', ['cloud', 'ethical', 'bdm'].includes(arg) ? arg : 'resume')
        break
      case 'open':
        explore()
        break
      case 'back':
        if (app === 'Finder' && project) explore(project.lab ? 'AI Lab' : 'Projects')
        else open('Terminal')
        break
      case 'theme':
        if (Object.hasOwn(themes, arg)) {
          setTheme(arg)
          chime()
          result.text = 'Theme set to ' + arg + '.'
        } else result.text = 'Choose cyber, amber or matrix.'
        break
      case 'gravity':
        if (['off', 'on'].includes(arg)) {
          float(arg === 'off')
          result.text = 'Gravity ' + arg + '.'
          if (!flat) zoom(false)
        } else result.text = 'Try gravity off or gravity on.'
        break
      case 'visualize': {
        const target = arg ? p : project || projects[0]
        if (!target) {
          result.text = 'Unknown project. Use ls to see the available names.'
          break
        }
        select(target)
        projectHolo(target)
        zoom(false)
        chime()
        result.text =
          'Projection · ' + target.slug + '  /  3 layers  /  12 nodes\n' + target.steps.join(' → ')
        break
      }
      case 'clear':
        setEntries([])
        return
      default: {
        const item = all.find((x) => x.slug === cmd)
        if (item) open('Finder', item)
        else result.text = 'Command not found. Type help for a list of commands.'
      }
    }
    setEntries((prev) => [...prev.slice(-99), result])
  }
  function onKey(e) {
    if (e.key === 'Tab' && !e.shiftKey && e.target.value) {
      e.preventDefault()
      const v = e.target.value.toLowerCase(),
        words = v.split(' ')
      const options =
        words[0] === 'theme'
          ? Object.keys(themes)
          : words[0] === 'gravity'
            ? ['off', 'on']
            : ['resume', ...all.map((p) => p.slug)]
      const list = words.length === 1 ? [...choices, ...options] : options.map((o) => words[0] + ' ' + o)
      const next = list.find((x) => x.startsWith(v))
      if (next)
        e.target.value =
          next +
          (next !== v && ['open', 'visualize', 'ask', 'theme', 'gravity'].includes(next) ? ' ' : '')
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor.current = Math.max(
        0,
        Math.min(history.current.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)),
      )
      e.target.value = history.current[cursor.current] || ''
    }
  }
  useEffect(() => {
    const resize = () => setMobile(phone.matches)
    phone.addEventListener('change', resize)
    return () => phone.removeEventListener('change', resize)
  }, [])
  useEffect(() => {
    const area = window.visualViewport
    if (!mobile || !full || !area) return
    const root = viewport.current
    function fit() {
      if (area.scale !== 1) return
      root.style.height = area.height + 'px'
      root.style.top = area.offsetTop + 'px'
      root.classList.toggle('typing', innerHeight - area.height > 110)
    }
    fit()
    area.addEventListener('resize', fit)
    area.addEventListener('scroll', fit)
    return () => {
      area.removeEventListener('resize', fit)
      area.removeEventListener('scroll', fit)
      root.style.height = root.style.top = ''
      root.classList.remove('typing')
    }
  }, [mobile, full])
  useEffect(() => {
    if (reading || !(focus || flat) || mobile) return
    const focusInput = () => input.current?.focus({ preventScroll: true })
    const frame = requestAnimationFrame(focusInput)
    const timer = setTimeout(focusInput, 120)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [focus, app, project, flat, mobile, entries])
  useEffect(() => {
    function listen(e) {
      if (viewer && e.key === 'Escape') {
        setViewer(null)
        return
      }
      if (reading || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Escape') {
        zoom(false)
        projectHolo(null)
        input.current?.blur()
        return
      }
      if (e.key.length === 1 || ['Enter', 'Backspace'].includes(e.key)) thock()
      if (e.target.tagName === 'INPUT' || mobile || (e.target.tagName === 'BUTTON' && e.key === 'Enter'))
        return
      if (e.key === 'Enter') {
        zoom()
        if (app === 'Desktop') show('Terminal')
        else if (value) run(value)
      }
      if (e.key.length === 1 && e.key !== ' ') {
        e.preventDefault()
        zoom()
        if (app === 'Desktop') show('Terminal')
        if (input.current) input.current.value += e.key
        else setValue((prev) => prev + e.key)
        input.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  })
  const state = {
    app,
    flat,
    reading,
    open,
    typeCommand,
    project,
    lab,
    folder,
    explore,
    viewer,
    view,
    closeViewer: () => setViewer(null),
    entries,
    run,
    theme,
    focus,
    zoom,
    full,
    mobile,
    input,
    value,
    onKey,
    floating,
  }
  return (
    <main
      ref={viewport}
      style={{ '--accent': themes[theme] }}
      className={
        'fixed inset-0 overflow-hidden text-white ' +
        (mobile ? 'phone ' : '') +
        (focus ? 'focused ' : '') +
        (full ? 'full' : '')
      }
    >
      {!flat && (
        <RenderGuard fallback={() => setFlat(true)}>
          <Scene state={state} holo={holo} />
        </RenderGuard>
      )}
      {full && <Desktop {...state} />}
      <header className="hud flex items-center justify-between">
        <div className="brand flex items-center">
          <img src="./mark.svg" alt="" />
          {mobile && !full ? 'Portfolio' : 'Satyam Kumar'}
        </div>
        <div className="flex gap-3">
          <button
            className="control"
            aria-label="Toggle audio"
            title={muted ? 'Turn audio on' : 'Mute audio'}
            aria-pressed={!muted}
            onClick={() => {
              audio(muted)
              mute(!muted)
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}Audio {muted ? 'off' : 'on'}
          </button>
          {!flat && (
            <button
              className="control"
              aria-label={focus ? 'Desk view' : mobile ? 'Full screen' : 'Focus mode'}
              title={focus ? 'Desk view' : 'Focus mode'}
              onClick={() => {
                zoom(!focus)
                if (app === 'Desktop') show('Terminal')
              }}
            >
              {focus ? <Minimize /> : <Maximize />}
              {focus ? 'Desk view' : mobile ? 'Full screen' : 'Focus mode'}
              {focus && !mobile && !reading && <kbd>Esc</kbd>}
            </button>
          )}
        </div>
      </header>
      {!focus && !flat && (
        <footer className="hud flex items-center justify-between">
          <div className="gestures flex items-center">
            <Move3d />
            Drag to orbit
            <span />
            <Mouse />
            Scroll to zoom
          </div>
          {holo ? (
            <button className="enter projection" onClick={() => projectHolo(null)}>
              {holo.name}
              <X />
            </button>
          ) : (
            <button className="enter" onClick={mobile ? typeCommand : () => open('Terminal')}>
              <Terminal className="promptIcon" />
              Open terminal
              <ArrowUpRight />
            </button>
          )}
          {mobile && !holo && (
            <button className="browse" onClick={() => open('Finder')}>
              <FolderOpen /> Projects
            </button>
          )}
          <nav className="flex items-center">
            <a href={profile.github} target="_blank" aria-label="GitHub">
              <Github />
            </a>
            <a href={profile.linkedin} target="_blank" aria-label="LinkedIn">
              <Linkedin />
            </a>
            <a aria-label="Email" href={'mailto:' + profile.email}>
              <Mail />
            </a>
          </nav>
        </footer>
      )}
    </main>
  )
}
