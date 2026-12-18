import type { AwEvent } from './awTypes'
import { appTotalsForDay } from './aggregations'
import { parseIso } from './timeutil'

/** Clip both ends before aggregating: a long window must not fill the round. */
export function dailyAiUsage(events:AwEvent[],day:Date,startMs:number,endMs:number){
  if(endMs<=startMs)return []
  return appTotalsForDay(day,events.flatMap(event=>{
    const start=Math.max(startMs,parseIso(event.timestamp))
    const end=Math.min(endMs,parseIso(event.timestamp)+Math.max(0,event.duration)*1000)
    return end>start?[{...event,timestamp:new Date(start).toISOString(),duration:(end-start)/1000}]:[]
  }))
}
export function dailyAiLogoSize(seconds:number,maxSeconds:number){return Math.max(30,Math.min(80,80*Math.sqrt(Math.max(0,seconds)/Math.max(1,maxSeconds))))}
