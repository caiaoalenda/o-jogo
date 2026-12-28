{
const $=s=>document.querySelector(s),app=$('#app'),nav=$('#nav'),sheet=$('#sheet');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>parseFloat(String(s).replace(',','.')),fx=(n,d=1)=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:d});
const LS='calist1';
let D={},dirty={},ui={tab:'hoje'},P=null,db=null,as=null,F=null,base='',ready=false,note='';
try{const j=JSON.parse(localStorage.getItem(LS)||'{}');D=j.D||{};dirty=j.dirty||{};ui={...ui,...j.ui};P=j.P||null}catch{}
const keep=()=>{try{localStorage.setItem(LS,JSON.stringify({D,dirty,ui,P}))}catch{}};
// ---------- dados: aparelho primeiro, conta em seguida
const busy={};
async function push(k){if(!db||busy[k])return;busy[k]=1;let u;
 try{do{u=D[k]?.u;if(!D[k])break;await db.doc(base+'/'+k).set(JSON.parse(JSON.stringify(D[k])))}while(D[k]&&D[k].u!==u);delete dirty[k];keep();if(note){note='';sync()}}
 catch{note='Não consegui salvar tudo agora. Confira o espaço livre do celular.';sync()}finally{busy[k]=0}}
const save=(k,v)=>{D[k]={...v,u:Date.now()};dirty[k]=1;keep();push(k)};
const sync=()=>{const e=$('#sync');if(e)e.textContent=syncT()};
const syncT=()=>note||(db?'Seus dados ficam salvos só neste celular.':ready?'Seus dados ficam salvos só neste aparelho.':'Abrindo seus dados…');
async function connect(){
 try{const c=window.COFRE;if(!c?.use)throw 0;const[d,u]=await Promise.all([c.use('db'),c.use('user')]);const id=d&&u&&await u.id();if(!id)throw 0;
  base='data/users/'+id;db=d;c.use('assets').then(a=>{as=a;if(ui.tab==='fotos'&&!P&&!ui.dr)render()}).catch(()=>{});
  db.collection(base).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length&&!prof())return;let ch=false;const had=!!prof();for(const x of s.docs){const v=x.data(),k=x.id;if(v&&(!D[k]||(v.u||0)>(D[k].u||0))){D[k]=JSON.parse(JSON.stringify(v));delete dirty[k];ch=true}}
   if(!had&&prof()&&ui.dr){ui={tab:'hoje'};ch=true}if(!s.metadata?.fromCache){const L=new Set(s.docs.map(x=>x.id));for(const k in D)if(!L.has(k)&&!dirty[k]&&Date.now()-(D[k].u||0)>6e4){delete D[k];ch=true}}const first=!ready;ready=true;keep();Object.keys(dirty).forEach(push);
   if((ch||first)&&!P&&sheet.hidden&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))render();else sync()},()=>{ready=true;note='Não consegui abrir parte dos dados. Feche e abra o app de novo.';render()});
 }catch{ready=true;if(!P)render()}}
const prof=()=>D.perfil,prog=()=>D.prog||{},day=d=>D['d-'+d]||{},setDay=(d,o)=>save('d-'+d,{...day(d),...o});
const days=()=>Object.keys(D).filter(k=>/^d-\d{4}-/.test(k)).sort().map(k=>[k.slice(2),D[k]]);
const lastW=()=>{const a=days().filter(x=>x[1].peso);return a.length?a.at(-1)[1].peso:prof().peso};
const idx=()=>diff(prof().start,today());
const ops=(a,list,cur,cls='sc')=>`<div class="${cls}">${list.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${t}</button>`).join('')}</div>`;
const I=(d,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const IC={play:I('<path d="M7 4.500v15a1 1 0 0 0 1.500.86l12-7.500a1 1 0 0 0 0-1.700l-12-7.500A1 1 0 0 0 7 4.500z"/>',1),pause:I('<rect x="6" y="4" width="4.500" height="16" rx="1.200"/><rect x="13.500" y="4" width="4.500" height="16" rx="1.200"/>',1),ok:I('<path d="M5 13l4 4L19 7"/>'),foto:I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),peso:I('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10a5 5 0 0 1 8 0M12 11l1.500-2.500"/>'),teste:I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>'),comer:I('<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21v-7h-2V8c0-3 1-5 2-5z"/>')};
const HUM=[[1,'Péssimo'],[2,'Ruim'],[3,'Ok'],[4,'Bem'],[5,'Ótimo']];
const bar=(v)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;

// ---------- fotos: a imagem fica nos arquivos do app, a ficha (data e posição) nos dados da pessoa
const ANG=[['frente','Frente'],['lado','Lado'],['costas','Costas'],['livre','Livre']];
const fotos=()=>Object.keys(D).filter(k=>k.startsWith('foto-')).map(k=>({k,...D[k]})).sort((a,b)=>(a.d||'0').localeCompare(b.d||'0')||a.k.localeCompare(b.k));
const img=(f,c='')=>`<img class="${c}" src="${f.id.startsWith('data:')?esc(f.id):esc(window.FOTO(f.id))}" alt="Foto de ${esc((ANG.find(a=>a[0]===f.a)||ANG[3])[1].toLowerCase())}, ${f.d?br(f.d):'ponto de partida'}" loading="lazy">`;
const tempo=n=>n<1?'hoje':n<14?`${n} ${n>1?'dias':'dia'}`:n<60?`${Math.round(n/7)} semanas`:n<365?`${Math.round(n/30.4)} meses`:n<730?'1 ano':`${Math.floor(n/365)} anos`;
const quando=f=>f.d?pd(f.d).toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'}).replaceAll('.',''):'Ponto de partida';
function desde(d){let t=0,m=0;for(const[x,y]of days())if(x>=d){if(y.s){m+=y.s.min;if(!y.s.mob)t++}if(y.cam)m+=y.cam}return t||m?`De lá para cá: ${t} ${t===1?'treino':'treinos'} e ${m} minutos em movimento.`:''}
function par(a){const L=fotos().filter(f=>f.a===a);return L.length>1&&L.at(-1).d&&L.at(-1).d!==L[0].d?[L[0],L.at(-1)]:null}
function lembranca(){if(ui.semLemb===today()||prof().lemb===false)return'';const L=fotos(),t=today(),n=idx(),y=day(t);if(!L.length)return'';
 const pos=a=>({frente:0,lado:1,costas:2,livre:3}[a]),old=L.filter(f=>f.d&&[7,14,30,60,90,180,365,730].includes(diff(f.d,t))).sort((a,b)=>pos(a.a)-pos(b.a))[0];
 const one=[...L].filter(f=>(f.d||'0')===(L[0].d||'0')).sort((a,b)=>pos(a.a)-pos(b.a))[0],baixo=y.humor<=2||y.energia<=2,marco=n>0&&[6,13,20,27,29].includes(n);
 const f=old||((baixo||marco)&&one.d!==t?one:null);if(!f)return'';
 const h=old?`Há ${tempo(diff(f.d,t))} estávamos aqui`:'Onde começamos',s=desde(f.d||prof().start);
 return`<div class="card lemb">${img(f)}<div><h2 style="margin:0">${h}</h2>${s?`<p>${s}</p>`:''}<p>${baixo?'Dia difícil também faz parte. Você já saiu do lugar.':'Cada dia feito conta. Bora continuar.'}</p><div class="row"><button class="b o x" data-a="tab" data-v="fotos">Ver minhas fotos</button><button class="t" data-a="semlemb">Hoje não</button></div></div></div>`}
function fotosT(){const L=fotos(),A=ANG.slice(0,3).filter(a=>par(a[0])),sel=A.some(a=>a[0]===ui.ang)?ui.ang:A[0]?.[0],p=sel&&par(sel),G={};for(const f of [...L].reverse())(G[f.d||'']||=[]).push(f);
 return`<div class="top"><button class="t" style="justify-self:start" data-a="tab" data-v="evo">Voltar</button><h1>Suas fotos</h1><p class="m">Um registro só seu, para lembrar do caminho.</p></div>
 ${as&&db?`<label class="b pick">Adicionar foto<input type="file" id="ff" accept="image/*"></label>`:`<p class="why">${ready&&!db?'Este navegador não deixou guardar fotos. Tente pelo app instalado.':'Preparando para guardar fotos…'}</p>`}
 ${p?`<h2>Onde começamos e onde estamos</h2>${A.length>1?ops('ang',A,sel,'sc n'):''}<div class="duo"><figure>${img(p[0])}<figcaption>${quando(p[0])}</figcaption></figure><figure>${img(p[1])}<figcaption>${quando(p[1])}</figcaption></figure></div><p>${p[0].d?`${tempo(diff(p[0].d,p[1].d))} entre uma foto e outra. `:''}${desde(p[0].d||prof().start)}</p>`:L.length?'<p class="why" style="margin-top:16px">Quando você tirar uma foto nova na mesma posição, as duas aparecem aqui lado a lado.</p>':''}
 ${L.length?Object.keys(G).map(d=>`<h2>${quando({d})}</h2><div class="grid">${G[d].map(f=>`<button data-a="foto" data-v="${f.k}">${img(f)}<span>${(ANG.find(a=>a[0]===f.a)||ANG[3])[1]}</span></button>`).join('')}</div>`).join(''):'<h2>Comece com três fotos</h2><p>Frente, lado e costas. Elas viram o seu “onde começamos”.</p>'}
 <h2>Para comparar bem</h2><ul class="cues"><li>Mesmo lugar, mesma luz e mesma distância</li><li>Celular apoiado na altura do umbigo, com o timer</li><li>Roupa parecida e corpo relaxado</li><li>Uma vez por semana basta. No dia a dia a mudança quase não aparece</li></ul>
 <button class="op" style="margin-top:16px" data-a="lemb" aria-pressed="${prof().lemb!==false}">Lembranças na tela Missões<small>${prof().lemb!==false?'Ligadas. Toque para desligar':'Desligadas. Toque para ligar'}</small></button>
 <p class="m" style="margin-top:12px">As fotos ficam só neste celular e não são enviadas para ninguém.</p>`}
function fotoSheet(o){sheet.hidden=false;sheet.innerHTML=`<div role="dialog" aria-modal="true"><h2 style="margin:0">${o.k?'Sua foto':'Nova foto'}</h2>${o.src?`<img class="pv" src="${o.src}" alt="Prévia da foto">`:img(o,'pv')}<h3>Posição</h3>${ops('fa',ANG,o.a)}<label for="fd"><b>Data da foto</b></label><input type="date" id="fd" max="${today()}" value="${esc(o.d||'')}">${o.k?'<small>Sem data, ela conta como ponto de partida.</small>':''}<p class="err" id="er" role="alert"></p><button class="b" id="fs" data-a="fsv">Salvar</button>${o.k?'<button class="t" data-a="fdel">Apagar foto</button>':''}<button class="t" data-a="close">Cancelar</button></div>`}
async function pega(file){try{const url=URL.createObjectURL(file),im=new Image();im.src=url;await im.decode();const z=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*z);c.height=Math.round(im.naturalHeight*z);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!blob)throw 0;const d=iso(new Date(file.lastModified||Date.now())),ult=fotos().filter(f=>f.d===today()).map(f=>f.a);
  F={blob,src:URL.createObjectURL(blob),d:d>today()?today():d,a:ANG.find(a=>!ult.includes(a[0]))?.[0]||'livre'};fotoSheet(F)}
 catch{const e=$('.pick');if(e)e.insertAdjacentHTML('afterend','<p class="err" role="alert">Não consegui abrir essa imagem. Tente outra, em JPG ou PNG.</p>')}}

// ---------- questionário
const steps=()=>Q.filter(q=>(!q.if||q.if(ui.dr||{}))&&!(ui.m0&&q.id==='meta'));
const water=aguaMeta;
const sis=()=>sistema(D,prof()),prem=S=>premios(D,prof(),S,today());
const pend=L=>L.filter(m=>m[2]>=m[3]&&!D.sys?.g?.[m[0]]).length;
const cab=t=>`<div class="cab"><i>!</i><b>${t}</b></div>`;
const jogador=(S,T)=>`<div class="jog"><b class="rk" aria-label="Rank ${S.r}">${S.r}</b><div><div class="row"><h2 class="x">${esc(prof().nome)}</h2><b>Nível ${S.n}</b></div><small>${T}</small>${bar(S.x/S.de*100)}<small>${S.x} de ${S.de} XP para o nível ${S.n+1}</small></div></div>`;
const linhaP=m=>{const g=D.sys?.g?.[m[0]],ok=m[2]>=m[3],v=Math.min(m[2],m[3]);return`<div class="op mp ${g?'fim':ok?'ok':''}"><span>${m[1]}<small>${m[5]?`Título: ${m[5]}. `:''}${g?'Recompensa resgatada':m[3]>1?`${fx(v)} de ${fx(m[3])}`:ok?'Concluída':'Ainda não'}</small></span>${ok&&!g?`<button class="b" data-a="resg" data-v="${m[0]}">Resgatar +${m[4]} XP</button>`:`<em>${g?IC.ok:`+${m[4]} XP`}</em>`}${ok?'':bar(v/m[3]*100)}</div>`};
// ícones cheios do painel de Status
const IA=(()=>{const f=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;return{for:f('<path d="M1 9h2v6H1zM4 6h4v12H4zM8 10.500h8v3H8zM16 6h4v12h-4zM21 9h2v6h-2z"/>'),agi:f('<path d="M3 4h5l7 8-7 8H3l7-8zM11 4h4l7 8-7 8h-4l7-8z"/>'),res:f('<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/>'),vit:f('<path d="M12 21C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10 3.500C22 12.500 19 16 12 21z"/>'),rec:f('<path d="M20.500 14.500A9 9 0 1 1 9.500 3.500a7.500 7.500 0 0 0 11 11z"/>'),som:f('<path d="M12 2a5 5 0 0 1 5 5c0 2-1 3.600-2.200 4.500C19 13 21 17 21 22H3c0-5 2-9 6.200-10.500C8 10.600 7 9 7 7a5 5 0 0 1 5-5z"/>'),xp:f('<path d="M13 2L4 14h6l-1 8 10-13h-7z"/>'),agua:f('<path d="M12 2c4 5.500 7 8.800 7 13a7 7 0 0 1-14 0c0-4.200 3-7.500 7-13z"/>')}})();
// tempo que resta do dia, para o aviso da noite
const virada=()=>{const d=new Date(),m=1440-d.getHours()*60-d.getMinutes(),h=Math.floor(m/60);return h?`${h} h${m%60?` ${m%60} min`:''}`:`${m} min`};
setInterval(()=>{const e=$('#vir');if(e)e.textContent=virada()},20000);
// janela de O Jogo, no centro da tela. crit = aviso crítico: título invertido, moldura dupla e pulso
const janela=(t,h,b='<button class="b" data-a="close">Continuar</button>',crit=0)=>{sheet.hidden=false;sheet.className='sj';sheet.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${t}" class="jan${crit?' crit':''}">${cab(t)}${h}${b}</div>`;sheet.querySelector('button')?.focus({preventScroll:true});desliza(sheet.firstElementChild,18,210);pixels()};
const difA=(a,b)=>ATR.filter(k=>b.atr[k[0]]>a.atr[k[0]]).map(k=>`<div><span>${k[1]}</span><b>${a.atr[k[0]]} → ${b.atr[k[0]]}</b></div>`).join('');
const subiu=(a,b)=>`<div class="lv"><small>Nível</small><div><s>${a.n}</s><b>${b.n}</b></div>${a.r!==b.r?`<p>Você alcançou o <strong>Rank ${b.r}</strong></p>`:''}</div>`;
const som=()=>{try{au||=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}[392,523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*110))};
let tz;const aviso=t=>{let e=$('#av');if(!e){e=document.createElement('div');e.id='av';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.className='on';clearTimeout(tz);tz=setTimeout(()=>e.className='',2200)};
function reage(a,b){if(b.tot<=a.tot)return;if(b.n>a.n&&sheet.hidden){som();janela('Você subiu de nível',subiu(a,b)+`<div class="ganho">${difA(a,b)}</div><p class="m">+${b.tot-a.tot} XP</p>`)}else aviso(`+${b.tot-a.tot} XP`)}
// despertar: aparece uma vez, com o texto sendo digitado
function despertar(){const S=sis(),p=prof(),tx=['Sinal vital detectado.',`${p.nome}, você foi escolhido como Jogador.`,S.tot?`Seus registros já valem ${S.tot} XP.`:'Todo Jogador começa do zero.','Cada treino, copo de água e noite de sono vira poder.','Seu único adversário é quem você era ontem.'];
 janela('O Jogo',`<div class="dig" aria-label="${esc(tx.join(' '))}">${tx.map(()=>'<p aria-hidden="true"></p>').join('')}</div><div class="nasc" hidden><b class="rk">${S.r}</b><div><h2>Nível ${S.n}</h2><small>Rank ${S.r}. O topo é o Rank S.</small></div></div>`,'<button class="b" data-a="desp">Aceitar</button>');
 const P=[...sheet.querySelectorAll('.dig p')],fim=()=>{P.forEach((e,i)=>e.textContent=tx[i]);const n=sheet.querySelector('.nasc');if(n)n.hidden=false};if(still.matches)return fim();
 let i=0,c=0;const t=setInterval(()=>{if(!P[0].isConnected)return clearInterval(t);if(i>=tx.length){clearInterval(t);return fim()}P[i].textContent=tx[i].slice(0,++c);if(c>=tx[i].length+8){i++;c=0}},32)}
function quiz(){
 nav.hidden=true;ui.dr||={};const L=steps();ui.qi=Math.min(ui.qi??-1,L.length-1);
 if(ui.qi<0){app.innerHTML=`<div class="quiz"><div class="jan ini">${cab('O Jogo')}<h1>Você foi escolhido como Jogador</h1><small>30 dias de calistenia em casa, em forma de missões. Você começa no Nível 1, Rank E.</small></div>
 <h2 style="margin:0">Qual é o seu objetivo?</h2><div class="ops duas">${Q.find(q=>q.id==='meta').o.map(([k,t])=>`<button class="op" data-a="meta0" data-v="${k}">${t}</button>`).join('')}</div>
 <h2 style="margin:8px 0 0">Habilidades que você vai treinar</h2><div class="car">${['joelhos','agachar','ponte','superman','prancha','afundo'].map(e=>`<div>${fig(e)}<b>${EX[e].n}</b></div>`).join('')}</div>
 <p class="m">Você responde a umas 25 perguntas rápidas e recebe suas missões. O app não substitui consulta com médico, nutricionista ou profissional de educação física.</p><div class="end"><button class="b" data-a="qn">Começar</button><button class="t" data-c="restaurar">Já tenho uma cópia guardada</button></div></div>`;return}
 const q=L[ui.qi],v=ui.dr[q.id];let h='';
 if(q.k==='one')h=`<div class="ops">${q.o.map(([k,t,s])=>`<button class="op" data-a="q1" data-v="${k}" aria-pressed="${v===k}">${t}${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`;
 if(q.k==='many')h=`<div class="ops">${q.o.map(([k,t])=>`<button class="op" data-a="qm" data-v="${k}" aria-pressed="${(v||[]).includes(k)}">${t}</button>`).join('')}<button class="op" data-a="q0" aria-pressed="${!!v&&!v.length}">${q.none}</button></div>`;
 if(q.k==='days')h=`<div class="ops">${[1,2,3,4,5,6,0].map(k=>`<button class="op" data-a="qd" data-v="${k}" aria-pressed="${(v||[]).includes(k)}" style="text-transform:capitalize">${DL[k]}</button>`).join('')}</div>`;
 if(q.k==='num')h=`<div class="un big"><input id="qv" inputmode="decimal" autocomplete="off" aria-label="${q.q}" value="${esc(v!=null?String(v).replace('.',','):'')}"><span>${q.u}</span></div>`;
 if(q.k==='text')h=`<input id="qv" maxlength="${q.max}" autocomplete="off" aria-label="${q.q}" value="${esc(v)}">`;
 if(q.k==='area')h=`<textarea id="qv" maxlength="${q.max}" aria-label="${q.q}">${esc(v)}</textarea>`;
 app.innerHTML=`<div class="quiz"><div class="row"><button class="t" data-a="qb">Voltar</button><div class="x">${bar((ui.qi+1)/L.length*100)}</div><small>${ui.qi+1} de ${L.length}</small></div><h1 style="font-size:30px">${q.q}</h1><p class="why">${q.w}</p>${h}<p class="err" id="er" role="alert"></p><div class="end">${q.k==='one'&&v==null?'':`<button class="b" data-a="qn">${ui.qi===L.length-1?'Criar meu Jogador':'Continuar'}</button>`}${prof()?'<button class="t" data-a="qx">Cancelar e manter o plano atual</button>':''}</div></div>`}
function qnext(){const L=steps(),q=L[ui.qi],er=m=>{$('#er').textContent=m};
 if(q){let v=$('#qv')?.value.trim();
  if(q.k==='num'){v=num(v);if(!(v>=q.lo&&v<=q.hi)){if(q.id==='altura'&&v>1&&v<2.4)v=Math.round(v*100);else return er(`Digite um valor entre ${q.lo} e ${q.hi} ${q.u}.`)}ui.dr[q.id]=q.dec?Math.round(v*10)/10:Math.round(v)}
  if(q.k==='text'){if(!v)return er('Escreva um nome ou apelido.');ui.dr[q.id]=v}if(q.k==='area')ui.dr[q.id]=v;
  if(q.k==='days'&&(ui.dr.dias||[]).length<2)return er('Escolha pelo menos 2 dias.');if(q.k==='days'&&ui.dr.dias.length>6)return er('Deixe pelo menos 1 dia livre para recuperar.');
  if(q.k==='many')ui.dr[q.id]||=[];if(q.k==='one'&&ui.dr[q.id]==null)return er('Escolha uma opção.')}
 if(ui.qi>=L.length-1&&q)return done();ui.qi++;keep();render();scrollTo(0,0)}
function done(){const p={...ui.dr},o=prof();if(!isRed(p))delete p.liberado;
 const same=o&&['flex','perna','prancha','dor','casa','saude'].every(k=>JSON.stringify(o[k])===JSON.stringify(p[k]));
 if(o&&p.inicio==='m')p.start=o.start;else{let s=today();if(p.inicio==='1')s=add(s,1);if(p.inicio==='s'){do s=add(s,1);while(pd(s).getDay()!==1)}p.start=s}
 const w=p.peso;if(!o||o.peso!==w)setDay(today(),{peso:w});save('perfil',p);if(!same)save('prog',startProg(p));
 ui={tab:'hoje',novo:1};keep();render();scrollTo(0,0)}

// ---------- telas
const isT=(i)=>[[0,2,'de partida'],[13,16,'do meio'],[27,29,'final']].find(x=>i>=x[0]&&i<=x[1]);
const testDone=w=>{const s=prof().start;for(let i=w[0];i<=w[1];i++)if(day(add(s,i)).teste)return true};
// dia já encerrado sem nada feito. Em dia leve, caminhada ou mobilidade já conta como feito
const falhou=m=>{const p=prof(),q=day(add(p.start,m));return m>=0&&m<Math.min(30,idx())&&!q.s&&!q.cam&&!locked(p)};
const CAV='<svg class="cav" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 1.500c5.500 0 9.500 3.800 9.500 9 0 3-1.300 5.300-3.500 6.800V20a1 1 0 0 1-1 1h-1.500v-2.500h-1.700V22h-3.600v-3.500H8.500V21H7a1 1 0 0 1-1-1v-2.700C3.800 15.800 2.500 13.500 2.500 10.500c0-5.200 4-9 9.500-9zM8 8.500a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200zm8 0a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200zM12 13l-1.500 3h3z"/></svg>';
const strip=n=>`<div class="dots" role="img" aria-label="Calendário dos 30 dias">${Array.from({length:30},(_,i)=>{const d=add(prof().start,i);return`<i class="${day(d).s||(kind(prof(),i)==='rest'&&day(d).cam)?'ok':falhou(i)?'fa':kind(prof(),i)!=='rest'?'w':''}${i===n?' now':''}"></i>`}).join('')}</div>`;
// tanque de água: cada copo é uma célula que enche ou esvazia
const tanque=(a,W)=>`<div class="tq" id="tq"><h3>Água</h3><div class="tqr"><button class="bx" data-a="agua" data-v="-1" aria-label="Tirar um copo" ${a?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><div class="tqn" role="status"><b>${a}</b><span>de ${W} copos</span><small>${a>=W?'Meta do dia batida':`${fx(a*250)} de ${fx(W*250)} ml`}</small></div><button class="bx" data-a="agua" data-v="1" aria-label="Somar um copo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="cel${a>=W?' ch':''}" aria-hidden="true">${Array.from({length:W},(_,i)=>`<i class="${i<a?'on':''}"><u></u></i>`).join('')}</div></div>`;
function animaAgua(a,b){const t=$('#tq');if(!t||a===b)return;const up=b>a,c=t.querySelectorAll('.cel i')[up?b-1:a-1],n=t.querySelector('.tqn');try{navigator.vibrate?.(up?18:[8,30,8])}catch{}if(still.matches)return;
 const f=document.createElement('em');f.className='fl '+(up?'mais':'menos');f.textContent=(up?'+':'−')+'250 ml';n.append(f);setTimeout(()=>f.remove(),900);n.classList.add(up?'sob':'des');
 if(!c)return;c.classList.add(up?'enche':'seca');const px=document.createElement('s');px.innerHTML=Array.from({length:up?5:8},(_,i)=>`<q style="--x:${Math.round((Math.random()-.5)*34)}px;--y:${up?-Math.round(8+Math.random()*22):Math.round(14+Math.random()*24)}px;--d:${up?.24+i*.02:i*.03}s"></q>`).join('');c.append(px);setTimeout(()=>px.remove(),950);
 if(up&&b===t.querySelectorAll('.cel i').length)t.querySelector('.cel').classList.add('onda')}
function hoje(){const p=prof(),n=idx(),t=today(),y=day(t),hr=new Date().getHours(),oi=hr<5||hr>17?'Boa noite':hr<12?'Bom dia':'Boa tarde';
 const S=sis(),R=prem(S),T=titulo(D,R.feitos);
 let h=`<div class="top"><p class="m">${oi}. ${n<0?(n===-1?'Falta 1 dia para começar':`Faltam ${-n} dias para começar`):n>29?'30 dias completos':`Dia ${n+1} de 30`}, ${DL[new Date().getDay()]}.</p>${jogador(S,T)}</div>`;
 if(n>29){const s=stats();return h+`<div class="jan">${cab('Ciclo completo')}<h1>${s.done} treinos feitos</h1><small>${s.min} minutos em movimento no ciclo.</small><button class="b" data-a="tab" data-v="evo">Ver minha evolução</button></div>${strip(-1)}<div class="card"><h3>Próximo ciclo</h3><p class="m">Responda de novo com o corpo de agora, e o plano começa mais forte.</p><button class="b" data-a="redo">Montar mais 30 dias</button></div>`}
 const i=Math.max(0,n),lt=ui.leve===t,s=session(p,prog(),i,lt),lk=locked(p),rest=s.k==='rest',hh=y.hab||[],W=water(p);
 let nx=i+(n<0?0:1);while(nx<30&&kind(p,nx)==='rest')nx++;
 const xt=XP.treino+XP.ex*s.main.length,M=[...(n<0||lk?[]:[rest?[y.cam,'cam','',`Caminhar ${s.walk} minutos`,y.cam?'Feito':'Toque quando terminar',XP.cam]:[y.s,y.s?'open':'go',i,`Treino de ${s.min} minutos`,y.s?'Feito':'Toque para começar',xt]]),
  [y.humor&&y.energia&&y.sono,'ir','ck','Relatar seu estado','Humor, energia e sono',XP.ck],[(y.agua||0)>=W,'agua',1,`Beber ${W} copos de água`,`${y.agua||0} de ${W}. Toque para somar 1`,XP.agua],
  ...[HAB[p.trava][week(i)],HAB2(p)[week(i)]].map((x,j)=>[hh[j],'hab',j,x,hh[j]?'Feito':'Hábito da semana',XP.hab])],ok=M.filter(m=>m[0]).length;
 const pw=`<div class="pw" role="img" aria-label="Energia do dia: ${ok} de ${M.length} missões">${M.map((_,j)=>`<i class="${j<ok?'on':''}"></i>`).join('')}</div>`;
 h+=`<div class="jan">${cab(rest?'Missão de recuperação':'Missão diária')}<h1>${lk?'Primeiro, a liberação médica':n<0?'Seu plano está pronto':rest?'Dia de recuperação':s.name}</h1><small class="ds">${lk?'Pelas suas respostas, o treino precisa de um ok do médico antes. Enquanto isso, use a alimentação e o registro do dia.':n<0?`Começa ${n===-1?'amanhã':'em '+br(p.start)}. Se bater a vontade, comece agora.`:rest?'Caminhe em ritmo de conversa e solte o corpo.':`${s.min} minutos, ${s.main.length} exercícios. Semana ${s.w+1}: ${WK[s.w].n.toLowerCase()}.${s.min<p.min*.8?' Mais curto de propósito, para o corpo se adaptar.':''}`}</small>
 ${lk||n<0||y.s||rest||hr<20?'':`<p class="urg">Faltam <mark id="vir">${virada()}</mark> para o dia virar. Se hoje não der, <strong>você não perde nível</strong>.</p>`}
 ${lk||n<0||y.s?'':`<div class="ganho"><div><span>Recompensa</span><b>+${rest?XP.mob:xt} XP</b></div><div><span>Fortalece</span><b>${rest?'Recuperação':[...new Set(s.main.map(m=>ATRDE[m.sl]).filter(Boolean))].map(k=>ATR.find(a=>a[0]===k)[1]).join(', ')}</b></div></div>`}
 ${lk?'<button class="b" data-a="lib">Já fui liberado</button>':n<0?'<button class="b" data-a="jafoi">Começar hoje</button>':rest?`<button class="b pl" data-a="go" data-v="${i}">${IC.play} Mobilidade guiada, ${Math.round(s.cool.length*65/60)} min</button>${nx<30?`<button class="t" data-a="open" data-v="${nx}">Quero adiantar um treino</button>`:''}`:y.s?'<button class="b" data-a="tab" data-v="evo">Treino feito. Ver evolução</button>':`<button class="b pl" data-a="go" data-v="${i}">${IC.play} Começar treino</button><button class="t" data-a="open" data-v="${i}">Ver exercícios</button>`}</div>`;
 const w0=Math.min(23,Math.floor(i/7)*7);h+=`<div class="wk">${Array.from({length:7},(_,j)=>{const m=w0+j,d=add(p.start,m),q=day(d),tr=kind(p,m)!=='rest';return`<button data-a="open" data-v="${m}" class="${m===n?'now ':''}${q.s||q.cam?'ok':falhou(m)?'fa':tr?'tr':''}" aria-label="${DL[pd(d).getDay()]}, ${falhou(m)?(tr?'treino não feito':'dia leve não feito'):tr?'treino':'recuperação'}"><small>${DN[pd(d).getDay()]}</small><b>${pd(d).getDate()}${falhou(m)?CAV:''}</b><span>${q.s||q.cam?'Feito':falhou(m)?'Falhou':tr?'Treino':'Leve'}</span></button>`}).join('')}</div>`;
 const di=M.filter(m=>m[1]!=='hab'),se=M.filter(m=>m[1]==='hab'),ab=['dia','sec','sem','fei'].includes(ui.ab)?ui.ab:'dia',pf=pend(R.feitos);
 const lin=L=>L.map(m=>`<button class="op mi" data-a="${m[1]}" data-v="${m[2]}" aria-pressed="${!!m[0]}"><i>${m[0]?IC.ok:''}</i><span>${m[3]}<small>${m[4]}</small></span><em>+${m[5]} XP</em></button>`).join('');
 h+=`<h2>Missões</h2><div class="abas" role="tablist">${[['dia','Diárias',di.filter(m=>!m[0]).length&&0],['sec','Extras',0],['sem','Semanais',pend(R.semana)],['fei','Conquistas',pf]].map(([v,t,q])=>`<button role="tab" data-a="ab" data-v="${v}" aria-selected="${v===ab}">${t}${q?`<b aria-label="${q} para resgatar">${q}</b>`:''}</button>`).join('')}</div>
 <div class="ops">${ab==='dia'?lin(di):ab==='sec'?lin(se)+'<p class="m">Estes hábitos mudam toda semana, de acordo com as suas respostas.</p>':ab==='sem'?R.semana.map(linhaP).join('')+'<p class="m">Renovam toda segunda-feira. Faltou? Você não perde nada.</p>':R.feitos.map(linhaP).join('')}</div>
 ${ab==='dia'||ab==='sec'?`<div class="dbo"><small>${n<0||lk?`${ok} de ${M.length} missões de hoje`:ok===M.length?`Todas cumpridas: +${XP.tudo} XP de bônus`:`Cumpra diárias e extras para ganhar +${XP.tudo} XP: ${ok} de ${M.length}`}</small>${pw}</div>`:''}`;
 h+=`<div class="qk">${[['fotos','Foto',IC.foto],['peso0','Peso',IC.peso],['teste','Teste',IC.teste],['comida','Comer',IC.comer]].map(([v,x,ic])=>`<button data-a="${v==='teste'||v==='peso0'?v:'tab'}" data-v="${v}" ${v==='teste'&&lk?'disabled':''}>${ic}${x}</button>`).join('')}</div>`;
 {const ul=days().filter(x=>x[0]<t&&x[1].s&&!x[1].s.mob).at(-1);if(ul&&diff(ul[0],t)>=5&&!rest&&!lk&&!y.s&&n>=0)h+=`<div class="card">${cab('Missão de retorno')}<p>Você ficou ${diff(ul[0],t)} dias longe e não perdeu nenhum nível. Volte com um treino mais leve e ganhe +${XP.volta} XP extra.</p>${lt?'<p class="m">Versão leve ligada.</p>':'<button class="b o" data-a="leve">Aceitar versão leve</button>'}</div>`}
 h+=lembranca();
 if(n>=0&&!y.s&&!rest&&!lk&&(lt||y.energia<=2||y.sono===5))h+=`<div class="card"><h3>${lt?'Versão leve ligada':'Dia cansado também conta'}</h3><p class="m">${lt?'Uma série a menos em cada exercício.':'Você registrou pouca energia ou pouco sono. Dá para fazer uma série a menos em cada exercício.'}</p><button class="b o" data-a="leve">${lt?'Voltar ao treino normal':'Usar versão leve'}</button>${p.motivo?`<p>Seu motivo: “${esc(p.motivo)}”</p>`:''}</div>`;
 const w=n>=0&&isT(n);if(w&&!lk&&!testDone(w))h+=`<div class="card"><h3>Prova de força ${w[2]}, 4 minutos</h3><p class="m">Três medidas simples para comparar seu corpo no começo, no meio e no fim. Faça descansado, antes do treino.</p><button class="b o" data-a="teste">Fazer a prova, +${XP.teste} XP</button></div>`;
 if([0,7,14,21,28,29].includes(n)&&!fotos().some(f=>f.d===t))h+=`<div class="card"><h3>Dia de foto</h3><p class="m">Uma foto por semana, na mesma posição, mostra o que o espelho não mostra.</p><button class="b o" data-a="tab" data-v="fotos">Registrar foto</button></div>`;
 return h+`<h2 id="ck">Estado do Jogador</h2><div class="card"><h3>Humor</h3>${ops('humor',HUM,y.humor)}<h3>Energia</h3>${ops('energia',[[1,'Zerada'],[2,'Baixa'],[3,'Média'],[4,'Boa'],[5,'Alta']],y.energia)}<h3>Sono da noite</h3>${ops('sono',[[5,'Menos de 6 h'],[6,'6 h'],[7,'7 h'],[8,'8 h'],[9,'9 h ou mais']],y.sono)}${tanque(y.agua||0,W)}</div>`}
function plano(){const p=prof(),n=idx();let h=`<div class="top"><h1>Seu plano de 30 dias</h1><p class="m">${br(p.start)} a ${br(add(p.start,29))}. Toque em um dia para ver tudo.</p></div>`;
 for(let i=0;i<30;i++){if(i%7===0&&i<28){const w=WK[i/7];h+=`<h2>Semana ${i/7+1}: ${w.n.toLowerCase()}</h2><p class="m">${w.d}. Pare com umas ${w.rir} repetições de sobra.</p>`}if(i===28)h+='<h2>Reta final</h2><p class="m">Repita o teste e compare com o dia 1.</p>';
 const d=add(p.start,i),x=pd(d),s=session(p,prog(),i),y=day(d);h+=`<button class="day${i===n?' now':falhou(i)?' fa':''}" data-a="open" data-v="${i}"><span><b>${x.getDate()}</b><small>${DN[x.getDay()]}</small></span><span><h3>${s.name}</h3><small>${s.k==='rest'?`Caminhada de ${s.walk} min e mobilidade`:`${s.main.length} exercícios, ${s.min} min`}</small></span><span class="st${y.s||y.cam?' ok':''}">${y.s?'Feito':y.cam?'Caminhou':falhou(i)?CAV+'Não feito':i===n?'Hoje':''}</span></button>`}
 return h}
function dia(){const i=ui.dia,p=prof(),d=add(p.start,i),s=session(p,prog(),i,ui.leve===d),y=day(d),x=pd(d);
 const li=(e,t)=>`<div class="exr">${fig(e)}<div><h3>${EX[e].n}</h3><small>${t}</small><details><summary>Como fazer</summary><ul>${EX[e].c.map(c=>`<li>${c}</li>`).join('')}${ERRO[e]?`<li>Erro comum: ${ERRO[e]}</li>`:''}</ul></details></div></div>`;
 return`<div class="top"><button class="t" style="justify-self:start" data-a="tab" data-v="${ui.from||'plano'}">Voltar</button><h1>${s.name}</h1><p class="m">Dia ${i+1}, ${DL[x.getDay()]}, ${br(d)}. ${s.k==='rest'?'':`Total calculado: ${s.min} minutos.`}</p>${falhou(i)?`<p class="fal">${CAV}${s.k==='rest'?'Dia leve não feito. Faça a mobilidade agora, ou marque a caminhada se você caminhou nesse dia, e a marca vermelha some.':'Este treino não foi feito. Se você recuperar, a marca vermelha some.'}</p>`:''}</div>
 ${locked(p)?'<p class="why">O treino guiado abre depois da liberação médica.</p>':`<button class="b" data-a="go" data-v="${i}">${s.k==='rest'?falhou(i)?'Recuperar com mobilidade':'Abrir mobilidade':y.s?'Fazer de novo':falhou(i)?'Recuperar este treino':i>idx()?'Adiantar este treino':'Começar treino'}</button>${s.k==='rest'&&falhou(i)?`<button class="b o" style="margin-top:10px" data-a="camd" data-v="${i}">Eu caminhei nesse dia</button>`:''}`}
 ${s.k==='rest'?`<h2>Caminhada</h2><p>${s.walk} minutos em um ritmo em que você ainda consegue conversar.</p>`:`<h2>Aquecimento</h2>${s.warm.map(w=>li(w.e,w.s+' segundos')).join('')}<h2>Treino</h2>${s.main.map(m=>li(m.e,`${m.sets} ${m.sets>1?'séries':'série'} de ${qtxt(m)}, descanso de ${m.rest} s`)).join('')}`}<h2>${s.k==='rest'?'Mobilidade':'Alongamento'}</h2>${s.cool.map(w=>li(w.e,w.s+' segundos')).join('')}`}
// prato em estilo painel: metade verduras, um quarto proteína, um quarto carboidrato
const PLATE=(()=>{const c=120,pt=(r,g)=>[c+r*Math.cos(g*Math.PI/180),c+r*Math.sin(g*Math.PI/180)].map(v=>v.toFixed(1)).join(' '),
 fatia=(a,b)=>`M${pt(9,(a+b)/2)}L${pt(82,a+2)}A82 82 0 0 1 ${pt(82,b-2)}Z`,arco=(a,b)=>`M${pt(97,a+3)}A97 97 0 0 1 ${pt(97,b-3)}`;
 const G=[['v',90,270,'50%',72,124,'Verduras e legumes','Vitalidade','metade'],['p',270,360,'25%',152,92,'Proteína','Força','um quarto'],['c',0,90,'25%',152,158,'Arroz, feijão e raízes','Energia','um quarto']];
 return`<div class="jan prt">${cab('Montagem do prato')}<svg viewBox="0 0 240 240" role="img" aria-label="Prato: metade verduras e legumes, um quarto proteína, um quarto arroz, feijão e raízes"><circle cx="120" cy="120" r="112" class="tk"/>${G.map(g=>`<g class="f${g[0]}"><path d="${fatia(g[1],g[2])}" class="ft"/><path d="${arco(g[1],g[2])}" class="ar"/><text x="${g[4]}" y="${g[5]}">${g[3]}</text></g>`).join('')}</svg>
 <div class="lg">${G.map(g=>`<div class="f${g[0]}"><i></i><span><b>${g[6]}</b><small>${g[8]} do prato</small></span><em>${g[7]}</em></div>`).join('')}</div></div>`})();
const opcao=m=>{const L=meals(prof(),m);return L[((ui.off?.[m]||0)+Math.abs(idx()))%L.length]};
// troca de comida: a opção falha, vira pixels, acusa ERRO e a nova se monta no lugar
function glitch(card,x,b){
 const tx=card.querySelector('p'),pr=card.querySelector('.pt1'),st=card.querySelector('.stt'),nova=()=>{tx.textContent=x[0];if(pr)pr.textContent=`Cerca de ${x[1]} g de proteína`},fim=()=>{nova();card.classList.remove('gl');card.style.minHeight='';b.disabled=false;st.textContent='Item substituído';clearTimeout(card.z);card.z=setTimeout(()=>st.textContent='',1800)};
 st.textContent='';if(still.matches)return fim();
 b.disabled=true;card.style.minHeight=card.offsetHeight+'px';card.classList.add('gl');
 const w=card.clientWidth,h=card.clientHeight,c=document.createElement('canvas'),q=9,N=Math.ceil(w/q),M=Math.ceil(h/q),er=document.createElement('b');c.width=w;c.height=h;c.className='px';c.setAttribute('aria-hidden','true');er.className='er0';er.textContent='ERRO';er.setAttribute('aria-hidden','true');card.append(c,er);
 const g=c.getContext('2d'),R=Array.from({length:N*M},()=>Math.random()),K=R.map(()=>Math.floor(Math.random()*6)),cor=['#22e06b','#0c6a37','#06140c','#06140c','#c9ffdb','#0a2a17'],t0=performance.now();let ul=0,tr=0;
 const passo=t=>{if(!card.isConnected)return;const k=(t-t0)/1000;if(k>=1.05){c.remove();er.remove();return fim()}
  if(t-ul>38){ul=t;const cob=k<.3?k/.3*.95:k<.62?.95:Math.max(0,.95*(1-(k-.62)/.38));g.clearRect(0,0,w,h);
   for(let j=0;j<M;j++){const d=Math.random()<.12?(Math.random()-.5)*26:0;for(let i=0;i<N;i++)if(R[j*N+i]<cob){if(Math.random()<.08)K[j*N+i]=Math.floor(Math.random()*6);g.fillStyle=cor[K[j*N+i]];g.fillRect(i*q+d,j*q,q,q)}}
   er.style.opacity=k>.28&&k<.66&&!(k>.4&&k<.45)?1:0;er.style.transform=`translate(calc(-50% + ${Math.round((Math.random()-.5)*8)}px),-50%)`;
   if(k>.5){if(!tr){tr=1;if(pr)pr.textContent=`Cerca de ${x[1]} g de proteína`}const n=Math.floor(x[0].length*Math.min(1,(k-.5)/.48));tx.textContent=x[0].slice(0,n)+[...x[0].slice(n)].map(a=>a===' '?' ':'01#%/'[Math.floor(Math.random()*5)]).join('')}}
  requestAnimationFrame(passo)};requestAnimationFrame(passo);try{navigator.vibrate?.([20,40,20])}catch{}}
function comida(){const p=prof(),f=food(p,lastW()),num=f.special||f.teen;
 return`<div class="top"><h1>Comer para o seu objetivo</h1><p class="m">Comida de verdade, sem dieta radical.</p></div>
 ${f.special?`<p class="why">Pelo que você marcou na triagem, metas de energia e proteína precisam vir do seu médico ou nutricionista. Aqui ficam só as ideias gerais.</p>`:f.teen?`<p class="why">Com menos de 18 anos, não calculo corte de calorias. Converse com seus responsáveis e um nutricionista.</p>`:`<div class="card"><div class="kp" style="grid-template-columns:repeat(${p.cal==='sim'?2:1},minmax(0,1fr))">${p.cal==='sim'?`<div><b>${fx(f.alvo)}</b><small>kcal por dia, em média</small></div>`:''}<div><b>${f.prot} g</b><small>de proteína por dia, uns ${f.ref} g por refeição</small></div></div>${p.cal==='sim'?`<p class="m">Seu corpo gasta perto de ${fx(f.gasto)} kcal por dia. ${f.adj<0?`O alvo tira ${fx(-f.adj)} kcal, um corte moderado para poupar músculo.`:f.adj>0?`O alvo soma ${fx(f.adj)} kcal para dar material ao músculo.`:'O alvo é manter esse valor.'} É estimativa: se o peso não mudar em 2 a 3 semanas, ajustamos.</p>`:''}${f.ajust?'<p class="m">A proteína foi calculada com peso ajustado, para não ficar alta demais.</p>':''}</div>`}
 <div style="height:16px"></div>${PLATE}<p style="margin-top:12px">Inclua feijão ou lentilha quase todo dia. ${p.meta==='gordura'?'Comece pela salada e pela proteína, e repita os legumes se ainda tiver fome.':p.meta==='massa'?'Se estiver difícil ganhar peso, aumente primeiro o arroz e o feijão.':'Mantenha horários parecidos para segurar a energia do dia.'}</p>
 <h2>Ideias para hoje</h2>${Object.keys(MEAL).filter(m=>p.refs!=='2'||!/Café|Lanche/.test(m)).filter(m=>p.refs!=='3'||m!=='Lanche').map(m=>{const x=opcao(m);return`<div class="card ref" style="gap:4px"><div class="row"><h3 class="x">${m}</h3><button class="t" data-a="troca" data-v="${m}">Trocar</button></div><p>${x[0]}</p>${num?'':`<small class="pt1">Cerca de ${x[1]} g de proteína</small>`}<span class="stt" role="status"></span></div>`}).join('')}
 ${num?'':`<h2>De onde vem a proteína</h2><table><tbody>${PROT(p).map(x=>`<tr><td>${x[0]}</td><td>${x[1]} g</td></tr>`).join('')}</tbody></table><p class="m" style="margin-top:8px">Valores aproximados, mudam com o corte e a marca.</p>`}
 <h2>Regra que mais ajuda</h2><p>Prefira alimentos frescos ou pouco processados. Deixe refrigerante, salgadinho, biscoito recheado e embutido para exceções.</p>`}
function stats(){const p=prof(),n=Math.min(29,idx());let plan=0,done=0,min=0,seq=0;const wk=[0,1,2,3,4].map(()=>({m:0,p:0}));
 for(let i=0;i<30;i++){const d=add(p.start,i),y=day(d),k=kind(p,i),w=Math.floor(i/7);if(k!=='rest')wk[w].p+=session(p,prog(),i).min;if(y.s&&!y.s.mob){done++;min+=y.s.min;wk[w].m+=y.s.min}else if(y.s)min+=y.s.min;if(y.cam)min+=y.cam;
 if(k!=='rest'||y.s&&!y.s.mob){plan++;if(i<=n){if(y.s)seq++;else if(i<n)seq=0}}}return{plan,done,min,seq,wk}}
function evo(){const p=prof(),s=stats(),A=days().filter(x=>x[0]>=p.start||x[1].peso),W=A.filter(x=>x[1].peso),T=days().filter(x=>x[1].teste),mv=A.filter(x=>x[1].s?.h0&&x[1].s?.h1),av=k=>mv.reduce((a,x)=>a+x[1].s[k],0)/mv.length;
 const S=sis(),R=prem(S),st=['jog','som','corpo','hist'].includes(ui.st)?ui.st:'jog',top=`<div class="top"><h1>Status</h1></div><div class="abas" role="tablist">${[['jog','Jogador'],['som','Sombras',sombras(D,S).filter(x=>x.q>x.er).length],['corpo','Corpo',pend(R.forma)],['hist','Histórico']].map(([v,t,q])=>`<button role="tab" data-a="st" data-v="${v}" aria-selected="${v===st}">${t}${q?`<b>${q}</b>`:''}</button>`).join('')}</div>`;
 if(st==='jog'){const A1=AGUAN[S.an],A2=AGUAN[S.an+1];
 return top+`<div class="jan" style="margin-top:14px">${cab('Status')}<div class="sta"><div><b>${S.n}</b><span>Nível</span></div><dl><dt>Jogador</dt><dd>${esc(p.nome)}</dd><dt>Rank</dt><dd>${S.r}</dd><dt>Título</dt><dd>${titulo(D,R.feitos)}</dd></dl></div>
 <div class="cx vit">${(()=>{const y=day(today()),w=water(p);return`<div>${IA.xp}<span>XP</span>${bar(S.x/S.de*100)}<small>${S.x} de ${S.de}</small></div><div>${IA.agua}<span>Água hoje</span>${bar(Math.min(100,(y.agua||0)/w*100))}<small>${y.agua||0} de ${w}</small></div><div>${IA.rec}<span>Sono hoje</span>${bar(y.sono?Math.min(100,y.sono/8*100):0)}<small>${y.sono?y.sono===5?'menos de 6 h':y.sono===9?'9 h ou mais':y.sono+' h':'sem registro'}</small></div>`})()}</div>
 <div class="cx atq">${ATR.map(([k,t])=>`<div>${IA[k]}<span>${t}</span><b>${S.atr[k]}</b></div>`).join('')}<div>${IA.som}<span>Sombras</span><b>${sombras(D,S).filter(x=>x.er).length}</b></div></div>
 <details><summary>O que aumenta cada atributo</summary><ul class="cues">${ATR.map(([,t,d])=>`<li>${t}: ${d.toLowerCase()}</li>`).join('')}<li>Sombras: recordes seus que você superou e ergueu</li></ul></details></div>
 <div class="rks" role="img" aria-label="Ranks: você está no ${S.r}">${RANKS.map(r=>`<div class="${S.n>=r[1]?'on':''} ${r[0]===S.r?'eu':''}"><b>${r[0]}</b><small>Nv. ${r[1]}</small></div>`).join('')}</div>
 <h2>Nível de água</h2><div class="card"><div class="row"><h3 class="x">Nível ${S.an}: ${A1[1]}</h3><small>${S.agua} ${S.agua===1?'dia':'dias'} na meta</small></div>${A2?bar((S.agua-A1[0])/(A2[0]-A1[0])*100)+`<p class="m">${A2[0]-S.agua===1?'Falta 1 dia':`Faltam ${A2[0]-S.agua} dias`} com a meta batida para virar ${A2[1]}. Beber além da meta não dá mais pontos.</p>`:'<p class="m">Nível máximo.</p>'}</div>
 <h2>Habilidades</h2><div class="card" style="gap:16px">${Object.keys(LADN).map(k=>{const L=ladder(p,k),l=Math.min(prog()[k]?.l||0,L.length-1);return`<div><div class="row"><b class="x">${LADN[k]}</b><small>Nível ${l+1} de ${L.length}</small></div><small>${EX[L[l]].n}${L[l+1]?`. Próxima: ${EX[L[l+1]].n.toLowerCase()}`:'. No topo do que é seguro para você hoje'}</small><div class="steps" style="margin-top:6px">${L.map((_,i)=>`<i class="${i<=l?'on':''}"></i>`).join('')}</div></div>`}).join('')}<p class="m">A dificuldade sobe sozinha quando você marca “fácil” no topo das repetições.</p></div>
`}
 if(st==='som'){const L=sombras(D,S),X=L.filter(x=>x.er),un=x=>x.m==='t'?(x.v===1?'segundo':'segundos'):(x.v===1?'repetição':'repetições');
 return top+`<div class="jan" style="margin-top:14px">${cab('Exército de sombras')}<h2 style="margin:0">${X.length} ${X.length===1?'sombra erguida':'sombras erguidas'}</h2><p class="m">Sua melhor marca em cada movimento vira uma sombra. <strong>Supere a marca</strong>, derrote a sombra e ela passa a lutar por você.</p></div>
 ${L.length?`<div class="exe">${L.map(x=>`<div class="${x.q>x.er?'pr':x.er?'':'ri'}">${fig(x.e)}<h3>${EX[x.e].n}</h3><small>${x.er?`${grau(x.er)}, ${x.er} ${x.er>1?'vitórias':'vitória'}`:x.q?'Derrotada':'Rival'}</small>${x.q>x.er?`<button class="b" data-a="erg" data-v="${x.e}">Erga-se</button>`:`<p>Marca a bater: <b class="up">${x.v} ${un(x)}</b></p>`}</div>`).join('')}</div>`:`<div class="exe">${session(p,prog(),Math.max(0,Math.min(29,idx()))).main.slice(0,2).map(m=>`<div class="ri">${fig(m.e)}<h3>${EX[m.e].n}</h3><small>Aparece no próximo treino</small></div>`).join('')}</div><p class="m" style="margin-top:12px">Conclua um treino para o seu primeiro rival aparecer.</p>`}
 <p class="why" style="margin-top:16px">Vencer é passar com a mesma técnica. Uma repetição a mais já basta, e repetição torta não conta.</p>`}
 if(st==='corpo'){const F=forma(D,p,S),f=fase(F),pv=f?F.M[f-1]:0,nx=F.M[f];
 return top+`<div class="jan" style="margin-top:14px">${cab('Evolução do corpo')}<div class="row"><h2 class="x" style="margin:0">Forma ${f+1} de ${F.M.length+1}</h2><b>${fx(F.v)}${F.u==='%'?'%':' min'}</b></div><div class="steps">${F.M.map((m,i)=>`<i class="${i<f?'on':''}"></i>`).join('')}</div><p class="m">${F.t}. ${nx!=null?`Próxima forma em ${fx(nx)}${F.u==='%'?'%':' min'}.`:'Forma máxima deste ciclo.'}</p><p>${F.msg}</p>${R.forma.filter(m=>m[2]>=m[3]).map(linhaP).join('')}</div>
 <button class="b o" style="margin-top:16px" data-a="tab" data-v="fotos">Memórias: suas fotos de onde começou</button>
 <h2>Peso</h2><div class="row"><div class="un x"><input id="pw" inputmode="decimal" autocomplete="off" aria-label="Peso de hoje em quilos" placeholder="Peso de hoje"><span>kg</span></div><button class="b" style="width:auto" data-a="peso">Salvar</button></div><p class="err" id="er" role="alert"></p>${W.length>1?`<svg id="ch" style="display:block;width:100%;height:190px"></svg><p class="m" id="cht">De ${fx(W[0][1].peso)} para ${fx(W.at(-1)[1].peso)} kg. Toque no gráfico para ver cada dia.</p>`:`<p class="m">Ponto de partida: ${fx(lastW())} kg. Com a segunda medida o gráfico aparece. Uma ou duas vezes por semana, de manhã, já basta.</p>`}
`}
 return top+`<div class="jan" style="margin-top:14px">${cab('Registro do ciclo')}<div class="kp"><div><b>${s.done}/${s.plan}</b><small>treinos do ciclo</small></div><div><b>${s.min}</b><small>minutos ativos</small></div><div><b>${s.seq}</b><small>${s.seq===1?'treino seguido':'treinos seguidos'}</small></div></div></div> ${strip(idx())}
 <h2>Minutos de treino por semana</h2><div class="brs">${s.wk.map((w,i)=>`<div><span>${i>3?'Dias 29-30':'Semana '+(i+1)}</span>${bar(w.p?w.m/w.p*100:0)}<small>${w.m} de ${w.p}</small></div>`).join('')}</div>
 <h2>Testes</h2>${T.length?`<table><thead><tr><th>Dia</th><th>Flexões</th><th>Cadeira em 30 s</th><th>Prancha</th></tr></thead><tbody>${T.map(([d,y])=>`<tr><td>${br(d)}</td><td>${esc(y.teste.f)}<br><small>${EX[y.teste.v]?.n.replace('Flexão ','')||''}</small></td><td>${esc(y.teste.c)}</td><td>${esc(y.teste.p)} s</td></tr>`).join('')}</tbody></table>`:'<p class="m">Seus testes dos dias 1, 15 e 30 aparecem aqui lado a lado.</p>'}
 <h2>Humor</h2>${mv.length?`<p>Antes do treino, ${fx(av('h0'))}. Depois, ${fx(av('h1'))}, em uma escala de 1 a 5 (${mv.length} ${mv.length>1?'treinos':'treino'}).</p>`:''}${A.some(x=>x[1].humor)?`<div class="brs" style="margin-top:12px">${A.filter(x=>x[1].humor).slice(-10).map(([d,y])=>`<div><span>${br(d)}</span>${bar(y.humor*20)}<small>${HUM[y.humor-1][1]}</small></div>`).join('')}</div>`:'<p class="m">Registre o humor na tela Missões e acompanhe aqui.</p>'}
 <h2>Histórico</h2>${A.filter(x=>x[1].s).reverse().map(([d,y])=>`<details class="card"><summary>${br(d)}: ${esc(y.s.name)}, ${y.s.min} min</summary>${(y.s.ex||[]).map(e=>`<p>${EX[e.e]?.n||''}: ${e.r.map(Number).join(', ')}${e.m==='t'?' s':''}</p>`).join('')}${y.s.rpe!=null?`<small>Esforço ${y.s.rpe} de 10</small>`:''}${y.s.nota?`<p>${esc(y.s.nota)}</p>`:''}<button class="t" style="justify-self:start" data-a="dels" data-v="${d}">Apagar este registro</button></details>`).join('')||'<p class="m">Nenhum treino registrado ainda.</p>'}`}
function eu(){const p=prof(),f=(id)=>{const q=Q.find(x=>x.id===id),v=p[id];return Array.isArray(v)?(v.length?v.map(k=>q.o.find(o=>o[0]===k)?.[1]).join(', '):q.none):q.o?q.o.find(o=>o[0]===v)?.[1]:v};
 return`<div class="top"><h1>${esc(p.nome)}</h1><p class="m" id="sync">${syncT()}</p></div>${p.motivo?`<p class="why">“${esc(p.motivo)}”</p>`:''}
 <table><tbody>${[['Objetivo',f('meta')],['Dias',[1,2,3,4,5,6,0].filter(x=>p.dias.includes(x)).map(x=>DN[x]).join(', ')],['Tempo',f('min')],['Dores',f('dor')],['Em casa',f('casa')],['Alimentação',f('comida')]].map(r=>`<tr><td class="m">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
 <div class="ops" style="margin-top:16px"><button class="b o" data-a="redo">Mudar minhas respostas</button>${window.CASCA.botoes()}<button class="t" data-a="wipe">Apagar tudo</button></div><p class="m" id="cp" role="status"></p>
 <h2>Quando parar</h2><p>Dor no peito, falta de ar fora do normal, tontura ou dor aguda: pare na hora. Se for forte ou não passar, ligue 192 (SAMU).</p>
 <h2>A ciência por trás</h2><div class="src">${SRC.map(s=>`<div><h3>${s[0]}</h3><p>${s[1]}</p><a href="${s[3]}">${s[2]}</a></div>`).join('')}</div><p class="m" style="margin-top:20px">Os níveis iniciais, o aumento semanal de repetições e a duração de cada treino são regras práticas montadas para este app, não um protocolo testado em estudo.</p>`}
const TABS=[['hoje','Missões','<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'],['plano','Plano','<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'],['comida','Comer','<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21v-7h-2V8c0-3 1-5 2-5z"/>'],['evo','Status','<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>'],['eu','Eu','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>']];
// tela de início: aparece toda vez que o app abre e só entra com o toque
let ligado=false,saiu=0;
const INI={i:0,t:0,fim:false};
const linhas=()=>{const p=prof(),S=p&&sis();return[['Iniciando núcleo','OK'],['Montando interface em pixels','OK'],['Localizando Jogador',()=>p?p.nome:ready?'novo':null],['Lendo nível e rank',()=>p?`${S.n}, rank ${S.r}`:ready?'aguardando':null],['Convocando sombras',()=>p?String(sombras(D,S).filter(x=>x.er).length):ready?'0':null],['Carregando missões',()=>p||ready?'prontas':null]]};
function inicio(){nav.hidden=true;if(!$('#ini')){document.body.classList.add('ini0');app.innerHTML=`<div id="ini"><canvas id="lg0" role="img" aria-label="O Jogo"></canvas><div class="lin" aria-live="off"></div><div class="blo" role="progressbar" aria-label="Carregando O Jogo" aria-valuemin="0" aria-valuemax="100">${'<i></i>'.repeat(24)}</div><button class="b" data-a="iniciar" disabled>Carregando</button><small>Criado por Caião</small></div>`;logo();clearInterval(INI.z);INI.i=INI.t=0;INI.fim=false;INI.z=setInterval(passoI,40)}if(still.matches)while(!INI.fim&&passoI());}
function passoI(){const box=$('#ini');if(!box){clearInterval(INI.z);return false}const L=linhas(),l=L[INI.i];
 if(l){const v=typeof l[1]==='function'?l[1]():l[1];INI.t+=still.matches?99:1;if(INI.t>8&&v==null)return false;if(INI.t>8){INI.i++;INI.t=0}
  const e=box.querySelector('.lin');e.innerHTML=L.slice(0,INI.i).map(x=>`<p><span>&gt; ${x[0]}</span><b>${esc(typeof x[1]==='function'?x[1]()??'':x[1])}</b></p>`).join('')+(INI.i<L.length&&INI.t?`<p><span>&gt; ${l[0].slice(0,Math.ceil(l[0].length*INI.t/6))}</span><b class="cur"></b></p>`:'')}
 const k=(INI.i+Math.min(1,INI.t/9))/L.length,n=Math.floor(k*24+.01);box.querySelectorAll('.blo i').forEach((x,j)=>x.className=j<n?'on':'');box.querySelector('.blo').setAttribute('aria-valuenow',Math.round(k*100));
 if(INI.i>=L.length&&!INI.fim){INI.fim=true;clearInterval(INI.z);const b=box.querySelector('.b');b.disabled=false;b.textContent=P?'Voltar ao treino':'Iniciar';b.classList.add('vivo');return false}return true}
// o nome chega em pixels soltos e se monta
async function logo(){try{await Promise.race([document.fonts.load("700 40px 'Chakra Petch'"),new Promise(r=>setTimeout(r,700))])}catch{}
 const c=$('#lg0');if(!c)return;const q=4,N=84,M=22,o=document.createElement('canvas');o.width=N;o.height=M;const y=o.getContext('2d');y.fillStyle='#fff';y.textAlign='center';y.textBaseline='middle';y.font="700 21px 'Chakra Petch',sans-serif";y.fillText('O JOGO',N/2,M/2+1,N-2);
 const d=y.getImageData(0,0,N,M).data,R=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++)if(d[(j*N+i)*4+3]>110)R.push({x:i*q,y:j*q+40,a:Math.random()*N*q,b:Math.random()*170,t:Math.random()*.45,c:Math.random()});
 c.width=N*q;c.height=170;const g=c.getContext('2d'),t0=performance.now();let ul=0;
 const des=k=>{g.clearRect(0,0,c.width,c.height);for(const r of R){const u=Math.max(0,Math.min(1,(k-r.t)/.55)),e=1-(1-u)**3,x=Math.round((r.a+(r.x-r.a)*e)/q)*q,z=Math.round((r.b+(r.y-r.b)*e)/q)*q;g.fillStyle=r.c<.16?'#17a850':u<1?'#0f8f45':r.c>.9?'#5df59a':'#22e06b';g.fillRect(x,z,q-.6,q-.6)}};
 const fim=()=>{des(2);const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);g.clearRect(0,0,c.width,c.height);g.shadowColor='#22e06b';g.shadowBlur=14;g.drawImage(k,0,0);g.shadowBlur=0};if(still.matches)return fim();const f=t=>{if(!c.isConnected)return;const k=(t-t0)/1300;if(k>=1.05)return fim();if(t-ul>30){ul=t;des(k)}requestAnimationFrame(f)};requestAnimationFrame(f)}
// ao iniciar, a tela se desfaz em blocos e revela a interface
function desfaz(){if(still.matches)return;const c=document.createElement('canvas'),w=innerWidth,h=innerHeight,q=26,N=Math.ceil(w/q),M=Math.ceil(h/q),R=Array.from({length:N*M},(_,i)=>Math.random()*.5+Math.hypot(i%N-N/2,Math.floor(i/N)-M/2)/Math.hypot(N,M));c.width=w;c.height=h;c.className='dsf';c.setAttribute('aria-hidden','true');document.body.append(c);const g=c.getContext('2d'),t0=performance.now();
 const f=t=>{const k=(t-t0)/620;g.clearRect(0,0,w,h);for(let i=0;i<N*M;i++){const d=R[i]-k*1.05;if(d>0){g.fillStyle=d<.1?'#22e06b':d<.18?'#0c6a37':'#030805';g.fillRect(i%N*q,Math.floor(i/N)*q,q,q)}}if(k<1)requestAnimationFrame(f);else c.remove()};f(t0);requestAnimationFrame(f);setTimeout(()=>c.remove(),1500)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saiu=Date.now();else if(ligado&&saiu&&Date.now()-saiu>18e5&&!P&&!ui.dr&&sheet.hidden){ligado=false;render()}});
function render(){if(!ligado)return inicio();if(P)return play();if(ui.dr)return quiz();
 if(!prof()){if(!ready){app.innerHTML='<p class="load">Abrindo seu plano…</p>';nav.hidden=true;return}ui.dr={};ui.qi=-1;return quiz()}
 document.body.dataset.r=sis().r;
 app.innerHTML=({hoje,plano,comida,evo,eu,dia,fotos:fotosT}[ui.tab]||hoje)();nav.hidden=false;
 nav.innerHTML=TABS.map(t=>`<button data-a="tab" data-v="${t[0]}" ${t[0]===ui.tab||ui.tab==='dia'&&t[0]===ui.from||ui.tab==='fotos'&&t[0]==='evo'?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg>${t[1]}</button>`).join('');if($('#ch'))chart();if(ready&&sheet.hidden&&!D.sys?.desp)despertar()}
function chart(){const e=$('#ch'),W=days().filter(x=>x[1].peso),w=e.clientWidth,H=190,v=W.map(x=>x[1].peso),lo=Math.min(...v)-.5,hi=Math.max(...v)+.5,sp=Math.max(1,diff(W[0][0],W.at(-1)[0]));
 const X=d=>12+diff(W[0][0],d)/sp*(w-70),Y=k=>20+(hi-k)/(hi-lo)*(H-55),pt=W.map(x=>[X(x[0]),Y(x[1].peso)]);
 e.innerHTML=`<path d="M0 ${H-28}H${w}" stroke="#223325"/><path d="M${pt.map(q=>q.join(' ')).join('L')}" fill="none" stroke="#22e06b" stroke-width="2.5" stroke-linejoin="round"/>${pt.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#22e06b" stroke="#050805" stroke-width="2"/>`).join('')}<g fill="#9bb0a0" font-size="13"><text x="0" y="${H-8}">${br(W[0][0])}</text><text x="${w}" y="${H-8}" text-anchor="end">${br(W.at(-1)[0])}</text><text x="${pt.at(-1)[0]+10}" y="${pt.at(-1)[1]+5}" fill="#ecf6ee" font-weight="700">${fx(v.at(-1))}</text></g>`;
 e.onpointermove=e.onpointerdown=ev=>{const x=ev.clientX-e.getBoundingClientRect().left;let b=0;pt.forEach((q,i)=>{if(Math.abs(q[0]-x)<Math.abs(pt[b][0]-x))b=i});$('#cht').textContent=`${br(W[b][0])}: ${fx(v[b])} kg`}}
addEventListener('resize',()=>{if($('#ch'))chart()});

// ---------- treino guiado
let au=null,lock=null;
const beep=(f=880,t=.12)=>{try{const o=au.createOscillator(),g=au.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g).connect(au.destination);o.start();o.stop(au.currentTime+t)}catch{}try{navigator.vibrate?.(t*600)}catch{}};
const awake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(P)awake();else if(ui.dr==null&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))render()}});
function go(i){const p=prof(),d=add(p.start,i),s=session(p,prog(),i,ui.leve===d),I=[];s.warm.forEach(w=>I.push({k:'w',e:w.e,s:w.s}));
 s.main.forEach((x,j)=>{for(let n=1;n<=x.sets;n++){I.push({k:'s',x:j,n});if(!(j===s.main.length-1&&n===x.sets))I.push({k:'r',x:j,n,s:x.rest,last:n===x.sets});else I.push({k:'r',x:j,n,s:20,last:true})}});s.cool.forEach(w=>I.push({k:'c',e:w.e,s:w.s}));
 P={d,name:s.k==='rest'?'Mobilidade':s.name,mob:s.k==='rest',main:s.main,I,i:0,t0:Date.now(),acc:0,on:false,log:s.main.map(()=>[]),feel:{},at:Date.now(),act:0,h0:day(d).humor||null,leve:ui.leve===d};
 try{au||=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}awake();keep();render()}
const el=()=>(P.acc+(P.on?Date.now()-P.t0:0))/1000;
const goal=c=>c.k==='s'?(P.main[c.x].m==='t'?P.main[c.x].q:0):c.s;
const lead=c=>c.k==='w'||c.k==='c'?5:0;
function to(i){P.act+=Math.min(el(),600);P.i=Math.max(0,i);P.t0=Date.now();P.acc=0;P.on=true;P.r=null;if(P.i>=P.I.length)P.end=true;keep();play()}
function finSet(v){const c=P.I[P.i];P.log[c.x][c.n-1]=v;to(P.i+1)}
const mmss=s=>{s=Math.max(0,Math.ceil(s));return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:String(s)};
const relogio=(c='')=>`<button class="pp ${c}" id="pp" data-a="pausa"><svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle id="pb" cx="50" cy="50" r="46"/></svg><span id="tm"></span><span id="ic"></span></button><small id="dc" class="dc"></small>`;
function play(){nav.hidden=true;
 if(P.end){app.innerHTML=`<div class="play"><div class="mid" style="text-align:left;gap:16px"><h1>${P.mob?'Mobilidade feita':'Missão cumprida'}</h1><p class="m">${Math.max(1,Math.round(P.act/60))} ${P.act<90?"minuto":"minutos"} em movimento, ${esc(prof().nome)}.</p>${P.mob?'':`<h3>Quanto você se esforçou, de 0 a 10?</h3>${ops('rpe',Array.from({length:11},(_,i)=>[i,i]),P.rpe,'sc n')}<small>0 é repouso, 10 é o máximo que você aguenta.</small>`}<h3>Como está seu humor agora?</h3>${ops('h1',HUM,P.h1)}<label for="nt">Anotação, se quiser</label><textarea id="nt" maxlength="300" style="min-height:70px">${esc(P.nota)}</textarea><button class="b" data-a="fin">Receber recompensa</button></div></div>`;return}
 const c=P.I[P.i],x=c.x!=null?P.main[c.x]:null,work=c.k!=='r',e=x?x.e:c.e,nx=P.I[P.i+1],G=goal(c);if(work&&x)P.r??=x.q;
 const sb=x&&sis().best[x.e],ne=nx&&(nx.x!=null?P.main[nx.x].e:nx.e);
 app.innerHTML=`<div class="play"><div><div class="row"><button class="t" data-a="sair">Sair</button><div class="x">${bar(P.i/P.I.length*100)}</div><small>${P.i+1} de ${P.I.length}</small></div></div>
 <div class="mid">${work?`<div class="hab"><span>Habilidade</span>${x&&LADN[x.sl]?`<b>${LADN[x.sl]}, nível ${ladder(prof(),x.sl).indexOf(e)+1}</b>`:`<b>${c.k==='c'?'Recuperação':'Aquecimento'}</b>`}</div>`:''}${fig(work?e:c.last&&ne?ne:e,work)}${work?`<h1 style="font-size:30px">${EX[e].n}</h1><small>${x?`Série ${c.n} de ${x.sets}${x.lado?', cada lado':''}`:c.k==='w'?'Aquecimento':'Alongamento'}</small>${x&&x.m==='r'?`<div class="stp"><button data-a="rep" data-v="-1" aria-label="Uma repetição a menos">−</button><div class="num" id="rp">${P.r}</div><button data-a="rep" data-v="1" aria-label="Uma repetição a mais">+</button></div><small>repetições, ${x.v} segundos cada</small>${relogio('mini')}`:relogio()}${sb?`<p class="smb">Rival: sua sombra, ${sb.v} ${x.m==='t'?'segundos':'repetições'}</p>`:''}<ul class="cmd">${EX[e].c.map(t=>`<li>${t}</li>`).join('')}${ERRO[e]?`<li class="er">Erro comum: ${ERRO[e]}</li>`:''}</ul>`
 :`<h1 style="font-size:30px">Descanse</h1>${relogio()}${c.last?`<h3>Como foi ${EX[e].n.toLowerCase()}?</h3>${ops('feel',[['facil','Fácil'],['ok','Na medida'],['duro','Pesado']],P.feel[c.x],'sc n')}`:`<small>Respire pelo nariz e solte os ombros.</small>`}${nx?`<p>A seguir: ${nx.k==='s'&&!c.last?`série ${nx.n} de ${EX[ne].n.toLowerCase()}`:EX[ne].n}</p>`:''}`}</div>
 <div>${work&&x&&x.m==='r'?'<button class="b" data-a="set">Série feita</button>':`<button class="b" data-a="skip">${c.k==='r'?'Pular descanso':x?'Terminei antes':'Próximo'}</button>`}<div class="row">${P.i?'<button class="t x" data-a="back">Anterior</button>':''}${work&&x?'<button class="t x" data-a="dor">Senti dor</button>':''}</div></div></div>`;tick(1)}
let lastS=null;
function tick(f){if(!P||P.end)return;const c=P.I[P.i],G=goal(c),t=el()-lead(c),tm=$('#tm');if(!tm)return;
 const pp=$('#pp'),left=G-t,off=!P.on;if(pp.dataset.off!==String(off)){pp.dataset.off=off;pp.setAttribute('aria-label',off?'Iniciar cronômetro':'Pausar cronômetro');$('#ic').innerHTML=off?IC.play:IC.pause}
 const dica=off?(el()>0?'Pausado':'Toque no play'):t<0?'Prepare-se':'';if($('#dc').textContent!==dica)$('#dc').textContent=dica;
 if(!G){tm.textContent=mmss(Math.floor(t));return}
 tm.textContent=t<0?(off?mmss(G):String(Math.ceil(-t))):mmss(left);$('#pb').style.strokeDashoffset=(289*Math.max(0,Math.min(1,t/G))).toFixed(1);
 const s=Math.ceil(left);if(P.on&&!f&&s!==lastS&&s<=3&&s>0)beep(660,.09);lastS=s;
 if(left<=0&&P.on){beep(990,.3);if(c.k==='s')finSet(P.main[c.x].q);else to(P.i+1)}}
setInterval(()=>tick(),200);
function feelApply(){const g=JSON.parse(JSON.stringify(prog())),p=prof(),w=session(p,prog(),Math.max(0,diff(p.start,P.d))).w,a=WK[w].a;
 P.main.forEach((x,j)=>{const f=P.feel[j],s=x.sl;if(!f||f==='ok'||x.b||!g[s]||!P.log[j].length&&f!=='dor')return;const L=ladder(p,s),st=x.m==='t'?5:1,[lo,hi]=EX[x.e].r,o=g[s];o.l=Math.min(o.l,L.length-1);
  if(f==='facil'){if(x.q>=hi-2*st&&o.l<L.length-1){o.l++;o.a=-a}else o.a=Math.min(12,(o.a||0)+2)}
  if(f==='duro'){if(x.q<=lo&&o.l>0){o.l--;o.a=0}else o.a=Math.max(-8,(o.a||0)-2)}
  if(f==='dor'){if(o.l>0){o.l--;o.a=0}else o.a=Math.max(-8,(o.a||0)-3)}});delete g.u;save('prog',g)}
const ask=(t,m,a,b,v='',crit=1)=>janela(crit?'Aviso crítico':'Notificação',`<h2 style="margin:0">${t}</h2><p>${m}</p>`,`<div class="par"><button class="b" data-a="${a}" data-v="${v}">${b}</button><button class="b o" data-a="close">Cancelar</button></div>`,crit);
const shut=()=>{sheet.hidden=true;sheet.className='';sheet.innerHTML=''};
// ---------- teste
let tt=null;
function testSheet(){const p=prof(),prev=days().filter(x=>x[1].teste)[0]?.[1].teste.v,L=ladder(p,'push').filter(e=>['parede','inclinada','joelhos','flexao'].includes(e)),v=prev||(L.includes(p.flex==='0'?'joelhos':'flexao')?(p.flex==='0'?'joelhos':'flexao'):L.at(-1));ui.tv=v;
 sheet.hidden=false;sheet.innerHTML=`<div role="dialog" aria-modal="true"><h2 style="margin:0">Teste de força</h2><p class="m">Descanse 1 minuto entre cada um. Pare quando a técnica piorar ou se doer.</p><label for="tf"><b>${EX[v].n}</b>: quantas seguidas?</label><input id="tf" inputmode="numeric" autocomplete="off"><label for="tc"><b>Sentar e levantar</b>: quantas em 30 segundos?</label><div class="row"><input class="x" id="tc" inputmode="numeric" autocomplete="off"><button class="b o" style="width:auto" data-a="cr" data-v="30">Contar 30 s</button></div><label for="tp"><b>Prancha</b>: quantos segundos?</label><div class="row"><input class="x" id="tp" inputmode="numeric" autocomplete="off"><button class="b o" style="width:auto" data-a="cr" data-v="0">Cronômetro</button></div><p class="err" id="er" role="alert"></p><button class="b" data-a="tsv">Salvar teste</button><button class="t" data-a="close">Agora não</button></div>`}
const V={
qn:qnext,qb(){ui.qi--;if(ui.qi<-1)ui.qi=-1;keep();render()},q1(v){ui.dr[steps()[ui.qi].id]=v;render();clearTimeout(V.z);V.z=setTimeout(qnext,220)},
qm(v){const q=steps()[ui.qi].id,a=ui.dr[q]||[];ui.dr[q]=a.includes(v)?a.filter(x=>x!==v):[...a,v];keep();render()},q0(){ui.dr[steps()[ui.qi].id]=[];render()},
qd(v){v=+v;const a=ui.dr.dias||[];ui.dr.dias=a.includes(v)?a.filter(x=>x!==v):[...a,v];keep();render()},qx(){ui={tab:'eu'};keep();render()},
redo(){const{u,start,...r}=prof(),n=idx();ui.dr={...r,peso:lastW()};if(n<=29)ui.dr.inicio='m';else delete ui.dr.inicio;ui.qi=0;keep();render();scrollTo(0,0)},
tab(v){ui.tab=v;keep();render();scrollTo(0,0)},open(v){ui.from=ui.tab;ui.tab='dia';ui.dia=+v;render();scrollTo(0,0)},
go(v){if(!locked(prof()))go(+v)},camd(v){setDay(add(prof().start,+v),{cam:session(prof(),prog(),+v).walk});render()},cam(){const y=day(today());setDay(today(),{cam:y.cam?0:session(prof(),prog(),idx()).walk});render()},
lib(){ask('Confirmar liberação','Confirme só se um médico avaliou você e disse que pode treinar.','libok','Sim, fui liberado')},libok(){save('perfil',{...prof(),liberado:'sim'});shut();render()},
leve(){ui.leve=ui.leve===today()?null:today();keep();render()},humor(v){setDay(today(),{humor:+v});render()},energia(v){setDay(today(),{energia:+v});render()},sono(v){setDay(today(),{sono:+v});render()},
agua(v){const a=day(today()).agua||0,b=Math.max(0,a+ +v);setDay(today(),{agua:b});render();animaAgua(a,b)},hab(v){const h=[0,1].map(i=>day(today()).hab?.[i]?1:0);h[v]^=1;setDay(today(),{hab:h});render()},
troca(v,b){ui.off={...ui.off,[v]:(ui.off?.[v]||0)+1};keep();const c=b.closest('.card');glitch(c,opcao(v),b)},
peso(){const v=num($('#pw').value);if(!(v>=30&&v<=300)){$('#er').textContent='Digite um peso entre 30 e 300 kg.';return}setDay(today(),{peso:Math.round(v*10)/10});render()},
dels(v){ask('Apagar este treino?','O registro some do histórico e das métricas.','delok','Apagar',v)},delok(v){const y={...day(v)};delete y.s;save('d-'+v,y);shut();render()},
wipe(){ask('Apagar tudo?','Respostas, plano, histórico e fotos serão apagados. <strong>Não dá para desfazer.</strong>','wipeok','Apagar tudo')},
async wipeok(){const k=Object.keys(D);shut();if(db){try{for(const x of k){if(as&&x.startsWith('foto-'))await as.delete(D[x].id)}for(const x of k)await db.doc(base+'/'+x).delete()}catch{note='Não consegui apagar agora. Feche o app e tente de novo.';render();return}}D={};dirty={};ui={tab:'hoje'};keep();render()},
async copy(){let m='Dados copiados. Cole onde quiser guardar.';try{await navigator.clipboard.writeText(JSON.stringify(D,null,1))}catch{m='O aparelho não deixou copiar.'}$('#cp').textContent=m},
sair(){P.acc+=P.on?Date.now()-P.t0:0;P.on=false;ask('Sair do treino?',P.log.some(l=>l.length)?'Você pode salvar o que já fez ou descartar.':'Nada foi registrado ainda.',P.log.some(l=>l.length)?'sairs':'sairx',P.log.some(l=>l.length)?'Salvar o que fiz':'Sair','',0);if(P.log.some(l=>l.length))sheet.firstChild.insertAdjacentHTML('beforeend','<button class="t" data-a="sairx">Descartar treino</button>')},
sairx(){P=null;shut();try{lock?.release()}catch{}keep();render()},sairs(){shut();P.act+=Math.min(el(),600);P.end=true;keep();render()},
pausa(){if(P.on){P.acc+=Date.now()-P.t0;P.on=false}else{P.t0=Date.now();P.on=true}keep();try{au||=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}awake();tick(1)},
rep(v){P.r=Math.max(0,P.r+ +v);$('#rp').textContent=P.r},set(){finSet(P.r)},skip(){const c=P.I[P.i];if(c.k==='s')finSet(Math.max(0,Math.round(Math.min(el(),P.main[c.x].q))));else to(P.i+1)},back(){to(P.i-1)},
feel(v){P.feel[P.I[P.i].x]=v;keep();play()},dor(){P.acc+=P.on?Date.now()-P.t0:0;P.on=false;ask('Pare este exercício','Eu pulo o restante dele e deixo uma versão mais leve para a próxima vez. Se a dor for no peito, forte ou não passar, <strong>encerre o treino e procure atendimento</strong>.','dorok','Pular este exercício')},
dorok(){shut();const x=P.I[P.i].x;P.feel[x]='dor';let i=P.i;while(i<P.I.length&&P.I[i].x===x)i++;to(i)},
rpe(v){P.nota=$('#nt').value;P.rpe=+v;keep();play()},h1(v){P.nota=$('#nt').value;P.h1=+v;keep();play()},
fin(){const a0=sis(),mob=P.mob,y=day(P.d),s={name:P.name,min:Math.max(1,Math.round(P.act/60)),at:P.at,mob:P.mob,rpe:P.rpe??null,h0:P.h0,h1:P.h1??null,nota:$('#nt').value.trim(),leve:P.leve,ex:P.main.map((x,j)=>({e:x.e,m:x.m,r:P.log[j].filter(v=>v!=null),f:P.feel[j]||null})).filter(x=>x.r.length)};
 setDay(P.d,{...y,s});if(!P.mob)feelApply();P=null;ui.tab='hoje';try{lock?.release()}catch{}keep();render();scrollTo(0,0);
 const b0=sis(),rc=s.ex.filter(e=>recorde(a0.best,e));janela(mob?'Recuperação completa':'Missão cumprida',`${b0.n>a0.n?subiu(a0,b0):''}<p class="gx">+${Math.max(0,b0.tot-a0.tot)} XP</p><div class="ganho">${difA(a0,b0)}</div>${rc.length?`<div class="der"><h3>${rc.length>1?`${rc.length} sombras derrotadas`:'Sombra derrotada'}</h3>${rc.map(e=>`<p>${EX[e.e].n}: ${a0.best[e.e].v} → <b class="up">${Math.max(...e.r)}${e.m==='t'?' s':''}</b></p>`).join('')}</div>`:''}${jogador(b0,titulo(D,prem(b0).feitos))}`,rc.length?`<button class="b" data-a="erg" data-v="${rc[0].e}">Erga-se</button><button class="t" data-a="close">Depois</button>`:'<button class="b" data-a="close">Continuar</button>');if(b0.n>a0.n||rc.length)som()},
teste:testSheet,cr(v,b){clearInterval(tt);if(b.dataset.r){delete b.dataset.r;if(v==='0')$('#tp').value=Math.round((Date.now()-b.t)/1000);b.textContent=v==='0'?'Cronômetro':'Contar 30 s';return}
 try{au||=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}b.dataset.r=1;b.t=Date.now();tt=setInterval(()=>{const s=(Date.now()-b.t)/1000;if(!b.isConnected)return clearInterval(tt);if(v==='0')b.textContent='Parar em '+Math.floor(s)+' s';else{b.textContent=Math.max(0,Math.ceil(30-s))+' s';if(s>=30){clearInterval(tt);delete b.dataset.r;b.textContent='Tempo!';beep(990,.4)}}},200)},
tsv(){const a=['tf','tc','tp'].map(i=>num($('#'+i).value));if(a.some(x=>!(x>=0&&x<=600))){$('#er').textContent='Preencha as três medidas. Pode ser zero.';return}setDay(today(),{teste:{f:Math.round(a[0]),c:Math.round(a[1]),p:Math.round(a[2]),v:ui.tv}});shut();ui.tab='evo';ui.st='hist';render();scrollTo(0,0)},
ang(v){ui.ang=v;keep();render()},semlemb(){ui.semLemb=today();keep();render()},lemb(){const p=prof();save('perfil',{...p,lemb:p.lemb===false});render()},
foto(v){F={k:v,...D[v]};fotoSheet(F)},fa(v){F.a=v;for(const b of sheet.querySelectorAll('[data-a=fa]'))b.setAttribute('aria-pressed',b.dataset.v===v)},
async fsv(v,b){const d=$('#fd').value,er=m=>{const e=$('#er');if(e)e.textContent=m};if(d>today())return er('A data não pode ser no futuro.');if(!F.k&&!d)return er('Escolha a data da foto.');
 if(F.k){const{k,src,blob,u,...o}=F;save(k,{...o,d:d||null});F=null;shut();render();return}
 b.disabled=true;b.textContent='Salvando…';try{const f=F,r=await as.upload(f.blob);save('foto-'+Date.now(),{id:r.id,a:f.a,d});URL.revokeObjectURL(f.src);F=null;shut();render()}
 catch(e){b.disabled=false;b.textContent='Salvar';er(e?.code==='quota_or_state'?'O espaço de fotos acabou. Apague alguma antiga.':'Não consegui salvar. Confira o espaço livre do celular e tente de novo.')}},
fdel(){const k=F.k;ask('Apagar esta foto?','Ela sai do app de vez. <strong>Não dá para desfazer.</strong>','fdelok','Apagar foto',k)},
async fdelok(k,b){b.disabled=true;try{if(!as||!db)throw 0;const id=D[k].id;await db.doc(base+'/'+k).delete();delete D[k];delete dirty[k];keep();await as.delete(id).catch(()=>{});F=null;shut();render()}catch{b.disabled=false;b.textContent='Não deu certo. Tentar de novo'}},
meta0(v){ui.dr.meta=v;ui.m0=1;ui.qi=0;keep();render();scrollTo(0,0)},ir(v){$('#'+v)?.scrollIntoView({behavior:still.matches?'auto':'smooth'})},
iniciar(){if(!INI.fim)return;ligado=true;document.body.classList.remove('ini0');som();try{navigator.vibrate?.([30,50,30])}catch{}app.classList.add('liga');render();desfaz();setTimeout(()=>app.classList.remove('liga'),1500);scrollTo(0,0)},
erg(v){const S=sis(),b=S.best[v];if(!b||b.q<=erguidas(D,v))return;const nova=!erguidas(D,v);save('sys',{...D.sys,sm:{...D.sys?.sm,[v]:b.q}});render();som();janela('Erga-se',`<div class="erg">${fig(v)}</div><h2 style="margin:0;text-align:center">${EX[v].n}</h2><p style="text-align:center">${nova?'Uma nova sombra entrou para o seu exército.':'Sua sombra ficou mais forte.'}<br><b class="up">${grau(b.q)}, ${b.q} ${b.q>1?'vitórias':'vitória'}</b></p>`)},
ab(v){ui.ab=v;keep();render()},st(v){ui.st=v;keep();render()},desp(){shut();app.classList.add('liga');setTimeout(()=>app.classList.remove('liga'),1400);save('sys',{g:{},...D.sys,desp:1});render()},
resg(v){const R=prem(sis()),m=[...R.semana,...R.feitos,...R.forma].find(x=>x[0]===v);if(!m||m[2]<m[3]||D.sys?.g?.[v])return;save('sys',{...D.sys,g:{...D.sys?.g,[v]:m[4]}});render()},
peso0(){ui.st='corpo';V.tab('evo');$('#pw')?.focus()},jafoi(){save('perfil',{...prof(),start:today()});render()},
close(){shut();F=null;if(P&&!P.end)play()}
};
// manter a data de início ao editar respostas no meio do ciclo
{const q=Q.find(x=>x.id==='inicio'),o=q.o;Object.defineProperty(q,'o',{get:()=>prof()&&idx()<=29?[['m','Manter a data atual'],...o]:o})}
// transições: a tela nova sobe com um deslize curto e um glitch rápido de pixels verdes.
// Só transform e opacity, sem cópia de tela nem filtro animado, para rodar liso em celular simples
const vista=()=>!ligado?'ini':P?'p'+P.i+(P.end?'f':''):ui.dr?'q'+ui.qi:[ui.tab,ui.tab==='dia'?ui.dia:'',ui.tab==='evo'?ui.st||'jog':''].join('|');
const anima=(e,c,ms)=>{if(!e||still.matches)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms)};
const pulso=(e,b)=>{if(still.matches)return;
 if(b?.matches('.b')){const r=b.getBoundingClientRect(),f=document.createElement('div');f.className='est';f.setAttribute('aria-hidden','true');f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(f);f.animate([{opacity:.7},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'});setTimeout(()=>f.remove(),220);return}
 if(!e.clientX&&!e.clientY)return;const d=document.createElement('div');d.className='pul';d.setAttribute('aria-hidden','true');d.style.cssText=`left:${e.clientX}px;top:${e.clientY}px`;d.innerHTML='<i></i>'+Array.from({length:6},(_,i)=>`<b style="--x:${Math.round(Math.cos(i*1.05+.4)*44)}px;--y:${Math.round(Math.sin(i*1.05+.4)*44)}px">${i%2}</b>`).join('');document.body.append(d);setTimeout(()=>d.remove(),480)};
const desliza=(e,y=16,ms=200)=>{if(e&&!still.matches&&e.animate)e.animate([{opacity:0,translate:`0 ${y}px`},{opacity:1,translate:'0 0'}],{duration:ms,easing:'cubic-bezier(.2,.8,.3,1)'})};
// três faixas de pixels, criadas uma vez só e reaproveitadas
let gx=null;const pixels=()=>{if(still.matches)return;if(!gx){gx=document.createElement('div');gx.id='gx';gx.setAttribute('aria-hidden','true');gx.innerHTML='<i></i><i></i><i></i>';document.body.append(gx)}
 [...gx.children].forEach((e,i)=>{e.style.top=`${Math.round(12+i*26+Math.random()*16)}%`;const d=i%2?-1:1;e.animate([{opacity:.75,transform:`translateX(${-26*d}px)`},{opacity:.6,transform:`translateX(${14*d}px)`},{opacity:.3,transform:`translateX(${-6*d}px)`},{opacity:0,transform:'none'}],{duration:170,delay:i*25,easing:'steps(4)'})})};
const transita=(v0,ab0,b,r0)=>{const v=vista();
 if(v!==v0&&!app.classList.contains('liga')){if(P&&/^p\d/.test(v0))desliza($('.play .mid'),10,160);
  else if(v0.startsWith('evo|')&&v.startsWith('evo|'))document.querySelectorAll('.abas~*').forEach((e,i)=>{if(i<4)desliza(e,10,170)});
  else{desliza(P?$('.play>.mid'):app);pixels()}}
 else if((ui.ab||'dia')!==ab0)desliza($('.abas+.ops'),10,170);
 else if(b.a&&b.a!=='agua')anima([...document.querySelectorAll(`[data-a="${b.a}"]`)].find(x=>x.dataset.v===b.v),'pisca',260);
 if(!r0&&!sheet.hidden&&!sheet.classList.contains('sj'))desliza(sheet.firstElementChild,30)};
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){pulso(e,b);const v0=vista(),ab0=ui.ab||'dia',bd={a:b.dataset.a,v:b.dataset.v},r0=!sheet.hidden;queueMicrotask(()=>transita(v0,ab0,bd,r0));const a=prof()&&!P&&!ui.dr?sis():null,f=b.dataset.a;V[f]?.(b.dataset.v,b);if(a&&prof()&&!ui.dr&&!['fin','desp'].includes(f))reage(a,sis())}else if(e.target===sheet&&!sheet.querySelector('.dig'))V.close()});
addEventListener('change',e=>{if(e.target.id==='ff'&&e.target.files[0])pega(e.target.files[0])});
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='qv'&&e.target.tagName==='INPUT')qnext();if(e.key==='Escape'&&!sheet.hidden&&!sheet.querySelector('.dig'))V.close()});
addEventListener('input',e=>{if(ui.dr&&e.target.id==='qv'){const q=steps()[ui.qi];if(q.k!=='num')ui.dr[q.id]=e.target.value;keep()}if(e.target.id==='nt'&&P){P.nota=e.target.value;keep()}});
if(P)P.I.forEach(c=>{if(c.e&&!EX[c.e])c.e='abraco'});
if(P&&P.on&&!P.end){P.acc+=Math.min(Date.now()-P.t0,0);P.on=false;P.acc=0}
if(prof())ui.dr=ui.dr&&ui.qi>0?ui.dr:undefined;
render();connect();setTimeout(()=>{if(!ready){ready=true;if(!prof()&&!ui.dr)render();ready=!!db;sync()}},10000);
}
