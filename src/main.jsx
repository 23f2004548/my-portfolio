import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './style.css'
import App from './App'
createRoot(document.getElementById('root')).render(<App />)

if(import.meta.env.PROD && location.protocol!=='file:'){
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault()
    window.installPortfolio=event
    window.dispatchEvent(new Event('install-ready'))
  })
  if('serviceWorker' in navigator)window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js').catch(()=>{})
  })
}
// Use the site's own Web Analytics endpoint. Skip previews and offline exports.
if (location.hostname === 'satyam-kumar-3d-portfolio.vercel.app') {
  const analytics = document.createElement('script')
  analytics.src = '/_vercel/insights/script.js'
  analytics.defer = true
  document.head.appendChild(analytics)
}
