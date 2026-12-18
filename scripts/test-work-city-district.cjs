const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript')
const code=ts.transpileModule(fs.readFileSync('src/lib/workCityIntegrated.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText
const api={};vm.runInNewContext(code,{exports:api,require:()=>({}),WeakMap})
const rows=[[327,410,145,68],[244,566,143,62],[177,720,144,65]]
for(let m=0;m<12;m++){
  const [start,y,h,slant]=rows[Math.floor(m/4)],x=start+(m%4)*286+24
  assert.deepEqual(JSON.parse(JSON.stringify(api.yearCityDistrict(m))),[[x,y],[x+260,y],[x+260-slant,y+h],[x-slant,y+h]])
  if(m%4<3)assert.equal(api.yearCityDistrict(m+1)[0][0]-api.yearCityDistrict(m)[1][0],26,'Keep the road gap between adjacent districts')
}
console.log('PASS: all twelve month boundaries shift right together, preserving shape, height and road gaps')
