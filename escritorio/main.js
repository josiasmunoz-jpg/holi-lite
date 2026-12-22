// Ventana de Windows. La partida se guarda en un archivo para que Steam Cloud pueda sincronizarla.
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('fs'),path=require('path');
app.setName('Escuadron Albatros');
const archivo=()=>path.join(app.getPath('userData'),'partida.json');
let v;
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(v){if(v.isMinimized())v.restore();v.focus()}});
 ipcMain.on('leer',e=>{try{e.returnValue=fs.readFileSync(archivo(),'utf8')}catch{e.returnValue='null'}});
 ipcMain.on('guardar',(e,t)=>{try{if(typeof t!=='string')return;const f=archivo();fs.writeFileSync(f+'.tmp',t);fs.renameSync(f+'.tmp',f)}catch(err){console.error('No se pudo guardar',err)}});
 ipcMain.on('llena',e=>{e.returnValue=v.isFullScreen()});
 ipcMain.on('pantalla',e=>{const f=!v.isFullScreen();v.setFullScreen(f);e.returnValue=f});
 ipcMain.on('salir',()=>app.quit());
 app.whenReady().then(()=>{
  v=new BrowserWindow({width:1280,height:720,minWidth:800,minHeight:500,useContentSize:true,fullscreen:!process.argv.includes('--ventana'),backgroundColor:'#0b0d1a',autoHideMenuBar:true,title:'Escuadrón Albatros',
   webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,autoplayPolicy:'no-user-gesture-required'}});
  v.removeMenu();v.webContents.setWindowOpenHandler(()=>({action:'deny'}));v.webContents.on('will-navigate',e=>e.preventDefault());
  v.loadFile(path.join(__dirname,'..','index.html'))});
 app.on('window-all-closed',()=>app.quit());
}
