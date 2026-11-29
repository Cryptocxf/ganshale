import { useId } from 'react'

/** A boolean setting presented as two mutually exclusive choices. */
export function EnableOptions({label,enabled,onChange}:{label:string;enabled:boolean;onChange:(enabled:boolean)=>void}) {
  const name=useId()
  return <div className="flex items-center gap-5 text-xs text-ganshale-text" role="group" aria-label={`${label}开关`}>
    {[true,false].map(value=><label key={String(value)} className="flex cursor-pointer items-center gap-2">
      <input type="radio" name={name} checked={enabled===value} onChange={()=>onChange(value)} className="h-3.5 w-3.5 accent-ganshale-accent" />
      {value?'开启':'关闭'}
    </label>)}
  </div>
}
