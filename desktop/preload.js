'use strict';
const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('microtwin',{savePdf:title=>ipcRenderer.invoke('save-pdf',String(title))});
