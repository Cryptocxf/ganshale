export function cityFloors(seconds: number) {
  return seconds > 0 ? Math.min(5, Math.max(1, Math.round(seconds / 3600))) : 0
}

export function cityBuildingFloors(secondsByDay: readonly number[]) {
  const counts = new Map<number, number>()
  let days = 0
  for (const seconds of secondsByDay) {
    const floor = cityFloors(seconds)
    if (floor === 0) continue
    counts.set(floor, (counts.get(floor) ?? 0) + 1)
    days++
  }
  if (!days) return []
  const slots = Math.min(10, Math.max(1, Math.round(days / 3)))
  const groups = [...counts].sort(([a, n], [b, m]) => m - n || a - b).slice(0, slots)
  const remaining = slots - groups.length
  const shares = groups.map(([floor, count]) => {
    const quota = remaining * count
    return { floor, count, copies: 1 + Math.floor(quota / days), remainder: quota % days }
  }).sort((a, b) => b.remainder - a.remainder || b.count - a.count || a.floor - b.floor)
  const unassigned = slots - shares.reduce((sum, group) => sum + group.copies, 0)
  return shares.flatMap(({ floor, copies }, i) => Array<number>(copies + Number(i < unassigned)).fill(floor)).sort((a, b) => a - b)
}

export function cityDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${Math.floor(minutes / 60)}小时${minutes % 60}分${rest ? `${rest.toLocaleString('zh-CN', { maximumFractionDigits: 3 })}秒` : ''}`
}
