import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Building2, Download, Trophy, Timer, CalendarDays, Gauge } from 'lucide-react'
import { getEventsInRange } from '../lib/idbStore'
import { loadMonitoredAppPatterns } from '../lib/monitoredAppsStore'
import { loadWorkRecords, WORK_RECORDS_UPDATED_EVENT } from '../lib/workRecordStore'
import { brickDuration, buildBrickDays, summarizeBricks, type DayBrick } from '../lib/brickStats'
import type { CityHit } from '../lib/workCityArtwork'
import { drawMonthCity } from '../lib/workCityMonth'
import { dailyCityFloors } from '../lib/workCityMonthLayout'
import { cityDuration } from '../lib/workCityDistribution'
import { SettingsHeaderActions } from './SettingsHeaderActions'
import { cityPalette } from '../lib/workCityPalette'
import { drawWorkCityYear } from '../lib/workCityYear'
import { watermarkWorkCityCapture } from '../lib/workCityImageExport'
import { drawCityPanorama } from '../lib/workCityPanorama'
import { cachedCityBackground, themeCityBackground } from '../lib/workCityBackground'
import { cachedWorkCityArt, loadWorkCityArt } from '../lib/workCityArtCache'
import { cityRenderRatio } from '../lib/workCityResolution'
import { loadTownName, TOWN_NAME_KEY } from '../lib/workCityTownName'
import { WorkCityTownNameEditor } from './WorkCityTownNameEditor'
import './workCity.css'

const cache = new Map<number, DayBrick[]>()
function contains(hit: CityHit, x: number, y: number) {
  if(hit.polygon){
    let inside=false
    for(let i=0,j=hit.polygon.length-1;i<hit.polygon.length;j=i++){
      const [ax,ay]=hit.polygon[i],[bx,by]=hit.polygon[j]
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside
    }
    return inside
  }
  if (y < hit.y || y >= hit.y + hit.h) return false
  const left = hit.x + (hit.skew ?? 0) * (y - hit.y) / hit.h
  return x >= left && x < left + hit.w
}
export function WorkCityDashboard() {
  const today = new Date()
  const year = today.getFullYear()
  const [clockDay,setClockDay]=useState(()=>new Date().toDateString())
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>
    const schedule=()=>{
      const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
      timer=setTimeout(()=>{setClockDay(new Date().toDateString());schedule()},next.getTime()-now.getTime()+50)
    }
    schedule();return()=>clearTimeout(timer)
  },[])
  const [skin, setSkin] = useState(document.documentElement.dataset.skin || 'default')
  const [month, setMonth] = useState<number | null>(null)
  const [loaded, setLoaded] = useState<{ year: number; days: DayBrick[] } | null>(()=>{const days=cache.get(year);return days?{year,days}:null})
  const [revision, refresh] = useState(0)
  const [loading, setLoading] = useState(()=>!cache.has(year))
  const [error, setError] = useState('')
  const [selected, setSelected] = useState('')
  const [hovered, setHovered] = useState<CityHit | null>(null)
  const [hoverFrame, setHoverFrame] = useState<{ district?: CityHit; height: number }>({ height: 900 })
  const [townName,setTownName]=useState(loadTownName)
  const [editingTownName,setEditingTownName]=useState(false)
  const [exporting,setExporting]=useState(false),[exportError,setExportError]=useState('')
  const exportBusy=useRef(false)
  const hoverAmounts=useRef(Array<number>(12).fill(0))
  const hoveredMonthIndex=month===null ? (hovered?.month ?? (hovered?.date ? Number(hovered.date.slice(5,7))-1 : undefined)) : undefined
  const [art,setArt]=useState(cachedWorkCityArt)
  const originalIsland=month===null?art.integratedCity:art.monthGround
  const [artFailed, setArtFailed] = useState(false)
  const [themedIsland,setThemedIsland]=useState<{source:HTMLImageElement;skin:string;image:HTMLImageElement}|null>(null)
  const activeIsland=cachedCityBackground(originalIsland,skin)??(themedIsland&&themedIsland.source===originalIsland&&themedIsland.skin===skin?themedIsland.image:undefined)
  useEffect(()=>{
    if(!originalIsland)return
    let cancelled=false
    void themeCityBackground(originalIsland,skin).then(image=>{if(!cancelled)setThemedIsland({source:originalIsland,skin,image})}).catch(()=>{if(!cancelled)setArtFailed(true)})
    return()=>{cancelled=true}
  },[originalIsland,skin])
  const artReady=!!activeIsland&&(month===null||!!art.monthOffice)
  useEffect(()=>{
    let mounted=true
    void loadWorkCityArt().then(images=>{if(mounted)setArt(images)}).catch(()=>{if(mounted)setArtFailed(true)})
    return ()=>{mounted=false}
  },[])
  const canvas = useRef<HTMLCanvasElement>(null), hits = useRef<CityHit[]>([])
  const page = useRef<HTMLElement>(null)
  const scene=useRef<HTMLDivElement>(null)
  const [oceanHost,setOceanHost]=useState<HTMLElement|null>(()=>document.querySelector('.gs-drawer-layout'))
  useLayoutEffect(()=>{if(!oceanHost)setOceanHost(page.current?.closest<HTMLElement>('.gs-drawer-layout')??null)},[oceanHost])
  useEffect(()=>{page.current?.scrollTo(0,0)},[])
  const camera = useRef({ scale: 1, x: 0, y: 0 })
  const allDays = useMemo(() => loaded?.year === year ? loaded.days : [], [loaded, year])
  const days = useMemo(() => month === null ? allDays : allDays.filter(day => Number(day.date.slice(5, 7)) === month + 1), [allDays, month])
  const stats = useMemo(() => summarizeBricks(days), [days])
  const busiestMonth=useMemo(()=>{
    const totals=Array<number>(12).fill(0)
    for(const day of allDays)totals[Number(day.date.slice(5,7))-1]+=day.seconds
    const seconds=Math.max(...totals)
    return {month:totals.indexOf(seconds)+1,seconds}
  },[allDays])
  const hoveredDistrict=hoveredMonthIndex===undefined?undefined:hoverFrame.district
  const hoveredMonthDays=hoveredMonthIndex===undefined?[]:allDays.filter(day=>Number(day.date.slice(5,7))===hoveredMonthIndex+1&&day.seconds>0)
  const chosen = days.find(day => day.date === selected)
  const period = month === null ? `${year}年` : `${year}年${month + 1}月`
  const palette = cityPalette(skin)
  const paletteStyle = Object.fromEntries(Object.entries(palette).filter(([key]) => key !== 'filter').map(([key, value]) => [`--city-${key}`, value])) as CSSProperties
  useEffect(() => { const observer = new MutationObserver(() => setSkin(document.documentElement.dataset.skin || 'default')); observer.observe(document.documentElement, { attributes:true, attributeFilter:['data-skin'] }); return () => observer.disconnect() }, [])
  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoading(true); setError('')
      try {
        const existing = cache.get(year)
        if (existing) { if (!cancelled) setLoaded({ year, days: existing }); return }
        const result: DayBrick[] = [], patterns = loadMonitoredAppPatterns(), now = Date.now()
        for (let m = 0; m < 12; m++) {
          if (cancelled) return
          const start = new Date(year, m, 1), end = new Date(year, m + 1, 1), lookback = new Date(year, m, 0)
          if (start.getTime() > now) break
          const events = await getEventsInRange('aw-watcher-window_web-ganshale', lookback.toISOString(), end.toISOString())
          result.push(...buildBrickDays(events, start, end, now, patterns, date => loadWorkRecords(date).filter(row => row.content.trim() && (row.saved || row.source === 'system')).map(row => row.content.trim()).join('；')))
        }
        if (!cancelled) { cache.set(year, result); setLoaded({ year, days: result }) }
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : String(e)) }
      finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [year, revision])
  useEffect(() => {
    const update = () => { cache.delete(year); refresh(n => n + 1) }
    const timer = setInterval(update, 300_000)
    window.addEventListener(WORK_RECORDS_UPDATED_EVENT, update)
    return () => { clearInterval(timer); window.removeEventListener(WORK_RECORDS_UPDATED_EVENT, update) }
  }, [year])
  useLayoutEffect(() => {
    const node = canvas.current
    if (!node) return
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      const surfaceWidth=node.clientWidth,surfaceHeight=node.clientHeight
      const canvasRect=node.getBoundingClientRect(),sceneRect=scene.current?.getBoundingClientRect()??canvasRect
      const width=sceneRect.width*.92,height=sceneRect.height
      const ox=sceneRect.left-canvasRect.left+sceneRect.width*.04,oy=sceneRect.top-canvasRect.top
      if (!width || !height) return
      const ratio = cityRenderRatio(surfaceWidth,surfaceHeight,devicePixelRatio)
      node.width = Math.round(surfaceWidth * ratio); node.height = Math.round(surfaceHeight * ratio)
      const ctx = node.getContext('2d')!
      ctx.imageSmoothingEnabled=true
      ctx.imageSmoothingQuality='high'
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      {
        if(activeIsland)drawCityPanorama(ctx,activeIsland,{width:surfaceWidth,height:surfaceHeight})
        // Only water extends behind navigation. All island artwork and its live
        // overlays are clipped to the right workspace, even while zoomed.
        ctx.beginPath();ctx.rect(sceneRect.left-canvasRect.left,oy,sceneRect.width,height);ctx.clip();ctx.translate(ox,oy)
      }
      node.dataset.frameX=String(ox);node.dataset.frameY=String(oy);node.dataset.frameWidth=String(width);node.dataset.frameHeight=String(height)
      const {scale,x,y}=camera.current
      ctx.translate(x*width,y*height);ctx.scale(scale,scale)
      let moving=false
      hoverAmounts.current=hoverAmounts.current.map((value,index)=>{
        const target=index===hoveredMonthIndex?1:0
        const next=reducedMotion?target:value+(target-value)*.24
        if(Math.abs(next-target)>.002)moving=true
        return Math.abs(next-target)<.002?target:next
      })
      const options = { ...art,integratedCity:activeIsland,width, height, year, month, days: allDays, selected, font: getComputedStyle(node).fontFamily, dark: document.documentElement.dataset.skin === 'dark', palette: cityPalette(document.documentElement.dataset.skin), hoveredMonth: hoveredMonthIndex, hoveredDate: hovered?.date, hoverAmounts:hoverAmounts.current,baseAlreadyDrawn:false,townName }
      const sceneHits = !artReady?[]:month === null ? drawWorkCityYear(ctx, options, false) : drawMonthCity(ctx, options)
      const dx=sceneRect.width*.04,dy=0
      hits.current = sceneHits.map(hit=>({...hit,x:dx+x*width+hit.x*scale,y:dy+y*height+hit.y*scale,w:hit.w*scale,h:hit.h*scale,skew:(hit.skew??0)*scale,polygon:hit.polygon?.map(([hx,hy]):[number,number]=>[dx+x*width+hx*scale,dy+y*height+hy*scale])}))
      if(moving&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
    }
    let frame=0
    const wheel=(event:WheelEvent)=>{
      if(!event.deltaY)return
      event.preventDefault()
      const rect=(scene.current??node).getBoundingClientRect(),prev=camera.current
      const r={left:rect.left+rect.width*.04,top:rect.top,width:rect.width*.92,height:rect.height}
      const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?r.height:1)
      // The fitted overview is the lower bound: scroll back to restore, never
      // shrink below it and expose empty space around the sea.
      const scale=Math.max(1,Math.min(3,prev.scale*Math.exp(-delta*.0018)))
      if(scale===prev.scale)return
      const offset=(pos:number,old:number)=>{
        const value=pos-(pos-old)*scale/prev.scale
        return Math.min(Math.max(0,1-scale),Math.max(Math.min(0,1-scale),value))
      }
      camera.current={scale,x:offset((event.clientX-r.left)/r.width,prev.x),y:offset((event.clientY-r.top)/r.height,prev.y)}
      setHovered(null)
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
    }
    const eventSurface:HTMLElement=scene.current??node
    eventSurface.addEventListener('wheel',wheel,{passive:false})
    const observer = new ResizeObserver(draw); observer.observe(node);if(scene.current)observer.observe(scene.current)
    const theme = new MutationObserver(draw); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'style', 'class'] })
    document.fonts.addEventListener('loadingdone', draw); draw()
    return () => { cancelAnimationFrame(frame);eventSurface.removeEventListener('wheel',wheel);observer.disconnect(); theme.disconnect(); document.fonts.removeEventListener('loadingdone', draw) }
  }, [allDays, year, month, selected, hoveredMonthIndex, hovered?.date, art, activeIsland, artReady, oceanHost,townName,clockDay])
  const openMonth = (value: number | null) => { camera.current={scale:1,x:0,y:0};page.current?.scrollTo(0,0);setMonth(value); setSelected(''); setHovered(null) }
  const activate = (hit: CityHit) => { if(hit.kind==='town-name'){setHovered(null);setEditingTownName(true)}else if (hit.month !== undefined) openMonth(hit.month); else if (hit.date) setSelected(value => value === hit.date ? '' : hit.date!) }
  const download = async () => {
    if(exportBusy.current||!canvas.current)return
    exportBusy.current=true;setExporting(true);setExportError('')
    const root=page.current?.closest<HTMLElement>('.gs-drawer-layout')
    try{
      const capture=window.ganshaleDesktop?.exportWorkCityImage
      if(!capture)throw new Error('请在桌面客户端中下载图片；若已打开客户端，请完全重启后重试。')
      root?.setAttribute('data-work-city-exporting','true')
      await document.fonts.ready
      await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
      const result=await capture()
      if(!result.ok||!result.dataUrl)throw new Error(result.error||'生成图片失败，请重试。')
      const image=await watermarkWorkCityCapture(result.dataUrl,result.cssWidth??innerWidth,getComputedStyle(canvas.current).fontFamily,skin==='dark')
      const link=document.createElement('a');link.download=`我的工时小镇-${period}.png`;link.href=image.toDataURL('image/png');link.click()
    }catch(reason){const message=reason instanceof Error?reason.message:String(reason);setExportError(message.includes('No handler registered')?'截图接口已更新，请完全重启客户端后重试。':message)}
    finally{root?.removeAttribute('data-work-city-exporting');exportBusy.current=false;setExporting(false)}
  }
  const cityCanvas=<canvas ref={canvas} className={oceanHost?'work-city-canvas work-city-ocean-backdrop':'work-city-canvas'} aria-label={month===null?`${year}年工时小镇，点击窗户查看当天工时，点击建筑进入月度街区`:`${period}工时海岛，一天一个街区，每小时一层，点击查看当天记录`} />
  return <section ref={page} className="work-city-page" data-island-view="true" data-background-theme={skin} style={paletteStyle} aria-label="工时小城总览">
    <SettingsHeaderActions><button aria-busy={exporting} disabled={exporting || loading || !!error || !artReady} onClick={download}><Download size={16} />{exporting?'生成中…':'下载图片'}</button></SettingsHeaderActions>
    <div className="work-city-metrics" aria-busy={loading}>
      <div className="work-city-total"><span className="work-city-stat-label"><Timer size={17} aria-hidden="true"/>累计工时</span><strong>{Math.floor(stats.total / 3600).toLocaleString()}<small>小时</small>{Math.floor(stats.total % 3600 / 60)}<small>分钟{stats.total % 60 ? ` ${(stats.total % 60).toLocaleString('zh-CN', { maximumFractionDigits: 3 })}秒` : ''}</small></strong></div>
      <div><strong>{days.length}</strong><span className="work-city-stat-label"><CalendarDays size={17} aria-hidden="true"/>记录日</span></div><div><strong className="work-city-average">{brickDuration(stats.average)}</strong><span className="work-city-stat-label"><Gauge size={17} aria-hidden="true"/>日均工时</span></div>
      {month===null?<aside className="work-city-highlights" aria-label="年度之最"><h3><Trophy size={17}/>年度之最</h3><dl>
        <div><dt>最长工作日</dt><dd>{stats.longest?brickDuration(stats.longest.seconds):'—'}<small>{stats.longest?.date??'暂无记录'}</small></dd></div>
        <div><dt>最忙月份</dt><dd>{busiestMonth.seconds?`${busiestMonth.month}月 · ${brickDuration(busiestMonth.seconds)}`:'—'}</dd></div>
        <div><dt>最长连续记录</dt><dd>{stats.longestStreak}天</dd></div>
      </dl></aside>:<div><strong>{stats.longestStreak}<small>天</small></strong><span>最长连续记录</span></div>}
    </div>
    {month!==null&&<header className="work-city-heading"><h2><Building2 size={22} />{year}年{month + 1}月工时海岛</h2><p>一天一个街区 · 每小时一层</p><button onClick={() => openMonth(null)}><ArrowLeft size={15} />返回全年</button></header>}
    {error && <p role="alert">读取工时失败：{error}<button onClick={() => refresh(n => n + 1)}>重试</button></p>}
    {exportError&&<p className="work-city-export-error" role="alert">{exportError}</p>}
    <div ref={scene} className="work-city-scene" data-island-view="true" data-mode={month === null ? 'year' : 'month'} onMouseMove={e => {
      const rect=e.currentTarget.getBoundingClientRect()
      const hit=hits.current.find(item=>contains(item,e.clientX-rect.left,e.clientY-rect.top))??null
      const index=month===null?(hit?.month??(hit?.date?Number(hit.date.slice(5,7))-1:undefined)):undefined
      setHovered(hit)
      setHoverFrame({height:rect.height,district:index===undefined?undefined:hits.current.find(item=>item.month===index)})
    }} onMouseLeave={()=>setHovered(null)} onClick={e=>{const rect=e.currentTarget.getBoundingClientRect();const hit=hits.current.find(item=>contains(item,e.clientX-rect.left,e.clientY-rect.top));if(hit)activate(hit)}} style={{cursor:hovered?'pointer':'default'}}>
      {oceanHost?createPortal(cityCanvas,oceanHost):cityCanvas}
      {hovered?.kind==='town-name'&&<div className="work-city-tooltip work-city-month-tooltip" role="tooltip" style={{left:hovered.x+hovered.w/2,top:hovered.y-7}}><b>{townName}</b><small>点击编辑碑文 · 最多六个字</small></div>}
      {hoveredDistrict && !selected && <div className="work-city-tooltip work-city-month-tooltip" role={hovered?.date?'status':'tooltip'} style={{left:`clamp(90px, ${hoveredDistrict.x+hoveredDistrict.w/2}px, calc(100% - 90px))`,top:Math.max(96,hoveredDistrict.y-9)}}><b>{hoveredMonthIndex!+1}月</b><span>工作天数：{hoveredMonthDays.length}天</span><span>工作时长：{Number((hoveredMonthDays.reduce((sum,day)=>sum+day.seconds,0)/3600).toFixed(2))}小时</span></div>}
      {hovered?.date && !selected && <div className="work-city-tooltip" role="tooltip" style={{ left: `clamp(100px, ${hovered.x + hovered.w / 2}px, calc(100% - 100px))`, top: Math.min(hoverFrame.height-75,Math.max(12,hovered.y+hovered.h+5)) }}><b>{hovered.date}</b><span>{cityDuration(hovered.seconds)}</span><small>{hovered.floors===undefined?'':hovered.floors?`${hovered.floors}层 · `:'暂无工时 · '}点击查看当天工作记录</small></div>}
      {loading && <div className="work-city-loading" role="status">正在读取真实工时…</div>}
      {!loading && !artReady && <div className="work-city-loading" role={artFailed ? 'alert' : 'status'}>{artFailed ? '海岛建筑素材加载失败，请刷新后重试' : '正在加载海岛建筑…'}</div>}
      <div className="work-city-accessible">{month === null ? Array.from({ length: 12 }, (_, m) => <button key={m} onClick={() => openMonth(m)}>{m + 1}月，查看工时街区</button>) : Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => { const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`; return <button key={date} data-floors={dailyCityFloors(days.find(d=>d.date===date)?.seconds??0)} onClick={() => setSelected(date)}>{date}，{brickDuration(days.find(d => d.date === date)?.seconds ?? 0)}</button> })}</div>
    </div>
    <button className="work-city-name-accessible" onClick={()=>setEditingTownName(true)} aria-label={`编辑碑文：${townName}`}>编辑碑文</button>
    {editingTownName&&<WorkCityTownNameEditor value={townName} onClose={()=>setEditingTownName(false)} onSave={name=>{localStorage.setItem(TOWN_NAME_KEY,name);setTownName(name);setEditingTownName(false)}}/>}
    {selected && <aside className="work-city-detail" aria-label="当天工作记录"><button aria-label="关闭当天记录" onClick={() => setSelected('')}>×</button><h3>{selected} · {cityDuration(chosen?.seconds ?? 0)}</h3><p>{chosen?.summary || '当天暂无已保存的工作记录。'}</p>{chosen?.apps.slice(0, 5).map(([app, seconds]) => <span key={app}>{app} <b>{cityDuration(seconds)}</b></span>)}</aside>}
    <footer className="work-city-footer" data-year="true"><span><i />有工时记录</span><span><i />暂无记录</span>{month !== null && <p>{period} · 点击街区，查看当天工时与工作记录</p>}</footer>
  </section>
}
