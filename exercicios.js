// Figuras: cada pose guarda quadril (p), ângulo do tronco (t), mão (w, ou r relativo ao ombro) e tornozelo (a).
// Cotovelo e joelho são calculados, assim os membros nunca mudam de tamanho.
const rad=d=>d*Math.PI/180;
const line=(ax,ay,g,o)=>({p:[ax+57*Math.cos(rad(g)),ay-57*Math.sin(rad(g))],t:g,a:[ax,ay],...o});
const knee=(kx,ky,g,o)=>({p:[kx+29*Math.cos(rad(g)),ky-29*Math.sin(rad(g))],t:g,K:[kx,ky],a:[kx-28,ky+2],f:[-8,1],...o});
const T1={f:[3,7]}, four={p:[76,100],t:6,a:[47,132],w:[118,134],a2:[47,132],w2:[118,134],f:[-9,2]};
const FIG={
parede:{s:[line(92,133,78,{w:[153,46]}),line(92,133,66,{w:[153,46]})],wall:155},
inclinada:{s:[line(48,128,42,{w:[140,98],...T1}),line(48,128,27,{w:[140,98],...T1})],box:[124,100,40]},
joelhos:{s:[knee(62,130,30,{w:[126,134]}),knee(62,130,10,{w:[126,134]})]},
flexao:{s:[line(38,127,20,{w:[134,134],...T1}),line(38,127,6,{w:[134,134],...T1})]},
declinada:{s:[line(36,100,2,{w:[134,134],...T1}),line(36,100,-12,{w:[134,134],...T1})],box:[12,108,36]},
pike:{s:[{p:[88,84],t:-20,w:[136,134],a:[58,132],n:-55},{p:[88,86],t:-38,w:[136,134],a:[58,132],n:-60}]},
sentar:{s:[{p:[76,100],t:78,r:[26,12],a:[108,134]},{p:[104,77],t:90,r:[26,14],a:[108,134]}],box:[48,107,38]},
agachar:{s:[{p:[98,77],t:89,r:[36,10],a:[100,134]},{p:[72,108],t:56,r:[40,2],a:[100,134]}]},
meio:{s:[{p:[98,77],t:89,r:[36,10],a:[100,134]},{p:[82,91],t:72,r:[39,6],a:[100,134]}]},
salto:{s:[{p:[72,106],t:54,r:[-20,30],a:[100,134]},{p:[100,64],t:89,r:[6,-38],a:[98,120],f:[5,8]}]},
afundo:{s:[{p:[104,77],t:90,r:[12,30],a:[108,134],a2:[104,134]},{p:[88,106],t:86,r:[14,28],a:[108,134],a2:[46,127],f2:[3,7]}]},
bulgaro:{s:[{p:[98,82],t:84,r:[12,30],a:[112,134],a2:[44,99],f2:[-8,3]},{p:[92,107],t:78,r:[14,28],a:[112,134],a2:[44,99],f2:[-8,3]}],box:[18,106,38]},
ponte:{s:[{p:[102,128],t:180,n:180,w:[101,134],a:[126,134]},{p:[98,110],t:205,n:180,w:[101,134],a:[126,134]}]},
ponte1:{s:[{p:[102,128],t:180,n:180,w:[101,134],a:[126,134],a2:[146,92]},{p:[98,110],t:205,n:180,w:[101,134],a:[126,134],a2:[146,78]}]},
w:{cima:[0,1],s:[{p:[80,130],t:0,w:[162,128],a:[23,131],f:[-9,2],e:1},{p:[80,130],t:9,w:[124,105],a:[23,131],f:[-9,2],e:1}]},
superman:{cima:[0,0,1],s:[{p:[80,130],t:0,w:[162,130],a:[23,131],f:[-9,2],e:1},{p:[80,130],t:15,w:[158,102],a:[26,114],f:[-9,-2],e:1},{p:[80,130],t:15,w:[122,100],a:[26,114],f:[-9,-2],e:1}]},
remada:{s:[{p:[78,86],t:26,w:[118,108],a:[92,134]},{p:[78,86],t:26,w:[98,90],a:[92,134]}],bag:1},
inseto:{s:[{p:[102,128],t:180,w:[60,87],w2:[60,87],a:[131,99],a2:[131,99],f:[4,-8]},{p:[102,128],t:180,w:[24,109],w2:[60,87],a:[156,116],a2:[131,99],f:[4,-8]}]},
cachorro:{s:[four,{...four,a:[20,96],w2:[158,86]}]},
pranchaj:{reta:1,s:[knee(62,130,13,{w:[148,133]}),knee(62,130,15,{w:[148,133]})]},
prancha:{reta:1,s:[line(38,127,8.5,{w:[153,133],...T1}),line(38,127,10,{w:[153,133],...T1})]},
escalador:{s:[line(38,127,20,{w:[134,134],a2:[38,127],...T1}),line(38,127,20,{w:[134,134],a2:[92,124],...T1}),line(38,127,20,{w:[134,134],a2:[38,127],...T1,a:[92,124]})]},
marcha:{s:[{p:[100,77],t:90,r:[-12,30],r2:[24,14],a:[100,134],a2:[100,134]},{p:[100,77],t:90,r:[24,14],r2:[-12,30],a:[100,134],a2:[118,104]}]},
soco:{s:[{p:[96,82],t:84,r:[16,2],r2:[18,4],a:[112,134],a2:[78,134]},{p:[98,82],t:80,r:[41,0],r2:[18,4],a:[112,134],a2:[78,134]},{p:[98,82],t:80,r:[16,2],r2:[41,0],a:[112,134],a2:[78,134]}]},
minhoca:{s:[{p:[56,77],t:90,r:[6,40],a:[58,133]},{p:[50,78],t:-58,w:[90,134],a:[58,133],n:-80},{p:[90,84],t:-22,w:[140,134],a:[58,131],n:-50},line(58,130,22,{w:[153,134]})]},
abraco:{s:[{p:[100,77],t:90,r:[8,36],a:[100,134],a2:[100,134]},{p:[100,77],t:88,r:[25,30],a:[100,134],a2:[108,96],f2:[7,6]},{p:[100,77],t:88,r:[25,30],a2:[100,134],a:[108,96],f:[7,6]}]},
panturrilha:{s:[{p:[98,79],t:78,w:[152,52],a:[112,134],a2:[72,134]},{p:[106,83],t:72,w:[152,52],a:[112,134],a2:[66,134]}],wall:155},
crianca:{s:[{p:[62,106],t:84,r:[20,30],K:[89,131],a:[50,131],f:[-9,2]},{p:[62,106],t:-10,w:[143,132],K:[89,131],a:[50,131],f:[-9,2],n:-20}]},
quadril:{s:[{p:[86,104],t:90,r:[16,28],a:[116,134],K2:[86,131],a2:[58,132],f2:[-9,2]},{p:[103,110],t:95,r:[12,29],a:[116,134],K2:[86,131],a2:[58,132],f2:[-9,2]}]},
bracos:{corte:112,s:[0,1,2,3,4,5,6,7,8].map(i=>({p:[100,77],t:90,ang:i*45,r:[0,0],a:[100,134]}))},
coice:{s:[{p:[112,77],t:88,w:[152,54],a:[112,134],a2:[112,134]},{p:[112,78],t:82,w:[152,54],a:[112,134],a2:[76,122],f2:[3,8]}],wall:155},
cotov:{s:[{p:[80,79],t:93,r:[14,14],a:[98,134]},{p:[86,78],t:87,r:[8,14],a:[98,134]}],wall:52},
pranchap:{reta:1,s:[line(91,133,70,{w:[152,27]}),line(91,133,69,{w:[152,28]})],wall:155},
calc:{s:[{p:[100,77],t:90,r:[8,36],a:[100,134],a2:[100,134],f2:[9,1]},{p:[100,77],t:89,r:[10,34],a:[100,134],a2:[74,103],f2:[-3,9]},{p:[100,77],t:89,r:[10,34],a2:[100,134],a:[74,103],f:[-3,9],f2:[9,1]}]},
ponta:{s:[{p:[100,77],t:90,r:[4,40],a:[100,134]},{p:[101,69],t:90,r:[4,40],a:[101,126],f:[8,8]}]},
pescoco:{fr:1,s:[[0,0],[0,4.2],[4.2,0],[-4.2,0]].map(gz=>({gz,h:[100,70+gz[1]*.9]}))},
dobra:{s:[{p:[98,77],t:90,r:[2,36],a:[98,134]},{p:[78,82],t:22,r:[4,38],a:[98,134]}]}
};
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k;
function solve(q){
 if(q.gz){const h=q.h;return{gz:q.gz,h,s:[100,92],p:[100,128],c:0,arm:[[84,112],[80,134]],arm2:[[116,112],[120,134]],leg:[[100,134],[100,140]],f:[0,0],f2:[0,0]}}
 if(q.ang!=null)q.r=[41.7*Math.sin(rad(q.ang)),-41.7*Math.cos(rad(q.ang))];
 const s=[q.p[0]+42*Math.cos(rad(q.t)),q.p[1]-42*Math.sin(rad(q.t))],n=q.n??q.t,h=[s[0]+15*Math.cos(rad(n)),s[1]-15*Math.sin(rad(n))];
 const ik=(o,z,L,g)=>{let x=z[0]-o[0],y=z[1]-o[1],d=Math.hypot(x,y)||.01;if(d>2*L-.1){x*=(2*L-.1)/d;y*=(2*L-.1)/d;d=2*L-.1}const u=Math.sqrt(L*L-d*d/4)*g;return[[o[0]+x/2+y/d*u,o[1]+y/2-x/d*u],[o[0]+x,o[1]+y]]};
 const hand=(w,r)=>ik(s,r?[s[0]+r[0],s[1]+r[1]]:w,21,q.e??-1);
 const o={s,h,p:q.p,c:q.c||0,arm:hand(q.w,q.r),leg:q.K?[q.K,q.a]:ik(q.p,q.a,28.6,1),f:q.f||[9,1]};
 if(q.w2||q.r2)o.arm2=hand(q.w2,q.r2);if(q.a2)o.leg2=q.K2?[q.K2,q.a2]:ik(q.p,q.a2,28.6,1);o.f2=q.f2||q.f||[9,1];return o}
function mix(a,b,k){const o={};for(const i in a)o[i]=i in b?lerp(a[i],b[i],k):a[i];for(const i in b)if(!(i in a))o[i]=b[i];return o}
// tro: a mesma pose com os lados trocados
const tro=q=>{const o={...q};for(const c of['a','w','r','f']){delete o[c];delete o[c+2];if(q[c+2])o[c]=q[c+2];if(q[c])o[c+2]=q[c]}if(!o.f&&o.f2)o.f=[9,1];return o};
for(const i of['inseto','cachorro','marcha'])FIG[i].s.push(tro(FIG[i].s[1]));
// FASE: o ritmo de uma repetição. Cada fase leva a uma pose [pose, segundos, nome] e a última volta para a pose 0.
// A soma dos segundos é a mesma do campo v do exercício, assim a sombra serve de compasso.
const DS=[[1,2,'Desça'],[0,2,'Suba']],DP=[[1,2,'Desça'],[1,2,'Segure'],[0,2,'Suba']],PT=[[1,1.5,'Suba'],[1,1,'Aperte'],[0,1.5,'Desça']],LD=[[1,2,'Estenda'],[0,2,'Volte'],[2,2,'Troque','t'],[0,2,'Volte','t']],
 AL=(a='t')=>[[1,.8,'Um lado'],[0,.7,'Um lado'],[2,.8,'Outro lado',a],[0,.7,'Outro lado',a]],SG=[[1,2,'Segure e respire'],[0,2,'Segure e respire']];
const FASE={parede:[[1,2,'Aproxime'],[0,2,'Empurre']],inclinada:DS,joelhos:DS,flexao:DS,pausa:DP,declinada:DS,pike:DS,sentar:[[1,2,'Levante'],[0,2,'Sente']],meio:DS,agachar:DS,agpausa:DP,afundo:[[1,2,'Passo atrás'],[0,2,'Volte']],bulgaro:DS,
ponte:PT,pontep:[[1,1.5,'Suba'],[1,3,'Segure'],[0,1.5,'Desça']],ponte1:PT,w:[[1,2,'Puxe'],[0,2,'Estique']],superman:[[1,1.5,'Suba'],[2,1,'Puxe'],[1,1,'Estique'],[0,1.5,'Desça']],remada:[[1,2,'Puxe'],[0,2,'Desça']],
inseto:LD,cachorro:LD,pranchaj:SG,prancha:SG,pranchap:SG,escalador:AL(),marcha:AL(),calc:AL(),abraco:[[1,1.5,'Um lado'],[1,2,'Um lado'],[0,1,'Um lado'],[2,1.5,'Outro lado','t'],[2,2,'Outro lado'],[0,1,'Outro lado','t']],
soco:[[1,.35,'Um braço'],[0,.45,'Um braço'],[2,.35,'O outro','t'],[0,.45,'O outro','t']],minhoca:[[1,1.5,'Abaixe'],[2,1.1,'Ande'],[3,1.1,'Ande'],[2,1.1,'Volte'],[1,1.1,'Volte'],[0,1.5,'Levante']],salto:[[1,.45,'Salte'],[0,.5,'Amorteça'],[0,.9,'Amorteça']],
coice:[[1,2,'Perna atrás'],[0,2,'Volte']],cotov:[[1,1.5,'Aperte'],[1,1,'Segure'],[0,1.5,'Solte']],ponta:[[1,1.2,'Suba'],[1,.6,'Suba'],[0,1.4,'Desça']],dobra:[[1,2,'Incline'],[0,2,'Suba']],
panturrilha:[[1,2,'Avance'],[1,3,'Segure'],[0,1.5,'Volte']],quadril:[[1,2,'Avance'],[1,3,'Segure'],[0,1.5,'Volte']],crianca:[[1,2.2,'Incline'],[1,3.5,'Respire'],[0,2,'Volte']],
bracos:[1,2,3,4,5,6,7,8].map(i=>[i,.34,'Para a frente','c']).concat([7,6,5,4,3,2,1,0].map(i=>[i,.34,'Para trás','c'])),
pescoco:[[1,1.8,'Para baixo'],[0,1.5,'Para baixo'],[2,1.8,'Um lado'],[0,1.5,'Um lado'],[3,1.8,'Outro lado'],[0,1.5,'Outro lado']]};
// SETA: ponto do corpo que a seta acompanha e quanto ela se afasta dele
const SETA={parede:['s',-34,0],inclinada:['s',-26,-22],joelhos:['s',-24,-22],flexao:['s',-30,-20],declinada:['s',-30,-22],pike:['h',26,-8],sentar:['s',-28,0],agachar:['s',-34,0],meio:['s',-34,0],salto:['h',34,14],afundo:['a2',0,-16],bulgaro:['s',30,0],ponte:['p',2,-20],ponte1:['p',-14,-20],w:['c',0,0],superman:['c',0,0],remada:['w',24,0],
inseto:[['a',4,-16],['w',-14,-6]],cachorro:[['a',-4,-14],['w2',12,-12]],escalador:['k2',0,16],marcha:['k2',20,0],calc:['a2',-14,0],abraco:['k2',20,0],soco:['w',2,-17],minhoca:['w',24,-6],coice:['a2',-6,-14],cotov:['s',26,0],ponta:['h',30,20],dobra:['h',20,-14],panturrilha:['p',-26,-6],quadril:['p',-32,-16],crianca:['h',26,-20],bracos:['w',0,0],pescoco:['h',0,0]};
const figde=id=>FIG[id]?id:EX[id]?.f||id,fases=id=>FASE[id]||FASE[figde(id)]||SG;
const junta=(z,k)=>({h:z.h,s:z.s,p:z.p,w:z.arm[1],w2:(z.arm2||z.arm)[1],k:z.leg[0],a:z.leg[1],k2:(z.leg2||z.leg)[0],a2:(z.leg2||z.leg)[1]})[k];
const entre=(F,a,b,x)=>solve(mix({n:F.s[a].t,...F.s[a]},{n:F.s[b].t,...F.s[b]},x));
// em que ponto da repetição a sombra está
function momento(id,t){const L=fases(id),T=L.reduce((a,x)=>a+x[1],0);t=(t%T+T)%T;let i=0;while(t>=L[i][1]&&i<L.length-1)t-=L[i++][1];const x=Math.min(1,t/L[i][1]);return{i,de:(L[i-1]||L.at(-1))[0],a:L[i][0],x:L[i][3]==='c'?x:(1-Math.cos(x*Math.PI))/2}}
const memo={};
function seta(id,i){const L=fases(id),g=figde(id),F=FIG[g],f=L[i],de=(L[i-1]||L.at(-1))[0],S=SETA[g];if(!S||de===f[0])return[];if(Array.isArray(S[0]))return S.map(x=>rastro(F,f,de,x));if(F.cima&&F.cima[de]!==F.cima[f[0]]){const q=rastro(F,f,de,S);return[q,q.map(v=>[v[0],76-v[1]])]}return[rastro(F,f,de,S)]}
function rastro(F,f,de,[k,dx,dy]){let q=[];
 if(k==='c'){const a=F.cima[de],b=F.cima[f[0]];if(a===b){const v=junta(entre(F,de,f[0],0),'w'),u=junta(entre(F,de,f[0],1),'w');return[0,.25,.5,.75,1].map(j=>[v[0]+8,v[1]-8+(u[1]-v[1])*j])}
  return[0,.25,.5,.75,1].map(j=>{const c=bracoCima(a+(b-a)*j)[0];return[c[0]-2,38+c[1]+13]})}
 if(f[3]==='c'){const s=solve(F.s[0]).s,A=f[2]==='Para trás'?[-60,-330]:[-120,150];for(let j=0;j<=16;j++){const u=rad(A[0]+(A[1]-A[0])*j/16);q.push([s[0]+54*Math.cos(u),s[1]+54*Math.sin(u)])}}
 else if(F.s[de].gz){const a=F.s[de].gz,b=F.s[f[0]].gz,h=F.s[0].h,u=[b[0]-a[0],b[1]-a[1]],o=(a[0]||b[0])?[0,-25]:[27,2];for(let j=0;j<=4;j++)q.push([h[0]+o[0]+(a[0]+u[0]*j/4)*3.4,h[1]+o[1]+(a[1]+u[1]*j/4)*3.4])}
 else{if(f[3]==='t')k=k.endsWith('2')?k[0]:k+'2';for(let j=0;j<=8;j++){const v=junta(entre(F,de,f[0],j/8),k);q.push([v[0]+dx,v[1]+dy])}}
 const a=q[0],b=q.at(-1),d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<24&&f[3]!=='c'&&d>.5){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],e=24/d;q=q.map(v=>[m[0]+(v[0]-m[0])*e,m[1]+(v[1]-m[1])*e])}
 return q}
const riscoSeta=Q=>Q.map(q=>{const b=q.at(-1),a=q.at(-3),g=Math.atan2(b[1]-a[1],b[0]-a[0]),p=(r,u)=>`${(b[0]+r*Math.cos(g+u)).toFixed(1)} ${(b[1]+r*Math.sin(g+u)).toFixed(1)}`,d='M'+q.map(v=>v.map(n=>n.toFixed(1)).join(' ')).join('L')+`M${p(9,2.45)}L${p(1,0)}L${p(9,-2.45)}`;return`<path d="${d}" class="sb" stroke-width="8"/><path d="${d}" class="se" stroke-width="3.8"/>`}).join('');
// enquadramento: a câmera chega perto do corpo, contando todas as poses, os apoios e as setas
// vista de cima, para quem está de bruços: u=0 braços esticados à frente, u=1 cotovelos na cintura
const bracoCima=u=>{const g=rad(18+u*138),c=[112+21*Math.cos(g),13+21*Math.sin(g)],h=rad(14+u*10);return[c,[c[0]+21*Math.cos(h),c[1]+21*Math.sin(h)]]};
function deCima(u,P){const y=38,[c,m]=bracoCima(u),e=9-u*5.5,b=k=>`M112 ${y+13*k}L${c[0].toFixed(1)} ${(y+c[1]*k).toFixed(1)}L${m[0].toFixed(1)} ${(y+m[1]*k).toFixed(1)}`,br=b(1)+b(-1),co=`M68 ${y}H112M112 ${y-13}V${y+13}M68 ${y}L42 ${y-7}L14 ${y-9}M68 ${y}L42 ${y+7}L14 ${y+9}`;
 return`<rect x="3" y="-13" width="166" height="102" rx="4" class="mat"/>`+P(co+br,'ct',10.5)+P(co+br,'pt',7)+P(`M112 ${y}H122`,'ct',10.5)+P(`M112 ${y}H122`,'pt',7)+`<circle cx="130" cy="${y}" r="11.2" class="cc"/><circle cx="130" cy="${y}" r="9.5" class="cb"/>`+P(br,'fo',3)+P(`M94 ${y-e-2}L105 ${y-e}M94 ${y+e+2}L105 ${y+e}`,'es',3.6)+'<text x="8" y="-3" class="tx">DE CIMA</text><text x="8" y="101" class="tx">DE LADO</text>'}
function quadro(id){if(memo['q'+id])return memo['q'+id];const F=FIG[figde(id)],L=fases(id);let x0=999,x1=-999,y0=999,y1=141.5;const e=(v,r)=>{x0=Math.min(x0,v[0]-r);x1=Math.max(x1,v[0]+r);y0=Math.min(y0,v[1]-r);y1=Math.max(y1,v[1]+r)};
 L.forEach((f,i)=>{const de=(L[i-1]||L.at(-1))[0];for(const u of[0,.5,1]){const z=entre(F,de,f[0],u);e(z.h,13);for(const v of[z.s,z.p,...z.arm,...z.leg,...(z.arm2||[]),...(z.leg2||[])])e(v,7)}for(const v of seta(id,i).flat())e(v,7)});if(F.corte)y1=F.corte;if(F.cima){e([2,-14],2);e([170,90],2)}if(F.reta)y0-=8;
 if(F.box){e([F.box[0],F.box[1]],3);e([F.box[0]+F.box[2],F.box[1]],3)}if(F.wall)e([F.wall+3,y0+8],5);
 const w=Math.max(x1-x0,96),h=Math.max(y1-y0,84),c=(x0+x1)/2;return memo['q'+id]=[c-w/2-5,y1-h-5,w+10,h+9].map(v=>v.toFixed(1)).join(' ')}
// a sombra: palitinho preto com contorno verde e olhos acesos. O rastro claro mostra de onde o movimento sai,
// e a parte do corpo que trabalha acende. O tamanho da aura vem do rank (data-r no body).
const FOCO={push:'b',pull:'b',squat:'p',hinge:'p',cardio:'p',core:'t',core2:'t'},FOCOX={coice:'p',cotov:'b',pranchap:'t',calc:'p',ponta:'p',pescoco:'t',minhoca:'t',soco:'b',pike:'b',abraco:'p',panturrilha:'p',crianca:'t',quadril:'p',bracos:'b',dobra:'p'};
const foco=id=>FOCOX[id]||FOCO[Object.keys(LAD).find(k=>LAD[k].some(e=>(EX[e].f||e)===id))]||'t';
// t: segundos dentro da repetição. m: um momento já escolhido, para as poses paradas do passo a passo.
function draw(id,t,m){
 const G=figde(id),F=FIG[G],M=m||momento(id,t),z=entre(F,M.de,M.a,M.x),z0=M.de===M.a?null:solve(F.s[M.a]);
 const f=v=>v[0].toFixed(1)+' '+v[1].toFixed(1),L=(...v)=>'M'+v.map(f).join('L'),pe=(a,v)=>[a[0]+v[0],a[1]+v[1]],P=(d,c,w=7)=>`<path d="${d}" class="${c}" stroke-width="${w}"/>`;
 const tor=z=>{const q=Math.atan2(z.p[1]-z.s[1],z.s[0]-z.p[0]);return`M${f(z.p)}Q${((z.p[0]+z.s[0])/2-Math.sin(q)*z.c*2).toFixed(1)} ${((z.p[1]+z.s[1])/2-Math.cos(q)*z.c*2).toFixed(1)} ${f(z.s)}L${f(z.h)}`};
 const perna=(z,l,v)=>L(z.p,...l,pe(l[1],v)),b=F.box,w=z.arm[1],fc=foco(G);
 if(F.fr)return retrato(z,P)+(M.i<0?'':riscoSeta(seta(id,M.i)));
 const frente=perna(z,z.leg,z.f)+tor(z),br=L(z.s,...z.arm),tras=(z.leg2?perna(z,z.leg2,z.f2):'')+(z.arm2?L(z.s,...z.arm2):''),bola=(r,c)=>`<circle cx="${z.h[0].toFixed(1)}" cy="${z.h[1].toFixed(1)}" r="${r}" class="${c}"/>`;
 const lu=Math.hypot(z.h[0]-z.s[0],z.h[1]-z.s[1])||1,u=[(z.h[0]-z.s[0])/lu,(z.h[1]-z.s[1])/lu],v=[-u[1],u[0]],olho=(a,l)=>`M${f([z.h[0]+v[0]*a+u[0]*2.6,z.h[1]+v[1]*a+u[1]*2.6])}L${f([z.h[0]+v[0]*(a+l)+u[0]*.9,z.h[1]+v[1]*(a+l)+u[1]*.9])}`;
 return P('M-300 141.500H500','ob',2)+(F.wall?P(`M${F.wall+3} -60V140`,'ob',6):'')+(b?P(`M${b[0]} ${b[1]+1}h${b[2]}M${b[0]+4} ${b[1]}V139M${b[0]+b[2]-4} ${b[1]}V139`,'ob',5):'')
 +(z0&&!m?memo['g'+G+M.a]||=`<g class="ras">${P(perna(z0,z0.leg,z0.f)+tor(z0)+L(z0.s,...z0.arm),'rs',5)}<circle cx="${z0.h[0].toFixed(1)}" cy="${z0.h[1].toFixed(1)}" r="8.500" class="rb"/></g>`:'')
 +`<g class="aur">${P(frente+br+tras,'a3',24)}${P(frente+br+tras,'a4',16)}${bola(16,'ab')}</g>`
 +(tras?P(tras,'ct tr',9.5)+P(tras,'pt',6.5):'')
 +P(frente+br,'ct',10.5)+bola(11.2,'cc')+P(frente+br,'pt',7)+bola(9.5,'cb')+(F.bag?`<rect x="${(w[0]-10).toFixed(1)}" y="${w[1].toFixed(1)}" width="20" height="23" rx="5" class="bg"/>`:'')+P(br,'ct',9)+P(br,'pt',6.5)
 +P(fc==='b'?br:fc==='p'?L(z.p,...z.leg):tor(z).split('L')[0],'fo',3)+P(olho(.2,1.9)+olho(5,1.7),'ol',2)+(F.reta?`<path d="M${f([z.h[0]-6,z.h[1]-19])}L${f([(F.s[0].K?z.leg[0]:z.leg[1])[0]-(F.wall?17:4),(F.s[0].K?z.leg[0]:z.leg[1])[1]-(F.wall?4:19)])}" class="rt"/>`:'')+(F.cima?deCima(F.cima[M.de]+(F.cima[M.a]-F.cima[M.de])*M.x,P):'')+(M.i<0?'':memo['s'+id+M.i]??=riscoSeta(seta(id,M.i)))}
// de frente, da cintura para cima: só para virar o rosto
const retrato=(z,P)=>{const[x,y]=z.h,g=z.gz,b='M100 141V94M78 141V106Q79 97 92 96L100 94L108 96Q121 97 122 106V141',n=`M100 95L${x} ${y+17}`,o=a=>`M${(x+g[0]*2.1+a).toFixed(1)} ${(y+g[1]*1.7-3).toFixed(1)}v5`;return P('M-300 141.500H500','ob',2)+P(n+b,'ct',11)+P(n+b,'pt',7.5)+P(n,'fo',3)+`<ellipse cx="${x}" cy="${y}" rx="17" ry="20" class="cc"/><ellipse cx="${x}" cy="${y}" rx="15.2" ry="18.2" class="cb"/>`+P(o(-5)+o(5),'ol',3)}
const fig=(id,on)=>`<svg class="fig ${on?'gr':''}" viewBox="${quadro(id)}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Sombra mostrando: ${EX[id]?.n||'movimento'}" data-fig="${id}">${draw(id,0,{i:0,de:fases(id).at(-1)[0],a:fases(id)[0][0],x:.75})}</svg>`;
// nomes das fases embaixo da sombra: a da vez acende
const grupos=id=>{const L=fases(id),G=[];L.forEach((f,i)=>{if(!i||L[i-1][2]!==f[2])G.push({n:f[2],i:[i]});else G.at(-1).i.push(i)});return G};
const compasso=id=>`<div class="fz" data-fz="${id}" aria-hidden="true">${grupos(id).map(g=>`<b>${g.n}</b>`).join('')}</div>`;
// PASSO: as poses que importam, paradas e com legenda [pose, o que fazer]
const PASSO={parede:[[0,'Mãos na parede, braços esticados'],[1,'Dobre os braços e leve o peito até perto da parede']],inclinada:[[0,'Mãos no assento, corpo reto'],[1,'Desça o peito até perto da borda']],joelhos:[[0,'Joelhos no chão, braços esticados'],[1,'Desça o peito até perto do chão']],flexao:[[0,'Braços esticados, corpo reto'],[1,'Desça o peito até perto do chão']],pausa:[[0,'Braços esticados, corpo reto'],[1,'Desça e segure 2 segundos sem encostar no chão']],declinada:[[0,'Pés na cadeira, corpo reto'],[1,'Desça o peito até perto do chão']],pike:[[0,'Quadril alto, corpo em V'],[1,'Dobre os braços e desça a cabeça à frente das mãos']],
sentar:[[0,'Sentado, pés firmes no chão'],[1,'Fique em pé e sente de novo, devagar']],meio:[[0,'Em pé, braços à frente'],[1,'Quadril para trás, só até a metade']],agachar:[[0,'Em pé, braços à frente'],[1,'Quadril para trás e para baixo, calcanhares no chão']],agpausa:[[0,'Em pé, braços à frente'],[1,'Desça e segure 2 segundos embaixo']],afundo:[[0,'Em pé, pés juntos'],[1,'Passo longo para trás, joelho de trás perto do chão']],bulgaro:[[0,'Pé de trás apoiado na cadeira'],[1,'Desça reto, com o peso na perna da frente']],
ponte:[[0,'Deitado de costas, joelhos dobrados'],[1,'Suba o quadril e aperte os glúteos']],pontep:[[0,'Deitado de costas, joelhos dobrados'],[1,'Suba o quadril e segure 3 segundos']],ponte1:[[0,'Um pé no chão, a outra perna esticada'],[1,'Suba o quadril com a força de uma perna']],w:[[0,'De bruços, braços esticados à frente'],[1,'Puxe os cotovelos até a cintura e junte as escápulas']],superman:[[0,'De bruços, braços esticados à frente'],[1,'Tire o peito e os pés do chão'],[2,'Lá em cima, puxe os cotovelos até a cintura']],remada:[[0,'Tronco inclinado, mochila pendurada'],[1,'Puxe a mochila até o umbigo']],
inseto:[[0,'De costas, braços para cima e joelhos dobrados'],[1,'Estenda um braço e a perna oposta, depois troque']],cachorro:[[0,'Mãos e joelhos no chão'],[1,'Estenda um braço e a perna oposta, depois troque']],pranchaj:[[0,'Cotovelos embaixo dos ombros, joelhos no chão. Corpo reto da cabeça aos joelhos, e segure']],prancha:[[0,'Cotovelos embaixo dos ombros. Corpo reto da cabeça aos pés, e segure']],pranchap:[[0,'Antebraços na parede. Corpo reto da cabeça aos pés, e segure']],
escalador:[[0,'Braços esticados, corpo reto'],[1,'Traga um joelho em direção ao peito, volte e troque']],marcha:[[0,'Em pé, tronco alto'],[1,'Suba um joelho até a altura do quadril e troque']],calc:[[0,'Em pé, tronco alto'],[1,'Leve um calcanhar em direção ao glúteo e troque']],soco:[[0,'Um pé à frente, mãos perto do queixo'],[1,'Estique um braço à frente, volte e troque']],minhoca:[[0,'Em pé'],[1,'Apoie as mãos no chão'],[3,'Ande com as mãos até a prancha e volte']],salto:[[0,'Agache'],[1,'Salte e caia macio, dobrando os joelhos']],
coice:[[0,'Mãos na parede, pés juntos'],[1,'Leve uma perna esticada para trás']],cotov:[[0,'Costas e cotovelos na parede'],[1,'Aperte os cotovelos e afaste as costas da parede']],ponta:[[0,'Pés inteiros no chão'],[1,'Suba na ponta dos dois pés']],pescoco:[[0,'Olhe para a frente'],[1,'Olhe para baixo e volte'],[2,'Vire o rosto para um lado, depois para o outro']],abraco:[[0,'Em pé, tronco alto'],[1,'Puxe um joelho com as mãos, segure e troque']],
panturrilha:[[0,'Mãos na parede, uma perna atrás'],[1,'Leve o corpo à frente sem tirar o calcanhar de trás do chão']],crianca:[[0,'Sente nos calcanhares'],[1,'Leve o peito para baixo e alongue os braços à frente']],quadril:[[0,'Um joelho no chão, o outro pé à frente'],[1,'Leve o quadril à frente e segure']],bracos:[[0,'Braços esticados para cima'],[2,'Desça os braços pela frente'],[6,'Suba por trás e feche o círculo. Depois, inverta']],dobra:[[0,'Em pé, joelhos soltos'],[1,'Quadril para trás e tronco à frente, costas retas']]};
const passos=id=>{const L=fases(id),A=PASSO[id]||PASSO[figde(id)];return`<ol class="pss${FIG[figde(id)].cima?' um':A.length>2?' tres':''}">${A.map(([p,t],n)=>{const i=n?L.findIndex(f=>f[0]===p):-1,de=i<0?p:(L[i-1]||L.at(-1))[0];return`<li><svg class="fig" data-pose viewBox="${quadro(id)}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${draw(id,0,i<0?{i:-1,de:p,a:p,x:0}:{i,de,a:p,x:.999})}</svg><span><b>${n+1}</b>${t}</span></li>`}).join('')}</ol>`};
const still=matchMedia('(prefers-reduced-motion:reduce)');
let lastF=0,F0=0;const doZero=()=>{F0=lastF};
(function loop(t){if(t-lastF>40&&!still.matches){lastF=t;const s=Math.max(0,t-F0)/1000;for(const e of document.querySelectorAll('[data-fig]')){const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)e.innerHTML=draw(e.dataset.fig,s)}
 for(const e of document.querySelectorAll('[data-fz]')){const i=momento(e.dataset.fz,s).i,n=grupos(e.dataset.fz).findIndex(g=>g.i.includes(i));if(e.dataset.n!=n){e.dataset.n=n;[...e.children].forEach((b,j)=>b.className=j===n?'on':'')}}}requestAnimationFrame(loop)})(0);

// m: 'r' repetições, 't' segundos. v: segundos por repetição. lado: conta por lado. q: precisa de.
const EX={
parede:{n:'Flexão na parede',m:'r',v:4,r:[10,18],c:['Mãos na altura do peito, corpo reto da cabeça ao calcanhar','Desça em 2 segundos, empurre soltando o ar','Afaste os pés da parede para ficar mais difícil']},
inclinada:{n:'Flexão inclinada na cadeira',m:'r',v:4,r:[8,15],q:'cadeira',c:['Encoste a cadeira na parede para ela não escorregar','Cotovelos a uns 45 graus do corpo','Desça o peito até perto da borda, sem cair o quadril']},
joelhos:{n:'Flexão com joelhos no chão',m:'r',v:4,r:[8,15],c:['Linha reta do joelho até a cabeça','Mãos um pouco mais abertas que os ombros','Forre os joelhos com uma toalha']},
flexao:{n:'Flexão completa',m:'r',v:4,r:[6,15],c:['Contraia abdômen e glúteos o tempo todo','Peito desce até um punho do chão','Se o quadril cair, a série acabou']},
pausa:{n:'Flexão com pausa embaixo',f:'flexao',m:'r',v:6,r:[6,12],c:['Segure 2 segundos embaixo sem encostar no chão','Suba firme, sem perder a linha do corpo','Respire antes de descer']},
declinada:{n:'Flexão declinada',m:'r',v:4,r:[6,12],q:'cadeira',c:['Pés na cadeira encostada na parede','Quadril alinhado, sem arquear a lombar','Desça devagar, com controle']},
pike:{n:'Flexão pike para ombros',m:'r',v:4,r:[5,10],c:['Quadril alto, corpo em V invertido','A cabeça desce um pouco à frente das mãos','Pode dobrar de leve os joelhos']},
sentar:{n:'Sentar e levantar da cadeira',m:'r',v:4,r:[10,15],q:'cadeira',c:['Pés na largura dos ombros, peso no pé inteiro','Sente devagar, sem despencar','Levante sem usar as mãos, se der']},
meio:{n:'Meio agachamento',m:'r',v:4,r:[10,15],c:['Desça só até onde estiver confortável','Joelhos na direção das pontas dos pés','Se precisar, apoie a mão na parede']},
agachar:{n:'Agachamento livre',m:'r',v:4,r:[10,18],c:['Quadril vai para trás, como se fosse sentar','Calcanhares no chão','Joelhos seguem a direção dos pés']},
agpausa:{n:'Agachamento com pausa',f:'agachar',m:'r',v:6,r:[8,15],c:['Segure 2 segundos embaixo','Peito aberto e abdômen firme','Suba empurrando o chão']},
afundo:{n:'Afundo para trás',m:'r',v:4,r:[6,12],lado:1,c:['Dê um passo longo para trás','O joelho de trás desce perto do chão','Empurre com o pé da frente para voltar']},
bulgaro:{n:'Agachamento búlgaro',m:'r',v:4,r:[6,12],lado:1,q:'cadeira',c:['Peito do pé de trás apoiado na cadeira','Cadeira firme, encostada na parede','Desça reto, com o peso na perna da frente']},
ponte:{n:'Ponte de glúteos',m:'r',v:4,r:[10,18],c:['Pés perto do quadril, joelhos dobrados','Suba até alinhar joelho, quadril e ombro','Aperte os glúteos no alto por 1 segundo']},
pontep:{n:'Ponte com pausa',f:'ponte',m:'r',v:6,r:[10,16],c:['Segure 3 segundos no alto','Não jogue a força na lombar','Desça devagar']},
ponte1:{n:'Ponte com uma perna',m:'r',v:4,r:[6,12],lado:1,c:['Uma perna estendida, a outra empurra','Quadril nivelado, sem girar','Suba soltando o ar']},
w:{n:'Puxada deitada',m:'r',v:4,r:[10,18],c:['De bruços, testa perto do chão','Puxe os cotovelos para a cintura, juntando as escápulas','Pescoço relaxado, olhar no chão']},
superman:{n:'Superman com puxada',m:'r',v:5,r:[8,15],c:['Eleve peito e pernas só um pouco','Puxe os cotovelos para trás lá em cima','Pare se a lombar incomodar']},
remada:{n:'Remada com mochila',m:'r',v:4,r:[8,15],q:'mochila',c:['Encha a mochila com livros ou garrafas','Costas retas, tronco inclinado','Puxe a mochila até o umbigo']},
pranchaj:{n:'Prancha com joelhos',m:'t',r:[15,40],c:['Cotovelos embaixo dos ombros','Aperte abdômen e glúteos','Respire, não prenda o ar']},
prancha:{n:'Prancha',m:'t',r:[20,45],c:['Corpo em linha reta','Empurre o chão com os antebraços','Se a lombar cair, descanse']},
escalador:{n:'Escalador lento',m:'t',r:[20,40],c:['Traga um joelho por vez até o peito','Quadril parado, sem pular','Mãos firmes embaixo dos ombros']},
inseto:{n:'Inseto morto',m:'r',v:4,r:[6,12],lado:1,c:['Lombar colada no chão','Estenda braço e perna opostos','Solte o ar enquanto estende']},
cachorro:{n:'Braço e perna opostos',f:'cachorro',m:'r',v:4,r:[6,12],lado:1,c:['Em quatro apoios, costas planas','Estenda braço e perna opostos','Segure 1 segundo sem balançar']},
marcha:{n:'Marcha no lugar',m:'t',r:[30,50],leve:1,c:['Joelhos até a altura do quadril','Braços acompanham o ritmo','Pise macio, sem barulho']},
soco:{n:'Socos no ar',m:'t',r:[30,50],leve:1,c:['Um pé à frente, joelhos soltos','Alterne os braços e gire o tronco','Não trave o cotovelo no fim']},
minhoca:{n:'Caminhada com as mãos',m:'t',r:[30,45],leve:1,c:['Incline o corpo e apoie as mãos no chão','Caminhe até a prancha e volte','Dobre os joelhos se precisar']},
salto:{n:'Agachamento com salto',m:'t',r:[20,35],leve:1,c:['Aterrisse macio, dobrando os joelhos','Salto baixo já serve','Pare se sentir dor']},
// versões para quem marcou dor na cervical: em pé ou na parede, com a cabeça sem peso extra
coice:{n:'Extensão de quadril em pé',m:'r',v:4,r:[10,18],lado:1,c:['Mãos na parede, tronco firme','Leve uma perna esticada para trás, apertando o glúteo','Movimento curto, sem arquear a lombar']},
dobraf:{n:'Dobradiça de quadril',f:'dobra',m:'r',v:4,r:[12,20],c:['Quadril para trás, costas retas','Joelhos levemente dobrados','Volte apertando os glúteos']},
cotov:{n:'Empurrar cotovelos na parede',m:'r',v:4,r:[10,18],c:['De costas para a parede, pés um passo à frente','Aperte os cotovelos na parede e afaste as costas dela','Junte as escápulas, com os ombros longe das orelhas']},
pranchap:{n:'Prancha na parede',m:'t',r:[20,45],c:['Antebraços na parede, pés um passo atrás','Corpo em linha reta, abdômen firme','Respire, não prenda o ar']},
calc:{n:'Calcanhar no glúteo',m:'t',r:[30,50],leve:1,c:['Em pé, leve um calcanhar por vez para trás','Ritmo de marcha, sem pular','Pise macio, com o tronco alto']},
ponta:{n:'Subir na ponta dos pés',m:'t',r:[30,45],leve:1,c:['Suba na ponta dos dois pés e desça devagar','Apoie a mão na parede se precisar','Tornozelos firmes, sem cair para fora']},
pescoco:{n:'Movimento leve do pescoço',c:['Olhe devagar para baixo e volte ao centro','Depois vire para um lado e para o outro','Só até onde for confortável, sem girar em círculo e sem puxar com as mãos']},
abraco:{n:'Joelho ao peito em pé',c:['Suba um joelho e puxe com as mãos até onde for confortável','Alterne os lados, com o tronco alto','Precisa de equilíbrio? Fique perto da parede']},panturrilha:{n:'Panturrilha na parede',c:['Mãos na parede, uma perna à frente e a outra esticada atrás','Calcanhar de trás no chão, leve o corpo à frente','Troque de lado na metade']},crianca:{n:'Postura da criança',c:['Sente nos calcanhares e alongue os braços à frente']},
quadril:{n:'Alongamento de quadril',c:['Leve o quadril à frente. Troque de lado na metade']},bracos:{n:'Círculos com os braços',c:['Círculos amplos, para frente e para trás']},
dobra:{n:'Dobradiça de quadril',c:['Quadril para trás, costas retas, volte apertando os glúteos']}
};
const LAD={push:['parede','inclinada','joelhos','flexao','pausa','declinada'],squat:['sentar','meio','agachar','agpausa','afundo','bulgaro'],hinge:['ponte','pontep','ponte1'],pull:['w','superman','remada'],core:['pranchaj','prancha','escalador'],core2:['inseto','cachorro'],cardio:['marcha','soco','minhoca','salto']};
const LADN={push:'Empurrar',squat:'Pernas',hinge:'Glúteos',pull:'Costas',core:'Abdômen'};

const ERRO={coice:'inclinar o tronco para a frente',dobraf:'curvar as costas',cotov:'empurrar a cabeça contra a parede',pranchap:'deixar a cabeça cair para a frente',calc:'arquear a lombar',ponta:'despencar na descida',pescoco:'forçar até doer',parede:'cabeça indo antes do peito',inclinada:'quadril caindo',joelhos:'empinar o quadril',flexao:'quadril caindo',pausa:'relaxar o corpo embaixo',declinada:'lombar afundando',sentar:'despencar na cadeira',meio:'joelhos caindo para dentro',agachar:'calcanhar saindo do chão',agpausa:'curvar as costas embaixo',afundo:'joelho da frente caindo para dentro',bulgaro:'inclinar demais o tronco',ponte:'empurrar com a lombar',pontep:'soltar o glúteo na pausa',ponte1:'deixar o quadril girar',w:'encolher os ombros',superman:'jogar a cabeça para trás',remada:'arredondar as costas',pranchaj:'quadril caindo',prancha:'quadril caindo ou alto demais',escalador:'quadril subindo a cada troca',inseto:'lombar saindo do chão',cachorro:'girar o quadril',marcha:'inclinar o tronco para trás',soco:'travar o cotovelo',minhoca:'deixar o quadril cair na prancha',salto:'cair com a perna esticada',abraco:'curvar o tronco para alcançar o joelho',panturrilha:'tirar o calcanhar de trás do chão',crianca:'prender a respiração',quadril:'arquear a lombar',bracos:'encolher os ombros',dobra:'curvar as costas'};
// lembrete de pescoço neutro que entra em primeiro lugar para quem marcou a cervical
const CERV={parede:'Nuca comprida, orelha alinhada com o ombro',inclinada:'Nuca comprida, olhar no assento, sem projetar o queixo',joelhos:'Olhar no chão entre as mãos, sem projetar o queixo',dobraf:'O pescoço acompanha as costas, olhar no chão à frente',dobra:'O pescoço acompanha as costas, olhar no chão à frente',cotov:'Queixo levemente recolhido, sem apertar a cabeça na parede',remada:'Pouco peso no começo, olhar no chão à frente e ombros longe das orelhas',pranchap:'Orelha alinhada com o ombro, olhar na parede',pranchaj:'Olhar no chão entre as mãos. O pescoço cansou, a série acabou',inseto:'Cabeça sempre apoiada, com uma toalha dobrada embaixo se ajudar',cachorro:'Olhar no chão, nuca alinhada com as costas',crianca:'Descanse a testa no chão ou em uma almofada',abraco:'Traga o joelho até você, sem curvar o pescoço'};
const cues=(p,e)=>p.dor?.includes('cervical')&&e!=='pescoco'?[CERV[e]||'Pescoço solto, olhar para a frente, ombros longe das orelhas',...EX[e].c]:EX[e].c;
