import { projects, labs, profile } from '../../portfolioData'
import { Download } from 'lucide-react'
import { Command } from './TerminalApp'
export default function FinderApp(s) {
  const p = s.project,
    resume = s.app === 'Resume'
  return (
    <>
      <div key={p?.slug || s.app} className="finder flex-1 overflow-auto">
        {resume ? (
          <div className="resume">
            <a
              className="action float-right"
              href="./Satyam-Kumar-Resume.pdf"
              download="Satyam-Kumar-Resume.pdf"
            >
              <Download /> PDF
            </a>
            <h2>{profile.name}</h2>
            <a href={'mailto:' + profile.email}>{profile.email}</a>
            <h3>Education</h3>IIT Madras · BS in Data Science and Applications · 2023–2027
            <h3>Skills</h3>
            {profile.skills}
            <h3>Experience</h3>
            {profile.experience}
            <h3>Selected projects</h3>
            {projects.map((p) => (
              <button key={p.slug} className="block" onClick={() => s.open('Finder', p)}>
                {p.name} ↗
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="switch flex gap-6">
              {['Projects', 'AI Lab · Concepts'].map((v, i) => (
                <button key={v} className={!!i === s.lab ? 'chosen' : ''} onClick={() => s.setLab(!!i)}>
                  {v}
                </button>
              ))}
            </div>
            <div className="gallery grid grid-cols-2 gap-4">
              {(s.lab ? labs : projects).map((item, i) => (
                <button
                  key={item.slug}
                  style={{ '--tint': item.color }}
                  onClick={() => s.open('Finder', item)}
                >
                  <svg viewBox="0 0 110 104" fill="none" stroke="currentColor" strokeWidth="1.6">
                    {Array.from({ length: 10 }, (_, j) => (
                      <ellipse
                        key={j}
                        cx="55"
                        cy="52"
                        rx={42 - j * 1.2}
                        ry={12 + i * 4}
                        transform={'rotate(' + (j * (11 + 3 * i) + i * 30) + ' 55 52)'}
                      />
                    ))}
                  </svg>
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.summary}</p>
                    <small>Read &amp; watch ↗</small>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {!s.reading && <Command {...s} />}
    </>
  )
}
