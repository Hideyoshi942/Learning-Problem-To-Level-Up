export const BACKUP_APP_ID = 'levelup-academy'
export const BACKUP_SCHEMA_VERSION = 2
export const SYNC_CODE_PREFIX = 'LUP2:'

const ALLOWED_DATA_KEYS = [
  'completedTopics',
  'solvedExercises',
  'quizScores',
  'srsCards',
  'practiceDrafts',
  'interviewNotes',
  'interviewHistory',
  'bookmarks',
  'studyStreak',
  'activeGoal',
  'topicNotes',
  'customFlashcards',
  'studyActivityLog',
]

function sanitizePlainObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {}
  const out = {}
  for (const k of Object.keys(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue
    out[k] = obj[k]
  }
  return out
}

export function exportLearningData(state) {
  const data = {}
  for (const key of ALLOWED_DATA_KEYS) {
    if (state?.[key] !== undefined) {
      data[key] = state[key]
    }
  }
  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  }
}

export function parseAndValidateBackup(jsonString) {
  let parsed
  try {
    parsed = JSON.parse(jsonString)
  } catch {
    return { ok: false, error: 'File JSON không hợp lệ (lỗi cú pháp).' }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Cấu trúc backup không hợp lệ.' }
  }
  if (parsed.app !== BACKUP_APP_ID) {
    return { ok: false, error: 'File này không phải bản sao lưu của LevelUp Academy.' }
  }
  if (parsed.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return { ok: false, error: `Phiên bản schema không được hỗ trợ (${parsed.schemaVersion}).` }
  }
  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return { ok: false, error: 'Thiếu dữ liệu học tập trong file backup.' }
  }

  const rawNotes = sanitizePlainObject(parsed.data.topicNotes)
  const topicNotes = {}
  for (const [k, v] of Object.entries(rawNotes)) {
    if (typeof v === 'string') {
      topicNotes[k] = { text: v, updatedAt: 0 }
    } else if (v && typeof v === 'object' && typeof v.text === 'string') {
      topicNotes[k] = {
        text: v.text,
        updatedAt: typeof v.updatedAt === 'number' ? v.updatedAt : 0,
      }
    }
  }

  const customFlashcards = Array.isArray(parsed.data.customFlashcards)
    ? parsed.data.customFlashcards
        .filter(
          (c) =>
            c &&
            typeof c === 'object' &&
            typeof c.id === 'string' &&
            typeof c.front === 'string' &&
            typeof c.back === 'string'
        )
        .map((c) => ({
          id: c.id,
          source: 'custom',
          trackId: typeof c.trackId === 'string' ? c.trackId : 'backend',
          slug: typeof c.slug === 'string' ? c.slug : '',
          topicTitle: typeof c.topicTitle === 'string' ? c.topicTitle : '',
          front: c.front,
          back: c.back,
          tip: typeof c.tip === 'string' ? c.tip : '',
          createdAt: typeof c.createdAt === 'number' ? c.createdAt : 0,
        }))
    : []

  const rawActivity = sanitizePlainObject(parsed.data.studyActivityLog)
  const studyActivityLog = {}
  for (const [d, count] of Object.entries(rawActivity)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && typeof count === 'number' && count > 0) {
      studyActivityLog[d] = Math.floor(count)
    }
  }

  const clean = {
    completedTopics: Array.isArray(parsed.data.completedTopics)
      ? parsed.data.completedTopics.filter((x) => typeof x === 'string')
      : [],
    solvedExercises: Array.isArray(parsed.data.solvedExercises)
      ? parsed.data.solvedExercises.filter((x) => typeof x === 'string')
      : [],
    quizScores: sanitizePlainObject(parsed.data.quizScores),
    srsCards: sanitizePlainObject(parsed.data.srsCards),
    practiceDrafts: sanitizePlainObject(parsed.data.practiceDrafts),
    interviewNotes: sanitizePlainObject(parsed.data.interviewNotes),
    interviewHistory: Array.isArray(parsed.data.interviewHistory)
      ? parsed.data.interviewHistory.filter((x) => x && typeof x === 'object' && typeof x.id === 'string')
      : [],
    bookmarks: Array.isArray(parsed.data.bookmarks)
      ? parsed.data.bookmarks.filter((x) => typeof x === 'string')
      : [],
    studyStreak: sanitizePlainObject(parsed.data.studyStreak),
    activeGoal: typeof parsed.data.activeGoal === 'string' ? parsed.data.activeGoal : 'backend',
    topicNotes,
    customFlashcards,
    studyActivityLog,
  }

  return { ok: true, data: clean }
}

export function mergeLearningData(current, incoming) {
  const completedTopics = Array.from(
    new Set([...(current.completedTopics || []), ...(incoming.completedTopics || [])])
  )
  const solvedExercises = Array.from(
    new Set([...(current.solvedExercises || []), ...(incoming.solvedExercises || [])])
  )
  const bookmarks = Array.from(
    new Set([...(current.bookmarks || []), ...(incoming.bookmarks || [])])
  )

  const quizScores = { ...(current.quizScores || {}) }
  for (const [k, v] of Object.entries(incoming.quizScores || {})) {
    const prev = quizScores[k]
    if (!prev || (v?.bestScore ?? 0) > (prev.bestScore ?? 0)) {
      quizScores[k] = v
    }
  }

  const srsCards = { ...(current.srsCards || {}) }
  for (const [k, v] of Object.entries(incoming.srsCards || {})) {
    const prev = srsCards[k]
    if (!prev || (v?.lastReviewedAt ?? 0) >= (prev.lastReviewedAt ?? 0)) {
      srsCards[k] = v
    }
  }

  const practiceDrafts = { ...(current.practiceDrafts || {}) }
  for (const [k, v] of Object.entries(incoming.practiceDrafts || {})) {
    const prev = practiceDrafts[k]
    if (!prev || (v?.updatedAt ?? 0) >= (prev.updatedAt ?? 0)) {
      practiceDrafts[k] = v
    }
  }

  const interviewNotes = { ...(current.interviewNotes || {}) }
  for (const [k, v] of Object.entries(incoming.interviewNotes || {})) {
    const prev = interviewNotes[k]
    if (!prev || (v?.updatedAt ?? 0) >= (prev.updatedAt ?? 0)) {
      interviewNotes[k] = v
    }
  }

  const seenSessionIds = new Set((current.interviewHistory || []).map((s) => s.id))
  const interviewHistory = [...(current.interviewHistory || [])]
  for (const s of incoming.interviewHistory || []) {
    if (!seenSessionIds.has(s.id)) {
      seenSessionIds.add(s.id)
      interviewHistory.push(s)
    }
  }
  interviewHistory.sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))

  const curStreak = current.studyStreak || { current: 0, longest: 0, lastDate: null }
  const incStreak = incoming.studyStreak || { current: 0, longest: 0, lastDate: null }
  const useInc = (incStreak.lastDate || '') > (curStreak.lastDate || '')
  const studyStreak = {
    current: useInc ? incStreak.current : curStreak.current,
    longest: Math.max(curStreak.longest || 0, incStreak.longest || 0),
    lastDate: useInc ? incStreak.lastDate : curStreak.lastDate,
  }

  const topicNotes = { ...(current.topicNotes || {}) }
  for (const [k, v] of Object.entries(incoming.topicNotes || {})) {
    const prev = topicNotes[k]
    if (!prev || (v?.updatedAt ?? 0) >= (prev.updatedAt ?? 0)) {
      topicNotes[k] = v
    }
  }

  const customCardMap = new Map()
  for (const c of current.customFlashcards || []) {
    if (c?.id) customCardMap.set(c.id, c)
  }
  for (const c of incoming.customFlashcards || []) {
    if (!c?.id) continue
    const prev = customCardMap.get(c.id)
    if (!prev || (c.createdAt ?? 0) >= (prev.createdAt ?? 0)) {
      customCardMap.set(c.id, c)
    }
  }
  const customFlashcards = Array.from(customCardMap.values()).sort(
    (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
  )

  const studyActivityLog = { ...(current.studyActivityLog || {}) }
  for (const [d, count] of Object.entries(incoming.studyActivityLog || {})) {
    if (typeof count === 'number' && count > 0) {
      studyActivityLog[d] = Math.max(studyActivityLog[d] || 0, Math.floor(count))
    }
  }

  return {
    completedTopics,
    solvedExercises,
    quizScores,
    srsCards,
    practiceDrafts,
    interviewNotes,
    interviewHistory,
    bookmarks,
    studyStreak,
    activeGoal: incoming.activeGoal || current.activeGoal || 'backend',
    topicNotes,
    customFlashcards,
    studyActivityLog,
  }
}

export function encodeBackupCode(state) {
  const payload = exportLearningData(state)
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return `${SYNC_CODE_PREFIX}${btoa(binary)}`
}

export function decodeBackupCode(rawCode) {
  const trimmed = String(rawCode || '').trim()
  if (!trimmed.startsWith(SYNC_CODE_PREFIX)) {
    return {
      ok: false,
      error: `Mã đồng bộ không hợp lệ (phải bắt đầu bằng ${SYNC_CODE_PREFIX}).`,
    }
  }
  try {
    const b64 = trimmed.slice(SYNC_CODE_PREFIX.length)
    const binary = atob(b64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const json = new TextDecoder().decode(bytes)
    return parseAndValidateBackup(json)
  } catch {
    return {
      ok: false,
      error: 'Không thể giải mã Sync Code (mã bị thiếu ký tự hoặc hỏng).',
    }
  }
}
