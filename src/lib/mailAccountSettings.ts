export type MailAccountSettings = {
  account:string; smtpHost:string; smtpPort:number; imapHost:string; imapPort:number; displayName:string; hourlyLimit:number
  enabled:boolean; recipient:string; daily:boolean; weekly:boolean; monthly:boolean
}
export const DEFAULT_MAIL_ACCOUNT:MailAccountSettings={account:'',smtpHost:'',smtpPort:465,imapHost:'',imapPort:993,displayName:'',hourlyLimit:20,enabled:false,recipient:'',daily:true,weekly:true,monthly:true}
