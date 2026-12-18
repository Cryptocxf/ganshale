import { ArrowRight, FileText, List, Loader2, Pause, Pencil, Play, Save, Sparkles } from 'lucide-react'
import type { AwEvent } from '../lib/awTypes'
import type { WorkRecordRow } from '../lib/workRecordStore'
import { formatWorkRecordTime } from '../lib/workRecordStore'
import { aiSummaryWindowBounds, formatAiSummaryCountdown, getNextAiSummaryAtMs } from '../lib/aiSummarySchedule'
import { isAiAutoSummaryActive, saveWorkRecordSettings, systemRecordIntervalMs, systemRecordPeriodLabel, type WorkRecordSettings } from '../lib/workRecordSettings'
import { compareLocalCalendarDay, formatClock } from '../lib/timeutil'
import { dailyAiLogoSize, dailyAiUsage } from '../lib/dailyAiUsage'
import { formatDuration } from '../lib/aggregations'
import { useDashboardClockMs } from '../hooks/useDashboardClock'
import { useDailyReportOptional } from '../context/DailyReportContext'
import { AppBrandIcon } from './AppBrandIcon'
import { useMemo, type CSSProperties } from 'react'

export function DailyAiWorkbench({day,events,rows,settings,busy,error,onStart,onEdit,onHistory,onEvidence}:{
  day:Date;events:AwEvent[];rows:WorkRecordRow[];settings:WorkRecordSettings;busy:boolean;error:string|null
  onStart:()=>void;onEdit:(row:WorkRecordRow)=>void;onHistory:()=>void;onEvidence:()=>void
}){
  const now=useDashboardClockMs(),report=useDailyReportOptional()
  const kind=compareLocalCalendarDay(day,new Date(now)),today=kind==='today',active=isAiAutoSummaryActive(settings)
  const interval=systemRecordIntervalMs(settings)
  const end=today?now:Math.min(now,new Date(day.getFullYear(),day.getMonth(),day.getDate()+1).getTime())
  const bounds=aiSummaryWindowBounds(day,end,settings.systemRecordPeriod)
  const start=Math.max(new Date(day.getFullYear(),day.getMonth(),day.getDate()).getTime(),interval?end-interval:bounds.startMs)
  const apps=useMemo(()=>dailyAiUsage(events,day,start,end),[events,day,start,end])
  const latest=rows.find(row=>row.source==='system'&&row.content.trim())
  const next=today&&active?getNextAiSummaryAtMs(day,settings,now):null
  const status=busy?'正在归纳':!today?kind==='past'?'历史总结':'尚未开始':active?'正在收集':'已暂停'
  const count=busy?'00:00':next===null?'— —':formatAiSummaryCountdown(next-now)
  const toggle=()=>saveWorkRecordSettings({...settings,aiAutoSummaryEnabled:!active})
  return <div className="daily-ai-workbench" data-active={today&&active&&apps.length>0} data-busy={busy}>
    <header className="daily-ai-heading"><h2><Sparkles size={22}/>AI 自动总结 <span className="daily-ai-status" role="status">{status}</span></h2>
      <div className="daily-ai-controls"><button type="button" role="switch" aria-label="自动总结" aria-checked={active} disabled={!today||busy} onClick={toggle}>{active?'自动总结已开启':'自动总结已暂停'}<i data-on={active}/></button>
      <button type="button" disabled={!today||busy} onClick={toggle}>{active?<Pause size={14}/>:<Play size={14}/>} {active?'暂停':'继续'}</button><button type="button" disabled={!today||!active||busy} onClick={onStart} title="立即进行AI总结">{busy?<Loader2 size={14} className="animate-spin"/>:<Play size={14}/>}立即总结</button></div>
    </header>
    <div className="daily-ai-flow">
      <div className="daily-ai-sources"><h3>本轮应用 · {interval?'最近'+systemRecordPeriodLabel(settings.systemRecordPeriod):'待总结时段'}</h3><small>{formatClock(new Date(start))}–{formatClock(new Date(end))}</small>
        <div className="daily-ai-logo-cloud">{apps.slice(0,3).map((app,i)=><div key={app.identityKey} className="daily-ai-app" data-rank={i} style={{'--daily-logo-size':dailyAiLogoSize(app.seconds,apps[0]?.seconds??1)+'px'} as CSSProperties} title={`${app.displayName} · ${formatDuration(app.seconds)}`}><span><AppBrandIcon app={app.app} brandKey={app.identityKey} appPath={app.appPath} size={dailyAiLogoSize(app.seconds,apps[0]?.seconds??1)}/></span><small>{app.displayName}</small><b>{formatDuration(app.seconds)}</b></div>)}
        {!apps.length&&<p className="daily-ai-empty">{kind==='future'?'这一天还未开始':'本轮暂无应用记录'}<small>有实际使用记录后，应用将在这里汇入。</small></p>}</div>
        <small className="daily-ai-explain">使用越久，图标越大{apps.length>3?` · 另有 ${apps.length-3} 个应用`:''}</small>
      </div>
      <div className="daily-ai-hub"><svg className="daily-ai-cables" viewBox="0 0 180 180" preserveAspectRatio="none" aria-hidden="true">{[32,90,148].map(y=><g key={y}><path d={`M0 ${y} C90 ${y} 65 90 180 90`}/><path className="daily-ai-pulses" d={`M0 ${y} C90 ${y} 65 90 180 90`}/></g>)}</svg><div className="daily-ai-countdown"><span>本轮倒计时</span><strong aria-label="下次总结倒计时">{count}</strong><small>{systemRecordPeriodLabel(settings.systemRecordPeriod)} / 轮</small><span className="daily-ai-hub-status">{busy?'正在生成本轮总结':status}</span></div></div>
      <div className="daily-ai-output"><ArrowRight className="daily-ai-output-arrow" size={23}/><div className="daily-ai-output-inner"><span className="daily-ai-output-label">{latest?'最新一句话总结':'等待本轮总结'}</span>
        <p key={latest?.id??'empty'} className={latest?'daily-ai-sentence':'daily-ai-sentence daily-ai-placeholder'} aria-live="polite">{latest?.content??(busy?'正在根据窗口记录归纳工作内容…':kind==='future'?'这一天的工作故事，还未开始。':'让每一段工作，自动变成清晰的一句话。')}</p>
        <small>{latest?`${formatWorkRecordTime(latest.recordedAt)} · AI 自动总结`:'按设置周期生成，保留真实记录，不自动编造内容。'}</small>
        <div className="daily-ai-output-actions"><button type="button" disabled={!latest} onClick={()=>latest&&onEdit(latest)}><Pencil size={14}/>编辑</button><button type="button" onClick={onEvidence}><List size={14}/>查看依据</button><button type="button" disabled={!latest} onClick={()=>latest&&onEdit(latest)}><Save size={14}/>查看 / 保存</button><button type="button" onClick={onHistory}>全部工作记录</button></div></div></div>
      <div className="daily-ai-report"><button type="button" className="daily-ai-report-button" disabled={!report||kind==='future'||report.streaming} onClick={()=>report?.onGenerate()}>{report?.streaming?<Loader2 size={32} className="animate-spin"/>:<FileText size={32}/>}<strong>{report?.streaming?'正在生成':'生成日报'}</strong></button>{report?.toast&&<small role="status">{report.toast}</small>}</div>
    </div>
    {error&&<p className="daily-ai-error" role="alert">总结失败：{error}<button type="button" disabled={busy||!today||!active} onClick={onStart}>重试</button></p>}
    <footer className="daily-ai-legend"><span>应用使用累积</span><ArrowRight size={14}/><span>数据持续汇入</span><ArrowRight size={14}/><span>倒计时归零</span><ArrowRight size={14}/><span>动画输出总结</span><small>总结周期跟随设置 · 仅在成功返回后更新结果</small></footer>
  </div>
}
