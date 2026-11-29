import type { DayBrick } from './brickStats'
import type { CityHit } from './workCityArtwork'
import type { CityPalette } from './workCityPalette'

export function makeDemoDays(year: number): DayBrick[] {
  return [2, 5, 8, 11, 14, 17, 20, 23, 26, 30, 24, 0].flatMap((count, month) => {
    const length = new Date(year, month + 1, 0).getDate()
    return Array.from({ length: count }, (_, i) => ({
      date: `${year}-${String(month + 1).padStart(2, '0')}-${String(1 + Math.floor(i * length / count)).padStart(2, '0')}`,
      seconds: (8 * 60 + [30, -45, 15][(i + month) % 3]) * 60,
      grade: 0, apps: [], summary: '模拟记录，仅用于预览。',
    }))
  })
}

export function drawDemoCity(ctx: CanvasRenderingContext2D, width: number, height: number, days: DayBrick[], images: HTMLImageElement[], p: CityPalette, font: string): CityHit[] {
  ctx.fillStyle = p.top; ctx.fillRect(0, 0, width, height)
  const cols = width < 600 ? 3 : 4, rows = 12 / cols
  const margin = 8
  const skew = Math.min(width * .085, (height - margin * 2) * .19)
  const w = (width - skew - margin * 2) / cols, h = (height - margin * 2) / rows
  const slope = skew / (rows * h)
  const point = (col: number, row: number) => [margin + col * w + skew * (1 - row / rows), margin + row * h] as const
  // Extend the pale paving across each block so the image edges read as part of the map.
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    ctx.beginPath(); ctx.moveTo(...point(col, row)); ctx.lineTo(...point(col + 1, row))
    ctx.lineTo(...point(col + 1, row + 1)); ctx.lineTo(...point(col, row + 1)); ctx.closePath()
    ctx.fillStyle = p.bottom; ctx.fill()
  }
  const streets = () => {
    ctx.beginPath()
    for (let row = 0; row <= rows; row++) { ctx.moveTo(...point(0, row)); ctx.lineTo(...point(cols, row)) }
    for (let col = 0; col <= cols; col++) { ctx.moveTo(...point(col, 0)); ctx.lineTo(...point(col, rows)) }
  }
  ctx.save()
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  streets(); ctx.strokeStyle = p.label; ctx.lineWidth = 15; ctx.stroke()
  ctx.strokeStyle = p.road; ctx.lineWidth = 12; ctx.stroke()
  ctx.strokeStyle = p.label; ctx.lineWidth = 1; ctx.setLineDash([6, 7]); ctx.stroke()
  ctx.setLineDash([])
  for (let row = 1; row < rows; row++) for (let col = 1; col < cols; col++) {
    const [x, y] = point(col, row)
    ctx.fillStyle = p.road; ctx.fillRect(x - 8, y - 8, 16, 16)
    ctx.fillStyle = p.label
    for (let i = -6; i <= 6; i += 3) {
      ctx.fillRect(x - 14, y + i, 5, 1.5); ctx.fillRect(x + 9, y + i, 5, 1.5)
      // Crosswalk stripes run along the approach, including the projected side road.
      for (const dy of [-14, 9]) {
        ctx.save(); ctx.transform(1, 0, -slope, 1, x, y)
        ctx.fillRect(i, dy, 1.5, 5); ctx.restore()
      }
    }
  }
  ctx.restore()
  return Array.from({ length: 12 }, (_, month) => {
    const records = days.filter(day => Number(day.date.slice(5, 7)) === month + 1)
    const seconds = records.reduce((sum, day) => sum + day.seconds, 0)
    const count = Math.min(10, Math.ceil(records.length / 3)), image = images[count]
    const [edge, y] = point(month % cols, Math.floor(month / cols)), x = edge - skew / rows / 2
    if (image) {
      const crop = count === 0 || count === 8 ? 0 : Math.round(image.naturalHeight * .09)
      const sourceH = image.naturalHeight - crop
      const scale = Math.min((w - 8) / image.naturalWidth, (h - 8) / sourceH)
      const iw = image.naturalWidth * scale, ih = sourceH * scale
      const ix = x + (w - iw) / 2, iy = y + 4 + (h - 8 - ih) / 2
      ctx.save(); ctx.beginPath()
      const slant = Math.min(iw * .15, ih * slope)
      ctx.moveTo(ix + slant, iy); ctx.lineTo(ix + iw, iy)
      ctx.lineTo(ix + iw - slant, iy + ih); ctx.lineTo(ix, iy + ih); ctx.closePath(); ctx.clip()
      ctx.drawImage(image, 0, crop, image.naturalWidth, sourceH, ix, iy, iw, ih)
      ctx.restore()
      // Short driveways connect the illustrated block to the shared side streets.
      ctx.strokeStyle = p.road; ctx.lineWidth = 6
      const accessY = iy + ih * .72
      ctx.beginPath(); ctx.moveTo(ix + slant * .28, accessY); ctx.lineTo(edge - (accessY - y) * slope, accessY); ctx.stroke()
    }
    ctx.textAlign = 'center'; ctx.fillStyle = p.ink; ctx.font = `600 13px ${font}`
    const badgeX = edge + 10
    ctx.beginPath(); ctx.roundRect(badgeX, y + 8, 42, 19, 7); ctx.fillStyle = p.label; ctx.fill()
    ctx.fillStyle = p.ink; ctx.fillText(`${month + 1}月`, badgeX + 21, y + 22)
    return { x, y, w, h, month, seconds }
  })
}
