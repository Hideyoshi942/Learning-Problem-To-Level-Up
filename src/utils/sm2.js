const DAY_MS = 24 * 60 * 60 * 1000

export function createCardState(now = Date.now()) {
  return {
    reps: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    lapses: 0,
    dueAt: now,
    lastReviewedAt: null,
  }
}

/**
 * SM-2 Spaced Repetition update.
 * rating: 1 = Quên (Again), 2 = Khó (Hard), 3 = Tốt (Good), 4 = Dễ (Easy)
 */
export function reviewCard(prevState, rating, now = Date.now()) {
  const s = prevState ? { ...prevState } : createCardState(now)
  const r = Math.min(4, Math.max(1, Number(rating) || 3))

  let reps = s.reps ?? 0
  let intervalDays = s.intervalDays ?? 0
  let easeFactor = s.easeFactor ?? 2.5
  let lapses = s.lapses ?? 0

  if (r === 1) {
    reps = 0
    intervalDays = 0
    lapses += 1
    easeFactor = Math.max(1.3, +(easeFactor - 0.2).toFixed(2))
    return {
      reps,
      intervalDays,
      easeFactor,
      lapses,
      dueAt: now + 10 * 60 * 1000, // 10 phút sau ôn lại trong phiên
      lastReviewedAt: now,
    }
  }

  if (reps === 0) {
    intervalDays = r === 4 ? 4 : 1
  } else if (reps === 1) {
    intervalDays = r === 2 ? 3 : r === 4 ? 8 : 6
  } else {
    const mult = r === 2 ? 1.2 : r === 4 ? easeFactor * 1.3 : easeFactor
    intervalDays = Math.max(1, Math.round(intervalDays * mult))
  }

  reps += 1
  if (r === 2) easeFactor = Math.max(1.3, +(easeFactor - 0.15).toFixed(2))
  if (r === 4) easeFactor = Math.min(3.0, +(easeFactor + 0.15).toFixed(2))

  return {
    reps,
    intervalDays,
    easeFactor,
    lapses,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
  }
}

export function isDue(state, now = Date.now()) {
  if (!state) return true
  return (state.dueAt ?? 0) <= now
}

export function formatIntervalLabel(days) {
  if (!days || days <= 0) return '10 phút'
  if (days === 1) return '1 ngày'
  if (days < 30) return `${days} ngày`
  const months = Math.round(days / 30)
  return `${months} tháng`
}

export function previewIntervals(state, now = Date.now()) {
  return {
    1: formatIntervalLabel(reviewCard(state, 1, now).intervalDays),
    2: formatIntervalLabel(reviewCard(state, 2, now).intervalDays),
    3: formatIntervalLabel(reviewCard(state, 3, now).intervalDays),
    4: formatIntervalLabel(reviewCard(state, 4, now).intervalDays),
  }
}
