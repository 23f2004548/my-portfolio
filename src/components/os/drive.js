import {useSyncExternalStore} from 'react'
import {starters} from './sandboxEngine'
export const book='Jupyter-style notebook', html='HTML / CSS'
export const types={py:'Python',js:'JavaScript',html,css:html,ipynb:book,sql:'SQL',java:'Java',rs:'Rust',c:'C',cpp:'C++',sol:'Solidity',sh:'Ubuntu',bash:'Git Bash',kali:'Kali',md:'Markdown',txt:'Text'}
export const extension=name=>name.split('.').pop().toLowerCase()
export const dir=name=>name.slice(0,Math.max(0,name.lastIndexOf('/')))
export const leaf=name=>name.split('/').pop()
const initial=['# Monthly sales\nRun both cells to explore the **restaurant dataset**.','import numpy as np\nimport pandas as pd\nsales = pd.Series([160989,141745,171193], index=["Aug","Sep","Oct"])\nprint(sales.sum())','chart(sales.index.tolist(), sales.tolist())']
function make(name,folder=false,blank=false){
  const ext=extension(name),mode=folder?'Folder':types[ext]
  if(!folder&&(!name.includes('.')||!Object.hasOwn(types,ext)))throw Error('Choose a supported file extension.')
  return {name,folder,mode,text:blank?'':ext==='css'?'body { background: lavender; color: midnightblue; }':starters[mode]||'',cells:[...initial],markdown:[true,false,false]}
}
const first=make('main.py')
let state={files:[first],current:first.name,tabs:[first.name],cwd:'',history:[]}
const listeners=new Set()
function update(patch){state={...state,...patch};listeners.forEach(fn=>fn())}
function subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
export const useDrive=()=>useSyncExternalStore(subscribe,()=>state)
const lookup=name=>state.files.find(f=>f.name===name)
function path(input,base=''){
  const parts=input.startsWith('/')?[]:base.split('/').filter(Boolean)
  for(const part of input.split('/')){
    if(!part||part==='.')continue
    if(part==='..'){parts.pop();continue}
    if(!/^[\w-][\w .-]{0,80}$/.test(part))throw Error('Use letters, digits, spaces, dots or dashes.')
    parts.push(part)
  }
  return parts.join('/')
}
function check(name){
  if(!name||state.files.some(f=>f.name.toLowerCase()===name.toLowerCase()))throw Error('Choose a unique name.')
  if(dir(name)&&!lookup(dir(name))?.folder)throw Error('Create the parent folder first.')
}
export function create(input,folder=false,blank=false){
  const name=path(input.trim())
  check(name)
  update({files:[...state.files,make(name,folder,blank)]})
  return name
}
export function openFile(name){
  if(!lookup(name)||lookup(name).folder)throw Error('File not found.')
  update({current:name,tabs:[...new Set([...state.tabs,name])]})
}
export function closeTab(name){
  const tabs=state.tabs.filter(t=>t!==name)
  update({tabs,current:state.current===name?tabs.at(-1):state.current})
}
export function changeFile(name,values){
  update({files:state.files.map(f=>f.name===name?{...f,...values}:f)})
}
export function move(from,to){
  const item=lookup(from),name=path(to)
  if(!item)throw Error('Missing source.')
  if(name===from)return
  check(name)
  if(name.startsWith(from+'/'))throw Error('Cannot nest a folder in itself.')
  const mode=make(name,item.folder).mode
  if((item.mode===book)!==(mode===book))throw Error('Keep the notebook extension.')
  const rename=v=>v===from?name:v?.startsWith(from+'/')?name+v.slice(from.length):v
  update({files:state.files.map(f=>({...f,name:rename(f.name),mode:f===item?mode:f.mode})),current:rename(state.current),tabs:state.tabs.map(rename),cwd:rename(state.cwd)})
}
export function command(raw,launch){
  const line=raw.trim(),[cmd,...args]=(line.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(v=>v.replace(/^(['"])(.*)\1$/,'$2'))
  const resolve=v=>path(v||'',state.cwd)
  function execute(){
    const target=resolve(args[0])
    switch(cmd){
      case 'help':return 'pwd · ls · cd · mkdir · touch · mv · cat · code · echo text > file.txt · clear'
      case 'pwd':return '/'+state.cwd
      case 'ls':return state.files.filter(f=>dir(f.name)===target).map(f=>leaf(f.name)+(f.folder?'/':'')).join('  ')||'(empty)'
      case 'cd':if(target&&!lookup(target)?.folder)throw Error('Folder not found.');update({cwd:target});return '/'+target
      case 'mkdir':case 'touch':return create(target,cmd==='mkdir',true)
      case 'mv':if(args.length!==2)throw Error('mv source destination');move(target,resolve(args[1]));return 'Moved'
      case 'cat':if(!lookup(target)||lookup(target).folder)throw Error('File not found.');return lookup(target).mode===book?lookup(target).cells.join('\n'):lookup(target).text
      case 'code':if(!lookup(target))create(target,false,true);openFile(target);launch?.();return 'Opened '+target
      case 'echo':{
        const op=args.at(-2)
        if(!['>','>>'].includes(op))return args.join(' ')
        const file=resolve(args.at(-1))
        if(!lookup(file))create(file,false,true)
        if(lookup(file).folder||lookup(file).mode===book)throw Error('Choose a text file.')
        changeFile(file,{text:(op==='>>'?lookup(file).text:'')+args.slice(0,-2).join(' ')+'\n'})
        return 'Wrote '+file
      }
      default:return 'Type help for workspace commands.'
    }
  }
  let result
  try{result=execute()}catch(e){result=e.message}
  update({history:cmd==='clear'?[]:[...state.history,'$ '+line+'\n'+result].slice(-30)})
  return result
}
