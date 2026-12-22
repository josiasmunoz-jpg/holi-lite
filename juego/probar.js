// Prueba el juego en Chromium: un piloto automático vuela las misiones comprando mejoras. 
// Uso: [TORPE=1] [VUELOS=14] node probar.js [carpeta de capturas]. TORPE simula a alguien que reacciona lento.
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2];
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),err=[];
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&err.push(m.text()));
 const foto=async n=>{if(out)await p.screenshot({path:path.join(out,n+'.png')})};
 await p.goto('file://'+path.join(__dirname,'index.html'));await p.waitForTimeout(600);await foto('hangar');
 await p.evaluate(()=>{self.vuela=(seg,torpe)=>{const A=albatros;for(let i=0;i<seg*60&&A.estado==='juego';i++){const {G,P,H}=A;
   if(i%(torpe?26:6)===0){let mejor=null,mv=1e9;const metas=[...G.it,...G.co.slice(0,8)],ob=G.boss||G.e.filter(e=>e.y>0&&e.y<P.y-40).sort((a,b)=>b.y-a.y)[0];
     for(let j=0;j<(torpe?9:40);j++){const x=j?16+Math.random()*268:P.x,y=j?H*.5+Math.random()*(H*.5-35):P.y;let c=Math.hypot(x-P.x,y-P.y)*.25+Math.abs(y-H*.78)*.12;
       for(const t of[.12,.3,.5]){if(!torpe||i%52)for(const q of G.eb){const d=Math.hypot(q.x+q.vx*t-x,q.y+q.vy*t-y);if(d<26)c+=(26-d)*9}for(const e of G.e){const d=Math.hypot(e.x-x,e.y+60*t-y);if(d<48)c+=(48-d)*6}}
       if(ob)c+=Math.abs(ob.x-x)*.5;for(const m of metas)if(Math.hypot(m.x-x,m.y-y)<30)c-=m.k?70:12;if(c<mv){mv=c;mejor=[x,y]}}
     [P.tx,P.ty]=mejor}
   if(G.esp>=G.espT&&(G.e.length>3||G.boss))A.especial();A.update(1/60)}}});
 let ok=0;
 for(let v=0;v<+(process.env.VUELOS||14);v++){
  const r=await p.evaluate(torpe=>{const A=albatros;A.sim=true;for(let q=1;q;){q=0;for(const k of['canon','tanque','canon','esp','iman'])if(A.save.up[k]<8&&A.costo(k)<=A.save.coins){A.save.coins-=A.costo(k);A.save.up[k]++;q=1}}
    const m=A.save.max;A.empezar(m);vuela(400,torpe);const G=A.G;return{mision:m,gana:G.gana,t:Math.round(G.t),oro:G.oro,derribos:Math.round(100*G.kills/G.tot),fuel:Math.round(100*G.fuel/G.max),ola:G.i+'/'+G.ow.length,jefe:G.boss?Math.round(100*G.boss.hp/G.boss.mx):'-',up:JSON.stringify(A.save.up),fin:A.estado}},!!process.env.TORPE);
  console.log(JSON.stringify(r));ok+=r.gana;if(r.fin!=='fin')err.push('la misión no terminó')}
 await foto('resultado');
 if(out)for(const m of[1,2,3,4,5,6])for(const [n,s] of[['a',22],['jefe',0]]){await p.evaluate(([m,s])=>{const A=albatros;A.sim=true;A.save.av=(m-1)%3;A.empezar(m);A.G.pow=3;A.G.fuel=A.G.max=2000;if(s)vuela(s);else{A.G.i=A.G.ow.length;vuela(8.5)}A.sim=false},[m,s]);await p.waitForTimeout(120);await foto('m'+m+n)}
 await p.evaluate(()=>{albatros.sim=false;albatros.hangar()});
 await p.click('#go');await p.waitForTimeout(500);const x0=await p.evaluate(()=>albatros.P.x);
 const cdp=await p.context().newCDPSession(p),tt=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
 await tt('touchStart',200,600);for(let i=1;i<9;i++)await tt('touchMove',200+i*10,600);await tt('touchEnd');await p.waitForTimeout(250);
 const x1=await p.evaluate(()=>albatros.P.x);console.log('arrastre',x0,'->',x1);if(x1<x0+40)err.push('el arrastre no mueve el avión');
 await p.click('#pausa');await foto('pausa');if(await p.evaluate(()=>albatros.estado)!=='pausa')err.push('la pausa no funciona');
 await p.setViewportSize({width:1280,height:720});await p.click('#salir');await p.waitForTimeout(300);await foto('escritorio');
 await p.setViewportSize({width:360,height:600});await p.waitForTimeout(200);await foto('chico');
 console.log('ganadas',ok,'errores',err);await b.close();process.exit(err.length?1:0)
})();
