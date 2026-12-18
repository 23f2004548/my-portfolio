import { Explorer } from './DevTools'
import { useState } from 'react'
import {
  BriefcaseBusiness,
  FlaskConical,
  FileText,
  Award,
  UserRound,
  Mail,
  Command as Keys,
  Grid2X2,
  List,
  Search,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  X,
  HardDrive,
  Folder,
  SquareTerminal,
  Github,
  Linkedin,
  ArrowDownAZ,
  ArrowUpZA,
  PanelLeft,
  BookOpen,
  FolderOpen,
  GraduationCap,
} from 'lucide-react'
import { projects, labs, profile } from '../../portfolioData'
import { Command, help } from './TerminalApp'
import { documents, PdfMark, CodeMark } from './Viewers'
import './workspace.css'

const launchers = [
  ['Projects', BriefcaseBusiness, 'folder'],
  ['Workspace', FolderOpen, 'folder'],
  ['AI Lab', FlaskConical, 'folder'],
  ['Documents', FileText, 'folder'],
  ['Certificates', Award, 'folder'],
  ['Terminal', SquareTerminal, 'shell'],
  ['VS Code', CodeMark, 'vs'],
  ['PDF Reader', PdfMark, 'pdf'],
  ['Commands', Keys, 'keys'],
  ['About', UserRound, 'profile'],
  ['Contact', Mail, 'mailbox'],
  ['GitHub', Github, 'git-icon'],
  ['LinkedIn', Linkedin, 'network'],
  ['Résumé', FileText, 'paper-icon', 'resume'],
  ['BDM Report', BookOpen, 'paper-icon', 'bdm'],
  ['Cloud Computing', GraduationCap, 'paper-icon', 'cloud'],
  ['Ethical Hacking', Award, 'paper-icon', 'ethical'],
]
const codes = {
  'retail-ai': 'Retail AI example',
  linuxmaster: 'LinuxMaster source',
  trekking: 'Trekking source',
}
const collectionFor = (folder) =>
  ({
    Projects: projects,
    'AI Lab': labs,
    Documents: documents,
    Certificates: documents.filter((d) => d.certificate),
  })[folder]
function Artwork({ Icon, kind }) {
  return (
    <span className={'finder-icon ' + kind}>
      <Icon />
    </span>
  )
}
function Info({ folder, run }) {
  if (folder === 'About')
    return (
      <div className="info-file">
        <div className="about-hero"><span className="about-avatar">SK</span><div><h2>{profile.name}</h2><p className="eyebrow">Data Science · AI Automation · IIT Madras</p></div></div>
        <p>{profile.bio}</p>
        <h3>About me</h3>
        <p>I turn messy operational data into clear decisions and useful software. My work blends analysis, automation, and thoughtful interfaces.</p>
        <h3>Skills</h3>
        <div className="skill-cloud">{profile.skills.split(', ').map((skill) => <span key={skill}>{skill}</span>)}</div>
        <h3>Community</h3>
        <p>{profile.experience}</p>
        <h3>Journey</h3>
        <div className="timeline"><div><b>2023–2027</b><span>BS Data Science & Applications · IIT Madras</span></div><div><b>Now</b><span>Building AI automation and analytics products</span></div></div>
        <h3>Currently learning</h3>
        <div className="learning-row"><span>Agent workflows</span><span>Data storytelling</span><span>Product design</span></div>
        <h3>Project results</h3>
        <div className="metric-bars">
          {projects.filter(p => p.metric).map(({ slug, name, metric, color }) => (
            <button key={slug} onClick={() => run(slug)} style={{ '--bar': color }}>
              <strong>{name}</strong>
              <b>{metric.percent}%</b>
              <span>{metric.label}</span>
              <span className="metric-track" aria-hidden="true">
                <i style={{ width: metric.percent + '%' }} />
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => document.documentElement.classList.toggle('light-mode')}>
          Toggle light mode
        </button>
        <div className="about-actions"><button onClick={() => run('resume')}>Download résumé <ArrowUpRight /></button><button onClick={() => run('Contact')}>Work with me <ChevronRight /></button></div>
        <h3>Selected case studies</h3>
        <div className="case-study-grid">{projects.slice(0, 3).map((p) => <button key={p.slug} onClick={() => run(p.slug)}><b>{p.name}</b><span>{p.summary}</span><small>{p.tags.slice(0, 3).join(' · ')}</small></button>)}</div>
      </div>
    )
  if (folder === 'Contact')
    return (
      <div className="info-file">
        <h2>Contact Satyam</h2>
        <p>Have a data, automation, or AI project in mind? Send a note and I’ll get back to you.</p>
        <form className="contact-form" action={'mailto:' + profile.email} method="post" encType="text/plain">
          <input name="name" placeholder="Your name" aria-label="Your name" required />
          <input name="subject" placeholder="What can I help with?" aria-label="Subject" required />
          <textarea name="message" placeholder="Tell me a little about it" aria-label="Message" rows="4" required />
          <button type="submit">Compose email <Mail /></button>
        </form>
        {[[profile.email, 'mailto:' + profile.email]].map(([label, url]) => (
          <a key={label} href={url} target="_blank" rel="noreferrer">
            {label}
            <ArrowUpRight />
          </a>
        ))}
        {['GitHub', 'LinkedIn', 'Twitter'].map((label) => (
          <button key={label} onClick={() => run(label)}>
            {label}
            <ChevronRight />
          </button>
        ))}
      </div>
    )
  return (
    <div className="command-list">
      {help.map(([key, description]) => {
        const command = key.split(' ')[0]
        return (
          <button
            key={key}
            onClick={() =>
              run(
                {
                  theme: 'theme amber',
                  gravity: 'gravity off',
                  ask: 'ask what are your skills?',
                  open: 'open linuxmaster',
                }[command] || command,
              )
            }
          >
            <strong>{key}</strong>
            <span>{description}</span>
          </button>
        )
      })}
    </div>
  )
}

function ProjectFiles({ item, open, view, grid, active, select }) {
  const [expanded, expand] = useState(true)
  const article = () => open('Finder', item)
  const isCode = !!codes[item.slug]
  const files = [
    ['Case study', FileText, 'Article', 'Read & watch', article],
    ...(item.lab
      ? []
      : isCode
        ? [[codes[item.slug], CodeMark, 'Code', 'VS Code', () => view('code', item.slug)]]
        : [['BDM report.pdf', PdfMark, '20 pages', 'PDF Reader', () => view('pdf', 'bdm')]]),
  ]
  return (
    <div className="file-group" onMouseEnter={select}>
      <div className={'folder-row ' + (active ? 'picked' : '')}>
        {!grid && (
          <button
            className="disclose"
            aria-expanded={expanded}
            aria-label={'Toggle ' + item.name}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <ChevronDown /> : <ChevronRight />}
          </button>
        )}
        <button className="entry-file" title={item.summary} onClick={article}>
          <span>
            <Artwork kind="folder" Icon={item.lab ? FlaskConical : BriefcaseBusiness} />
            <b>{item.name}</b>
          </span>
          <small>{item.lab ? 'Concept' : 'Project'}</small>
          <small>{item.tags[0]}</small>
        </button>
      </div>
      {expanded &&
        !grid &&
        files.map(([name, Icon, type, app, action]) => (
          <button
            key={name}
            className="entry-file nested"
            aria-label={name + ' · ' + item.name}
            onClick={action}
          >
            <span>
              <Icon />
              {name}
            </span>
            <small>{type}</small>
            <small>{app}</small>
          </button>
        ))}
    </div>
  )
}
export default function FinderApp(s) {
  const { folder, explore, open, view } = s
  const [grid, setGrid] = useState(false),
    [filter, search] = useState(''),
    [direction, sort] = useState(0),
    [active, select] = useState(0),
    [expanded, expand] = useState(false)
  const collection = collectionFor(folder)
  const results = collection?.filter((d) =>
    (d.name + ' ' + d.summary + ' ' + (d.tags || []))
      .toLowerCase()
      .includes(filter.toLowerCase().trim()),
  )
  if (direction && results) results.sort((a, b) => direction * a.name.localeCompare(b.name))
  function launch(label, doc) {
    expand(false)
    if (doc) return view('pdf', doc)
    if (label === 'GitHub' || label === 'LinkedIn') return open(label)
    if (label === 'VS Code') return view('code', 'temporary')
    if (label === 'PDF Reader') return view('pdf', 'resume')
    if (label === 'Terminal') return s.mobile ? s.typeCommand() : open('Terminal')
    search('')
    explore(label)
  }
  return (
    <>
      <div className={'explorer ' + (expanded ? 'all-icons' : '')}>
        <aside aria-label="Finder folders">
          <div className="pane-toolbar">
            <HardDrive />
            Macintosh HD
            <ChevronRight />
            <span>Portfolio</span>
            <Grid2X2 />
          </div>
          <div className="pane-path">
            <UserRound />
            Satyam Kumar
            <ChevronRight />
            <Folder />
            Portfolio
          </div>
          <div className="launch-grid">
            {launchers.map(([label, Icon, kind, doc]) => {
              const content = (
                <>
                  <Artwork kind={kind} Icon={Icon} />
                  <span>{label}</span>
                </>
              )
              return (
                <button
                  key={label}
                  aria-current={folder === label ? 'page' : undefined}
                  onClick={() => launch(label, doc)}
                >
                  {content}
                </button>
              )
            })}
          </div>
          <div className="pane-status">
            {launchers.length} items<span>Portfolio</span>
          </div>
        </aside>
        <section className="file-pane">
          <div className="pane-toolbar">
            <button
              className="show-launchers"
              title="All apps and folders"
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              <PanelLeft />
            </button>
            <FolderOpen />
            <strong>{folder}</strong>
            {collection && (
              <>
                <label>
                  <Search />
                  <input
                    aria-label="Search folder"
                    placeholder="Search"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                  {filter && (
                    <button aria-label="Clear search" onClick={() => search('')}>
                      <X />
                    </button>
                  )}
                </label>
                <button
                  title={direction === 1 ? 'Sort descending' : 'Sort ascending'}
                  onClick={() => sort(direction === 1 ? -1 : 1)}
                >
                  {direction === 1 ? <ArrowUpZA /> : <ArrowDownAZ />}
                </button>
                <button title={grid ? 'List view' : 'Icon view'} onClick={() => setGrid(!grid)}>
                  {grid ? <List /> : <Grid2X2 />}
                </button>
              </>
            )}
          </div>
          {collection && !grid && (
            <div className="pane-path file-cols">
              <span>Name</span>
              <span>Kind</span>
              <span>{folder === 'Projects' || folder === 'AI Lab' ? 'Details' : 'Open with'}</span>
            </div>
          )}
          <div className="file-scroll">
            {folder==='Workspace'?<Explorer launch={()=>view('code','temporary')}/>:collection ? (
              <div className={'file-list ' + (grid ? 'icon-view' : '')}>
                {results.map((item, i) =>
                  item.pages ? (
                    <button
                      className="entry-file document-row"
                      key={item.id}
                      title={item.summary}
                      onClick={() => view('pdf', item.id)}
                    >
                      <span>
                        <PdfMark />
                        <b>{item.name}</b>
                      </span>
                      <small>
                        {item.pages} {item.pages === 1 ? 'page' : 'pages'}
                      </small>
                      <small>Open in PDF Reader</small>
                    </button>
                  ) : (
                    <ProjectFiles
                      key={item.slug}
                      item={item}
                      open={open}
                      view={view}
                      grid={grid}
                      active={active === i}
                      select={() => select(i)}
                    />
                  ),
                )}
                {!results.length && <p className="empty-files">No matching files in {folder}.</p>}
              </div>
            ) : (
              <Info folder={folder} run={s.run} />
            )}
          </div>
          <div className="pane-status">
            {collection ? results.length + ' ' + (results.length === 1 ? 'item' : 'items') : folder}
            <span>{results?.[active]?.summary || 'Satyam Kumar'}</span>
          </div>
        </section>
      </div>
      <Command {...s} />
    </>
  )
}
