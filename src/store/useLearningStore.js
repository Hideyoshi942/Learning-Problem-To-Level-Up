import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createCardState, reviewCard } from '../utils/sm2'
import { LEGACY_STORAGE_KEY, migrateLegacyProgress } from '../utils/migration'
import { mergeLearningData } from '../utils/backup'

export const STORE_STORAGE_KEY = 'levelup-academy-v2'

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function yesterdayIsoDate() {
  return new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

const INITIAL_DATA = {
  completedTopics: [],
  solvedExercises: [],
  quizScores: {},
  srsCards: {},
  practiceDrafts: {},
  interviewNotes: {},
  interviewHistory: [],
  bookmarks: [],
  studyStreak: { current: 0, longest: 0, lastDate: null },
  studyActivityLog: {},
  theme: 'dark',
  fontScale: 'md',
  preferredCodeLang: 'java',
  activeGoal: 'backend',
  topicNotes: {},
  customFlashcards: [],
  legacyMigrated: false,
}

function readLegacyTopicsFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return []
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    return migrateLegacyProgress(raw)
  } catch {
    return []
  }
}

const useLearningStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,

      setPreferredCodeLang(lang) {
        set({ preferredCodeLang: lang === 'javascript' ? 'javascript' : 'java' })
      },

      setActiveGoal(goalId) {
        set({ activeGoal: goalId || 'backend' })
      },

      toggleTheme() {
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }))
      },

      cycleFontScale() {
        set((state) => {
          const order = ['sm', 'md', 'lg']
          const idx = order.indexOf(state.fontScale || 'md')
          return { fontScale: order[(idx + 1) % order.length] }
        })
      },

      saveTopicNote(topicKey, text) {
        const val = String(text ?? '')
        set((state) => {
          const nextNotes = { ...(state.topicNotes || {}) }
          if (val.trim() === '') {
            delete nextNotes[topicKey]
          } else {
            nextNotes[topicKey] = { text: val, updatedAt: Date.now() }
          }
          return { topicNotes: nextNotes }
        })
        if (val.trim() !== '') {
          get().recordStudyActivity()
        }
      },

      addCustomFlashcard({ trackId, slug, topicTitle, front, back, tip }) {
        const cleanFront = String(front || '').trim()
        const cleanBack = String(back || '').trim()
        if (!cleanFront || !cleanBack) return null
        const now = Date.now()
        const card = {
          id: `custom:${now}:${Math.random().toString(36).slice(2, 7)}`,
          source: 'custom',
          trackId: trackId || 'backend',
          slug: slug || '',
          topicTitle: topicTitle || '',
          front: cleanFront,
          back: cleanBack,
          tip: String(tip || '').trim(),
          createdAt: now,
        }
        set((state) => ({
          customFlashcards: [card, ...(state.customFlashcards || [])],
          srsCards: {
            ...(state.srsCards || {}),
            [card.id]: createCardState(now),
          },
        }))
        get().recordStudyActivity()
        return card
      },

      deleteCustomFlashcard(cardId) {
        set((state) => {
          const nextSrs = { ...(state.srsCards || {}) }
          delete nextSrs[cardId]
          return {
            customFlashcards: (state.customFlashcards || []).filter((c) => c.id !== cardId),
            srsCards: nextSrs,
          }
        })
      },

      recordStudyActivity() {
        const today = todayIsoDate()
        const yesterday = yesterdayIsoDate()
        set((state) => {
          const s = state.studyStreak || { current: 0, longest: 0, lastDate: null }
          const nextLog = {
            ...(state.studyActivityLog || {}),
            [today]: ((state.studyActivityLog && state.studyActivityLog[today]) || 0) + 1,
          }
          if (s.lastDate === today) {
            return { studyActivityLog: nextLog }
          }
          const nextCurrent = s.lastDate === yesterday ? (s.current || 0) + 1 : 1
          return {
            studyActivityLog: nextLog,
            studyStreak: {
              current: nextCurrent,
              longest: Math.max(s.longest || 0, nextCurrent),
              lastDate: today,
            },
          }
        })
      },

      toggleTopicDone(trackId, slug) {
        const key = `${trackId}:${slug}`
        set((state) => {
          const exists = state.completedTopics.includes(key)
          const completedTopics = exists
            ? state.completedTopics.filter((k) => k !== key)
            : [...state.completedTopics, key]
          return { completedTopics }
        })
        get().recordStudyActivity()
      },

      markTopicDone(trackId, slug) {
        const key = `${trackId}:${slug}`
        set((state) => {
          if (state.completedTopics.includes(key)) return state
          return { completedTopics: [...state.completedTopics, key] }
        })
        get().recordStudyActivity()
      },

      isTopicDone(trackId, slug) {
        return get().completedTopics.includes(`${trackId}:${slug}`)
      },

      countDoneInTrack(trackId) {
        const prefix = `${trackId}:`
        return get().completedTopics.filter((k) => k.startsWith(prefix)).length
      },

      countDoneInStage(trackId, slugs) {
        const completed = new Set(get().completedTopics)
        return slugs.reduce((acc, s) => acc + (completed.has(`${trackId}:${s}`) ? 1 : 0), 0)
      },

      totalDone() {
        return get().completedTopics.length
      },

      markExerciseSolved(exerciseKey) {
        set((state) => {
          if (state.solvedExercises.includes(exerciseKey)) return state
          return { solvedExercises: [...state.solvedExercises, exerciseKey] }
        })
        get().recordStudyActivity()
      },

      isExerciseSolved(exerciseKey) {
        return get().solvedExercises.includes(exerciseKey)
      },

      recordQuizResult(topicKey, score, total, wrongIndices = []) {
        const pct = total > 0 ? Math.round((score / total) * 100) : 0
        const now = Date.now()
        set((state) => {
          const prev = state.quizScores[topicKey]
          const bestScore = prev ? Math.max(prev.bestScore ?? 0, pct) : pct
          const nextSrs = { ...state.srsCards }
          for (const qi of wrongIndices) {
            const cardId = `quiz:${topicKey}:${qi}`
            if (!nextSrs[cardId]) {
              nextSrs[cardId] = createCardState(now)
            } else {
              nextSrs[cardId] = { ...nextSrs[cardId], dueAt: now }
            }
          }
          const completedTopics =
            pct >= 70 && !state.completedTopics.includes(topicKey)
              ? [...state.completedTopics, topicKey]
              : state.completedTopics

          return {
            completedTopics,
            srsCards: nextSrs,
            quizScores: {
              ...state.quizScores,
              [topicKey]: {
                bestScore,
                lastScore: pct,
                attempts: (prev?.attempts ?? 0) + 1,
                wrongIndices,
                updatedAt: now,
              },
            },
          }
        })
        get().recordStudyActivity()
      },

      enqueueSrsCard(cardId) {
        const now = Date.now()
        set((state) => {
          const existing = state.srsCards[cardId]
          return {
            srsCards: {
              ...state.srsCards,
              [cardId]: existing ? { ...existing, dueAt: now } : createCardState(now),
            },
          }
        })
      },

      reviewSrsCard(cardId, rating) {
        const now = Date.now()
        set((state) => ({
          srsCards: {
            ...state.srsCards,
            [cardId]: reviewCard(state.srsCards[cardId], rating, now),
          },
        }))
        get().recordStudyActivity()
      },

      savePracticeDraft(draftKey, patch) {
        set((state) => ({
          practiceDrafts: {
            ...state.practiceDrafts,
            [draftKey]: {
              ...(state.practiceDrafts[draftKey] || {}),
              ...patch,
              updatedAt: Date.now(),
            },
          },
        }))
      },

      saveInterviewNote(questionId, draft, rating) {
        const now = Date.now()
        set((state) => {
          const nextSrs = { ...state.srsCards }
          if (rating != null && rating <= 2) {
            const cardId = `interview:${questionId}`
            nextSrs[cardId] = nextSrs[cardId]
              ? { ...nextSrs[cardId], dueAt: now }
              : createCardState(now)
          }
          return {
            srsCards: nextSrs,
            interviewNotes: {
              ...state.interviewNotes,
              [questionId]: {
                draft: draft ?? state.interviewNotes[questionId]?.draft ?? '',
                rating: rating ?? state.interviewNotes[questionId]?.rating ?? null,
                updatedAt: now,
              },
            },
          }
        })
        get().recordStudyActivity()
      },

      recordMockSession(session) {
        set((state) => ({
          interviewHistory: [session, ...state.interviewHistory].slice(0, 50),
        }))
        get().recordStudyActivity()
      },

      toggleBookmark(itemKey) {
        set((state) => {
          const exists = state.bookmarks.includes(itemKey)
          return {
            bookmarks: exists
              ? state.bookmarks.filter((b) => b !== itemKey)
              : [...state.bookmarks, itemKey],
          }
        })
      },

      isBookmarked(itemKey) {
        return get().bookmarks.includes(itemKey)
      },

      importBackup(incomingData, mode = 'merge') {
        if (mode === 'replace') {
          set({
            ...INITIAL_DATA,
            ...incomingData,
            legacyMigrated: true,
          })
          return
        }
        const merged = mergeLearningData(get(), incomingData)
        set({
          ...merged,
          legacyMigrated: true,
        })
      },

      resetAllProgress() {
        set({
          ...INITIAL_DATA,
          legacyMigrated: true,
        })
      },
    }),
    {
      name: STORE_STORAGE_KEY,
      partialize: (state) => ({
        completedTopics: state.completedTopics,
        solvedExercises: state.solvedExercises,
        quizScores: state.quizScores,
        srsCards: state.srsCards,
        practiceDrafts: state.practiceDrafts,
        interviewNotes: state.interviewNotes,
        interviewHistory: state.interviewHistory,
        bookmarks: state.bookmarks,
        studyStreak: state.studyStreak,
        studyActivityLog: state.studyActivityLog,
        theme: state.theme,
        fontScale: state.fontScale,
        preferredCodeLang: state.preferredCodeLang,
        activeGoal: state.activeGoal,
        topicNotes: state.topicNotes,
        customFlashcards: state.customFlashcards,
        legacyMigrated: state.legacyMigrated,
      }),
      merge: (persisted, current) => {
        const p = persisted || {}
        let completedTopics = Array.isArray(p.completedTopics) ? p.completedTopics : []
        let legacyMigrated = Boolean(p.legacyMigrated)

        if (!legacyMigrated) {
          const legacyTopics = readLegacyTopicsFromStorage()
          if (legacyTopics.length > 0) {
            completedTopics = Array.from(new Set([...completedTopics, ...legacyTopics]))
          }
          legacyMigrated = true
        }

        return {
          ...current,
          ...p,
          completedTopics,
          solvedExercises: Array.isArray(p.solvedExercises) ? p.solvedExercises : [],
          quizScores: p.quizScores && typeof p.quizScores === 'object' ? p.quizScores : {},
          srsCards: p.srsCards && typeof p.srsCards === 'object' ? p.srsCards : {},
          practiceDrafts: p.practiceDrafts && typeof p.practiceDrafts === 'object' ? p.practiceDrafts : {},
          interviewNotes: p.interviewNotes && typeof p.interviewNotes === 'object' ? p.interviewNotes : {},
          interviewHistory: Array.isArray(p.interviewHistory) ? p.interviewHistory : [],
          bookmarks: Array.isArray(p.bookmarks) ? p.bookmarks : [],
          studyStreak: p.studyStreak && typeof p.studyStreak === 'object'
            ? p.studyStreak
            : INITIAL_DATA.studyStreak,
          studyActivityLog: p.studyActivityLog && typeof p.studyActivityLog === 'object'
            ? p.studyActivityLog
            : {},
          theme: p.theme === 'light' ? 'light' : 'dark',
          fontScale: ['sm', 'md', 'lg'].includes(p.fontScale) ? p.fontScale : 'md',
          activeGoal: typeof p.activeGoal === 'string' ? p.activeGoal : INITIAL_DATA.activeGoal,
          topicNotes: p.topicNotes && typeof p.topicNotes === 'object' ? p.topicNotes : {},
          customFlashcards: Array.isArray(p.customFlashcards) ? p.customFlashcards : [],
          legacyMigrated,
        }
      },
    }
  )
)

export default useLearningStore
