export type KoiFood = { id: number; x: number; y: number; color: string; age: number }
export const KOI_FOOD_FALL_SECONDS = .85
export type KoiState = { x: number; y: number; angle: number; targetX: number; targetY: number; remaining: number; speed: number; turnRate: number; heading: number; cruising: boolean; foodId: number | null }
export const koiLength = (width: number, height: number) => Math.min(86, width * .23, height * .75) * .5
function bounds(width: number, height: number) {
  const length = koiLength(width, height)
  return { x: Math.min(width / 2, length * .73 + 2), y: Math.min(height / 2, length * .73 + 2) }
}
export function createKoi(width: number, height: number): KoiState {
  return { x: width * .5, y: height * .65, angle: -.2, heading: -.2, cruising: true, foodId: null, targetX: width * .7, targetY: height * .6, remaining: 2, speed: 0, turnRate: 0 }
}
const angleDelta = (to: number, from: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
export function advanceKoi(fish: KoiState, width: number, height: number, dt: number, random = Math.random, foods: KoiFood[] = []) {
  const margin = bounds(width, height)
  const clampX = (x: number) => Math.max(margin.x, Math.min(width - margin.x, x))
  const clampY = (y: number) => Math.max(margin.y, Math.min(height - margin.y, y))
  fish.x = clampX(fish.x); fish.y = clampY(fish.y)
  // Measuring a changing water level must not choose a new destination or reset motion.
  if (dt <= 0) return
  for (const food of foods) food.age += dt
  // React as soon as food appears; landing only gates eating, never pursuit.
  const available = foods
  const food = available.find(item => item.id === fish.foodId) ?? available.reduce<KoiFood | undefined>((best, item) =>
    !best || Math.hypot(item.x - fish.x, item.y - fish.y) < Math.hypot(best.x - fish.x, best.y - fish.y) ? item : best, undefined)
  if (food) {
    fish.foodId = food.id
    fish.targetX = clampX(food.x); fish.targetY = clampY(food.y)
    fish.heading = Math.atan2(fish.targetY - fish.y, fish.targetX - fish.x)
  } else {
    if (fish.foodId !== null) {
      fish.foodId = null; fish.heading = fish.angle; fish.cruising = true; fish.remaining = 1 + random() * 2
    }
    if (fish.cruising) {
      fish.remaining -= dt
      if (fish.remaining <= 0) {
        fish.heading = fish.angle + (random() < .5 ? -1 : 1) * (.3 + random() * .65)
        fish.cruising = false
      }
    } else if (Math.abs(angleDelta(fish.heading, fish.angle)) < .045 && Math.abs(fish.turnRate) < .1) {
      fish.cruising = true; fish.remaining = 1 + random() * 2
    }
  }
  const buffer = Math.min(38, width * .12, height * .2)
  const avoid = (near: number, far: number) => buffer > 0 ? Math.max(0, 1 - near / buffer) - Math.max(0, 1 - far / buffer) : 0
  const ax = avoid(fish.x - margin.x, width - margin.x - fish.x)
  const ay = avoid(fish.y - margin.y, height - margin.y - fish.y)
  const desired = food ? fish.heading : Math.atan2(Math.sin(fish.heading) + ay * 2, Math.cos(fish.heading) + ax * 2)
  if (!food && Math.hypot(ax, ay) > .1) { fish.heading = desired; fish.cruising = false }
  const turn = angleDelta(desired, fish.angle)
  const maxTurn = food ? 4.2 : 1.1
  const desiredTurn = Math.max(-maxTurn, Math.min(maxTurn, turn * (food ? 5 : 1.6)))
  fish.turnRate += (desiredTurn - fish.turnRate) * (1 - Math.exp(-dt * (food ? 8 : 4)))
  fish.angle += fish.turnRate * dt
  let speed = food ? Math.min(130, Math.max(70, width * .3)) : Math.min(18, width * .035, height * .12)
  speed *= 1 - Math.min(food ? .55 : .8, Math.abs(turn) / Math.PI)
  if (food) speed = Math.min(speed, Math.max(0, Math.hypot(fish.targetX - fish.x, fish.targetY - fish.y) - 3) * 3.5)
  fish.speed += (speed - fish.speed) * (1 - Math.exp(-dt * (food ? 7 : 2.5)))
  fish.x = clampX(fish.x + Math.cos(fish.angle) * fish.speed * dt)
  fish.y = clampY(fish.y + Math.sin(fish.angle) * fish.speed * dt)
  if (food) {
    const mouth = koiLength(width, height) * .46
    const mouthDistance = Math.hypot(food.x - fish.x - Math.cos(fish.angle) * mouth, food.y - fish.y - Math.sin(fish.angle) * mouth)
    const reachableEdge = Math.hypot(fish.targetX - fish.x, fish.targetY - fish.y) < 5
    if (food.age >= KOI_FOOD_FALL_SECONDS + .15 && (mouthDistance < 6 || reachableEdge)) foods.splice(foods.indexOf(food), 1)
  }
}
