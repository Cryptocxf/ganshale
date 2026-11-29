// Capture only this application's overview; no caller-supplied window, script,
// rectangle, filesystem path or desktop capture is accepted.
function createWorkCityCaptureHandler(getWindow){
  return async event=>{
    try{
      const win=getWindow()
      if(!win||win.isDestroyed()||event.sender!==win.webContents||event.senderFrame!==event.sender.mainFrame)throw new Error('不允许导出此窗口')
      const rect=await event.sender.executeJavaScript(`(async()=>{
        if(!document.querySelector('.work-city-page')||document.querySelector('dialog[open],[role=dialog][aria-modal=true]'))return null;
        await document.fonts.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const sea=document.querySelector('.work-city-ocean-backdrop');
        const top=sea?sea.getBoundingClientRect().top:(document.querySelector('.gs-window-drag')?.getBoundingClientRect().bottom??32);
        const y=Math.max(0,Math.ceil(top));
        return {x:0,y,width:Math.floor(innerWidth),height:Math.floor(innerHeight-y)};
      })()`)
      if(!rect||!Object.values(rect).every(Number.isInteger)||rect.x<0||rect.y<0||rect.width<1||rect.height<1)throw new Error('请先打开总览并关闭弹窗')
      const image=await event.sender.capturePage(rect)
      if(image.isEmpty())throw new Error('未能生成图片，请保持窗口可见后重试')
      return {ok:true,dataUrl:image.toDataURL(),...image.getSize(),cssWidth:rect.width,cssHeight:rect.height}
    }catch(error){return {ok:false,error:error instanceof Error?error.message:String(error)}}
  }
}
module.exports={createWorkCityCaptureHandler}
