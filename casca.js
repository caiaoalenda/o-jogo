// Camada da versão para testadores. Fica por fora do app: guarda os dados no próprio celular,
// mostra o aviso de saúde, ensina a instalar e faz a cópia de segurança. Nada é enviado para a internet.
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value(i){return this[i<0?this.length+i:i]}});
(()=>{
const NOME='ojogo',LS='calist1',BASE='data/users/eu',CHAVE=/^(perfil|prog|sys|d-\d{4}-\d{2}-\d{2}|foto-\d+)$/;
const lsD=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}').D||{}}catch{return{}}};
let abrir;
const banco=()=>abrir||=new Promise((ok,no)=>{const r=indexedDB.open(NOME,1);setTimeout(()=>no(Error('demorou')),6000);
 r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('fotos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(loja,modo,f)=>{const b=await banco();return new Promise((ok,no)=>{const t=b.transaction(loja,modo),r=f(t.objectStore(loja));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error||Error('falhou'))})};
const todos=async loja=>{const[k,v]=await Promise.all([tx(loja,'readonly',s=>s.getAllKeys()),tx(loja,'readonly',s=>s.getAll())]);return k.map((x,i)=>[x,v[i]])};
const nomeDe=c=>c.slice(BASE.length+1);
const db={
 doc:c=>({set:v=>tx('docs','readwrite',s=>s.put(v,nomeDe(c))),delete:()=>tx('docs','readwrite',s=>s.delete(nomeDe(c)))}),
 collection:()=>({onSnapshot(ok,no){(async()=>{
  const M=new Map(await todos('docs')),L=lsD(); // o que só existir na memória rápida também entra
  for(const k in L)if(!M.has(k)||(L[k].u||0)>(M.get(k).u||0)){M.set(k,L[k]);await tx('docs','readwrite',s=>s.put(L[k],k))}
  ok({metadata:{fromCache:false},docs:[...M].map(([id,v])=>({id,data:()=>v}))})})().catch(no)}})};
const url=new Map();
const poe=(id,f)=>url.set(id,URL.createObjectURL(new Blob([f.b],{type:f.t})));
window.FOTO=id=>url.get(id)||'';
const assets={
 async upload(blob){const id='f'+Date.now()+Math.random().toString(36).slice(2,7),f={b:await blob.arrayBuffer(),t:'image/jpeg'};
  try{await tx('fotos','readwrite',s=>s.put(f,id))}catch(e){throw e?.name==='QuotaExceededError'?{code:'quota_or_state'}:e}poe(id,f);return{id}},
 async delete(id){await tx('fotos','readwrite',s=>s.delete(id));if(url.has(id)){URL.revokeObjectURL(url.get(id));url.delete(id)}}};
const fotosProntas=(async()=>{for(const[id,f]of await todos('fotos'))poe(id,f)})();fotosProntas.catch(()=>{});
window.COFRE={async use(q){await banco();if(q==='db'){await fotosProntas;return db}if(q==='user')return{id:async()=>'eu'};return assets}};
try{navigator.storage?.persist?.().catch(()=>{})}catch{}

// ---------- cópia de segurança
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(new Blob([b]))});
const diz=t=>{const e=document.querySelector('#cp');if(e)e.textContent=t;else alerta(t)};
async function copia(){const D=Object.assign(Object.fromEntries(await todos('docs').catch(()=>[])),lsD()),fotos={};
 for(const[id,f]of await todos('fotos').catch(()=>[]))fotos[id]=await b64(f.b);
 return new File([JSON.stringify({app:NOME,v:1,D,fotos})],`o-jogo-copia-${today()}.txt`,{type:'text/plain'})}
async function guardar(b){b.disabled=true;try{const f=await copia();
  if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return diz('Cópia pronta. Guarde o arquivo em um lugar seguro, porque ele tem seus dados e fotos.')}catch(e){if(e.name==='AbortError')return diz('Cópia cancelada.')}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);diz('Cópia salva nos downloads deste celular.')}
 catch{diz('Não consegui criar a cópia agora.')}finally{b.disabled=false}}
const limpa=v=>typeof v==='string'?v.replace(/</g,'‹').slice(0,2000):Array.isArray(v)?v.map(limpa):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>/^[\w-]{1,40}$/.test(k)&&k!=='__proto__').map(([k,x])=>[k,limpa(x)])):v;
function restaurar(){const i=document.createElement('input');i.type='file';i.accept='.txt,.json,text/plain,application/json';i.hidden=true;document.body.append(i);
 i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!==NOME||!j.D?.perfil||!j.D.prog)throw 0;
   const D={};for(const k in j.D)if(CHAVE.test(k)&&j.D[k]&&typeof j.D[k]==='object')D[k]=limpa(j.D[k]);
   tela(`<h1>Trocar pelos dados da cópia?</h1><p>O que está neste celular agora será substituído pela cópia de <strong id="cn"></strong>.</p><button class="b" data-c="rsim">Usar a cópia</button><button class="b o" data-c="fecha">Cancelar</button>`);
   document.querySelector('#cn').textContent=String(D.perfil.nome||'outra pessoa');
   pend=async()=>{const F=[];for(const id in j.fotos||{})if(/^\w{1,40}$/.test(id))F.push([id,{b:Uint8Array.from(atob(j.fotos[id]),c=>c.charCodeAt(0)).buffer,t:'image/jpeg'}]);
    const b=await banco();await new Promise((ok,no)=>{const t=b.transaction(['docs','fotos'],'readwrite'),d=t.objectStore('docs'),p=t.objectStore('fotos');d.clear();p.clear();for(const k in D)d.put(D[k],k);for(const[k,v]of F)p.put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});
    localStorage.setItem(LS,JSON.stringify({D,dirty:{},ui:{tab:'hoje'},P:null}));location.reload()}}
  catch{alerta('Esse arquivo não parece ser uma cópia de O Jogo.')}};i.click()}
let pend=null;

// ---------- telas por fora do app
const T=document.createElement('div');T.id='casca';T.hidden=true;document.body.append(T);
const tela=h=>{T.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;T.hidden=false;T.scrollTop=0;for(const e of['app','nav','sheet'])document.getElementById(e).inert=true};
const fecha=()=>{T.hidden=true;T.innerHTML='';for(const e of['app','nav','sheet'])document.getElementById(e).inert=false};
const alerta=t=>{tela('<h1>O Jogo</h1><p id="ct" role="alert"></p><button class="b" data-c="fecha">Entendi</button>');document.querySelector('#ct').textContent=t};
const solto=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let convite=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e;if(!T.hidden&&T.querySelector('#passos'))instala()});
addEventListener('appinstalled',()=>{convite=null;if(T.querySelector('#passos'))tela('<img src="icones/192.png" alt=""><h1>Instalado</h1><p>Feche esta página e abra O Jogo pelo ícone na tela do seu celular.</p><button class="b o" data-c="depois">Continuar por aqui</button>')});
const passos=()=>ios?`<ol id="passos"><li>Abra este link no <strong>Safari</strong></li><li>Toque em <strong>Compartilhar</strong>, o quadrado com a seta para cima. Se não aparecer, toque antes nos <strong>três pontinhos</strong></li><li>Role e toque em <strong>Adicionar à Tela de Início</strong>. Se aparecer a opção <strong>Abrir como App</strong>, deixe ligada</li><li>Feche o Safari e abra O Jogo pelo ícone novo</li></ol><p class="why">Instale <strong>antes</strong> de responder às perguntas. No iPhone, o que você preenche aqui no navegador não passa para o app instalado.</p>`
 :convite?'<p id="passos">Ele vira um ícone na tela, abre em tela cheia e funciona sem internet.</p><button class="b" data-c="inst">Instalar O Jogo</button>'
 :'<ol id="passos"><li>Abra este link no <strong>Chrome</strong></li><li>Toque nos <strong>três pontinhos</strong> no canto de cima</li><li>Toque em <strong>Adicionar à tela inicial</strong> ou <strong>Instalar app</strong></li><li>Abra O Jogo pelo ícone novo</li></ol>';
const instala=()=>tela(`<img src="icones/192.png" alt=""><h1>Coloque O Jogo no seu celular</h1>${passos()}<button class="${ios||!convite?'b o':'t'}" data-c="depois">Continuar no navegador</button>`);
const saude=()=>tela(`<h1>Antes de começar</h1><p>O Jogo é uma versão de teste, para maiores de 18 anos. Ele monta treinos por regras gerais e <strong>não substitui médico, nutricionista ou profissional de educação física</strong>.</p>
 <ul><li>Tem problema de saúde, está grávida, toma remédio ou está parado há muito tempo? Fale com um médico antes.</li><li>Pare na hora se sentir dor no peito, tontura, falta de ar fora do normal ou dor aguda. Se for forte ou não passar, ligue 192.</li><li>Respeite seu limite. Nenhuma missão vale uma lesão.</li></ul>
 <h3>Seus dados</h3><p>Respostas, treinos e fotos ficam só neste celular. Ninguém recebe, nem quem criou o app. Se você limpar os dados do navegador, apagar o app ou trocar de celular, perde o progresso. Para evitar isso, guarde uma cópia na aba Eu.</p>
 <label class="op lig"><input type="checkbox" id="ac"><span>Tenho 18 anos ou mais, li o aviso e treino por minha conta e responsabilidade</span></label><button class="b" data-c="aceito" disabled>Entrar</button>`);
const lembra=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const inicio=()=>{if(!solto()&&!lsD().perfil)instala();else if(!lembra('ojogo-aceite'))saude();else fecha()};
T.addEventListener('change',e=>{if(e.target.id==='ac')T.querySelector('[data-c=aceito]').disabled=!e.target.checked});
addEventListener('click',async e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;const c=b.dataset.c;
 if(c==='depois')lembra('ojogo-aceite')?fecha():saude();
 if(c==='aceito'){lembra('ojogo-aceite',today());fecha()}
 if(c==='inst'&&convite){convite.prompt();const r=await convite.userChoice.catch(()=>null);convite=null;if(r?.outcome!=='accepted')instala()}
 if(c==='instalar')instala();if(c==='fecha'){pend=null;fecha()}if(c==='guardar')guardar(b);if(c==='restaurar')restaurar();
 if(c==='rsim'&&pend){b.disabled=true;try{await pend()}catch{alerta('Não consegui usar a cópia. Seus dados atuais continuam aqui.')}}});
window.CASCA={botoes:()=>`<button class="b o" data-c="guardar">Guardar uma cópia dos meus dados</button><button class="b o" data-c="restaurar">Usar uma cópia guardada</button>${solto()?'':'<button class="b o" data-c="instalar">Instalar no celular</button>'}`};
inicio();

// ---------- funciona sem internet; versão nova entra na próxima abertura
if('serviceWorker'in navigator){const tinha=!!navigator.serviceWorker.controller;let ja=false;
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!ja&&document.body.classList.contains('ini0')&&T.hidden){ja=true;location.reload()}})}
})();
