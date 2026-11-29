const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
if(!process.versions.electron){
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE
 const result=require('node:child_process').spawnSync(require('electron'),[__filename],{env,encoding:'utf8',windowsHide:true,timeout:30000})
 process.stdout.write(result.stdout||'');process.stderr.write(result.stderr||'');process.exit(result.status??1)
}
const {app,BrowserWindow}=require('electron'),root=path.join(__dirname,'..')
fs.mkdirSync(path.join(root,'.private'),{recursive:true});app.setPath('userData',fs.mkdtempSync(path.join(root,'.private','stagger-')))
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false,width:1440,height:900,webPreferences:{backgroundThrottling:false}})
 await win.loadFile(path.join(root,'dist/index.html'))
 await new Promise(r=>setTimeout(r,400))
 for(const label of ['每周','每月','每日','每周','每日']){
   const delays=await win.webContents.executeJavaScript(`(async()=>{document.querySelector('nav button[aria-label="${label}"]').click();await new Promise(r=>setTimeout(r,15));return [...document.querySelectorAll('.gs-page-enter .gs-card')].filter(e=>e.getBoundingClientRect().width>0).flatMap(e=>e.getAnimations().filter(a=>a.effect.getKeyframes().some(k=>k.translate)).map(a=>a.effect.getTiming().delay)).sort((a,b)=>a-b)})()`)
   assert.ok(delays.length>=2,`${label}: animation should target actual cards`)
   delays.forEach((delay,i)=>assert.equal(delay,i*50,`${label}: 50ms stagger`))
   await new Promise(r=>setTimeout(r,700))
 }
 console.log('PASS: daily/weekly/monthly and repeat navigation restart card animations at 50ms intervals')
 win.destroy();app.quit()
}).catch(e=>{console.error(e);app.exit(1)})
