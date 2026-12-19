import { command as workspaceCommand } from './components/os/drive'
import { Component, lazy, Suspense, useState, useEffect, useRef } from 'react'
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
  Twitter,
  Mail,
  Terminal,
  FolderOpen,
  Minimize,
  X,
} from 'lucide-react'
import Desktop from './components/os/Desktop'
import { profile, projects, all, themes, answer } from './portfolioData'
import { audio, chime, thock, volume } from './utils/soundEngine'

const Scene = lazy(() => import('./components/scene/Scene'))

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
  'maps','siri','store','airdrop','activity','facetime','book','help', 'launchpad','mission','settings','spotify','music','safari','lock',
  'sandbox',
  'notes',
  'spotlight', 'widgets', 'notifications', 'controls', 'customize', 'mini', 'desktop',
  'projects',
  'about',
  'resume',
  'certificates',
  'documents',
  'vscode',
  'pdf',
  'linkedin',
  'twitter',
  'github',
  'contact', 'mail',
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
  const [panel,panelTo]=useState('Boot')
  const [visitorsOpen, setVisitorsOpen] = useState(false)
  const [prefs,update]=useState(()=>{
    try{return JSON.parse(localStorage.getItem('desk-options'))||{}}catch{return {}}
  })
  function configure(key,val){
    const next={...prefs,[key]:val}
    if(key==='wallpaper')next.sky=val?'Custom':'Auto'
    update(next)
    try{localStorage.setItem('desk-options',JSON.stringify(next))}catch{}
  }
  const [tray,setTray]=useState('')
  useEffect(()=>volume(prefs.volume??70),[prefs.volume])
  function drawer(next){
    zoom()
    panelTo(null)
    searchDesk(false)
    input.current?.blur()
    setTray(old=>old===next?'':next)
  }
  function layout(name,side){
    setTray('')
    setWindows(list=>{
      const peer=list.findLast(w=>w.name!==name&&!w.minimized&&!w.mini)
      return list.map(w=>w.name===name?{...w,side,mini:side==='mini'}:
        (side==='left'||side==='right')&&w===peer?{...w,side:side==='left'?'right':'left'}:w)
    })
  }
  function miniPlayer(){show('Spotify',{mini:true,side:'mini'});zoom()}
  function reveal(){
    input.current?.blur()
    panelTo(null)
    setWindows(list=>list.map(w=>({...w,minimized:true})))
    setTray('')
    zoom()
  }
  function sound(on){audio(on);mute(!on)}
  useEffect(()=>{
    if(panel==='Boot'){
      const id=setTimeout(()=>panelTo('Login'),prefs.still?0:200)
      return ()=>clearTimeout(id)
    }
  },[panel,prefs.still])
  const [windows, setWindows] = useState([{ name: 'Terminal' }]),
    [focus, setFocus] = useState(false),
    [flat, setFlat] = useState(false)
  const [mobile, setMobile] = useState(phone.matches)
  const viewport = useRef(null)
  const [muted, mute] = useState(true),
    [theme, setTheme] = useState('cyber'),
    [floating, float] = useState(false)
  const [project, select] = useState(null),
    [holo, projectHolo] = useState(null),
    [folder, setFolder] = useState('Projects')
  const lab = folder === 'AI Lab'
  const [entries, setEntries] = useState([{ kind: 'intro' }]),
    [value, setValue] = useState('')
  const history = useRef([]),
    cursor = useRef(0),
    deskInput = useRef(null),
    fullInput = useRef(null)
  const [immersive,setImmersive]=useState(false)
  // Keep the live desktop available while the 3D renderer starts. If someone
  // starts working immediately, wait for Desk view before moving the desktop.
  const [loadDesk, setLoadDesk] = useState(false)
  const [deskReady, setDeskReady] = useState(false)
  useEffect(() => {
    if (loadDesk || focus || immersive || flat) return
    const timer = setTimeout(() => setLoadDesk(true), 1200)
    return () => clearTimeout(timer)
  }, [loadDesk, focus, immersive, flat])
  const full = !deskReady || flat || immersive || (mobile && focus)
  const input = full ? fullInput : deskInput
  const front = windows.findLast((w) => !w.minimized)
  const app = front?.name || 'Desktop'
  const reading = app === 'Article'
  const commandApp = app === 'Finder' || app === 'Terminal'
  function show(name, options) {
    setTray('')
    panelTo(null)
    setWindows((list) => [
      ...list.filter((w) => w.name !== name),
      { ...list.find((w) => w.name === name), name, minimized: false, ...options },
    ])
  }
  function hide(name, minimize = false) {
    setWindows((list) =>
      minimize
        ? list.map((w) => (w.name === name ? { ...w, minimized: true } : w))
        : list.filter((w) => w.name !== name),
    )
  }
  function backFrom(win) {
    hide(win.name)
    if (win.article && windows.some(w => w.name === 'Article' && w.project === win.article)) show('Article')
  }
  function zoom(on = true) {
    if (!on) {
      if (mobile && input.current) setValue(input.current.value)
      input.current?.blur()
    }
    setFocus(on)
    if (on) {shut(false);projectHolo(null)}
  }
  function open(name, p = null) {
    input.current?.blur()
    if (name === 'Finder' && p) show('Article', { project: p })
    else show(name)
    if (name === 'Finder') {
      select(p)
      setFolder(p?.lab ? 'AI Lab' : 'Projects')
    }
    zoom()
  }
  function explore(section = 'Projects') {
    open('Finder')
    setFolder(section)
  }
  function view(kind, id) {
    input.current?.blur()
    show(kind === 'code' ? 'VS Code' : 'PDF Reader', {
      id,
      article: reading ? front.project : null,
      version: performance.now(),
    })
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
    if(['widgets','notifications','controls','customize'].includes(cmd))return drawer(cmd)
    if (cmd === 'back' && reading) {
      hide('Article')
      return explore(front.project.lab ? 'AI Lab' : 'Projects')
    }
    const utilities = {maps:'Maps',siri:'Siri',store:'App Store',airdrop:'AirDrop',activity:'Activity',facetime:'FaceTime'}
    if(Object.hasOwn(utilities,cmd))return open(utilities[cmd])
    if(cmd==='book'){show('Mail',{booking:Date.now()});zoom();return}
    if(cmd==='mini')return miniPlayer()
    if(cmd==='desktop')return reveal()
    if(['launchpad','mission','lock'].includes(cmd)){zoom();panelTo(cmd==='lock'?'Login':cmd==='mission'?'Mission Control':'Launchpad');return}
    if(['settings','safari','spotify','music'].includes(cmd))return open(cmd==='settings'?'System Settings':cmd==='safari'?'Safari':'Spotify')
    if (
      !commandApp ||
      reading ||
      ['ask', 'neofetch', 'clear', 'theme', 'gravity', 'visualize'].includes(cmd)
    )
      show('Terminal')
    if (/^(mkdir|touch|mv|pwd|cat|code|echo|cd|ls)(\s|$)/i.test(command) && !/^cd (projects|about|certificates|lab)$/i.test(command) && command!=='ls') {
      result.text=workspaceCommand(command,()=>view('code','temporary'))
      setEntries(prev=>[...prev.slice(-99),result])
      return
    }
    switch (cmd) {
      case 'workspace':
        explore('Workspace')
        break
      case 'sandbox':
        view('code','temporary')
        break
      case 'notes':
        open('Notes')
        break
      case 'spotlight':
        zoom()
        searchDesk(true)
        break
      case 'twitter':
      case 'x':
        open('Twitter')
        break
      case 'linkedin':
        open('LinkedIn')
        break
      case 'github':
        open('GitHub')
        break
      case 'neofetch':
        result.kind = cmd
        break
      case 'help':
        explore('Commands')
        break
      case 'contact':
      case 'mail':
        open('Mail')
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
        view('code', ['trekking', 'retail-ai', 'linuxmaster'].includes(arg) ? arg : 'temporary')
        break
      case 'pdf':
        view('pdf', ['cloud', 'ethical', 'bdm'].includes(arg) ? arg : 'resume')
        break
      case 'open':
        explore()
        break
      case 'back':
        open('Terminal')
        break
      case 'theme':
        if (['light','dark'].includes(arg)) {
          mode(arg)
          result.text = 'Appearance set to ' + arg + '.'
        } else if (Object.hasOwn(themes, arg)) {
          setTheme(arg)
          chime()
          result.text = 'Theme set to ' + arg + '.'
        } else result.text = 'Choose light, dark, cyber, amber or matrix.'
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
        else {
          show('Terminal')
          result.text = 'Command not found. Type help for a list of commands.'
        }
      }
    }
    setEntries((prev) => [...prev.slice(-99), result])
  }
  useEffect(()=>{
    function route(){
      if(location.hash==='#book')run('book')
      const p=projects.find(item=>location.hash==='#project/'+item.slug)
      if(p)open('Finder',p)
    }
    route()
    window.addEventListener('hashchange',route)
    return ()=>window.removeEventListener('hashchange',route)
  },[])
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
    if (reading || !commandApp || !(focus || flat) || mobile) return
    const focusInput = () => {
      if (!document.activeElement?.matches('input:focus,select:focus,textarea:focus'))
        input.current?.focus({ preventScroll: true })
    }
    const frame = requestAnimationFrame(focusInput)
    const timer = setTimeout(focusInput, 120)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [focus, app, project, folder, flat, mobile, entries, reading])
  useEffect(() => {
    function listen(e) {
      if(spotlight || e.defaultPrevented)return
      if(immersive&&!tray&&!panel&&!reading&&e.key==='Escape'){setImmersive(false);setTray('');return}
      if(tray){if(e.key==='Escape')setTray('');return}
      if(panel){
        if(['Escape','Enter'].includes(e.key)&&e.target.tagName!=='BUTTON'){panelTo(null);zoom()}
        return
      }
      if (reading || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      if (!commandApp && front) {
        if (e.key === 'Escape') backFrom(front)
        return
      }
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
  const [spotlight, searchDesk] = useState(false)
  const [appearance, changeAppearance] = useState(() => {
    try { return localStorage.getItem('desk-appearance') || 'default' } catch { return 'default' }
  })
  function mode(next) {
    changeAppearance(next)
    try { localStorage.setItem('desk-appearance', next) } catch {}
  }
  useEffect(() => {
    function shortcut(e) {
      if(!panel&&!spotlight&&e.altKey&&!e.ctrlKey&&!e.metaKey){
        const key=e.key.toLowerCase()
        const action={arrowleft:'left',arrowright:'right',arrowup:'max',arrowdown:'free'}[key]
        if(action||['d','n','w','c'].includes(key)){
          e.preventDefault();e.stopImmediatePropagation()
          if(e.repeat)return
          if(action){if(front){zoom();layout(app,action)}}
          else if(key==='d')reveal()
          else drawer({n:'notifications',w:'widgets',c:'controls'}[key])
          return
        }
      }
      if(tray)return
      if(panel)return
      if(!spotlight&&(e.key==='F3'||e.key==='F4')){e.preventDefault();zoom();panelTo(e.key==='F3'?'Mission Control':'Launchpad');return}
      if ((e.metaKey || e.ctrlKey) && (e.code === 'Space' || e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) { zoom(); searchDesk(v => !v) }
      }
    }
    window.addEventListener('keydown', shortcut, true)
    return () => window.removeEventListener('keydown', shortcut, true)
  })
  const [closed,shut] = useState(false)
  const state = {
    closed,shut,
    visitorsOpen, setVisitorsOpen,
    tray,drawer,setTray,layout,miniPlayer,reveal,immersive,setImmersive,
    prefs,configure,panel,panelTo,muted,sound,spotlight, searchDesk, appearance, mode,
    app,
    flat,
    reading,
    open,
    typeCommand,
    project,
    lab,
    folder,
    explore,
    windows,
    show,
    hide,
    backFrom,
    view,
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
        (full ? 'full' : '') + (immersive?' immersive':'') +
        (!deskReady && !flat && !focus && !immersive ? ' starting-desk' : '')
      }
    >
      {!flat && loadDesk && (deskReady || (!focus && !immersive)) && (
        <RenderGuard fallback={() => setFlat(true)}>
          <Suspense fallback={null}>
            <Scene state={state} holo={holo} onReady={setDeskReady} />
          </Suspense>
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
              sound(muted)
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}Audio {muted ? 'off' : 'on'}
          </button>
          {deskReady && !full && <button className="control" onClick={()=>{if(!closed)zoom(false);shut(!closed)}}>{closed?'Open lid':'Close lid'}</button>}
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
            {[
              [Github, 'GitHub'],
              [Linkedin, 'LinkedIn'],
              [Twitter, 'Twitter'],
            ].map(([Icon, name]) => (
              <button key={name} aria-label={name} title={name} onClick={() => open(name)}>
                <Icon />
              </button>
            ))}
            <a aria-label="Email" href={'mailto:' + profile.email}>
              <Mail />
            </a>
          </nav>
        </footer>
      )}
    </main>
  )
}
