import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { TRACKS, CATALOG, TOTAL_TOPICS } from '../../data/registry'
import useLearningStore from '../../store/useLearningStore'
import { isDue } from '../../utils/sm2'
import styles from './Sidebar.module.css'

export default function Sidebar({ isOpen, onNavigate, onClose, onOpenBackup }) {
  const { totalDone, countDoneInTrack, srsCards, topicNotes, bookmarks } = useLearningStore()
  const done = totalDone()
  const notesCount = Object.keys(topicNotes || {}).length + (bookmarks || []).length
  const navigate = useNavigate()
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  const [installPrompt, setInstallPrompt] = useState(null)

  const [now] = useState(() => Date.now())
  const dueCount = Object.values(srsCards || {}).filter((s) => isDue(s, now)).length

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  return (
    <aside className={`${styles.sidebar} ${!isOpen ? styles.hidden : ''}`}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.logoBtn}
          onClick={() => {
            navigate('/')
            onNavigate?.()
          }}
        >
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>LevelUp Academy</span>
        </button>
        <span className={styles.badge}>{TOTAL_TOPICS}</span>
        {onClose && (
          <button
            type="button"
            className={styles.closeMobileBtn}
            onClick={onClose}
            aria-label="Đóng menu"
          >
            ✕
          </button>
        )}
      </div>

      <nav className={styles.nav}>
        <div className={styles.sectionLabel}>4 Trụ cột học tập</div>
        <NavLink
          to="/"
          end
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>🏠 Tổng quan</span>
        </NavLink>
        <NavLink
          to="/learn"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>📚 Kho Kiến Thức</span>
        </NavLink>
        <NavLink
          to="/review"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>🧠 Ôn Tập (SRS)</span>
          {dueCount > 0 && <span className={styles.dueBadge}>{dueCount}</span>}
        </NavLink>
        <NavLink
          to="/practice"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>💻 Phòng Thực Hành</span>
        </NavLink>
        <NavLink
          to="/interview"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>🎤 Phỏng Vấn</span>
        </NavLink>
        <NavLink
          to="/roadmap"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>🗺️ Lộ Trình</span>
        </NavLink>
        <NavLink
          to="/notes"
          onClick={onNavigate}
          className={({ isActive }) => `${styles.pillarLink} ${isActive ? styles.pillarActive : ''}`}
        >
          <span>📓 Sổ Tay &amp; Ghi Chú</span>
          {notesCount > 0 && <span className={styles.dueBadge}>{notesCount}</span>}
        </NavLink>

        <div className={styles.sectionLabel} style={{ marginTop: 14 }}>{TRACKS.length} Mảng Kiến Thức</div>
        {TRACKS.map((track) => {
          const summary = CATALOG.trackSummaries.find((s) => s.id === track.id)
          const total = summary?.topicCount ?? 0
          const trackDone = countDoneInTrack(track.id)
          return (
            <NavLink
              key={track.id}
              to={`/track/${track.id}`}
              onClick={onNavigate}
              className={({ isActive }) =>
                `${styles.levelHeader} ${isActive ? styles.levelActive : ''}`
              }
              style={{ '--level-color': track.color }}
            >
              <span className={styles.levelEmoji}>{track.emoji}</span>
              <span className={styles.levelTitle}>{track.shortTitle}</span>
              <span className={styles.levelCount}>{trackDone}/{total}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.progressInfo}>
          <span>Tiến độ tổng</span>
          <span className={styles.progressCount}>{done}/{TOTAL_TOPICS}</span>
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${TOTAL_TOPICS ? (done / TOTAL_TOPICS) * 100 : 0}%` }}
          />
        </div>

        <div className={styles.footerActions}>
          <button type="button" className={styles.footerBtn} onClick={onOpenBackup}>
            💾 Sao lưu
          </button>
          {installPrompt && (
            <button type="button" className={styles.footerBtn} onClick={handleInstall}>
              📲 Cài PWA
            </button>
          )}
          <span className={`${styles.netBadge} ${online ? styles.online : styles.offline}`}>
            {online ? '● Online' : '● Offline'}
          </span>
        </div>
      </div>
    </aside>
  )
}
