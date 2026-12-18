const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript')
const source=fs.readFileSync(path.resolve('src/lib/workCityMonthLayout.ts'),'utf8'),exportsObject={}
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
vm.runInNewContext(js,{exports:exportsObject,Date,Map,Array,Math,Number,String})
const {dailyCityFloors,monthCityLots}=exportsObject
for(const [hours,floors]of [[0,0],[.1,1],[1,1],[5,5],[6,6],[8,8],[12,12],[24,24]])assert.equal(dailyCityFloors(hours*3600),floors)
assert.equal(dailyCityFloors(NaN),0)
for(const [year,month,count]of [[2026,0,31],[2026,1,28],[2024,1,29],[2026,3,30]]){
 const lots=monthCityLots(year,month,[]);assert.equal(lots.length,count);assert.equal(new Set(lots.map(l=>l.date)).size,count);assert.ok(lots.every(l=>l.seconds===0&&l.floors===0));assert.equal(lots[0].day,1);assert.equal(lots.at(-1).day,count)
 const lastRow=lots.filter(l=>l.row===3);assert.equal(lastRow.length,count-24);assert.equal(lastRow[0].columns,count-24)
 assert.equal(new Set(lots.map(l=>l.row)).size,4)
 assert.ok(Math.abs(lastRow.at(-1).x+lastRow.at(-1).plotWidth-(lastRow[0].x+1136-14))<.001,'Last row must use exactly its dates, not leave a phantom day 32')
}
const lots=monthCityLots(2026,0,[{date:'2026-01-01',seconds:4*3600},{date:'2026-01-01',seconds:4*3600},{date:'2026-01-02',seconds:6*3600},{date:'2026-02-01',seconds:24*3600}])
assert.equal(lots[0].floors,8);assert.equal(lots[0].seconds,8*3600);assert.equal(lots[1].floors,6);assert.equal(lots[2].floors,0)
const empty=monthCityLots(2026,0,[]);assert.equal(lots[0].x,empty[0].x);assert.equal(lots[0].y,empty[0].y)
console.log('PASS: 28/29/30/31 ordered dates, duplicate-day aggregation, stable plots, zero-work parks and uncapped 8/12/24-storey mapping.')
