export const profile = {
  booking: 'https://calendar.app.google/j8gBLwC1PhocraMr8',
  calendar: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0lv4om4EFg6yQJyAZzkfPxNJliW7oQ8FlpJWLUAuKJDBdgcueuS76gh0ktZ4qvCnrQfTS8Dgdt?gv=true',
  name: 'Satyam Kumar',
  email: 'datasatyam.dev@gmail.com',
  github: 'https://github.com/23f2004548',
  linkedin: 'https://linkedin.com/in/data-satyam',
  bio: 'I’m Satyam, a Data Science and Applications student at IIT Madras, based in Dhanbad, India. I use Python and SQL to understand how businesses run, then build tools that put the findings to work.',
  skills: 'Python, SQL, Pandas, NumPy, Excel, FastAPI, FastMCP, Claude, Flask, Vue 3, Docker and AWS',
  experience:
    'At IIT Madras I founded Insignia and mentored 50+ students in beat production. I also worked on outreach for Adhyayan and volunteered at the Paradox AI Music Making workshop.',
}
export const projects = [
  {
    slug: 'retail-ai',
    metric: { percent: 80, label: 'Reduction in store-to-HQ escalations' },
    name: 'Retail AI Automation',
    color: '#9d86ff',
    tags: ['FastMCP', 'Claude', 'FastAPI', 'SQLite'],
    summary: 'A retail assistant for 500+ SKUs across five divisions.',
    details:
      'I connected Claude to Python tools for stock lookups, bilingual procedures and incident tickets. Store-to-HQ escalations fell by 80%.',
    steps: [
      'Import CSV inventory with 63 ERP attributes into SQLite',
      'Expose read-only analysis and ticket tools through FastMCP',
      'Control access with three JWT roles and mask financial data',
    ],
  },
  {
    slug: 'restaurant-analytics',
    metric: { percent: 78, label: 'Share of visits between 6 and 9 pm' },
    name: 'Restaurant Analytics',
    color: '#ffac6e',
    tags: ['Python', 'Pandas', 'NumPy', 'BDM'],
    summary: 'What 700+ orders reveal about demand and waste.',
    details:
      '78% of visits fell between 6 and 9 pm. I proposed an express lunch to fill idle kitchen hours, minimum and maximum stock levels for perishables, and bundles to increase order value.',
    steps: [
      'Group order data by hour and day',
      'Compare stock turnover with days of inventory',
      'Analyze baskets and menu performance across ₹4.74 lakh in sales',
    ],
    url: 'https://drive.google.com/drive/folders/1RFNnVVn5aSfao6ux7PMf15flq9sjpsPL?usp=sharing',
  },
  {
    slug: 'linuxmaster',
    name: 'LinuxMaster',
    color: '#56d7ed',
    tags: ['Vue 3', 'Flask', 'SQLAlchemy', 'Docker'],
    summary: 'A practice terminal with instant feedback for Linux learners.',
    details:
      'I built an in-browser Linux sandbox with automatic grading and quizzes. Students can try a command and see feedback without setting up a local machine.',
    steps: [
      'Capture shell exercises and quiz answers in Vue',
      'Validate submissions with Flask REST APIs',
      'Manage user sessions and assessment data with JWT and SQLAlchemy',
    ],
    url: 'https://quiz-iitm.vercel.app',
  },
  {
    slug: 'trekking',
    name: 'Trekking Management',
    color: '#70e2b0',
    tags: ['Flask', 'SQLite', 'Jinja2', 'Python'],
    summary: 'Booking and capacity management for guided treks.',
    details:
      'I built separate workflows for trekkers, guides and administrators. When a booking changes, the system recalculates available places in the same transaction.',
    steps: [
      'Authorize users by role with Flask-Login',
      'Reserve or release slots using SQLAlchemy',
      'Render booking reports in an admin dashboard',
    ],
  },
]
export const labs = [
  [
    'transformer-attention-4d',
    'Transformer Attention 4D',
    '#ab8cff',
    'Map token relationships across attention heads.',
    ['Embed tokens', 'Compute query, key and value projections', 'Combine weighted values across heads'],
    ['Transformers', 'Attention'],
  ],
  [
    'latent-diffusion-studio',
    'Latent Diffusion Studio',
    '#f77dc8',
    'Explore how a prompt guides image synthesis.',
    ['Encode a prompt', 'Denoise a latent representation in steps', 'Decode the result into pixels'],
    ['Diffusion', 'VAE'],
  ],
  [
    'autonomous-code-agent',
    'Autonomous Code Agent',
    '#61dcea',
    'Trace a coding assistant’s feedback loop.',
    ['Read task context', 'Propose a change', 'Check tests and refine the plan'],
    ['LLM', 'Tool calling'],
  ],
  [
    'neural-shader-engine',
    'Neural Shader Engine',
    '#ff9964',
    'Explore a learned lighting function.',
    [
      'Sample surface points',
      'Predict color from position and view direction',
      'Shade and composite the frame',
    ],
    ['WebGL', 'MLP'],
  ],
].map(([slug, name, color, summary, steps, tags]) => ({
  slug,
  name,
  color,
  summary,
  steps,
  tags,
  lab: true,
  details: 'Concept study · ' + summary + ' The hologram illustrates the stages below.',
}))
export const all = [...projects, ...labs]
export const themes = { cyber: '#9b89ff', amber: '#ffb457', matrix: '#5cf9a9' }
export function answer(question) {
  const q = question.toLowerCase()
  const project = all.find((p) => q.includes(p.slug) || q.includes(p.name.toLowerCase().split(' ')[0]))
  if (project) return project.details
  if (/contact|hire|availab|email/.test(q))
    return 'For availability and opportunities, reach me at ' + profile.email + '.'
  if (/experience|leader|community|music/.test(q)) return profile.experience
  if (/architect|design|philosophy/.test(q))
    return 'I keep business rules in testable services and let the model call narrow tools. In my retail project, SQL lookups were read-only and role checks controlled access to financial fields.'
  if (/ai|llm|claude|automation|model|transformer/.test(q))
    return (
      projects[0].details + ' You can also explore transformer attention as a concept in the AI Lab.'
    )
  if (/skill|stack|tool|language/.test(q)) return 'My toolkit includes ' + profile.skills + '.'
  if (/project|work|build/.test(q)) return projects.map((p) => p.name + ' — ' + p.summary).join(' ')
  if (/school|education|study|degree/.test(q))
    return 'I’m pursuing a BS in Data Science and Applications at IIT Madras (2023–2027).'
  return profile.bio + ' Ask me about my skills, projects, architecture or experience.'
}
