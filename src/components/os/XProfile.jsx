import { useState, useRef } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesColumn,
  Heart,
  X,
  Search,
  Link2,
  Check,
} from 'lucide-react'
import './xprofile.css'
const avatar = './social/x-avatar.png'
const cover = './social/x-cover.jpg'

// Public snapshot of @genzneta. The account had no profile description on Dec 16, 2026.
const account = {
  name: 'neural web',
  handle: '@genzneta',
  url: 'https://x.com/genzneta',
  bio: '',
  joined: 'November 2025',
  following: 29,
  followers: 1,
  posts: 10,
}
const posts = [
  {
    id: '2132975582476710232',
    date: 'Dec 16',
    text: "one day, I'll win.",
    quote: { name: 'rishiraj', handle: '@Rrsi_Sinh', date: 'Dec 12', text: "one day, I'll win." },
  },
  {
    id: '2107573196983833024',
    date: 'Oct 7',
    text: 'This took me almost 2 days with multiple failed attempts to run kali in virtual box as i forgot the password. i have tried changing iso file , vm, resouces settings and reinstall couple of time still got error of incorrect password. Eventually i shifted to @AWS_Edu EC2 instance.',
    likes: 1,
    views: 3,
  },
  {
    id: '2105288310533009752',
    date: 'Sep 30',
    text: 'Looking to connect with people who:\n\n• build cool shit\n• post random tech takes\n• know weird AI tools\n• are figuring things out',
    views: 4,
  },
  {
    id: '2105249328092840323',
    date: 'Sep 30',
    text: 'Finished @dhh’s keynote and it feels like a turning point. His takeaway: writing code by hand is obsolete. At 37signals, manual coding is now treated as an exception. AI agents build; humans direct.\nHe shipped 150k lines of Rust in a month without reading a single line.',
    views: 3,
  },
  {
    id: '2105243092903493746',
    date: 'Sep 30',
    text: 'hey @X connect me with people who are intersted in #openai #Agents #startup #enterprenurship #coding #mma #ufc #history #geopolitics',
    likes: 1,
    views: 6,
  },
]
function Post({ post }) {
  const [copied, setCopied] = useState(false)
  const url = account.url + '/status/' + post.id
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this post link', url)
    }
  }
  return (
    <article className="x-post">
      <img className="x-thumb" src={avatar} alt="" />
      <div>
        <div className="x-author">
          <b>{account.name}</b> <span>{account.handle}</span> · {post.date}
        </div>
        <p>{post.text.split(/([@#]\w+)/g).map((t, i) => (i % 2 ? <span key={i}>{t}</span> : t))}</p>
        {post.quote && (
          <div className="x-quote">
            <div className="x-author">
              <b>{post.quote.name}</b> {post.quote.handle} · {post.quote.date}
            </div>
            <p>{post.quote.text}</p>
          </div>
        )}
        <div className="x-actions">
          <span aria-label={(post.likes || 0) + ' likes'}>
            <Heart />
            {post.likes || 0}
          </span>
          {post.views && (
            <span aria-label={post.views + ' views'}>
              <ChartNoAxesColumn />
              {post.views}
            </span>
          )}
          <button
            onClick={copy}
            title="Copy post link"
            aria-label={copied ? 'Copied' : 'Copy post link'}
          >
            {copied ? <Check /> : <Link2 />}
          </button>
          <a href={url} target="_blank" rel="noreferrer">
            View on X <ArrowUpRight />
          </a>
        </div>
      </div>
    </article>
  )
}
export default function XProfile() {
  const [photo, showPhoto] = useState(null)
  const [searching, search] = useState(false)
  const [query, setQuery] = useState('')
  const scroll = useRef(null)
  const matches = posts.filter((p) => p.text.toLowerCase().includes(query.trim().toLowerCase()))
  function toggle() {
    setQuery('')
    search(!searching)
    scroll.current.scrollTop = 0
  }
  return (
    <div className="x-app">
      <div ref={scroll} className="x-scroll" tabIndex={0}>
        <div className="x-bar">
          {searching ? (
            <>
              <button aria-label="Back to X profile" onClick={toggle}>
                <ArrowLeft />
              </button>
              <input
                type="search"
                placeholder="Search recent posts"
                aria-label="Search recent posts"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M2 2h6.4l4.8 6.5L19 2h2.3L14.2 10 22.8 22h-6.4l-5.2-7.2L4.7 22H2.3l7.9-8.6L2 2Zm3.4 1.7L17.3 20.3h2.2L7.6 3.7Z" />
              </svg>
              <div>
                <b>{account.name}</b>
                <small>{account.posts} posts</small>
              </div>
              <button aria-label="Search X posts" onClick={toggle}>
                <Search />
              </button>
            </>
          )}
        </div>
        {!searching && (
          <>
            <button className="x-cover" onClick={() => showPhoto(cover)} aria-label="View header photo">
              <img src={cover} alt="" />
            </button>
            <div className="x-info">
              <div className="x-top">
                <button onClick={() => showPhoto(avatar)} aria-label="View profile photo">
                  <img className="x-photo" src={avatar} alt={account.name} />
                </button>
                <a target="_blank" rel="noreferrer" href={account.url}>
                  Open on X <ArrowUpRight />
                </a>
              </div>
              <h2>{account.name}</h2>
              <div>{account.handle}</div>
              {account.bio && <p>{account.bio}</p>}
              <div className="x-joined">
                <CalendarDays /> Joined {account.joined}
              </div>
              <div className="x-stats">
                <span>
                  <b>{account.following}</b> Following
                </span>
                <span>
                  <b>{account.followers}</b> Follower
                </span>
              </div>
            </div>
          </>
        )}
        <div className="x-feed-title">
          <b>{searching ? 'Results' : 'Posts'}</b>
          <span>As of Dec 16, 2026</span>
        </div>
        {matches.map((post) => (
          <Post key={post.id} post={post} />
        ))}
        {!matches.length && <p className="x-empty">No matching posts.</p>}
      </div>
      {photo && (
        <div className="x-lightbox" role="dialog" aria-label="Photo" onClick={() => showPhoto(null)}>
          <button aria-label="Close photo" autoFocus>
            <X />
          </button>
          <img src={photo} alt={account.name} />
        </div>
      )}
    </div>
  )
}
