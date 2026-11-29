/** Exclusive hour boundary, using the selected local day and current local minute. */
export function trainWheelCutoff(day: Date, now: Date): number {
  const selected = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  if (selected < today) return 24
  if (selected > today) return 0
  return Math.ceil((now.getHours() * 60 + now.getMinutes()) / 60)
}
