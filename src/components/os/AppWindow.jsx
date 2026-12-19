import { useState, useRef, useEffect } from 'react'
import { ArrowLeft, Minus, X, Maximize2, Minimize2, Grip } from 'lucide-react'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const edges = ['n', 'e', 's', 'w', 'ne', 'nw', 'sw', 'se']
function defaults(name, W, H, mobile) {
  const [rw, rh, offset] = {
    Safari:[.88,.95,.5], Spotify:[.7,.97,.4], 'System Settings':[.73,.93,.6],
    Notes: [0.82, 0.93, 0.6],
    Terminal: [0.85, 0.9, 0.5],
    Mail: [0.77, 0.96, 0.5], Article: [1, 1, 0.5],
    Finder: [0.96, 0.97, 0.5],
    'VS Code': [0.91, 0.94, 0.78],
    'PDF Reader': [0.87, 0.93, 0.25],
    LinkedIn: [0.68, 0.9, 0.32],
    Twitter: [0.58, 0.88, 0.62],
    GitHub: [0.75, 0.92, 0.54],
  }[name] || [0.79,0.95,0.5]
  const w = mobile ? W - 6 : Math.round(W * rw),
    h = mobile ? H - 6 : Math.round(H * rh)
  return { x: Math.round((W - w) * offset), y: Math.round((H - h) * 0.53), w, h }
}

export default function AppWindow({
  layout,
  overview,
  win,
  stage,
  active,
  z,
  focus,
  hide,
  back,
  mobile,
  title,
  children,
}) {
  const { name, minimized } = win
  const [custom, setCustom] = useState(null)
  const large=win.side==='max'
  const maximize=on=>layout(name,on?'max':'free')
  const half=win.side==='left'||win.side==='right'
  const vertical=stage.width<680
  const second=win.side==='right'
  const drag = useRef(null)
  const root = useRef(null)
  const { width: W, height: H } = stage
  const minW = Math.min(W, mobile ? Math.min(286, W * 0.93) : name === 'Terminal' ? 670 : 420)
  const minH = Math.min(H, mobile ? Math.min(310, H * 0.76) : 295)
  const base = custom || defaults(name, W, H, mobile)
  const w=win.mini?Math.min(W,410):half?(vertical?W:W/2-4):large?W:clamp(base.w,minW,W)
  const h=win.mini?Math.min(H,195):half?(vertical?H/2-4:H):large?H:clamp(base.h,minH,H)
  const [pos,moveMini]=useState(null)
  const x=win.mini?clamp(pos?.x??W-w,0,W-w):half?(second&&!vertical?W-w:0):large?0:clamp(base.x,0,W-w)
  const y=win.mini?clamp(pos?.y??H-h,0,H-h):half?(second&&vertical?H-h:0):large?0:clamp(base.y,0,H-h)
  function begin(e, edge) {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
    const desk = root.current.parentElement.getBoundingClientRect()
    if (!desk.width || !desk.height) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      edge,
      id: e.pointerId,
      x,
      y,
      w,
      h,
      startX: e.clientX,
      startY: e.clientY,
      sx: W / desk.width,
      sy: H / desk.height,
      grab: (e.clientX - desk.left) / desk.width,
      full: large||half,
      autoFit: !custom && (mobile || name === 'Finder'),
    }
  }
  function move(e) {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dx = (e.clientX - d.startX) * d.sx,
      dy = (e.clientY - d.startY) * d.sy
    if (!d.moved && Math.hypot(dx, dy) < 3) return
    d.moved = true
    if(win.mini){moveMini({x:d.x+dx,y:d.y+dy});return}
    if(d.full&&(large||half))maximize(false)
    if (!d.edge) {
      // Pull nearly full windows away from the screen edge on the first drag.
      const w = d.autoFit ? clamp(W * 0.86, minW, W) : d.full ? clamp(base.w, minW, W) : d.w
      const h = d.autoFit ? clamp(H * 0.84, minH, H) : d.full ? clamp(base.h, minH, H) : d.h
      setCustom({
        w,
        h,
        x: clamp(d.x + dx + (d.w - w) * d.grab, 0, W - w),
        y: clamp(d.y + dy, 0, H - h),
      })
      return
    }
    const left = d.edge.includes('w') ? clamp(d.x + dx, 0, d.x + d.w - minW) : d.x
    const top = d.edge.includes('n') ? clamp(d.y + dy, 0, d.y + d.h - minH) : d.y
    const right = d.edge.includes('e') ? clamp(d.x + d.w + dx, d.x + minW, W) : d.x + d.w
    const bottom = d.edge.includes('s') ? clamp(d.y + d.h + dy, d.y + minH, H) : d.y + d.h
    setCustom({ x: left, y: top, w: right - left, h: bottom - top })
  }
  function minimize() {
    const el = root.current
    const dock = el.closest('.os').querySelector('[data-icon="' + name + '"]') || el.closest('.os').querySelector('.dock')
    const rect = el.getBoundingClientRect(),
      target = dock.getBoundingClientRect()
    el.style.setProperty(
      '--dock-x',
      ((target.left + target.width / 2 - rect.left) / rect.width - 0.5) * 100 + '%',
    )
    el.style.setProperty(
      '--dock-y',
      ((target.top + target.height / 2 - rect.top) / rect.height - 0.5) * 100 + '%',
    )
    hide(name, true)
  }
  useEffect(() => {
    // A drag can suppress the next tap. Handle it on touchend and prevent
    // the browser from clicking through a moved or closed window.
    const bar = root.current.querySelector('.titlebar')
    function tap(e) {
      const button = e.target.closest('button')
      if (!button || e.changedTouches.length !== 1 || e.touches.length || !e.cancelable) return
      e.preventDefault()
      const { clientX, clientY } = e.changedTouches[0]
      if (button.contains(document.elementFromPoint(clientX, clientY))) button.click()
    }
    bar.addEventListener('touchend', tap, { passive: false })
    return () => bar.removeEventListener('touchend', tap)
  }, [])
  function stop(e) {
    const d=drag.current
    if(e.pointerId!==d?.id)return
    drag.current=null
    if(e.type!=='pointerup'||d.edge||!d.moved||win.mini)return
    const rect=root.current.parentElement.getBoundingClientRect()
    const edge=vertical?e.clientY-rect.top:e.clientX-rect.left
    if(edge<24)layout(name,'left')
    else if(edge>(vertical?rect.height:rect.width)-24)layout(name,'right')
    else if(!vertical&&e.clientY<rect.top+18)maximize(true)
  }
  const handlers = {
    onPointerMove: move,
    onLostPointerCapture: stop,
    onPointerCancel: stop,
    onPointerUp: stop,
  }
  return (
    <div
      ref={root}
      role="group"
      aria-label={name + ' window'}
      data-window={name} data-mini={!!win.mini} data-side={win.side}
      className={
        'window managed flex flex-col ' +
        (name === 'Finder' ? 'explorer-window ' : '') +
        (active ? 'active ' : '') +
        (minimized ? 'minimized ' : '') +
        (large ? 'expanded' : '')
      }
      inert={!!minimized||!!overview}
      style={{ inset: 'auto', left: x, top: y, width: w, height: h, zIndex: z, ...(overview?{left:overview.x,top:overview.y,transformOrigin:"top left",transform:"scale("+Math.min(overview.w/w,overview.h/h)+")",visibility:"visible",opacity:1}: {}) }}
      onPointerDownCapture={() => {
        if (!active) focus(name)
      }}
      onFocusCapture={() => {
        if (!active) focus(name)
      }}
    >
      <div
        className="titlebar flex items-center justify-center"
        {...handlers}
        onPointerDown={(e) => begin(e, '')}
        onDoubleClick={(e) => {
          if (!e.target.closest('button')) maximize(!large)
        }}
      >
        <div className="lights flex">
          <button aria-label={'Close ' + name} title="Close" onClick={() => hide(name)}>
            <X />
          </button>
          <button aria-label={'Minimize ' + name} title="Minimize" onClick={minimize}>
            <Minus />
          </button>
          <button
            aria-label={(large ? 'Restore size of ' : 'Maximize ') + name}
            title={large ? 'Restore size' : 'Maximize'}
            onClick={() => maximize(!large)}
          >
            {large ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <span className="caption">{title}</span>
        {name==='Spotify'&&<button className="mini-switch" aria-label={win.mini?'Expand Spotify':'Mini player'} title={win.mini?'Expand Spotify':'Mini player'} onClick={()=>layout(name,win.mini?'free':'mini')}>{win.mini?<Maximize2/>:<Minimize2/>}</button>}
        {back && (
          <button className="window-back" aria-label="Back" title="Back" onClick={() => back(win)}>
            <ArrowLeft /> <span>Back</span>
          </button>
        )}
        <button
          className="window-close"
          aria-label={'Close ' + name + ' window'}
          title={'Close ' + name}
          onClick={() => hide(name)}
        >
          <X aria-hidden="true" />
        </button>
      </div>
      {children(w < 932)}
      {!win.mini&&edges.map((edge) => (
        <div
          key={edge}
          data-edge={edge}
          className={'sizer edge-' + edge}
          style={{ cursor: edge + '-resize' }}
          {...handlers}
          onPointerDown={(e) => begin(e, edge)}
        >
          {edge === 'se' && <Grip />}
        </div>
      ))}
    </div>
  )
}
