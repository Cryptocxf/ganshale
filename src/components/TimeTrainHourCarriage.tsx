import { OfficeSilhouette } from './TimeTrainCarriages'
import './timeTrainHour.css'

function ReadingSilhouette() {
  return <svg viewBox="0 0 100 78" aria-hidden="true" className="time-train-scene">
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="40" cy="16" r="7" fill="currentColor" stroke="none" />
      <path d="M38 30L34 48L52 49L59 67M39 34L50 43M34 35L28 44L45 47" strokeWidth="6" />
      <path d="M48 35L61 38L70 34V51L60 55L48 51ZM61 38V53M27 52H49M29 53L26 70M47 53L50 70M73 59H92M77 60V71M89 60V71" />
      <path d="M79 58V49H87V58M87 51H90V55H87" strokeWidth="2" />
    </g><path d="M9 71H94" stroke="currentColor" opacity=".25" />
  </svg>
}

export function TimeTrainHourCarriage({ hour, activeMinutes }: { hour: number; activeMinutes: number }) {
  return <figure className="hour-carriage hour-carriage--freight" aria-label={`${hour}:00 至 ${hour + 1}:00 放大货厢，办公人物场景示意`}>
    <div className="hour-carriage-caption"><span>{String(hour).padStart(2, '0')}:00 — {String(hour + 1).padStart(2, '0')}:00</span><small>记录覆盖 {activeMinutes} 个分钟格</small></div>
    <div className="hour-carriage-roof" aria-hidden="true"><i /><i /><i /></div>
    <div className="hour-carriage-body">
      <div className="hour-carriage-door" aria-hidden="true"><i /><span /><b /></div>
      <div className="hour-carriage-window" aria-hidden="true"><span className="hour-carriage-rack" /><span className="hour-carriage-light" /><OfficeSilhouette conversation={false} /><span className="hour-carriage-seat" /></div>
      <div className="hour-carriage-window hour-carriage-window--main" aria-hidden="true"><span className="hour-carriage-rack" /><span className="hour-carriage-light" /><OfficeSilhouette conversation={hour % 3 === 0} /><svg className="hour-carriage-plant" viewBox="0 0 24 32"><path d="M7 22H19L17 31H9Z" fill="currentColor"/><path d="M13 23V7M13 14Q2 15 4 5Q14 5 13 14M13 20Q24 19 21 10Q12 12 13 20" fill="none" stroke="currentColor" strokeWidth="2"/></svg></div>
      <div className="hour-carriage-window" aria-hidden="true"><span className="hour-carriage-rack" /><span className="hour-carriage-light" /><ReadingSilhouette /><span className="hour-carriage-seat" /></div>
      <div className="hour-carriage-door" aria-hidden="true"><i /><span /><b /></div>
      <div className="hour-carriage-band" aria-hidden="true" />
    </div>
    <div className="hour-carriage-undercarriage" aria-hidden="true"><span /><span /><i /><i /><i /><i /></div>
  </figure>
}
