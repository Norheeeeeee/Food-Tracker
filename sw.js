// Bump VERSION each time you upload a new index.html, or phones keep the old copy
const VERSION='plate-v2';
const SHELL=['./','./index.html'].map(p=>new URL(p,self.location).href);

self.addEventListener('install',e=>e.waitUntil(
  caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('plate-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

// Cache-first for the app's own files only. Gemini calls (POST, other origin) are never touched.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url), path=url.origin+url.pathname;
  if(e.request.method!=='GET'||!SHELL.includes(path))return;
  e.respondWith(caches.open(VERSION).then(c=>c.match(path)).then(hit=>hit||fetch(e.request)));
});
