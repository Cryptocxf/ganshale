const assert=require('node:assert/strict')
const {createWorkCityCaptureHandler}=require('../electron/workCityCapture.cjs')
;(async()=>{
  let captureCalls=0,rect={x:0,y:32,width:1450,height:838},capturedRect
  const sender={mainFrame:{},executeJavaScript:async script=>{assert.ok(script.includes('.work-city-ocean-backdrop'));return rect},capturePage:async target=>{captureCalls++;capturedRect=target;return {isEmpty:()=>false,toDataURL:()=> 'data:image/png;base64,test',getSize:()=>({width:1450,height:838})}}}
  const window={isDestroyed:()=>false,webContents:sender},event={sender,senderFrame:sender.mainFrame}
  const handle=createWorkCityCaptureHandler(()=>window)
  const success=await handle(event)
  assert.ok(success.ok);assert.deepEqual(capturedRect,{x:0,y:32,width:1450,height:838})
  assert.equal(success.cssWidth,1450);assert.equal(success.cssHeight,838)
  assert.equal((await handle({...event,senderFrame:{}})).ok,false)
  assert.equal((await handle({...event,sender:{mainFrame:{}}})).ok,false)
  assert.equal(captureCalls,1,'Unauthorized requests cannot capture any page')
  rect=null;assert.equal((await handle(event)).ok,false)
  rect={x:0,y:32,width:0,height:100};assert.equal((await handle(event)).ok,false)
  rect={x:0,y:NaN,width:100,height:100};assert.equal((await handle(event)).ok,false)
  assert.equal(captureCalls,1)
  console.log('PASS: capture is restricted to this main frame, sea bounds exclude the title bar, invalid/closed pages rejected.')
})().catch(error=>{console.error(error);process.exitCode=1})
