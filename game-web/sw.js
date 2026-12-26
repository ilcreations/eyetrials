// Lets the game open without a connection. Raise VERSION whenever any file changes.
const VERSION='dodge-3';
const CORE=['./','css/game.css','js/main.js','js/rules.js','js/scene.js','js/renderer.js','js/store.js','js/audio.js','js/head.js','js/input.js','manifest.webmanifest','fonts/Sora-ExtraBold.woff2','fonts/Sora-SemiBold.woff2','icons/icon-192.png',...['tap','count','go','dodge','hit','level','win','lose','music'].map(n=>`sounds/${n}.wav`)];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>clients.claim())));
// The face finder is large, so it is kept the first time someone uses head control.
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.status===200){const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request,copy))}return r})))});
