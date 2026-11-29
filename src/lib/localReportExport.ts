import { toYmdLocal } from './timeutil'

export type LocalReportKind = 'daily' | 'weekly' | 'monthly'
export type LocalReportSettings = { enabled:boolean; folderPath:string; daily:boolean; weekly:boolean; monthly:boolean }
const KEY='ganshale-local-report-export-v1'
export const defaultLocalReportSettings=():LocalReportSettings=>({enabled:false,folderPath:'',daily:true,weekly:true,monthly:true})
export function loadLocalReportSettings():LocalReportSettings {
  const defaults=defaultLocalReportSettings()
  try {
    const value=JSON.parse(localStorage.getItem(KEY)||'{}')
    return {...defaults,...Object.fromEntries(Object.entries(defaults).map(([key,fallback])=>[key,typeof value[key]===typeof fallback?value[key]:fallback]))} as LocalReportSettings
  } catch { return defaults }
}
export function saveLocalReportSettings(settings:LocalReportSettings) { localStorage.setItem(KEY,JSON.stringify(settings)) }
export async function syncReportToLocal(kind:LocalReportKind,anchor:Date,content:string) {
  const settings=loadLocalReportSettings()
  if(!settings.enabled||!settings[kind]||!content.trim())return
  const desktop=window.ganshaleDesktop
  if(!desktop?.writeLocalReport)return
  const date=toYmdLocal(anchor)
  try {
    const result=await desktop.writeLocalReport({kind,date:kind==='monthly'?date.slice(0,7):date,content})
    if(!result.ok)window.dispatchEvent(new CustomEvent('ganshale-local-export-error',{detail:result.error||'本地导出失败'}))
  } catch(error) { window.dispatchEvent(new CustomEvent('ganshale-local-export-error',{detail:String(error)})) }
}
