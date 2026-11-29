/** Decorative logo-like silhouettes, not inferred descriptions of the user's activity. */
export function OfficeSilhouette({ conversation }: { conversation: boolean }) {
  return <svg viewBox="0 0 100 78" aria-hidden="true" className="time-train-scene">
    {conversation ? <g fill="currentColor" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="30" cy="16" r="7" stroke="none"/><circle cx="68" cy="16" r="7" stroke="none"/>
      <path d="M28 29L25 48M28 32L40 39L49 34M25 48L20 69M25 48L34 69M68 29L71 48M68 33L57 40M71 48L64 69M71 48L78 69" fill="none" strokeWidth="6"/>
      <path d="M42 12h14m-11 6h8" fill="none" strokeWidth="2" opacity=".35"/>
    </g> : <g fill="currentColor" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="30" cy="16" r="7" stroke="none"/>
      <path d="M28 30L24 46L43 49L51 66M29 33L41 41L55 39" fill="none" strokeWidth="7"/>
      <path d="M22 51H40M24 53L21 69M39 53L42 69M48 45H84M54 46L52 69M78 46L81 69M58 39L64 23H82L76 40Z" fill="none"/>
    </g>}
    <g opacity=".3" stroke="currentColor" strokeWidth="2" fill="none"><path d="M8 70H92M87 69V51M87 58L81 52M87 56L93 48"/></g>
  </svg>
}

export function TimeTrainCarriages({ startHour, span, activeHours, minutes, wheelCutoff, onOpen }: {
  startHour: number; span: number; activeHours: Map<number, boolean>; minutes: Map<number,number>; wheelCutoff: number; onOpen: (hour: number) => void
}) {
  const first = Math.floor(startHour)
  return <div className="time-train-carriages">
    <div className="time-train-body-carriages">
    {Array.from({ length: span + 1 }, (_, index) => first + index).filter(hour => hour < 24 && hour < startHour + span).map(hour => {
      const active = activeHours.get(hour) ?? false
      return <button key={hour} type="button" className="time-train-car" data-occupied={active}
        style={{ left: `${(hour - startHour) / span * 100}%`, width: `${100 / span}%` }}
        disabled={!active} onClick={() => onOpen(hour)}
        aria-label={`${hour}:00 至 ${hour + 1}:00${active ? '，查看记录' : '，暂无记录'}`}
        title={`${hour}:00—${hour + 1}:00${active ? ' · 点击查看真实记录' : ' · 暂无记录'}`}>
        <span className="time-train-roof"/><span className="time-train-hour">{hour}:00</span>
        <span className="time-train-window">{active && <OfficeSilhouette conversation={hour % 3 === 0}/>}<span className="time-train-activity">{active?`${minutes.get(hour)??0} 分钟`:'暂无记录'}</span></span>
        <span className="time-train-stripe"/><span className="time-train-wheels" data-turning={hour < wheelCutoff} aria-hidden="true"><i/><i/></span>
      </button>
    })}
    </div>
    <svg className="time-train-nose" viewBox="0 0 110 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 1H18C43 1 60 28 78 51L105 82Q113 97 96 99H1Z" fill="var(--train-body)" stroke="var(--train-outline)" strokeWidth="2"/>
      <path d="M36 15Q51 24 66 45L82 64H61L32 16Z" fill="var(--train-glass)" stroke="var(--train-outline)"/>
      <path d="M2 85H105L108 92H2Z" fill="var(--color-ganshale-accent)" opacity=".55"/>
    </svg>
    <span className="time-train-wheels time-train-nose-wheels" data-turning={startHour + span <= wheelCutoff} aria-hidden="true"><i/></span>
  </div>
}
