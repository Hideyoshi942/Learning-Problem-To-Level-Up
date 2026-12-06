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
  '/notes': '📓 Sổ Tay & Ghi Chú',
}

const FONT_LABELS = { sm: 'A-', md: 'A', lg: 'A+' }

export default function Topbar({ sidebarOpen, onMenuClick, onOpenSearch }) {
  const { trackId, topicSlug } = useParams()
  const { pathname } = useLocation()
  const {
    toggleTopicDone,
    isTopicDone,
    toggleBookmark,
    isBookmarked,
    theme,
    toggleTheme,
    fontScale,
    cycleFontScale,
  } = useLearningStore()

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
        {!track && !ROUTE_TITLES[pathname] ? (
          <Link to="/" className={styles.brandCrumb}>⚡ LevelUp Academy</Link>
        ) : (
          <Link to="/" className={styles.homeCrumb}>Home</Link>
        )}
        {track && (
          <>
            <span className={`${styles.sep} ${styles.sepHome}`}>›</span>
            <Link to={`/track/${track.id}`} className={styles.trackCrumb}>{track.emoji} {track.shortTitle}</Link>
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
            <span className={`${styles.sep} ${styles.sepHome}`}>›</span>
            <span className={styles.current}>{ROUTE_TITLES[pathname]}</span>
          </>
        )}
      </nav>

      <div className={styles.right}>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.fontBtn}`}
          onClick={cycleFontScale}
          title="Đổi cỡ chữ đọc (Nhỏ / Vừa / Lớn)"
          aria-label="Đổi cỡ chữ đọc"
        >
          {FONT_LABELS[fontScale] || 'A'}
        </button>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={toggleTheme}
          title={theme === 'light' ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng'}
          aria-label="Chuyển giao diện Sáng/Tối"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.focusBtn}`}
          onClick={onMenuClick}
          title={sidebarOpen ? 'Chế độ Tập trung (Ẩn sidebar)' : 'Hiện sidebar'}
          aria-label="Chế độ Tập trung"
        >
          {sidebarOpen ? '⤢' : '📖'}
        </button>
        <button
          type="button"
          className={styles.searchBtn}
          onClick={onOpenSearch}
          title="Tìm kiếm (Ctrl+K)"
          aria-label="Tìm kiếm"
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
              aria-label={done ? 'Đã hoàn thành bài học (bấm để huỷ)' : 'Đánh dấu hoàn thành bài học'}
              title={done ? 'Đã hoàn thành (bấm để huỷ)' : 'Đánh dấu hoàn thành'}
            >
              <span>✓</span> <span className={styles.markLabel}>{done ? 'Đã hoàn thành' : 'Hoàn thành'}</span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}
