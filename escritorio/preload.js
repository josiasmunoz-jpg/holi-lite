const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('escritorio',{leer:()=>ipcRenderer.sendSync('leer'),guardar:t=>ipcRenderer.send('guardar',t),salir:()=>ipcRenderer.send('salir'),llena:()=>ipcRenderer.sendSync('llena'),pantalla:()=>ipcRenderer.sendSync('pantalla')});
