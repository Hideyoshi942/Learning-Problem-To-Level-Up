export function buildHeatmapDays(activityLog = {}, days = 91, referenceDate = new Date()) {
  const result = []
  const end = new Date(referenceDate)
  end.setHours(0, 0, 0, 0)

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 24 * 60 * 60 * 1000)
    const iso = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-')
    const count = Number(activityLog?.[iso] || 0)
    let level = 0
    if (count >= 7) level = 4
    else if (count >= 4) level = 3
    else if (count >= 2) level = 2
    else if (count >= 1) level = 1
    result.push({ date: iso, count, level })
  }
  return result
}

export function computeWeakTopics(quizScores = {}, srsCards = {}, catalogTopics = [], limit = 5) {
  const topicMap = new Map((catalogTopics || []).map((t) => [t.key, t]))
  const stats = new Map()

  const ensure = (key) => {
    if (!stats.has(key)) {
      stats.set(key, { score: 0, bestQuiz: null, lapses: 0, lowEaseCount: 0 })
    }
    return stats.get(key)
  }

  for (const [key, q] of Object.entries(quizScores || {})) {
    if (!topicMap.has(key)) continue
    const best = typeof q?.bestScore === 'number' ? q.bestScore : null
    if (best !== null && best < 85) {
      const entry = ensure(key)
      entry.bestQuiz = best
      entry.score += 100 - best
    }
  }

  for (const [cardId, cardState] of Object.entries(srsCards || {})) {
    const parts = String(cardId).split(':')
    if (parts.length < 3) continue
    const key = `${parts[1]}:${parts[2]}`
    if (!topicMap.has(key)) continue
    const lapses = Number(cardState?.lapses || 0)
    const ease = Number(cardState?.ease ?? 2.5)
    if (lapses > 0 || ease < 2.1) {
      const entry = ensure(key)
      entry.lapses += lapses
      if (ease < 2.1) entry.lowEaseCount += 1
      entry.score += lapses * 20 + (ease < 2.1 ? 15 : 0)
    }
  }

  const list = []
  for (const [key, entry] of stats.entries()) {
    if (entry.score <= 0) continue
    const topic = topicMap.get(key)
    const reasons = []
    if (entry.bestQuiz !== null) reasons.push(`Quiz ${entry.bestQuiz}%`)
    if (entry.lapses > 0) reasons.push(`${entry.lapses} lần quên SRS`)
    else if (entry.lowEaseCount > 0) reasons.push(`${entry.lowEaseCount} thẻ khó`)
    list.push({ topic, score: entry.score, reasons })
  }

  list.sort((a, b) => b.score - a.score)
  return list.slice(0, limit)
}

export function exportNotebookMarkdown({
  topicNotes = {},
  bookmarks = [],
  customFlashcards = [],
  topicsByKey = {},
}) {
  const lines = [
    '# LevelUp Academy — Sổ Tay Học Tập Cá Nhân',
    `> Xuất ngày: ${new Date().toISOString().slice(0, 10)}`,
    '',
    '## 1. Ghi chú theo bài học',
  ]

  const noteEntries = Object.entries(topicNotes || {}).filter(([, v]) => v?.text?.trim())
  if (noteEntries.length === 0) {
    lines.push('_Chưa có ghi chú nào._', '')
  } else {
    for (const [key, val] of noteEntries) {
      const meta = topicsByKey[key]
      const title = meta ? `${meta.emoji || '📘'} ${meta.title} (${meta.levelTag})` : key
      lines.push(`### ${title}`, '', val.text.trim(), '')
    }
  }

  lines.push('## 2. Bài học đã lưu (Bookmarks)')
  if (!bookmarks?.length) {
    lines.push('_Chưa có bài học nào được lưu._', '')
  } else {
    for (const key of bookmarks) {
      const meta = topicsByKey[key]
      const title = meta ? `${meta.emoji || '📘'} ${meta.title} — ${meta.levelTag}` : key
      lines.push(`- ${title}`)
    }
    lines.push('')
  }

  lines.push('## 3. Flashcard tự tạo')
  if (!customFlashcards?.length) {
    lines.push('_Chưa có flashcard tự tạo nào._', '')
  } else {
    lines.push('| Chủ đề | Mặt trước | Mặt sau | Mẹo nhớ |')
    lines.push('| --- | --- | --- | --- |')
    for (const c of customFlashcards) {
      const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
      lines.push(`| ${esc(c.topicTitle || c.slug)} | ${esc(c.front)} | ${esc(c.back)} | ${esc(c.tip)} |`)
    }
    lines.push('')
  }

  return lines.join('\n')
}
