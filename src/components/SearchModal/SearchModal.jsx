import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATALOG, loadConceptIndex, loadInterviewSummary, searchCatalog } from '../../data/registry'
import styles from './SearchModal.module.css'

export default function SearchModal({ open, onClose }) {
  const dialogRef = useRef(null)
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [interviewsReady, setInterviewsReady] = useState(false)
  const navigate = useNavigate()

  const results = useMemo(() => {
    void interviewsReady
    return searchCatalog(query, 14)
  }, [query, interviewsReady])

  useEffect(() => {
    if (!open || interviewsReady) return
    let active = true
    Promise.all([loadInterviewSummary(), loadConceptIndex()]).then(() => {
      if (active) setInterviewsReady(true)
    })
    return () => { active = false }
  }, [open, interviewsReady])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fallback light-dismiss for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOutside = false
    const onDown = (e) => { pressedOutside = outside(e) }
    const onUp = (e) => { if (pressedOutside && outside(e)) dialog.close() }
    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = ''
    setQuery('')
    setSelectedIdx(0)
    onClose?.()
  }

  const goTo = (item) => {
    handleClose()
    navigate(item.url)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault()
      goTo(results[selectedIdx])
    }
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="search-modal-title"
      className={styles.dialog}
      onClose={handleClose}
    >
      <div className={styles.box}>
        <div className={styles.header}>
          <span className={styles.searchIcon}>🔍</span>
          <h2 id="search-modal-title" className={styles.srOnly}>Tìm kiếm kho kiến thức</h2>
          <input
            id="global-search-input"
            name="globalSearch"
            type="search"
            autoFocus
            className={styles.input}
            placeholder="Tìm bài học, khái niệm, hoặc câu phỏng vấn (VD: sharding, RAG, prompt injection, RICE)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIdx(0)
            }}
            onKeyDown={handleKeyDown}
          />
          <form method="dialog">
            <button className={styles.closeBtn} value="close" aria-label="Đóng tìm kiếm">Esc</button>
          </form>
        </div>

        <div className={styles.body}>
          {!query.trim() ? (
            <div className={styles.empty}>
              <p>Gõ từ khoá tiếng Việt hoặc tiếng Anh để tìm nhanh trong toàn bộ {CATALOG.totalTopics} bài học &amp; {CATALOG.totalInterviews} câu phỏng vấn.</p>
              <div className={styles.hints}>
                <span>Gợi ý:</span>
                {['Kafka', 'Prometheus', 'Kubernetes', 'Spring Boot', 'Redis', 'RAG', 'Prompt Injection'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={styles.hintChip}
                    onClick={() => { setQuery(tag); setSelectedIdx(0) }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className={styles.empty}>Không tìm thấy kết quả phù hợp cho &ldquo;{query}&rdquo;.</div>
          ) : (
            <ul className={styles.list}>
              {results.map((item, idx) => (
                <li key={`${item.type}:${item.id}`}>
                  <button
                    type="button"
                    className={`${styles.item} ${idx === selectedIdx ? styles.itemActive : ''}`}
                    onClick={() => goTo(item)}
                  >
                    <span className={styles.itemEmoji}>{item.emoji}</span>
                    <div className={styles.itemText}>
                      <div className={styles.itemTitle}>{item.title}</div>
                      <div className={styles.itemSub}>{item.subtitle}</div>
                    </div>
                    <span className={styles.itemType}>
                      {item.type === 'interview' ? 'Phỏng vấn' : 'Bài học'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  )
}
