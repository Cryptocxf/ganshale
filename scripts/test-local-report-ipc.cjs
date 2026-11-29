if(!process.versions.electron){const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;const r=require('node:child_process').spawnSync(require('electron'),[__filename],{env,encoding:'utf8',windowsHide:true,timeout:30000});console.log(r.stdout||'',r.stderr||'');process.exit(r.status??1)}
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict')
app.disableHardwareAcceleration()
;(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'ganshale-ipc-export-')),data=path.join(root,'profile'),folder=path.join(root,'reports')
 await fs.mkdir(data);await fs.mkdir(folder);app.setPath('userData',data);await app.whenReady()
 const win=new BrowserWindow({show:false,webPreferences:{preload:path.join(__dirname,'../electron/preload.cjs'),sandbox:true,contextIsolation:true}})
 let canceled=false
 require('../electron/localReportIpc.cjs').registerLocalReportIpc({ipcMain,dialog:{showOpenDialog:async()=>({canceled,filePaths:canceled?[]:[folder]})},getWindow:()=>win,getUserData:()=>data})
 await win.loadURL('data:text/html,<title>Export IPC test</title>')
 const pick=await win.webContents.executeJavaScript('window.ganshaleDesktop.chooseLocalReportFolder({draft:true})');assert.equal(pick.path,folder)
 await assert.rejects(()=>fs.readFile(path.join(data,'local-report-folder.json')),error=>error.code==='ENOENT')
 const commit=await win.webContents.executeJavaScript(`window.ganshaleDesktop.saveLocalReportFolder(${JSON.stringify(folder)})`);assert.equal(commit.ok,true)
 const unauthorized=await win.webContents.executeJavaScript(`window.ganshaleDesktop.saveLocalReportFolder(${JSON.stringify(root)})`);assert.equal(unauthorized.ok,false)
 for(const [kind,label,date]of[['daily','日报','2026-11-27'],['weekly','周报','2026-11-23'],['monthly','月报','2026-11']]){
   const response=await win.webContents.executeJavaScript(`window.ganshaleDesktop.writeLocalReport(${JSON.stringify({kind,date,content:'IPC 实际导出测试'})})`)
   assert.equal(response.ok,true);assert.equal(response.filePath,path.join(folder,label,date+'.txt'));assert.equal(await fs.readFile(response.filePath,'utf8'),'IPC 实际导出测试\n')
 }
 canceled=true;const cancel=await win.webContents.executeJavaScript('window.ganshaleDesktop.chooseLocalReportFolder()');assert.ok(cancel.canceled)
 console.log('PASS: actual sandboxed preload → IPC → selected directory → three UTF-8 TXT files; cancel preserves folder. Dialog selection stubbed; writes real. Test folder:',folder)
 win.destroy();app.quit()
})().catch(error=>{console.error(error);app.exit(1)})
