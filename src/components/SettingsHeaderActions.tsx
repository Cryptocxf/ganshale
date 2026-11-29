import { useLayoutEffect, useState, Children, isValidElement, cloneElement, type ReactNode, type ReactElement } from 'react'
import { createPortal } from 'react-dom'

/** Keep handlers in their owning form while rendering actions in the page header. */
export function SettingsHeaderActions({children}:{children:ReactNode}) {
  const [target,setTarget]=useState<HTMLElement|null>(null)
  useLayoutEffect(()=>{const frame=requestAnimationFrame(()=>setTarget(document.getElementById('settings-header-actions')));return()=>cancelAnimationFrame(frame)},[])
  const content=<div className="flex items-center gap-2">{Children.map(children,child=>{
    if(!isValidElement(child)||child.type!=='button')return child
    return cloneElement(child as ReactElement<{className:string}>,{className:'gs-toolbar-btn gs-toolbar-btn--accent h-11 min-h-11 px-4 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed'})
  })}</div>
  return target?createPortal(content,target):null
}
