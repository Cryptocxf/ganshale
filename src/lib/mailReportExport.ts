import { toYmdLocal } from './timeutil'
export async function syncReportToMail(kind:'daily'|'weekly'|'monthly',anchor:Date,content:string){
  if(!content.trim()||!window.ganshaleDesktop?.sendMailReport)return
  const date=toYmdLocal(anchor)
  try{
    const result=await window.ganshaleDesktop.sendMailReport({kind,date:kind==='monthly'?date.slice(0,7):date,content})
    // A missing account is not an export error until email export is configured.
    if(!result.ok&&result.error!=='请先保存邮箱配置。')window.dispatchEvent(new CustomEvent('ganshale-mail-export-status',{detail:result.error||'邮件发送失败'}))
    else if(result.ok&&!result.skipped)window.dispatchEvent(new CustomEvent('ganshale-mail-export-status',{detail:'报告邮件已提交至 SMTP 服务器。'}))
  }catch{window.dispatchEvent(new CustomEvent('ganshale-mail-export-status',{detail:'邮箱发送接口尚未就绪，请完全退出并重启客户端。'}))}
}
