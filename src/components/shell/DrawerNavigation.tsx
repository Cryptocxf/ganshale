import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** One persistent highlight: interrupted CSS transitions continue from their rendered position. */
export function DrawerNavigation({ active, collapsed, children }: { active: string; collapsed: boolean; children: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  const highlight = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const nav = root.current
    const marker = highlight.current
    if (!nav || !marker) return
    const sync = () => {
      const target = nav.querySelector<HTMLElement>('[aria-current="page"]')
      if (!target) { marker.style.opacity = '0'; return }
      const bounds = nav.getBoundingClientRect()
      const rect = target.getBoundingClientRect()
      marker.style.transform = `translate(${rect.left - bounds.left}px, ${rect.top - bounds.top}px)`
      marker.style.width = `${rect.width}px`
      marker.style.height = `${rect.height}px`
      marker.style.opacity = '1'
      // First paint must not fly in from the origin.
      if (!marker.dataset.ready) {
        marker.getBoundingClientRect()
        marker.dataset.ready = 'true'
      }
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(nav)
    nav.querySelectorAll('button').forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [active, collapsed])
  return <nav ref={root} className="gs-moving-navigation" aria-label="主导航">
    <div ref={highlight} className="gs-nav-highlight" aria-hidden="true" />
    {children}
  </nav>
}
