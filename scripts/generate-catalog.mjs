import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DATA_DIR = resolve(ROOT, 'src', 'data')
const OUT_DIR = resolve(DATA_DIR, 'generated')
const DECKS_DIR = resolve(OUT_DIR, 'decks')

async function main() {
  const { TRACKS } = await import(pathToFileURL(resolve(DATA_DIR, 'tracks.js')).href)
  const { TOPIC_MANIFEST, INTERVIEW_MANIFEST } = await import(
    pathToFileURL(resolve(DATA_DIR, 'manifest.js')).href
  )
  const { normalizeTopic, normalizeInterviewQuestion } = await import(
    pathToFileURL(resolve(DATA_DIR, 'normalize.js')).href
  )

  mkdirSync(DECKS_DIR, { recursive: true })

  const topics = []
  const searchConcepts = {}
  const practiceItems = []
  const decksByTrack = Object.fromEntries(TRACKS.map((t) => [t.id, []]))

  for (const entry of TOPIC_MANIFEST) {
    const mod = await entry.loader()
    const t = normalizeTopic(mod.default, entry)
    const key = `${entry.trackId}:${entry.slug}`
    const concepts = t.concepts || []
    const conceptNames = concepts.map((c) => c.name)
    const demos = t.demos || []
    const exercises = t.exercises || []
    const codingChallenges = t.codingChallenges || []
    const quiz = t.quiz || []
    const flashcards = Array.isArray(t.flashcards) ? t.flashcards : []
    const templates = Array.isArray(t.templates) ? t.templates : t.template ? [t.template] : []

    const deck = decksByTrack[entry.trackId]
    let cardCount = 0

    concepts.forEach((c, idx) => {
      if (c?.name && c?.explain) {
        deck.push({
          id: `concept:${key}:${idx}`,
          source: 'concept',
          trackId: entry.trackId,
          slug: entry.slug,
          topicTitle: t.title,
          levelTag: entry.levelTag,
          front: c.name,
          subtitle: `${t.emoji || '📚'} ${t.title}`,
          back: c.explain,
          tip: c.tip || '',
          example: c.example || '',
        })
        cardCount++
      }
    })

    flashcards.forEach((fc, idx) => {
      deck.push({
        id: `flashcard:${key}:${idx}`,
        source: 'flashcard',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        front: fc.front,
        subtitle: `${t.emoji || '📚'} ${t.title}`,
        back: fc.back,
        tip: fc.tip || '',
        example: fc.example || '',
      })
      cardCount++
    })

    quiz.forEach((q, qi) => {
      deck.push({
        id: `quiz:${key}:${qi}`,
        source: 'quiz',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        front: q.q,
        subtitle: `Quiz · ${t.title}`,
        back: `Đáp án đúng: ${q.options?.[q.answer] ?? ''}\n\n${q.explain || ''}`,
        tip: '',
        example: '',
      })
    })

    topics.push({
      key,
      trackId: entry.trackId,
      stageId: entry.stageId,
      levelTag: entry.levelTag,
      legacyLevelId: entry.legacyLevelId ?? null,
      slug: entry.slug,
      order: entry.order,
      title: t.title,
      emoji: t.emoji || '📘',
      description: t.description.slice(0, 95),
      conceptCount: concepts.length,
      quizCount: quiz.length,
      demoCount: demos.length,
      exerciseCount: exercises.length,
      codingChallengeCount: codingChallenges.length,
      hasInteractive: Boolean(t.interactive),
      hasChallenge: Boolean(t.challenge),
      hasCaseStudy: Boolean(t.caseStudy),
      hasDiagram: Boolean(t.diagram),
      hasTemplate: templates.length > 0,
      flashcardCount: cardCount,
    })

    searchConcepts[key] = conceptNames

    codingChallenges.forEach((cc) => {
      practiceItems.push({
        id: `coding:${key}:${cc.id}`,
        itemId: cc.id,
        type: 'coding',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        title: cc.title,
      })
    })

    exercises.forEach((ex) => {
      practiceItems.push({
        id: `debug:${key}:${ex.id}`,
        itemId: ex.id,
        type: 'debug',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        title: ex.title,
      })
    })

    if (t.challenge) {
      practiceItems.push({
        id: `design:${key}`,
        itemId: 'challenge',
        type: 'design',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        title: `System Design: ${t.title}`,
      })
    }

    if (t.caseStudy) {
      practiceItems.push({
        id: `case:${key}`,
        itemId: t.caseStudy.id || 'caseStudy',
        type: 'case',
        trackId: entry.trackId,
        slug: entry.slug,
        levelTag: entry.levelTag,
        title: t.caseStudy.title || `Case Study: ${t.title}`,
      })
    }
  }

  const interviewSummary = []
  for (const [trackId, loader] of Object.entries(INTERVIEW_MANIFEST)) {
    const mod = await loader()
    const rawList = Array.isArray(mod.default) ? mod.default : []
    for (const rawQ of rawList) {
      const q = normalizeInterviewQuestion(rawQ, trackId)
      interviewSummary.push({
        id: q.id,
        trackId: q.trackId,
        role: q.role,
        level: q.level,
        round: q.round,
        questionVi: q.questionVi.slice(0, 115),
        questionEn: q.questionEn.slice(0, 115),
        topicRef: q.topicRef || null,
      })
    }
  }

  const trackSummaries = TRACKS.map((tr) => ({
    id: tr.id,
    topicCount: topics.filter((t) => t.trackId === tr.id).length,
    interviewCount: interviewSummary.filter((q) => q.trackId === tr.id).length,
    practiceCount: practiceItems.filter((p) => p.trackId === tr.id).length,
  }))

  const catalog = {
    generatedAt: new Date().toISOString(),
    totalTopics: topics.length,
    totalInterviews: interviewSummary.length,
    totalPractice: practiceItems.length,
    trackSummaries,
    topics,
    practiceItems,
  }

  writeFileSync(resolve(OUT_DIR, 'catalog.json'), JSON.stringify(catalog))
  writeFileSync(resolve(OUT_DIR, 'search-concepts.json'), JSON.stringify(searchConcepts))
  writeFileSync(resolve(OUT_DIR, 'interview-summary.json'), JSON.stringify(interviewSummary))
  for (const [trackId, deck] of Object.entries(decksByTrack)) {
    if (trackId === 'backend') {
      const mid = Math.ceil(deck.length / 2)
      writeFileSync(resolve(DECKS_DIR, 'backend-part1.json'), JSON.stringify(deck.slice(0, mid)))
      writeFileSync(resolve(DECKS_DIR, 'backend-part2.json'), JSON.stringify(deck.slice(mid)))
      const legacyBackendDeck = resolve(DECKS_DIR, 'backend.json')
      if (existsSync(legacyBackendDeck)) rmSync(legacyBackendDeck)
    } else {
      writeFileSync(resolve(DECKS_DIR, `${trackId}.json`), JSON.stringify(deck))
    }
  }

  console.log(
    `[generate-catalog] Generated ${topics.length} topics, ${practiceItems.length} practice items, ${interviewSummary.length} interview Qs across ${TRACKS.length} tracks.`
  )
}

main().catch((err) => {
  console.error('[generate-catalog] Failed:', err)
  process.exit(1)
})
