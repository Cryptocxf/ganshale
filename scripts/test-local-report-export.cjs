const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path')
const {writeLocalReport}=require('../electron/localReportExport.cjs')
;(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'ganshale-report-test-'))
 for(const [kind,folder,date] of [['daily','日报','2026-11-27'],['weekly','周报','2026-11-23'],['monthly','月报','2026-11']]){
   const file=await writeLocalReport(root,{kind,date,content:'测试报告\n中文内容'})
   assert.equal(file,path.join(root,folder,date+'.txt'))
   assert.equal(await fs.readFile(file,'utf8'),'测试报告\n中文内容\n')
   await writeLocalReport(root,{kind,date,content:'更新内容'})
   assert.equal(await fs.readFile(file,'utf8'),'更新内容\n')
 }
 for(const payload of [{kind:'../../bad',date:'2026-11',content:'x'},{kind:'daily',date:'../bad',content:'x'},{kind:'daily',date:'2026-11-27',content:''}])await assert.rejects(()=>writeLocalReport(root,payload))
 console.log('PASS: UTF-8 TXT, daily/weekly/monthly folders, updates, invalid payload rejection; temporary test directory:',root)
})().catch(error=>{console.error(error);process.exitCode=1})
