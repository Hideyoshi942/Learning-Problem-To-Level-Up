import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATALOG, stripAccents } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import { exportNotebookMarkdown } from '../utils/analytics'
import styles from './NotebookPage.module.css'

export default function NotebookPage() {
  const {
    topicNotes,
    bookmarks,
    customFlashcards,
    saveTopicNote,
    toggleBookmark,
    deleteCustomFlashcard,
  } = useLearningStore()

  const [tab, setTab] = useState('notes') // 'notes' | 'bookmarks' | 'flashcards'
  const [query, setQuery] = useState('')
  const [exportMsg, setExportMsg] = useState('')

  const topicsByKey = useMemo(
    () => Object.fromEntries(CATALOG.topics.map((t) => [t.key, t])),
    []
  )

  const qNorm = stripAccents(query.trim())

  const noteEntries = useMemo(() => {
    return Object.entries(topicNotes || {})
      .filter(([, v]) => v?.text?.trim())
      .map(([key, v]) => ({ key, text: v.text, updatedAt: v.updatedAt || 0, topic: topicsByKey[key] }))
      .filter((item) => {
        if (!qNorm) return true
        return stripAccents(`${item.topic?.title || item.key} ${item.text}`).includes(qNorm)
      })
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [topicNotes, topicsByKey, qNorm])

  const bookmarkItems = useMemo(() => {
    return (bookmarks || [])
      .map((key) => ({ key, topic: topicsByKey[key] }))
      .filter((item) => {
        if (!qNorm) return true
        return stripAccents(`${item.topic?.title || item.key} ${item.topic?.levelTag || ''}`).includes(qNorm)
      })
  }, [bookmarks, topicsByKey, qNorm])

  const cardItems = useMemo(() => {
    return (customFlashcards || []).filter((c) => {
      if (!qNorm) return true
      return stripAccents(`${c.topicTitle || ''} ${c.front} ${c.back} ${c.tip || ''}`).includes(qNorm)
    })
  }, [customFlashcards, qNorm])

  const handleExportMd = () => {
    const md = exportNotebookMarkdown({
      topicNotes,
      bookmarks,
      customFlashcards,
      topicsByKey,
    })
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `levelup-notebook-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
    setExportMsg('✓ Đã xuất file Markdown (.md)!')
    setTimeout(() => setExportMsg(''), 2500)
  }

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1>📓 Sổ Tay Học Tập Cá Nhân</h1>
          <p>
            Tổng hợp toàn bộ ghi chú, bài học đã lưu và Flashcard tự tạo từ {CATALOG.totalTopics} chủ đề — sẵn sàng xuất sang Notion / Obsidian.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.exportBtn} onClick={handleExportMd}>
            ⬇ Xuất file Markdown (.md)
          </button>
          {exportMsg && <span className={styles.exportMsg}>{exportMsg}</span>}
        </div>
      </div>

      <div className={styles.controls}>
        <input
          id="notebook-search"
          name="notebookSearch"
          type="search"
          className={styles.searchInput}
          placeholder="Tìm nhanh trong ghi chú, bookmark, flashcard..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className={styles.tablist} role="tablist" aria-label="Mục sổ tay">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'notes'}
            className={styles.tab}
            onClick={() => setTab('notes')}
          >
            📝 Ghi chú ({noteEntries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bookmarks'}
            className={styles.tab}
            onClick={() => setTab('bookmarks')}
          >
            ★ Bài đã lưu ({bookmarkItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'flashcards'}
            className={styles.tab}
            onClick={() => setTab('flashcards')}
          >
            ✏️ Flashcard tự tạo ({cardItems.length})
          </button>
        </div>
      </div>

      {tab === 'notes' && (
        noteEntries.length === 0 ? (
          <div className={styles.empty}>
            📝 Chưa có ghi chú nào. Hãy mở bất kỳ bài học nào và viết ghi chú ở mục &ldquo;Ghi chú cá nhân&rdquo;.
          </div>
        ) : (
          <div className={styles.list}>
            {noteEntries.map((item) => (
              <article key={item.key} className={styles.card}>
                <div className={styles.cardHead}>
                  <strong>
                    {item.topic ? `${item.topic.emoji} ${item.topic.title}` : item.key}
                  </strong>
                  <div className={styles.cardActions}>
                    {item.topic && (
                      <Link
                        to={`/track/${item.topic.trackId}/topic/${item.topic.slug}#sec-notes`}
                        className={styles.linkBtn}
                      >
                        Mở bài →
                      </Link>
                    )}
                    <button
                      type="button"
                      className={styles.delBtn}
                      onClick={() => saveTopicNote(item.key, '')}
                    >
                      🗑️ Xoá
                    </button>
                  </div>
                </div>
                <pre className={styles.noteText}>{item.text}</pre>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'bookmarks' && (
        bookmarkItems.length === 0 ? (
          <div className={styles.empty}>
            ★ Chưa có bài học nào được đánh dấu lưu. Bấm biểu tượng ☆ ở thanh trên cùng khi đọc bài để lưu.
          </div>
        ) : (
          <div className={styles.list}>
            {bookmarkItems.map((item) => (
              <div key={item.key} className={styles.card}>
                <div className={styles.cardHead}>
                  <div>
                    <strong>
                      {item.topic ? `${item.topic.emoji} ${item.topic.title}` : item.key}
                    </strong>
                    {item.topic && (
                      <div className={styles.sub}>{item.topic.levelTag} · {item.topic.description}</div>
                    )}
                  </div>
                  <div className={styles.cardActions}>
                    {item.topic && (
                      <Link
                        to={`/track/${item.topic.trackId}/topic/${item.topic.slug}`}
                        className={styles.linkBtn}
                      >
                        Học ngay →
                      </Link>
                    )}
                    <button
                      type="button"
                      className={styles.delBtn}
                      onClick={() => toggleBookmark(item.key)}
                    >
                      Bỏ lưu
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'flashcards' && (
        cardItems.length === 0 ? (
          <div className={styles.empty}>
            ✏️ Chưa có Flashcard tự tạo nào. Bạn có thể tạo trực tiếp ở cuối mỗi bài học.
          </div>
        ) : (
          <div className={styles.list}>
            <div className={styles.fcTopBar}>
              <Link to="/review?source=custom" className={styles.exportBtn}>
                🧠 Ôn toàn bộ thẻ tự tạo trong SRS Hub →
              </Link>
            </div>
            {cardItems.map((c) => (
              <div key={c.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <strong>{c.front}</strong>
                  <button
                    type="button"
                    className={styles.delBtn}
                    onClick={() => deleteCustomFlashcard(c.id)}
                  >
                    🗑️ Xoá
                  </button>
                </div>
                <p className={styles.fcBack}>{c.back}</p>
                {c.tip && <div className={styles.fcTip}>💡 {c.tip}</div>}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}
