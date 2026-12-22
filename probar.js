// Prueba el juego en Chromium: un piloto automático vuela las misiones comprando mejoras. 
// Uso: [TORPE=1] [VUELOS=14] node probar.js [carpeta de capturas]. TORPE simula a alguien que reacciona lento.
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2];
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),err=[];
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&err.push(m.text()));
 const foto=async n=>{if(out)await p.screenshot({path:path.join(out,n+'.png')})};
 await p.goto('file://'+path.join(__dirname,'index.html'));await p.waitForTimeout(600);await foto('titulo0');
 await p.evaluate(()=>{self.vuela=(seg,torpe)=>{const A=albatros;for(let i=0;i<seg*60&&A.estado==='juego';i++){const {G,P,H,W}=A;
   if(i%(torpe?26:6)===0){let mejor=null,mv=1e9;const metas=[...G.it,...G.co.slice(0,8)],ob=G.boss||G.e.filter(e=>e.y>0&&e.y<P.y-24).sort((a,b)=>(b.y-Math.abs(b.x-P.x)*.6)-(a.y-Math.abs(a.x-P.x)*.6))[0];
     for(let j=0;j<(torpe?10:44);j++){const x=j?14+Math.random()*(W-28):P.x,y=j?H*.45+Math.random()*(H*.55-20):P.y;let c=Math.hypot(x-P.x,y-P.y)*.35+Math.abs(y-H*.8)*.2;
       if(!torpe||i%52)for(const t of[.12,.3,.5])for(const q of G.eb){const d=Math.hypot(q.x+q.vx*t-x,q.y+q.vy*t-y);if(d<16)c+=(16-d)*14}
       for(const e of G.e){const d=Math.hypot(e.x-x,e.y+18-y);if(d<28)c+=(28-d)*9}
       if(ob)c+=Math.abs(ob.x-x)*.8;for(const m of metas)if(Math.hypot(m.x-x,m.y-y)<20)c-=m.k?80:12;if(c<mv){mv=c;mejor=[x,y]}}
     const d=Math.hypot(mejor[0]-P.x,mejor[1]-P.y);self.meta=mejor}
   /* misma velocidad que con teclado */
   {const [mx,my]=self.meta,d=Math.hypot(mx-P.x,my-P.y)||1,v=Math.min(d,190/60);P.x=P.tx=P.x+(mx-P.x)/d*v;P.y=P.ty=P.y+(my-P.y)/d*v}
   if(!torpe&&G.eb.some(q=>Math.hypot(q.x-P.x,q.y-P.y)<11))A.tonel();
   if(G.esp>=G.espT&&(G.e.length>3||G.boss))A.especial();A.update(1/60)}}});
 let ok=0;
 for(let v=0;v<+(process.env.VUELOS||14);v++){
  const r=await p.evaluate(torpe=>{const A=albatros;A.sim=true;for(let q=1;q;){q=0;for(const k of['canon','tanque','canon','esp','iman'])if(A.save.up[k]<8&&A.costo(k)<=A.save.coins){A.save.coins-=A.costo(k);A.save.up[k]++;q=1}}
    const m=A.save.max;A.empezar(m);vuela(400,torpe);const G=A.G;return{mision:m,gana:G.gana,t:Math.round(G.t),oro:G.oro,derribos:Math.round(100*G.kills/G.tot),fuel:Math.round(100*G.fuel/G.max),ola:G.i+'/'+G.ow.length,jefe:G.boss?Math.round(100*G.boss.hp/G.boss.mx):'-',up:JSON.stringify(A.save.up),fin:A.estado}},!!process.env.TORPE);
  console.log(JSON.stringify(r));ok+=r.gana;if(r.fin!=='fin')err.push('la misión no terminó')}
 await foto('resultado');
 if(out)for(const m of[1,2,3,4,5,6])for(const [n,s] of[['a',22],['jefe',0]]){await p.evaluate(([m,s])=>{const A=albatros;A.sim=true;A.save.av=(m-1)%3;A.empezar(m);A.G.pow=3;A.G.fuel=A.G.max=2000;if(s)vuela(s);else{A.G.i=A.G.ow.length;vuela(8.5)}A.sim=false},[m,s]);await p.waitForTimeout(120);await foto('m'+m+n)}
 await p.evaluate(()=>{albatros.sim=false;albatros.hangar()});await p.waitForTimeout(150);await foto('hangar');
 /* teclado: del título a volar sin tocar el mouse */
 const est=()=>p.evaluate(()=>albatros.estado),t=async(...k)=>{for(const q of k){await p.keyboard.press(q);await p.waitForTimeout(60)}},pide=async(e,m)=>{const a=await est();if(a!==e)err.push(m+': quedó en '+a)};
 await t('Escape');await pide('titulo','Esc en el hangar');await foto('titulo');await t('ArrowDown','Enter');await pide('opc','menú con flechas');
 const v0=await p.evaluate(()=>albatros.save.vm);await t('ArrowRight');if(await p.evaluate(()=>albatros.save.vm)!==v0+1)err.push('el volumen no sube con la flecha');await foto('opciones');
 await t('Escape','Enter');await pide('hangar','Jugar');const u=await p.evaluate(()=>{albatros.save={...albatros.save,coins:9999};albatros.hangar();return albatros.save.up.iman});
 await t('ArrowUp');const f=await p.evaluate(()=>document.activeElement.id);if(f!=='u_iman')err.push('foco esperado en imán, quedó en '+f);await t('Enter');if(u<8&&await p.evaluate(()=>albatros.save.up.iman)!==u+1)err.push('no se compró la mejora');
 await t('ArrowDown','Enter');await pide('juego','Despegar');
 const x0=await p.evaluate(()=>albatros.P.x);await p.keyboard.down('KeyD');await p.waitForTimeout(400);await p.keyboard.up('KeyD');const x1=await p.evaluate(()=>albatros.P.x);if(x1<x0+30)err.push('el teclado no mueve el avión');
 await t('Shift');if(await p.evaluate(()=>albatros.G.tonE)<=0)err.push('el tonel no funciona');await foto('tonel');
 await p.mouse.move(300,500);await p.waitForTimeout(500);if(await p.evaluate(()=>Math.abs(albatros.P.x/albatros.W-300/1280))>.05)err.push('el mouse no mueve el avión');
 await t('Escape');await pide('pausa','pausa');await foto('pausa');await t('Escape');await pide('juego','seguir');await t('Escape');
 await p.evaluate(()=>{const b=Array.from({length:17},()=>({pressed:false}));self.pad={connected:true,buttons:b,axes:[0,0]};navigator.getGamepads=()=>[pad]});
 const bot=async i=>{for(const v of[true,false]){await p.evaluate(([i,v])=>{pad.buttons[i].pressed=v},[i,v]);await p.waitForTimeout(80)}};await bot(0);await pide('juego','A del mando');
 await p.evaluate(()=>{pad.axes[0]=1});const g0=await p.evaluate(()=>albatros.P.x);await p.waitForTimeout(300);await p.evaluate(()=>{pad.axes[0]=0});if(await p.evaluate(()=>albatros.P.x)<g0+20)err.push('la palanca no mueve el avión');await bot(9);await pide('pausa','Start del mando');
 await p.evaluate(()=>albatros.hangar());
 for(const [n,w,h] of[['full',1920,1080],['ultra',2560,1080],['chico',800,520],['cel',844,390],['parado',390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);await foto('v_'+n);
  const mal=await p.evaluate(()=>{const s=document.getElementById('stage').getBoundingClientRect();return[...document.querySelectorAll('#hangar button')].filter(b=>{const r=b.getBoundingClientRect();return r.right>s.right+1||r.bottom>s.bottom+1||r.top<s.top-1}).map(b=>b.id)});if(mal.length)err.push(n+' corta botones: '+mal)}
 console.log('ganadas',ok,'errores',err);await b.close();process.exit(err.length?1:0)
})();
