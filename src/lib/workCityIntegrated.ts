import type { CityOptions, CityHit } from './workCityArtwork'
import { cityPanoramaCrop } from './workCityPanorama'
import { cityIslandLayer } from './workCityBackground'
import { drawTownInscription } from './workCityTownName'
import { cityTimeState, paintCityTime } from './workCityTemporal'
import { cityPalette } from './workCityPalette'
import { paintCityWindowLight } from './workCityWindowLight'

export const integratedSize={width:1586,height:992}
const hoverSnapshots=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>()
// Front facades in the parallel-avenue illustration: x, y, width,
// vertical height and the rise from the left edge to the right edge.
const fronts=[
  [349,466,135,63,0],[637,453,133,78,0],[916,466,136,63,0],[1210,466,135,63,0],
  [266,617,134,65,0],[560,617,135,65,0],[851,617,134,65,0],[1131,617,132,65,0],
  [210,774,135,65,0],[502,774,134,65,0],[788,775,134,65,0],[1076,775,135,65,0],
]
type Point=[number,number]
export function yearCityDistrict(month:number):Point[]{
  const row=Math.floor(month/4),column=month%4
  const [startX,y,height,slant]=[[327,410,145,68],[244,566,143,62],[177,720,144,65]][row]
  // Include the courtyard greenery on the right without moving the artwork.
  // Hover, temporal tint and pointer hit testing all share this same boundary.
  const x=startX+column*286+24,width=260
  return [[x,y],[x+width,y],[x+width-slant,y+height],[x-slant,y+height]]
}
function outline(ctx:CanvasRenderingContext2D,points:Point[],lift=0){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y-lift):ctx.moveTo(x,y-lift));ctx.closePath()
}
export function drawIntegratedCity(ctx:CanvasRenderingContext2D,o:CityOptions):CityHit[]{
  if(!o.integratedCity)return []
  const {width,height,year,days}=o
  // Enlarge the connected city without separating houses from roads or shoreline.
  // Bottom anchoring also raises the buildings, leaving the statistics band clear.
  const zoom=1.08
  const px=width/1586*zoom,py=height/992*zoom
  const offsetX=width*(1-zoom)/2,offsetY=height*(1-zoom)
  const totals=new Map<string,number>()
  for(const day of days)totals.set(day.date,(totals.get(day.date)??0)+day.seconds)
  ctx.save()
  if(!o.baseAlreadyDrawn){
    const crop=cityPanoramaCrop(o.integratedCity)
    ctx.drawImage(cityIslandLayer(o.integratedCity),crop.x,0,crop.width,crop.height,offsetX,offsetY,width*zoom,height*zoom);ctx.filter='none'
  }
  ctx.translate(offsetX,offsetY);ctx.scale(px,py)
  const panes:CityHit[]=[],months:CityHit[]=[]
  const hit=(points:Point[],detail:{date?:string;month?:number;kind?:'town-name';seconds:number}):CityHit=>{
    const polygon=points.map(([x,y]):Point=>[offsetX+x*px,offsetY+y*py])
    const x=Math.min(...polygon.map(p=>p[0])),y=Math.min(...polygon.map(p=>p[1]))
    return {x,y,w:Math.max(...polygon.map(p=>p[0]))-x,h:Math.max(...polygon.map(p=>p[1]))-y,polygon,...detail}
  }
  fronts.forEach(([left,top,w,h,rise],m)=>{
    const count=new Date(year,m+1,0).getDate(),prefix=year+'-'+String(m+1).padStart(2,'0')+'-'
    let n=1,total=0
    const pane=(x:number,y:number,pw:number,ph:number)=>{
      const date=prefix+String(n++).padStart(2,'0'),seconds=totals.get(date)??0
      total+=seconds
      const slope=rise*pw/w
      const points:Point[]=[[x,y],[x+pw,y+slope],[x+pw,y+ph+slope],[x,y+ph]]
      ctx.save();outline(ctx,points)
      paintCityWindowLight(ctx,o.integratedCity!,x,y,pw,ph,seconds>0)
      if(o.selected===date||o.hoveredDate===date){ctx.lineWidth=1.2;ctx.strokeStyle='#ffedb5';ctx.stroke()}
      ctx.restore()
      panes.push(hit(points,{date,seconds}))
    }
    for(let r=0;r<5;r++){
      const k=r===0?Math.min(6,count-24):6
      for(let c=0;c<k;c++){
        const u=k===6?[0,.14,.28,.60,.74,.88][c]:k===4?[.14,.28,.74,.88][c]:c*.88/(k-1)
        // The original mask started on the left masonry. Register each bank to
        // the actual glass and keep a small inset around the existing frame.
        pane(left+18+u*(w-4),top+r*h/5+u*rise,(w-4)*.105,h*.13)
      }
    }
    if(count===31)pane(left+18,top-17,w-4,12)
    // Render accurate month labels on the roof, not baked into the courtyard art.
    ctx.save()
    const labelX=left+w/2+4,labelY=[432,588,744][Math.floor(m/4)]
    ctx.shadowColor='#102b3866';ctx.shadowBlur=3;ctx.shadowOffsetY=1
    const timeState=cityTimeState(year,m),palette=o.palette??cityPalette()
    ctx.fillStyle=timeState==='current'?palette.accent:timeState==='future'?'#9aa1a6':o.dark?'#24383fee':'#fff8e9f2'
    ctx.beginPath();ctx.roundRect(labelX-29,labelY-13,58,26,6);ctx.fill()
    ctx.shadowColor='transparent';ctx.strokeStyle=o.dark?'#d5c5a466':'#b7a07d99';ctx.lineWidth=.7;ctx.stroke()
    ctx.fillStyle=timeState==='current'?'#ffffff':o.dark?'#fff1d4':'#263b3f';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(String(m+1).padStart(2,'0')+'月',labelX,labelY)
    ctx.restore()
    months.push(hit(yearCityDistrict(m),{month:m,seconds:total}))
  })
  for(let m=0;m<12;m++){
    const points=yearCityDistrict(m)
    paintCityTime(ctx,points,cityTimeState(year,m),o.palette??cityPalette())
  }
  drawTownInscription(ctx,o.townName)
  const monument=hit([[730,875],[875,875],[875,925],[730,925]],{kind:'town-name',seconds:0})
  // Lift a snapshot of the complete live district, including its lit windows and
  // roof label. Stable hit bounds avoid flicker while the pointer rests on an edge.
  if(o.hoverAmounts?.some(value=>value>.001)){
    let snapshot=hoverSnapshots.get(ctx.canvas)
    if(!snapshot){snapshot=document.createElement('canvas');hoverSnapshots.set(ctx.canvas,snapshot)}
    snapshot.width=ctx.canvas.width;snapshot.height=ctx.canvas.height
    snapshot.getContext('2d')!.drawImage(ctx.canvas,0,0)
    const matrix=ctx.getTransform()
    fronts.forEach((_,m)=>{
      const amount=o.hoverAmounts?.[m]??0
      if(amount<.001)return
      const points=yearCityDistrict(m)
      const x=Math.min(...points.map(p=>p[0])),y=Math.min(...points.map(p=>p[1]))
      const bw=Math.max(...points.map(p=>p[0]))-x,bh=Math.max(...points.map(p=>p[1]))-y,lift=4*amount
      ctx.save();outline(ctx,points,lift)
      ctx.shadowColor=`rgba(14,88,81,${.28*amount})`;ctx.shadowBlur=12*amount;ctx.shadowOffsetY=5*amount
      ctx.fillStyle='#a3e3d5';ctx.fill();ctx.shadowColor='transparent';ctx.clip()
      ctx.drawImage(snapshot!,matrix.a*x+matrix.e,matrix.d*y+matrix.f,bw*matrix.a,bh*matrix.d,x,y-lift,bw,bh)
      ctx.fillStyle=`rgba(68,205,182,${.14*amount})`;ctx.fillRect(x,y-lift,bw,bh)
      ctx.restore()
      ctx.save();outline(ctx,points,lift)
      ctx.strokeStyle=`rgba(21,164,147,${.85*amount})`;ctx.lineWidth=1.6;ctx.stroke();ctx.restore()
    })
  }
  ctx.restore();return [monument,...panes,...months]
}
