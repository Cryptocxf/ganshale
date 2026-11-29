import type { DayBrick } from './brickStats'
import { cityPalette, type CityPalette } from './workCityPalette'
export type CityHit = { x: number; y: number; w: number; h: number; skew?: number; polygon?: [number,number][]; month?: number; date?: string; kind?:'town-name'; seconds: number;floors?:number }
export type CityOptions = { width: number; height: number; year: number; month: number | null; days: DayBrick[]; selected: string; font: string; dark: boolean; garden?: HTMLImageElement; offices?: HTMLImageElement; tower?: HTMLImageElement; palette?: CityPalette; integratedCity?:HTMLImageElement;monthOffice?:HTMLImageElement;islandLandscape?:HTMLImageElement;yearCourtyards?:HTMLImageElement;hoveredDate?:string;hoveredMonth?:number;hoverAmounts?:readonly number[];baseAlreadyDrawn?:boolean;townName?:string }
export { drawIsometricWorkCity as drawWorkCity } from './workCityIsometric'
const tintedSprites = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>()
function tintSprite(image: HTMLImageElement, filter: string) {
  let variants = tintedSprites.get(image)
  if (!variants) { variants = new Map(); tintedSprites.set(image, variants) }
  const cached = variants.get(filter)
  if (cached) return cached
  const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d')!; ctx.filter = filter; ctx.drawImage(image, 0, 0)
  variants.set(filter, canvas); return canvas
}

/** The same native scene is drawn for the screen and PNG export; no sample data is baked into artwork. */
export function drawLegacyWorkCity(ctx: CanvasRenderingContext2D, o: CityOptions): CityHit[] {
  const { width: w, height: fullHeight, days, month, year, dark, font } = o
  const reserve = Math.min(88, Math.max(48, fullHeight * .15)), h = fullHeight - reserve
  const palette = o.palette || cityPalette(dark ? 'dark' : 'default')
  const towerSprite = o.tower ? tintSprite(o.tower, palette.filter) : undefined
  const tallestFloors = Math.max(10, ...days.filter(day => month === null || Number(day.date.slice(5, 7)) === month + 1).map(day => Math.ceil(day.seconds / 3600)))
  const hits: CityHit[] = [], ink = palette.ink, muted = palette.muted
  const path = (points: number[][], fill: string, stroke?: string) => { ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = .7; ctx.stroke() } }
  const rect = (x: number, y: number, width: number, height: number, radius: number, fill: string | CanvasGradient, stroke?: string) => { ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke() } }
  const text = (label: string, x: number, y: number, size: number, color = ink, bold = false) => { ctx.font = `${bold ? 700 : 400} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(label, x, y) }
  function tree(x: number, y: number, scale: number) {
    ctx.fillStyle = '#8a8068'; ctx.fillRect(x - scale, y - 9 * scale, scale * 2, 12 * scale)
    for (const [dx, dy, r, alpha] of [[0, -13, 7, 1], [-4, -10, 5, .8], [4, -15, 5, .6]]) { ctx.beginPath(); ctx.ellipse(x + dx * scale, y + dy * scale, r * scale, r * scale * .85, 0, 0, 7); ctx.fillStyle = palette.leaf; ctx.globalAlpha = alpha; ctx.fill(); ctx.globalAlpha = 1 }
  }
  function person(x: number, y: number, scale: number, pose: number) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.strokeStyle = '#354e54'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.arc(0, -5, 1.8, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(-1, 2); ctx.lineTo(3, 2); ctx.lineTo(4, 5); ctx.moveTo(0, -1); ctx.lineTo(4, pose % 2 ? -4 : 0); ctx.stroke()
    if (!(pose % 2)) { ctx.strokeRect(3, -2, 4, 3); ctx.beginPath(); ctx.moveTo(1, 2); ctx.lineTo(8, 2); ctx.moveTo(7, 2); ctx.lineTo(7, 5); ctx.stroke() }
    ctx.restore()
  }
  function building(x: number, bottom: number, bw: number, maxH: number, seconds: number, seed: number) {
    if (seconds <= 0) { rect(x - bw / 2, bottom - 5, bw, 7, 2, palette.line); tree(x + bw * .35, bottom - 4, .45); return }
    const floors = Math.max(1, Math.ceil(seconds / 3600)), floorH = Math.min(10, (maxH - 3) / tallestFloors), bh = floors * floorH + 3, depth = bw * .22
    ctx.save(); ctx.shadowColor = '#193b4530'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4
    path([[x - bw / 2, bottom], [x + bw / 2, bottom], [x + bw / 2 + depth + 10, bottom - 5], [x - bw / 2 + 5, bottom - 6]], dark ? '#0a121a' : '#a0aaa44a'); ctx.restore()
    if (towerSprite) {
      const sprite = towerSprite, left = x - bw / 2, width = bw + depth, roofHeight = Math.max(3, width * .21)
      ctx.save(); if (dark) ctx.globalAlpha = .85
      // Reassemble roof + actual number of floor bands, rather than scaling a fixed-height tower.
      ctx.drawImage(sprite, 180, 15, 665, 140, left, bottom - floors * floorH - roofHeight, width, roofHeight)
      for (let f = 0; f < floors; f++) ctx.drawImage(sprite, 180, f === 0 ? 1337 : (seed + f) % 2 ? 337 : 517, 665, f === 0 ? 176 : 180, left, bottom - (f + 1) * floorH, width, floorH)
      ctx.restore(); return
    }
    const gradient = ctx.createLinearGradient(x, bottom - bh, x, bottom); gradient.addColorStop(0, dark ? '#344a5c' : '#b6c8d0'); gradient.addColorStop(1, dark ? '#243c50' : '#7e9ba8')
    rect(x - bw / 2, bottom - bh, bw, bh, 1, gradient, '#718997')
    path([[x + bw / 2, bottom - bh], [x + bw / 2 + depth, bottom - bh - depth * .65], [x + bw / 2 + depth, bottom - depth * .65], [x + bw / 2, bottom]], dark ? '#1c3042' : '#688492')
    path([[x - bw / 2, bottom - bh], [x - bw / 2 + depth, bottom - bh - depth * .65], [x + bw / 2 + depth, bottom - bh - depth * .65], [x + bw / 2, bottom - bh]], dark ? '#70828b' : '#dfe4df', '#899ba3')
    rect(x - bw * .17, bottom - bh - depth * .6 - 3, bw * .32, 4, 1, dark ? '#65757e' : '#b5c0c0')
    const visible = Math.min(floors, Math.floor((bh - 5) / floorH))
    for (let f = 0; f < visible; f++) {
      const yy = bottom - (f + 1) * floorH + 1, lit = (seed + f) % 5 !== 0
      rect(x - bw / 2 + 2, yy, bw - 4, Math.max(.7, floorH - 1), .3, lit ? (dark ? '#d8b97f' : '#ffe5a3') : (dark ? '#55717f' : '#c9e1df'))
      ctx.fillStyle = '#7e9398'; ctx.fillRect(x - 1, yy, .8, Math.max(.7, floorH - 1))
      if (bw > 21 && lit && f % 2 === seed % 2) person(x - bw * .23, yy + floorH - 3, Math.min(.65, floorH / 13), seed + f)
      ctx.fillStyle = '#d0d9d4'; ctx.fillRect(x - bw / 2, yy + floorH - .6, bw, .6)
    }
    rect(x - 3, bottom - 7, 6, 7, 0, '#426471')
  }
  const background = ctx.createLinearGradient(0, 0, 0, fullHeight); background.addColorStop(0, palette.top); background.addColorStop(1, palette.bottom); ctx.fillStyle = background; ctx.fillRect(0, 0, w, fullHeight)
  function lot(x: number, y: number, lw: number, lh: number, active: boolean) {
    ctx.save(); ctx.shadowColor = dark ? '#0004' : '#60787918'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3
    rect(x + 3, y + 5, lw - 6, lh - 10, 9, active ? palette.active : palette.lot, active ? palette.accent : palette.label); ctx.restore()
    ctx.strokeStyle = palette.line; ctx.lineWidth = .4
    for (let i = 12; i < lw - 10; i += 13) { ctx.beginPath(); ctx.moveTo(x + i, y + lh - 21); ctx.lineTo(x + i - 4, y + lh - 11); ctx.stroke() }
  }
  if (month === null) {
    const cols = w < 700 ? 3 : 4, rows = Math.ceil(12 / cols), cw = (w - 28) / cols, ch = (h - 46) / rows
    for (let m = 0; m < 12; m++) {
      const x = 14 + m % cols * cw, y = 8 + Math.floor(m / cols) * ch
      const records = days.filter(day => Number(day.date.slice(5, 7)) === m + 1).sort((a, b) => a.date.localeCompare(b.date))
      lot(x, y + 19, cw - 5, ch - 17, false)
      const grid = 7, cell = (cw - 31) / grid, rowH = Math.max(4, (ch - 53) / 5), buildingHeight = Math.max(6, rowH * 1.3)
      for (let i = 0; i < 31; i++) {
        if (i >= new Date(year, m + 1, 0).getDate()) break
        const date = `${year}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`, day = records.find(d => d.date === date)
        const bx = x + 16 + i % grid * cell, by = y + 38 + buildingHeight + Math.floor(i / grid) * rowH
        building(bx, by, Math.min(22, cell * .67), buildingHeight, day?.seconds ?? 0, i)
      }
      tree(x + cw - 19, y + ch - 20, .65); tree(x + 10, y + ch - 20, .6)
      rect(x + 12, y + 5, 52, 22, 8, palette.label, palette.line); text(`${m + 1}月`, x + 38, y + 21, 13, ink, true)
      const seconds = records.reduce((sum, day) => sum + day.seconds, 0)
      text(`${Math.floor(seconds / 3600)}小时 · ${records.length}天`, x + cw - 65, y + 21, 10, muted)
      hits.push({ x, y, w: cw - 5, h: ch, month: m, seconds })
    }
  } else {
    const first = (new Date(year, month, 1).getDay() + 6) % 7, count = new Date(year, month + 1, 0).getDate(), rows = Math.ceil((first + count) / 7), cw = (w - 24) / 7, ch = (h - 58) / rows
    ;['周一', '周二', '周三', '周四', '周五', '周六', '周日'].forEach((name, i) => { rect(15 + i * cw, 7, cw - 9, 24, 7, palette.lot); text(name, 10 + (i + .5) * cw, 24, 13, ink, true) })
    for (let d = 1; d <= count; d++) {
      const index = first + d - 1, x = 12 + index % 7 * cw, y = 42 + Math.floor(index / 7) * ch
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, day = days.find(item => item.date === date)
      lot(x, y, cw - 4, ch - 3, date === o.selected)
      building(x + cw * .43, y + ch - 26, Math.min(70, cw * .52), Math.max(14, ch - 42), day?.seconds ?? 0, d)
      if (cw > 85) tree(x + cw - 23, y + ch - 28, .7)
      rect(x + cw / 2 - 17, y + ch - 24, 34, 19, 4, date === o.selected ? palette.accent : palette.label)
      text(String(d), x + cw / 2, y + ch - 10, 12, date === o.selected ? '#fff' : ink, true)
      hits.push({ x, y, w: cw - 4, h: ch - 3, date, seconds: day?.seconds ?? 0 })
    }
  }
  ctx.strokeStyle = palette.road; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, h + reserve * .5); ctx.lineTo(w, h + reserve * .5); ctx.stroke()
  ctx.strokeStyle = palette.label; ctx.lineWidth = 1; ctx.setLineDash([9, 9]); ctx.stroke(); ctx.setLineDash([])
  if (o.offices) {
    const image = o.offices, sw = image.naturalWidth, sh = image.naturalHeight
    const size = Math.min(90, w * .18, reserve * .7), aspect = sh / (sw * .24)
    ctx.save()
    const tinted = tintSprite(image, palette.filter)
    ctx.drawImage(tinted, 0, 0, sw * .24, sh, 0, fullHeight - size * aspect, size, size * aspect)
    ctx.drawImage(tinted, sw * .76, 0, sw * .24, sh, w - size, fullHeight - size * aspect, size, size * aspect)
    ctx.restore()
  }
  text('每一天的投入，都在这里留下形状。', w / 2, fullHeight - 26, 11, muted)
  return hits
}
