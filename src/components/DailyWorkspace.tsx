import { Timer, ChevronDown } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useGanshaleData } from '../context/useGanshaleData'
import { currentForegroundSegmentLive, formatDuration, timelineFromWindowEvents, timelineFromWindowEventsLive } from '../lib/aggregations'
import { persistLiveTodayFrozenSec } from '../lib/clientSessionClock'
import { excludeGanshaleSelfWindowEvents, shouldSkipWindowEventForStats } from '../lib/selfWindowFilter'
import { MONITORED_APPS_CHANGED_EVENT, foregroundMatchesMonitoredPatterns, loadMonitoredAppPatterns } from '../lib/monitoredAppsStore'
import { officeElapsedForDay } from '../lib/officeElapsed'
import { compareLocalCalendarDay, formatDatetimeZhWithWeekday, formatOfficeDurationDayFooterZh, isSameLocalCalendarDay, parseIso, toYmdLocal } from '../lib/timeutil'
import { identityFromEventData } from '../lib/windowAppDisplay'
import { CollectionStatusBadge } from './CollectionStatusBadge'
import { AppDurationCompare } from './AppDurationCompare'
import { AppBrandIcon } from './AppBrandIcon'
import { DailyWorkRecordPanel } from './DailyWorkRecordPanel'
import { useAppDisplayNamesRevision } from '../hooks/useAppDisplayNamesRevision'
import { DashboardSectionTitle } from './DashboardSectionTitle'
import { WorkdayTimeline } from './WorkdayTimeline'
import { workdayTimelineFromSegments } from '../lib/workdayTimelineSegments'
import { OfficeWaterClock } from './OfficeWaterClock'
import { loadAppDurationCompareQueue, removeFromAppDurationCompareQueue, syncCompareQueueFromWindowEvents } from '../lib/appDurationCompareStore'
import { useAppDurationCompareRevision } from '../hooks/useAppDurationCompareRevision'
import { useDashboardClockLive, useDashboardClockMs } from '../hooks/useDashboardClock'
import { useMonotonicOfficeSec } from '../hooks/useMonotonicOfficeSec'
import { WindowLogModal } from './WindowLogModal'
import './dailyWorkspace.css'

function useMonitoredAppPatterns(){
  const [patterns,setPatterns]=useState(loadMonitoredAppPatterns)
  useEffect(()=>{const sync=()=>setPatterns(loadMonitoredAppPatterns());window.addEventListener(MONITORED_APPS_CHANGED_EVENT,sync);return()=>window.removeEventListener(MONITORED_APPS_CHANGED_EVENT,sync)},[])
  return patterns
}
export function DailyDashboard(){
  const {day,windowEvents,ready,refresh,windowTrackingActive,windowTrackingSupported,windowTrackingPaused,windowRecordingHealthy,collectionPausedByUser,liveForeground}=useGanshaleData()
  const clockMs=useDashboardClockMs(),clockLive=useDashboardClockLive(),patterns=useMonitoredAppPatterns(),nameRev=useAppDisplayNamesRevision(),compareRev=useAppDurationCompareRevision()
  const [windowLogModalOpen,setWindowLogModalOpen]=useState(false)
  const compareQueue=useMemo(()=>{void compareRev;return loadAppDurationCompareQueue(day)},[day,compareRev])
  const handleRemoveFromCompare=useCallback((key:string)=>removeFromAppDurationCompareQueue(day,key),[day])
  const isToday=isSameLocalCalendarDay(day,new Date()),kind=compareLocalCalendarDay(day)
  const windowEventsNet=useMemo(()=>excludeGanshaleSelfWindowEvents(windowEvents),[windowEvents])
  const rowsMonitored=useMemo(()=>!patterns.length?windowEventsNet:windowEventsNet.filter(ev=>foregroundMatchesMonitoredPatterns(String(ev.data.app??''),String(ev.data.title??''),patterns)),[windowEventsNet,patterns])
  const extrapolate=isToday&&!windowTrackingPaused,officeTimerLive=clockLive&&extrapolate
  const timeline=useMemo(()=>{void nameRev;return extrapolate?timelineFromWindowEventsLive(day,windowEventsNet,liveForeground,clockMs,true):timelineFromWindowEvents(day,rowsMonitored)},[day,windowEventsNet,rowsMonitored,liveForeground,clockMs,extrapolate,nameRev])
  const timelineWorkday=useMemo(()=>workdayTimelineFromSegments(timeline),[timeline])
  const sessionElapsedSec=useMemo(()=>officeElapsedForDay(day,windowEventsNet,{patterns,live:liveForeground,nowMs:clockMs,extrapolateLive:extrapolate}),[day,windowEventsNet,patterns,clockMs,liveForeground,extrapolate])
  const displayElapsedSec=useMonotonicOfficeSec(sessionElapsedSec,isToday&&clockLive,toYmdLocal(day))
  useEffect(()=>{if(officeTimerLive)persistLiveTodayFrozenSec(displayElapsedSec)},[clockMs,officeTimerLive,displayElapsedSec])
  useEffect(()=>{if(!ready||!isToday||!clockLive||windowTrackingPaused)return;const id=window.setInterval(()=>void refresh(),2500);return()=>clearInterval(id)},[ready,isToday,clockLive,windowTrackingPaused,refresh])
  const allRows=useMemo(()=>windowEventsNet.filter(event=>!shouldSkipWindowEventForStats(event)).sort((a,b)=>parseIso(b.timestamp)-parseIso(a.timestamp)),[windowEventsNet])
  useEffect(()=>{if(ready)syncCompareQueueFromWindowEvents(day,allRows)},[ready,day,allRows])
  const liveSegment=useMemo(()=>extrapolate?currentForegroundSegmentLive(windowEventsNet,liveForeground,clockMs,true):null,[windowEventsNet,liveForeground,extrapolate,clockMs])
  const liveWindowSegment=liveSegment?.event?{eventId:liveSegment.event.id,seconds:liveSegment.seconds}:null
  const current=liveSegment?.event??allRows[0],identity=current?identityFromEventData(current.data):null
  const currentSeconds=liveSegment?.event?liveSegment.seconds:current?.duration??0
  const openRecords=()=>setWindowLogModalOpen(true)
  return <div className="daily-workspace daily-glass-cards">
    <WorkdayTimeline day={day} ready={ready} patternsCount={patterns.length} liveSync={officeTimerLive} timeline={timeline} timelineWorkday={timelineWorkday}/>
    <section className="gs-card daily-live-strip" aria-label="实时窗口记录"><CollectionStatusBadge day={day} windowTrackingActive={windowTrackingActive} windowTrackingSupported={windowTrackingSupported} windowRecordingHealthy={windowRecordingHealthy}/>
      {identity?<><span className="daily-live-app"><AppBrandIcon app={identity.processApp} brandKey={identity.identityKey} appPath={String(current.data.appPath??'')} size={21}/><b>{identity.displayName}</b><small>{isToday?'已记录':'最后记录'} {formatDuration(currentSeconds)}</small></span><span className="daily-live-title" title={String(current.data.title??'')}>{String(current.data.title??'')}</span></>:<span className="daily-live-title">{!ready?'正在读取记录…':kind==='future'?'所选日期尚未开始':collectionPausedByUser?'今日已下班，采集已暂停。':windowTrackingActive?'暂无窗口记录，使用其他应用后会在此显示。':'尚未开始采集，请先上班。'}</span>}
      <button type="button" onClick={openRecords}>今日全部记录<ChevronDown size={15}/></button>
    </section>
    <DailyWorkRecordPanel key={toYmdLocal(day)} workbench day={day} events={allRows} onEvidence={openRecords}/>
    <section className="daily-support-grid">
      <div className="gs-card daily-compare-card"><AppDurationCompare day={day} events={allRows} ready={ready} compareQueue={compareQueue} onRemoveFromCompare={handleRemoveFromCompare} previewCount={4}/></div>
      <div className={`gs-card office-water-card daily-office-card ${kind==='today'?'gs-office-duration-card':kind==='past'?'gs-office-duration-card gs-office-duration-card--past':''}`}>
        <DashboardSectionTitle icon={Timer} suffix={<CollectionStatusBadge day={day} windowTrackingActive={windowTrackingActive} windowTrackingSupported={windowTrackingSupported} windowRecordingHealthy={windowRecordingHealthy}/>}>今日办公总时长</DashboardSectionTitle>
        <div className="daily-office-clock"><OfficeWaterClock totalSec={displayElapsedSec} live={officeTimerLive}/></div>
        <p className="daily-office-date">{kind==='today'?formatDatetimeZhWithWeekday(new Date(clockMs)):formatOfficeDurationDayFooterZh(day)}</p>
      </div>
    </section>
    <WindowLogModal open={windowLogModalOpen} day={day} rows={allRows} liveSegment={liveWindowSegment} onClose={()=>setWindowLogModalOpen(false)}/>
  </div>
}
