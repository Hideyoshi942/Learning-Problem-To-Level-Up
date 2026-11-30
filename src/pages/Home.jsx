import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TRACKS, CATALOG, TOTAL_TOPICS, TOTAL_INTERVIEWS, TOTAL_PRACTICE } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import { isDue } from '../utils/sm2'
import styles from './Home.module.css'

export default function Home() {
  const {
    completedTopics,
    solvedExercises,
    srsCards,
    interviewHistory,
    studyStreak,
    countDoneInTrack,
  } = useLearningStore()

  const done = completedTopics.length
  const pct = TOTAL_TOPICS ? Math.round((done / TOTAL_TOPICS) * 100) : 0
  const [now] = useState(() => Date.now())
  const dueCount = Object.values(srsCards || {}).filter((s) => isDue(s, now)).length

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.hero}>
        <div className={styles.heroTag}>⚡ LevelUp Academy · Offline-First PWA</div>
        <h1 className={styles.heroTitle}>
          Kho Học Thuật Toàn Diện<br />
          <span className="gradient-text">Backend → Architect → PM &amp; AI</span>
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

      {/* 6 Career Tracks */}
      <div className={styles.sectionHead}>
        <h2>🧭 6 Mảng Kiến Thức Theo Lộ Trình</h2>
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
