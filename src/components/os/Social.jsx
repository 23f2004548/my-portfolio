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
  Twitter,
  FolderOpen,
} from 'lucide-react'
import { profile } from '../../portfolioData'
import './social.css'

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
  Twitter: [Twitter, '@genzneta', 'https://x.com/genzneta'],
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
    <div className="repo-block">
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
  const [Icon, handle, url] = networks[name]
  const [imageFailed, fail] = useState(false)
  const git = name === 'GitHub',
    twitter = name === 'Twitter'
  return (
    <div className={'social social-' + name} tabIndex={0}>
      <div className="profile-banner">
        <Icon />
        <span>{twitter ? 'Twitter / X' : name}</span>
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
            Open {twitter ? 'on X' : name}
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
              <h2>{twitter ? 'Profile preview' : 'About'}</h2>
              <p>{profile.bio}</p>
              {!twitter && (
                <>
                  <h2>Community</h2>
                  <p>{profile.experience}</p>
                </>
              )}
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
