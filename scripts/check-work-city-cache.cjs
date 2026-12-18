const {app,BrowserWindow}=require('electron')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict')
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'city-cache-'))
app.setPath('userData',directory);app.disableHardwareAcceleration()
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false,width:1480,height:900,webPreferences:{offscreen:true,backgroundThrottling:false}})
 const requested=[];win.webContents.session.webRequest.onBeforeRequest((details,callback)=>{requested.push(details.url);callback({})})
 const run=s=>win.webContents.executeJavaScript(s)
 const wait=async expr=>{for(let i=0;i<240;i++){if(await run(expr))return;await new Promise(r=>setTimeout(r,100))}throw Error(expr)}
 await win.loadFile(path.resolve('dist/index.html'))
 await wait("!!document.querySelector('button[aria-label=总览]')")
 await run("document.querySelector('button[aria-label=总览]').click()")
 await wait("!!document.querySelector('.work-city-ocean-backdrop')&&!document.querySelector('.work-city-loading')")
 for(const skin of ['default','forest','dark']){
  await run(`document.documentElement.dataset.skin=${JSON.stringify(skin)}`)
  await wait(`document.querySelector('.work-city-page')?.dataset.backgroundTheme===${JSON.stringify(skin)}&&!document.querySelector('.work-city-loading')`)
  for(let n=0;n<3;n++){
   await run("document.querySelector('button[aria-label=每日]').click()")
   await wait("!document.querySelector('.work-city-page')")
   const frame=await run(`(async()=>{
    const NativeImage=window.Image;let created=0;window.Image=class extends NativeImage{constructor(...args){super(...args);created++}}
    document.querySelector('button[aria-label=总览]').click()
    await new Promise(requestAnimationFrame)
    const canvas=document.querySelector('.work-city-canvas'),header=document.querySelector('[data-city-header=true]')
    const result={created,loading:!!document.querySelector('.work-city-loading'),alpha:canvas?.getContext('2d').getImageData(10,10,1,1).data[3],entries:document.querySelectorAll('.work-city-accessible button').length,background:header&&getComputedStyle(header).backgroundImage}
    window.Image=NativeImage;return result
   })()`)
   assert.equal(frame.created,0,'Reuse decoded images instead of creating fresh image instances')
   assert.equal(frame.loading,false,'Cached overview must be ready on the first animation frame')
   assert.equal(frame.alpha,255,'The current sea must be painted on the first animation frame')
   assert.equal(frame.entries,12);assert.equal(frame.background,'none','No legacy header island image')
  }
 }
 assert.ok(!requested.some(url=>/work-city-(parallelogram-island-v7|continuous-ocean-v3|year-new-chinese-3d|user-atlas|natural-island-v1)\.png/.test(url)),'No legacy city assets should be requested')
 await run("document.getElementById('daily-report-result-title')?.closest('[role=dialog]')?.querySelector('[aria-label=关闭]')?.click()")
 await run("document.querySelector('button[aria-label=总览]').click()")
 await wait("!!document.querySelector('.work-city-page')&&!document.querySelector('.work-city-loading')")
 // capturePage observes compositor frames, which can lag behind DOM/RAF checks.
 await new Promise(resolve=>setTimeout(resolve,350))
 fs.writeFileSync(path.join(directory,'cached-overview.png'),(await win.webContents.capturePage()).toPNG())
 console.log('PASS: no legacy assets; 9 route returns across 3 themes ready on first frame with decoded-image reuse.',directory)
 app.exit(0)
}).catch(error=>{console.error(error);app.exit(1)})
