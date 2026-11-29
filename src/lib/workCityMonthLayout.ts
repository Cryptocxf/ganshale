import type { DayBrick } from './brickStats'

export function dailyCityFloors(seconds:number){
  return Number.isFinite(seconds)&&seconds>0?Math.max(1,Math.round(seconds/3600)):0
}
export function monthCityLots(year:number,month:number,days:readonly Pick<DayBrick,'date'|'seconds'>[]){
  const prefix=`${year}-${String(month+1).padStart(2,'0')}-`,totals=new Map<string,number>()
  for(const day of days)if(day.date.startsWith(prefix)&&Number.isFinite(day.seconds)&&day.seconds>0)totals.set(day.date,(totals.get(day.date)??0)+day.seconds)
  const count=new Date(year,month+1,0).getDate()
  return Array.from({length:count},(_,index)=>{
    const row=Math.floor(index/8),column=index%8,columns=Math.min(8,count-row*8),pitch=1136/columns,date=prefix+String(index+1).padStart(2,'0'),seconds=totals.get(date)??0
    return {date,day:index+1,seconds,floors:dailyCityFloors(seconds),row,column,columns,x:300+column*pitch-row*40,y:425+row*105,plotWidth:pitch-14}
  })
}
