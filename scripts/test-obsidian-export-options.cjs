const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript'),path=require('node:path')
const values=new Map(),calls=[]
const window={dispatchEvent(){},ganshaleDesktop:{async writeObsidianReport(payload){calls.push(payload);return {ok:true,filePath:payload.vaultPath+'/'+payload.relativePath}}}}
const context={exports:{},require(name){if(name==='./timeutil')return {toYmdLocal:d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};throw new Error(name)},window,localStorage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)},CustomEvent:class {},Date}
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/lib/obsidianReportExport.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context)
const api=context.exports
;(async()=>{
 const initial=api.loadObsidianReportSettings();assert.ok(initial.daily&&initial.weekly&&initial.monthly)
 values.set('ganshale-obsidian-report-export-v1',JSON.stringify({enabled:true,vaultPath:'D:\\Vault',folderName:'旧目录'}));const legacy=api.loadObsidianReportSettings();assert.equal(legacy.folderName,'旧目录');assert.ok(legacy.daily&&legacy.weekly&&legacy.monthly)
 api.saveObsidianReportSettings({...initial,vaultPath:'D:\\Vault\\完整目录',folderName:'',weekly:false})
 const saved=api.loadObsidianReportSettings();assert.equal(saved.folderName,'');assert.equal(saved.weekly,false)
 const anchor=new Date(2026,10,28)
 assert.ok((await api.syncReportToObsidian('weekly',anchor,'周报内容')).skipped);assert.equal(calls.length,0)
 await api.syncReportToObsidian('daily',anchor,'日报内容');await api.syncReportToObsidian('monthly',anchor,'月报内容')
 assert.equal(calls[0].relativePath,'日报/2026-11-28.md');assert.equal(calls[1].relativePath,'月报/2026-11.md');assert.equal(calls[0].vaultPath,'D:\\Vault\\完整目录')
 assert.ok(calls.every(c=>!c.relativePath.includes('ganshale工作记录')))
 console.log('PASS: legacy path preservation, full editable export path, daily/weekly/monthly toggles, .md routing and empty-folder support')
})().catch(error=>{console.error(error);process.exitCode=1})
