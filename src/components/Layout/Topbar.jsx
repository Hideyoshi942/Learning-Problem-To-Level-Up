import { useParams, useLocation, Link } from 'react-router-dom'
import useLearningStore from '../../store/useLearningStore'
import { getTrack, getTopicMeta } from '../../data/registry'
import styles from './Topbar.module.css'

const ROUTE_TITLES = {
  '/learn': '📚 Kho Kiến Thức',
  '/review': '🧠 Ôn Tập (SRS)',
  '/practice': '💻 Phòng Thực Hành',
  '/interview': '🎤 Phỏng Vấn',
  '/roadmap': '🗺️ Lộ Trình Nghề Nghiệp',
}

export default function Topbar({ onMenuClick, onOpenSearch }) {
  const { trackId, topicSlug } = useParams()
  const { pathname } = useLocation()
  const { toggleTopicDone, isTopicDone, toggleBookmark, isBookmarked } = useLearningStore()

  const track = trackId ? getTrack(trackId) : null
  const topic = trackId && topicSlug ? getTopicMeta(trackId, topicSlug) : null
  const done = topic ? isTopicDone(trackId, topicSlug) : false
  const topicKey = topic ? `${trackId}:${topicSlug}` : null
  const bookmarked = topicKey ? isBookmarked(topicKey) : false

  return (
    <header className={styles.topbar}>
      <button type="button" className={styles.menuBtn} onClick={onMenuClick} aria-label="Toggle sidebar">
        ☰
      </button>

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {track && (
          <>
            <span className={styles.sep}>›</span>
            <Link to={`/track/${track.id}`}>{track.emoji} {track.shortTitle}</Link>
          </>
        )}
        {topic && (
          <>
            <span className={styles.sep}>›</span>
            <span className={styles.current}>{topic.title}</span>
          </>
        )}
        {!track && ROUTE_TITLES[pathname] && (
          <>
            <span className={styles.sep}>›</span>
            <span className={styles.current}>{ROUTE_TITLES[pathname]}</span>
          </>
        )}
      </nav>

      <div className={styles.right}>
        <button
          type="button"
          className={styles.searchBtn}
          onClick={onOpenSearch}
          title="Tìm kiếm (Ctrl+K)"
        >
          <span>🔍</span>
          <span className={styles.searchLabel}>Tìm kiếm</span>
          <kbd className={styles.kbd}>Ctrl+K</kbd>
        </button>

        {topic && (
          <>
            <button
              type="button"
              className={`${styles.bookmarkBtn} ${bookmarked ? styles.bookmarked : ''}`}
              onClick={() => toggleBookmark(topicKey)}
              title={bookmarked ? 'Bỏ lưu' : 'Lưu bài học'}
              aria-label="Lưu bài học"
            >
              {bookmarked ? '★' : '☆'}
            </button>
            <button
              type="button"
              className={`${styles.markBtn} ${done ? styles.done : ''}`}
              onClick={() => toggleTopicDone(trackId, topicSlug)}
            >
              {done ? '✓ Đã hoàn thành' : '✓ Hoàn thành'}
            </button>
          </>
        )}
      </div>
    </header>
  )
}
