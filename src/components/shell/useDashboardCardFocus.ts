import { useLayoutEffect, type RefObject } from 'react'
import { isOfficeWaterPoint } from '../../lib/officeWaterHit'
import './dashboardCardFocus.css'

const controls = 'button,a,input,select,textarea,label,table,svg,canvas,[role="button"],[role="slider"],[role="listbox"],[contenteditable="true"],[data-timeline-interactive]'
const text = 'p,h1,h2,h3,h4,span,small,strong,li,dt,dd'

export function useDashboardCardFocus(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean, page: string) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return
    let cards: HTMLElement[] = [], flattened: HTMLElement[] = [], ignored: HTMLElement[] = []
    let focused: HTMLElement | null = null
    let pointer: { x: number; y: number } | null = null
    let animations: Animation[] = []
    const scrolls = new Map<HTMLElement, { top: number; left: number }>()
    const attributes = new Map<HTMLElement, { title: string | null; tab: string | null; role: string | null; label: string | null }>()
    const inert = new Map<HTMLElement, boolean>()
    const titleOf = (card: HTMLElement) => card.querySelector('.gs-section-title,h2,h3')?.textContent?.trim() || '卡片'
    const measure = () => {
      if (!focused) return
      const bounds = root.getBoundingClientRect()
      root.style.setProperty('--card-focus-width', `${root.parentElement!.clientWidth - parseFloat(getComputedStyle(root.parentElement!).paddingLeft) - parseFloat(getComputedStyle(root.parentElement!).paddingRight)}px`)
      root.style.setProperty('--card-focus-height', `${Math.max(220, innerHeight - bounds.top - 14)}px`)
    }
    const restoreAttributes = (card: HTMLElement) => {
      const previous = attributes.get(card)
      if (!previous) return
      for (const [name, value] of [['title',previous.title],['tabindex',previous.tab],['role',previous.role],['aria-label',previous.label]] as const) {
        if (value === null) card.removeAttribute(name); else card.setAttribute(name,value)
      }
      for (const child of card.children) if (child instanceof HTMLElement && inert.has(child)) child.inert = inert.get(child)!
    }
    const restore = (animate = true) => {
      const before = new Map(cards.map(card => [card,card.getBoundingClientRect()]))
      animations.forEach(animation => animation.cancel()); animations = []
      root.classList.remove('gs-card-focus-layout')
      root.classList.remove('gs-timeline-expanded')
      root.querySelector('.gs-timeline-main')?.classList.remove('gs-timeline-main')
      root.style.removeProperty('--card-focus-width'); root.style.removeProperty('--card-focus-height'); root.style.removeProperty('--card-focus-count')
      cards.forEach(card => {
        card.classList.remove('gs-focus-main','gs-focus-thumbnail')
        card.style.removeProperty('--card-focus-column'); restoreAttributes(card)
      })
      flattened.forEach(node => node.classList.remove('gs-focus-flatten'))
      ignored.forEach(node => node.classList.remove('gs-focus-ignore'))
      scrolls.forEach((value,node) => {node.scrollTop=value.top; node.scrollLeft=value.left})
      root.scrollLeft=0
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) cards.forEach(card => {
        const previous=before.get(card)!, after=card.getBoundingClientRect()
        if (!after.width || !after.height) return
        animations.push(card.animate([{translate:`${previous.left-after.left}px ${previous.top-after.top}px`,scale:`${previous.width/after.width} ${previous.height/after.height}`},{translate:'0 0',scale:'1 1'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'}))
      })
      focused = null; cards=[]; flattened=[]; ignored=[]; scrolls.clear(); attributes.clear(); inert.clear()
    }
    const focus = (selected: HTMLElement) => {
      if (selected.classList.contains('time-train-section')) {
        restore(false)
        focused=selected
        root.classList.add('gs-timeline-expanded'); selected.classList.add('gs-timeline-main')
        return
      }
      if (root.classList.contains('gs-timeline-expanded')) restore(false)
      const previousRects = new Map<HTMLElement, DOMRect>()
      if (!focused) {
        cards = [...root.querySelectorAll<HTMLElement>('.gs-card')].filter(card => card.getBoundingClientRect().width > 0 && !card.parentElement?.closest('.gs-card'))
        if (cards.length < 2) return
        root.querySelectorAll<HTMLElement>('*').forEach(node => {if (node.scrollTop || node.scrollLeft) scrolls.set(node,{top:node.scrollTop,left:node.scrollLeft})})
        cards.forEach(card => {
          attributes.set(card,{title:card.getAttribute('title'),tab:card.getAttribute('tabindex'),role:card.getAttribute('role'),label:card.getAttribute('aria-label')})
          for (const child of card.children) if (child instanceof HTMLElement) inert.set(child,child.inert)
          let parent = card.parentElement
          while (parent && parent !== root) {
            if (!flattened.includes(parent)) flattened.push(parent)
            parent = parent.parentElement
          }
        })
      }
      animations.forEach(animation => animation.cancel()); animations=[]
      cards.forEach(card => {previousRects.set(card,card.getBoundingClientRect());card.getAnimations().forEach(animation=>animation.cancel())})
      focused=selected
      flattened.forEach(parent => {
        parent.classList.add('gs-focus-flatten')
        for (const child of parent.children) if (child instanceof HTMLElement && !cards.includes(child) && !flattened.includes(child) && !ignored.includes(child)) {ignored.push(child);child.classList.add('gs-focus-ignore')}
      })
      root.classList.add('gs-card-focus-layout')
      root.style.setProperty('--card-focus-count',String(cards.length-1)); measure()
      let column=1
      cards.forEach(card => {
        const main=card===selected
        card.classList.toggle('gs-focus-main',main); card.classList.toggle('gs-focus-thumbnail',!main)
        restoreAttributes(card)
        if (!main) {
          card.style.setProperty('--card-focus-column',String(column++))
          card.title=`聚焦：${titleOf(card)}`;card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',card.title)
          for (const child of card.children) if (child instanceof HTMLElement) child.inert=true
        }
      })
      root.scrollLeft=0
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cards.forEach(card => {
        const before=previousRects.get(card)!, after=card.getBoundingClientRect()
        if (!after.width || !after.height) return
        animations.push(card.animate([{translate:`${before.left-after.left}px ${before.top-after.top}px`,scale:`${before.width/after.width} ${before.height/after.height}`},{translate:'0 0',scale:'1 1'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'}))
      })
    }
    const down = (event: PointerEvent) => {pointer={x:event.clientX,y:event.clientY}}
    const click = (event: MouseEvent) => {
      const target=event.target
      if (!(target instanceof Element) || event.button!==0) return
      if (pointer && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>6) return
      if (getSelection()?.toString()) return
      const card=target.closest<HTMLElement>('.gs-card')
      if (!card || !root.contains(card)) return
      if (card.classList.contains('gs-focus-thumbnail')) {
        event.preventDefault();event.stopImmediatePropagation();focus(card);return
      }
      if (card.classList.contains('office-water-card') && isOfficeWaterPoint(card,event.clientX,event.clientY)) return
      if (target.closest(controls) || target.closest(text)) return
      event.preventDefault();event.stopImmediatePropagation()
      if (focused===card) restore(); else focus(card)
    }
    const key = (event: KeyboardEvent) => {
      const modalOpen=[...document.querySelectorAll<HTMLElement>('[role="dialog"],dialog[open]')].some(dialog=>dialog.getBoundingClientRect().width>0&&!dialog.closest('[inert]')&&getComputedStyle(dialog).visibility!=='hidden')
      if (event.key==='Escape' && focused && !modalOpen) {event.preventDefault();restore()}
      const target=event.target
      if ((event.key==='Enter'||event.key===' ') && target instanceof HTMLElement && target.classList.contains('gs-focus-thumbnail')) {event.preventDefault();focus(target)}
    }
    root.addEventListener('pointerdown',down,true);root.addEventListener('click',click,true)
    document.addEventListener('keydown',key);window.addEventListener('resize',measure)
    const observer=new ResizeObserver(measure);observer.observe(root.parentElement!)
    return () => {restore(false);observer.disconnect();root.removeEventListener('pointerdown',down,true);root.removeEventListener('click',click,true);document.removeEventListener('keydown',key);window.removeEventListener('resize',measure)}
  },[rootRef,enabled,page])
}
