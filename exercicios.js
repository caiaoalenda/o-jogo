// Figuras: cada pose guarda quadril (p), ângulo do tronco (t), mão (w, ou r relativo ao ombro) e tornozelo (a).
// Cotovelo e joelho são calculados, assim os membros nunca mudam de tamanho.
const rad=d=>d*Math.PI/180;
const line=(ax,ay,g,o)=>({p:[ax+57*Math.cos(rad(g)),ay-57*Math.sin(rad(g))],t:g,a:[ax,ay],...o});
const knee=(kx,ky,g,o)=>({p:[kx+29*Math.cos(rad(g)),ky-29*Math.sin(rad(g))],t:g,K:[kx,ky],a:[kx-27,ky-9],f:[-7,-6],...o});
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
salto:{s:[{p:[72,106],t:54,r:[-20,30],a:[100,134]},{p:[100,64],t:89,r:[6,-38],a:[98,120],f:[5,8]}]},
afundo:{s:[{p:[104,77],t:90,r:[12,30],a:[108,134],a2:[104,134]},{p:[88,106],t:86,r:[14,28],a:[108,134],a2:[46,127],f2:[3,7]}]},
bulgaro:{s:[{p:[98,82],t:84,r:[12,30],a:[112,134],a2:[44,99],f2:[-8,3]},{p:[92,107],t:78,r:[14,28],a:[112,134],a2:[44,99],f2:[-8,3]}],box:[18,106,38]},
ponte:{s:[{p:[102,128],t:180,n:180,w:[101,134],a:[126,134]},{p:[98,110],t:205,n:180,w:[101,134],a:[126,134]}]},
ponte1:{s:[{p:[102,128],t:180,n:180,w:[101,134],a:[126,134],a2:[146,92]},{p:[98,110],t:205,n:180,w:[101,134],a:[126,134],a2:[146,78]}]},
w:{s:[{p:[80,130],t:0,w:[162,128],a:[23,131],f:[-9,2],e:1},{p:[80,130],t:9,w:[124,105],a:[23,131],f:[-9,2],e:1}]},
superman:{s:[{p:[80,130],t:0,w:[162,130],a:[23,131],f:[-9,2],e:1},{p:[80,130],t:15,w:[158,102],a:[26,114],f:[-9,-2],e:1},{p:[80,130],t:15,w:[122,100],a:[26,114],f:[-9,-2],e:1}]},
remada:{s:[{p:[78,86],t:26,w:[118,108],a:[92,134]},{p:[78,86],t:26,w:[98,90],a:[92,134]}],bag:1},
inseto:{s:[{p:[102,128],t:180,w:[60,87],w2:[60,87],a:[131,99],a2:[131,99],f:[4,-8]},{p:[102,128],t:180,w:[24,109],w2:[60,87],a:[156,116],a2:[131,99],f:[4,-8]}]},
cachorro:{s:[four,{...four,a:[20,96],w2:[158,86]}]},
pranchaj:{s:[knee(62,130,13,{w:[148,133]}),knee(62,130,15,{w:[148,133]})]},
prancha:{s:[line(38,127,8.5,{w:[153,133],...T1}),line(38,127,10,{w:[153,133],...T1})]},
escalador:{s:[line(38,127,20,{w:[134,134],a2:[38,127],...T1}),line(38,127,20,{w:[134,134],a2:[92,124],...T1})]},
marcha:{s:[{p:[100,77],t:90,r:[-12,30],r2:[24,14],a:[100,134],a2:[100,134]},{p:[100,77],t:90,r:[24,14],r2:[-12,30],a:[100,134],a2:[118,104]}]},
soco:{s:[{p:[96,82],t:84,r:[16,2],r2:[18,4],a:[112,134],a2:[78,134]},{p:[98,82],t:80,r:[41,0],r2:[18,4],a:[112,134],a2:[78,134]}]},
minhoca:{s:[{p:[56,77],t:90,r:[6,40],a:[58,133]},{p:[50,78],t:-58,w:[90,134],a:[58,133],n:-80},line(58,130,22,{w:[153,134]})]},
abraco:{s:[{p:[100,77],t:90,r:[8,36],a:[100,134],a2:[100,134]},{p:[100,77],t:88,r:[19,36],a:[100,134],a2:[105,90]}]},
panturrilha:{s:[{p:[98,79],t:78,w:[152,52],a:[112,134],a2:[72,134]},{p:[106,83],t:72,w:[152,52],a:[112,134],a2:[66,134]}],wall:155},
crianca:{s:[{p:[62,106],t:-10,w:[144,132],a:[50,131],f:[-9,2],n:-20},{p:[60,108],t:-12,w:[142,132],a:[50,131],f:[-9,2],n:-20}]},
quadril:{s:[{p:[92,104],t:90,r:[14,28],a:[122,134],a2:[46,130],f2:[-9,2]},{p:[101,106],t:94,r:[8,30],a:[122,134],a2:[46,130],f2:[-9,2]}]},
bracos:{s:[{p:[100,77],t:90,r:[2,-40],a:[100,134]},{p:[100,77],t:90,r:[39,-6],a:[100,134]},{p:[100,77],t:90,r:[4,40],a:[100,134]}]},
coice:{s:[{p:[112,77],t:88,w:[152,54],a:[112,134],a2:[112,134]},{p:[112,78],t:82,w:[152,54],a:[112,134],a2:[76,122],f2:[3,8]}],wall:155},
cotov:{s:[{p:[80,79],t:93,r:[14,14],a:[98,134]},{p:[86,78],t:87,r:[8,14],a:[98,134]}],wall:52},
pranchap:{s:[line(91,133,70,{w:[152,27]}),line(91,133,69,{w:[152,28]})],wall:155},
calc:{s:[{p:[100,77],t:90,r:[8,36],a:[100,134],a2:[100,134]},{p:[100,77],t:89,r:[10,34],a:[100,134],a2:[74,103],f2:[-3,9]}]},
ponta:{s:[{p:[100,77],t:90,r:[4,40],a:[100,134]},{p:[101,69],t:90,r:[4,40],a:[101,126],f:[8,8]}]},
pescoco:{s:[{p:[100,77],t:90,n:90,r:[4,40],a:[100,134]},{p:[100,77],t:90,n:52,r:[4,40],a:[100,134]}]},
dobra:{s:[{p:[98,77],t:90,r:[2,36],a:[98,134]},{p:[78,82],t:22,r:[4,38],a:[98,134]}]}
};
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k;
function solve(q){
 const s=[q.p[0]+42*Math.cos(rad(q.t)),q.p[1]-42*Math.sin(rad(q.t))],n=q.n??q.t,h=[s[0]+15*Math.cos(rad(n)),s[1]-15*Math.sin(rad(n))];
 const ik=(o,z,L,g)=>{let x=z[0]-o[0],y=z[1]-o[1],d=Math.hypot(x,y)||.01;if(d>2*L-.1){x*=(2*L-.1)/d;y*=(2*L-.1)/d;d=2*L-.1}const u=Math.sqrt(L*L-d*d/4)*g;return[[o[0]+x/2+y/d*u,o[1]+y/2-x/d*u],[o[0]+x,o[1]+y]]};
 const hand=(w,r)=>ik(s,r?[s[0]+r[0],s[1]+r[1]]:w,21,q.e??-1);
 const o={s,h,p:q.p,c:q.c||0,arm:hand(q.w,q.r),leg:q.K?[q.K,q.a]:ik(q.p,q.a,28.6,1),f:q.f||[9,1]};
 if(q.w2||q.r2)o.arm2=hand(q.w2,q.r2);if(q.a2)o.leg2=ik(q.p,q.a2,28.6,1);o.f2=q.f2||q.f||[9,1];return o}
function mix(a,b,k){const o={};for(const i in a)o[i]=i in b?lerp(a[i],b[i],k):a[i];for(const i in b)if(!(i in a))o[i]=b[i];return o}
// a sombra: palitinho preto com contorno verde e olhos acesos. O rastro claro mostra de onde o movimento sai,
// e a parte do corpo que trabalha acende. O tamanho da aura vem do rank (data-r no body).
const FOCO={push:'b',pull:'b',squat:'p',hinge:'p',cardio:'p',core:'t',core2:'t'},FOCOX={coice:'p',cotov:'b',pranchap:'t',calc:'p',ponta:'p',pescoco:'t',minhoca:'t',soco:'b',pike:'b',abraco:'p',panturrilha:'p',crianca:'t',quadril:'p',bracos:'b',dobra:'p'};
const foco=id=>FOCOX[id]||FOCO[Object.keys(LAD).find(k=>LAD[k].some(e=>(EX[e].f||e)===id))]||'t';
function draw(id,k){
 const F=FIG[id],n=F.s.length-1,em=k=>{const x=Math.min(k*n,n-1e-6),i=Math.floor(x);return solve(mix({n:F.s[i].t,...F.s[i]},{n:F.s[i+1].t,...F.s[i+1]},x-i))},z=em(k),z0=em(0);
 const f=v=>v[0].toFixed(1)+' '+v[1].toFixed(1),L=(...v)=>'M'+v.map(f).join('L'),pe=(a,v)=>[a[0]+v[0],a[1]+v[1]],P=(d,c,w=7)=>`<path d="${d}" class="${c}" stroke-width="${w}"/>`;
 const tor=z=>{const q=Math.atan2(z.p[1]-z.s[1],z.s[0]-z.p[0]);return`M${f(z.p)}Q${((z.p[0]+z.s[0])/2-Math.sin(q)*z.c*2).toFixed(1)} ${((z.p[1]+z.s[1])/2-Math.cos(q)*z.c*2).toFixed(1)} ${f(z.s)}L${f(z.h)}`};
 const perna=(z,l,v)=>L(z.p,...l,pe(l[1],v)),b=F.box,w=z.arm[1],fc=foco(id);
 const frente=perna(z,z.leg,z.f)+tor(z),br=L(z.s,...z.arm),tras=(z.leg2?perna(z,z.leg2,z.f2):'')+(z.arm2?L(z.s,...z.arm2):''),bola=(r,c)=>`<circle cx="${z.h[0].toFixed(1)}" cy="${z.h[1].toFixed(1)}" r="${r}" class="${c}"/>`;
 const lu=Math.hypot(z.h[0]-z.s[0],z.h[1]-z.s[1])||1,u=[(z.h[0]-z.s[0])/lu,(z.h[1]-z.s[1])/lu],v=[-u[1],u[0]],olho=(a,l)=>`M${f([z.h[0]+v[0]*a+u[0]*2.6,z.h[1]+v[1]*a+u[1]*2.6])}L${f([z.h[0]+v[0]*(a+l)+u[0]*.9,z.h[1]+v[1]*(a+l)+u[1]*.9])}`;
 return P('M4 141.500H196','ob',2)+(F.wall?P(`M${F.wall+3} -12V140`,'ob',6):'')+(b?P(`M${b[0]} ${b[1]+1}h${b[2]}M${b[0]+4} ${b[1]}V139M${b[0]+b[2]-4} ${b[1]}V139`,'ob',5):'')
 +`<g class="ras">${P(perna(z0,z0.leg,z0.f)+tor(z0)+L(z0.s,...z0.arm),'rs',5)}<circle cx="${z0.h[0].toFixed(1)}" cy="${z0.h[1].toFixed(1)}" r="8.500" class="rb"/></g>`
 +`<g class="aur">${P(frente+br+tras,'a3',24)}${P(frente+br+tras,'a4',16)}${bola(16,'ab')}</g>`
 +(tras?P(tras,'ct tr',9.5)+P(tras,'pt',6.5):'')+(F.bag?`<rect x="${(w[0]-10).toFixed(1)}" y="${w[1].toFixed(1)}" width="20" height="23" rx="5" class="bg"/>`:'')
 +P(frente+br,'ct',10.5)+bola(11.2,'cc')+P(frente+br,'pt',7)+bola(9.5,'cb')+P(br,'ct',9)+P(br,'pt',6.5)
 +P(fc==='b'?br:fc==='p'?L(z.p,...z.leg):tor(z).split('L')[0],'fo',2.6)+P(olho(.2,1.9)+olho(5,1.7),'ol',2)}
const fig=(id,on)=>`<svg class="fig ${on?'gr':''}" viewBox="0 -22 200 168" role="img" aria-label="Sombra mostrando: ${EX[id]?.n||'movimento'}" data-fig="${EX[id]?.f||id}">${draw(EX[id]?.f||id,.999)}</svg>`;
const still=matchMedia('(prefers-reduced-motion:reduce)');
let lastF=0;(function loop(t){if(t-lastF>40&&!still.matches){lastF=t;const k=(1-Math.cos(t/1000*Math.PI/1.7))/2;for(const e of document.querySelectorAll('[data-fig]')){const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)e.innerHTML=draw(e.dataset.fig,k)}}requestAnimationFrame(loop)})(0);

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
meio:{n:'Meio agachamento',f:'agachar',m:'r',v:4,r:[10,15],c:['Desça só até onde estiver confortável','Joelhos na direção das pontas dos pés','Se precisar, apoie a mão na parede']},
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
