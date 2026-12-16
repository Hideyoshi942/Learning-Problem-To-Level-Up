import catalog from './generated/catalog.json'
import { TRACKS, TRACK_MAP, getTrack } from './tracks.js'
import { TOPIC_MANIFEST, INTERVIEW_MANIFEST, LEGACY_TOPIC_LOOKUP } from './manifest.js'
import { normalizeTopic, normalizeInterviewQuestion } from './normalize.js'
import { loadDeepLesson, hasDeepLesson } from './lessons/index.js'
import { loadTechStack } from './techstack/index.js'

export { TRACKS, TRACK_MAP, getTrack, LEGACY_TOPIC_LOOKUP, hasDeepLesson }

export const CATALOG = catalog
export const TOTAL_TOPICS = catalog.totalTopics
export const TOTAL_INTERVIEWS = catalog.totalInterviews
export const TOTAL_PRACTICE = catalog.totalPractice

const MANIFEST_MAP = Object.fromEntries(
  TOPIC_MANIFEST.map((m) => [`${m.trackId}:${m.slug}`, m])
)

const _topicCache = new Map()
const _interviewCache = new Map()
const _deckCache = new Map()
let _interviewSummaryCache = null
let _conceptIndexCache = null
let _searchIndexCache = null

export async function loadInterviewSummary() {
  if (_interviewSummaryCache) return _interviewSummaryCache
  const mod = await import('./generated/interview-summary.json')
  _interviewSummaryCache = Array.isArray(mod.default) ? mod.default : []
  _searchIndexCache = null
  return _interviewSummaryCache
}

export async function loadConceptIndex() {
  if (_conceptIndexCache) return _conceptIndexCache
  const mod = await import('./generated/search-concepts.json')
  _conceptIndexCache = mod.default && typeof mod.default === 'object' ? mod.default : {}
  _searchIndexCache = null
  return _conceptIndexCache
}

const DECK_LOADERS = {
  backend: async () => {
    const [p1, p2] = await Promise.all([
      import('./generated/decks/backend-part1.json'),
      import('./generated/decks/backend-part2.json'),
    ])
    return { default: [...(p1.default || []), ...(p2.default || [])] }
  },
  'software-engineering': () => import('./generated/decks/software-engineering.json'),
  'solution-architect': () => import('./generated/decks/solution-architect.json'),
  'product-management': () => import('./generated/decks/product-management.json'),
  'ai-engineering': () => import('./generated/decks/ai-engineering.json'),
  'ai-security': () => import('./generated/decks/ai-security.json'),
  'spring-boot': () => import('./generated/decks/spring-boot.json'),
  'java-mastery': () => import('./generated/decks/java-mastery.json'),
  'kubernetes-openshift': () => import('./generated/decks/kubernetes-openshift.json'),
}

export function getTopicMeta(trackId, slug) {
  return catalog.topics.find((t) => t.trackId === trackId && t.slug === slug) ?? null
}

export function getTopicsInTrack(trackId) {
  return catalog.topics
    .filter((t) => t.trackId === trackId)
    .sort((a, b) => a.order - b.order)
}

export function getTopicsInStage(trackId, stageId) {
  return catalog.topics
    .filter((t) => t.trackId === trackId && t.stageId === stageId)
    .sort((a, b) => a.order - b.order)
}

export async function loadTopic(trackId, slug) {
  const key = `${trackId}:${slug}`
  if (_topicCache.has(key)) return _topicCache.get(key)
  const entry = MANIFEST_MAP[key]
  if (!entry) return null
  const [mod, deepLesson, techStack] = await Promise.all([
    entry.loader(),
    loadDeepLesson(trackId, slug),
    loadTechStack(trackId, slug),
  ])
  const full = normalizeTopic(mod.default, entry)
  full.techStack = Array.isArray(techStack) ? techStack : []
  if (deepLesson) {
    full.lesson = deepLesson
    if (!full.diagram && deepLesson.diagram) {
      full.diagram = deepLesson.diagram
    }
  }
  _topicCache.set(key, full)
  return full
}

export async function loadInterviewBank(trackId) {
  if (_interviewCache.has(trackId)) return _interviewCache.get(trackId)
  const loader = INTERVIEW_MANIFEST[trackId]
  if (!loader) return []
  const mod = await loader()
  const rawList = Array.isArray(mod.default) ? mod.default : []
  const list = rawList.map((q) => normalizeInterviewQuestion(q, trackId))
  _interviewCache.set(trackId, list)
  return list
}

export async function loadAllInterviewBanks() {
  const results = await Promise.all(
    Object.keys(INTERVIEW_MANIFEST).map((id) => loadInterviewBank(id))
  )
  return results.flat()
}

export async function loadFlashcardDeck(trackId) {
  if (_deckCache.has(trackId)) return _deckCache.get(trackId)
  const loader = DECK_LOADERS[trackId]
  if (!loader) return []
  const mod = await loader()
  const list = Array.isArray(mod.default) ? mod.default : []
  _deckCache.set(trackId, list)
  return list
}

export async function loadAllFlashcardDecks() {
  const results = await Promise.all(
    Object.keys(DECK_LOADERS).map((id) => loadFlashcardDeck(id))
  )
  return results.flat()
}

export function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

function getSearchIndex() {
  if (_searchIndexCache) return _searchIndexCache
  const items = []
  for (const t of catalog.topics) {
    const cNames = (_conceptIndexCache && _conceptIndexCache[t.key]) || []
    items.push({
      type: 'topic',
      id: t.key,
      trackId: t.trackId,
      slug: t.slug,
      title: t.title,
      emoji: t.emoji || '📘',
      subtitle: `${t.levelTag}${cNames.length ? ` · ${cNames.slice(0, 3).join(', ')}` : ''}`,
      url: `/track/${t.trackId}/topic/${t.slug}`,
      tokens: stripAccents(`${t.title} ${t.description} ${cNames.join(' ')} ${t.levelTag}`),
    })
  }
  for (const q of _interviewSummaryCache || []) {
    items.push({
      type: 'interview',
      id: q.id,
      trackId: q.trackId,
      title: q.questionVi,
      emoji: '🎤',
      subtitle: `${q.role} · ${q.level} · ${q.round}`,
      url: `/interview?q=${encodeURIComponent(q.id)}`,
      tokens: stripAccents(`${q.questionVi} ${q.questionEn || ''} ${q.role} ${q.level} ${q.round}`),
    })
  }
  _searchIndexCache = items
  return items
}

export function searchCatalog(query, limit = 16) {
  const q = stripAccents(query.trim())
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const matches = []
  for (const item of getSearchIndex()) {
    if (terms.every((t) => item.tokens.includes(t))) {
      matches.push(item)
      if (matches.length >= limit) break
    }
  }
  return matches
}
