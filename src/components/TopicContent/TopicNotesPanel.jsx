import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useLearningStore from '../../store/useLearningStore'
import styles from './TopicNotesPanel.module.css'

export default function TopicNotesPanel({
  topicKey,
  trackId,
  topicSlug,
  topicTitle,
  levelColor,
}) {
  const {
    topicNotes,
    saveTopicNote,
    customFlashcards,
    addCustomFlashcard,
    deleteCustomFlashcard,
  } = useLearningStore()

  const initialNote = topicNotes?.[topicKey]?.text || ''
  const [noteText, setNoteText] = useState(initialNote)
  const [savedFlag, setSavedFlag] = useState(false)
  const timerRef = useRef(null)

  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [tip, setTip] = useState('')
  const [cardMsg, setCardMsg] = useState('')

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleNoteChange = (val) => {
    setNoteText(val)
    setSavedFlag(false)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      saveTopicNote(topicKey, val)
      setSavedFlag(true)
    }, 400)
  }

  const handleNoteBlur = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    saveTopicNote(topicKey, noteText)
    setSavedFlag(true)
  }

  const topicCards = (customFlashcards || []).filter(
    (c) => c.trackId === trackId && c.slug === topicSlug
  )

  const handleCreateCard = (e) => {
    e.preventDefault()
    if (!front.trim() || !back.trim()) return
    const created = addCustomFlashcard({
      trackId,
      slug: topicSlug,
      topicTitle,
      front,
      back,
      tip,
    })
    if (created) {
      setFront('')
      setBack('')
      setTip('')
      setCardMsg('✓ Đã thêm thẻ mới vào hàng đợi SRS!')
      setTimeout(() => setCardMsg(''), 2500)
    }
  }

  return (
    <div className={styles.grid} style={{ '--level-color': levelColor || 'var(--accent)' }}>
      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3>📝 Ghi chú cá nhân</h3>
          <span className={styles.saveStatus}>
            {savedFlag ? '✓ Đã lưu cục bộ' : `${noteText.length} ký tự`}
          </span>
        </div>
        <textarea
          id={`topic-note-${topicSlug}`}
          name="topicNote"
          className={styles.noteArea}
          rows={6}
          placeholder="Ghi lại ý chính, câu lệnh hay quên, hoặc ví dụ áp dụng vào dự án của bạn..."
          value={noteText}
          onChange={(e) => handleNoteChange(e.target.value)}
          onBlur={handleNoteBlur}
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3>✏️ Tạo Flashcard riêng ({topicCards.length})</h3>
          {topicCards.length > 0 && (
            <Link to="/review?source=custom" className={styles.reviewLink}>
              🧠 Ôn thẻ tự tạo →
            </Link>
          )}
        </div>

        <form className={styles.fcForm} onSubmit={handleCreateCard}>
          <input
            id="custom-fc-front"
            name="customFcFront"
            type="text"
            className={styles.input}
            placeholder="Mặt trước (Câu hỏi / Khái niệm)..."
            value={front}
            onChange={(e) => setFront(e.target.value)}
            required
          />
          <textarea
            id="custom-fc-back"
            name="customFcBack"
            className={styles.input}
            rows={2}
            placeholder="Mặt sau (Giải thích / Câu trả lời)..."
            value={back}
            onChange={(e) => setBack(e.target.value)}
            required
          />
          <div className={styles.formRow}>
            <input
              id="custom-fc-tip"
              name="customFcTip"
              type="text"
              className={styles.input}
              placeholder="Mẹo nhớ (tuỳ chọn)..."
              value={tip}
              onChange={(e) => setTip(e.target.value)}
            />
            <button
              type="submit"
              className={styles.addBtn}
              disabled={!front.trim() || !back.trim()}
            >
              + Lưu vào SRS
            </button>
          </div>
          {cardMsg && <div className={styles.cardMsg}>{cardMsg}</div>}
        </form>

        {topicCards.length > 0 && (
          <ul className={styles.cardList}>
            {topicCards.map((c) => (
              <li key={c.id} className={styles.cardItem}>
                <div className={styles.cardItemBody}>
                  <strong>{c.front}</strong>
                  <span>{c.back}</span>
                </div>
                <button
                  type="button"
                  className={styles.delBtn}
                  aria-label={`Xoá thẻ ${c.front}`}
                  onClick={() => deleteCustomFlashcard(c.id)}
                >
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
