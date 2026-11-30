// Run with Electron after npm run build. Never use the client's profile or launch its main process.
const { app, BrowserWindow, ipcMain, nativeImage } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const assert = require('node:assert/strict')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'work-city-check-'))
app.setPath('userData', profile)
app.disableHardwareAcceleration()
app.whenReady().then(async () => {
  const win = new BrowserWindow({show:false,width:1480,height:900,webPreferences:{backgroundThrottling:false,offscreen:true,preload:path.resolve('scripts/work-city-export-test-preload.cjs')}})
  let lastCapture=null
  const captureHandler=require('../electron/workCityCapture.cjs').createWorkCityCaptureHandler(()=>win)
  ipcMain.handle('ganshale:export-work-city-image',async event=>{lastCapture=await captureHandler(event);return lastCapture})
  const run = code => win.webContents.executeJavaScript(code)
  const wait = async expr => {
    for(let i=0;i<100;i++){if(await run(expr))return;await new Promise(r=>setTimeout(r,100))}
    throw Error('Timed out: '+expr)
  }
  await win.loadFile(path.resolve('dist/index.html'))
  const nav = "[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='总览'||b.title==='总览')"
  await wait(nav+' != null')
  await run(nav+'.click()')
  await wait("!!document.querySelector('.work-city-canvas') && !document.querySelector('.work-city-loading')")
  await new Promise(r=>setTimeout(r,700))
  await run(`new Promise((resolve,reject)=>{
    const req=indexedDB.open('ganshale_aw');req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('events','readwrite'),store=tx.objectStore('events')
      const hours=[1,4,4,...Array(5).fill(5),...Array(10).fill(6),7,7,7]
      for(const [month,durations] of [[0,hours],[2,Array(30).fill(8)]]){
        durations.forEach((h,i)=>{for(let j=0;j<2;j++)store.put({id:month+'-'+i+'-'+j,bucket_id:'aw-watcher-window_web-ganshale',timestamp:new Date(new Date().getFullYear(),month,i+1,8+j*5).toISOString(),duration:h*1800,data:{kind:'work-session'}})})
      }
      tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>reject(tx.error)
    }
  })`)
  await win.reload()
  await wait(nav+' != null')
  await run(nav+'.click()')
  await wait("document.querySelector('.work-city-total')?.textContent.includes('355')")
  const picture=async name=>{await wait("!document.querySelector('.work-city-loading')");await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))');const url=await run("document.querySelector('.work-city-canvas').toDataURL()");fs.writeFileSync(path.join(profile,name+'.png'),Buffer.from(url.split(',')[1],'base64'))}
  await picture('year')
  assert.ok((await run("document.querySelector('.gs-workspace-title').textContent")).includes('年 | 我搬砖，也能盖出点名堂'))
  assert.equal(await run("!!document.querySelector('.work-city-heading')"),false,'Town title is now an island monument, not an overlay')
  assert.ok(await run(`(()=>{const tops=[...document.querySelectorAll('.work-city-metrics>div>span'),document.querySelector('.work-city-highlights h3')].map(n=>n.getBoundingClientRect().top);return Math.max(...tops)-Math.min(...tops)<2})()`),'Statistics labels must align with annual highlights heading')
  assert.equal(await run("document.querySelectorAll('.work-city-highlights dl>div').length"),3)
  assert.ok(await run(`(()=>{
    const heading=getComputedStyle(document.querySelector('.work-city-highlights h3'))
    return [...document.querySelectorAll('.work-city-stat-label')].every(label=>{const style=getComputedStyle(label);return !!label.querySelector('svg')&&['fontFamily','fontSize','fontWeight','lineHeight','color'].every(key=>style[key]===heading[key])})
  })()`),'All three statistic labels must match annual highlights and include icons')
  assert.ok((await run("document.querySelector('.work-city-highlights').textContent")).includes('3月 · 240小时'))
  assert.equal(await run("document.querySelector('.gs-workspace-title+p').textContent"),'BRICK BY BRICK, I CAN BUILD SOMETHING REMARKABLE.')
  // Forest intentionally retains the original ocean; other themes replace it.
  await run("document.documentElement.dataset.skin='forest'")
  await wait("document.querySelector('.work-city-page')?.dataset.backgroundTheme==='forest'&&!document.querySelector('.work-city-loading')")
  await new Promise(resolve=>setTimeout(resolve,150))
  const oceanState=()=>run(`(()=>{const c=document.querySelector('.work-city-ocean-backdrop'),d=document.querySelector('.gs-drawer'),r=c.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,window:innerWidth,background:getComputedStyle(d).backgroundColor,border:getComputedStyle(d).borderRightWidth}})()`)
  const expandedOcean=await oceanState()
  assert.equal(expandedOcean.left,0)
  assert.ok(Math.abs(expandedOcean.right-expandedOcean.window)<1,'Ocean must span the whole viewport')
  assert.equal(expandedOcean.background,'rgba(0, 0, 0, 0)')
  assert.equal(expandedOcean.border,'0px')
  assert.ok(await run(`(async()=>{
    const c=document.querySelector('.work-city-canvas'),ctx=c.getContext('2d'),sea=new Image();sea.src=new URL('./work-city-editable-monument-v10.png',location.href).href;await sea.decode()
    const expected=document.createElement('canvas');expected.width=c.width;expected.height=c.height
    const ratio=c.width/c.getBoundingClientRect().width,fx=Number(c.dataset.frameX)*ratio,fy=Number(c.dataset.frameY)*ratio,w=Number(c.dataset.frameWidth)*ratio,h=Number(c.dataset.frameHeight)*ratio
    const sourceScale=992/sea.height,cropLeft=sea.width-sea.height*1586/992,sx=w*1.08/1586,sy=h*1.08/992
    expected.getContext('2d').drawImage(sea,fx-w*.04-cropLeft*sourceScale*sx,fy-h*.08,sea.width*sourceScale*sx,992*sy)
    return [400,600].every(y=>{const a=ctx.getImageData(25,y,1,1).data,b=expected.getContext('2d').getImageData(25,y,1,1).data;return [0,1,2].every(i=>Math.abs(a[i]-b[i])<4)})
  })()`),'Navigation must show the same outpainted image at the same texture scale')
  await run("document.querySelector('.gs-drawer-close').click()")
  await new Promise(r=>setTimeout(r,150))
  assert.equal((await oceanState()).left,0)
  assert.ok(Math.abs((await oceanState()).width-expandedOcean.width)<1)
  await run("document.querySelector('.gs-drawer-close').click()")
  await new Promise(r=>setTimeout(r,150))
  const summaryVisible=await run(`(()=>{
    const page=document.querySelector('.work-city-page'),summary=document.querySelector('.work-city-metrics')
    page.scrollTop=180
    const p=page.getBoundingClientRect(),s=summary.getBoundingClientRect()
    return s.top>=p.top&&s.bottom<=p.bottom&&s.height>50
  })()`)
  assert.ok(summaryVisible,'Summary must stay visible while the map is scrolled')
  await run("document.querySelector('.work-city-page').scrollTop=0")
  await win.webContents.executeJavaScript("document.fonts.ready")
  await run("document.getElementById('daily-report-result-title')?.closest('[role=dialog]')?.querySelector('[aria-label=关闭]')?.click()")
  await wait("!document.getElementById('daily-report-result-title')")
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  await new Promise(r=>setTimeout(r,650))
  fs.writeFileSync(path.join(profile,'overview-desktop.png'),(await win.webContents.capturePage()).toPNG())
  await run(`(async()=>{
    const c=document.querySelector('.work-city-canvas'),surface=document.querySelector('.work-city-scene'),r=surface.getBoundingClientRect()
    const sample=()=>c.getContext('2d').getTransform().a
    const initial=sample()
    for(const deltaY of [-240,240]){
      const e=new WheelEvent('wheel',{deltaY,clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true,cancelable:true})
      surface.dispatchEvent(e)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(!e.defaultPrevented || (deltaY<0?sample()<=initial:Math.abs(sample()-initial)>.001))throw Error('Wheel zoom failed')
    }
    // Repeated reverse scrolling at the default view must not shrink the map.
    for(let i=0;i<4;i++){
      const e=new WheelEvent('wheel',{deltaY:900,clientX:r.x+r.width*.75,clientY:r.y+r.height*.6,bubbles:true,cancelable:true})
      surface.dispatchEvent(e)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(!e.defaultPrevented || Math.abs(sample()-initial)>.001)throw Error('Map shrank below the default fitted view')
    }
  })()`)
  const point = (type, x, y) => run(`(() => {
    const c=document.querySelector('.work-city-canvas'),r=c.getBoundingClientRect(),fx=Number(c.dataset.frameX),fy=Number(c.dataset.frameY),w=Number(c.dataset.frameWidth),h=Number(c.dataset.frameHeight)
    document.querySelector('.work-city-scene').dispatchEvent(new MouseEvent('${type}', { bubbles:true, clientX:r.x+fx+(${x}*1.08/1586-.04)*w, clientY:r.y+fy+(${y}*1.08/992-.08)*h }))
  })()`)
  const setName=value=>run(`(()=>{const input=document.getElementById('work-city-name-input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}))})()`)
  await point('click',802,897)
  await wait("document.getElementById('work-city-name-input')?.value==='我的工时小镇'")
  assert.ok((await run("getComputedStyle(document.querySelector('.work-city-name-preview')).fontFamily")).includes('KaiTi'))
  await setName('')
  assert.ok(await run("document.querySelector('.work-city-name-editor button[type=submit]').disabled"),'Empty inscriptions cannot be saved')
  await setName('我的梦想小镇呀')
  await wait("document.getElementById('work-city-name-input').value==='我的梦想小镇'")
  await run("document.getElementById('work-city-name-input').dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}))")
  await setName('我的工时小镇第七字')
  assert.ok(await run("document.getElementById('work-city-name-input').value.length>6"),'IME text must remain intact until composition finishes')
  await run("document.getElementById('work-city-name-input').dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}))")
  await wait("document.getElementById('work-city-name-input').value==='我的工时小镇'")
  await setName('我的梦想小镇')
  await run("document.querySelector('.work-city-name-editor button[type=submit]').click()")
  await wait("!document.querySelector('.work-city-name-editor')")
  assert.equal(await run("localStorage.getItem('ganshale.workCity.townName.v1')"),'我的梦想小镇')
  await point('click',802,897)
  await wait("document.getElementById('work-city-name-input')?.value==='我的梦想小镇'")
  await setName('取消变更')
  await run("document.querySelector('.work-city-name-editor button[type=button]').click()")
  await wait("!document.querySelector('.work-city-name-editor')")
  assert.equal(await run("localStorage.getItem('ganshale.workCity.townName.v1')"),'我的梦想小镇','Cancel must preserve the saved inscription')
  await win.reload();await wait(nav+' != null');await run(nav+'.click()')
  await wait("document.querySelector('.work-city-name-accessible')?.getAttribute('aria-label').includes('我的梦想小镇') && document.querySelector('.work-city-total')?.textContent.includes('355') && !document.querySelector('.work-city-loading')")
  await new Promise(r=>setTimeout(r,500))
  await picture('year-custom-inscription')
  await point('mousemove',300,545)
  await wait("document.querySelector('.work-city-month-tooltip')?.textContent.includes('1月工作天数：21天工作时长：115小时')")
  await new Promise(r=>setTimeout(r,350))
  await picture('year-month-hover')
  await point('mousemove',580,545)
  await wait("document.querySelector('.work-city-month-tooltip')?.textContent.includes('2月工作天数：0天工作时长：0小时')")
  await point('mousemove',30,300)
  await wait("!document.querySelector('.work-city-month-tooltip')")
  for (const [x, y, date, hours] of [[354,470,'01-01',1],[380,453,'01-31',0],[642,457,'02-01',0],[1160,604,'08-31',0],[1110,762,'12-31',0]]) {
    await point('mousemove', x, y)
    await wait(`document.querySelector('.work-city-tooltip[role=tooltip]')?.textContent.includes('${date}${hours}小时')`)
    await point('click', x, y)
    await wait(`document.querySelector('.work-city-detail')?.textContent.includes('${date} · ${hours}小时')`)
    await run("document.querySelector('.work-city-detail button').click()")
  }
  await run("document.querySelector('.work-city-scene').dispatchEvent(new MouseEvent('mouseleave',{bubbles:true}))")
  await new Promise(r=>setTimeout(r,650))
  const pixels = await run(`(async() => {
    const c = document.querySelector('.work-city-canvas'), ctx = c.getContext('2d')
    const image=new Image();image.src=new URL('./work-city-editable-monument-v10.png',location.href).href;await image.decode()
    const source=document.createElement('canvas');source.width=c.width;source.height=c.height
    const cr=c.getBoundingClientRect(),ratio=c.width/cr.width
    const ox=Number(c.dataset.frameX)*ratio,oy=Number(c.dataset.frameY)*ratio,w=Number(c.dataset.frameWidth)*ratio,h=Number(c.dataset.frameHeight)*ratio
    const cropWidth=image.height*1586/992
    const original=source.getContext('2d');original.drawImage(image,image.width-cropWidth,0,cropWidth,image.height,ox-.04*w,oy-.08*h,1.08*w,1.08*h)
    return [[354,470],[642,457]].map(([x,y]) => [
      ctx.getImageData(Math.round(ox+(x*1.08/1586-.04)*w), Math.round(oy+(y*1.08/992-.08)*h), 1, 1).data[0],
      original.getImageData(Math.round(ox+(x*1.08/1586-.04)*w),Math.round(oy+(y*1.08/992-.08)*h),1,1).data[0]
    ])
  })()`)
  // Slanted panes use subpixel antialiasing; recorded dates retain warm light,
  // while empty dates must darken substantially relative to their own facade.
  assert.ok(pixels[0][0]>=pixels[0][1]*.85 && pixels[1][0]<=pixels[1][1]*.65 && pixels[0][0]>pixels[1][0]+60, 'Window lighting must respond to recorded/empty dates: '+JSON.stringify(pixels))
  for(const [month,total,days] of [[1,115,31],[2,0,new Date(new Date().getFullYear(),2,0).getDate()],[3,240,31]]){
    // Click the month on the canvas itself, not the alternative accessible button.
    await point('click', [300,580,860][month-1], 545)
    await wait("!!document.querySelector('[data-mode=month]')")
    await wait("!document.querySelector('.work-city-loading')")
    assert.ok(await run("!!document.querySelector('.work-city-ocean-backdrop')"),'Month view must retain the full ocean/navigation background')
    assert.equal(await run("document.querySelectorAll('.work-city-accessible button').length"),days)
    assert.ok((await run("document.querySelector('.work-city-total').textContent")).includes(total+'小时'))
    assert.ok(!(await run("document.querySelector('.work-city-heading').textContent")).includes('最多五层'))
    if(month===2)assert.ok(await run("[...document.querySelectorAll('.work-city-accessible button')].every(b=>b.dataset.floors==='0')"),'Zero-work February must retain every date as empty land')
    if(month===3){
      assert.equal(await run("document.querySelectorAll('.work-city-accessible button[data-floors=\"8\"]').length"),30,'Every 8-hour day must have an eight-storey building')
      assert.equal(await run("document.querySelector('.work-city-accessible button:last-child').dataset.floors"),'0')
      await point('mousemove',350,470)
      await wait("document.querySelector('.work-city-tooltip[role=tooltip]')?.textContent.includes('8层')")
      await point('click',350,470)
      await wait("document.querySelector('.work-city-detail')?.textContent.includes('03-01 · 8小时')")
      await run("document.querySelector('.work-city-detail button').click()")
      await picture('month-eight-floors')
      await run("document.getElementById('daily-report-result-title')?.closest('[role=dialog]')?.querySelector('[aria-label=关闭]')?.click()")
      await run(`window.ganshaleDesktop={exportWorkCityImage:window.workCityCaptureTest.capture};window.monthDownload=null;HTMLAnchorElement.prototype.click=function(){if(this.download)window.monthDownload={name:this.download,uri:this.href}};[...document.querySelectorAll('button')].find(b=>b.textContent.includes('下载图片')).click()`)
      await wait("window.monthDownload?.uri.startsWith('data:image/png;')")
      assert.ok((await run('window.monthDownload.name')).includes('3月'))
      assert.equal(lastCapture.cssHeight,await run('innerHeight-32'))
      fs.writeFileSync(path.join(profile,'download-month-all-sea.png'),Buffer.from((await run('window.monthDownload.uri')).split(',')[1],'base64'))
    }
    if(month===1)await picture('month')
    await run("document.querySelector('.work-city-accessible button').click()")
    await wait("!!document.querySelector('.work-city-detail')")
    await run("document.querySelector('.work-city-heading button').click()")
    await wait("!!document.querySelector('[data-mode=year]')")
  }
  await run("document.getElementById('daily-report-result-title')?.closest('[role=dialog]')?.querySelector('[aria-label=关闭]')?.click()")
  await run(`window.ganshaleDesktop={exportWorkCityImage:window.workCityCaptureTest.capture};window.yearDownload = null; HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.yearDownload = { name: this.download, uri: this.href }
  }; [...document.querySelectorAll('button')].find(b => b.textContent.includes('下载图片')).click()`)
  await wait("window.yearDownload?.uri.startsWith('data:image/png;')")
  const png = Buffer.from((await run('window.yearDownload.uri')).split(',')[1], 'base64')
  assert.ok(lastCapture?.ok,'The actual preload/IPC capture must succeed')
  assert.equal(png.readUInt32BE(16),lastCapture.width)
  assert.equal(png.readUInt32BE(20),lastCapture.height)
  assert.equal(lastCapture.cssWidth,await run('innerWidth'))
  assert.equal(lastCapture.cssHeight,await run('innerHeight-32'))
  fs.writeFileSync(path.join(profile,'download-all-sea.png'),png)
  const raw=nativeImage.createFromDataURL(lastCapture.dataUrl).toBitmap(),marked=nativeImage.createFromBuffer(png).toBitmap()
  const {width:iw,height:ih}=lastCapture
  let watermarkChanges=0,otherChanges=0
  for(let y=0;y<ih;y+=2)for(let x=0;x<iw;x+=2){const i=(y*iw+x)*4;if([0,1,2].some(n=>Math.abs(raw[i+n]-marked[i+n])>2)){if(x>iw-330&&y>ih-110)watermarkChanges++;else otherChanges++}}
  assert.ok(watermarkChanges>20,'Watermark must be visible in the lower-right corner')
  assert.ok(otherChanges<20,'Navigation and statistics must be captured as displayed, not re-rendered')
  assert.equal(await run("document.querySelector('.gs-drawer-layout').hasAttribute('data-work-city-exporting')"),false,'Capture styling must be restored')
  const expandedDownload=lastCapture.dataUrl
  await run("document.querySelector('.gs-drawer-close').click()")
  await new Promise(r=>setTimeout(r,200))
  await run("window.yearDownload=null;[...document.querySelectorAll('button')].find(b=>b.textContent.includes('下载图片')).click()")
  await wait("window.yearDownload?.uri.startsWith('data:image/png;')")
  assert.notEqual(lastCapture.dataUrl,expandedDownload,'Collapsed navigation must be reflected in export')
  await run("document.querySelector('.gs-drawer-close').click()")
  await new Promise(r=>setTimeout(r,150))
  win.setContentSize(420, 780)
  await wait("(() => {const p = document.querySelector('.work-city-page'); return p.clientWidth < 420 && p.scrollHeight <= p.clientHeight+1})()")
  await picture('year-mobile')
  await run("[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='每日').click()")
  await wait("!document.querySelector('.work-city-ocean-backdrop')")
  assert.notEqual(await run("getComputedStyle(document.querySelector('.gs-drawer')).backgroundColor"),'rgba(0, 0, 0, 0)','Other pages must keep their normal drawer')
  console.log('PASS: year lights, window clicks, month navigation, PNG download and narrow layout. Screenshots:',profile)
  app.exit(0)
}).catch(err=>{console.error(err);app.exit(1)})
