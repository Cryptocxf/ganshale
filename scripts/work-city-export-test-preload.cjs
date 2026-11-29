const {contextBridge,ipcRenderer}=require('electron')
// The integration fixture exposes only the capture API, after renderer startup.
contextBridge.exposeInMainWorld('workCityCaptureTest',{capture:()=>ipcRenderer.invoke('ganshale:export-work-city-image')})
