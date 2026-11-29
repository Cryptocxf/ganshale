import type { DayBrick } from './brickStats'
import { brickDuration } from './brickStats'
import type { CityHit } from './workCityArtwork'
import type { CityPalette } from './workCityPalette'

export function drawReferenceCity(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number, days: DayBrick[], palette: CityPalette, font: string): CityHit[] {
  const scale = Math.min(width / 1586, height / 636)
  const left = (width - 1586 * scale) / 2, top = (height - 636 * scale) / 2
  const totals = Array.from({ length: 12 }, (_, m) => days.reduce((sum, day) => sum + (Number(day.date.slice(5, 7)) === m + 1 ? day.seconds : 0), 0))
  ctx.fillStyle = palette.top
  ctx.fillRect(0, 0, width, height)
  ctx.save()
  ctx.translate(left, top - 356 * scale)
  ctx.scale(scale, scale)
  ctx.drawImage(image, 0, 356, 1586, 636, 0, 356, 1586, 636)
  // Replace the concept's sample tooltip and footer without redrawing the architecture.
  ctx.fillStyle = palette.label
  ctx.beginPath(); ctx.roundRect(1008, 631, 145, 69, 10); ctx.fill()
  ctx.fillStyle = palette.ink; ctx.font = `600 17px ${font}`
  ctx.fillText('11月累计工时', 1020, 654)
  ctx.font = `15px ${font}`; ctx.fillText(brickDuration(totals[10]), 1020, 678)
  ctx.fillStyle = palette.label; ctx.fillRect(1364, 951, 222, 41)
  ctx.restore()
  const rows = [{ y: 356, bottom: 499, edges: [45, 437, 810, 1181, 1555] }, { y: 499, bottom: 634, edges: [24, 412, 796, 1182, 1566] }, { y: 634, bottom: 832, edges: [15, 392, 760, 1183, 1579] }]
  return rows.flatMap(({ y, bottom, edges }, row) => edges.slice(0, 4).map((x, col) => {
    const month = row * 4 + col
    return { x: left + x * scale, y: top + (y - 356) * scale, w: (edges[col + 1] - x) * scale, h: (bottom - y) * scale, month, seconds: totals[month] }
  }))
}
