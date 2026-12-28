// Perguntas e regras do plano
const DN=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],DL=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const today=()=>iso(new Date());
const br=s=>pd(s).toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','');
const RED=['coracao','peito','tontura','remedio','gestante','diabetes','outra'];
const alertaCerv=p=>(p.dor||[]).includes('cervical')&&(p.cerv||[]).length>0;
const isRed=p=>(p.saude||[]).some(x=>RED.includes(x))||alertaCerv(p);
const locked=p=>isRed(p)&&p.liberado!=='sim';

const Q=[
{id:'nome',k:'text',q:'Como você quer ser chamado?',w:'O app é seu, então fala com você pelo nome.',max:30},
{id:'saude',k:'many',q:'Alguma destas frases vale para você?',w:'É a triagem que se faz antes de qualquer treino, baseada no questionário PAR-Q. Marque tudo o que for verdade.',none:'Nenhuma delas',o:[['coracao','Um médico já disse que tenho problema de coração'],['peito','Sinto dor no peito, parado ou em atividade'],['tontura','Tenho tontura forte ou já desmaiei'],['remedio','Tomo remédio para pressão ou coração'],['articular','Tenho problema em osso ou articulação'],['diabetes','Tenho diabetes'],['rim','Tenho doença nos rins'],['gestante','Estou grávida ou tive bebê há pouco tempo'],['outra','Sei de outro motivo para não treinar']]},
{id:'dor',k:'many',q:'Alguma parte do corpo dói quando você se mexe?',w:'Eu tiro os exercícios que forçam essa região e troco por versões mais leves.',none:'Nada dói',o:[['joelho','Joelho'],['ombro','Ombro'],['punho','Punho'],['lombar','Lombar'],['cervical','Cervical (pescoço)']]},
{id:'cerv',k:'many',q:'Junto com a dor no pescoço, você tem algum destes sinais?',w:'São sinais de alerta. Com qualquer um deles, passe por um médico antes de treinar. Se houver perda de força, dificuldade para andar ou se a dor veio de queda ou batida, procure um pronto atendimento agora.',none:'Nenhum deles',if:p=>(p.dor||[]).includes('cervical'),o:[['braco','Dor que desce para o braço, formigamento ou dormência'],['forca','Perda de força, mãos desajeitadas ou dificuldade para andar'],['cabeca','Tontura, visão dupla, desmaio ou dor de cabeça muito forte'],['batida','A dor começou depois de queda, batida ou acidente'],['febre','Febre, mal-estar ou perda de peso sem motivo']]},
{id:'liberado',k:'one',q:'Um médico já liberou você para treinar?',w:'Pelo que você marcou, os treinos só abrem com essa liberação. O resto do app funciona normalmente.',if:isRed,o:[['sim','Sim, estou liberado'],['nao','Ainda não']]},
{id:'sexo',k:'one',q:'Qual é o seu sexo biológico?',w:'A fórmula que estima seu gasto de energia usa esse dado.',o:[['m','Masculino'],['f','Feminino']]},
{id:'idade',k:'num',q:'Quantos anos você tem?',w:'A idade muda o gasto de energia e o ritmo inicial.',u:'anos',lo:18,hi:95},
{id:'altura',k:'num',q:'Qual é a sua altura?',w:'Entra no cálculo de energia e proteína.',u:'cm',lo:120,hi:230},
{id:'peso',k:'num',q:'Quanto você pesa hoje?',w:'É o ponto de partida do seu gráfico. Um valor aproximado já serve.',u:'kg',lo:30,hi:300,dec:1},
{id:'meta',k:'one',q:'O que você mais quer nestes 30 dias?',w:'Define o descanso entre as séries e o ajuste da alimentação.',o:[['gordura','Perder gordura','Mantendo os músculos'],['massa','Ganhar músculo e força'],['folego','Ter mais fôlego e disposição'],['mente','Cuidar da mente','Menos estresse, mais ânimo']]},
{id:'tempo_parado',k:'one',q:'Como está sua atividade física hoje?',w:'Quem está parado começa com menos volume, para o corpo se adaptar.',o:[['parado','Parado há mais de 3 meses'],['pouco','Me exercito de vez em quando'],['ativo','Treino toda semana']]},
{id:'flex',k:'one',q:'Quantas flexões completas você faz seguidas?',w:'Chute honesto. Serve para escolher a versão certa da flexão.',o:[['0','Nenhuma ainda'],['1','De 1 a 5'],['2','De 6 a 15'],['3','Mais de 15']]},
{id:'perna',k:'one',q:'E levantar de uma cadeira sem usar as mãos?',w:'Mostra a força das pernas e define o agachamento inicial.',o:[['0','É difícil para mim'],['1','Faço umas 10 vezes'],['2','Faço 20 ou mais']]},
{id:'prancha',k:'one',q:'Quanto tempo você aguenta na prancha?',w:'Define o exercício de abdômen. Se nunca fez, marque a primeira.',o:[['0','Menos de 20 segundos'],['1','De 20 a 45 segundos'],['2','Mais de 45 segundos']]},
{id:'dias',k:'days',q:'Em que dias da semana dá para treinar de verdade?',w:'Escolha pela sua rotina real. De 2 a 6 dias, e um dia de folga entre os treinos ajuda no começo.'},
{id:'min',k:'one',q:'Quanto tempo você tem por treino?',w:'Séries, descansos, aquecimento e alongamento são calculados para caber nesse tempo.',o:[['15','15 minutos'],['20','20 minutos'],['30','30 minutos'],['45','45 minutos']]},
{id:'casa',k:'many',q:'O que você tem em casa?',w:'Não precisa de equipamento. Isso só abre mais opções de exercício.',none:'Só o chão e a parede',o:[['cadeira','Cadeira firme, sem rodinhas'],['mochila','Mochila que dá para encher']]},
{id:'salto',k:'one',q:'Dá para pular sem incomodar ninguém?',w:'Se não der, o treino inteiro fica silencioso.',o:[['nao','Melhor sem pulo'],['sim','Pode pular']]},
{id:'rotina',k:'one',q:'Como é o seu dia fora do treino?',w:'O movimento do dia a dia pesa muito no gasto de energia.',o:[['0','Quase sempre sentado'],['1','Um pouco de cada'],['2','Em pé ou andando bastante']]},
{id:'sono',k:'one',q:'Quantas horas você costuma dormir?',w:'O sono afeta recuperação, fome e humor. Pode virar uma das suas metas.',o:[['5','Menos de 6'],['6','De 6 a 7'],['8','7 ou mais']]},
{id:'estresse',k:'one',q:'Como anda sua cabeça nas últimas semanas?',w:'O app acompanha seu humor antes e depois do treino.',o:[['ok','Tranquila'],['medio','Meio cansada'],['alto','Bem sobrecarregada']]},
{id:'comida',k:'one',q:'Como você come?',w:'As sugestões de refeição respeitam isso.',o:[['tudo','Como de tudo'],['veg','Vegetariano'],['vegan','Vegano']]},
{id:'lac',k:'one',q:'Leite e derivados caem bem?',w:'Se não, eu tiro das sugestões.',if:p=>p.comida!=='vegan',o:[['sim','Sim'],['nao','Não, evito']]},
{id:'refs',k:'one',q:'Quantas refeições você faz por dia?',w:'A proteína do dia é dividida entre elas.',o:[['2','2'],['3','3'],['4','4 ou mais']]},
{id:'trava',k:'one',q:'O que mais atrapalha sua alimentação?',w:'Vira o seu hábito principal, semana a semana.',o:[['doce','Doces e beliscos'],['refri','Refrigerante e bebidas'],['pedido','Delivery e lanches prontos'],['pular','Pulo refeições e depois exagero'],['nada','Nada disso']]},
{id:'cal',k:'one',q:'Quer ver números de calorias?',w:'Para algumas pessoas ajuda, para outras gera ansiedade. O plano funciona dos dois jeitos.',o:[['sim','Quero ver'],['nao','Prefiro só as porções']]},
{id:'motivo',k:'area',q:'Por que você quer mudar agora?',w:'Escreva com as suas palavras. Mostro essa frase nos dias difíceis. Pode deixar em branco.',opt:1,max:240},
{id:'inicio',k:'one',q:'Quando começa o dia 1?',w:'Os 30 dias contam a partir daí.',o:[['0','Hoje'],['1','Amanhã'],['s','Na próxima segunda']]}
];

const has=(p,x)=>(p.casa||[]).includes(x),hurts=(p,x)=>(p.dor||[]).includes(x);
function ladder(p,s){let L=LAD[s].filter(e=>!EX[e].q||has(p,EX[e].q));
 if(s==='squat'&&hurts(p,'joelho'))L=L.filter(e=>['sentar','meio'].includes(e));
 if(s==='push'&&(hurts(p,'ombro')||hurts(p,'punho')))L=L.filter(e=>['parede','inclinada'].includes(e));
 if(s==='pull'&&hurts(p,'lombar'))L=['w'];
 if(s==='hinge'&&(hurts(p,'lombar')||hurts(p,'joelho')))L=['ponte','pontep'];
 if(s==='core'&&(hurts(p,'ombro')||hurts(p,'lombar')))L=['pranchaj'];
 if(s==='core'&&hurts(p,'punho'))L=['pranchaj','prancha'];
 if(s==='core2'&&hurts(p,'punho'))L=['inseto'];
 if(s==='cardio'){L=['marcha','soco'];if(!hurts(p,'punho')&&!hurts(p,'lombar')&&!hurts(p,'ombro'))L.push('minhoca');if(p.salto==='sim'&&!hurts(p,'joelho')&&!hurts(p,'lombar')&&p.tempo_parado==='ativo')L.push('salto')}
 return hurts(p,'cervical')?ladCerv(p,s,L):L}
// dor na cervical: sai o que segura a cabeça contra a gravidade por muito tempo, apoia peso perto do pescoço ou dá tranco.
// Entram versões em pé ou na parede, para o treino seguir completo
function ladCerv(p,s,L){
 if(s==='push')return L.filter(e=>['parede','inclinada','joelhos'].includes(e));
 if(s==='hinge')return hurts(p,'lombar')?['coice']:['coice','dobraf'];
 if(s==='pull')return has(p,'mochila')&&!hurts(p,'lombar')&&!hurts(p,'ombro')?['cotov','remada']:['cotov'];
 if(s==='core')return['pranchap','pranchaj'];
 if(s==='cardio')return hurts(p,'joelho')?['marcha','ponta']:['marcha','calc','ponta'];
 return L}
function startProg(p){const f=+p.flex,g=+p.perna,c=+p.prancha,easy=p.idade>=60||p.tempo_parado==='parado';
 const want={push:['parede','joelhos','flexao','pausa'][f],squat:['sentar','agachar','agpausa'][g],hinge:g>1&&!easy?'pontep':'ponte',pull:f>1?'superman':'w',core:['pranchaj','prancha','escalador'][c]};
 if(f===0&&p.tempo_parado!=='parado')want.push='inclinada';if(easy&&want.squat==='agpausa')want.squat='agachar';if(easy&&want.core==='escalador')want.core='prancha';
 const o={};for(const s in want){const L=ladder(p,s),i=LAD[s].indexOf(want[s]);let l=0;L.forEach((e,j)=>{if(LAD[s].indexOf(e)<=i)l=j});if(hurts(p,'cervical')&&!['push','squat'].includes(s))l=s==='core'&&c>0&&!easy?1:0;o[s]={l,a:0}}return o}
const WK=[{n:'Adaptar',d:'Aprender os movimentos e criar o costume',a:0,rir:4},{n:'Firmar',d:'Mais séries, mesma técnica',a:2,rir:3},{n:'Crescer',d:'Mais repetições por série',a:3,rir:2},{n:'Consolidar',d:'Seu melhor volume do mês',a:4,rir:2}];
const week=i=>Math.min(3,Math.floor(i/7));
function kind(p,i){const d=pd(add(p.start,i)).getDay();if(!p.dias.includes(d))return'rest';const n=p.dias.length;
 let g=0,w=0;for(let j=0;j<i;j++)if(p.dias.includes(pd(add(p.start,j)).getDay())){g++;if(week(j)===week(i)&&i<28)w++}
 if(n<=3)return g%2?'FB':'FA';if(n===6&&w===5)return'C';return g%2?'L':'U'}
const KN={FA:'Corpo todo A',FB:'Corpo todo B',U:'Braços, costas e abdômen',L:'Pernas, glúteos e abdômen',C:'Fôlego e mobilidade',rest:'Recuperação'};
const SL={FA:['squat','push','pull','core','hinge','cardio'],FB:['hinge','push','pull','squat','core2','cardio'],U:['push','pull','core','pushB','core2','pullB'],L:['squat','hinge','core2','cardio','squatB','core'],C:['cardio','core2','cardio1','cardio2']};
const setT=(x)=>x.m==='t'?x.q:x.q*x.v*(x.lado?2:1);
const mob={w:['marcha','bracos','abraco','dobra','agachar'],c:['crianca','quadril','panturrilha']};
function session(p,prog,i,light){const k=kind(p,i),w=week(i),M=+p.min,T={k,i,w,name:KN[k],walk:[15,20,25,30][w]};
 let W=mob.w.slice(0,M<=15?3:M<=20?4:5),C=mob.c.slice(0,M<=20?2:3);
 if(hurts(p,'joelho')){W=W.filter(x=>x!=='agachar');C=C.filter(x=>x!=='quadril')}if(hurts(p,'cervical'))W=W.map(x=>x==='bracos'?'pescoco':x);if(hurts(p,'ombro'))W=W.filter(x=>x!=='bracos');
 T.warm=W.map(e=>({e,s:40}));T.cool=C.map(e=>({e,s:e==='quadril'?60:40}));T.main=[];
 if(k==='rest'){T.warm=[];T.cool=['panturrilha','quadril','crianca','bracos'].filter(e=>!(e==='quadril'&&hurts(p,'joelho'))&&!(e==='bracos'&&hurts(p,'ombro')&&!hurts(p,'cervical'))).map(e=>({e:e==='bracos'&&hurts(p,'cervical')?'pescoco':e,s:60}));T.min=T.walk+Math.round(T.cool.length*65/60);return T}
 const N={15:3,20:4,30:5,45:6}[M];
 for(const sl of SL[k].slice(0,N)){const s=sl.replace(/[B\d]$/,m=>sl==='core2'?m:''),L=ladder(p,s);let g=prog[s]||{l:0,a:0},l;
  if(s==='core2'||s==='cardio')l=(i+(+sl.slice(-1)||0)*(s==='cardio'?1:0))%L.length;else l=Math.min(g.l,L.length-1);
  if(/B$/.test(sl)){if(L.length>1&&l>0)l--;else continue}
  const e=L[l],E=EX[e],st=E.m==='t'?5:1,[lo,hi]=E.r;let q=lo+(WK[w].a+(g.a||0))*st;q=Math.max(Math.round(lo*.6/st)*st||st,Math.min(hi,q));
  let rest=E.leve?45:M<=15?60:p.meta==='massa'?90:75;
  T.main.push({e,sl:s,b:/B$/.test(sl),m:E.m,v:E.v,lado:E.lado,q,rest,sets:w===0||p.idade>=65&&w<2?2:3})}
 const tot=()=>T.warm.reduce((a,x)=>a+x.s+5,0)+T.cool.reduce((a,x)=>a+x.s+5,0)+T.main.reduce((a,x)=>a+x.sets*(setT(x)+x.rest),0)-(T.main.at(-1)?.rest||0);
 let n=0;while(tot()>M*60+60&&n++<30){const x=[...T.main].sort((a,b)=>b.sets-a.sets||T.main.indexOf(b)-T.main.indexOf(a))[0];if(x.sets>1&&!(x.sets===2&&T.main.length>3))x.sets--;else T.main.pop()}
 const cap=w===0?(p.tempo_parado==='parado'&&M<45&&k!=='C'?2:3):4;n=0;while(n++<30){const x=[...T.main].filter(x=>x.sets<cap).sort((a,b)=>a.sets-b.sets)[0];if(!x)break;x.sets++;if(tot()>M*60+60){x.sets--;break}}
 if(light)T.main.forEach(x=>x.sets=Math.max(1,x.sets-1));
 T.sec=tot();T.min=Math.round(T.sec/60);return T}
const qtxt=x=>x.m==='t'?`${x.q} s`:`${x.q}${x.lado?' por lado':' repetições'}`;

function food(p,peso){const h=p.altura/100,bmi=peso/h/h,tmb=10*peso+6.25*p.altura-5*p.idade+(p.sexo==='m'?5:-161),gasto=tmb*[1.4,1.55,1.7][+p.rotina];
 const ref=24.9*h*h,pp=bmi>30?ref+.25*(peso-ref):peso,teen=p.idade<18,special=(p.saude||[]).some(x=>['rim','gestante','diabetes'].includes(x));
 let adj=0;if(p.meta==='gordura'&&bmi>=21&&!teen)adj=-Math.min(500,gasto*.15);if(p.meta==='massa')adj=gasto*.07;
 const alvo=Math.max(tmb,gasto+adj),prot=pp*(p.meta==='massa'||p.meta==='gordura'?1.6:1.3),r=(x,n)=>Math.round(x/n)*n;
 return{tmb:r(tmb,10),gasto:r(gasto,50),alvo:r(alvo,50),adj:r(alvo-gasto,50),prot:r(prot,5),ref:r(prot/+p.refs,5),teen,special,ajust:bmi>30}}
const HAB={doce:['Coma uma fruta antes de qualquer doce','Deixe doce só para depois do almoço','Tenha um lanche com proteína à tarde','Escolha 2 dias da semana para o doce'],refri:['Troque 1 copo de refrigerante por água','Refrigerante só em uma refeição do dia','Água com gás e limão no lugar do refrigerante','Refrigerante só no fim de semana'],pedido:['Faça uma refeição a mais em casa hoje','Deixe arroz e feijão prontos para 3 dias','Congele 2 marmitas nesta semana','No máximo 1 pedido na semana'],pular:['Coma algo até 2 horas depois de acordar','Faça ao menos 3 refeições no dia','Leve um lanche pronto quando sair','Mantenha horários parecidos todo dia'],nada:['Inclua uma verdura no almoço','Verdura no almoço e no jantar','Feijão ou lentilha todos os dias','Metade do prato com legumes e verduras']};
const HAB2=p=>p.sono!=='8'?['Deite 15 minutos mais cedo','Celular longe da cama','Sem café depois das 15 h','Acorde no mesmo horário todo dia']:p.estresse!=='ok'?['Respire devagar por 3 minutos','10 minutos ao ar livre','Uma pausa sem tela no dia','Anote uma coisa boa do dia']:['Levante da cadeira a cada hora','Ligações sempre em pé ou andando','Escada no lugar do elevador','10 minutos de caminhada após o almoço'];
// tipo: t=come de tudo, v=ovolacto, g=vegano; l=tem leite. p: proteína aproximada em gramas
const MEAL={'Café da manhã':[['2 ovos mexidos, pão francês e uma fruta',17,'v'],['Iogurte natural com aveia e banana',12,'v','l'],['Tapioca com queijo branco e mamão',13,'v','l'],['Cuscuz com 2 ovos e café',16,'v'],['Pão com pasta de amendoim e banana',11,'g'],['Tofu mexido com pão e fruta',15,'g']],
'Almoço':[['Arroz, feijão, frango grelhado e salada',40,'t'],['Arroz, feijão, carne moída e legumes',38,'t'],['Macarrão com atum, tomate e salada',32,'t'],['Arroz, feijão, omelete de 3 ovos e couve',28,'v'],['Arroz, lentilha, tofu grelhado e legumes',25,'g'],['Arroz, feijão, soja refogada e salada',32,'g']],
'Lanche':[['Fruta e um punhado de amendoim',8,'g'],['2 ovos cozidos e uma fruta',13,'v'],['Vitamina de leite com banana e aveia',11,'v','l'],['Grão-de-bico temperado de forno',9,'g'],['Sanduíche de frango desfiado',22,'t']],
'Jantar':[['Sopa de legumes com frango desfiado',30,'t'],['Omelete de 3 ovos com legumes e arroz',23,'v'],['Peixe ou sardinha, batata e salada',30,'t'],['Arroz, feijão, legumes e queijo grelhado',24,'v','l'],['Chili de feijão com soja e arroz',28,'g'],['Sopa de lentilha com legumes e pão',18,'g']]};
const meals=(p,m)=>MEAL[m].filter(x=>(p.comida==='tudo'||p.comida==='veg'&&x[2]!=='t'||x[2]==='g')&&!(x[3]&&(p.lac==='nao'||p.comida==='vegan')));
const PROT=p=>[['Frango cozido, 100 g',31,'t'],['Carne magra grelhada, 100 g',32,'t'],['Atum em lata, escorrido',25,'t'],['Soja texturizada seca, 50 g',25,'g'],['Ovo, 1 unidade',6,'v'],['Leite, 1 copo de 200 ml',6,'v','l'],['Iogurte natural, 1 pote',7,'v','l'],['Lentilha cozida, 100 g',7,'g'],['Feijão, 1 concha cheia',5,'g'],['Amendoim, 30 g',8,'g']].filter(x=>(p.comida==='tudo'||p.comida==='veg'&&x[2]!=='t'||x[2]==='g')&&!(x[3]&&(p.lac==='nao'||p.comida==='vegan')));
const SRC=[['Séries, frequência e treino em casa','Treinar cada grupo muscular ao menos 2 vezes por semana, com cerca de 10 séries semanais como alvo para ganhar músculo. Treinos em casa e com o peso do corpo também dão resultado, e chegar à falha não é obrigatório. Com pouco tempo por treino, seu plano pode ficar abaixo das 10 séries.','American College of Sports Medicine, 2026','https://acsm.org/resistance-training-guidelines-update-2026/'],['Flexão constrói força e músculo','Em 8 semanas, flexões com carga equivalente deram ganhos parecidos com os do supino leve. O estudo é pequeno: 18 homens jovens.','Kikuchi e Nakazato, 2017','https://pmc.ncbi.nlm.nih.gov/articles/PMC5812864'],['Descanso entre séries','Descansar mais de 60 segundos trouxe uma pequena vantagem para o músculo. Acima de 90 segundos não apareceu diferença relevante.','Singer e colegas, 2024','https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full'],['Caminhada e movimento na semana','De 150 a 300 minutos de atividade moderada por semana, mais força em 2 dias ou mais.','Organização Mundial da Saúde, 2020','https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],['Proteína','Os ganhos param de crescer perto de 1,6 g por quilo por dia, em média. Com peso mais alto, o app usa um peso ajustado, que é uma convenção prática.','Morton e colegas, 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/'],['Gasto de energia','Equação de Mifflin-St Jeor, criada com 498 adultos. É uma estimativa, e o seu peso ao longo das semanas mostra o ajuste.','Mifflin e colegas, 1990','https://pubmed.ncbi.nlm.nih.gov/2305711/'],['Treino e humor','Uma revisão de ensaios clínicos liga treino de força e caminhada a menos sintomas depressivos. A certeza da evidência ainda é baixa e isso não substitui tratamento.','Noetel e colegas, BMJ, 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC10870815/'],['Alimentação','Dar preferência a alimentos in natura ou minimamente processados e evitar ultraprocessados.','Guia Alimentar para a População Brasileira, Ministério da Saúde','https://faolex.fao.org/docs/pdf/bra214639.pdf'],['Dor na cervical','Para dor no pescoço sem sinais de alerta, a diretriz indica manter-se ativo e fortalecer pescoço, escápulas e ombros. A lista do que sai e do que entra no treino é uma escolha cautelosa deste app, não um protocolo testado.','Blanpied e colegas, diretriz JOSPT, 2017','https://digitalcommons.uri.edu/pt_facpubs/25'],['Pescoço neutro no treino','Manter cabeça e coluna alinhadas em pranchas, flexões e remadas, e parar quando o cansaço tirar o alinhamento.','Hospital for Special Surgery','https://hss.edu/health-library/move-better/relieve-neck-pain'],['Triagem de saúde','As primeiras perguntas do app seguem o PAR-Q, usado antes de iniciar exercícios.','Versão usada pelo CEPE-USP','https://cepe.usp.br/wp-content/uploads/PARQ-site-CEPE-1.pdf']];
