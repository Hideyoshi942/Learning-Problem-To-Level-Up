import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TRACKS, CATALOG, TOTAL_TOPICS, TOTAL_INTERVIEWS, TOTAL_PRACTICE } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import { isDue } from '../utils/sm2'
import StudyAnalyticsPanel from '../components/Analytics/StudyAnalyticsPanel'
import styles from './Home.module.css'

const STUDY_GOALS = [
  { id: 'backend', label: '⚙️ Backend' },
  { id: 'java-mastery', label: '☕ Java Mastery' },
  { id: 'spring-boot', label: '🌱 Spring Boot' },
  { id: 'software-engineering', label: '💻 SWE & DSA' },
  { id: 'solution-architect', label: '🏛️ Architect' },
  { id: 'ai-engineering', label: '🤖 AI Engineer' },
  { id: 'ai-security', label: '🛡️ AI Security' },
  { id: 'product-management', label: '🎯 Product' },
  { id: 'kubernetes-openshift', label: '☸️ K8s & OpenShift' },
  { id: 'all', label: '🧭 Tất cả' },
]

export default function Home() {
  const {
    completedTopics,
    solvedExercises,
    srsCards,
    interviewHistory,
    studyStreak,
    countDoneInTrack,
    activeGoal,
    setActiveGoal,
    customFlashcards,
  } = useLearningStore()

  const done = completedTopics.length
  const pct = TOTAL_TOPICS ? Math.round((done / TOTAL_TOPICS) * 100) : 0
  const [now] = useState(() => Date.now())
  const dueCount = Object.values(srsCards || {}).filter((s) => isDue(s, now)).length

  const goalId = activeGoal || 'backend'
  const completedSet = useMemo(() => new Set(completedTopics || []), [completedTopics])
  const solvedSet = useMemo(() => new Set(solvedExercises || []), [solvedExercises])

  const goalTopics = useMemo(() => {
    const list = CATALOG.topics.filter((t) => goalId === 'all' || t.trackId === goalId)
    return [...list].sort((a, b) => a.order - b.order)
  }, [goalId])

  const goalDoneCount = useMemo(
    () => goalTopics.filter((t) => completedSet.has(t.key)).length,
    [goalTopics, completedSet]
  )
  const goalPct = goalTopics.length ? Math.round((goalDoneCount / goalTopics.length) * 100) : 0

  const nextTopic = useMemo(
    () => goalTopics.find((t) => !completedSet.has(t.key)) || null,
    [goalTopics, completedSet]
  )

  const goalDueCount = useMemo(() => {
    if (goalId === 'all') return dueCount
    const customTrackMap = new Map((customFlashcards || []).map((c) => [c.id, c.trackId]))
    return Object.entries(srsCards || {}).filter(([cardId, state]) => {
      if (!isDue(state, now)) return false
      if (customTrackMap.has(cardId)) return customTrackMap.get(cardId) === goalId
      return cardId.includes(`:${goalId}:`)
    }).length
  }, [goalId, dueCount, srsCards, customFlashcards, now])

  const nextPractice = useMemo(() => {
    const pool = CATALOG.practiceItems.filter((item) => goalId === 'all' || item.trackId === goalId)
    return pool.find((item) => !solvedSet.has(item.id)) || pool[0] || null
  }, [goalId, solvedSet])

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.hero}>
        <div className={styles.heroTag}>⚡ LevelUp Academy · Offline-First PWA</div>
        <h1 className={styles.heroTitle}>
          Kho Học Thuật Toàn Diện<br />
          <span className="gradient-text">Java · Spring Boot · K8s &amp; OpenShift · Backend · AI</span>
        </h1>
        <p className={styles.heroDesc}>
          {TOTAL_TOPICS} chủ đề chuyên sâu, {TOTAL_PRACTICE} bài thực hành tương tác, {TOTAL_INTERVIEWS} câu hỏi phỏng vấn song ngữ Việt–Anh
          và hệ thống ôn tập ngắt quãng SRS — hoạt động 100% offline.
        </p>

        {/* Daily Study Pulse */}
        <div className={styles.pulseGrid}>
          <div className={styles.pulseCard}>
            <span className={styles.pulseNum}>{dueCount}</span>
            <span className={styles.pulseLabel}>Thẻ SRS cần ôn</span>
          </div>
          <div className={styles.pulseCard}>
            <span className={styles.pulseNum}>{studyStreak?.current || 0} ngày</span>
            <span className={styles.pulseLabel}>Chuỗi học liên tục</span>
          </div>
          <div className={styles.pulseCard}>
            <span className={styles.pulseNum}>{done}/{TOTAL_TOPICS}</span>
            <span className={styles.pulseLabel}>Bài học hoàn thành ({pct}%)</span>
          </div>
          <div className={styles.pulseCard}>
            <span className={styles.pulseNum}>{solvedExercises.length}/{TOTAL_PRACTICE}</span>
            <span className={styles.pulseLabel}>Bài thực hành đã giải</span>
          </div>
          <div className={styles.pulseCard}>
            <span className={styles.pulseNum}>{interviewHistory.length}</span>
            <span className={styles.pulseLabel}>Buổi Mock Interview</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.quickActions}>
          <Link to="/learn" className={styles.qaPrimary}>📚 Khám phá Kho Kiến Thức</Link>
          <Link to="/review" className={styles.qaSecondary}>
            🧠 Ôn Tập SRS {dueCount > 0 ? `(${dueCount} thẻ)` : ''}
          </Link>
          <Link to="/practice" className={styles.qaSecondary}>💻 Phòng Thực Hành</Link>
          <Link to="/interview" className={styles.qaSecondary}>🎤 Luyện Phỏng Vấn</Link>
        </div>
      </div>

      {/* Daily Mission */}
      <section className={styles.missionBox} aria-label="Kế hoạch học hôm nay">
        <div className={styles.missionHead}>
          <div>
            <h2 className={styles.missionTitle}>🎯 Kế Hoạch Học Hôm Nay</h2>
            <p className={styles.missionSub}>
              Chọn mục tiêu nghề nghiệp để hệ thống gợi ý đúng 3 việc cần làm ngay hôm nay ({goalDoneCount}/{goalTopics.length} bài · {goalPct}%).
            </p>
          </div>
          <div className={styles.goalTabs} role="tablist" aria-label="Mục tiêu học tập">
            {STUDY_GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={goalId === g.id}
                className={styles.goalTab}
                onClick={() => setActiveGoal(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.missionProgressTrack} aria-hidden="true">
          <div className={styles.missionProgressFill} style={{ width: `${goalPct}%` }} />
        </div>

        <div className={styles.missionGrid}>
          <div className={styles.missionCard}>
            <span className={styles.missionTag}>1 · Bài học tiếp theo</span>
            {nextTopic ? (
              <>
                <h3 className={styles.missionCardTitle}>
                  {nextTopic.emoji} {nextTopic.title}
                </h3>
                <p className={styles.missionCardDesc}>
                  {nextTopic.levelTag} · {nextTopic.conceptCount} khái niệm cốt lõi
                </p>
                <Link
                  to={`/track/${nextTopic.trackId}/topic/${nextTopic.slug}`}
                  className={styles.missionBtnPrimary}
                >
                  ▶ Học bài này →
                </Link>
              </>
            ) : (
              <>
                <h3 className={styles.missionCardTitle}>🎉 Đã hoàn thành 100%!</h3>
                <p className={styles.missionCardDesc}>
                  Bạn đã học hết toàn bộ bài trong mục tiêu này. Hãy ôn lại SRS hoặc làm Mock Interview.
                </p>
                <Link to={`/review?track=${goalId}&mode=deck`} className={styles.missionBtnPrimary}>
                  🃏 Ôn tổng hợp →
                </Link>
              </>
            )}
          </div>

          <div className={styles.missionCard}>
            <span className={styles.missionTag}>2 · Ôn trí nhớ SRS</span>
            <h3 className={styles.missionCardTitle}>
              {goalDueCount > 0 ? `${goalDueCount} thẻ đến hạn ôn` : 'Không có thẻ quá hạn'}
            </h3>
            <p className={styles.missionCardDesc}>
              {goalDueCount > 0
                ? 'Ôn 5–10 phút theo thuật toán SM-2 để giữ kiến thức dài hạn.'
                : 'Bạn có thể luyện bộ Flashcard Tự Do để củng cố phản xạ.'}
            </p>
            <Link
              to={goalDueCount > 0 ? `/review?track=${goalId}` : `/review?track=${goalId}&mode=deck`}
              className={styles.missionBtn}
            >
              {goalDueCount > 0 ? `🧠 Ôn ${goalDueCount} thẻ ngay →` : '🃏 Mở Flashcard Tự Do →'}
            </Link>
          </div>

          <div className={styles.missionCard}>
            <span className={styles.missionTag}>3 · Thực hành &amp; Phỏng vấn</span>
            <h3 className={styles.missionCardTitle}>
              {nextPractice ? nextPractice.title : 'Phòng Thực Hành & Mock'}
            </h3>
            <p className={styles.missionCardDesc}>
              {nextPractice
                ? `${nextPractice.levelTag} · Thực chiến Java/JS & System Design`
                : 'Luyện giải bài tập và trả lời phỏng vấn song ngữ.'}
            </p>
            <div className={styles.missionBtnRow}>
              <Link to={`/practice?track=${goalId}`} className={styles.missionBtn}>
                💻 Mở bài Lab →
              </Link>
              <Link to={`/interview?track=${goalId}`} className={styles.missionLinkSub}>
                🎤 Phỏng vấn
              </Link>
            </div>
          </div>
        </div>
      </section>

      <StudyAnalyticsPanel />

      {/* Career Tracks */}
      <div className={styles.sectionHead}>
        <h2>🧭 {TRACKS.length} Mảng Kiến Thức Theo Lộ Trình</h2>
        <Link to="/roadmap" className={styles.seeAll}>Xem Lộ Trình Nghề Nghiệp →</Link>
      </div>

      <div className={styles.levelsGrid}>
        {TRACKS.map((track) => {
          const summary = CATALOG.trackSummaries.find((s) => s.id === track.id)
          const total = summary?.topicCount ?? 0
          const trackDone = countDoneInTrack(track.id)
          const trackPct = total ? Math.round((trackDone / total) * 100) : 0

          return (
            <Link
              key={track.id}
              to={`/track/${track.id}`}
              className={styles.levelCard}
              style={{ '--level-color': track.color }}
            >
              <div className={styles.levelCardHeader}>
                <span className={styles.levelEmoji}>{track.emoji}</span>
                <div className={styles.levelMeta}>
                  <span className={styles.levelNum}>{track.roleLabel}</span>
                  <span className={styles.levelBadge}>{total} bài · {summary?.interviewCount ?? 0} câu PV</span>
                </div>
                <span className={styles.levelPct}>{trackPct}%</span>
              </div>

              <h3 className={styles.levelTitle}>{track.title}</h3>
              <p className={styles.levelDesc}>{track.description}</p>

              <div className={styles.levelTopics}>
                {track.stages.map((st) => (
                  <span key={st.id} className={styles.topicChip}>{st.title}</span>
                ))}
              </div>

              <div className={styles.levelProgress}>
                <div
                  className={styles.levelProgressFill}
                  style={{ width: `${trackPct}%`, background: track.color }}
                />
              </div>

              <div className={styles.cardFooter}>
                <span className={styles.progressLabel}>{trackDone}/{total} hoàn thành</span>
                <span className={styles.goBtn}>Vào học →</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
