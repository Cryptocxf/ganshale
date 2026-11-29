const fs=require('node:fs/promises')
function validate(settings){
  const result={}
  for(const key of ['account','smtpHost','imapHost','displayName']){
    if(typeof settings?.[key]!=='string'||settings[key].length>254||/[\r\n\0]/.test(settings[key]))throw new Error('邮箱配置格式无效')
    result[key]=settings[key].trim()
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.account))throw new Error('请填写有效邮箱账号')
  result.recipient=typeof settings.recipient==='string'?settings.recipient.trim():''
  if(result.recipient&&(result.recipient.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(result.recipient)||/[\r\n\0,;<>]/.test(result.recipient)))throw new Error('请填写一个有效的收件邮箱')
  result.enabled=settings.enabled===true
  for(const key of ['daily','weekly','monthly'])result[key]=settings[key]!==false
  for(const key of ['smtpHost','imapHost'])if(!/^[a-z0-9.-]+$/i.test(result[key])||!result[key])throw new Error('请填写服务器主机名，不要包含协议或路径')
  for(const key of ['smtpPort','imapPort','hourlyLimit']){
    const value=settings[key],max=key==='hourlyLimit'?1000:65535
    if(!Number.isInteger(value)||value<1||value>max)throw new Error(key==='hourlyLimit'?'每小时发送上限应为 1–1000':'端口应为 1–65535')
    result[key]=value
  }
  return result
}
async function read(file,safeStorage){
  let data;try{data=await fs.readFile(file)}catch(error){if(error.code==='ENOENT')return null;throw error}
  if(!safeStorage.isEncryptionAvailable())throw new Error('系统加密不可用，无法读取邮箱配置')
  return JSON.parse(safeStorage.decryptString(data))
}
async function save(file,safeStorage,payload){
  if(!safeStorage.isEncryptionAvailable())throw new Error('系统加密不可用，未保存邮箱配置')
  const settings=validate(payload?.settings)
  if(typeof payload?.password!=='string'||payload.password.length>4096)throw new Error('授权码格式无效')
  const previous=await read(file,safeStorage)
  if(previous&&previous.settings.account!==settings.account&&!payload.password)throw new Error('更换邮箱账号时请重新填写授权码 / 密码')
  const password=payload.password||previous?.password||''
  if(!password)throw new Error('请填写邮箱授权码 / 密码')
  await fs.writeFile(file,safeStorage.encryptString(JSON.stringify({settings,password})))
  return {hasPassword:!!password}
}
async function pause(file,safeStorage){
  const previous=await read(file,safeStorage)
  if(previous){previous.settings.enabled=false;await fs.writeFile(file,safeStorage.encryptString(JSON.stringify(previous)))}
}
module.exports={validate,read,save,pause}
