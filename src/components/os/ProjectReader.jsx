import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Link2,
  Minimize,
  Layers,
  Box,
  Clock3,
  Volume2,
  VolumeX,
  Captions,
  Play,
  Pause,
  Maximize,
  Terminal,
  X,
} from 'lucide-react'
import { projects, labs } from '../../portfolioData'
import { stories } from '../../stories'
import { Command } from './TerminalApp'
import './reader.css'
import { CodeMark, PdfMark } from './Viewers'
import BdmReport, { BdmBlock } from './BdmReport'

import {film as asset,useSmall} from './media'

// Start frames of the narration takes in the 24 fps BDM film.
const narration = [
  [9, "At Handi Masters, just seven tables served seven hundred and three orders in three months."],
  [149, "I wanted to find room for growth without slowing down dinner."],
  [257, "I matched sales to food costs. That left a gross margin of thirty-nine point seven percent."],
  [402, "So I looked for ways to earn more per order before considering discounts."],
  [523, "From six until nine in the evening, the restaurant earned fifty-six and a half percent of its sales."],
  [674, "Seven o’clock was the peak. I recommended preparing ingredients ahead of the rush."],
  [817, "Friday led with eighty-three customers, but Thursday brought in the least revenue."],
  [941, "To judge a lunch trial fairly, I’d compare Thursdays with Thursdays."],
  [1065, "In October, the kitchen bought thirty-two litres of curd and used only four."],
  [1185, "That eightfold gap led me to suggest smaller deliveries and a daily waste log."],
  [1326, "Beetroot had the opposite problem. Just over one day of stock remained."],
  [1440, "I proposed setting a reorder point for each ingredient, based on daily use and delivery time."],
  [1601, "On the menu sheet, each non-vegetarian thali earned two hundred and twenty rupees after food costs."],
  [1767, "Just fifty-nine sales contributed nearly thirteen thousand rupees, more than the popular chicken dish."],
  [1942, "Smaller portions made up almost fifty-three percent of portion sales."],
  [2046, "That gave me a starting point for a quick lunch menu using ingredients already in the kitchen."],
  [2199, "The average dine-in bill was nearly three times the takeaway bill."],
  [2303, "I proposed a takeaway bundle around three hundred rupees, with a check on profit after packaging."],
  [2475, "Only one in five Handi orders included a starter."],
  [2560, "I’d test offering a quick side while customers wait, and time the main course to catch delays."],
  [2718, "At peak hours, UPI accounted for sixty-two percent of payment entries."],
  [2841, "I’d keep a QR code in sight and measure how quickly customers could pay."],
  [2970, "I turned these findings into a hundred-day plan. First, check stock and service times. Then test lunch and takeaway bundles."],
  [3180, "I’d expand only if daily profit rose and dinner stayed on time."],
]

function Movie({ project, expanded, onExpand }) {
  const mini=useSmall()[project.slug]
  const [sharp,ready]=useState(false)
  useEffect(()=>{
    const img=new Image()
    img.fetchPriority='high'
    img.onload=()=>ready(true)
    img.src=asset(project.slug+'.jpg')
    return ()=>{img.onload=null}
  },[project.slug])
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const [started, setStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const narrated = project.slug === 'restaurant-analytics'
  const [duration, setDuration] = useState(narrated ? 137 : 20)
  const [muted, mute] = useState(false)
  const [captions, showCaptions] = useState(false)
  const caption = captions && narrated && narration.findLast(([frame]) => frame <= elapsed * 24)?.[1]
  const format = (seconds) =>
    Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
  function toggle() {
    const el = video.current
    if (el.paused)
      el.play().catch((e) => {
        if (e.name !== 'AbortError') setError(true)
      })
    else el.pause()
  }
  const desc =
    project.slug === 'trekking'
      ? 'Dashboard walkthrough'
      : project.lab
        ? 'Concept animation'
        : narrated ? 'Case study in motion' : 'Animated explainer'
  return (
    <div className="movie-slot">
      <figure className={expanded ? 'movie-expanded' : ''}>
        <div className="story-movie">
          <video
            playsInline
            muted={muted}
            ref={video}
            disablePictureInPicture
            controlsList="nofullscreen noremoteplayback"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
            onPause={() => setPlaying(false)}
            onClick={toggle}
            preload="none"
            aria-label={project.name + ' — ' + desc}
            poster={sharp||!mini?asset(project.slug+'.jpg'):mini}
            src={asset(project.slug + '.webm')}
            onPlay={() => {
              setStarted(true)
              setPlaying(true)
            }}
            onEnded={() => setPlaying(false)}
            onError={() => setError(true)}
          />
          {!started && !error && (
            <button
              className="movie-launch"
              aria-label={'Play ' + project.name + ' video'}
              onClick={toggle}
            >
              <span>
                <Play fill="currentColor" size={23} />
              </span>
            </button>
          )}
          {error && (
            <div className="movie-error">
              This browser couldn’t play the video.{' '}
              <a href={asset(project.slug + '.webm')} download={project.slug + '.webm'}>
                Download WebM
              </a>
            </div>
          )}
        </div>
        {captions && narrated && <div className="bd-subtitles">{caption}</div>}
        <figcaption>
          {started && !error ? (
            <div className="reader-player">
              <button aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
                {playing ? <Pause /> : <Play />}
              </button>
              {narrated && <>
                <button aria-label={muted ? 'Unmute narration' : 'Mute narration'} onClick={() => mute(!muted)}>
                  {muted ? <VolumeX /> : <Volume2 />}
                </button>
                <button aria-label="English captions" aria-pressed={captions} onClick={() => showCaptions(!captions)}>
                  <Captions />
                </button>
              </>}
              <input
                aria-label="Video position"
                type="range"
                min={0}
                max={duration}
                step={0.05}
                value={elapsed}
                onChange={(e) => {
                  video.current.currentTime = Number(e.target.value)
                  setElapsed(Number(e.target.value))
                }}
              />
              <span>
                {format(elapsed)} / {format(Math.round(duration))}
              </span>
              <button
                aria-label={expanded ? 'Restore video' : 'Expand video inside MacBook'}
                onClick={onExpand}
              >
                {expanded ? <Minimize /> : <Maximize />}
              </button>
            </div>
          ) : (
            <>
              <span>{desc}</span>
              <span>{format(Math.round(duration))} · {narrated ? 'Narrated' : 'Silent'}</span>
            </>
          )}
        </figcaption>
      </figure>
    </div>
  )
}

export default function ProjectReader(s) {
  const p = s.project,
    story = stories[p.slug],
    items = p.lab ? labs : projects
  const index = items.indexOf(p),
    next = items[(index + 1) % items.length]
  const scroll = useRef(),
    progress = useRef(),
    field = useRef()
  const [command, setCommand] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [panel, setPanel] = useState('')
  const [copied, setCopied] = useState(false)
  const link = useRef()
  const report = useRef()
  const bdm = p.slug === 'restaurant-analytics'
  const tools = useRef()
  useEffect(() => {
    if (!bdm || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('bt-entered')
        observer.unobserve(entry.target)
      }
    }, {root:scroll.current})
    scroll.current.querySelectorAll('.bd-story .bd-card, .bd-story h2, .bd-story .bd-table').forEach(el=>observer.observe(el))
    return () => observer.disconnect()
  }, [bdm])
  async function copyLink() {
    link.current.select()
    try {
      await navigator.clipboard.writeText(p.url)
      setCopied(true)
    } catch {
      setCopied(document.execCommand('copy'))
    }
  }
  const [section, highlight] = useState(0)
  const minutes = Math.ceil(story.sections.flat().filter(t => typeof t === 'string').join(' ').split(/\s+/).length / 210)
  useEffect(() => {
    if (!s.reading) scroll.current?.querySelectorAll('video').forEach(video => video.pause())
    else if (!s.panel && !s.tray && !s.spotlight) scroll.current.focus({ preventScroll: true })
  }, [p, s.reading])
  useEffect(() => {
    if (command) field.current?.focus({ preventScroll: true })
  }, [command])
  function close() {
    s.run('back')
  }
  function read() {
    const el = scroll.current
    const fraction = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
    progress.current.style.transform = 'scaleX(' + fraction + ')'
    let active = 0
    const rect = el.getBoundingClientRect()
    el.querySelectorAll('article section').forEach((node, i) => {
      if (node.getBoundingClientRect().top < rect.top + rect.height * 0.37) active = i
    })
    highlight(fraction > 0.99 ? story.sections.length - 1 : active)
  }
  useEffect(() => {
    function keys(e) {
      if (!s.reading || s.tray || s.panel || s.spotlight || e.defaultPrevented) return
      if (e.target.closest?.('.bd-report') && e.key !== 'Escape') return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'Escape') {
        e.preventDefault()
        if (command) setCommand(false)
        else if (panel) setPanel('')
        else if (expanded) setExpanded(false)
        else {
          close()
          return
        }
        scroll.current.focus({ preventScroll: true })
      } else if (!expanded && !panel && !command && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault()
        setCommand(true)
        field.current.value = e.key
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })
  function jump(i) {
    const target = report.current && i === -1 ? report.current : scroll.current.querySelectorAll('article section')[i]
    scrollToTarget(target)
  }
  function scrollToTarget(target) {
    const el = scroll.current
    const bdmOffset = bdm && target.closest('.bd-story') ? 78 : 34
    el.scrollTo({
      top:
        el.scrollTop +
        ((target.getBoundingClientRect().top - el.getBoundingClientRect().top) * el.offsetHeight) /
          el.getBoundingClientRect().height -
        bdmOffset,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section
      className={'story-reader' + (bdm ? ' bd-paper' : '') + (expanded ? ' watching' : '')}
      style={{ '--ink': bdm ? '#a54b17' : p.color }}
      aria-labelledby="story-title"
    >
      <div className="reader-bar">
        <button onClick={close} className="story-back">
          <ArrowLeft /> {p.lab ? 'AI Lab' : 'Projects'}
        </button>
        <span className="reader-name">
          <img src="./mark.svg" alt="" /> Satyam Kumar
        </span>
        <div className="reader-tools">
          <button
            title="Project workflow"
            onClick={() => {
              setCommand(false)
              setPanel('workflow')
            }}
          >
            <Box />
            <span>Workflow</span>
          </button>
          <button
            aria-label="Toggle terminal"
            aria-pressed={command}
            onClick={() => setCommand(!command)}
          >
            <Terminal />
          </button>
          <button aria-label="Close article" onClick={close}>
            <X />
          </button>
        </div>
        <div className="story-progress" ref={progress} />
      </div>
      <div className="story-scroll" ref={scroll} onScroll={read} tabIndex={0}>
        <div className="story-top">
          <div className="story-layout story-hero">
            <div>
              <div className="eyebrow">
                {p.lab ? 'Concept' : 'Case study'} 0{index + 1} <i /> {story.category}
              </div>
              <h1 id="story-title">{p.name}</h1>
              <p>{story.intro}</p>
              <div className="story-tags">
                {p.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="story-meta">
                <Clock3 size={15} />
                {minutes} min read
                {bdm && <button className="launch-app" onClick={() => scrollToTarget(tools.current)}>Explore the case study</button>}
                {bdm && <button className="launch-app" onClick={() => jump(-1)}>Explore 14 figures</button>}
                {!p.lab &&
                  (p.slug === 'restaurant-analytics' ? (
                    <button className="launch-app" onClick={() => s.view('pdf', 'bdm')}>
                      <PdfMark /> Open in PDF Reader
                    </button>
                  ) : (
                    <button className="launch-app" onClick={() => s.view('code', p.slug)}>
                      <CodeMark /> Open in VS Code
                    </button>
                  ))}
                {p.url && (
                  <button
                    className="project-link"
                    onClick={() => {
                      setCommand(false)
                      setPanel('link')
                    }}
                  >
                    <Link2 size={16} /> {p.slug === 'linuxmaster' ? 'Demo link' : 'Capstone link'}
                  </button>
                )}
              </div>
            </div>
            <Movie
              project={p}
              expanded={expanded}
              onExpand={() => {
                setCommand(false)
                setExpanded(!expanded)
              }}
            />
          </div>
        </div>
        {bdm && <BdmReport anchor={report} chapter={jump} tools={tools} onFigure={n => {
          const target = scroll.current.querySelector('[data-figure="' + n + '"]')
          target.focus({preventScroll:true})
          scrollToTarget(target)
        }} />}
        {bdm && <div className="bt-journey">
          <div role="group" aria-label="Business journey">
            {[['Problem',0],['Demand',1],['Stock',2],['Menu',4],['Orders',5],['Plan',7]].map(([name,start],i,list)=>
              <button key={name} onClick={()=>jump(start)} aria-current={section>=start && section<(list[i+1]?.[1] ?? 9) ? 'step' : undefined}
                className={section>=start?'bt-past':''}>{name}</button>)}
          </div>
        </div>}
        <div className={'story-layout story-body' + (bdm ? ' bd-story' : '')}>
          <aside>
            <div className="eyebrow">In this article</div>
            {story.sections.map(([title], i) => (
              <button
                key={title}
                aria-current={section === i ? 'location' : undefined}
                onClick={() => jump(i)}
              >
                <span>0{i + 1}</span>
                {title}
              </button>
            ))}
          </aside>
          <article>
            {story.sections.map(([title, ...paragraphs]) => (
              <section key={title}>
                <h2>{title}</h2>
                {paragraphs.map((t) => typeof t === 'object' ? (
                  <BdmBlock key={t.table || t.figure || 'cards'} block={t} />
                ) : (
                  <p key={t}>{t}</p>
                ))}
              </section>
            ))}
            <button className="next-story" onClick={() => s.open('Finder', next)}>
              <span>
                <small>Next {p.lab ? 'concept' : 'project'}</small>
                {next.name}
              </span>
              <ArrowRight />
            </button>
          </article>
        </div>
      </div>
      {panel && (
        <div className="reader-shade">
          <button
            className="panel-dismiss"
            aria-label="Return to article"
            onClick={() => setPanel('')}
          />
          <section className="reader-panel">
            <button aria-label="Close panel" onClick={() => setPanel('')}>
              <X />
            </button>
            <div className="eyebrow">
              <Layers size={17} /> {panel === 'link' ? 'Project link' : 'Project workflow'}
            </div>
            <h2>{p.name}</h2>
            {panel === 'link' ? (
              <div className="link-row">
                <input
                  ref={link}
                  aria-label="Project URL"
                  readOnly
                  value={p.url}
                  onFocus={(e) => e.target.select()}
                />
                <button onClick={copyLink}>{copied ? 'Copied' : 'Copy link'}</button>
              </div>
            ) : (
              <ol>
                {p.steps.map((step, i) => (
                  <li key={step}>
                    <b>0{i + 1}</b>
                    {step}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
      <div hidden={!command} className="story-shell">
        <Command {...s} input={field} value="" />
        <button aria-label="Hide terminal" onClick={() => setCommand(false)}>
          <X />
        </button>
      </div>
    </section>
  )
}
