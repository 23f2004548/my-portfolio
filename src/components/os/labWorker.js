import { Bash } from 'just-bash/browser'

let sh, cwd='/home/guest', env={}, staged, committed
const log=[]
async function git(command) {
  const current=(await sh.exec('find . -type f | sort | while read f; do echo "$f"; cat "$f"; done',{cwd:'/home/guest'})).stdout
  if(command==='git init'){ committed=''; staged=undefined;log.length=0;return 'Initialized practice repository in /home/guest' }
  if(committed===undefined)return 'Start with git init'
  if(command==='git status')return staged!==undefined && staged!==committed?'Changes staged':current===committed?'Working tree clean':'Unstaged changes'
  if(command==='git add .'){staged=current;return 'Staged the practice folder'}
  if(command.startsWith('git commit -m ')){
    if(staged===undefined||staged===committed)return 'Nothing staged'
    committed=staged;staged=undefined;log.unshift(command.slice(14))
    return 'Saved snapshot '+log.length
  }
  if(command==='git log')return log.join('\n') || 'No commits'
  return 'Practice commands: git init, git status, git add ., git commit -m "message", git log'
}
self.onmessage=async ({data:{code,mode}})=>{
  try {
    sh ??=new Bash({cwd,files:{'/home/guest/readme.txt':'Welcome to your temporary workspace.\\n','/home/guest/sales.csv':'dish,units\nThali,59\nHandi,129\n','/etc/os-release':'NAME="'+mode+' practice"\n'}})
    if(mode==='Git Bash' && /^git( |$)/.test(code.trim()))return postMessage(await git(code.trim()))
    const out=await sh.exec(code,{cwd,env})
    env=out.env
    cwd=env.PWD || cwd
    postMessage((out.stdout+out.stderr || 'Exit '+out.exitCode).slice(0,24000))
  } catch(e){postMessage(String(e))}
}
