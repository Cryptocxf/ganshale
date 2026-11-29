import { Download, FolderOpen } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EnableOptions } from './EnableOptions'
import { defaultLocalReportSettings, loadLocalReportSettings, saveLocalReportSettings, type LocalReportSettings as Settings } from '../lib/localReportExport'

export function LocalReportSettings() {
  const [saved,setSaved]=useState(loadLocalReportSettings)
  const [settings,setSettings]=useState(saved)
  const [error,setError]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
  const update=(next:Settings)=>{setSettings(next);setNote('');setError('')}
  useEffect(()=>{
    const handler=(event:Event)=>setError(String((event as CustomEvent).detail))
    window.addEventListener('ganshale-local-export-error',handler)
    return()=>window.removeEventListener('ganshale-local-export-error',handler)
  },[])
  const choose=async()=>{
    setError('');setBusy(true)
    try {
      if(!window.ganshaleDesktop?.chooseLocalReportFolder)throw new Error('请在更新后的桌面客户端中选择文件夹。')
      const result=await window.ganshaleDesktop.chooseLocalReportFolder({draft:true})
      if(result.ok&&result.path)update({...settings,folderPath:result.path})
      else if(result.error)setError(result.error)
    } catch(error){setError(String(error).includes('No handler registered')?'请彻底退出并重新启动客户端，以更新文件夹选择接口。':String(error))}
    finally{setBusy(false)}
  }
  const save=async()=>{
    setError('');setNote('')
    if(settings.enabled&&!settings.folderPath){setError('请选择导出文件夹后保存。');return}
    setBusy(true)
    try{
      const desktop=window.ganshaleDesktop
      if(!desktop?.saveLocalReportFolder)throw new Error('请彻底退出并重新启动客户端，以更新导出保存接口。')
      const result=await desktop.saveLocalReportFolder(settings.folderPath)
      if(!result.ok)throw new Error(result.error||'导出路径保存失败')
      saveLocalReportSettings(settings);setSaved(settings);setNote('已保存')
    }catch(error){setError(error instanceof Error?error.message:String(error))}finally{setBusy(false)}
  }
  const folderName=settings.folderPath.replace(/[\\/]+$/,'').split(/[\\/]/).pop()||'所选文件夹'
  return <article className="gs-card export-option-card export-config-card">
    <header className="export-card-header"><h2 className="gs-section-title"><Download size={16} aria-hidden />本地导出</h2>
      <EnableOptions label="本地导出" enabled={settings.enabled} onChange={enabled=>update({...settings,enabled})} /></header>
    <p className="export-card-description">日报 / 周报 / 月报生成成功后，自动写入本地文件夹下的 TXT 文件（无目录则创建）。</p>
    <div className="space-y-2">
      <label htmlFor="local-report-folder" className="text-xs text-ganshale-muted">导出文件夹</label>
      <div className="export-path-row"><input id="local-report-folder" readOnly value={settings.folderPath} placeholder="请选择本地文件夹" className="gs-field-input min-w-0 rounded-lg px-2.5 py-2 text-xs" />
        <button type="button" onClick={()=>void choose()} disabled={!settings.enabled||busy} className="gs-toolbar-btn text-xs disabled:opacity-40"><FolderOpen size={14} aria-hidden />选择文件夹</button></div>
    </div>
    <fieldset disabled={!settings.enabled||busy} className="flex flex-wrap gap-4 text-xs disabled:opacity-50">
      <legend className="mb-3 text-ganshale-muted">导出类型（.txt）</legend>
      {([['daily','日报'],['weekly','周报'],['monthly','月报']] as const).map(([kind,label])=><label key={kind} className="flex items-center gap-2"><input type="checkbox" checked={settings[kind]} onChange={event=>update({...settings,[kind]:event.target.checked})} />{label}</label>)}
    </fieldset>
    <p className="export-card-example">示例：{folderName}/日报/YYYY-MM-DD.txt；周报在 <code>周报/</code>，月报在 <code>月报/</code>。</p>
    {error&&<p role="alert" className="text-xs text-red-600">{error}</p>}{note&&<p role="status" className="text-xs">{note}</p>}
    <footer className="export-card-actions"><button type="button" disabled={busy} className="gs-toolbar-btn text-xs" onClick={()=>update(defaultLocalReportSettings())}>恢复默认</button><button type="button" disabled={busy} className="gs-toolbar-btn text-xs" onClick={()=>update(saved)}>取消</button><button type="button" disabled={busy} className="gs-toolbar-btn gs-toolbar-btn--accent text-xs" onClick={()=>void save()}>{busy?'保存中…':'保存'}</button></footer>
  </article>
}
