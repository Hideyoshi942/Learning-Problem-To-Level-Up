import vm from 'node:vm'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readFileSync, statSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DATA_DIR = resolve(ROOT, 'src', 'data')

function normalizeOutput(s) {
  return String(s)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join('\n')
    .trim()
}

function runSyncVm(code) {
  const logs = []
  const timers = {}
  const sandbox = {
    console: {
      log: (...a) => logs.push(a.map((x) => (typeof x === 'object' && x !== null ? JSON.stringify(x, null, 2) : String(x))).join(' ')),
      warn: (...a) => logs.push('WARN: ' + a.map(String).join(' ')),
      error: (...a) => logs.push('ERR: ' + a.map(String).join(' ')),
      time: (l) => { timers[l] = performance.now() },
      timeEnd: (l) => {
        const ms = timers[l] != null ? (performance.now() - timers[l]).toFixed(2) : '?'
        logs.push(`${l}: ${ms}ms`)
        delete timers[l]
      },
    },
    performance,
    Math,
    Date,
    JSON,
    Array,
    Object,
    Map,
    Set,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    URL,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    URL,
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    setTimeout: () => 0,
    clearTimeout: () => {},
  }
  vm.runInNewContext(code, sandbox, { timeout: 3000 })
  return logs
}

function runCodingSuiteVm(code, fnName, testCases) {
  const sandbox = {
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Math,
    Date,
    JSON,
    Array,
    Object,
    Map,
    Set,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    URL,
    parseInt,
    parseFloat,
  }
  if (!fnName) throw new Error('Missing function name')
  const fn = vm.runInNewContext(`${code}\n; typeof ${fnName} === 'function' ? ${fnName} : null;`, sandbox, { timeout: 3000 })
  if (typeof fn !== 'function') {
    throw new Error(`Missing function ${fnName}`)
  }
  let passed = 0
  for (const tc of testCases) {
    let actual
    if (tc.run) {
      actual = vm.runInNewContext(tc.run, sandbox, { timeout: 3000 })
    } else {
      const rawArgs = tc.args ?? []
      const args = JSON.parse(JSON.stringify(rawArgs))
      actual = fn(...args)
    }
    const ok = tc.assertExpr
      ? Boolean(new Function('actual', 'expected', `return (${tc.assertExpr})`)(actual, tc.expected))
      : JSON.stringify(actual) === JSON.stringify(tc.expected)
    if (ok) passed++
  }
  return { passed, total: testCases.length }
}

async function main() {
  const errors = []
  const { TRACKS } = await import(pathToFileURL(resolve(DATA_DIR, 'tracks.js')).href)
  const { TOPIC_MANIFEST, INTERVIEW_MANIFEST } = await import(pathToFileURL(resolve(DATA_DIR, 'manifest.js')).href)
  const { normalizeTopic, normalizeInterviewQuestion } = await import(pathToFileURL(resolve(DATA_DIR, 'normalize.js')).href)
  const { checkJavaCode } = await import(pathToFileURL(resolve(ROOT, 'src', 'utils', 'javaChecker.js')).href)
  const { JAVA_CHALLENGES } = await import(pathToFileURL(resolve(DATA_DIR, 'javaChallenges.js')).href)
  const { JAVA_DEBUG_EXERCISES } = await import(pathToFileURL(resolve(DATA_DIR, 'javaDebugExercises.js')).href)
  const { DEEP_LESSON_MAP } = await import(pathToFileURL(resolve(DATA_DIR, 'lessons', 'index.js')).href)
  const { loadTechStack } = await import(pathToFileURL(resolve(DATA_DIR, 'techstack', 'index.js')).href)

  const catalogPath = resolve(DATA_DIR, 'generated', 'catalog.json')
  const catalogSizeKb = statSync(catalogPath).size / 1024
  if (catalogSizeKb >= 160) errors.push(`catalog.json too large: ${catalogSizeKb.toFixed(1)} KB (>= 160 KB)`)
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))

  if (TRACKS.length !== 7) errors.push(`Expected 7 tracks, got ${TRACKS.length}`)
  if (TOPIC_MANIFEST.length !== 142) errors.push(`Expected 142 topics in manifest, got ${TOPIC_MANIFEST.length}`)

  for (const tr of TRACKS) {
    const deck = tr.id === 'backend'
      ? [
          ...JSON.parse(readFileSync(resolve(DATA_DIR, 'generated', 'decks', 'backend-part1.json'), 'utf8')),
          ...JSON.parse(readFileSync(resolve(DATA_DIR, 'generated', 'decks', 'backend-part2.json'), 'utf8')),
        ]
      : JSON.parse(readFileSync(resolve(DATA_DIR, 'generated', 'decks', `${tr.id}.json`), 'utf8'))
    const conceptCards = deck.filter((c) => c.source === 'concept').length
    if (conceptCards < 20) errors.push(`Deck ${tr.id} has only ${conceptCards} concept cards (< 20)`)
  }

  const seenKeys = new Set()
  let demoCount = 0
  let exerciseCount = 0
  let codingCount = 0

  for (const entry of TOPIC_MANIFEST) {
    const key = `${entry.trackId}:${entry.slug}`
    if (seenKeys.has(key)) errors.push(`Duplicate topic key: ${key}`)
    seenKeys.add(key)

    const mod = await entry.loader()
    const t = normalizeTopic(mod.default, entry)
    if (!t?.title || !t?.description) errors.push(`${key}: missing title or description`)
    if (!Array.isArray(t.concepts) || t.concepts.length < 4) {
      errors.push(`${key}: concepts < 4`)
    } else if (t.concepts.some((c) => !c.name || !c.explain)) {
      errors.push(`${key}: concept missing name or explain`)
    }

    if (!Array.isArray(t.quiz) || t.quiz.length < 4) {
      errors.push(`${key}: quiz < 4`)
    } else {
      t.quiz.forEach((q, qi) => {
        if (!q.q) errors.push(`${key} quiz[${qi}]: missing q`)
        if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${key} quiz[${qi}]: options !== 4`)
        if (new Set(q.options).size !== 4) errors.push(`${key} quiz[${qi}]: duplicate options`)
        if (typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3) errors.push(`${key} quiz[${qi}]: invalid answer`)
        if (!q.explain) errors.push(`${key} quiz[${qi}]: missing explain`)
      })
    }

    for (const d of t.demos || []) {
      if (d.language === 'javascript') {
        demoCount++
        try {
          runSyncVm(d.code)
        } catch (err) {
          errors.push(`${key} demo(${d.id}): ${err.message}`)
        }
      }
    }

    for (const ex of t.exercises || []) {
      exerciseCount++
      try {
        const solLogs = normalizeOutput(runSyncVm(ex.solution).join('\n'))
        const exp = normalizeOutput(ex.expectedOutput)
        if (solLogs !== exp) errors.push(`${key} exercise(${ex.id}): solution output mismatch`)
        let bugLogs = ''
        try {
          bugLogs = normalizeOutput(runSyncVm(ex.buggyCode).join('\n'))
        } catch {
          bugLogs = '__THREW__'
        }
        if (bugLogs === exp) errors.push(`${key} exercise(${ex.id}): buggyCode already matches expectedOutput`)
      } catch (err) {
        errors.push(`${key} exercise(${ex.id}): ${err.message}`)
      }
      const javaDebugSpec = ex.java || JAVA_DEBUG_EXERCISES[`${key}:${ex.id}`] || JAVA_DEBUG_EXERCISES[ex.id]
      if (!javaDebugSpec) {
        errors.push(`${key} exercise(${ex.id}): missing Java spec`)
      } else {
        const jSol = checkJavaCode(javaDebugSpec.solution, { ...javaDebugSpec, starterCode: javaDebugSpec.buggyCode })
        if (!jSol.ok) errors.push(`${key} exercise(${ex.id}) java.solution failed: ${jSol.checks.filter((c) => !c.passed).map((c) => c.label).join(', ')}`)
        const jBug = checkJavaCode(javaDebugSpec.buggyCode, { ...javaDebugSpec, starterCode: javaDebugSpec.buggyCode })
        if (jBug.ok) errors.push(`${key} exercise(${ex.id}) java.buggyCode unexpectedly passed`)
      }
    }

    for (const cc of t.codingChallenges || []) {
      codingCount++
      try {
        const sol = runCodingSuiteVm(cc.solution, cc.fnName, cc.testCases || [])
        if (sol.passed !== sol.total || sol.total === 0) {
          errors.push(`${key} coding(${cc.id}): solution passed ${sol.passed}/${sol.total}`)
        }
        const starter = runCodingSuiteVm(cc.starterCode, cc.fnName, cc.testCases || [])
        if (starter.passed === starter.total) {
          errors.push(`${key} coding(${cc.id}): starterCode already passes all tests`)
        }
      } catch (err) {
        errors.push(`${key} coding(${cc.id}): ${err.message}`)
      }
      const javaSpec = cc.java || JAVA_CHALLENGES[`${key}:${cc.id}`] || JAVA_CHALLENGES[cc.id]
      if (!javaSpec) {
        errors.push(`${key} coding(${cc.id}): missing Java spec`)
      } else {
        const jSol = checkJavaCode(javaSpec.solution, javaSpec)
        if (!jSol.ok) errors.push(`${key} coding(${cc.id}) java.solution failed: ${jSol.checks.filter((c) => !c.passed).map((c) => c.label).join(', ')}`)
        const jStart = checkJavaCode(javaSpec.starterCode, javaSpec)
        if (jStart.ok) errors.push(`${key} coding(${cc.id}) java.starterCode unexpectedly passed`)
      }
    }

    if (t.interactive) {
      if (typeof t.interactive.run !== 'function') {
        errors.push(`${key}: interactive.run is not a function`)
      } else {
        try {
          const out = t.interactive.run(t.interactive.inputPlaceholder || '100')
          if (typeof out !== 'string' || !out.trim()) errors.push(`${key} interactive.run() returned empty`)
        } catch (err) {
          errors.push(`${key} interactive.run(): ${err.message}`)
        }
      }
    }

    const practiceCount =
      (t.codingChallenges?.length || 0) +
      (t.exercises?.length || 0) +
      (t.challenge ? 1 : 0) +
      (t.caseStudy ? 1 : 0)
    if (practiceCount < 1) {
      errors.push(`${key}: missing practice item (coding/debug/design/caseStudy)`)
    }
  }

  const seenQIds = new Set()
  const coveredInterviewTopics = new Set()
  let totalInterviewQs = 0
  for (const [trackId, loader] of Object.entries(INTERVIEW_MANIFEST)) {
    const mod = await loader()
    const list = (mod.default || []).map((q) => normalizeInterviewQuestion(q, trackId))
    for (const q of list) {
      totalInterviewQs++
      if (seenQIds.has(q.id)) errors.push(`Duplicate interview id: ${q.id}`)
      seenQIds.add(q.id)
      if (!q.trackId) errors.push(`Interview ${q.id}: missing trackId`)
      if (!q.questionVi || !q.questionEn) errors.push(`Interview ${q.id}: missing Vi/En question`)
      if (!Array.isArray(q.keyPoints) || q.keyPoints.length < 2) errors.push(`Interview ${q.id}: keyPoints < 2`)
      if (!Array.isArray(q.redFlags) || q.redFlags.length < 1) errors.push(`Interview ${q.id}: redFlags < 1`)
      if (!Array.isArray(q.followUps) || q.followUps.length < 1) errors.push(`Interview ${q.id}: followUps < 1`)
      if (q.topicRef) {
        const refKey = `${q.topicRef.trackId}:${q.topicRef.slug}`
        if (!seenKeys.has(refKey)) errors.push(`Interview ${q.id}: invalid topicRef ${refKey}`)
        else coveredInterviewTopics.add(refKey)
      }
    }
    if (list.length === 0) errors.push(`Interview bank ${trackId} is empty`)
  }

  for (const key of seenKeys) {
    if (!coveredInterviewTopics.has(key)) {
      errors.push(`${key}: missing linked interview question`)
    }
    if (!DEEP_LESSON_MAP[key]) {
      errors.push(`${key}: missing deep textbook lesson in DEEP_LESSON_MAP`)
    }
  }

  let techStackCount = 0
  for (const entry of TOPIC_MANIFEST) {
    const key = `${entry.trackId}:${entry.slug}`
    const stack = await loadTechStack(entry.trackId, entry.slug)
    if (!Array.isArray(stack) || stack.length < 3) {
      errors.push(`${key}: techStack missing or < 3 items`)
      continue
    }
    for (const item of stack) {
      if (!item?.name || !item?.category || !item?.whenToUse || !item?.usage || !item?.pitfall) {
        errors.push(`${key}: invalid techStack item (${item?.name || 'unnamed'})`)
      } else {
        techStackCount++
      }
    }
  }

  // Validate deep textbook lessons
  for (const [lessonKey, loader] of Object.entries(DEEP_LESSON_MAP)) {
    if (!seenKeys.has(lessonKey)) {
      errors.push(`Deep lesson key ${lessonKey} not found in TOPIC_MANIFEST`)
      continue
    }
    const mod = await loader()
    const lesson = mod.default?.[lessonKey]
    if (!lesson) {
      errors.push(`Deep lesson ${lessonKey}: missing export`)
      continue
    }
    if (!lesson.mentalModel?.summary || !lesson.mentalModel?.analogy) {
      errors.push(`Deep lesson ${lessonKey}: missing mentalModel summary/analogy`)
    }
    if (!Array.isArray(lesson.howItWorks) || lesson.howItWorks.length < 4) {
      errors.push(`Deep lesson ${lessonKey}: howItWorks < 4`)
    }
    if (!lesson.comparison?.headers?.length || !lesson.comparison?.rows?.length || lesson.comparison.rows.length < 3) {
      errors.push(`Deep lesson ${lessonKey}: invalid comparison table`)
    }
    if (!Array.isArray(lesson.whenToUse) || lesson.whenToUse.length < 2 || !Array.isArray(lesson.whenNotToUse) || lesson.whenNotToUse.length < 2) {
      errors.push(`Deep lesson ${lessonKey}: whenToUse/whenNotToUse < 2`)
    }
    if (!Array.isArray(lesson.misconceptions) || lesson.misconceptions.length < 2) {
      errors.push(`Deep lesson ${lessonKey}: misconceptions < 2`)
    }
  }

  if (catalog.totalTopics !== 142) errors.push(`catalog.totalTopics=${catalog.totalTopics} !== 142`)
  if (totalInterviewQs < 380) errors.push(`totalInterviewQs=${totalInterviewQs} < 380`)
  const searchConceptsPath = resolve(DATA_DIR, 'generated', 'search-concepts.json')
  const searchConcepts = JSON.parse(readFileSync(searchConceptsPath, 'utf8'))
  if (Object.keys(searchConcepts).length !== 142) {
    errors.push(`search-concepts.json keys=${Object.keys(searchConcepts).length} !== 142`)
  }
  const interviewSummaryPath = resolve(DATA_DIR, 'generated', 'interview-summary.json')
  const interviewSummaryList = JSON.parse(readFileSync(interviewSummaryPath, 'utf8'))
  if (interviewSummaryList.length !== totalInterviewQs) {
    errors.push(`interview-summary.json length=${interviewSummaryList.length} !== ${totalInterviewQs}`)
  }

  if (errors.length > 0) {
    console.error(`[verify-content] FAILED with ${errors.length} error(s):`)
    errors.forEach((e) => console.error(' -', e))
    process.exit(1)
  }

  console.log(
    `[verify-content] PASS: ${TRACKS.length} tracks, ${TOPIC_MANIFEST.length} topics, ${totalInterviewQs} bilingual interview Qs, ${demoCount} demos, ${exerciseCount} debug exercises, ${codingCount} coding challenges, ${techStackCount} techStack guides, catalog=${catalogSizeKb.toFixed(1)}KB verified (0 errors).`
  )
}

main().catch((err) => {
  console.error('[verify-content] Fatal:', err)
  process.exit(1)
})
