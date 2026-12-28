const V='ojogo-e08400303c',L=["./","app.js","plano.js","exercicios.js","sistema.js","app.css","casca.css","casca.js","fontes/archivo.woff2","fontes/chakra5.woff2","fontes/chakra6.woff2","fontes/chakra7.woff2","icones/192.png","icones/512.png","icones/aba.png","icones/iphone.png","icones/mascara.png","manifest.webmanifest"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ojogo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(registration.scope))return;
 e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(x=>x||fetch(r)))});
