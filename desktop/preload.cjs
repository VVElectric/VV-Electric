const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("vvDesktop", Object.freeze({isDesktop:true,notify:(payload)=>ipcRenderer.invoke("vv-desktop:notify",payload)}));
