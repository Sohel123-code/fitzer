// Store calendar dates in the athlete's local time, independent of UTC offsets.
export function localDay(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const activityKey = (userId) => `fitzer.workoutDays.${userId}`

export function readWorkoutDays(userId) {
  if (!userId) return new Set()
  try {
    const days = JSON.parse(localStorage.getItem(activityKey(userId)) || '[]')
    return new Set(Array.isArray(days) ? days.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)) : [])
  } catch {
    return new Set()
  }
}

export function recordWorkoutDay(userId) {
  if (!userId) return
  const today = localDay()
  const days = readWorkoutDays(userId)
  if (days.has(today)) return
  try {
    localStorage.setItem(activityKey(userId), JSON.stringify([...days, today]))
    window.dispatchEvent(new CustomEvent('fitzer:training', { detail: userId }))
  } catch {
    // A blocked or full browser store must never interrupt live coaching.
  }
}

export function currentStreak(days, now = new Date()) {
  const cursor = new Date(now)
  const previousDay = () => cursor.setDate(cursor.getDate() - 1)
  // Yesterday's streak remains active until the end of today.
  if (!days.has(localDay(cursor))) previousDay()
  let length = 0
  while (days.has(localDay(cursor))) {
    length++
    previousDay()
  }
  return length
}
