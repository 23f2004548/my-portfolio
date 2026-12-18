import core from 'skulpt/dist/skulpt.min.js?url'
import library from 'skulpt/dist/skulpt-stdlib.js?url'
import sql from 'sql.js/dist/sql-wasm.js?url'
import wasm from 'sql.js/dist/sql-wasm.wasm?url'
import shell from './labWorker.js?worker&url'

export const compilers={Java:'java2100',Rust:'r1850',C:'cg132','C++':'g132',Solidity:'solc0829'}
export const shells=['Git Bash','Ubuntu','Kali']
export const starters={
  Python:'prices = [200, 125, 75]\nprint("Total:", sum(prices))',
  JavaScript:'const sales = [160989, 141745, 171193]\nconsole.log("Peak sales:", Math.max(...sales))',
  'HTML / CSS':'<style>\nbody { background:#e3f3ee; color:#155944; font:18px system-ui; padding:20px }\nh1 { letter-spacing:-1px }\n</style>\n<h1>Hello, web!</h1>\n<p>Edit my colors and preview again.</p>',
  SQL:'CREATE TABLE IF NOT EXISTS orders (dish TEXT, units INTEGER);\nDELETE FROM orders;\nINSERT INTO orders VALUES (\'Thali\',59),(\'Handi\',129);\nSELECT * FROM orders ORDER BY units DESC;',
  Java:'class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n  }\n}',
  Rust:'fn main() {\n    let values = [2, 4, 6];\n    println!("Total: {}", values.iter().sum::<i32>());\n}',
  C:'#include <stdio.h>\nint main(void) {\n  printf("Hello, C!\\n");\n  return 0;\n}',
  'C++':'#include <iostream>\nint main() {\n  std::cout << "Hello, C++!" << std::endl;\n}',
  Solidity:'// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\ncontract Demo {\n    function answer() public pure returns (uint) {\n        return 42;\n    }\n}',
  'Git Bash':'git init',Ubuntu:'pwd; ls -la',Kali:'cat /etc/os-release; ls',
}
export async function compile(mode,source,signal) {
  const solidity=mode==='Solidity'
  const response=await fetch('https://godbolt.org/api/compiler/'+compilers[mode]+'/compile',{
    method:'POST', signal, credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({source,options:solidity?{userArguments:'--bin'}:{filters:{execute:true},compilerOptions:{executorRequest:true}}})
  })
  if(!response.ok)throw Error('Compiler Explorer returned '+response.status)
  const data=await response.json()
  const lines=[data.buildResult?.stderr,data.stderr,data.stdout,solidity?data.asm:null].flat().filter(Boolean)
  return (lines.map(v=>v.text).join('\n')+'\nExit '+data.code).slice(0,24000)
}

// A sandboxed, opaque-origin frame owns the worker. No access to the portfolio's origin.
export const frameDoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
<script>
onmessage = ({ports:[port],data})=>{
  if(!port)return
  const url=URL.createObjectURL(new Blob([data],{type:'text/javascript'}))
  const worker=new Worker(url)
  worker.onmessage=e=>{if(typeof e.data==='string')port.postMessage(e.data.slice(0,24000))}
  worker.onerror=e=>port.postMessage('Runtime error: '+e.message)
  port.onmessage=e=>worker.postMessage(e.data)
}
</script>`
const text=async url=>{
  const res=await fetch(url)
  if(!res.ok)throw Error('Runtime download failed')
  return res.text()
}
export async function kernel(mode,frame) {
  let script
  if(mode==='Jupyter-style notebook')script=`
    const base='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
    let ready
    onmessage=async ({data:{code}})=>{
      try{
        ready??=(async()=>{
          importScripts(base+'pyodide.js')
          const py=await loadPyodide({indexURL:base})
          await py.loadPackage(['numpy','pandas'])
          py.runPython("import json\\ndef chart(labels, values):\\n    print('::CHART::'+json.dumps([list(map(str,labels)),list(map(float,values))]))")
          return py
        })()
        const py=await ready
        let out=''
        const log=s=>{if(out.length<20000)out+=s+'\\n'}
        py.setStdout({batched:log});py.setStderr({batched:log})
        const value=await py.runPythonAsync(code)
        if(value!=null)log(String(value))
        value?.destroy?.()
        postMessage(out||'Done')
      }catch(e){postMessage(String(e))}
    }`
  else if(shells.includes(mode))script=await text(shell)
  else if(mode==='JavaScript')script=`
    onmessage=async ({data:{code}})=>{
      let log=''
      const show=(...args)=>{if(log.length<24000)log+=args.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ')+'\\n'}
      try{
        const result=await new (async()=>{}).constructor('console',code)({log:show,warn:show,error:show,info:show})
        if(result!==undefined)show(result)
        postMessage(log||'Done')
      }catch(e){postMessage(String(e))}
    }`
  else if(mode==='SQL')script=(await text(sql))+`
    ;let db
    onmessage=async ({data:{code,binary}})=>{
      try{
        if(!db){const SQL=await initSqlJs({wasmBinary:binary});db=new SQL.Database()}
        const sets=db.exec(code)
        postMessage(sets.map(s=>[s.columns,...s.values.slice(0,200)].map(row=>row.join(' | ')).join('\\n')).join('\\n\\n') || 'Rows changed: '+db.getRowsModified())
      }catch(e){postMessage(String(e))}
    }`
  else script=(await Promise.all([text(core),text(library)])).join('\n;\n')+`
    ;onmessage=async ({data:{code}})=>{
      let out=''
      Sk.configure({output:s=>{if(out.length<24000)out+=s},read:path=>Sk.builtinFiles.files[path],retainGlobals:true,__future__:Sk.python3})
      try {
        await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('main',false,code,true))
        postMessage(out||'Done')
      }catch(e){postMessage(out+String(e))}
    }`
  const binary=mode==='SQL'?new Uint8Array(await (await fetch(wasm)).arrayBuffer()):null
  const channel=new MessageChannel()
  frame.contentWindow.postMessage(script,'*',[channel.port2])
  return code=>new Promise(resolve=>{
    channel.port1.onmessage=e=>resolve(e.data)
    channel.port1.postMessage({code,mode,binary})
  })
}
