/* Arte de Escuadrón Albatros: todo sale de aquí, sin imágenes.
   Regla del estilo: nada se rota ni se escala al dibujar. Cada ángulo, alabeo y explosión es un cuadro propio, en paleta fija. */
const TAU=Math.PI*2;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const $=i=>document.getElementById(i);
/* Paleta */
const C={rojo:'#a22633',rojo2:'#e43b44',nar:'#f77622',sol:'#feae34',ama:'#fee761',ver:'#63c74d',ver2:'#3e8948',ver3:'#265c42',ver4:'#193c3e',azu:'#124e89',cel:'#0099db',cya:'#2ce8f5',
 bla:'#ffffff',gr1:'#c0cbdc',gr2:'#8b9bb4',gr3:'#5a6988',gr4:'#3a4466',gr5:'#262b44',neg:'#181425',ros:'#ff0044',mor:'#68386c',mag:'#b55088',pie:'#ead4aa',pie2:'#e4a672',caf:'#b86f50',caf2:'#733e39',caf3:'#3e2731'};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5),16)];
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAY[(y&3)*4+(x&3)];
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---- Modelos: lista de formas que se rasteriza pixel a pixel en cualquier ángulo ---- */
const D=(col,x,y,r,ry=r)=>[col,(a,b)=>((a-x)/r)**2+((b-y)/ry)**2<=1];
const R=(col,x,y,w,h)=>[col,(a,b)=>a>=x&&a<x+w&&b>=y&&b<y+h];
const Po=(col,p)=>[col,(a,b)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[x,y]=p[i],[u,v]=p[j];if(y>b!==v>b&&a<(u-x)*(b-y)/(v-y)+x)d=!d}return d}];
/* espejo: la misma forma a ambos lados del eje (x=0 es el centro) */
const E=(col,p)=>[col,(f=>(a,b)=>f(Math.abs(a),b))(Po(col,p)[1])];
const Er=(col,x,y,w,h)=>[col,(a,b)=>(a=Math.abs(a))>=x&&a<x+w&&b>=y&&b<y+h];
const Ed=(col,x,y,r,ry=r)=>[col,(a,b)=>((Math.abs(a)-x)/r)**2+((b-y)/ry)**2<=1];

function raster(w,h,fs,ang=0,izq=1,der=1,borde=C.neg){
  const co=Math.cos(ang),se=Math.sin(ang),W2=2*Math.ceil((Math.abs(w*co)+Math.abs(h*se))/2+1),H2=2*Math.ceil((Math.abs(w*se)+Math.abs(h*co))/2+1);
  const c=lienzo(W2,H2),g=c.getContext('2d'),im=g.createImageData(W2,H2),d=im.data,op=new Uint8Array(W2*H2);
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const X=x+.5-W2/2,Y=y+.5-H2/2;let a=X*co+Y*se;const b=-X*se+Y*co;a/=a<0?izq:der;
    for(let i=fs.length;i--;)if(fs[i][1](a,b)){const i4=(y*W2+x)*4,k=fs[i][2]||(fs[i][2]=rgb(fs[i][0]));d[i4]=k[0];d[i4+1]=k[1];d[i4+2]=k[2];d[i4+3]=255;op[y*W2+x]=1;break}}
  if(borde){const k=rgb(borde);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(!op[i]&&((x&&op[i-1])||(x<W2-1&&op[i+1])||(y&&op[i-W2])||(y<H2-1&&op[i+W2]))){d[i*4]=k[0];d[i*4+1]=k[1];d[i*4+2]=k[2];d[i*4+3]=255}}}
  g.putImageData(im,0,0);return cuadro(c)}
function tinte(s,col){const c=lienzo(s.width,s.height),g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
const cuadro=s=>({s,w:s.width,h:s.height,get hit(){return this._h||(this._h=tinte(s,C.bla))},get sh(){return this._s||(this._s=tinte(s,'#070b1c'))}});
const DIRS=16;
class Modelo{constructor(w,h,fs,helices=[]){this.w=w;this.h=h;this.fs=fs;this.he=helices;this.k={}}
  /* a: ángulo, giro: -3..3 alabeo, vuelta: 0..7 tonel */
  c(a=0,izq=1,der=1){const d=((Math.round(a/TAU*DIRS)%DIRS)+DIRS)%DIRS,k=d+'_'+izq+'_'+der;return this.k[k]||(this.k[k]=Object.assign(raster(this.w,this.h,this.fs,d/DIRS*TAU,izq,der),{d}))}
  ala(n){return n?this.c(0,n<0?[1,.84,.66,.5][-n]:[1,.97,.92,.86][n],n>0?[1,.84,.66,.5][n]:[1,.97,.92,.86][-n]):this.c()}
  tonel(f){const w=[.8,.45,.14,.45,.8,.45,.14,.45][f&7];return this.c(0,w,w)}}

/* Avión desde arriba, nariz arriba, centrado en 0,0 */
function avion(o){const sp=o.span/2,wy=o.wy,ch=o.ch,sw=o.sw||0,tp=o.tip,f=o.fw/2,T=o.h/2-1,t=o.tw/2,ty=T-o.tc,N=1-o.h/2,fs=[],m=wy+ch;
  const ala=(col,a,b)=>E(col,[[0,wy+ch*a],[sp-2,wy+sw+tp*a],[sp,wy+sw+tp*(a+.25)],[sp,wy+sw+tp*Math.min(b,.8)],[sp-2,wy+sw+tp*b],[0,wy+ch*b]]);
  fs.push(ala(o.w,0,1),ala(o.wO,.68,1));fs.push(E(o.wL,[[0,wy],[sp-2,wy+sw],[sp-1,wy+sw+1.2],[0,wy+1.2]]));
  for(const x of o.lin||[])fs.push(Er(o.wO,x,wy+sw*x/sp+1,1,ch*.7));
  if(o.punta)fs.push([o.punta,(g=>(a,b)=>Math.abs(a)>sp-o.pw&&g(a,b))(ala('',0,1)[1])]);
  if(o.franja)fs.push([o.franja[0],(g=>(a,b)=>Math.abs(a)>=o.franja[1]&&Math.abs(a)<o.franja[1]+o.franja[2]&&g(a,b))(ala('',0,1)[1])]);
  if(o.ins){const x=o.ix||sp*.6,y=wy+sw*x/sp+ch*.45,r=o.ir||2.6;fs.push(Ed(o.ins[0],x,y,r),Er(o.ins[1],x-r*.45,y-r*.45,r*.9,r*.9))}
  for(const x of o.mot||[]){const e=o.mw||4;fs.push(Er(o.cO,x-e/2,wy-e,e,ch*.7+e),Er(o.c,x-e/2,wy-e,e*.6,ch*.7+e),Er(o.n,x-e/2,wy-e,e,e*.45))}
  fs.push(E(o.w,[[0,ty],[t-1,ty+1],[t,ty+2],[t,ty+o.tc-1],[t-1,ty+o.tc],[0,ty+o.tc]]),E(o.wO,[[0,ty+o.tc*.6],[t,ty+o.tc*.6],[t-1,ty+o.tc],[0,ty+o.tc]]));
  const cu=[[-f*.55,N],[f*.55,N],[f,N+2],[f,m],[Math.max(1,f*.4),T],[-Math.max(1,f*.4),T],[-f,m],[-f,N+2]];
  fs.push(Po(o.c,cu));const P=fs[fs.length-1][1],s=(col,q)=>fs.push([col,(a,b)=>P(a,b)&&q(a,b)]);
  s(o.cO,(a,b)=>a>f*.3);s(o.cL,(a,b)=>a<-f*.35&&b<m);s(o.n,(a,b)=>b<N+(o.nl||3));
  if(o.banda)s(o.banda,(a,b)=>b>m+1&&b<m+1+(o.bh||2));
  const cy=o.cy??wy+1,cl=o.cl||5,cw=o.cw||2;
  fs.push(R(C.gr5,-cw/2-.5,cy-1,cw+1,cl+2),R(C.cel,-cw/2,cy,cw,cl),R(C.cya,-cw/2,cy,cw,cl*.45),R(C.bla,-cw/2,cy,1,1));
  fs.push(R(o.ti||o.n,-.5,ty-1,1,o.tc));if(o.mas)fs.push(...o.mas);
  return new Modelo(o.w0||o.span+2,o.h,fs,(o.mot||[]).flatMap(x=>[[-x,wy-(o.mw||4)-1,o.mw||4],[x,wy-(o.mw||4)-1,o.mw||4]]).concat(o.sinH?[]:[[0,N-1,o.hr||4]]))}

const S={};
S.av=[
 avion({span:38,h:32,wy:-7,ch:9,tip:7,sw:1,fw:6,tw:16,tc:5,w:C.pie,wO:C.pie2,wL:C.bla,c:C.cel,cO:C.azu,cL:C.cya,n:C.rojo2,punta:C.rojo2,pw:4,lin:[7],ins:[C.azu,C.sol],ix:11,banda:C.sol}),
 avion({span:32,h:32,wy:-4,ch:9,tip:4,sw:4,fw:5,tw:14,tc:5,w:C.ver,wO:C.ver2,wL:C.ama,c:C.bla,cO:C.gr2,cL:C.bla,n:C.mag,punta:C.mag,pw:4,franja:[C.bla,7,2],banda:C.mag,hr:3}),
 avion({span:46,h:36,wy:-7,ch:11,tip:8,sw:1,fw:7,tw:20,tc:6,mot:[10],mw:5,w:C.rojo2,wO:C.rojo,wL:C.nar,c:C.gr3,cO:C.gr4,cL:C.gr2,n:C.sol,punta:C.pie,pw:4,franja:[C.pie,15,2],cl:6,sinH:1})];
S.scout=avion({span:26,h:23,wy:-5,ch:7,tip:5,sw:1,fw:5,tw:11,tc:4,cl:4,w:C.gr1,wO:C.gr2,wL:C.bla,c:C.gr1,cO:C.gr2,cL:C.bla,n:C.gr4,ins:[C.mor,C.mag],ix:8,ir:2,banda:C.mor,hr:3});
S.fighter=avion({span:28,h:26,wy:-5,ch:8,tip:4,sw:3,fw:5,tw:13,tc:4,w:C.ver2,wO:C.ver3,wL:C.ver,c:C.ver2,cO:C.ver3,cL:C.ver,n:C.mor,punta:C.ama,pw:3,ins:[C.ama,C.mor],ix:8,ir:2,hr:3});
S.kami=avion({span:22,h:26,wy:-1,ch:8,tip:3,sw:6,fw:5,tw:10,tc:4,w:C.rojo2,wO:C.rojo,wL:C.nar,c:C.gr5,cO:C.neg,cL:C.gr4,n:C.ama,franja:[C.ama,5,1],hr:3});
S.heavy=avion({span:58,h:42,wy:-9,ch:12,tip:6,sw:2,fw:9,tw:26,tc:6,mot:[13],mw:7,cl:7,cw:4,cy:-15,w:C.gr3,wO:C.gr4,wL:C.gr2,c:C.gr3,cO:C.gr4,cL:C.gr1,n:C.mor,punta:C.mag,pw:5,lin:[19],ins:[C.bla,C.mor],ix:21,ir:2.6,sinH:1,mas:[D(C.gr5,0,5,2.5),R(C.neg,-.5,2,1,5)]});
S.fort=avion({span:140,h:88,wy:-18,ch:25,tip:10,sw:6,fw:17,tw:56,tc:12,mot:[25,46],mw:10,cl:12,cw:7,cy:-37,nl:5,w:C.gr3,wO:C.gr4,wL:C.gr2,c:C.gr3,cO:C.gr4,cL:C.gr1,n:C.mor,punta:C.mag,pw:9,lin:[15,35,55],ins:[C.bla,C.mor],ix:56,ir:4.5,banda:C.ama,bh:3,sinH:1,mas:[Er(C.gr5,2,-20,1,2),Er(C.gr5,2,-14,1,2),Er(C.gr5,2,-8,1,2)]});
function barco(w,h,big){const b=w/2-1,t=h/2-1,p=(k,q)=>[[0,-t+q],[b*k*.55,-t+q+h*.04],[b*k,-h*.22],[b*k,h*.12],[b*k*.8,h*.3],[b*k*.3,t-q],[0,t-q]],fs=[E(C.gr4,p(1,0)),E(C.gr3,p(.88,1)),E(C.caf,p(.7,h*.045))];
  fs.push([C.caf2,(g=>(a,y)=>g(a,y)&&((Math.floor(y+200)%4)===0))(E('',p(.7,h*.045))[1])]);
  fs.push(R(C.gr4,-b*.45,-h*.14,b*.9,h*.3),R(C.gr2,-b*.45,-h*.14,b*.9,h*.28),R(C.gr1,-b*.45,-h*.14,b*.9,1),R(C.gr3,-b*.28,-h*.09,b*.56,h*.17),D(C.neg,0,-h*.05,b*.18),D(C.neg,0,h*.04,b*.18),D(C.mag,0,h*.11,b*.14));
  if(big)for(let y=-h*.17;y<h*.2;y+=9)fs.push(Ed(C.gr5,b*.68,y,2.4),Er(C.gr2,b*.68-1,y-1,1,1));else fs.push(D(C.gr5,0,-h*.27,2.6),R(C.neg,-.5,-h*.4,1,h*.1));
  return new Modelo(w,h,fs)}
S.boat=barco(16,46);S.ship=barco(48,180,1);
S.zep=new Modelo(70,164,[E(C.mor,[[0,44],[28,62],[32,79],[10,79],[0,70]]),E(C.mag,[[0,44],[28,62],[29,66],[0,50]]),D(C.gr4,0,-4,28,76),D(C.gr3,3,-5,24,74),D(C.gr2,5,-7,18,68),D(C.gr1,8,-10,11,58),D(C.bla,11,-16,4,42),
  [C.gr4,(a,y)=>(a/28)**2+((y+4)/76)**2<=1&&(((Math.floor(y+300)%19)===0)||Math.abs(Math.abs(a/28)-.55*Math.sqrt(1-((y+4)/76)**2))<.022)],
  D(C.bla,0,-22,12),D(C.mor,0,-22,10.5),Po(C.ama,[[0,-31],[8,-22],[0,-13],[-8,-22]]),[C.ama,(a,y)=>(a/28)**2+((y+4)/76)**2<=1&&y>14&&y<18]]);
S.turret=new Modelo(14,18,[Er(C.neg,1,-8,2,9),D(C.gr4,0,2,6),D(C.gr3,-.5,1.5,4.6),D(C.gr1,-1,.8,2)]);
S.aa=new Modelo(20,20,[R(C.caf3,-9,-9,18,18),R(C.caf2,-8,-8,16,16),R(C.pie2,-8,-8,16,2),R(C.pie2,-8,-8,2,16),R(C.gr5,-5,-5,10,10)]);
S.bomb=new Modelo(20,42,[Po(C.caf2,[[-7,-20],[7,-20],[4,-9],[-4,-9]]),R(C.nar,-7,-20,3,6),R(C.caf3,-1,-20,2,10),D(C.caf2,0,5,9,15),D(C.nar,-.8,4.6,7.4,13.6),D(C.sol,-2.6,3,3.6,10),R(C.pie,-8,-4,16,2),R(C.pie,-8,11,16,2),Po(C.caf3,[[0,-1],[4.5,8],[-4.5,8]]),R(C.ama,-.5,2,1,3),R(C.ama,-.5,6,1,1)]);
S.can=new Modelo(16,20,[R(C.caf3,-6,-9,6,4),R(C.neg,2,-9,4,3),R(C.rojo2,-7,-6,14,15),R(C.nar,-7,-6,14,2),R(C.rojo,4,-6,3,15),Po(C.pie,[[-4,-2],[-2,-2],[3,6],[1,6]]),Po(C.pie,[[1,-2],[3,-2],[-2,6],[-4,6]])]);
const med=(a,b,m)=>new Modelo(18,18,[D(b,0,0,8),D(a,-.5,-.5,6.6),...m]);
S.pow=med(C.sol,C.nar,[Po(C.caf3,[[0,-5],[5,0],[2,0],[2,5],[-2,5],[-2,0],[-5,0]])]);
S.esc=med(C.cya,C.azu,[Po(C.bla,[[-4,-4],[4,-4],[4,1],[0,5],[-4,1]]),Po(C.azu,[[0,-3],[3,-3],[3,1],[0,4]])]);
S.rocket=new Modelo(8,14,[Er(C.rojo2,1,2,2,4),R(C.gr1,-1.5,-4,3,9),R(C.bla,-1.5,-4,1,8),R(C.rojo2,-1.5,-6,3,2)]);
S.iman=new Modelo(16,16,[[C.rojo2,(a,b)=>{const r=Math.hypot(a,b-1);return(b>=1&&r<=7&&r>=3)||(b<1&&b>-4&&Math.abs(a)>=3&&Math.abs(a)<7)}],Er(C.bla,3,-7,4,3)]);
S.balaI=new Modelo(16,16,[Er(C.caf,2,-1,4,7),Er(C.sol,2,-1,2,7),Er(C.ama,2.5,-6,3,5),Er(C.bla,2.5,-6,1,3)]);
S.tiro=[raster(5,12,[R(C.rojo2,-.5,2,1,4),R(C.nar,-1,-1,2,4),R(C.sol,-1.5,-5,3,5),R(C.bla,-.5,-5,1,3)],0,1,1,null),raster(5,12,[R(C.nar,-.5,1,1,3),R(C.sol,-1.5,-4,3,5),R(C.ama,-1.5,-5,3,3),R(C.bla,-.5,-5,1,2)],0,1,1,null)];
S.bala=[raster(8,8,[D(C.ros,0,0,3.1),D(C.bla,0,0,1.6)]),raster(8,8,[D(C.ros,0,0,3.1),D('#f6757a',0,0,2.1),R(C.bla,-1,-1,2,2)])];
S.balaG=[raster(12,12,[D(C.rojo2,0,0,5),D(C.sol,0,0,3.8),D(C.bla,0,0,2)]),raster(12,12,[D(C.nar,0,0,5),D(C.ama,0,0,3.2),D(C.bla,0,0,1.6)])];
S.coin=[4,3,2,1,2,3].map((r,i)=>raster(10,10,[D(i>3?C.caf:C.nar,0,0,r,4),D(C.sol,-.4,-.4,Math.max(.6,r-.7),3.3),...(r>2?[R(C.ama,-1,-2,1,3)]:[]),...(r>3?[R(C.caf,1,-1,1,3)]:[])]));
S.muz=[raster(8,8,[D(C.sol,0,0,3),D(C.bla,0,0,1.6)],0,1,1,null),raster(8,8,[Po(C.ama,[[0,-4],[1.5,0],[0,3],[-1.5,0]]),R(C.bla,-.5,-2,1,3)],0,1,1,null)];

/* ---- Explosiones y humo, cuadro a cuadro ---- */
function ruidoPx(n,s,seed){const r=rng(seed),k=Math.ceil(n/s)+1,L=Array.from({length:k*k},r);return(x,y)=>L[((y/s|0)%k)*k+((x/s|0)%k)]}
const FUEGO=[[1.25,C.bla],[1.02,C.ama],[.82,C.sol],[.62,C.nar],[.46,C.rojo2],[.32,C.rojo],[.18,C.caf3],[-9,C.gr5]].map(q=>[q[0],rgb(q[1])]);
function explosion(Rr,seed,n=10){const r=rng(seed),z=Math.ceil(Rr*2.7),lo=Array.from({length:7},()=>[r()*TAU,.25+r()*.5,.38+r()*.3]),nz=ruidoPx(z,Math.max(2,Rr/7|0),seed+1),nz2=ruidoPx(z,Math.max(1,Rr/12|0),seed+2);
  return Array.from({length:n},(_,i)=>{const t=i/(n-1),c=lienzo(z,z),g=c.getContext('2d'),im=g.createImageData(z,z),ex=1-(1-t)**2.4,cre=.4+.75*ex;
    for(let y=0;y<z;y++)for(let x=0;x<z;x++){const X=x+.5-z/2,Y=y+.5-z/2+t*Rr*.15;let m=Math.hypot(X,Y)/(Rr*(.62*cre)*(1-t*.35));
      for(const[a,d,s]of lo)m=Math.min(m,Math.hypot(X-Math.cos(a)*d*Rr*ex,Y-Math.sin(a)*d*Rr*ex)/(Rr*s*cre*(1-t*.3)));
      if(m>1)continue;const q=nz(x,y),h=(1-m)*.55+(1-t)*1.05-q*.3+(bay(x,y)-.5)*.12;if(t>.45&&nz2(x,y)*.7+q*.3<(t-.45)*1.75)continue;
      const k=FUEGO.find(f=>h>f[0])[1],p=(y*z+x)*4;im.data[p]=k[0];im.data[p+1]=k[1];im.data[p+2]=k[2];im.data[p+3]=255}
    g.putImageData(im,0,0);return cuadro(c)})}
S.boom=[7,14,26,46].map((r,i)=>[1,2,3].slice(0,i>2?2:3).map(k=>explosion(r,i*50+k*7,i>1?12:9)));
S.humo=[[C.sol,2],[C.nar,2.6],[C.gr4,3],[C.gr4,2.4],[C.gr5,1.6]].map(([c,r])=>raster(8,8,[D(c,0,0,r)],0,1,1,null));
S.agua=[2,4,6,7].map((r,i)=>raster(18,18,[[C.bla,(a,b)=>{const q=Math.hypot(a,b*1.3);return q<=r&&q>r-1.4&&(i<2||bay(a+9|0,b+9|0)>i*.22)}]],0,1,1,null));
S.aro=[6,12,18,24,29].map((r,i)=>raster(64,64,[[i<2?C.bla:i<4?C.ama:C.nar,(a,b)=>{const q=Math.hypot(a,b);return q<=r&&q>r-(i<3?2:1)&&(i<2||bay(a+32|0,b+32|0)>i*.17)}]],0,1,1,null));

/* ---- Mapas ---- */
const MIS=[
 {n:'Archipiélago',deep:['#143a66','#17446f'],mid:'#1c5a86',sh:'#2b85a6',foam:'#b5e3e2',sand:['#c79c68','#e0c389'],land:['#1f4d3c','#2a6545','#3b7f4a'],arb:['#143233','#265c42','#4c9a4b'],lv:.565,nube:['#7f93b5','#a9bbd2','#cfdbe8'],boss:'fort'},
 {n:'Estrecho de Cobre',deep:['#3d2145','#48284d'],mid:'#673450',sh:'#9a4f52',foam:'#f3bd84',sand:['#c67a4b','#e39a5c'],land:['#4b2e38','#623d3e','#7d5145'],arb:['#2e1e2e','#5a3a3a','#96683f'],lv:.56,nube:['#8a5266','#b56f6c','#dd9a7c'],boss:'ship'},
 {n:'Costa helada',deep:['#164a62','#1a566e'],mid:'#27708a',sh:'#55a5b5',foam:'#effcff',sand:['#93b6ca','#b4d0de'],land:['#a9c1d4','#c6d8e5','#e3eef5'],arb:['#163a40','#1f5a55','#a9d5d5'],lv:.555,nube:['#6f96aa','#93b6c6','#b9d3dd'],boss:'zep'},
 {n:'Dunas de Azufre',deep:['#12525a','#165f64'],mid:'#1f7a78',sh:'#4aa392',foam:'#d6f0c4',sand:['#c07f42','#d69a55'],land:['#94562f','#ad6a38','#c68346'],arb:['#3b3a24','#4f6a35','#7f9a45'],lv:.47,nube:['#a5784f','#c49a6a','#dfc090'],boss:'fort'},
 {n:'Mar de tormenta',deep:['#1a2136','#202941'],mid:'#2b3a55',sh:'#436079',foam:'#a5bccb',sand:['#5f5f66','#7b7a78'],land:['#20353a','#2b4742','#3a5a4b'],arb:['#141f2b','#22403c','#44684f'],lv:.58,nube:['#3a4560','#505d79','#6d7a94'],boss:'ship',lluvia:1},
 {n:'Selva de noche',deep:['#0e1233','#131940'],mid:'#1a2856',sh:'#235272',foam:'#6fa8bd',sand:['#3b3f5c','#50546f'],land:['#0f2b33','#15393a','#1d4a42'],arb:['#0a1a26','#143c38','#2d6a4c'],lv:.50,nube:['#262c55','#363d6b','#4c5485'],boss:'zep',noche:1}];
const MW=640,BH=800;
function campo(w,h,cells,seed){const out=new Float32Array(w*h),r=rng(seed);let amp=1,tot=0;
  for(const c of cells){const gw=Math.ceil(w/c)+2,gh=h/c,L=Float32Array.from({length:gw*gh},r);tot+=amp;
    for(let y=0;y<h;y++){const fy=y/c,y0=fy|0,y1=(y0+1)%gh;let v=fy-y0;v=v*v*(3-2*v);
      for(let x=0;x<w;x++){const fx=x/c,x0=fx|0;let u=fx-x0;u=u*u*(3-2*u);const a=L[y0*gw+x0],b=L[y0*gw+x0+1],d=L[y1*gw+x0],e=L[y1*gw+x0+1];out[y*w+x]+=amp*(a+(b-a)*u+(d-a)*v+(a-b-d+e)*u*v)}}
    amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=tot;return out}
function arbol(b,t){const[o,m,l]=b.arb;if(b===MIS[2])return raster(9,11,[E(o,[[0,-5],[4,4],[0,4]]),E(m,[[0,-5],[3,2],[0,2]]),R(l,-1,-4,1,3),R(l,-2,0,2,1)],0,1,1,null);
  const r=t?3.4:2.6;return raster(9,9,[D(o,.6,.8,r+.5),D(m,0,0,r),D(l,-1,-1,r*.45)],0,1,1,null)}
const mapas={};
/* Tres cuadros por mapa: la espuma y los destellos del agua se mueven, el resto queda igual */
function mapa(idx){if(mapas[idx])return mapas[idx];
  const b=MIS[idx],r=rng(77+idx*13),f=campo(MW,BH,[160,80,40,20,8],31+idx*7),bos=campo(MW,BH,[80,40,20],900+idx),q=(x,y)=>f[((y+BH)%BH)*MW+clamp(x,0,MW-1)]-b.lv;
  const K={d0:rgb(b.deep[0]),d1:rgb(b.deep[1]),m:rgb(b.mid),s:rgb(b.sh),f:rgb(b.foam),a0:rgb(b.sand[0]),a1:rgb(b.sand[1]),l:b.land.map(rgb),ac:rgb(b.arb[0])};
  /* con acorazado de jefe, canal de mar abierto al centro del mapa */
  if(b.boss==='ship')for(let y=0;y<BH;y++)for(let x=0;x<MW;x++){const d=Math.abs(x-MW/2);if(d<225)f[y*MW+x]-=.2*Math.min(1,(225-d)/45)}
  const cs=[0,1,2].map(fr=>{const c=lienzo(MW,BH),g=c.getContext('2d'),im=g.createImageData(MW,BH),d=im.data;
    for(let y=0;y<BH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,h=f[i]-b.lv,t=bay(x,y)-.5;let k;
      if(h>.016){const s=q(x+2,y+2)-h,n=1-s*34+t*.9;k=q(x,y+3)<.014?K.ac:K.l[clamp(Math.round(n),0,2)]}
      else if(h>0)k=h+t*.01>.008?K.a1:K.a0;
      else if(h>-.004||Math.abs(h+.013+fr*.006)<.0016)k=K.f;
      else if(h>-.034+t*.012)k=K.s;else if(h>-.08+t*.02)k=K.m;else k=h>-.16+t*.05?K.d1:K.d0;
      const p=i*4;d[p]=k[0];d[p+1]=k[1];d[p+2]=k[2];d[p+3]=255}
    g.putImageData(im,0,0);return g});
  const cada=fn=>cs.forEach((g,i)=>fn(g,i));
  for(let n=0;n<900;n++){const x=r()*(MW-8)|0,y=r()*(BH-3)|0,h=q(x+3,y),ph=r()*3|0,l=2+r()*4|0;if(h>-.05)continue;cada((g,i)=>{const z=(i+ph)%3;if(z===2)return;g.fillStyle=h>-.1?b.sh:b.mid;g.fillRect(x+z,y,l+z,1);g.fillRect(x-1+z,y+1,1,1);g.fillRect(x+l+z*2,y+1,1,1)})}
  const ocu=[],libre=(x,y,w,h,tierra)=>{if(ocu.some(o=>x<o[0]+o[2]+8&&o[0]<x+w+8&&y<o[1]+o[3]+8&&o[1]<y+h+8))return 0;
    for(let j=0;j<=5;j++)for(let i=0;i<=3;i++){const h2=q(x+w*i/3|0,y+h*j/5|0);if(tierra?h2<.024:h2>-.045)return 0}return 1};
  const caja=(g,x,y,w,h,c1,c2,c3)=>{g.fillStyle=C.neg;g.fillRect(x+1,y+1,w+1,h+1);g.fillStyle=c2;g.fillRect(x,y,w,h);g.fillStyle=c1;g.fillRect(x,y,w,h/2|0);g.fillStyle=c3;g.fillRect(x,y,w,1)};
  let bases=0;for(let n=0;n<2500&&bases<4;n++){const x=6+r()*(MW-50)|0,y=8+r()*(BH-90)|0;if(!libre(x,y,30,62,1))continue;bases++;ocu.push([x,y,30,62]);cada((g,i)=>{
      g.fillStyle=b.sand[0];g.fillRect(x-2,y-2,34,66);g.fillStyle='#4b5063';g.fillRect(x,y,9,62);g.fillRect(x+9,y+44,20,5);g.fillStyle='#5f657a';g.fillRect(x+1,y,1,62);g.fillStyle='#d9d9cf';for(let j=4;j<58;j+=7)g.fillRect(x+4,y+j,1,4);
      for(let j=0;j<3;j++)caja(g,x+16,y+4+j*12,11,8,b.noche?'#46506e':C.gr2,b.noche?'#343c58':C.gr3,b.noche?'#5a6688':C.gr1);caja(g,x+14,y+53,6,6,C.rojo2,C.rojo,C.nar);
      if(b.noche)for(let j=0;j<62;j+=7){g.fillStyle=(j/7+i)%3?C.sol:C.bla;g.fillRect(x-1,y+j,1,1);g.fillRect(x+9,y+j,1,1)}})}
  let pue=0;for(let n=0;n<1500&&pue<9;n++){const x=6+r()*(MW-40)|0,y=8+r()*(BH-40)|0;if(!libre(x,y,24,20,1))continue;pue++;ocu.push([x,y,24,20]);const cas=Array.from({length:6},(_,i)=>[x+(i%3)*8+r()*2|0,y+(i/3|0)*10+r()*3|0,r()*3|0]);
      cada((g,fr)=>cas.forEach(([a,c,t],i)=>{caja(g,a,c,5,5,[C.rojo2,C.caf,C.gr2][t],[C.rojo,C.caf2,C.gr3][t],[C.nar,C.pie2,C.gr1][t]);if(b.noche&&(i+fr)%5){g.fillStyle=C.sol;g.fillRect(a+2,c+3,1,1)}}))}
  const ar=[arbol(b,0),arbol(b,1)],ps=[];for(let n=0;n<(b===MIS[3]?1500:5200);n++){const x=r()*MW|0,y=4+r()*(BH-10)|0;if(q(x,y)<.026||bos[y*MW+x]<.5+r()*.12||ocu.some(o=>x>o[0]-6&&x<o[0]+o[2]+6&&y>o[1]-6&&y<o[1]+o[3]+6))continue;ps.push([x,y,r()*2|0])}
  ps.sort((a,c)=>a[1]-c[1]);cada(g=>ps.forEach(([x,y,t])=>g.drawImage(ar[t].s,x-5,y-5)));
  let nav=0;for(let n=0;n<900&&nav<7;n++){const x=10+r()*(MW-60)|0,y=20+r()*(BH-110)|0;if(!libre(x,y,30,80,0))continue;nav++;ocu.push([x,y,30,80]);const m=raster(16,46,S.boat.fs.map(s=>s.slice()),0);
      cada((g,i)=>{g.fillStyle=b.foam;for(let j=0;j<34;j++)for(const s of[-1,1])if((j+i*2)%5<3-j/16)g.fillRect(x+15+s*(5+j*.28)|0,y+38+j,2,1);g.globalAlpha=.8;g.drawImage(m.s,x+6,y-2);g.globalAlpha=1})}
  /* nubes: masas de discos en tres tonos con borde tramado */
  const nub=Array.from({length:5},(_,k)=>{const rr=rng(idx*31+k),w=70+rr()*70|0,h=34+rr()*26|0,ds=Array.from({length:11},()=>{const a=rr()*TAU,z=rr();return[w/2+Math.cos(a)*z*w*.32,h/2+Math.sin(a)*z*h*.24,6+rr()*h*.24]}),c=lienzo(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),cc=b.nube.map(rgb),d=(x,y)=>Math.max(...ds.map(o=>1-Math.hypot(x-o[0],y-o[1])/o[2]));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const z=d(x,y);if(z<=0||(z<.14&&(x+y)&1))continue;const k2=cc[d(x+3,y+4)<=.05?0:d(x-3,y-3)<=.12+bay(x,y)*.12?2:1],p=(y*w+x)*4;im.data[p]=k2[0];im.data[p+1]=k2[1];im.data[p+2]=k2[2];im.data[p+3]=255}
    g.putImageData(im,0,0);return cuadro(c)});
  const rn=rng(idx+5),pos=Array.from({length:7},(_,i)=>[rn()*MW-40|0,(i+rn()*.6)*(640/7)|0,rn()*5|0]);
  return mapas[idx]={b,cs:cs.map(g=>g.canvas),q,nub,pos,libre:(x,y,w,h,t)=>{for(let j=0;j<=4;j++)for(let i=0;i<=2;i++){const z=q(x-w/2+w*i/2|0,y-h/2+h*j/4|0);if(t?z<.02:z>-.03)return 0}return 1}}}

/* Rótulo en pixel: texto chico, umbral, degradado por bandas y borde doble */
function rotulo(cv,lineas,px){const m=lienzo(10,10).getContext('2d');m.font=`700 ${px}px Pixelify`;const w=Math.ceil(Math.max(...lineas.map(l=>m.measureText(l).width)))+10,lh=px*.86|0,h=lh*lineas.length+14,c=lienzo(w,h),g=c.getContext('2d',{willReadFrequently:true});
  g.font=m.font;g.textBaseline='alphabetic';lineas.forEach((l,i)=>g.fillText(l,4,3+px*.8+i*lh|0));const a=g.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>120;
  cv.width=w;cv.height=h;const o=cv.getContext('2d'),B=[C.bla,C.ama,C.ama,C.sol,C.sol,C.nar,C.rojo2];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=null;if(on(x,y)){const i=Math.min(lineas.length-1,(y-3)/lh|0),t=(y-3-i*lh)/lh;k=B[clamp((t-.12)*8+(bay(x,y)-.5)*.9|0,0,6)]}
    else{let v=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)v|=on(x+i,y+j);if(v)k=C.neg;else for(let j=1;j<4&&!k;j++)for(let i=-1;i<2;i++)if(on(x+i,y-j-1))k=j<3?C.rojo:C.neg}
    if(k){o.fillStyle=k;o.fillRect(x,y,1,1)}}return w}
