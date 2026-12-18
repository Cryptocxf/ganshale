import { Eye } from 'lucide-react'
import { useDailyReportOptional } from '../context/DailyReportContext'
import { useGanshaleData } from '../context/useGanshaleData'
import { compareLocalCalendarDay } from '../lib/timeutil'
import { DAILY_CHROME_HEADER_TOOLBAR_MIN_H_CLASS } from './dashboardLayout'

/** Generating lives beside the AI summary; history stays in the page toolbar. */
export function DailyReportHeaderActions(){
  const report=useDailyReportOptional(),{day}=useGanshaleData()
  if(!report)return null
  return <div className={`relative flex items-center gap-1.5 ${DAILY_CHROME_HEADER_TOOLBAR_MIN_H_CLASS}`}><button type="button" onClick={()=>report.openHistoryModal()} disabled={compareLocalCalendarDay(day)==='future'} className="gs-toolbar-btn h-11 text-[11px]"><Eye className="h-3.5 w-3.5"/>查看日报</button></div>
}
