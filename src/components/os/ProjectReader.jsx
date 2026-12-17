import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Link2,
  Minimize,
  Layers,
  Box,
  Clock3,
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

const films = JSON.parse(document.getElementById('film-data')?.textContent || '{}')
const asset = (name) => films[name] || './films/' + name

function Movie({ project, expanded, onExpand }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const [started, setStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(project.slug === 'restaurant-analytics' ? 72 : 20)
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
        : project.slug === 'restaurant-analytics' ? 'Case study in motion' : 'Animated explainer'
  return (
    <div className="movie-slot">
      <figure className={expanded ? 'movie-expanded' : ''}>
        <div className="story-movie">
          <video
            playsInline
            ref={video}
            disablePictureInPicture
            controlsList="nofullscreen noremoteplayback"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
            onPause={() => setPlaying(false)}
            onClick={toggle}
            preload="metadata"
            aria-label={project.name + ' — ' + desc}
            poster={asset(project.slug + '.jpg')}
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
        <figcaption>
          {started && !error ? (
            <div className="reader-player">
              <button aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
                {playing ? <Pause /> : <Play />}
              </button>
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
                {format(elapsed)} / {format(duration)}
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
              <span>{format(duration)} · Silent</span>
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
    scroll.current.focus({ preventScroll: true })
  }, [p])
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
    el.scrollTo({
      top:
        el.scrollTop +
        ((target.getBoundingClientRect().top - el.getBoundingClientRect().top) * el.offsetHeight) /
          el.getBoundingClientRect().height -
        34,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section
      className={'story-reader' + (expanded ? ' watching' : '')}
      style={{ '--ink': p.color }}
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
        {bdm && <BdmReport anchor={report} onFigure={n => {
          const target = scroll.current.querySelector('[data-figure="' + n + '"]')
          target.focus({preventScroll:true})
          scrollToTarget(target)
        }} />}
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
