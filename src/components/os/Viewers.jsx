import {lazy,Suspense} from 'react'
import {PageImage,useSmall,warm} from './media'
const Workbench=lazy(()=>import('./Sandbox'))
import Examples from './Examples'
import { memo, useState, useEffect, useLayoutEffect, useRef } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  FileCode2,
  Files,
  Check,
  Copy,
  WrapText,
  Minus,
  Plus,
  Download,
  PanelLeft,
  ChevronDown,
  Folder,
  Search,
  LockKeyhole,
} from 'lucide-react'
import { projects } from '../../portfolioData'

export const documents = [
  { id: 'resume', name: 'Satyam Kumar — Résumé', summary: 'Education, skills and projects', pages: 1 },
  { id: 'bdm', name: 'Restaurant Analytics', summary: 'BDM capstone · Handi Masters', pages: 20 },
  {
    id: 'cloud',
    name: 'Cloud Computing',
    summary: 'NPTEL · IIT Kharagpur · Elite',
    pages: 1,
    certificate: true,
  },
  {
    id: 'ethical',
    name: 'Ethical Hacking',
    summary: 'NPTEL · IIT Kharagpur',
    pages: 1,
    certificate: true,
  },
]
const library = JSON.parse(document.getElementById('library-data')?.textContent || '{}')
const asset = (file) => library[file] || './library/' + file
export function CodeMark() {
  return (
    <svg aria-hidden="true" className="code-mark" viewBox="0 0 32 32">
      <path fill="#0877b9" d="M30 4 23 1 2 21v3l4 3L30 10Z" />
      <path fill="#18a5ef" d="m30 28-7 3L2 11V8l4-3 24 17Z" />
      <path fill="#36baff" d="M23 1 30 4v24l-7 3Z" />
    </svg>
  )
}
export function PdfMark() {
  return (
    <svg aria-hidden="true" className="pdf-mark" viewBox="0 0 32 32">
      <path fill="#ff5659" d="M7 1h13l7 7v20q0 3-3 3H7q-3 0-3-3V4q0-3 3-3" />
      <path fill="#ffb6b5" d="M20 1v5q0 2 2 2h5" />
      <text
        x="15.6"
        y="22.5"
        textAnchor="middle"
        fontFamily="Arial,sans-serif"
        fontSize="9.5"
        fontWeight="bold"
        fill="white"
      >
        PDF
      </text>
    </svg>
  )
}
const nameOf = (path) => path.split('/').pop()
const langs = {
  ts: 'TypeScript',
  vue: 'Vue',
  py: 'Python',
  sql: 'SQL',
  css: 'CSS',
  html: 'HTML',
  txt: 'Text',
}
const language = (path) => langs[path.split('.').pop()] || 'Text'
function Highlight({ line }) {
  const parts = line.split(
    /(\/\/.*|#.*|-- .*|".*?"|'.*?'|\b(?:import|export|function|from|as|const|let|def|class|if|else|elif|return|try|except|with|for|in|not|and|or|async|await|true|false|True|False|None|null|interface|type|SELECT|FROM|WHERE|CREATE|TABLE|INSERT|INTO|VALUES)\b|\b\d+\b|\b\w+(?=\())/g,
  )
  return parts.map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <span
        key={i}
        className={
          /^(#|\/\/|--)/.test(part)
            ? 'comment'
            : /^['"]/.test(part)
              ? 'string'
              : /^\d/.test(part)
                ? 'number'
                : parts[i + 1]?.startsWith('(')
                  ? 'method'
                  : 'keyword'
        }
      >
        {part}
      </span>
    ),
  )
}
let sourceRequest
function Code(props) {
  const [files, setFiles] = useState(null)
  const [error, fail] = useState(false)
  useEffect(() => {
    const embedded = document.getElementById('source-data')
    sourceRequest ??= embedded
      ? Promise.resolve(JSON.parse(embedded.textContent))
      : fetch('./sources.json').then((r) => {
          if (!r.ok) throw Error('Source unavailable')
          return r.json()
        })
    sourceRequest.then(setFiles).catch(() => {
      sourceRequest = null
      fail(true)
    })
  }, [])
  if (!files)
    return (
      <p className="empty-files">
        {error ? 'Could not load files. Close and reopen VS Code to retry.' : 'Opening files…'}
      </p>
    )
  return <Workspace {...props} sources={files} />
}
function Workspace({ id, mobile, sources }) {
  const [slug, setSlug] = useState(id),
    [file, choose] = useState(Object.keys(sources[id])[0])
  const [side, toggle] = useState(!mobile),
    [wrap, wrapLines] = useState(mobile),
    [query, filter] = useState(''),
    [copied, copy] = useState(false)
  useEffect(() => toggle(!mobile), [mobile])
  const [demo,showDemo]=useState(false)
  const code = sources[slug][file]
  const groups = {}
  for (const path of Object.keys(sources[slug])) {
    if (!path.toLowerCase().includes(query.toLowerCase())) continue
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : 'Root'
    ;(groups[folder] ??= []).push(path)
  }
  function select(path) {
    choose(path)
    copy(false)
    if (mobile) toggle(false)
  }
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      copy(true)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(body.current)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      copy('Select and copy')
    }
    setTimeout(() => copy(false), 1800)
  }
  const body = useRef()
  return (
    <div className={'ide ' + (side ? 'show-files' : '')}>
      <div className="activity">
        <button title="Toggle file explorer" aria-pressed={side} onClick={() => toggle(!side)}>
          <Files />
        </button>
        <button
          title="Find file"
          onClick={() => {
            toggle(true)
            requestAnimationFrame(() => body.current?.closest('.ide')?.querySelector('input')?.focus())
          }}
        >
          <Search />
        </button>
      </div>
      {side && (
        <aside className="ide-files">
          <b>
            Explorer
            <button aria-label="Hide files" onClick={() => toggle(false)}>
              <X />
            </button>
          </b>
          <label>
            <Search />
            <input
              placeholder="Filter files"
              aria-label="Filter files"
              value={query}
              onChange={(e) => filter(e.target.value)}
            />
          </label>
          <div>
            {Object.entries(groups).map(([dir, paths]) => (
              <details key={dir} open>
                <summary>
                  <ChevronDown />
                  <Folder />
                  {dir}
                </summary>
                {paths.map((path) => (
                  <button
                    key={path}
                    aria-current={path === file ? 'true' : undefined}
                    onClick={() => select(path)}
                  >
                    <FileCode2 />
                    {nameOf(path)}
                  </button>
                ))}
              </details>
            ))}
            {!Object.keys(groups).length && <p>No matching files</p>}
          </div>
        </aside>
      )}
      <div className="editor">
        <button className="run-examples" onClick={()=>showDemo(true)}>▶ Run examples</button>
        {demo && <Examples close={()=>showDemo(false)}/>} 
        {!file ? (
          <div className="closed-file" ref={body}>
            <CodeMark />
            <p>No file open</p>
            <button
              onClick={() => {
                filter('')
                toggle(true)
              }}
            >
              <Files /> Browse files
            </button>
          </div>
        ) : (
          <>
            <div className="file-tabs">
              <button aria-label="Show files" onClick={() => toggle(!side)}>
                <Files />
              </button>
              <span title={file}>
                <FileCode2 />
                <span className="tab-name">{nameOf(file)}</span>
                <button
                  className="close-file"
                  aria-label={'Close tab ' + nameOf(file)}
                  title="Close tab"
                  onClick={() => {
                    choose(null)
                    copy(false)
                  }}
                >
                  <X />
                </button>
              </span>
              <button title="Word wrap" aria-pressed={wrap} onClick={() => wrapLines(!wrap)}>
                <WrapText />
              </button>
              <button title="Copy code" onClick={copyCode}>
                {copied === true ? <Check /> : <Copy />}
              </button>
            </div>
            <div className="path">
              {copied
                ? copied === true
                  ? 'Copied to clipboard'
                  : copied
                : file.split('/').join('  ›  ')}
            </div>
            <div className="source-note">
              {slug === 'retail-ai'
                ? 'Illustrative example · synthetic data'
                : slug === 'trekking'
                  ? 'Application source · credentials removed'
                  : 'Source selection · quiz-iitm'}
            </div>
            <div key={file} className={'lines ' + (wrap ? 'wrap' : '')} tabIndex={0} ref={body}>
              {code.split('\n').map((line, i) => (
                <div key={i} data-line={i + 1}>
                  <code>
                    <Highlight line={line} />
                    {'\n'}
                  </code>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="status-line">
        <select
          aria-label="Code project"
          value={slug}
          onChange={(e) => {
            const key = e.target.value
            setSlug(key)
            filter('')
            select(Object.keys(sources[key])[0])
          }}
        >
          {projects
            .filter((p) => sources[p.slug])
            .map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
                {p.slug === 'retail-ai' ? ' · Example' : ''}
              </option>
            ))}
        </select>
        <span>{file ? language(file) : ''}</span>
        <span>
          <LockKeyhole />
          Read only
        </span>
      </div>
    </div>
  )
}
function Pdf({ id, mobile, active }) {
  const thumbs=useSmall()
  const [doc, setDoc] = useState(documents.find((d) => d.id === id)),
    [page, go] = useState(1),
    [zoom, scale] = useState(100),
    [side, toggle] = useState(!mobile)
  useEffect(() => toggle(!mobile), [mobile])
  const preview = (n) => asset(doc.id + '-' + n + '.webp')
  const url = doc.id === 'resume' ? './Satyam-Kumar-Resume.pdf' : asset(doc.id + '.pdf')
  function turn(n) {
    go(Math.min(doc.pages, Math.max(1, n)))
  }
  useLayoutEffect(() => {
    if (!active) return
    const arrows = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || /INPUT|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') turn(page + 1)
      if (e.key === 'ArrowLeft') turn(page - 1)
    }
    window.addEventListener('keydown', arrows)
    return () => window.removeEventListener('keydown', arrows)
  }, [page, doc, active])
  return (
    <div className="pdf-view">
      <div className="pdf-controls">
        <button title="Page thumbnails" aria-pressed={side} onClick={() => toggle(!side)}>
          <PanelLeft />
        </button>
        <select
          aria-label="PDF document"
          value={doc.id}
          onChange={(e) => {
            setDoc(documents.find((d) => d.id === e.target.value))
            go(1)
            scale(100)
            if (mobile) toggle(false)
          }}
        >
          {documents.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
              {d.id === 'bdm' ? ' · BDM' : ''}
            </option>
          ))}
        </select>
        <div>
          <button title="Previous page" disabled={page === 1} onClick={() => turn(page - 1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {page} / {doc.pages}
          </span>
          <button title="Next page" disabled={page === doc.pages} onClick={() => turn(page + 1)}>
            <ChevronRight />
          </button>
        </div>
        <div>
          <button title="Zoom out" disabled={zoom <= 50} onClick={() => scale(zoom - 25)}>
            <Minus />
          </button>
          <button title="Fit width" onClick={() => scale(100)}>
            {zoom}%
          </button>
          <button title="Zoom in" disabled={zoom >= 300} onClick={() => scale(zoom + 25)}>
            <Plus />
          </button>
        </div>
        <a title="Download PDF" aria-label="Download PDF" download={doc.name + '.pdf'} href={url}>
          <Download />
        </a>
      </div>
      <div className="pdf-work">
        {side && (
          <aside>
            {Array.from({ length: doc.pages }, (_, i) => (
              <button
                key={i}
                aria-label={'Page ' + (i + 1)}
                aria-current={page === i + 1 ? 'page' : undefined}
                onClick={() => {
                  turn(i + 1)
                  if (mobile) toggle(false)
                }}
              >
                <img src={thumbs[doc.id+'-'+(i+1)] || (library[doc.id+'-'+(i+1)+'.webp']?preview(i+1):undefined)} width="100" height={doc.pages>1?141:74} decoding="async" loading="lazy" alt="" onPointerEnter={()=>warm(preview(i+1))}/>
                {i + 1}
              </button>
            ))}
          </aside>
        )}
        <div className="paper-scroll" key={doc.id + page} tabIndex={0}>
          <PageImage src={preview(page)} zoom={zoom} mini={thumbs[doc.id+'-'+page]}
            label={doc.name+', page '+page+' of '+doc.pages} download={url}
            next={active&&page<doc.pages?preview(page+1):null}/>
        </div>
      </div>
    </div>
  )
}
export const Viewer = memo(function Viewer({ win, active, compact }) {
  const Pane = win.name === 'VS Code' ? Code : Pdf
  return (
    <section className="viewer"><Suspense fallback={<p role="status">Opening editor…</p>}>
      {win.name==='VS Code' ? <Workbench key={win.version} source={win.id!=='temporary'}>
        <Code id={win.id==='temporary'?'linuxmaster':win.id} mobile={compact} active={active}/>
      </Workbench> : <Pane key={win.version} id={win.id} mobile={compact} active={active} />}
    </Suspense></section>
  )
})
