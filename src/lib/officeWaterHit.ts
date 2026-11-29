/** The visible water, not the full clock overlay, owns feeding and ripples. */
export function isOfficeWaterPoint(card: Element, x: number, y: number): boolean {
  const water = card.querySelector('.office-water-fill')?.getBoundingClientRect()
  return !!water && water.height > 1 && x >= water.left && x <= water.right && y >= water.top && y <= water.bottom
}
