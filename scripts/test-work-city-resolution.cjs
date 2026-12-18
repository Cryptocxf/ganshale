const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict')
const source=fs.readFileSync('src/lib/workCityResolution.ts','utf8')
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText
const sandbox={exports:{}};vm.runInNewContext(code,sandbox)
const ratio=sandbox.exports.cityRenderRatio
assert.equal(ratio(1480,900,1),2,'Standard displays render fine geometry at 2x')
assert.equal(ratio(1480,900,3),3,'Retina resolution is not capped at 2x')
assert.ok(3840*2160*ratio(3840,2160,3)**2<=12_000_001,'Bound snapshot memory on large screens')
assert.equal(ratio(0,0,1),2)
console.log('PASS: city backing resolution, Retina and memory budget')
