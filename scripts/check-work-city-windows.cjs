const {app,BrowserWindow}=require('electron')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'city-windows-'))
app.setPath('userData',directory);app.disableHardwareAcceleration()
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false,width:1480,height:900,webPreferences:{offscreen:true,backgroundThrottling:false}})
 await win.loadFile(path.resolve('dist/index.html'))
 const uri=await win.webContents.executeJavaScript(`(async()=>{
 const image=new Image();image.src='./work-city-editable-monument-v10.png';await image.decode()
 const canvas=document.createElement('canvas');canvas.width=2200;canvas.height=550
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,680,350,1000,250,0,0,2200,550)
 return canvas.toDataURL('image/png')
 })()`)
 fs.writeFileSync(path.join(directory,'source-facades.png'),Buffer.from(uri.split(',')[1],'base64'))
 console.log(directory);app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
