import { useParams, Navigate, Link } from 'react-router-dom'
import { getTrack, getTopicsInTrack, getTopicsInStage, hasDeepLesson } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import styles from './LevelPage.module.css'

export default function TrackPage() {
  const { trackId } = useParams()
  const track = getTrack(trackId)
  const { isTopicDone, countDoneInTrack } = useLearningStore()

  if (!track) return <Navigate to="/" replace />

  const allTopics = getTopicsInTrack(track.id)
  const done = countDoneInTrack(track.id)
  const pct = allTopics.length ? Math.round((done / allTopics.length) * 100) : 0

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header} style={{ '--level-color': track.color }}>
        <div className={styles.headerLeft}>
          <div className={styles.levelBadge}>{track.roleLabel}</div>
          <h1 className={styles.title}>{track.emoji} {track.title}</h1>
          <p className={styles.desc}>{track.description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            <Link
              to={`/review?track=${track.id}`}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              🧠 Ôn Flashcards mảng này
            </Link>
            <Link
              to={`/interview?track=${track.id}`}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              🎤 Luyện phỏng vấn mảng này
            </Link>
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.circleProgress}>
            <svg viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
              <circle
                cx="30" cy="30" r="24" fill="none"
                stroke={track.color}
                strokeWidth="4"
                strokeDasharray={`${pct * 1.508} 150.8`}
                strokeLinecap="round"
                transform="rotate(-90 30 30)"
              />
            </svg>
            <span className={styles.circleText}>{pct}%</span>
          </div>
          <span className={styles.doneText}>{done}/{allTopics.length}</span>
        </div>
      </div>

      {track.stages.map((stage) => {
        const stageTopics = getTopicsInStage(track.id, stage.id)
        return (
          <section key={stage.id} style={{ marginTop: 26 }}>
            <div style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>{stage.title}</h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{stage.description}</p>
            </div>

            <div className={styles.topicsGrid}>
              {stageTopics.map((topic, i) => {
                const topicDone = isTopicDone(track.id, topic.slug)
                return (
                  <Link
                    key={topic.slug}
                    to={`/track/${track.id}/topic/${topic.slug}`}
                    className={`${styles.topicCard} ${topicDone ? styles.done : ''}`}
                    style={{ '--level-color': track.color, animationDelay: `${i * 40}ms` }}
                  >
                    <div className={styles.topicHeader}>
                      <span className={styles.orderBadge} style={{ color: track.color }}>
                        {String(topic.order).padStart(2, '0')}
                      </span>
                      <span className={styles.topicEmoji}>{topic.emoji}</span>
                      {topicDone && <span className={styles.doneCheck}>✓</span>}
                    </div>
                    <h3 className={styles.topicTitle}>{topic.title}</h3>
                    <p className={styles.topicDesc}>{topic.description?.slice(0, 96)}…</p>
                    <div className={styles.topicMeta}>
                      {hasDeepLesson(track.id, topic.slug) && <span className={styles.demoCount}>📘 Giáo trình sâu</span>}
                      <span className={styles.conceptCount}>{topic.conceptCount ?? topic.conceptNames?.length ?? 0} khái niệm</span>
                      {topic.demoCount > 0 && <span className={styles.demoCount}>{topic.demoCount} demo</span>}
                      <span className={styles.goLink}>Học ngay →</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
