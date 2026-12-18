import {profile,projects} from '../../portfolioData'

const facts=[
  ['profile about background introduce who satyam location based live city dhanbad india himself yourself summary tell','Satyam Kumar studies Data Science and Applications at IIT Madras. Based in Dhanbad, India, he works on data analysis, business analytics and AI automation.','resume'],
  ['education studies studying graduation degree college university madras academic school graduate year when','Satyam started his BS in Data Science and Applications at IIT Madras in 2023. Graduation is expected in 2027.','Timeline'],
  ['tools stack skills programming language technologies use technical libraries python excel sql docker frameworks','His tools include '+profile.skills+'. He used Python and Pandas to analyze order data and SQLite to support retail inventory queries.','resume'],
  ['experience work leadership community club volunteering outreach mentoring music insignia achievement extracurricular events','Satyam founded Insignia at IIT Madras and mentored over 50 students in beat production. He also supported Adhyayan outreach and the Paradox AI music workshop.','Timeline'],
  ['projects built portfolio examples overview applications best strongest work samples','His projects include Retail AI Automation, Restaurant Analytics, LinuxMaster and Trekking Management. Ask about one for its methods and results.','resume'],
  ['certification certificates courses nptel credentials','He completed NPTEL Cloud Computing with Elite recognition and Ethical Hacking through IIT Kharagpur in 2026.','Timeline'],
  ['cloud computing elite','His NPTEL Cloud Computing course ran from January to April 2026 through IIT Kharagpur. He earned Elite recognition.','cloud'],
  ['ethical hacking security','He completed the NPTEL Ethical Hacking course through IIT Kharagpur from July to October 2026.','ethical'],
  ['contact hire hiring email meet meeting schedule interview availability available reach opportunities','Email '+profile.email+' or propose an interview time. Satyam confirms availability by reply.','Meet'],
  ['retail inventory automation ai claude mcp fastmcp escalations bilingual sku store impact reduce reduced 80 architecture','Satyam connected Claude to Python tools for stock checks, bilingual procedures and ticket creation across 500+ SKUs. The portfolio reports 80% fewer store-to-HQ escalations.',0],
  ['roles jwt authorization masking architecture permissions authentication privacy secure access','The retail system used three JWT access levels, read-only SQL lookups and masking for sensitive financial fields.',0],
  ['restaurant analytics bdm handi masters capstone sales recommendations business orders demand insights analysis findings staffing kitchen waste','Satyam analyzed 703 orders worth ₹4,73,927. He found 78% of visits occurred between 6 and 9 pm and proposed testing an express lunch, stock limits and meal bundles.',1],
  ['curd stock food waste spoilage purchases procurement margin report','In October the kitchen bought 32 litres of curd and used four. Satyam recommended tracking discards and setting reorder levels. The report estimated a 39.70% gross margin before operating costs.','bdm'],
  ['linuxmaster linux terminal sandbox grading quiz assessment students teaching','Satyam built a browser terminal with graded exercises and quizzes. Vue captures submissions and Flask validates them, with SQLAlchemy storing assessment data.',2],
  ['trek trekking capacity booking cancellations reservation transaction concurrent places','Satyam created separate workflows for trekkers, guides and administrators. Reservations and capacity changes happen in the same database transaction.',3],
]
const tokens=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[]
const stop=new Set(tokens('a an are the about with is his her what where when did do does has have how can could and to for by it from he she they in of at these my on was its that some which much many you your tell me give show as'))
const keywords=t=>tokens(t).filter(w=>!stop.has(w)).map(w=>w.length>4?w.replace(/s$/,''):w)
const vocab=facts.map(([tags,text])=>{
  const weights=new Map()
  for(const word of keywords(text))weights.set(word,1)
  for(const word of keywords(tags))weights.set(word,3)
  return weights
})
const idf=new Map([...new Set(vocab.flatMap(m=>[...m.keys()]))].map(k=>
  [k,Math.log((1+facts.length)/(1+vocab.filter(m=>m.has(k)).length))+1]))
function rank(q,last){
  const words=[...new Set(keywords(q))]
  if(/\b(who is satyam|introduce yourself|tell me about yourself)\b/i.test(q)&&words.length<=2)return 0
  if(typeof last==='number'&&/\b(it|that|there|this|its)\b/i.test(q)&&!projects.some(p=>q.toLowerCase().includes(p.name.split(' ')[0].toLowerCase())))return facts.findIndex(f=>f[2]===last)
  const scores=vocab.map((weights,i)=>[i,words.reduce((v,k)=>v+(weights.get(k)||0)*(idf.get(k)||0),0)])
  const [index,score]=scores.sort((a,b)=>b[1]-a[1])[0]
  return score>=2.5?index:-1
}

// The optional device model selects evidence only. It cannot invent a numerical claim.
async function classify(q){
  const model=globalThis.LanguageModel
  if(!model||await model.availability()!=='available')return -1
  const session=await model.create()
  try{
    const text=await session.prompt('Select the single best supporting portfolio fact for this question. Return only its integer index or -1 for unrelated topics. Facts\n'+facts.map((f,i)=>i+' '+f[1]).join('\n')+'\nQuestion '+JSON.stringify(q))
    return /^\d+$/.test(text.trim())?Number(text):-1
  }finally{session.destroy()}
}
export async function respond(q,last){
  let index=rank(q,last),ai=false,timer
  try{
    const choice=await Promise.race([classify(q),new Promise(resolve=>{timer=setTimeout(()=>resolve(-1),3500)})])
    if(facts[choice]){index=choice;ai=true}
  }catch{}finally{clearTimeout(timer)}
  if(!facts[index]||/\b(salary|gpa|cgpa|married|age|phone|address|compensation)\b/i.test(q))
    return {text:'I couldn’t verify that from Satyam’s portfolio. Ask about a project, his skills or education, or contact him directly.',target:'Meet'}
  const [,text,target]=facts[index]
  const p=projects[target]
  if(p&&/tools|stack|technolog|framework|languages|libraries/i.test(q))return {target,ai,text:p.name+' uses '+p.tags.filter(tag=>tag!=='BDM').join(', ')+'. '+text}
  return {text,target,ai}
}
