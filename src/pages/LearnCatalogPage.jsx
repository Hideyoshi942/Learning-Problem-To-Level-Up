import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TRACKS, CATALOG, TRACK_MAP, hasDeepLesson, loadConceptIndex, stripAccents } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import styles from './LearnCatalogPage.module.css'

export default function LearnCatalogPage() {
  const { isTopicDone } = useLearningStore()
  const [trackFilter, setTrackFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [conceptMap, setConceptMap] = useState({})

  useEffect(() => {
    let active = true
    loadConceptIndex().then((m) => {
      if (active) setConceptMap(m || {})
    })
    return () => { active = false }
  }, [])

  const qNorm = stripAccents(query.trim())

  const filtered = CATALOG.topics.filter((t) => {
    if (trackFilter !== 'all' && t.trackId !== trackFilter) return false
    if (levelFilter !== 'all' && t.levelTag !== levelFilter) return false
    if (typeFilter === 'coding' && t.codingChallengeCount === 0 && t.exerciseCount === 0) return false
    if (typeFilter === 'design' && !t.hasChallenge) return false
    if (typeFilter === 'case' && !t.hasCaseStudy) return false
    if (qNorm) {
      const cNames = conceptMap[t.key] || []
      const hay = stripAccents(`${t.title} ${t.description} ${cNames.join(' ')}`)
      if (!hay.includes(qNorm)) return false
    }
    return true
  })

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <h1>📚 Kho Kiến Thức Toàn Diện</h1>
        <p>Lọc theo mảng, cấp độ hoặc dạng thực hành để chọn bài học phù hợp nhất.</p>
      </div>

      <div className={styles.filters}>
        <input
          id="catalog-search"
          name="catalogSearch"
          aria-label="Lọc nhanh theo tên bài hoặc khái niệm"
          type="search"
          className={styles.searchInput}
          placeholder="Lọc nhanh theo tên bài hoặc khái niệm..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <select id="catalog-track" name="catalogTrack" aria-label="Lọc theo mảng" className={styles.select} value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)}>
          <option value="all">Tất cả {TRACKS.length} mảng ({CATALOG.totalTopics})</option>
          {TRACKS.map((tr) => (
            <option key={tr.id} value={tr.id}>{tr.emoji} {tr.title}</option>
          ))}
        </select>

        <select id="catalog-level" name="catalogLevel" aria-label="Lọc theo cấp độ" className={styles.select} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
          <option value="all">Mọi cấp độ</option>
          <option value="Junior">Junior</option>
          <option value="Middle">Middle</option>
          <option value="Senior">Senior</option>
        </select>

        <select id="catalog-type" name="catalogType" aria-label="Lọc theo loại bài" className={styles.select} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">Mọi loại bài</option>
          <option value="coding">Có Coding / Debug Lab</option>
          <option value="design">Có System Design</option>
          <option value="case">Có Case Study</option>
        </select>
      </div>

      <div className={styles.count}>Hiển thị {filtered.length} / {CATALOG.totalTopics} chủ đề</div>

      <div className={styles.grid}>
        {filtered.map((t) => {
          const track = TRACK_MAP[t.trackId]
          const done = isTopicDone(t.trackId, t.slug)
          return (
            <Link
              key={t.key}
              to={`/track/${t.trackId}/topic/${t.slug}`}
              className={`${styles.card} ${done ? styles.done : ''}`}
              style={{ '--level-color': track?.color || 'var(--accent)' }}
            >
              <div className={styles.cardTop}>
                <span className={styles.emoji}>{t.emoji}</span>
                <span className={styles.trackTag}>{track?.shortTitle} · {t.levelTag}</span>
                {done && <span className={styles.check}>✓</span>}
              </div>
              <h3 className={styles.title}>{t.title}</h3>
              <p className={styles.desc}>{t.description.slice(0, 95)}…</p>
              <div className={styles.badges}>
                {hasDeepLesson(t.trackId, t.slug) && <span>📘 Giáo trình sâu</span>}
                <span>{t.conceptCount ?? 0} khái niệm</span>
                {t.demoCount > 0 && <span>{t.demoCount} demo</span>}
                {(t.codingChallengeCount > 0 || t.exerciseCount > 0) && <span>⚡ Lab</span>}
                {t.hasChallenge && <span>🏗️ Design</span>}
                {t.hasCaseStudy && <span>📋 Case</span>}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
