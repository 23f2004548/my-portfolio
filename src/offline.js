// Bundled with an immutable list of this build's entry files.
const cacheName='satyam-shell-'+VERSION
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(SHELL)
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('satyam-shell-')&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const r=event.request,url=new URL(r.url)
  if(r.method!=='GET'||url.origin!==location.origin||r.headers.has('range'))return
  const page=r.mode==='navigate' && ['/','/index.html'].includes(url.pathname)
  if(!page&&!url.pathname.startsWith('/assets/')&&!SHELL.includes(url.pathname))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    const key=page?'/index.html':r
    // The same public module is requested with a different Origin header
    // when loaded by a module script instead of Cache.addAll.
    const saved=await cache.match(key,{ignoreVary:true})
    if(saved&&!page)return saved
    try{
      const response=await fetch(r)
      if(response.ok&&!page)await cache.put(key,response.clone()).catch(()=>{})
      return response.ok||!saved?response:saved
    }catch(error){if(saved)return saved;throw error}
  })())
})
