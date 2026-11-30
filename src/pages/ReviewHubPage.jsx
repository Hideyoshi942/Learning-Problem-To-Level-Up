import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { TRACKS, loadAllFlashcardDecks, loadAllInterviewBanks } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import { isDue, previewIntervals } from '../utils/sm2'
import styles from './ReviewHubPage.module.css'

export default function ReviewHubPage() {
  const [searchParams] = useSearchParams()
  const initialTrack = searchParams.get('track') || 'all'

  const { srsCards, reviewSrsCard } = useLearningStore()
  const [decks, setDecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [trackFilter, setTrackFilter] = useState(initialTrack)
  const [sourceFilter, setSourceFilter] = useState('all')
  const [flipped, setFlipped] = useState(false)
  const [sessionDone, setSessionDone] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([loadAllFlashcardDecks(), loadAllInterviewBanks()]).then(([allDecks, allInterviews]) => {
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
    })
    return () => { active = false }
  }, [])

  const [now] = useState(() => Date.now())

  const dueQueue = useMemo(() => {
    return decks.filter((card) => {
      if (trackFilter !== 'all' && card.trackId !== trackFilter) return false
      if (sourceFilter !== 'all' && card.source !== sourceFilter) return false
      // Quiz & Interview cards only enter review if they were missed / rated <= 2 (registered in srsCards)
      if ((card.source === 'quiz' || card.source === 'interview') && !srsCards[card.id]) return false
      return isDue(srsCards[card.id], now)
    })
  }, [decks, trackFilter, sourceFilter, srsCards, now])

  const currentCard = dueQueue[0] || null
  const intervals = currentCard ? previewIntervals(srsCards[currentCard.id], now) : null

  const handleGrade = (rating) => {
    if (!currentCard) return
    reviewSrsCard(currentCard.id, rating)
    setFlipped(false)
    setSessionDone((c) => c + 1)
  }

  // Keyboard shortcuts: Space to flip, 1-4 to grade
  useEffect(() => {
    const onKey = (e) => {
      if (!currentCard) return
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault()
        handleGrade(Number(e.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1>🧠 Ôn Tập Ngắt Quãng (SRS)</h1>
          <p>Thuật toán SM-2 tự động lên lịch ôn lại khái niệm, câu quiz hay sai và câu phỏng vấn yếu.</p>
        </div>
        <div className={styles.stats}>
          <span>📌 Đến hạn: <strong>{dueQueue.length}</strong></span>
          <span>✅ Đã ôn phiên này: <strong>{sessionDone}</strong></span>
        </div>
      </div>

      <div className={styles.filters}>
        <select id="review-track-filter" name="reviewTrack" aria-label="Lọc theo mảng" className={styles.select} value={trackFilter} onChange={(e) => { setTrackFilter(e.target.value); setFlipped(false) }}>
          <option value="all">Tất cả 6 mảng</option>
          {TRACKS.map((t) => (
            <option key={t.id} value={t.id}>{t.emoji} {t.title}</option>
          ))}
        </select>

        <select id="review-source-filter" name="reviewSource" aria-label="Lọc theo nguồn thẻ" className={styles.select} value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setFlipped(false) }}>
          <option value="all">Mọi nguồn thẻ</option>
          <option value="concept">📖 Khái niệm bài học</option>
          <option value="quiz">❌ Câu Quiz từng sai</option>
          <option value="interview">🎤 Phỏng vấn cần ôn</option>
        </select>
      </div>

      {loading ? (
        <div className={styles.empty}>⏳ Đang tải bộ thẻ ôn tập...</div>
      ) : !currentCard ? (
        <div className={styles.empty}>
          <h2>🎉 Tuyệt vời! Không còn thẻ nào đến hạn ôn tập.</h2>
          <p>Bạn có thể chuyển sang <Link to="/practice" className={styles.link}>Phòng Thực Hành</Link> hoặc <Link to="/interview" className={styles.link}>Luyện Phỏng Vấn</Link>.</p>
        </div>
      ) : (
        <div className={styles.cardWrap}>
          <div className={styles.cardMeta}>
            <span>{currentCard.subtitle}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {currentCard.slug && (
                <Link to={`/track/${currentCard.trackId}/topic/${currentCard.slug}`} className={styles.link}>
                  📖 Xem bài học →
                </Link>
              )}
              <span>{currentCard.levelTag}</span>
            </div>
          </div>

          <div
            className={styles.flashcard}
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setFlipped((f) => !f)}
          >
            <div className={styles.front}>
              <div className={styles.sideLabel}>Mặt trước · Nhấn Space hoặc click để lật</div>
              <h2 className={styles.frontText}>{currentCard.front}</h2>
            </div>

            {flipped && (
              <div className={styles.back}>
                <div className={styles.sideLabel}>Giải thích</div>
                <p className={styles.backText}>{currentCard.back}</p>
                {currentCard.tip && (
                  <div className={styles.tip}>💡 {currentCard.tip}</div>
                )}
                {currentCard.example && (
                  <pre className={styles.example}>{currentCard.example}</pre>
                )}
              </div>
            )}
          </div>

          {!flipped ? (
            <button type="button" className={styles.flipBtn} onClick={() => setFlipped(true)}>
              👁️ Hiện đáp án (Space)
            </button>
          ) : (
            <div className={styles.gradeRow}>
              <button type="button" className={`${styles.gradeBtn} ${styles.g1}`} onClick={() => handleGrade(1)}>
                <strong>1 · Quên</strong>
                <span>{intervals[1]}</span>
              </button>
              <button type="button" className={`${styles.gradeBtn} ${styles.g2}`} onClick={() => handleGrade(2)}>
                <strong>2 · Khó</strong>
                <span>{intervals[2]}</span>
              </button>
              <button type="button" className={`${styles.gradeBtn} ${styles.g3}`} onClick={() => handleGrade(3)}>
                <strong>3 · Tốt</strong>
                <span>{intervals[3]}</span>
              </button>
              <button type="button" className={`${styles.gradeBtn} ${styles.g4}`} onClick={() => handleGrade(4)}>
                <strong>4 · Dễ</strong>
                <span>{intervals[4]}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
