import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  CATALOG,
  TRACKS,
  TRACK_MAP,
  loadAllFlashcardDecks,
  loadAllInterviewBanks,
} from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import { isDue, previewIntervals } from '../utils/sm2'
import Flashcard3D from '../components/Flashcard3D/Flashcard3D'
import styles from './ReviewHubPage.module.css'

const SOURCE_LABELS = {
  concept: '📖 Khái niệm',
  flashcard: '🃏 Flashcard',
  quiz: '❌ Quiz',
  interview: '🎤 Phỏng vấn',
  custom: '✏️ Thẻ tự tạo',
}

function shuffleIds(ids) {
  const arr = [...ids]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function ReviewHubPage() {
  const [searchParams] = useSearchParams()
  const initialTrack = searchParams.get('track') || 'all'
  const initialTopic = searchParams.get('topic') || 'all'
  const initialSource = searchParams.get('source') || 'all'
  const initialMode = searchParams.get('mode') === 'deck' ? 'deck' : 'srs'

  const { srsCards, customFlashcards, reviewSrsCard, enqueueSrsCard } = useLearningStore()
  const [decks, setDecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(initialMode) // 'srs' | 'deck'
  const [trackFilter, setTrackFilter] = useState(initialTrack)
  const [topicFilter, setTopicFilter] = useState(initialTopic)
  const [sourceFilter, setSourceFilter] = useState(initialSource)
  const [flipped, setFlipped] = useState(false)
  const [sessionDone, setSessionDone] = useState(0)
  const [skippedIds, setSkippedIds] = useState([])
  const [liveStatus, setLiveStatus] = useState('')

  // Free Flashcard Deck state
  const [shuffledOrder, setShuffledOrder] = useState(null)
  const [deckIdx, setDeckIdx] = useState(0)
  const [navDir, setNavDir] = useState('next')
  const [swapSides, setSwapSides] = useState(false)
  const [knownIds, setKnownIds] = useState(() => new Set())
  const [reviewIds, setReviewIds] = useState(() => new Set())
  const [onlyMissed, setOnlyMissed] = useState(false)
  const [deckFinished, setDeckFinished] = useState(false)
  const [deckResetTick, setDeckResetTick] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([loadAllFlashcardDecks(), loadAllInterviewBanks()]).then(
      ([allDecks, allInterviews]) => {
        if (!active) return
        const interviewCards = allInterviews.map((q) => ({
          id: `interview:${q.id}`,
          source: 'interview',
          trackId: q.trackId,
          slug: q.topicRef?.slug || '',
          topicTitle: q.role,
          levelTag: q.level,
          front: `${q.questionVi}\n(${q.questionEn})`,
          subtitle: `🎤 ${q.role} · ${q.round}`,
          back: `Key Points:\n- ${q.keyPoints.join('\n- ')}\n\nRed Flags:\n- ${q.redFlags.join('\n- ')}`,
          tip: q.sampleFramework || '',
          example: '',
        }))
        setDecks([...allDecks, ...interviewCards])
        setLoading(false)
      }
    )
    return () => {
      active = false
    }
  }, [])

  const [now] = useState(() => Date.now())

  const availableTopics = useMemo(() => {
    return CATALOG.topics
      .filter((t) => trackFilter === 'all' || t.trackId === trackFilter)
      .sort((a, b) => a.order - b.order)
  }, [trackFilter])

  const allCards = useMemo(() => {
    const customMapped = (customFlashcards || []).map((c) => ({
      ...c,
      source: 'custom',
      subtitle: `✏️ Tự tạo · ${c.topicTitle || c.slug || 'Ghi chú'}`,
      example: '',
    }))
    return [...customMapped, ...decks]
  }, [customFlashcards, decks])

  // Filtered base cards
  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      if (trackFilter !== 'all' && card.trackId !== trackFilter) return false
      if (topicFilter !== 'all' && card.slug !== topicFilter) return false
      if (sourceFilter !== 'all' && card.source !== sourceFilter) return false
      return true
    })
  }, [allCards, trackFilter, topicFilter, sourceFilter])

  // SRS Due Queue (with skipped cards rotated to the back)
  const dueQueue = useMemo(() => {
    const due = filteredCards.filter((card) => {
      if ((card.source === 'quiz' || card.source === 'interview') && !srsCards[card.id]) {
        return false
      }
      return isDue(srsCards[card.id], now)
    })
    if (skippedIds.length === 0) return due
    const skipRank = new Map(skippedIds.map((id, idx) => [id, idx]))
    return [...due].sort((a, b) => {
      const ra = skipRank.has(a.id) ? skipRank.get(a.id) + 1 : 0
      const rb = skipRank.has(b.id) ? skipRank.get(b.id) + 1 : 0
      return ra - rb
    })
  }, [filteredCards, srsCards, now, skippedIds])

  // Free Flashcard Deck active list
  const activeDeck = useMemo(() => {
    const base = onlyMissed
      ? filteredCards.filter((c) => reviewIds.has(c.id))
      : filteredCards
    if (!shuffledOrder) return base
    const map = new Map(base.map((c) => [c.id, c]))
    const ordered = shuffledOrder.map((id) => map.get(id)).filter(Boolean)
    const seen = new Set(ordered.map((c) => c.id))
    for (const c of base) {
      if (!seen.has(c.id)) ordered.push(c)
    }
    return ordered
  }, [filteredCards, onlyMissed, reviewIds, shuffledOrder])

  const safeDeckIdx = Math.min(deckIdx, Math.max(0, activeDeck.length - 1))
  const currentCard =
    mode === 'srs' ? dueQueue[0] || null : activeDeck[safeDeckIdx] || null

  const intervals =
    mode === 'srs' && currentCard
      ? previewIntervals(srsCards[currentCard.id], now)
      : null

  const resetDeckPosition = useCallback(() => {
    setDeckIdx(0)
    setDeckFinished(false)
    setFlipped(false)
    setNavDir('next')
    setDeckResetTick((t) => t + 1)
  }, [])

  const handleGrade = useCallback(
    (rating) => {
      if (!currentCard) return
      reviewSrsCard(currentCard.id, rating)
      setFlipped(false)
      setSessionDone((c) => c + 1)
      setLiveStatus(`Đã chấm thẻ mức ${rating}.`)
    },
    [currentCard, reviewSrsCard]
  )

  const handleSkipSrs = useCallback(() => {
    if (!currentCard || dueQueue.length <= 1) return
    setSkippedIds((prev) => [...prev.filter((id) => id !== currentCard.id), currentCard.id])
    setFlipped(false)
    setLiveStatus('Đã bỏ qua thẻ này xuống cuối phiên.')
  }, [currentCard, dueQueue.length])

  const handleDeckNext = useCallback(() => {
    if (activeDeck.length === 0) return
    setFlipped(false)
    setNavDir('next')
    if (safeDeckIdx >= activeDeck.length - 1) {
      setDeckFinished(true)
    } else {
      setDeckIdx(safeDeckIdx + 1)
    }
  }, [activeDeck.length, safeDeckIdx])

  const handleDeckPrev = useCallback(() => {
    if (safeDeckIdx <= 0) return
    setFlipped(false)
    setNavDir('prev')
    setDeckIdx(safeDeckIdx - 1)
  }, [safeDeckIdx])

  const handleMarkKnown = useCallback(() => {
    if (!currentCard) return
    setKnownIds((prev) => new Set(prev).add(currentCard.id))
    setReviewIds((prev) => {
      const next = new Set(prev)
      next.delete(currentCard.id)
      return next
    })
    setLiveStatus('Đã đánh dấu nhớ.')
    handleDeckNext()
  }, [currentCard, handleDeckNext])

  const handleMarkReview = useCallback(() => {
    if (!currentCard) return
    setReviewIds((prev) => new Set(prev).add(currentCard.id))
    setKnownIds((prev) => {
      const next = new Set(prev)
      next.delete(currentCard.id)
      return next
    })
    enqueueSrsCard(currentCard.id)
    setLiveStatus('Đã đánh dấu cần ôn và thêm vào hàng đợi SRS.')
    handleDeckNext()
  }, [currentCard, enqueueSrsCard, handleDeckNext])

  const handleShuffleDeck = useCallback(() => {
    setShuffledOrder(shuffleIds(filteredCards.map((c) => c.id)))
    resetDeckPosition()
    setLiveStatus('Đã xáo trộn bộ thẻ.')
  }, [filteredCards, resetDeckPosition])

  const handleResetDeck = useCallback(() => {
    setShuffledOrder(null)
    setOnlyMissed(false)
    setKnownIds(new Set())
    setReviewIds(new Set())
    resetDeckPosition()
    setLiveStatus('Đã đặt lại bộ thẻ.')
  }, [resetDeckPosition])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (!currentCard || deckFinished) return
      if (e.target.closest('input, textarea, select')) return

      if (e.code === 'Space') {
        if (e.target.closest('button, a')) return
        e.preventDefault()
        setFlipped((f) => !f)
        return
      }

      if (mode === 'srs') {
        if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault()
          handleGrade(Number(e.key))
        }
      } else {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          handleDeckNext()
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          handleDeckPrev()
        } else if (e.key === 'k' || e.key === 'K') {
          e.preventDefault()
          handleMarkKnown()
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault()
          handleMarkReview()
        } else if (e.key === 's' || e.key === 'S') {
          e.preventDefault()
          handleShuffleDeck()
        }
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [
    currentCard,
    deckFinished,
    mode,
    flipped,
    handleGrade,
    handleDeckNext,
    handleDeckPrev,
    handleMarkKnown,
    handleMarkReview,
    handleShuffleDeck,
  ])

  const currentTrack = currentCard ? TRACK_MAP[currentCard.trackId] : null
  const topicLink =
    currentCard && currentCard.slug
      ? `/track/${currentCard.trackId}/topic/${currentCard.slug}`
      : null

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1>🧠 Flashcard &amp; Ôn Tập Ngắt Quãng (SRS)</h1>
          <p>
            Lật thẻ 3D chuẩn Quizlet/Anki: luyện tự do theo bài học hoặc ôn thông minh với thuật toán SM-2.
          </p>
        </div>
        <div className={styles.stats}>
          <span>
            📌 Đến hạn SRS: <strong>{dueQueue.length}</strong>
          </span>
          <span>
            🃏 Bộ thẻ hiện tại: <strong>{filteredCards.length}</strong>
          </span>
          <span>
            ✅ Đã ôn phiên này: <strong>{sessionDone}</strong>
          </span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className={styles.modeBar}>
        <div className={styles.tablist} role="tablist" aria-label="Chế độ học Flashcard">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'srs'}
            className={styles.tab}
            onClick={() => {
              setMode('srs')
              setFlipped(false)
            }}
          >
            🧠 Ôn SRS (SM-2)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'deck'}
            className={styles.tab}
            onClick={() => {
              setMode('deck')
              setFlipped(false)
              setDeckFinished(false)
            }}
          >
            🃏 Flashcard Tự Do
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <select
          id="review-track-filter"
          name="reviewTrack"
          aria-label="Lọc theo mảng"
          className={styles.select}
          value={trackFilter}
          onChange={(e) => {
            setTrackFilter(e.target.value)
            setTopicFilter('all')
            setShuffledOrder(null)
            resetDeckPosition()
          }}
        >
          <option value="all">Tất cả {TRACKS.length} mảng</option>
          {TRACKS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.emoji} {t.title}
            </option>
          ))}
        </select>

        <select
          id="review-topic-filter"
          name="reviewTopic"
          aria-label="Lọc theo bài học"
          className={styles.select}
          value={topicFilter}
          onChange={(e) => {
            setTopicFilter(e.target.value)
            setShuffledOrder(null)
            resetDeckPosition()
          }}
        >
          <option value="all">Tất cả bài học ({availableTopics.length})</option>
          {availableTopics.map((t) => (
            <option key={t.key} value={t.slug}>
              {t.emoji} {t.title}
            </option>
          ))}
        </select>

        <select
          id="review-source-filter"
          name="reviewSource"
          aria-label="Lọc theo nguồn thẻ"
          className={styles.select}
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value)
            setShuffledOrder(null)
            resetDeckPosition()
          }}
        >
          <option value="all">Mọi nguồn thẻ</option>
          <option value="concept">📖 Khái niệm bài học</option>
          <option value="quiz">❌ Câu Quiz</option>
          <option value="interview">🎤 Phỏng vấn</option>
          <option value="custom">✏️ Thẻ tự tạo ({(customFlashcards || []).length})</option>
        </select>

        {mode === 'deck' && (
          <div className={styles.deckTools}>
            <button
              type="button"
              className={`${styles.toolBtn} ${shuffledOrder ? styles.toolActive : ''}`}
              onClick={handleShuffleDeck}
              title="Xáo trộn thẻ (S)"
            >
              🔀 Xáo trộn
            </button>
            <button
              type="button"
              className={`${styles.toolBtn} ${swapSides ? styles.toolActive : ''}`}
              onClick={() => {
                setSwapSides((s) => !s)
                setFlipped(false)
              }}
              title="Đảo mặt trước/sau"
            >
              ⇄ Đảo mặt
            </button>
            <button
              type="button"
              className={styles.toolBtn}
              onClick={handleResetDeck}
              title="Đặt lại từ đầu"
            >
              ↻ Đặt lại
            </button>
          </div>
        )}
      </div>

      <div className={styles.srOnly} aria-live="polite">
        {liveStatus}
      </div>

      {loading ? (
        <div className={styles.empty}>⏳ Đang tải bộ thẻ ôn tập...</div>
      ) : mode === 'deck' && deckFinished ? (
        <div className={styles.scorecard}>
          <h2>🎉 Hoàn thành bộ {activeDeck.length} Flashcards!</h2>
          <div className={styles.scoreSummary}>
            <span className={styles.knownPill}>✓ Đã nhớ: {knownIds.size}</span>
            <span className={styles.reviewPill}>↻ Cần ôn lại: {reviewIds.size}</span>
          </div>
          <p className={styles.scoreNote}>
            Các thẻ bạn đánh dấu &ldquo;Chưa nhớ&rdquo; đã được tự động thêm vào hàng đợi Ôn SRS (SM-2).
          </p>
          <div className={styles.scoreActions}>
            {reviewIds.size > 0 && (
              <button
                type="button"
                className={styles.flipBtn}
                onClick={() => {
                  setOnlyMissed(true)
                  setShuffledOrder(null)
                  resetDeckPosition()
                }}
              >
                🔁 Ôn lại {reviewIds.size} thẻ chưa nhớ
              </button>
            )}
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setOnlyMissed(false)
                handleShuffleDeck()
              }}
            >
              🔀 Xáo trộn &amp; học lại
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setMode('srs')
                setFlipped(false)
              }}
            >
              🧠 Chuyển sang Ôn SRS
            </button>
          </div>
        </div>
      ) : !currentCard ? (
        <div className={styles.empty}>
          <h2>
            {mode === 'srs'
              ? '🎉 Tuyệt vời! Không còn thẻ SRS nào đến hạn.'
              : '📭 Không tìm thấy thẻ nào khớp bộ lọc hiện tại.'}
          </h2>
          <p>
            {mode === 'srs' ? (
              <>
                Bạn có thể chuyển sang{' '}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => setMode('deck')}
                >
                  🃏 Flashcard Tự Do
                </button>{' '}
                để ôn toàn bộ {filteredCards.length} thẻ, hoặc sang{' '}
                <Link to="/practice" className={styles.link}>
                  Phòng Thực Hành
                </Link>
                .
              </>
            ) : (
              'Hãy thử chọn "Tất cả bài học" hoặc đổi nguồn thẻ.'
            )}
          </p>
        </div>
      ) : (
        <div className={styles.cardWrap}>
          {mode === 'deck' && (
            <div className={styles.progressRow}>
              <div className={styles.progressInfo}>
                <span>
                  Thẻ <strong>{safeDeckIdx + 1}</strong> / {activeDeck.length}
                  {onlyMissed ? ' (Chỉ thẻ chưa nhớ)' : ''}
                </span>
                <div className={styles.progressCounters}>
                  <span className={styles.knownPill}>✓ {knownIds.size}</span>
                  <span className={styles.reviewPill}>↻ {reviewIds.size}</span>
                </div>
              </div>
              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${Math.round(((safeDeckIdx + 1) / activeDeck.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          <Flashcard3D
            key={`${mode}:${currentCard.id}:${deckResetTick}`}
            card={currentCard}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            accentColor={currentTrack?.color}
            trackLabel={
              currentTrack ? `${currentTrack.emoji} ${currentTrack.shortTitle}` : ''
            }
            sourceLabel={SOURCE_LABELS[currentCard.source] || currentCard.source}
            topicLink={topicLink}
            deckDepth={
              mode === 'srs'
                ? Math.max(0, dueQueue.length - 1)
                : Math.max(0, activeDeck.length - safeDeckIdx - 1)
            }
            direction={mode === 'srs' ? 'next' : navDir}
            swapSides={mode === 'deck' && swapSides}
          />

          {mode === 'srs' ? (
            !flipped ? (
              <div className={styles.srsPromptActions}>
                <button
                  type="button"
                  className={styles.flipBtn}
                  onClick={() => setFlipped(true)}
                >
                  🔄 Lật xem đáp án (Space)
                </button>
                {dueQueue.length > 1 && (
                  <button
                    type="button"
                    className={styles.skipBtn}
                    onClick={handleSkipSrs}
                  >
                    Bỏ qua →
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.gradeRow}>
                <button
                  type="button"
                  className={`${styles.gradeBtn} ${styles.g1}`}
                  onClick={() => handleGrade(1)}
                >
                  <strong>1 · Quên</strong>
                  <span>{intervals[1]}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.gradeBtn} ${styles.g2}`}
                  onClick={() => handleGrade(2)}
                >
                  <strong>2 · Khó</strong>
                  <span>{intervals[2]}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.gradeBtn} ${styles.g3}`}
                  onClick={() => handleGrade(3)}
                >
                  <strong>3 · Tốt</strong>
                  <span>{intervals[3]}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.gradeBtn} ${styles.g4}`}
                  onClick={() => handleGrade(4)}
                >
                  <strong>4 · Dễ</strong>
                  <span>{intervals[4]}</span>
                </button>
              </div>
            )
          ) : (
            <div className={styles.deckControls}>
              <div className={styles.deckNavRow}>
                <button
                  type="button"
                  className={styles.navBtn}
                  disabled={safeDeckIdx === 0}
                  onClick={handleDeckPrev}
                >
                  ← Trước
                </button>
                <button
                  type="button"
                  className={styles.flipBtn}
                  onClick={() => setFlipped((f) => !f)}
                >
                  🔄 {flipped ? 'Lật mặt trước' : 'Lật xem đáp án'} (Space)
                </button>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={handleDeckNext}
                >
                  {safeDeckIdx >= activeDeck.length - 1 ? '🎉 Hoàn thành' : 'Sau →'}
                </button>
              </div>

              <div className={styles.assessRow}>
                <button
                  type="button"
                  className={`${styles.assessBtn} ${styles.assessReview}`}
                  onClick={handleMarkReview}
                >
                  ↻ Chưa nhớ · Đẩy vào SRS (R)
                </button>
                <button
                  type="button"
                  className={`${styles.assessBtn} ${styles.assessKnown}`}
                  onClick={handleMarkKnown}
                >
                  ✓ Đã nhớ (K)
                </button>
              </div>
            </div>
          )}

          <div className={styles.shortcutHint}>
            {mode === 'srs'
              ? 'Phím tắt: Space để lật thẻ · 1–4 để chấm điểm SM-2'
              : 'Phím tắt: Space lật thẻ · ←/→ chuyển thẻ · K đã nhớ · R cần ôn (SRS) · S xáo trộn'}
          </div>
        </div>
      )}
    </div>
  )
}
