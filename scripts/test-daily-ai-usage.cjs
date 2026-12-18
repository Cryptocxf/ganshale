const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict')
const compiled=ts.transpileModule(fs.readFileSync('src/lib/dailyAiUsage.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText
const api={}
vm.runInNewContext(compiled,{exports:api,Date,Math,require:name=>name.includes('aggregations')?{appTotalsForDay:(_day,rows)=>rows}:{parseIso:Date.parse}})
const start=new Date(2026,11,2,10,0).getTime(),end=start+600000
const event=(id,offset,duration)=>({id,timestamp:new Date(start+offset*1000).toISOString(),duration,data:{app:id}})
const rows=api.dailyAiUsage([event('before',-2000,30),event('crossing',-120,300),event('inside',200,150),event('ending',550,300),event('future',650,30),event('negative',0,-10)],new Date(start),start,end)
assert.deepEqual(Array.from(rows,r=>[r.id,r.duration]),[['crossing',180],['inside',150],['ending',50]])
assert.equal(api.dailyAiUsage([],new Date(start),end,start).length,0)
assert.equal(api.dailyAiLogoSize(600,600),80)
assert.equal(api.dailyAiLogoSize(150,600),40,'Quarter usage gives quarter logo area')
assert.equal(api.dailyAiLogoSize(0,0),30)
console.log('PASS: summary window clipping, future/outside/negative records excluded, logo area follows usage')
