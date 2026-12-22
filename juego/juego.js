/* Escuadrón Albatros: reglas, controles, dibujo e interfaz. El arte está en arte.js */
{
let W=480,H=270,U=2;
const calma=matchMedia('(prefers-reduced-motion: reduce)').matches,VS=26;
const PC=self.escritorio; /* solo existe en la versión de Windows (escritorio/preload.js) */

/* ============ Sonido sintetizado ============ */
let AC,gE,gM,ruido,sonT={},musT=0,musI=0,sim=false;
function audio(){if(!AC){try{AC=new AudioContext();gE=AC.createGain();gM=AC.createGain();gE.connect(AC.destination);gM.connect(AC.destination);ruido=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null;return}}
  AC.resume();volumen()}
const volumen=()=>{if(AC){gE.gain.value=save.ve/10*.7;gM.gain.value=save.vm/10*.7}};
function tono(f,f2,d,v,ty='square',t=AC.currentTime,sal=gE){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(sal);o.start(t);o.stop(t+d)}
function soplo(f,f2,d,v,t=AC.currentTime,sal=gE){const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruido;s.loop=true;q.type='lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q).connect(g).connect(sal);s.start(t);s.stop(t+d)}
const SND={tiro:[.09,()=>{soplo(3200,700,.06,.07);tono(520,150,.05,.022)}],toque:[.06,()=>tono(900,500,.03,.02)],bum:[.05,()=>{soplo(1500,70,.4,.36);tono(130,38,.3,.2,'triangle')}],
 gran:[.2,()=>{soplo(1100,40,1.3,.7);tono(90,24,1,.45,'triangle')}],oro:[.04,()=>{tono(1050,1050,.05,.06);tono(1570,1570,.12,.05,'square',AC.currentTime+.05)}],
 item:[.1,()=>[523,659,784,1047].forEach((f,i)=>tono(f,f,.12,.07,'square',AC.currentTime+i*.055))],dano:[.1,()=>{soplo(700,90,.25,.4);tono(230,60,.25,.18,'sawtooth')}],
 esp:[.3,()=>{tono(180,920,.4,.12,'sawtooth');soplo(400,4000,.4,.2)}],tonel:[.2,()=>soplo(500,3200,.3,.22)],alarma:[.3,()=>{for(let i=0;i<3;i++)tono(440,620,.28,.12,'sawtooth',AC.currentTime+i*.42)}],
 mueve:[.03,()=>tono(330,330,.03,.04)],clic:[.03,()=>tono(420,640,.06,.06)],no:[.1,()=>tono(160,110,.15,.08)],gana:[1,()=>[523,523,523,698,880,784,1047].forEach((f,i)=>tono(f,f,.22,.1,'square',AC.currentTime+i*.13))]};
function son(k){if(!AC||sim||!save.ve)return;const n=AC.currentTime,s=SND[k];if(n-(sonT[k]||-9)<s[0])return;sonT[k]=n;s[1]()}
const BAJO=[41,41,44,46,41,41,48,46],MEL=[65,0,68,0,72,70,68,0,65,0,63,65,0,0,60,0,65,0,68,0,75,72,70,0,72,0,70,68,65,0,0,0],hz=m=>440*2**((m-69)/12);
function musica(){if(!AC||!save.vm||estado==='pausa'||AC.state!=='running')return;const n=AC.currentTime,vu=estado==='juego',J=vu&&G.boss?1:0;if(musT<n)musT=n+.05;
  while(musT<n+.15){const i=musI++,b=BAJO[(i>>3)%8]+J,p=vu?.125:.17,T=musT;
    if(i%2===0)tono(hz(b),hz(b),p*1.6,.09,'triangle',T,gM);if(vu&&i%8===4)soplo(3500,900,.09,.07,T,gM);if(vu&&i%8===0)tono(110,40,.12,.14,'sine',T,gM);
    const m=MEL[(i>>1)%32];if(i%2===0&&m&&(i>>6)%4)tono(hz(m+J),hz(m+J),p*1.7,.026,'square',T,gM);musT+=p}}

/* ============ Partida guardada ============ */
const AV=[{n:'Albatros',t:'Equilibrado. Especial: cohetes guiados',cost:0,rate:1,dmg:1,fan:1,fuel:1,r:3.6},
 {n:'Colibrí',t:'Rápido y chico. Especial: giro de balas',cost:500,rate:1.4,dmg:.9,fan:.55,fuel:.85,r:2.6},
 {n:'Toro',t:'Pesado y resistente. Especial: onda expansiva',cost:1200,rate:.85,dmg:1.35,fan:1.5,fuel:1.4,r:4.6}];
const UP=[['canon','Cañones',S.balaI],['tanque','Estanque',S.can],['esp','Especial',S.rocket],['iman','Imán',S.iman]],MAXU=8;
const nueva=()=>({coins:0,av:0,own:[0],up:{canon:0,tanque:0,esp:0,iman:0},max:1,mis:1,est:{},vm:6,ve:8,tem:1,crt:0});
let save=nueva();
const guardar=()=>{const t=JSON.stringify(save);try{PC?PC.guardar(t):localStorage.setItem('albatros1',t)}catch(e){}};
const cargar=o=>{if(!o||typeof o!=='object')return;const n=nueva();save={...n,...o,up:{...n.up,...o.up}}};
const costo=k=>Math.round(50*1.55**save.up[k]/5)*5;

/* ============ Estado ============ */
let estado='titulo',verAv=0,scroll=0,reloj=0,G=null,shake=0,pare=0;
const P={x:240,y:200,tx:240,ty:200,vx:0,al:0};
const cuad=(n,v=12)=>(reloj*v|0)%n; /* reloj de animación por cuadros */
function nuevoG(m){const a=AV[save.av],mx=Math.round((100+15*save.up.tanque)*a.fuel);
  return{m,t:0,a,map:mapa((m-1)%6),e:[],b:[],eb:[],co:[],it:[],fx:[],ow:olas(m),i:0,prox:1.2,boss:null,bossE:0,fuel:mx,max:mx,oro:0,kills:0,tot:0,pow:Math.min(3,1+(save.up.canon>>1)),
   cd:0,esp:6,espT:14*Math.pow(.95,save.up.esp),ton:0,tonE:0,inv:0,esc:0,canT:0,powT:6,fin:0,gana:false,cola:[],hp:1+.34*(m-1),dmg:10*(1+.24*save.up.canon)*a.dmg,flash:0,muz:0}}
const T={scout:{hp:34,r:8,c:1,f:2.8},fighter:{hp:95,r:9,c:2,f:1.9},kami:{hp:52,r:7,c:2},bomb:{hp:190,r:10,c:3},heavy:{hp:620,r:18,c:9,f:1.5},boat:{hp:220,r:10,c:4,f:2},aa:{hp:170,r:9,c:3,f:2.3}};
const fila=(ty,p,n,g,x)=>Array.from({length:n},(_,i)=>({ty,p,d:i*g,...x}));
/* posiciones en fracción del ancho, para que sirva en cualquier pantalla */
function olas(m){const r=rng(m*991+3),o=[],n=Math.min(20,11+m),rx=()=>.12+r()*.76,lado=()=>r()<.5?-1:1;
  const K=[
   [1,()=>{const x=rx();return[...fila('scout','recto',5,.3,{x}),...fila('scout','recto',5,.3,{x:1-x})]}],
   [1,()=>[...fila('scout','ese',5,.35,{x:.22,a:30}),...fila('scout','ese',5,.35,{x:.78,a:-30})]],
   [1,()=>{const s=lado();return[...fila('scout','cruza',8,.26,{s,y0:36+r()*20}),...fila('fighter','recto',2,.8,{x:rx()})]}],
   [1,()=>{const x=.35+r()*.3;return[0,1,1,2,2,3,3].map((k,i)=>({ty:i&&i<5?'scout':'fighter',p:'recto',d:k*.24,x:x+(i%2?-1:1)*k*.055}))}],
   [1,()=>[...fila('fighter','curva',3,.45,{s:-1}),...fila('fighter','curva',3,.45,{s:1})]],
   [1,()=>{const x=rx();return[{ty:'bomb',p:'recto',d:0,x,v:36},{ty:'scout',p:'recto',d:.6,x,v:36},{ty:'scout',p:'recto',d:.2,x:x-.07,v:36},{ty:'scout',p:'recto',d:.2,x:x+.07,v:36},...fila('scout','ese',4,.35,{x:1-x,a:24})]}],
   [1,()=>[{ty:'boat',p:'mar',d:0},{ty:'aa',p:'mar',d:.3},{ty:'boat',p:'mar',d:1.2},...fila('scout','cruza',5,.3,{s:lado(),y0:50})]],
   [2,()=>[{ty:'heavy',p:'flota',d:0,x:.25+r()*.5,y0:58},...fila('fighter','curva',2,.5,{s:-1}),...fila('fighter','curva',2,.5,{s:1})]],
   [2,()=>Array.from({length:5+Math.min(5,m>>1)},(_,i)=>({ty:'kami',p:'kami',d:i*.45,x:rx()}))],
   [2,()=>[{ty:'aa',p:'mar',d:0},{ty:'aa',p:'mar',d:.5},{ty:'aa',p:'mar',d:1},{ty:'boat',p:'mar',d:.7},...fila('fighter','ese',4,.45,{x:.5,a:70})]],
   [3,()=>[{ty:'heavy',p:'flota',d:0,x:.24,y0:50},{ty:'heavy',p:'flota',d:.4,x:.76,y0:66},...fila('scout','recto',5,.3,{x:.5})]],
   [3,()=>[...fila('fighter','cruza',5,.36,{s:-1,y0:34}),...fila('fighter','cruza',5,.36,{s:1,y0:74})]],
   [4,()=>[...[.2,.5,.8].map((x,i)=>({ty:'bomb',p:'recto',d:i*.3,x,v:46})),...fila('kami','kami',4,.6,{x:rx()})]]
  ].filter(k=>k[0]<=m).map(k=>k[1]);let u=-1;
  for(let i=0;i<n;i++){let k=i<2&&m<3?i:r()*K.length|0;if(k===u)k=(k+1)%K.length;u=k;o.push(K[k]())}return o}
/* convierte la posición en pantalla a la del mapa, que puede ir centrado */
const mx0=()=>(MW-W)>>1;
function crea(q){const e={...q};if(q.p==='mar'){const ti=q.ty==='aa',[w,h]=ti?[22,22]:[18,46];let ok=0;for(let i=0;i<60&&!ok;i++){e.x=20+Math.random()*(W-40);ok=G.map.libre(e.x+mx0(),-34-scroll,w,h,ti)}if(!ok){e.ty='fighter';e.p='recto'}}
  else e.x=(q.x||0)*W;
  const t=T[e.ty];Object.assign(e,{hp:t.hp*G.hp,r:t.r,t:0,x0:e.x,y:-34,an:Math.PI/2,ca:0,f:(t.f||0)*rnd(.5,1.1),h:0,v:q.v||(e.ty==='scout'?60:53)});e.mx=e.hp;
  if(e.p==='kami')e.v=0;if(e.p==='cruza')e.x=e.s<0?-30:W+30;G.e.push(e);if(e.ty!=='bomb')G.tot++}
const giro=(a,b)=>{let d=(b-a)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
const haciaP=(x,y)=>Math.atan2(P.y-y,P.x-x);
const VUELO={recto(e){e.y=-24+e.v*e.t},ese(e){e.y=-24+e.v*e.t;e.x=e.x0+e.a*Math.sin(e.t*1.7)},
 cruza(e){const k=e.v*1.9*e.t-30;e.x=e.s<0?k:W-k;e.y=e.y0+Math.sin(e.t*1.6)*20+e.t*7},
 curva(e){const k=e.t*.62;e.x=W/2+e.s*(W*.4*Math.cos(k*1.25));e.y=-24+Math.sin(Math.min(k,Math.PI)*.95)*H*.55-(k>2.6?(k-2.6)*90:0)},
 flota(e){const k=clamp(e.t/2.2,0,1);e.y=-34+(e.y0+34)*(1-(1-k)**3)+(e.t>11?(e.t-11)**2*34:0);e.x=e.x0+Math.sin(e.t*.8)*26;e.fijo=1},
 mar(e){e.y=-34+VS*e.t;e.fijo=1;e.ca=giro(0,e.ca+clamp(giro(e.ca,haciaP(e.x,e.y)),-.05,.05))},
 kami(e,dt){if(e.t<.9){e.y=-24+42*e.t;e.ang=haciaP(e.x,e.y)}else{e.v=Math.min(185,e.v+240*dt);e.ang+=clamp(giro(e.ang,haciaP(e.x,e.y)),-.5*dt,.5*dt);e.x+=Math.cos(e.ang)*e.v*dt;e.y+=Math.sin(e.ang)*e.v*dt}}};
const bala=(x,y,a,v=70,big=0)=>{if(G.eb.length<260)G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,big,t:0})};
const vel=()=>68+Math.min(55,G.m*5);

/* Jefes. an: cuadro en que vuelan; box: cajas [x,y,medio ancho,medio alto]; tur: torretas */
const BOSS={fort:{n:'Fortaleza aérea',hp:5200,y:58,an:Math.PI,am:.26,box:[[0,0,9,40],[0,6,66,11],[0,-36,26,6]],tur:[[-36,-1],[36,-1],[0,-20]]},
 ship:{n:'Acorazado',hp:5800,y:46,an:Math.PI/2,am:.2,box:[[0,0,82,20]],tur:[[-62,0],[-46,0],[42,0],[60,0]]},
 zep:{n:'Zepelín blindado',hp:6200,y:54,an:Math.PI/2,am:.24,box:[[4,0,70,24]],tur:[[-46,17],[-14,26],[22,26],[52,17]]}};
function jefe(){const k=MIS[(G.m-1)%6].boss,b=BOSS[k];G.boss={k,b,hp:b.hp*G.hp*(1+.1*Math.min(5,G.m)),x:W/2,y:-80,t:0,h:0,f:2,n:0,tur:b.tur.map(q=>({dx:q[0],dy:q[1],hp:330*G.hp,h:0,an:Math.PI/2}))};G.boss.mx=G.boss.hp}
function actJefe(B,dt){B.t+=dt;B.h-=dt;const q=clamp(B.t/3,0,1),an=B.b.box[0][2]>40?80:66;B.y=-80+(B.b.y+80)*(1-(1-q)**3);B.x=W/2+Math.sin(Math.max(0,B.t-3)*.5)*W*B.b.am;
  if(B.muere){B.muere-=dt;if(rnd()<dt*13)explo(B.x+rnd(-an,an),B.y+rnd(-22,22),pare2(rnd()));
    if(B.muere<=0){explo(B.x,B.y,3);explo(B.x-44,B.y+8,3);explo(B.x+44,B.y-8,3);son('gran');temblor(9);G.flash=.12;for(let i=0;i<34+G.m*4;i++)moneda(B.x+rnd(-an,an),B.y+rnd(-20,20));G.boss=null;ganar()}return}
  if(B.t<2.8)return;for(const t of B.tur)if(t.hp>0){t.h-=dt;t.an+=clamp(giro(t.an,haciaP(B.x+t.dx,B.y+t.dy)),-2*dt,2*dt)}
  B.f-=dt;if(B.f<=0){const viv=B.tur.filter(t=>t.hp>0),fase=B.hp<B.mx*.35?2:B.hp<B.mx*.7?1:0,v=vel(),n=B.n++%4,vale=()=>G.boss===B&&!B.muere;
    if(n<2&&viv.length){viv.forEach((t,i)=>{for(let j=0;j<3+fase;j++)G.cola.push([i*.16+j*.15,()=>{if(t.hp>0&&vale())bala(B.x+t.dx+Math.cos(t.an)*9,B.y+t.dy+Math.sin(t.an)*9,t.an,v*1.15)}])});B.f=2.1-fase*.25}
    else if(n<3){const k=11+fase*2;for(let r=0;r<2+(fase>1);r++)G.cola.push([r*.42,()=>{if(vale())for(let i=0;i<k;i++)bala(B.x,B.y+18,Math.PI/2+(i-(k-1)/2+(r%2)*.5)*.23,v*.85,1)}]);B.f=2.5-fase*.3}
    else if(fase&&B.k!=='ship'){for(let i=0;i<28+fase*8;i++)G.cola.push([i*.07,()=>{if(vale())for(const s of[0,Math.PI])bala(B.x,B.y,i*.47+s,v*.75)}]);B.f=3.4}
    else{for(let i=0;i<3+fase;i++)G.cola.push([i*.4,()=>G.boss&&crea(B.k==='fort'&&i===1?{ty:'bomb',p:'recto',x:rnd(.1,.9),v:44}:{ty:'kami',p:'kami',x:rnd(.1,.9)})]);B.f=2.8}}}
const pare2=k=>k<.4?1:2;

/* Efectos: cada uno es una tira de cuadros */
const fx=o=>{if(G.fx.length<320)G.fx.push({t:0,vx:0,vy:0,...o})};
function temblor(n){if(!calma&&save.tem)shake=Math.max(shake,n)}
const humo=(x,y,v=16)=>fx({k:'t',s:S.humo,x,y,v});
function explo(x,y,z=1){fx({k:'t',s:S.boom[z][Math.random()*S.boom[z].length|0],x,y,v:z>2?13:17,vy:6});if(z>1)fx({k:'t',s:S.aro,x,y,v:20});
  for(let i=0;i<3+z*4;i++){const a=rnd(TAU),v=rnd(40,70+z*30);fx({k:'chi',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.2,.5)})}
  for(let i=0;i<z*2;i++){const a=rnd(TAU),v=rnd(25,40+z*18);fx({k:'res',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.4,.9),s:rnd()<.5?2:3})}}
const moneda=(x,y)=>G.co.push({x,y,vx:rnd(-30,30),vy:rnd(-55,-5),t:rnd(3)});
const cae=(k,x,y)=>G.it.push({k,x:clamp(x,14,W-14),y,t:0});
function pega(e,d){if(e.hp<=0)return;e.hp-=d;e.h=.06;if(e.hp<=0)derriba(e)}
function derriba(e){e.x=clamp(e.x,-12,W+12);const big=e.ty==='heavy'||e.ty==='bomb';son(big?'gran':'bum');temblor(big?5:1.5);if(big)pare=.05;
  if((e.ty==='scout'||e.ty==='fighter')&&rnd()<.3){explo(e.x,e.y,0);fx({k:'cae',m:S[e.ty],x:e.x,y:e.y,vx:Math.cos(e.an)*40,vy:Math.sin(e.an)*30+12,l:.8,d:rnd()<.5?1:-1,an:e.an})}
  else{explo(e.x,e.y,e.ty==='bomb'?3:e.ty==='heavy'?2:1);if(e.ty==='heavy')for(const s of[-14,14])explo(e.x+s,e.y+rnd(-6,6),1)}
  if(e.ty!=='bomb')G.kills++;for(let i=0;i<T[e.ty].c;i++)moneda(e.x,e.y);
  if(e.ty==='bomb'){for(const q of G.e)if(q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<62)pega(q,150*G.hp);G.eb=G.eb.filter(b=>Math.hypot(b.x-e.x,b.y-e.y)>62)}
  if(e.y>0&&e.y<H-30){if(G.canT>12){G.canT=0;cae('can',e.x,e.y)}else if(G.powT>17&&G.pow<5){G.powT=0;cae('pow',e.x,e.y)}else if(rnd()<.02)cae('esc',e.x,e.y)}}
function pegaJefe(b,d){const B=G.boss;if(!B||B.muere||B.t<2)return false;const x=b.x-B.x,y=b.y-B.y;
  for(const t of B.tur)if(t.hp>0&&Math.abs(x-t.dx)<8&&Math.abs(y-t.dy)<8){t.hp-=d;t.h=.06;dJ(B,d*.5);if(t.hp<=0){explo(B.x+t.dx,B.y+t.dy,1);son('bum');temblor(3);for(let i=0;i<4;i++)moneda(B.x+t.dx,B.y+t.dy)}return true}
  for(const q of B.b.box)if(Math.abs(x-q[0])<q[2]&&Math.abs(y-q[1])<q[3]*.85){dJ(B,d);return true}return false}
function dJ(B,d){B.hp-=d;B.h=.05;if(B.hp<=0&&!B.muere){B.muere=1.9;B.hp=0;pare=.12;G.eb=[];G.cola=[];G.e.forEach(e=>pega(e,1e9))}}
function herir(d){if(G.inv>0||G.tonE>0||G.fin||G.gana)return;if(G.esc>0){G.inv=.5;G.esc=0;son('toque');fx({k:'t',s:S.aro,x:P.x,y:P.y,v:20});return}
  G.fuel-=d*Math.min(3,1+.09*(G.m-1));G.inv=1;son('dano');temblor(5);G.flash=.08;pare=.05;explo(P.x+rnd(-8,8),P.y+rnd(-4,4),0)}
function ganar(){G.gana=true;G.fin=2.6;son('gana');aviso('¡Misión cumplida!',2.2);G.eb=[]}
function disparo(){const n=G.pow,f=G.a.fan,y=P.y-16,B=(dx,a=0,m=1)=>G.b.push({x:P.x+dx,y:y+Math.abs(dx)*.5,vx:Math.sin(a)*350,vy:-Math.cos(a)*350,a,d:G.dmg*m});
  B(-3);B(3);if(n>1){B(-7,-.06*f);B(7,.06*f)}if(n>2){B(-11,-.14*f);B(11,.14*f)}if(n>3){B(-14,-.24*f,.9);B(14,.24*f,.9)}if(n>4){B(-6,0,.9);B(6,0,.9)}G.muz=.06;son('tiro')}
function especial(){if(estado!=='juego'||G.fin||G.esp<G.espT)return;G.esp=0;son('esp');const k=1+.3*save.up.esp;
  if(save.av===0)for(let i=0;i<10;i++)G.cola.push([i*.07,()=>G.b.push({x:P.x+(i%2?12:-12),y:P.y,a:(i%2?1:-1)*.9,v:90,home:1,d:62*k*G.dmg/10,vx:0,vy:0,t:0})]);
  else if(save.av===1)for(let i=0;i<72;i++)G.cola.push([i*.02,()=>{for(const s of[0,Math.PI]){const a=i*.31+s;G.b.push({x:P.x,y:P.y,a,vx:Math.sin(a)*260,vy:-Math.cos(a)*260,d:15*k*G.dmg/10,limpia:1})}}]);
  else{G.onda={r:0,x:P.x,y:P.y,d:230*k*G.dmg/13,ya:new Set};temblor(6)}}
function tonel(){if(estado!=='juego'||G.fin||G.ton>0)return;G.ton=2;G.tonE=.55;son('tonel')}

const teclas={},eje={x:0,y:0};
function update(dt){reloj+=dt;shake=Math.max(0,shake-dt*22);
  if(estado!=='juego'){scroll+=dt*VS*.6;return}
  if(pare>0&&!sim){pare-=dt;return}scroll+=dt*VS;
  const g=G;g.t+=dt;g.inv-=dt;g.flash-=dt;g.muz-=dt;g.esc-=dt;g.ton-=dt;g.tonE-=dt;g.canT+=dt;g.powT+=dt;if(g.esp<g.espT)g.esp+=dt;
  let kx=(teclas.ArrowRight||teclas.KeyD?1:0)-(teclas.ArrowLeft||teclas.KeyA?1:0)+eje.x,ky=(teclas.ArrowDown||teclas.KeyS?1:0)-(teclas.ArrowUp||teclas.KeyW?1:0)+eje.y;
  const ox=P.x;if(kx||ky){const n=Math.max(1,Math.hypot(kx,ky)),v=(save.av===1?215:save.av===2?165:190)*(g.tonE>0?1.6:1);P.tx=P.x+kx/n*v*dt;P.ty=P.y+ky/n*v*dt;P.x=P.tx;P.y=P.ty}
  P.tx=clamp(P.tx,14,W-14);P.ty=clamp(P.ty,34,H-18);P.x+=(P.tx-P.x)*Math.min(1,dt*20);P.y+=(P.ty-P.y)*Math.min(1,dt*20);P.x=clamp(P.x,14,W-14);P.y=clamp(P.y,34,H-18);
  P.vx+=((P.x-ox)/dt-P.vx)*Math.min(1,dt*9);const al=Math.abs(P.vx)<22?0:Math.sign(P.vx)*(Math.abs(P.vx)>150?3:Math.abs(P.vx)>75?2:1);P.al=al;
  const vivo=!(g.fin&&!g.gana);
  if(vivo&&!g.fin){g.fuel-=dt*1.25;g.cd-=dt;if(g.cd<=0&&g.t>.8&&g.tonE<=0){g.cd=.135/g.a.rate;disparo()}
    if(g.fuel<=0){g.fuel=0;g.fin=2.2;explo(P.x,P.y,3);son('gran');temblor(8)}
    if(g.fuel<g.max*.25&&rnd()<dt*9)humo(P.x+rnd(-6,6),P.y+10,10)}
  for(let i=g.cola.length;i--;){const q=g.cola[i];q[0]-=dt;if(q[0]<=0){g.cola.splice(i,1);q[1]()}}
  if(!g.fin){g.prox-=dt;if(g.i<g.ow.length){if(g.prox<=0||(g.i&&!g.e.length&&!g.cola.length&&g.prox<3.2)){for(const q of g.ow[g.i])g.cola.push([q.d,()=>crea(q)]);g.i++;g.prox=5.4}}
    else if(!g.bossE&&(g.prox<=0||!g.e.length&&!g.cola.length)){g.bossE=1;aviso('¡Atención! '+BOSS[MIS[(g.m-1)%6].boss].n,2.6);son('alarma');g.cola.push([2.2,()=>jefe()])}
    if(g.boss&&g.canT>15){g.canT=0;cae('can',rnd(40,W-40),-12)}if(g.boss&&g.powT>18&&g.pow<5){g.powT=0;cae('pow',rnd(40,W-40),-12)}}
  for(const e of g.e){e.t+=dt;e.h-=dt;const x=e.x,y=e.y;VUELO[e.p](e,dt);
    if(e.p==='kami')e.an=e.ang;else if(!e.fijo&&e.t>dt*2)e.an=Math.atan2(e.y-y,e.x-x);
    if(e.f&&e.y>8&&e.y<H*.62&&e.x>0&&e.x<W&&!g.fin){e.f-=dt;if(e.f<=0){const a=haciaP(e.x,e.y),v=vel();e.f=T[e.ty].f*rnd(.85,1.25)*Math.max(.6,1.05-g.m*.05);
      if(e.ty==='heavy')for(let i=-3;i<4;i++)bala(e.x,e.y+14,Math.PI/2+i*.26,v*.85,1);else if(e.ty==='boat')bala(e.x,e.y,a,v*.9,1);else if(e.ty==='aa')for(const s of[-.12,.12])bala(e.x,e.y,a+s,v*.95);
      else{bala(e.x,e.y+5,a,v);if(e.ty==='fighter'&&g.m>3){bala(e.x,e.y+5,a-.2,v);bala(e.x,e.y+5,a+.2,v)}}}}
    if(e.ty==='heavy'&&e.hp<e.mx*.5&&rnd()<dt*8)humo(e.x+rnd(-14,14),e.y-4);
    if(vivo&&e.hp>0&&e.p!=='mar'&&g.tonE<=0&&Math.hypot(e.x-P.x,e.y-P.y)<e.r*.75+g.a.r){herir(e.ty==='bomb'?34:20);pega(e,e.ty==='heavy'?100:1e9)}}
  g.e=g.e.filter(e=>e.hp>0&&!(e.t>1.5&&(e.y>H+36||e.y<-44||e.x<-44||e.x>W+44))&&e.t<30);
  if(g.boss){const B=g.boss;actJefe(B,dt);if(g.boss&&!B.muere&&vivo&&g.inv<=0)for(const q of B.b.box)if(Math.abs(P.x-B.x-q[0])<q[2]&&Math.abs(P.y-B.y-q[1])<q[3]*.85){herir(24);break}}
  for(const b of g.b){if(b.home){b.t+=dt;b.v=Math.min(250,b.v+300*dt);let m=null,md=1e9;for(const e of g.e)if(e.y>0){const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<md){md=d;m=e}}if(!m&&g.boss&&!g.boss.muere)m=g.boss;
      if(m)b.a+=clamp(giro(b.a,Math.atan2(m.x-b.x,b.y-m.y)),-7*dt,7*dt);b.vx=Math.sin(b.a)*b.v;b.vy=-Math.cos(b.a)*b.v;if((b.hu=(b.hu||0)-dt)<0){b.hu=.05;humo(b.x,b.y,20)}if(b.t>4)b.no=1}
    b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<-12||b.y>H+12||b.x<-12||b.x>W+12){b.no=1;continue}
    for(const e of g.e)if(e.hp>0&&Math.abs(e.x-b.x)<e.r+1&&Math.abs(e.y-b.y)<e.r*(e.ty==='bomb'||e.ty==='boat'?1.7:1)+3){b.no=1;pega(e,b.d);break}
    if(!b.no&&pegaJefe(b,b.d))b.no=1;
    if(b.limpia)for(const q of g.eb)if(Math.abs(q.x-b.x)<7&&Math.abs(q.y-b.y)<7)q.no=1;
    if(b.no){son('toque');for(let i=0;i<2;i++)fx({k:'chi',x:b.x,y:b.y-3,vx:rnd(-55,55),vy:rnd(-20,65),l:.16});if(b.home)explo(b.x,b.y,0)}}
  g.b=g.b.filter(b=>!b.no);
  if(g.onda){const o=g.onda;o.r+=dt*340;for(const e of g.e)if(!o.ya.has(e)&&Math.hypot(e.x-o.x,e.y-o.y)<o.r){o.ya.add(e);pega(e,o.d)}const B=g.boss;if(B&&!o.ya.has(1)&&Math.hypot(B.x-o.x,B.y-o.y)<o.r){o.ya.add(1);if(B.t>2&&!B.muere)dJ(B,o.d*3)}g.eb=g.eb.filter(b=>Math.hypot(b.x-o.x,b.y-o.y)>o.r);if(o.r>620)g.onda=null}
  for(const b of g.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t+=dt;if(vivo&&!g.fin&&g.tonE<=0&&Math.hypot(b.x-P.x,b.y-P.y)<(b.big?3.5:2)+g.a.r*.75){b.no=1;herir(b.big?13:9)}}
  g.eb=g.eb.filter(b=>!b.no&&b.y<H+8&&b.y>-40&&b.x>-8&&b.x<W+8);
  const im=g.gana?999:38+save.up.iman*11;
  for(const c of g.co){c.t+=dt;const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy)||1;if(vivo&&d<im&&c.t>.25){const v=240;c.vx+=(dx/d*v-c.vx)*Math.min(1,dt*9);c.vy+=(dy/d*v-c.vy)*Math.min(1,dt*9)}else{c.vx*=1-dt*1.6;c.vy+=(44-c.vy)*dt*1.8}
    c.x=clamp(c.x+c.vx*dt,5,W-5);c.y+=c.vy*dt;if(vivo&&d<12){c.no=1;g.oro++;son('oro');fx({k:'chi',x:c.x,y:c.y,vy:-20,l:.15})}}
  g.co=g.co.filter(c=>!c.no&&c.y<H+8);
  for(const i of g.it){i.t+=dt;i.y+=dt*30;i.x+=Math.sin(i.t*2.2)*14*dt;if(vivo&&Math.hypot(i.x-P.x,i.y-P.y)<20){i.no=1;son('item');
    if(i.k==='can'){g.fuel=Math.min(g.max,g.fuel+25);aviso('Combustible',.7)}if(i.k==='pow'){g.pow=Math.min(5,g.pow+1);aviso('Más potencia',.7)}if(i.k==='esc'){g.esc=9;aviso('Escudo',.7)}}}
  g.it=g.it.filter(i=>!i.no&&i.y<H+12);
  for(const f of g.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if((f.k==='res'||f.k==='cae')&&(f.hu=(f.hu||0)-dt)<0){f.hu=.07;humo(f.x,f.y)}
    if(f.k==='cae'&&f.t>=f.l&&!f.ya){f.ya=1;if(G.map.q(f.x+mx0()|0,f.y-scroll|0)<0)fx({k:'t',s:S.agua,x:f.x,y:f.y,v:9,vy:VS});else explo(f.x,f.y,1)}}
  g.fx=g.fx.filter(f=>f.k==='t'?f.t*f.v<f.s.length:f.t<f.l);
  if(g.fin){g.fin-=dt;if(g.fin<=0){g.fin=.0001;terminar()}}}

/* ============ Dibujo: siempre en posiciones enteras ============ */
const cv=$('c'),x=cv.getContext('2d');
const pon=(q,X,Y,img=q.s)=>x.drawImage(img,Math.round(X)-q.w/2,Math.round(Y)-q.h/2);
const rec=(c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),w,h)};
function helices(m,q,X,Y,k=1){const a=q.d/DIRS*TAU,co=Math.cos(a),se=Math.sin(a),f=cuad(3,18);for(const[hx,hy,r]of m.he){const cx=X+(hx*co*k-hy*se),cy=Y+(hx*se*k+hy*co),l=[r,r*.5,r*.75][f]*k;x.fillStyle=f?C.bla:C.gr2;for(let i=-Math.round(l);i<=l;i++)x.fillRect(Math.round(cx+i*co-.5),Math.round(cy+i*se-.5),1,1)}}
const barra=(X,Y,w,k)=>{X=Math.round(X-w/2);Y=Math.round(Y);rec(C.neg,X-1,Y-1,w+2,3);rec(C.rojo2,X,Y,Math.max(1,w*k|0),1)};
const dir=e=>e.ty==='bomb'?0:e.an+Math.PI/2;
let anclaV=null;
function draw(){const enJ=G&&estado!=='titulo'&&estado!=='hangar'&&!(estado==='opc'&&vuelve!=='pausa'),m=enJ?G.map:mapa((save.mis-1)%6),b=m.b,g=enJ?G:null,s=scroll|0;x.setTransform(1,0,0,1,0,0);
  if(shake>.5)x.translate([1,-1,0,-1,1][cuad(5,24)]*Math.ceil(shake/3),[0,1,-1,1,-1][cuad(5,24)]*Math.ceil(shake/3));
  const o=s%BH,ox=-mx0(),cf=m.cs[[0,1,2,1][cuad(4,3)]];for(let y=o-BH;y<H+8;y+=BH)x.drawImage(cf,ox,y);
  /* nubes bajo los aviones, con su sombra en el suelo */
  const nubes=(f)=>{for(const[a,c,k]of m.pos){const q=m.nub[k],y=(c+(scroll*1.7|0))%640-120;f(q,a+ox,y)}};
  x.globalAlpha=.25;nubes((q,a,y)=>x.drawImage(q.sh,a+22,y+34));x.globalAlpha=1;
  if(g)for(const e of g.e)if(e.p==='mar'){const q=S[e.ty].c();pon(q,e.x,e.y);const t=S.turret.c(e.ca-Math.PI/2);pon(t,e.x,e.y-(e.ty==='boat'?12:0),e.h>0?t.hit:t.s);if(e.ty==='boat'){x.fillStyle=b.foam;for(let j=0;j<22;j++)for(const z of[-1,1])if((j+cuad(5,9)*4)%5<3-j/11)x.fillRect(e.x+z*(5+j*.25)|0,e.y+20+j|0,2,1)}if(e.hp<e.mx)barra(e.x,e.y+(e.ty==='boat'?24:13),14,e.hp/e.mx)}
  nubes((q,a,y)=>x.drawImage(q.s,a,y));
  if(!g){const v=estado==='hangar'&&anclaV,X=v?anclaV[0]:W*.76,Y=(v?anclaV[1]:H*.6)+[0,1,1,0,-1,-1][cuad(6,3)],i=v?verAv:save.av,md=S.av[i],no=!save.own.includes(i);
    const n=calma||v?0:[0,0,1,2,2,1,0,0,-1,-2,-2,-1][cuad(12,3)],q=md.ala(n);x.globalAlpha=.3;x.drawImage(q.sh,X-q.w+18|0,Y-q.h+44|0,q.w*2,q.h*2);x.globalAlpha=1;
    const z=v?2:3;x.imageSmoothingEnabled=false;x.drawImage(no?q.sh:q.s,Math.round(X-q.w*z/2),Math.round(Y-q.h*z/2),q.w*z,q.h*z);
    if(!no){const f=cuad(3,18);for(const[hx,hy,r]of md.he){const l=Math.round([r,r*.5,r*.75][f]);rec(f?C.bla:C.gr2,X+(hx-l)*z,Y+hy*z-z/2,l*2*z,z)}}
    if(!v)for(const[dx,dy]of[[-84,46],[86,46]]){const w=S.av[0].c();x.globalAlpha=.3;pon(w,X+dx+14,Y+dy+22,w.sh);x.globalAlpha=1;pon(w,X+dx,Y+dy);helices(S.av[0],w,X+dx,Y+dy)}}
  else{const B=g.boss,vivo=!(g.fin&&!g.gana),av=S.av[save.av],qp=g.tonE>0?av.tonel((.55-g.tonE)/.55*8|0):av.ala(P.al);
    x.globalAlpha=.3;for(const e of g.e)if(e.p!=='mar'){const q=S[e.ty].c(dir(e));pon(q,e.x+10,e.y+16,q.sh)}const qb=B&&S[B.k].c(B.b.an);if(B&&B.k!=='ship')pon(qb,B.x+16,B.y+26,qb.sh);if(vivo)pon(qp,P.x+12,P.y+19,qp.sh);x.globalAlpha=1;
    if(B&&B.k==='ship'){x.fillStyle=b.foam;for(let i=-86;i<=86;i+=3)if((i+cuad(4,6)*3)%9)x.fillRect(B.x+i|0,B.y+25-(Math.abs(i)>50?(Math.abs(i)-50)*.35:0)|0,2,1)}
    if(B){pon(qb,B.x,B.y,B.h>0&&cuad(2,20)?qb.hit:qb.s);helices(S[B.k],qb,B.x,B.y);
      for(const t of B.tur){const X=B.x+t.dx,Y=B.y+t.dy;if(t.hp>0){const q=S.turret.c(t.an-Math.PI/2);pon(q,X,Y,t.h>0?q.hit:q.s)}else{pon(S.humo[4],X,Y);if(rnd()<.12)humo(X+rnd(-3,3),Y-3,9)}}}
    for(const e of g.e)if(e.p!=='mar'){const mo=S[e.ty],q=mo.c(dir(e));if(e.ty==='bomb'){const f=cuad(3);rec(C.nar,e.x-3,e.y-24-f,6,4+f);rec(C.ama,e.x-1,e.y-22-f,2,3+f)}
      pon(q,e.x,e.y,e.h>0?q.hit:q.s);if(mo.he.length)helices(mo,q,e.x,e.y);if(e.hp<e.mx)barra(e.x,e.y+e.r+(e.ty==='bomb'?14:6),e.ty==='heavy'?24:14,e.hp/e.mx)}
    for(const c of g.co)pon(S.coin[(c.t*10|0)%6],c.x,c.y);
    for(const i of g.it){const Y=i.y+[0,1,2,1][cuad(4,6)];pon(S[i.k].c(),i.x,Y);if(cuad(2,4)){for(const[a,c]of[[-11,-11],[8,-11],[-11,8],[8,8]]){rec(C.bla,i.x+a+(a>0?2:0),Y+c,1,3);rec(C.bla,i.x+a,Y+c+(c>0?2:0),3,1)}}}
    for(const b of g.b)if(b.home)pon(S.rocket.c(b.a),b.x,b.y);else pon(S.tiro[cuad(2,20)],b.x,b.y);
    if(vivo&&(g.tonE>0||g.gana||!(g.inv>0&&cuad(2,14)))){pon(qp,P.x,P.y);if(g.tonE<=0){helices(av,qp,P.x,P.y);if(g.muz>0)for(const d of[-3,3])pon(S.muz[cuad(2,20)],P.x+d,P.y-18)}
      else for(const d of[-1,1])rec(C.bla,P.x+d*(15+cuad(3)),P.y-3+cuad(3)*2,1,5)
      if(g.esc>0&&(g.esc>2||cuad(2,8))){const n=20,f=cuad(8,10);for(let i=0;i<n;i++){const a=(i+f/8)/n*TAU;rec(i%4?C.cel:C.cya,P.x+Math.cos(a)*23,P.y+Math.sin(a)*23,2,2)}}}
    for(const f of g.fx){if(f.k==='t')pon(f.s[Math.min(f.s.length-1,f.t*f.v|0)],f.x,f.y);else if(f.k==='cae'){const q=f.m.c(f.an+Math.PI/2+f.d*(f.t*13|0)*TAU/16);pon(q,f.x,f.y,cuad(2,10)?q.s:q.sh)}
      else if(f.k==='chi'){rec(f.t<f.l*.5?C.bla:f.t<f.l*.75?C.sol:C.rojo2,f.x,f.y,1,1);rec(C.sol,f.x-f.vx*.02,f.y-f.vy*.02,1,1)}else rec(C.gr5,f.x,f.y,f.s,f.s)}
    if(g.onda){const o=g.onda,n=Math.min(240,o.r*1.6|0);for(const[d,c]of[[0,C.bla],[-3,C.ama],[-7,C.nar]])for(let i=0;i<n;i++){const a=i/n*TAU;rec(c,o.x+Math.cos(a)*(o.r+d),o.y+Math.sin(a)*(o.r+d),2,2)}}}
  if(b.lluvia){x.fillStyle='#8b9bb4';const f=cuad(60,20);for(let i=0;i<70;i++){const X=(i*83+f*7)%(W+20)|0,Y=(i*57+f*31)%(H+10)|0;x.fillRect(X,Y,1,4);x.fillRect(X-1,Y+4,1,3)}}
  if(g){for(const b of g.eb)pon((b.big?S.balaG:S.bala)[cuad(2,10)],b.x,b.y);
    const B=g.boss;if(B&&B.t>2.5&&!B.muere){const w=W*.5|0,X=(W-w)/2|0;rec(C.neg,X-2,H-12,w+4,7);rec(C.gr5,X,H-10,w,3);rec(C.rojo2,X,H-10,w*B.hp/B.mx|0,3);rec('#f6757a',X,H-10,w*B.hp/B.mx|0,1)}
    if(g.flash>0){x.globalAlpha=g.gana?.8:.35;rec(g.gana?C.bla:C.rojo2,0,0,W,H);x.globalAlpha=1}}}

/* ============ Interfaz ============ */
let avT,vuelve='titulo';function aviso(t,s){if(sim)return;$('aviso').textContent=t;$('aviso').classList.add('on');clearTimeout(avT);avT=setTimeout(()=>$('aviso').classList.remove('on'),s*1000)}
const txt=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
const PAN=['titulo','hangar','opc','pausa','fin'],estr=n=>[1,2,3].map(i=>`<i class="${i<=n?'':'n'}"></i>`).join('');
function ver(e){estado=e;for(const p of PAN)$(p).hidden=p!==e;$('hud').hidden=!(e==='juego'||e==='pausa'||(e==='opc'&&vuelve==='pausa'));$('stage').classList.toggle('vuelo',e==='juego');if(e!=='juego'&&e!=='hangar')$('aviso').classList.remove('on');
  if(e==='juego')document.activeElement?.blur();else $(e).querySelector('[data-ini]').focus()}
function hud(){const g=G;$('fuelB').style.width=(100-100*g.fuel/g.max)+'%';$('fuel').classList.toggle('bajo',g.fuel<g.max*.25);const B=g.boss,p=g.gana?100:B?85+14*(1-B.hp/B.mx):85*(g.i/g.ow.length);txt('prog',Math.floor(p)+'%');txt('oroN',''+g.oro);
  for(const[id,k]of[['hEsp',g.esp/g.espT],['hTon',1-g.ton/2]]){$(id).style.setProperty('--v',100-100*clamp(k,0,1)+'%');$(id).classList.toggle('listo',k>=1)}}
function titulo(){ver('titulo')}
function hangar(foco){ver('hangar');const a=AV[verAv],ti=save.own.includes(verAv);txt('saldo',''+save.coins);txt('avN',a.n);txt('avT',a.t);$('avI').disabled=!verAv;$('avD').disabled=verAv===AV.length-1;
  $('mejoras').innerHTML=UP.map(([k,n,s])=>{const l=save.up[k],c=costo(k),mx=l>=MAXU;return`<button class="mej ${mx||c>save.coins?'caro':''}" id="u_${k}" data-k="${k}"><img src="${s.c().s.toDataURL()}" alt=""><span>${n}</span><span class="pips" aria-label="nivel ${l} de ${MAXU}">${Array.from({length:MAXU},(_,i)=>`<i class="${i<l?'x':''}"></i>`).join('')}</span><span class="pre">${mx?'Al máximo':`<img class="mon" src="${S.coin[0].s.toDataURL()}" alt="Cuesta">${c}`}</span></button>`}).join('');
  txt('miN',`Misión ${save.mis}: ${MIS[(save.mis-1)%6].n}`);$('miE').innerHTML=estr(save.est[save.mis]||0);$('miI').disabled=save.mis<=1;$('miD').disabled=save.mis>=save.max;$('go').textContent=ti?'Despegar':`Comprar ${a.cost}`;
  if(foco){const f=$(foco);(f.disabled?$('go'):f).focus()}ancla()}
function ancla(){const v=$('vit').getBoundingClientRect(),s=cv.getBoundingClientRect();if(v.width)anclaV=[(v.left+v.width/2-s.left)/s.width*W|0,(v.top+v.height*.4-s.top)/s.height*H|0]}
function empezar(m){audio();musI=0;save.mis=m;guardar();G=nuevoG(m);P.x=P.tx=W/2;P.y=P.ty=H*.78;P.vx=0;$('imgEsp').src=[S.rocket,S.balaI,S.bomb][save.av].c().s.toDataURL();$('imgTon').src=S.av[save.av].ala(3).s.toDataURL();shake=pare=0;ver('juego');aviso(`Misión ${m}: ${MIS[(m-1)%6].n}`,1.6)}
function terminar(){const g=G,k=g.tot?g.kills/g.tot:0,m=g.m;let n=0;if(g.gana){n=1+(k>=.85)+(g.fuel>=g.max*.5);save.est[m]=Math.max(save.est[m]||0,n);save.max=Math.max(save.max,m+1);save.mis=m+1}
  const ex=g.gana?20+m*10:0;save.coins+=g.oro+ex;guardar();txt('rT',g.gana?'Misión cumplida':'Derribado');$('rE').innerHTML=estr(n);
  txt('rP',g.gana?(n===3?'Vuelo perfecto':k<.85?'Derriba el 85% para otra estrella':'Termina con medio estanque para otra estrella'):'Las monedas son tuyas. Mejora y vuelve');
  txt('rK',Math.round(k*100)+'%');txt('rF',Math.round(100*g.fuel/g.max)+'%');txt('rC',''+(g.oro+ex));$('rG').textContent=g.gana?'Siguiente misión':'Reintentar';ver('fin')}
const pausar=()=>{if(estado==='juego'){for(const k in teclas)teclas[k]=0;ver('pausa')}},seguir=()=>{P.tx=P.x;P.ty=P.y;ver('juego')};
let llenaPC=true;const llena=()=>PC?llenaPC:!!document.fullscreenElement,pantalla=()=>{if(PC){llenaPC=PC.pantalla();pintaOp();return}(llena()?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>aviso('Aquí no se puede',1))};
function opciones(de){vuelve=de;ver('opc');pintaOp()}
function pintaOp(){for(const b of document.querySelectorAll('[data-op]')){const k=b.dataset.op;b.lastElementChild.textContent=k==='full'?(llena()?'Sí':'No'):k==='vm'||k==='ve'?'|'.repeat(save[k])+' '+save[k]:save[k]?'Sí':'No'}$('crt').hidden=!save.crt}
function cambiaOp(k,d){if(k==='full')pantalla();else if(k==='vm'||k==='ve')save[k]=d?clamp(save[k]+d,0,10):(save[k]+1)%11;else save[k]=save[k]?0:1;volumen();guardar();pintaOp()}
const cierraOp=()=>vuelve==='pausa'?ver('pausa'):titulo();
const atras=()=>{if(estado==='pausa')seguir();else if(estado==='opc')cierraOp();else if(estado==='hangar')titulo();else if(estado==='fin')hangar();son('clic')};
const clic=(id,f)=>$(id).addEventListener('click',()=>{audio();son('clic');f()});
function elige(d){verAv=clamp(verAv+d,0,AV.length-1);if(save.own.includes(verAv)){save.av=verAv;guardar()}hangar(d<0?'avI':'avD')}
const falta=c=>{aviso(`Te faltan ${c-save.coins} monedas`,1.2);son('no')};
clic('mJ',()=>hangar());clic('mO',()=>opciones('titulo'));clic('mS',()=>PC.salir());clic('hV',titulo);clic('avI',()=>elige(-1));clic('avD',()=>elige(1));
clic('miI',()=>{save.mis--;hangar('miI')});clic('miD',()=>{save.mis++;hangar('miD')});
clic('go',()=>{if(save.own.includes(verAv))return empezar(save.mis);const c=AV[verAv].cost;if(save.coins<c)return falta(c);save.coins-=c;save.own.push(verAv);save.av=verAv;guardar();son('item');hangar()});
$('mejoras').addEventListener('click',ev=>{const b=ev.target.closest('.mej');if(!b)return;audio();const k=b.dataset.k,c=costo(k);if(save.up[k]>=MAXU)return;if(save.coins<c)return falta(c);save.coins-=c;save.up[k]++;son('item');guardar();hangar('u_'+k)});
for(const b of document.querySelectorAll('[data-op]'))b.addEventListener('click',()=>{audio();cambiaOp(b.dataset.op);son('clic')});
clic('oV',cierraOp);clic('pS',seguir);clic('pO',()=>opciones('pausa'));clic('pH',()=>{save.coins+=G.oro;guardar();hangar()});clic('rG',()=>empezar(G.gana?G.m+1:G.m));clic('rH',()=>hangar());
document.addEventListener('fullscreenchange',pintaOp);

/* Mover el foco entre botones con flechas o mando */
function navega(dx,dy){const act=document.activeElement,sec=PAN.includes(estado)&&$(estado);if(!sec)return;const bs=[...sec.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent);
  if(dx&&act?.dataset.op){cambiaOp(act.dataset.op,dx);son('mueve');return}if(!bs.includes(act)){sec.querySelector('[data-ini]').focus();return}
  const r=act.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let m=null,md=1e9;for(const b of bs){if(b===act)continue;const q=b.getBoundingClientRect();
    /* distancia entre bordes en la dirección pedida, y desvío lateral */
    const av=dx?(dx>0?q.left-r.right:r.left-q.right):(dy>0?q.top-r.bottom:r.top-q.bottom);if(av<-2)continue;const ds=dx?Math.max(0,q.top-cy,cy-q.bottom):Math.max(0,q.left-cx,cx-q.right),d=av+ds*2.5;if(d<md){md=d;m=b}}
  if(m){m.focus();son('mueve')}}

/* ============ Controles ============ */
const stage=$('stage');let dedo=null,ux=0,uy=0;
addEventListener('pointermove',e=>{if(estado!=='juego')return;const r=stage.getBoundingClientRect(),k=W/r.width;
  if(e.pointerType==='mouse'){P.tx=(e.clientX-r.left)*k;P.ty=(e.clientY-r.top)*k}else if(e.pointerId===dedo){P.tx+=(e.clientX-ux)*k*1.2;P.ty+=(e.clientY-uy)*k*1.2;ux=e.clientX;uy=e.clientY}});
stage.addEventListener('pointerdown',e=>{if(estado!=='juego')return;if(e.target.closest('#hEsp')){especial();return}if(e.target.closest('#hTon')){tonel();return}
  if(e.pointerType==='mouse'){if(e.button===2)especial();else if(e.button===0)tonel()}else{dedo=e.pointerId;ux=e.clientX;uy=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===dedo)dedo=null});
addEventListener('contextmenu',e=>e.preventDefault());
const FL={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
addEventListener('keydown',e=>{if(e.code==='F11'){e.preventDefault();pantalla();return}
  if(estado==='juego'){teclas[e.code]=1;if(FL[e.code]||e.code==='Space')e.preventDefault();if(e.repeat)return;if(e.code==='Space')especial();if(/^Shift/.test(e.code))tonel();if(e.code==='Escape'||e.code==='KeyP')pausar()}
  else if(FL[e.code]){e.preventDefault();audio();navega(...FL[e.code])}else if(e.code==='Escape'&&!e.repeat)atras()});
addEventListener('keyup',e=>teclas[e.code]=0);
const mA={};let mRep=0;
function mando(dt){let p=null;try{p=[...navigator.getGamepads()].find(q=>q&&q.connected)}catch(e){}eje.x=eje.y=0;if(!p)return;
  const b=i=>!!p.buttons[i]?.pressed,z=v=>Math.abs(v||0)<.22?0:v,ax=clamp(z(p.axes[0])+(b(15)?1:0)-(b(14)?1:0),-1,1),ay=clamp(z(p.axes[1])+(b(13)?1:0)-(b(12)?1:0),-1,1),uno=(k,v)=>{const r=v&&!mA[k];mA[k]=v;return r};
  const A=uno('a',b(0)),B=uno('b',b(1)||b(2)||b(5)),St=uno('s',b(9)),dx=Math.abs(ax)>.5?Math.sign(ax):0,dy=dx?0:Math.abs(ay)>.5?Math.sign(ay):0;
  if(estado==='juego'){eje.x=ax;eje.y=ay;if(A)especial();if(B)tonel();if(St)pausar();return}
  if(A)document.activeElement?.click();else if(B)atras();else if(St&&estado==='pausa')seguir();
  mRep-=dt;if(!dx&&!dy)mRep=0;else if(mRep<=0){mRep=.2;navega(dx,dy)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar()});addEventListener('blur',pausar);

/* Escala entera en pixeles reales del monitor: ningún pixel queda más ancho que otro */
function medir(){const d=devicePixelRatio||1,pw=Math.round(innerWidth*d),ph=Math.round(innerHeight*d);let s=Math.max(1,Math.round(Math.min(ph/270,pw/450)));
  /* La interfaz necesita 390 x 240 como mínimo */
  while(s>1&&(pw/s<390||ph/s<240))s--;
  W=2*Math.floor(clamp(pw/s,320,640)/2);H=2*Math.floor(clamp(ph/s,200,310)/2);
  const f=Math.min(1,pw/(W*s),ph/(H*s)),cw=W*s*f/d,ch=H*s*f/d;U=s*f/d;document.documentElement.style.setProperty('--u',U+'px');stage.style.cssText=`width:${cw}px;height:${ch}px;left:${Math.floor((pw-W*s*f)/2)/d}px;top:${Math.floor((ph-H*s*f)/2)/d}px`;
  cv.width=W;cv.height=H;$('logo').style.width=$('logo').width*2*U+'px';ancla()}
addEventListener('resize',medir);
let ult=0;
function loop(t){requestAnimationFrame(loop);const dt=clamp((t-ult)/1000,.001,.034);ult=t;mando(dt);if(estado!=='pausa'&&!(estado==='opc'&&vuelve==='pausa')&&!sim)update(dt);draw();if(estado==='juego')hud();musica()}
async function arrancar(d){try{cargar(JSON.parse(PC?PC.leer():localStorage.getItem('albatros1')))}catch(e){}if(d&&d.save)cargar(d.save);verAv=save.av;$('mS').hidden=!PC;if(PC)llenaPC=PC.llena();
  document.querySelectorAll('.mon').forEach(i=>i.src=S.coin[0].s.toDataURL());$('imgCan').src=S.can.c().s.toDataURL();
  try{await Promise.all([document.fonts.load('700 24px Pixelify','Ó'),document.fonts.load('10px Jersey','Ó')])}catch(e){}
  rotulo($('logo'),['Escuadrón','Albatros'],24);$('pie').textContent=matchMedia('(pointer:coarse)').matches?'Mejor en computador. En el teléfono, ponlo de lado.':'Teclado, mouse o mando';
  medir();pintaOp();titulo();requestAnimationFrame(loop)}
/* Solo para pruebas automáticas (probar.js) */
self.albatros={get G(){return G},get P(){return P},get save(){return save},get estado(){return estado},get W(){return W},get H(){return H},set sim(v){sim=v},set save(v){cargar(v)},update,empezar,especial,tonel,hangar,costo};
const hot=self.claude?.hot;hot?.snapshot?.(()=>({save}));hot?.ready?hot.ready(arrancar):arrancar(hot?.data??{});
}
