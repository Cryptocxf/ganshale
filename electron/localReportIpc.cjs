const path=require('node:path'),fs=require('node:fs/promises')
const {writeLocalReport}=require('./localReportExport.cjs')
function registerLocalReportIpc({ipcMain,dialog,getWindow,getUserData}){
  const trusted=event=>getWindow()&&event.sender===getWindow().webContents
  const authorized=new Set()
  ipcMain.handle('ganshale:choose-local-report-folder',async(event,options)=>{
    if(!trusted(event))return {ok:false,error:'无效窗口'}
    try{
      const result=await dialog.showOpenDialog(getWindow(),{title:'选择本地报告导出文件夹',properties:['openDirectory','createDirectory']})
      if(result.canceled||!result.filePaths[0])return {ok:false,canceled:true}
      const folder=await fs.realpath(result.filePaths[0])
      authorized.add(folder.toLowerCase())
      if(!options?.draft)await fs.writeFile(path.join(getUserData(),'local-report-folder.json'),JSON.stringify({folder}),'utf8')
      return {ok:true,path:folder}
    }catch(error){return {ok:false,error:String(error.message||error)}}
  })
  ipcMain.handle('ganshale:save-local-report-folder',async(event,target)=>{
    if(!trusted(event))return {ok:false,error:'无效窗口'}
    try{
      if(typeof target!=='string')throw new Error('目录格式无效')
      let previous=''
      try{previous=JSON.parse(await fs.readFile(path.join(getUserData(),'local-report-folder.json'),'utf8')).folder||''}catch(error){if(error.code!=='ENOENT')throw error}
      const folder=target?await fs.realpath(target):''
      if(folder&&!authorized.has(folder.toLowerCase())&&folder.toLowerCase()!==previous.toLowerCase())throw new Error('请使用“选择文件夹”授权该目录')
      await fs.writeFile(path.join(getUserData(),'local-report-folder.json'),JSON.stringify({folder}),'utf8')
      return {ok:true}
    }catch(error){return {ok:false,error:String(error.message||error)}}
  })
  ipcMain.handle('ganshale:write-local-report',async(event,payload)=>{
    if(!trusted(event))return {ok:false,error:'无效窗口'}
    try{
      const {folder}=JSON.parse(await fs.readFile(path.join(getUserData(),'local-report-folder.json'),'utf8'))
      if(typeof folder!=='string'||!path.isAbsolute(folder))throw new Error('请先选择导出文件夹')
      return {ok:true,filePath:await writeLocalReport(folder,payload)}
    }catch(error){return {ok:false,error:String(error.message||error)}}
  })
}
module.exports={registerLocalReportIpc}
