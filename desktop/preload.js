'use strict';
const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('microtwin',{
  savePdf:title=>ipcRenderer.invoke('save-pdf',String(title)),
  signIn:()=>ipcRenderer.invoke('sign-in'),
  cancelSignIn:()=>ipcRenderer.invoke('sign-in-cancel'),
  updateInfo:()=>ipcRenderer.invoke('update-info'),
  updateCheck:()=>ipcRenderer.invoke('update-check'),
  updateDownload:()=>ipcRenderer.invoke('update-download'),
  updateInstall:()=>ipcRenderer.invoke('update-install'),
  updateStore:()=>ipcRenderer.invoke('update-store'),
  onUpdateProgress:f=>{ipcRenderer.on('update-progress',(e,p)=>f(Number(p)||0))}
});
