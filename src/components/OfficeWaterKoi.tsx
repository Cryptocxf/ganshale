import { useEffect, useRef } from 'react'
import { advanceKoi, createKoi, koiLength, KOI_FOOD_FALL_SECONDS, type KoiState, type KoiFood } from '../lib/koiMotion'

/** Decorative top-view koi. Its canvas is clipped by the existing water fill. */
export function OfficeWaterKoi() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const foodLayer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0, height = 0, frame = 0, last = 0, elapsed = 0, visible = false
    let fish: KoiState | null = null
    const foods: KoiFood[] = []
    const pellets = new Map<number, HTMLSpanElement>()
    const startY = new Map<number, number>()
    let foodSequence = 0
    const colors = ['#f6b533', '#ed7745', '#e8ce49', '#91bc42', '#dd72a4']
    const paint = (seconds: number) => {
      context.clearRect(0, 0, width, height)
      for (const [id, pellet] of pellets) if (!foods.some(food => food.id === id)) {
        pellet.remove(); pellets.delete(id); startY.delete(id)
      }
      element.dataset.foodCount = String(foods.length)
      if (!fish || height < 20 || width < 50) return
      for (const food of foods) {
        const fall = Math.min(1, food.age / KOI_FOOD_FALL_SECONDS)
        const from = startY.get(food.id) ?? food.y - 50
        const y = reduced.matches ? food.y : from + (food.y - from) * fall * fall
        let pellet = pellets.get(food.id)
        if (!pellet) {
          pellet = document.createElement('span'); pellet.className = 'office-koi-food'
          pellet.style.backgroundColor = food.color
          foodLayer.current?.append(pellet); pellets.set(food.id, pellet)
        }
        pellet.style.transform = `translate(${food.x - 2}px,${y - 2}px)`
      }
      const length = koiLength(width, height)
      const bend = Math.sin(seconds) * .065
      context.save()
      context.translate(fish.x, fish.y)
      context.rotate(fish.angle)
      context.scale(length, length)
      // Thin translucent fins, then an organically curved body and forked tail.
      context.fillStyle = 'rgba(240, 109, 108, .5)'
      context.beginPath()
      context.moveTo(.12, -.07)
      context.quadraticCurveTo(-.06, -.36, -.25, -.23 + bend)
      context.quadraticCurveTo(-.13, -.09, -.08, -.04)
      context.closePath(); context.fill()
      context.beginPath()
      context.moveTo(.12, .07)
      context.quadraticCurveTo(-.06, .34, -.26, .23 + bend)
      context.quadraticCurveTo(-.1, .09, -.08, .04)
      context.closePath(); context.fill()
      const body = context.createLinearGradient(0, -.16, 0, .16)
      body.addColorStop(0, '#fa7770'); body.addColorStop(.4, '#e34643'); body.addColorStop(1, '#b62635')
      context.fillStyle = body
      context.beginPath()
      context.moveTo(.46, 0)
      context.bezierCurveTo(.45, -.16, .04, -.2, -.22, -.09 + bend)
      context.quadraticCurveTo(-.41, bend, -.48, bend * 2)
      context.quadraticCurveTo(-.57, -.06 + bend * 2, -.68, -.19 + bend * 3)
      context.quadraticCurveTo(-.66, .01 + bend * 2, -.58, .05 + bend * 2)
      context.quadraticCurveTo(-.66, .12 + bend * 2, -.68, .22 + bend * 3)
      context.quadraticCurveTo(-.5, .11 + bend * 2, -.46, .055 + bend * 2)
      context.bezierCurveTo(-.27, .02 + bend, -.17, .15, .07, .15)
      context.bezierCurveTo(.3, .15, .45, .1, .46, 0)
      context.closePath(); context.fill()
      context.strokeStyle = 'rgba(255, 217, 194, .46)'; context.lineWidth = .009
      context.beginPath(); context.moveTo(.31, -.045)
      context.quadraticCurveTo(-.05, -.065, -.39, bend); context.stroke()
      context.fillStyle = '#622c31'
      for (const side of [-1, 1]) {
        context.beginPath(); context.ellipse(.32, side * .073, .012, .017, 0, 0, Math.PI * 2); context.fill()
      }
      context.restore()
    }
    const tick = (now: number) => {
      frame = 0
      if (!visible || document.hidden) { last = 0; return }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0
      last = now
      if (fish && (!reduced.matches || foods.length > 0)) { advanceKoi(fish, width, height, dt, Math.random, foods); elapsed += dt * (fish.foodId !== null ? 7 : 3.8) }
      paint(reduced.matches ? 0 : elapsed)
      if (!reduced.matches || foods.length > 0) frame = requestAnimationFrame(tick)
    }
    const restart = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0
      if (visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(() => {
      // Canvas backing size follows layout, never the temporary FLIP/thumbnail scale.
      const bounds = { width: element.clientWidth, height: element.clientHeight }
      if (width > 0 && height > 0) for (const food of foods) {
        food.x *= bounds.width / width; food.y *= bounds.height / height
      }
      width = bounds.width; height = bounds.height
      const ratio = Math.min(devicePixelRatio || 1, 2)
      const pixelWidth = Math.max(1, Math.round(width * ratio))
      const pixelHeight = Math.max(1, Math.round(height * ratio))
      if (element.width !== pixelWidth) element.width = pixelWidth
      if (element.height !== pixelHeight) element.height = pixelHeight
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      fish ??= createKoi(width, height)
      advanceKoi(fish, width, height, 0)
      paint(reduced.matches ? 0 : elapsed)
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    })
    resize.observe(element)
    const intersection = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting
      restart()
    })
    intersection.observe(element)
    const card = element.closest('.office-water-card')
    const feed = (event: Event) => {
      const pointer = event as MouseEvent
      if (pointer.button !== 0 || (event.target as Element)?.closest('button,input,select,a,.gs-section-title')) return
      const bounds = element.getBoundingClientRect()
      const x = (pointer.clientX - bounds.left) * width / bounds.width
      const clickY = (pointer.clientY - bounds.top) * height / bounds.height
      if (width < 50 || height < 20 || x < 0 || x > width || clickY < 0 || clickY > height) return
      const y = Math.max(8, Math.min(height - 8, clickY))
      const id = ++foodSequence
      startY.set(id, Math.min(clickY - 48, y - 48))
      foods.push({ id, x, y, age: 0, color: colors[Math.floor(Math.random() * colors.length)] })
      paint(reduced.matches ? 0 : elapsed)
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    card?.addEventListener('click', feed)
    reduced.addEventListener('change', restart)
    document.addEventListener('visibilitychange', restart)
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); intersection.disconnect()
      card?.removeEventListener('click', feed)
      pellets.forEach(pellet => pellet.remove())
      reduced.removeEventListener('change', restart)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [])
  return <><canvas ref={canvas} className="office-water-koi" aria-hidden="true" /><div ref={foodLayer} className="office-koi-food-layer" aria-hidden="true" /></>
}
