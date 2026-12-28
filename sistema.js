// O Sistema: níveis, atributos, recordes e missões, tudo calculado a partir dos registros da pessoa.
// XP do dia a dia sai dos próprios registros. Prêmios (semana, conquistas, forma) ficam em D.sys.g e nunca são perdidos.
const XP={treino:50,ex:10,rec:15,mob:25,cam:20,ck:10,agua:15,hab:10,tudo:30,teste:40,foto:15,volta:20};
const RANKS=[['E',1],['D',5],['C',10],['B',15],['A',22],['S',30]];
const rankDe=n=>RANKS.filter(r=>n>=r[1]).at(-1)[0];
const custo=n=>100+(n-1)*20; // XP para sair do nível n
const nivel=x=>{let n=1;while(x>=custo(n)){x-=custo(n);n++}return{n,x,de:custo(n),r:rankDe(n)}};
const ATR=[['for','Força','Flexões e costas'],['agi','Agilidade','Pernas, glúteos e fôlego'],['res','Resistência','Abdômen e minutos de treino'],['vit','Vitalidade','Água e alimentação'],['rec','Recuperação','Sono, caminhada e mobilidade']];
const ATRDE={push:'for',pull:'for',squat:'agi',hinge:'agi',cardio:'agi',core:'res',core2:'res'};
const FAM={};for(const k in LAD)for(const e of LAD[k])FAM[e]=k;
Object.assign(FAM,{coice:'hinge',dobraf:'hinge',cotov:'pull',pranchap:'core',calc:'cardio',ponta:'cardio'});
const AGUAN=[[0,'Seco'],[1,'Gota'],[3,'Copo cheio'],[7,'Fonte'],[14,'Riacho'],[21,'Rio'],[30,'Cachoeira'],[45,'Lago'],[60,'Mar'],[90,'Oceano']];
const segunda=d=>add(d,-((pd(d).getDay()+6)%7));
const aguaMeta=p=>p?.sexo==='m'?8:7;
const recorde=(best,x)=>{const m=Math.max(...x.r.map(Number));return best[x.e]!=null&&m>best[x.e].v?m:0};

function sistema(D,p){
 const W=aguaMeta(p),dias=Object.keys(D).filter(k=>/^d-\d{4}-/.test(k)).sort().map(k=>[k.slice(2),D[k]]);
 const S={xp:0,atr:{for:10,agi:10,res:10,vit:10,rec:10},treinos:0,min:0,agua:0,sono:0,recs:0,best:{},dia:{},sobe:0};let ant=null;const topo={};
 for(const[d,y]of dias){let x=0,r=0;const a=S.atr,s=y.s;
  if(s){S.min+=s.min||0;
   if(s.mob){x+=XP.mob;a.rec++}
   else{S.treinos++;const ex=s.ex||[];x+=XP.treino+XP.ex*Math.min(6,ex.length);a.res+=Math.min(2,(s.min||0)/20);if(ant&&diff(ant,d)>=5)x+=XP.volta;ant=d;
    for(const e of ex){if(!e.r?.length)continue;const f=FAM[e.e],m=Math.max(...e.r.map(Number)),q=recorde(S.best,e);if(f)a[ATRDE[f]]++;
     const b=S.best[e.e]||={v0:m,v:m,m:e.m,q:0,d0:d};if(q){r++;b.q++;b.d=d;if(f)a[ATRDE[f]]++}b.v=Math.max(b.v,m);
     if(f&&f!=='cardio'&&f!=='core2'){const l=LAD[f].indexOf(e.e);if(l>=0&&topo[f]!=null&&l>topo[f])S.sobe++;if(l>=0)topo[f]=Math.max(topo[f]??l,l)}}
    S.recs+=r;x+=XP.rec*Math.min(3,r)}}
  if(y.cam){x+=XP.cam;a.rec++;S.min+=y.cam}
  const ck=y.humor&&y.energia&&y.sono,ag=(y.agua||0)>=W,h=(y.hab||[]).filter(Boolean).length;
  if(ck)x+=XP.ck;if(ag){x+=XP.agua;a.vit++;S.agua++}x+=XP.hab*h;a.vit+=h*.5;if(y.sono>=7){a.rec++;S.sono++}
  if(y.teste)x+=XP.teste;if((s||y.cam)&&ck&&ag&&h===2)x+=XP.tudo;
  S.xp+=x;S.dia[d]={xp:x,recs:r,agua:ag}}
 // foto: conta no máximo uma por semana
 let u=null;S.fotos=0;for(const d of Object.keys(D).filter(k=>k.startsWith('foto-')&&D[k].d).map(k=>D[k].d).sort())if(!u||diff(u,d)>=6){u=d;S.fotos++;S.xp+=XP.foto}
 for(const k in D.sys?.g||{})S.xp+=D.sys.g[k];
 for(const k in S.atr)S.atr[k]=Math.floor(S.atr[k]);
 Object.assign(S,nivel(S.xp),{tot:S.xp});S.an=AGUAN.filter(a=>S.agua>=a[0]).length-1;return S}

// evolução do corpo conforme o objetivo. Conta tendência em ritmo saudável, nunca pressa.
function forma(D,p,S){
 const f=food(p,p.peso),peso=!f.special&&!f.teen&&(p.meta==='gordura'||p.meta==='massa'),k='c-'+p.start+'-'+(peso?p.meta:'min');
 if(!peso){const M=[60,150,300,600,1000];return{k,M,v:S.min,u:'min',t:'Minutos em movimento',msg:'Seu corpo evolui com movimento. Cada treino e cada caminhada contam.'}}
 const gord=p.meta==='gordura',M=gord?[1,2.5,5,7.5,10]:[.5,1,2,3,4],W=Object.keys(D).filter(x=>/^d-/.test(x)&&D[x].peso&&x.slice(2)>=add(p.start,-7)).sort().map(x=>[x.slice(2),D[x].peso]);
 const o={k,M,v:0,u:'%',t:gord?'Peso a menos':'Peso a mais',peso:1};
 if(W.length<2||diff(W[0][0],W.at(-1)[0])<7)return{...o,msg:'O Jogo precisa de duas pesagens com pelo menos 7 dias entre elas para medir sua evolução.'};
 const L=W.slice(1).filter(x=>diff(x[0],W.at(-1)[0])<=14).slice(-3),at=L.reduce((a,x)=>a+x[1],0)/L.length,sem=diff(W[0][0],W.at(-1)[0])/7,ch=(at-W[0][1])/W[0][1]*100,bom=gord?-ch:ch,teto=(gord?1:.5)*sem,h=p.altura/100;
 o.v=Math.max(0,Math.min(bom,teto));
 if(gord&&at/h/h<21){const lim=(W[0][1]-21*h*h)/W[0][1]*100;o.v=Math.max(0,Math.min(o.v,lim));o.msg='Seu peso já está em uma faixa boa. Daqui para frente, a evolução é ficar mais forte.'}
 else if(bom>teto*1.25)o.msg=gord?'Está caindo rápido demais. O Jogo só conta até 1% por semana: coma melhor e proteja seu músculo.':'Está subindo rápido demais. O Jogo só conta até 0,5% por semana, para o ganho vir com músculo.';
 else if(bom>=.3)o.msg=gord?'Você está no ritmo certo. Emagrecer devagar é o que segura o resultado.':'Você está no ritmo certo. Com treino e comida, o músculo acompanha.';
 else o.msg='O peso oscila e isso é normal. Você não perde nível por isso, e seus recordes continuam contando.';
 return o}
const fase=F=>F.M.filter(m=>F.v>=m-1e-6).length;

// prêmios que a pessoa resgata: [chave, nome, feito, total, xp, título]
function premios(D,p,S,hoje){
 const g=D.sys?.g||{},cont=(seg,fn)=>{let n=0;for(let i=0;i<7;i++){const d=add(seg,i),y=D['d-'+d];if(y&&fn(y,d))n++}return n};
 const sem=(seg,velha)=>{let N=0;for(let i=0;i<7;i++){const n=diff(p.start,add(seg,i));if(n>=0&&n<30&&kind(p,n)!=='rest')N++}
  const a=[];if(N&&!locked(p))a.push([`w-${seg}-t`,N>1?`Completar ${N} treinos`:'Completar 1 treino',cont(seg,y=>y.s&&!y.s.mob),N,80]);
  a.push([`w-${seg}-a`,'Bater a meta de água em 5 dias',cont(seg,(y,d)=>S.dia[d]?.agua),5,40],[`w-${seg}-s`,'Dormir 7 horas ou mais em 4 noites',cont(seg,y=>y.sono>=7),4,40]);
  if(!locked(p))a.push([`w-${seg}-r`,'Superar 1 recorde seu',cont(seg,(y,d)=>S.dia[d]?.recs),1,30]);
  return velha?a.filter(m=>m[2]>=m[3]&&!g[m[0]]).map(m=>[m[0],m[1]+' (semana passada)',...m.slice(2)]):a};
 const s=segunda(hoje),F=forma(D,p,S);
 return{semana:[...sem(add(s,-7),1),...sem(s)],
 feitos:[['a-1','Primeira missão: conclua 1 treino',S.treinos,1,30,'Recém-desperto'],['a-7','Conclua 7 treinos',S.treinos,7,60,'Constante'],['a-w','Bata a meta de água em 7 dias',S.agua,7,50,'Fonte viva'],['a-s','Durma 7 horas ou mais em 7 noites',S.sono,7,50,'Guardião do sono'],['a-f','Registre fotos em 2 semanas diferentes',S.fotos,2,40,'Guardião das memórias'],['a-u','Suba a dificuldade de um movimento',S.sobe,1,60,'Novo patamar'],['a-r','Supere 5 recordes seus',S.recs,5,70,'Quebra-limites'],['a-15','Conclua 15 treinos',S.treinos,15,100,'Inabalável'],['a-30','Conclua 30 treinos',S.treinos,30,200,'Lenda da casa']],
 forma:F.M.map((m,i)=>[F.k+'-'+(i+1),'Forma '+(i+2),F.v,m,80])}}
// sombras: cada movimento guarda a sua melhor marca como rival. Superar a marca derrota a sombra, e ela pode ser erguida.
const GRAU=[[1,'Soldado'],[3,'Elite'],[5,'Cavaleiro'],[8,'Comandante'],[12,'Lendária']];
const grau=q=>GRAU.filter(g=>q>=g[0]).at(-1)?.[1];
const erguidas=(D,e)=>D.sys?.sm?.[e]||0;
const sombras=(D,S)=>Object.entries(S.best).filter(([e])=>EX[e]).map(([e,b])=>({e,...b,er:erguidas(D,e)})).sort((a,b)=>(b.q>b.er)-(a.q>a.er)||b.er-a.er||b.q-a.q);
const titulo=(D,L)=>L.filter(a=>D.sys?.g?.[a[0]]).at(-1)?.[5]||'Jogador iniciante';

// bits caindo no fundo: leve, poucas vezes por segundo, parado com movimento reduzido
(()=>{const c=document.createElement('canvas');c.id='bits';c.setAttribute('aria-hidden','true');document.body.prepend(c);const x=c.getContext('2d');let G=[],w,h,l=0;
 const R=()=>Math.random(),novo=(i,ini)=>({x:i*22+4,y:ini?R()*h:-R()*h*.6,v:5+R()*9,n:4+Math.floor(R()*9),b:Array.from({length:13},()=>R()<.5?'0':'1')});
 const tam=()=>{const s=1;w=innerWidth;h=innerHeight;c.width=w*s;c.height=h*s;x.setTransform(s,0,0,s,0,0);G=Array.from({length:Math.ceil(w/22)},(_,i)=>novo(i,1));des()};
 const des=()=>{x.clearRect(0,0,w,h);x.font='13px ui-monospace,Menlo,monospace';for(const g of G)for(let k=0;k<g.n;k++){x.fillStyle=k?`rgba(34,224,107,${(.30*(1-k/g.n)).toFixed(3)})`:'rgba(190,255,214,.55)';x.fillText(g.b[k],g.x,g.y-k*16)}};
 const passo=t=>{if(t-l>150&&!still.matches&&!document.hidden&&!document.querySelector('.play')){l=t;G.forEach((g,i)=>{g.y+=g.v;if(R()<.1)g.b[Math.floor(R()*13)]=R()<.5?'0':'1';if(g.y-g.n*16>h)G[i]=novo(i)});des()}requestAnimationFrame(passo)};
 addEventListener('resize',()=>{if(innerWidth!==w||innerHeight>h)tam()});tam();requestAnimationFrame(passo)})();
