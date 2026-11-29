const path=require('node:path')
const fs=require('node:fs/promises')
async function writeLocalReport(root,payload){
  const folders={daily:'日报',weekly:'周报',monthly:'月报'}
  const kind=payload?.kind,date=payload?.date,content=payload?.content
  if(!Object.hasOwn(folders,kind)||typeof date!=='string'||!(kind==='monthly'?/^\d{4}-(0[1-9]|1[0-2])$/:/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).test(date))throw new Error('报告类型或日期无效')
  if(typeof content!=='string'||!content.trim()||Buffer.byteLength(content,'utf8')>10*1024*1024)throw new Error('报告内容为空或过大')
  const rootResolved=await fs.realpath(root)
  const folder=path.join(rootResolved,folders[kind])
  await fs.mkdir(folder,{recursive:true})
  const actualFolder=await fs.realpath(folder)
  if(path.dirname(actualFolder).toLowerCase()!==rootResolved.toLowerCase())throw new Error('子目录不能指向导出目录外部')
  const target=path.join(actualFolder,`${date}.txt`)
  try{const stat=await fs.lstat(target);if(stat.isSymbolicLink()||!stat.isFile())throw new Error('目标不是普通文件')}catch(error){if(error.code!=='ENOENT')throw error}
  await fs.writeFile(target,content.trim()+'\n','utf8')
  return target
}
module.exports={writeLocalReport}
