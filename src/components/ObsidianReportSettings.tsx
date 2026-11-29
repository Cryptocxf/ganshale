import { FolderOpen } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { defaultObsidianReportSettings, loadObsidianReportSettings, OBSIDIAN_REPORT_SETTINGS_CHANGED_EVENT, saveObsidianReportSettings, type ObsidianReportSettings as Settings } from '../lib/obsidianReportExport'
import { EnableOptions } from './EnableOptions'

/** Merge legacy Vault + folder settings without moving existing files. */
function fullPathForm(settings:Settings):Settings {
  const separator=settings.vaultPath.includes('\\')?'\\':'/'
  return {...settings,vaultPath:settings.folderName?settings.vaultPath.replace(/[\\/]+$/,'')+separator+settings.folderName.replace(/[\\/]+/g,separator):settings.vaultPath,folderName:''}
}
export function ObsidianReportSettings() {
  const [saved,setSaved]=useState(()=>fullPathForm(loadObsidianReportSettings()))
  const [settings,setSettings]=useState(saved)
  const [message,setMessage]=useState(''),[error,setError]=useState('')
  const update=(next:Settings)=>{setSettings(next);setMessage('');setError('')}
  const sync=useCallback(()=>{const value=fullPathForm(loadObsidianReportSettings());setSettings(value);setSaved(value)},[])
  useEffect(()=>{window.addEventListener('storage',sync);window.addEventListener(OBSIDIAN_REPORT_SETTINGS_CHANGED_EVENT,sync);return()=>{window.removeEventListener('storage',sync);window.removeEventListener(OBSIDIAN_REPORT_SETTINGS_CHANGED_EVENT,sync)}},[sync])
  const save=()=>{
    const value={...settings,vaultPath:settings.vaultPath.trim(),folderName:''}
    if(!/^(?:[a-z]:[\\/]|\\\\[^\\]+\\[^\\]+|\/)/i.test(value.vaultPath)){setError('请填写完整的本地文件夹路径。');return}
    try{saveObsidianReportSettings(value);setSaved(value);setSettings(value);setError('');setMessage('已保存')}catch{setError('保存失败，请重试。')}
  }
  const open=async()=>{
    try{const result=await window.ganshaleDesktop?.openPathInFolder?.(settings.vaultPath.trim());if(!result?.ok)setError(result?.error||'请在桌面客户端中打开目录。')}
    catch{setError('无法打开该路径，请检查文件夹是否存在。')}
  }
  const folderName=settings.vaultPath.replace(/[\\/]+$/,'').split(/[\\/]/).pop()||'Vault'
  return <article className="gs-card export-option-card export-config-card">
    <header className="export-card-header"><h2 className="gs-section-title"><FolderOpen size={16} aria-hidden />Obsidian导出</h2>
      <EnableOptions label="Obsidian导出" enabled={settings.enabled} onChange={enabled=>update({...settings,enabled})} /></header>
    <p className="export-card-description">日报 / 周报 / 月报生成成功后，自动写入 Vault 下的 Markdown 文件（无目录则创建）。</p>
    <div className="space-y-2"><label htmlFor="obsidian-vault-path" className="text-xs text-ganshale-muted">Vault 路径</label>
      <div className="export-path-row"><input id="obsidian-vault-path" type="text" className="gs-field-input min-w-0 rounded-lg px-2.5 py-2 text-xs disabled:opacity-50" value={settings.vaultPath} disabled={!settings.enabled} onChange={event=>update({...settings,vaultPath:event.target.value})} />
        <button type="button" disabled={!settings.enabled} onClick={()=>void open()} className="gs-toolbar-btn text-xs disabled:opacity-40"><FolderOpen size={14} aria-hidden />打开 Vault</button></div>
    </div>
    <fieldset disabled={!settings.enabled} className="flex flex-wrap gap-4 text-xs disabled:opacity-50"><legend className="mb-3 text-ganshale-muted">导出类型（.md）</legend>
      {([['daily','日报'],['weekly','周报'],['monthly','月报']] as const).map(([kind,label])=><label key={kind} className="flex items-center gap-2"><input type="checkbox" checked={settings[kind]} onChange={event=>update({...settings,[kind]:event.target.checked})} />{label}</label>)}
    </fieldset>
    <p className="export-card-example">示例：{folderName}/日报/YYYY-MM-DD.md；周报在 <code>周报/</code>，月报在 <code>月报/</code>。</p>
    {error&&<p role="alert" className="text-xs text-red-600">{error}</p>}{message&&<p role="status" className="text-xs">{message}</p>}
    <footer className="export-card-actions"><button type="button" className="gs-toolbar-btn text-xs" onClick={()=>update(fullPathForm(defaultObsidianReportSettings()))}>恢复默认</button><button type="button" className="gs-toolbar-btn text-xs" onClick={()=>update(saved)}>取消</button><button type="button" className="gs-toolbar-btn gs-toolbar-btn--accent text-xs" onClick={save}>保存</button></footer>
  </article>
}
