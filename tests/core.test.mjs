import test from 'node:test'
import assert from 'node:assert/strict'
import { createCardState, reviewCard, isDue, previewIntervals } from '../src/utils/sm2.js'
import { migrateLegacyProgress } from '../src/utils/migration.js'
import {
  exportLearningData,
  parseAndValidateBackup,
  mergeLearningData,
  encodeBackupCode,
  decodeBackupCode,
} from '../src/utils/backup.js'

test('SM-2: Good & Easy ratings increase interval; Again resets reps and increments lapses', () => {
  const t0 = 1_700_000_000_000
  let card = createCardState(t0)
  assert.equal(isDue(card, t0), true)

  card = reviewCard(card, 3, t0) // 1st Good -> 1 day
  assert.equal(card.reps, 1)
  assert.equal(card.intervalDays, 1)
  assert.equal(isDue(card, t0 + 1000), false)
  assert.equal(isDue(card, card.dueAt), true)

  card = reviewCard(card, 3, card.dueAt) // 2nd Good -> 6 days
  assert.equal(card.reps, 2)
  assert.equal(card.intervalDays, 6)

  card = reviewCard(card, 4, card.dueAt) // 3rd Easy -> > 6 days
  assert.equal(card.reps, 3)
  assert.ok(card.intervalDays > 6)

  const afterAgain = reviewCard(card, 1, card.dueAt)
  assert.equal(afterAgain.reps, 0)
  assert.equal(afterAgain.intervalDays, 0)
  assert.equal(afterAgain.lapses, 1)

  const preview = previewIntervals(card, t0)
  assert.equal(preview[1], '10 phút')
  assert.ok(typeof preview[3] === 'string' && preview[3].length > 0)
})

test('Legacy migration: handles Zustand v5 array, corrupted object map, and deduplicates', () => {
  const zustandPayload = JSON.stringify({
    state: { completed: ['1:sql', '2:caching', '1:sql'] },
    version: 0,
  })
  assert.deepEqual(migrateLegacyProgress(zustandPayload), ['backend:sql', 'backend:caching'])

  const legacyObj = { completed: { '1:pagination': true, '5:url-shortener': false } }
  assert.deepEqual(migrateLegacyProgress(legacyObj), ['backend:pagination'])

  assert.deepEqual(migrateLegacyProgress('invalid-json{'), [])
  assert.deepEqual(migrateLegacyProgress(null), [])
})

test('Backup: export -> validate -> reject invalid -> merge preserves newer & higher scores', () => {
  const exported = exportLearningData({
    completedTopics: ['backend:sql'],
    solvedExercises: ['ex1'],
    quizScores: { 'backend:sql': { bestScore: 80, attempts: 1 } },
    srsCards: { c1: { reps: 1, intervalDays: 1, lastReviewedAt: 100 } },
    practiceDrafts: {},
    interviewNotes: {},
    interviewHistory: [{ id: 's1', finishedAt: 100, score: 70 }],
    bookmarks: ['backend:sql'],
    studyStreak: { current: 2, longest: 2, lastDate: '2026-11-29' },
  })

  const raw = JSON.stringify(exported)
  const parsed = parseAndValidateBackup(raw)
  assert.equal(parsed.ok, true)
  assert.deepEqual(parsed.data.completedTopics, ['backend:sql'])

  const badApp = parseAndValidateBackup(JSON.stringify({ app: 'other', schemaVersion: 2, data: {} }))
  assert.equal(badApp.ok, false)

  const badJson = parseAndValidateBackup('{broken')
  assert.equal(badJson.ok, false)

  const merged = mergeLearningData(
    {
      completedTopics: ['backend:sql'],
      solvedExercises: [],
      quizScores: { 'backend:sql': { bestScore: 80 } },
      srsCards: { c1: { reps: 1, lastReviewedAt: 100 } },
      practiceDrafts: {},
      interviewNotes: {},
      interviewHistory: [{ id: 's1', finishedAt: 100 }],
      bookmarks: [],
      studyStreak: { current: 2, longest: 2, lastDate: '2026-11-29' },
    },
    {
      completedTopics: ['ai-engineering:rag-retrieval'],
      solvedExercises: ['ex2'],
      quizScores: { 'backend:sql': { bestScore: 95 } },
      srsCards: { c1: { reps: 2, lastReviewedAt: 200 } },
      practiceDrafts: {},
      interviewNotes: {},
      interviewHistory: [{ id: 's1', finishedAt: 100 }, { id: 's2', finishedAt: 200 }],
      bookmarks: ['ai-engineering:rag-retrieval'],
      studyStreak: { current: 3, longest: 3, lastDate: '2026-11-30' },
    }
  )

  assert.deepEqual(merged.completedTopics, ['backend:sql', 'ai-engineering:rag-retrieval'])
  assert.equal(merged.quizScores['backend:sql'].bestScore, 95)
  assert.equal(merged.srsCards.c1.reps, 2)
  assert.equal(merged.interviewHistory.length, 2)
  assert.equal(merged.studyStreak.current, 3)
})

import { normalizeTopic, normalizeInterviewQuestion } from '../src/data/normalize.js'
import seDsa from '../src/data/tracks/software-engineering/dsa-patterns.js'
import saArch from '../src/data/tracks/solution-architect/architecture-styles.js'
import pmDisc from '../src/data/tracks/product-management/product-discovery.js'
import aiEval from '../src/data/tracks/ai-engineering/ai-evals-observability.js'
import aisecInj from '../src/data/tracks/ai-security/prompt-injection-defense.js'
import springCore from '../src/data/tracks/spring-boot/spring-core-ioc-container.js'
import javaColl from '../src/data/tracks/java-mastery/java-collections-hashmap-internals.js'
import k8sArch from '../src/data/tracks/kubernetes-openshift/k8s-architecture-core-objects.js'

test('Normalizer: unifies all 9 track schemas and interview trackId', () => {
  for (const [trackId, raw] of [
    ['software-engineering', seDsa],
    ['solution-architect', saArch],
    ['product-management', pmDisc],
    ['ai-engineering', aiEval],
    ['ai-security', aisecInj],
    ['spring-boot', springCore],
    ['java-mastery', javaColl],
    ['kubernetes-openshift', k8sArch],
  ]) {
    const t = normalizeTopic(raw, { trackId, slug: raw.slug })
    assert.ok(t.description.length > 0, `${trackId} description`)
    assert.ok(t.concepts[0].name && t.concepts[0].explain, `${trackId} concept[0]`)
    assert.ok(t.demos[0].label && t.demos.some((d) => d.language === 'javascript'), `${trackId} demo[0]`)
    assert.ok(t.quiz[0].q && typeof t.quiz[0].answer === 'number', `${trackId} quiz[0]`)
    if (t.caseStudy) assert.ok(Array.isArray(t.caseStudy.context), `${trackId} caseStudy.context`)
    if (t.challenge) assert.ok(Array.isArray(t.challenge.scale), `${trackId} challenge.scale`)
  }

  const q = normalizeInterviewQuestion({ id: 'be-1', questionVi: 'A', questionEn: 'B' }, 'backend')
  assert.equal(q.trackId, 'backend')
  assert.deepEqual(q.keyPoints, [])

  const normObjProj = normalizeTopic(
    { slug: 'test', title: 'T', project: { name: 'P1', desc: 'D1' }, problems: ['Bug 1'] },
    { trackId: 'backend', slug: 'test' }
  )
  assert.equal(normObjProj.project, 'P1 — D1')
  assert.equal(normObjProj.problems[0].desc, 'Bug 1')
})

import { checkJavaCode } from '../src/utils/javaChecker.js'

test('JavaChecker: validates balanced delimiters, starter diff, mustContain and mustNotContain', () => {
  const starter = 'public int twoSum(int[] nums) {\n  return 0;\n}'
  const spec = {
    starterCode: starter,
    checks: {
      mustContain: [
        { pattern: 'HashMap|Map<', label: 'Dùng HashMap / Map để đạt O(n)' },
      ],
      mustNotContain: [
        { pattern: 'Thread\\.sleep', label: 'Không dùng Thread.sleep' },
      ],
    },
  }

  const resStarter = checkJavaCode(starter, spec)
  assert.equal(resStarter.ok, false)

  const resUnbalanced = checkJavaCode('public int twoSum(int[] nums) { Map<Integer,Integer> m = new HashMap<>();', spec)
  assert.equal(resUnbalanced.ok, false)

  const resStringBraces = checkJavaCode(
    'public int twoSum(int[] nums) { /* { */ String s = "{{"; Map<Integer,Integer> m = new HashMap<>(); return 1; }',
    spec
  )
  assert.equal(resStringBraces.ok, true)

  const resAnti = checkJavaCode(
    'public int twoSum(int[] nums) { Map<Integer,Integer> m = new HashMap<>(); Thread.sleep(10); return 1; }',
    spec
  )
  assert.equal(resAnti.ok, false)
})

test('Sync Code & v2 backward compatibility: UTF-8 round-trip, topicNotes & customFlashcards merge', () => {
  const state = {
    completedTopics: ['backend:sql'],
    solvedExercises: [],
    quizScores: {},
    srsCards: {},
    practiceDrafts: {},
    interviewNotes: {},
    interviewHistory: [],
    bookmarks: [],
    studyStreak: { current: 1, longest: 1, lastDate: '2026-12-02' },
    activeGoal: 'ai-engineering',
    topicNotes: {
      'backend:sql': { text: 'Nhớ quy tắc Leftmost Prefix (A, B, C)!', updatedAt: 200 },
    },
    customFlashcards: [
      {
        id: 'custom:1',
        source: 'custom',
        trackId: 'backend',
        slug: 'sql',
        topicTitle: 'SQL & Indexing',
        front: 'Covering Index là gì?',
        back: 'Index chứa đủ cột SELECT nên không cần đọc Heap Page.',
        tip: 'Dùng INCLUDE',
        createdAt: 200,
      },
    ],
  }

  const code = encodeBackupCode(state)
  assert.ok(code.startsWith('LUP2:'))
  const decoded = decodeBackupCode(code)
  assert.equal(decoded.ok, true)
  assert.equal(decoded.data.activeGoal, 'ai-engineering')
  assert.equal(decoded.data.topicNotes['backend:sql'].text, 'Nhớ quy tắc Leftmost Prefix (A, B, C)!')
  assert.equal(decoded.data.customFlashcards.length, 1)

  assert.equal(decodeBackupCode('BAD:123').ok, false)
  assert.equal(decodeBackupCode('LUP2:!!!invalid!!!').ok, false)

  const merged = mergeLearningData(
    {
      ...state,
      topicNotes: { 'backend:sql': { text: 'Cũ hơn', updatedAt: 100 } },
      customFlashcards: [state.customFlashcards[0]],
    },
    state
  )
  assert.equal(merged.topicNotes['backend:sql'].text, 'Nhớ quy tắc Leftmost Prefix (A, B, C)!')
  assert.equal(merged.customFlashcards.length, 1)
})

import { buildHeatmapDays, computeWeakTopics, exportNotebookMarkdown } from '../src/utils/analytics.js'

test('Analytics: heatmap 91 days, weakness radar ranking, markdown export & activityLog merge', () => {
  const ref = new Date('2026-12-02T12:00:00Z')
  const days = buildHeatmapDays({ '2026-12-02': 7, '2026-12-01': 2 }, 91, ref)
  assert.equal(days.length, 91)
  assert.equal(days[days.length - 1].level, 4)
  assert.equal(days[days.length - 2].level, 2)
  assert.equal(days[0].level, 0)

  const catalogTopics = [
    { key: 'backend:sql', trackId: 'backend', slug: 'sql', title: 'SQL', emoji: '🗄️', levelTag: 'Junior' },
    { key: 'backend:caching', trackId: 'backend', slug: 'caching', title: 'Caching', emoji: '⚡', levelTag: 'Middle' },
  ]
  const weak = computeWeakTopics(
    { 'backend:sql': { bestScore: 60 }, 'backend:caching': { bestScore: 95 } },
    { 'concept:backend:caching:0': { lapses: 3, ease: 1.9 } },
    catalogTopics,
    5
  )
  assert.equal(weak.length, 2)
  assert.equal(weak[0].topic.key, 'backend:caching') // 3*20 + 15 = 75 > 40

  const md = exportNotebookMarkdown({
    topicNotes: { 'backend:sql': { text: 'Ghi chú SQL' } },
    bookmarks: ['backend:sql'],
    customFlashcards: [{ topicTitle: 'SQL', front: 'F1', back: 'B1', tip: 'T1' }],
    topicsByKey: { 'backend:sql': catalogTopics[0] },
  })
  assert.ok(md.includes('Ghi chú SQL'))
  assert.ok(md.includes('🗄️ SQL'))
  assert.ok(md.includes('| SQL | F1 | B1 | T1 |'))

  const mergedLog = mergeLearningData(
    { studyActivityLog: { '2026-12-02': 2 } },
    { studyActivityLog: { '2026-12-02': 5, '2026-12-01': 1 } }
  )
  assert.equal(mergedLog.studyActivityLog['2026-12-02'], 5)
  assert.equal(mergedLog.studyActivityLog['2026-12-01'], 1)
})
