import type { CityPalette } from './workCityPalette'
export type CityTimeState='past'|'current'|'future'
export function cityTimeState(year:number,month:number,day?:number,now=new Date()):CityTimeState{
  const period=year*12+month,today=now.getFullYear()*12+now.getMonth()
  if(period!==today)return period<today?'past':'future'
  if(day===undefined||day===now.getDate())return 'current'
  return day<now.getDate()?'past':'future'
}
const snapshots=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>()
export function paintCityTime(ctx:CanvasRenderingContext2D,points:readonly [number,number][],state:CityTimeState,palette:CityPalette){
  if(state==='past')return
  ctx.save();ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
  if(state==='future'){
    let snapshot=snapshots.get(ctx.canvas)
    if(!snapshot){snapshot=document.createElement('canvas');snapshots.set(ctx.canvas,snapshot)}
    snapshot.width=ctx.canvas.width;snapshot.height=ctx.canvas.height
    snapshot.getContext('2d')!.drawImage(ctx.canvas,0,0)
    ctx.save();ctx.clip();ctx.setTransform(1,0,0,1,0,0);ctx.filter='grayscale(1)';ctx.drawImage(snapshot,0,0);ctx.restore()
    ctx.fillStyle='#89929c30';ctx.fill();ctx.strokeStyle='#8d969c';ctx.lineWidth=.8;ctx.stroke()
  }else{
    ctx.fillStyle=palette.accent+'22';ctx.fill();ctx.strokeStyle=palette.accent;ctx.lineWidth=2.2
    ctx.shadowColor=palette.accent;ctx.shadowBlur=7;ctx.stroke()
  }
  ctx.restore()
}
