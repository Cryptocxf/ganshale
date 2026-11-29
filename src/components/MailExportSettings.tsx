import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DEFAULT_MAIL_ACCOUNT, type MailAccountSettings } from '../lib/mailAccountSettings'
import { EnableOptions } from './EnableOptions'

export function MailExportSettings(){
  const [form,setForm]=useState<MailAccountSettings>(DEFAULT_MAIL_ACCOUNT)
  const [saved,setSaved]=useState<MailAccountSettings>(DEFAULT_MAIL_ACCOUNT)
  const [password,setPassword]=useState('')
  const [hasPassword,setHasPassword]=useState(false)
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const supported=!!window.ganshaleDesktop?.saveMailAccount
  useEffect(()=>{let active=true;void(async()=>{
    try{const result=await window.ganshaleDesktop?.getMailAccount?.();if(!active)return;if(result?.ok&&result.settings){const value={...DEFAULT_MAIL_ACCOUNT,...result.settings};setForm(value);setSaved(value);setHasPassword(!!result.hasPassword)}}
    catch{/* Keep the configuration form free of startup status copy. */}
    finally{if(active)setLoading(false)}
  })();return()=>{active=false}},[])
  const save=async(event:React.FormEvent)=>{
    event.preventDefault();setBusy(true);setMessage('')
    try{const result=await window.ganshaleDesktop?.saveMailAccount?.({settings:form,password});if(!result?.ok)throw new Error(result?.error||'请重启更新后的桌面客户端');setSaved(form);setHasPassword(!!result.hasPassword);setPassword('');setMessage('邮箱配置已保存。')}
    catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}
  }
  const toggle=async(enabled:boolean)=>{
    setForm(current=>({...current,enabled}))
    if(enabled){setMessage('请保存配置后启用自动发送。');return}
    setBusy(true)
    try{const result=await window.ganshaleDesktop?.pauseMailExport?.();if(!result?.ok)throw new Error(result?.error||'请重启客户端以关闭邮箱导出');setSaved(current=>({...current,enabled:false}));setMessage('邮箱自动发送已关闭。')}
    catch(error){setForm(current=>({...current,enabled:saved.enabled}));setMessage(String(error))}finally{setBusy(false)}
  }
  const verify=async()=>{
    setBusy(true);setMessage('')
    try{const result=await window.ganshaleDesktop?.verifyMailAccount?.();setMessage(result?.ok?'SMTP 连接与账号认证成功（未发送邮件）。':result?.error||'请重启客户端后重试。')}
    catch{setMessage('连接测试失败，请检查客户端和邮箱配置。')}finally{setBusy(false)}
  }
  const dirty=JSON.stringify(form)!==JSON.stringify(saved)||!!password
  const field=(key:'account'|'smtpHost'|'smtpPort'|'imapHost'|'imapPort'|'displayName'|'hourlyLimit'|'recipient',label:string,type='text',placeholder='')=><label className="flex min-w-0 flex-col gap-2 text-xs text-ganshale-muted">
    {label}<input type={type} value={form[key]} placeholder={placeholder} required={key!=='displayName'&&key!=='recipient'} min={type==='number'?1:undefined} max={key.endsWith('Port')?65535:key==='hourlyLimit'?1000:undefined} maxLength={254} className="gs-field-input w-full min-w-0 rounded-lg px-2.5 py-2 text-xs" onChange={event=>setForm({...form,[key]:type==='number'?Number(event.target.value):event.target.value})} />
  </label>
  return <article className="gs-card export-option-card">
    <header className="export-card-header"><h2 className="gs-section-title"><Mail size={16} aria-hidden />邮箱导出</h2>
    <div aria-busy={busy} className={busy?'pointer-events-none opacity-60':''}><EnableOptions label="邮箱导出" enabled={form.enabled} onChange={value=>void toggle(value)} /></div></header>
    <form onSubmit={event=>void save(event)} className="space-y-4">
      <fieldset disabled={!form.enabled||loading||busy||!supported} className="mail-account-fields disabled:opacity-60">
        {field('account','邮箱账号','email','name@example.com')}
        <label className="flex flex-col gap-2 text-xs text-ganshale-muted">授权码 / 密码
          <input type="password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} maxLength={4096} placeholder={hasPassword?'已设置（留空不改，如需更改请重填）':'请输入邮箱授权码或密码'} className="gs-field-input w-full min-w-0 rounded-lg px-2.5 py-2 text-xs" />
        </label>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(75px,1fr)] gap-3">{field('smtpHost','SMTP 服务器','text','smtp.example.com')}{field('smtpPort','SMTP 端口','number')}</div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(75px,1fr)] gap-3">{field('imapHost','IMAP 服务器','text','imap.example.com')}{field('imapPort','IMAP 端口','number')}</div>
        <div className="grid grid-cols-2 gap-3">{field('displayName','发件人显示名')}{field('hourlyLimit','每小时发送上限','number')}</div>
        {field('recipient','收件邮箱（留空发送到当前账号）','email',form.account||'默认发送给自己')}
        <fieldset className="flex flex-wrap gap-4 text-xs"><legend className="mb-3 text-ganshale-muted">自动发送报告类型</legend>{([['daily','日报'],['weekly','周报'],['monthly','月报']] as const).map(([kind,label])=><label key={kind} className="flex items-center gap-2"><input type="checkbox" checked={form[kind]} onChange={event=>setForm({...form,[kind]:event.target.checked})} />{label}</label>)}</fieldset>
        <div className="flex flex-wrap gap-2"><button type="submit" className="gs-toolbar-btn gs-toolbar-btn--accent">{busy?'处理中…':'保存'}</button><button type="button" className="gs-toolbar-btn" onClick={()=>{setForm(saved);setPassword('');setMessage('')}}>取消</button><button type="button" className="gs-toolbar-btn" disabled={dirty||!hasPassword} title={dirty?'请先保存配置':'只验证 SMTP 连接和登录，不发送邮件'} onClick={()=>void verify()}>测试连接</button></div>
      </fieldset>
    </form>
    {!supported&&<p className="text-xs">邮箱配置需要重启更新后的桌面客户端。</p>}
    {message&&<p role="status" className="text-xs">{message}</p>}
  </article>
}
