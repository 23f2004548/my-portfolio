import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const offline={
  name:'portfolio-offline',apply:'build',
  writeBundle(options,bundle){
    if(process.argv.includes('standalone'))return
    const shell=['/index.html','/mark.svg','/manifest.webmanifest','/social/x-avatar.png','/waves.svg','/icon-192.png','/icon-512.png',
      ...Object.keys(bundle).filter(n=>/^assets\/(index-.*\.(js|css)|.*latin-.*woff2)$/.test(n)).map(n=>'/'+n)]
    const worker=readFileSync('src/offline.js','utf8')
    const hash=createHash('sha256').update(worker+JSON.stringify(shell)).digest('hex').slice(0,16)
    writeFileSync(options.dir+'/sw.js','const VERSION='+JSON.stringify(hash)+',SHELL='+JSON.stringify(shell)+';\n'+worker)
  }
}
export default defineConfig({
  plugins: [react(), tailwindcss(), offline],
  base: './',
  build: {
    chunkSizeWarningLimit: 1300,
    ...(process.argv.includes('standalone') ? {cssCodeSplit:false,rolldownOptions:{output:{codeSplitting:false}}} : {}),
  },
})
