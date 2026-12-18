import { Activity,Repo } from './GitBrowser'
import { useState, useEffect } from 'react'
import {
  ArrowUpRight,
  BookMarked,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  Search,
  Star,
  FolderOpen,
} from 'lucide-react'
import { profile } from '../../portfolioData'
import './social.css'
import XProfile from './XProfile'

// Public names provide an offline fallback. No tokens or private repository endpoints.
const saved = [
  'fast-api',
  'Streamlit-playground',
  'Number-guessing-game',
  'DAILY-CODES',
  'Word-guessing-game-',
  'Gemeni-walkthrough-',
  '100xDevs-Cohort3-WebDev-and-Devops',
  'my-portfolio',
  'AI-Engineer',
  'dsf',
  'Guitariz',
  'nodejs-backend',
  'pandas-cookbook',
  'vue',
  'quiz-iitm',
  'Youtube-bulk-downloader',
  'Typescript',
  'PDF-Studio',
  'AQI-monotering-for-delhi-NCR',
  'react',
  'java',
  'WebDev-DevOps-Cohort-3.0',
  'Context',
  'pandas_exercises',
  'Directory-Reader',
  'Open-Source-Programs',
  'demo',
  'List-Of-Open-Source-Internships-Programs',
  'kana-dojo',
  'Webpage-Reader',
  'localmind',
].map((name) => ({ name }))
const featured = ['my-portfolio', 'quiz-iitm', 'AQI-monotering-for-delhi-NCR', 'PDF-Studio']
const networks = {
  GitHub: [Github, '23f2004548', profile.github],
  LinkedIn: [Linkedin, 'data-satyam', profile.linkedin],
}
function Repositories() {
  const [repos, update] = useState(saved),
    [query, search] = useState(''),
    [live, loaded] = useState(false)
  useEffect(() => {
    const abort = new AbortController()
    fetch('https://api.github.com/users/23f2004548/repos?type=owner&per_page=100&sort=updated', {
      signal: abort.signal,
      credentials: 'omit',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((list) => {
        if (!Array.isArray(list) || abort.signal.aborted) return
        const publicRepos = list.filter(
          (repo) => repo.private === false && repo.owner?.login === '23f2004548',
        )
        if (publicRepos.length) {
          update(publicRepos)
          loaded(true)
        }
      })
      .catch(() => {})
    return () => abort.abort()
  }, [])
  const [chosen,choose]=useState('')
  if(chosen)return <Repo name={chosen} back={()=>choose('')}/>
  const rank = (name) => (featured.includes(name) ? featured.indexOf(name) : featured.length)
  const matching = repos
    .filter((repo) =>
      [repo.name, repo.description, repo.language]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
    )
    .sort((a, b) => rank(a.name) - rank(b.name))
  return (
    <div className="repo-block"><Activity/>
      <div className="repo-title">
        <h2>
          Public repositories <small>{repos.length}</small>
        </h2>
        {!live && <small>Saved list</small>}
      </div>
      <label>
        <Search />
        <input
          type="search"
          aria-label="Search repositories"
          value={query}
          placeholder="Find a repository…"
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="repo-grid">
        {matching.map((repo) => (
          <a
            onClick={e=>{e.preventDefault();choose(repo.name);e.currentTarget.closest('.social')?.scrollTo(0,0)}}
            key={repo.name}
            target="_blank"
            rel="noreferrer"
            href={
              profile.github +
              '/' +
              encodeURIComponent(repo.name) +
              (repo.name === 'my-portfolio' ? '/tree/3d-portfolio' : '')
            }
          >
            <strong>
              <BookMarked />
              <span>{repo.name}</span>
              <ArrowUpRight />
            </strong>
            {repo.description && <p>{repo.description}</p>}
            <div>
              {repo.language && <span>{repo.language}</span>}
              {repo.stargazers_count > 0 && (
                <span>
                  <Star />
                  {repo.stargazers_count}
                </span>
              )}
              {repo.name === 'my-portfolio' && <span>3d-portfolio</span>}
            </div>
          </a>
        ))}
      </div>
      {!matching.length && <p>No matching public repositories.</p>}
    </div>
  )
}
export default function Social({ name, run }) {
  if (name === 'Twitter') return <XProfile />
  if (name === 'LinkedIn') return <LinkedInProfile run={run} />
  return <ProfileCard name={name} run={run} />
}
function LinkedInProfile({ run }) {
  return (
    <div className="social social-LinkedIn" tabIndex={0}>
      <div className="profile-banner">
        <Linkedin />
        <span>LinkedIn · public snapshot</span>
      </div>
      <div className="profile-main">
        <div className="social-actions">
          <div className="monogram">SK</div>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            Open LinkedIn <ArrowUpRight />
          </a>
        </div>
        <h1>SATYAM KUMAR</h1>
        <div className="handle">linkedin.com/in/data-satyam</div>
        <p className="headline">Indian Institute of Technology, Madras</p>
        <div className="place">
          <span>
            <MapPin /> Dhanbad, Jharkhand, India
          </span>
          <span>
            <GraduationCap /> 2023–2027
          </span>
        </div>
        <div className="profile-copy">
          <h2>About</h2>
          <p>{profile.bio}</p>
          <div className="skill-tags">
            {profile.skills
              .split(', ')
              .slice(0, 5)
              .map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
          </div>
        </div>
        <div className="repo-block linkedin-posts">
          <div className="repo-title">
            <h2>Recent public activity</h2>
            <small>Public snapshot</small>
          </div>
          <article className="linkedin-post">
            <div className="post-meta">
              <b>SATYAM KUMAR</b>
              <span> · 9mo</span>
            </div>
            <p>Made a mini project today “WebPageReader” using llama-index.</p>
            <p>
              Scrape web pages with BeautifulSoup, convert content into vector embeddings, and query web
              content with natural language questions using OpenAI GPT-3.5-turbo.
            </p>
            <a href="https://github.com/23f2004548/Webpage-Reader" target="_blank" rel="noreferrer">
              View WebPageReader on GitHub <ArrowUpRight />
            </a>
          </article>
        </div>
        <div className="social-links">
          <button onClick={() => run('projects')}>
            <FolderOpen /> Projects
          </button>
          <button onClick={() => run('certificates')}>
            <GraduationCap /> Certificates
          </button>
        </div>
      </div>
    </div>
  )
}
function ProfileCard({ name, run }) {
  const [Icon, handle, url] = networks[name]
  const [imageFailed, fail] = useState(false)
  const git = name === 'GitHub'
  return (
    <div className={'social social-' + name} tabIndex={0}>
      <div className="profile-banner">
        <Icon />
        <span>{name}</span>
      </div>
      <div className="profile-main">
        <div className="social-actions">
          <div className="monogram">
            SK
            {git && !imageFailed && (
              <img
                src="https://avatars.githubusercontent.com/u/187406356?v=4"
                alt={profile.name}
                onError={() => fail(true)}
              />
            )}
          </div>
          <a href={url} target="_blank" rel="noreferrer">
            Open {name}
            <ArrowUpRight />
          </a>
        </div>
        <h1>{profile.name}</h1>
        <div className="handle">
          {name === 'LinkedIn' ? 'linkedin.com/in/' : ''}
          {handle}
        </div>
        <p className="headline">Data Analyst · AI Automation</p>
        <div className="place">
          <span>
            <MapPin /> Dhanbad, India
          </span>
          <span>
            <GraduationCap /> IIT Madras
          </span>
        </div>
        {git ? (
          <Repositories />
        ) : (
          <>
            <div className="profile-copy">
              <h2>About</h2>
              <p>{profile.bio}</p>
              <h2>Community</h2>
              <p>{profile.experience}</p>
              <div className="skill-tags">
                {profile.skills
                  .split(', ')
                  .slice(0, 5)
                  .map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
              </div>
            </div>
            <div className="social-links">
              <button onClick={() => run('projects')}>
                <FolderOpen /> Projects
              </button>
              <button onClick={() => run('certificates')}>
                <GraduationCap /> Certificates
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
