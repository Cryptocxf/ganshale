const fs=require('node:fs/promises'),crypto=require('node:crypto')
const {validate}=require('./mailAccountStore.cjs')
const LABELS={daily:'日报',weekly:'周报',monthly:'月报'}
function safeError(error){
  if(error.code==='EAUTH')return '邮箱认证失败，请检查账号和授权码，并确认邮箱已开启 SMTP 服务。'
  if(error.code==='ETIMEDOUT')return 'SMTP 连接超时，请检查服务器地址、端口和网络。'
  if(error.code==='ESOCKET'||error.code==='ECONNECTION')return '无法安全连接 SMTP 服务器，请检查服务器、端口及证书。'
  if(error.code==='EENVELOPE')return '邮件地址被服务器拒绝，请检查发件人和收件邮箱。'
  return '邮件发送失败，请检查服务器配置后重试。'
}
function createMailReportSender({getStored,getStatePath,createTransport=(options)=>require('nodemailer').createTransport(options),now=()=>Date.now()}){
  let queue=Promise.resolve()
  const serial=fn=>{const job=queue.then(fn);queue=job.catch(()=>{});return job}
  const transportFor=stored=>{
    const s=validate(stored.settings)
    if(!stored.password)throw new Error('请先保存邮箱账号和授权码。')
    return createTransport({host:s.smtpHost,port:s.smtpPort,secure:s.smtpPort===465,requireTLS:s.smtpPort!==465,auth:{user:s.account,pass:stored.password},connectionTimeout:15000,greetingTimeout:15000,socketTimeout:30000,logger:false,debug:false,disableFileAccess:true,disableUrlAccess:true,tls:{minVersion:'TLSv1.2',rejectUnauthorized:true}})
  }
  const loadState=async()=>{try{return JSON.parse(await fs.readFile(getStatePath(),'utf8'))}catch(error){if(error.code==='ENOENT')return {attempts:[],sent:[]};throw error}}
  const send=payload=>serial(async()=>{
    const kind=payload?.kind,date=payload?.date,content=payload?.content
    if(!Object.hasOwn(LABELS,kind)||typeof date!=='string'||!(kind==='monthly'?/^\d{4}-(0[1-9]|1[0-2])$/:/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).test(date)||typeof content!=='string'||!content.trim()||Buffer.byteLength(content,'utf8')>2*1024*1024)return {ok:false,error:'报告类型、日期或内容无效。'}
    const stored=await getStored()
    if(!stored)return {ok:false,error:'请先保存邮箱配置。'}
    const s=validate(stored.settings)
    if(!s.enabled||!s[kind])return {ok:true,skipped:true}
    const recipient=s.recipient||s.account,label=LABELS[kind],time=now()
    const hash=crypto.createHash('sha256').update(JSON.stringify([s.account,recipient,kind,date,content])).digest('hex')
    const state=await loadState()
    state.attempts=(state.attempts||[]).filter(t=>Number.isFinite(t)&&time-t<3600000)
    state.sent=(state.sent||[]).filter(item=>time-item.at<7*86400000)
    if(state.sent.some(item=>item.hash===hash))return {ok:true,skipped:true,duplicate:true}
    if(state.attempts.length>=s.hourlyLimit)return {ok:false,error:'已达到每小时邮件发送上限，请稍后重试。'}
    state.attempts.push(time);await fs.writeFile(getStatePath(),JSON.stringify(state),'utf8')
    const transport=transportFor(stored)
    try{
      const result=await transport.sendMail({from:{name:s.displayName||'干啥了',address:s.account},to:recipient,subject:`【${label}】${date} · 干啥了`,text:`${label} ${date}\n\n${content.trim()}\n`,headers:{'X-Ganshale-Report-Type':kind,'X-Ganshale-Report-Date':date},attachments:[{filename:`${label}-${date}.txt`,content:content.trim()+'\n',contentType:'text/plain; charset=utf-8'}]})
      if(!result.accepted?.length)return {ok:false,error:'SMTP 服务器未接受收件地址。'}
      state.sent.push({hash,at:time});await fs.writeFile(getStatePath(),JSON.stringify(state),'utf8')
      return {ok:true}
    }catch(error){return {ok:false,error:safeError(error)}}finally{transport.close?.()}
  }).catch(()=>({ok:false,error:'无法读取或保存邮箱配置及发送记录。'}))
  const verify=()=>serial(async()=>{
    const stored=await getStored();if(!stored)return {ok:false,error:'请先保存邮箱配置。'}
    const transport=transportFor(stored)
    try{await transport.verify();return {ok:true}}catch(error){return {ok:false,error:safeError(error)}}finally{transport.close?.()}
  }).catch(()=>({ok:false,error:'无法读取邮箱配置，请重新保存。'}))
  return {send,verify}
}
module.exports={createMailReportSender}
