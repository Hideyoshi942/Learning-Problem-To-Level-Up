import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CATALOG } from '../../data/registry'
import useLearningStore from '../../store/useLearningStore'
import { buildHeatmapDays, computeWeakTopics } from '../../utils/analytics'
import styles from './StudyAnalyticsPanel.module.css'

export default function StudyAnalyticsPanel() {
  const { studyActivityLog, studyStreak, quizScores, srsCards } = useLearningStore()

  const heatmapDays = useMemo(
    () => buildHeatmapDays(studyActivityLog, 91),
    [studyActivityLog]
  )

  const totalActions = useMemo(
    () => heatmapDays.reduce((sum, d) => sum + d.count, 0),
    [heatmapDays]
  )

  const weakTopics = useMemo(
    () => computeWeakTopics(quizScores, srsCards, CATALOG.topics, 5),
    [quizScores, srsCards]
  )

  return (
    <section className={styles.grid} aria-label="Thống kê học tập và điểm yếu">
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2>🗓️ Nhịp Học 90 Ngày</h2>
          <span className={styles.meta}>
            {totalActions} lượt · Kỷ lục {studyStreak?.longest || 0} ngày
          </span>
        </div>

        <div className={styles.heatmapWrap}>
          <div className={styles.heatmapGrid} role="img" aria-label="Biểu đồ hoạt động học tập 90 ngày">
            {heatmapDays.map((d) => (
              <span
                key={d.date}
                className={`${styles.cell} ${styles[`lvl${d.level}`]}`}
                title={`${d.date}: ${d.count} hoạt động`}
              />
            ))}
          </div>
          <div className={styles.legend}>
            <span>Ít</span>
            <span className={`${styles.cell} ${styles.lvl0}`} />
            <span className={`${styles.cell} ${styles.lvl1}`} />
            <span className={`${styles.cell} ${styles.lvl2}`} />
            <span className={`${styles.cell} ${styles.lvl3}`} />
            <span className={`${styles.cell} ${styles.lvl4}`} />
            <span>Nhiều</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2>🎯 Bản Đồ Điểm Yếu</h2>
          <span className={styles.meta}>Top chủ đề cần củng cố</span>
        </div>

        {weakTopics.length === 0 ? (
          <div className={styles.emptyWeak}>
            ✨ Chưa phát hiện điểm yếu nào! Hãy làm thêm Quiz hoặc ôn thẻ SRS để hệ thống tự động nhận diện chủ đề cần ôn lại.
          </div>
        ) : (
          <ul className={styles.weakList}>
            {weakTopics.map(({ topic, reasons }) => (
              <li key={topic.key} className={styles.weakItem}>
                <div className={styles.weakInfo}>
                  <strong>
                    {topic.emoji} {topic.title}
                  </strong>
                  <span className={styles.weakReason}>{reasons.join(' · ')}</span>
                </div>
                <div className={styles.weakActions}>
                  <Link
                    to={`/track/${topic.trackId}/topic/${topic.slug}`}
                    className={styles.weakLink}
                  >
                    📘 Xem lại
                  </Link>
                  <Link
                    to={`/review?track=${topic.trackId}&topic=${topic.slug}`}
                    className={styles.weakLink}
                  >
                    🧠 Ôn SRS
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
