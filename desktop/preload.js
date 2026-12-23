'use strict';
const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('microtwin',{
  savePdf:title=>ipcRenderer.invoke('save-pdf',String(title)),
  signIn:()=>ipcRenderer.invoke('sign-in'),
  cancelSignIn:()=>ipcRenderer.invoke('sign-in-cancel')
});
