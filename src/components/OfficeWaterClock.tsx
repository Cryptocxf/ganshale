import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { OfficeDurationHmsDisplay } from './OfficeDurationHmsDisplay'
import './officeWaterClock.css'
import { officeWaterProgress } from '../lib/officeWaterLevel'
import { OfficeWaterKoi } from './OfficeWaterKoi'

/** Water height is visual only; recorded time is never capped. */
export function OfficeWaterClock({totalSec,live}:{totalSec:number;live:boolean}) {
  const root = useRef<HTMLDivElement>(null)
  const [clearance, setClearance] = useState(48)
  const [dropOrigin, setDropOrigin] = useState({x:0,y:0})
  useEffect(() => {
    const card = root.current?.closest('.office-water-card')
    if (!card) return
    const header = card.querySelector('.gs-section-title')
    let visible = false
    let resumeFrame = 0
    const fill = card.querySelector<HTMLElement>('.office-water-fill')
    const settle = () => {
      cancelAnimationFrame(resumeFrame)
      resumeFrame = requestAnimationFrame(() => {
        // Commit the restored layout without replaying a water-level transition.
        if (fill) void fill.offsetHeight
        resumeFrame = requestAnimationFrame(() => fill?.removeAttribute('data-layout-sync'))
      })
    }
    const measure = () => {
      const bounds = root.current?.getBoundingClientRect()
      if (!bounds || bounds.width <= 0 || bounds.height <= 0 || !card.getClientRects().length) {
        visible = false
        fill?.setAttribute('data-layout-sync','true')
        cancelAnimationFrame(resumeFrame)
        return
      }
      const returning = !visible
      visible = true
      if (returning) fill?.setAttribute('data-layout-sync','true')
      if (header && root.current) {
        const scale=bounds.height/Math.max(1,root.current.clientHeight)
        setClearance(Math.max(0,(header.getBoundingClientRect().bottom-bounds.top)/Math.max(.01,scale)+12))
      }
      if (returning) settle()
      const dot = card.querySelector('.gs-collection-dot-live')
      if (dot && root.current) {
        const point=dot.getBoundingClientRect(),bounds=root.current.getBoundingClientRect()
        setDropOrigin({x:(point.left+point.width/2-bounds.left)*root.current.clientWidth/Math.max(1,bounds.width),y:(point.top+point.height/2-bounds.top)*root.current.clientHeight/Math.max(1,bounds.height)})
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(card)
    if (header) observer.observe(header)
    measure()
    return () => { observer.disconnect(); cancelAnimationFrame(resumeFrame); fill?.removeAttribute('data-layout-sync') }
  }, [live])
  const progress = officeWaterProgress(totalSec)
  const level = `calc(${progress * 100}% - ${clearance * progress}px)`
  const full = progress >= 1
  const second=Math.floor(totalSec)
  return <div ref={root} className="office-water-clock" data-running={live || full} data-full={full} style={{'--drop-x':`${dropOrigin.x}px`,'--drop-start':`${dropOrigin.y}px`} as CSSProperties}>
    <div className="office-water-vessel" style={{'--water-level':level} as CSSProperties}>
      <div className="office-water-fill"><OfficeWaterKoi/><span className="office-water-surface"/><span className="office-water-surface office-water-surface--back"/>{live&&!full&&[second-1,second].map(tick=><span key={tick} className="office-water-impact" aria-hidden><i/><i/></span>)}</div>
      {live&&!full&&<span key={second} className="office-water-drop" aria-hidden style={{'--fall':`calc(${(1-progress)*100}% + ${clearance*progress}px)`} as CSSProperties}/>}
      <div className="office-water-reading"><OfficeDurationHmsDisplay totalSec={totalSec} live={live}/></div>
    </div>
  </div>
}
