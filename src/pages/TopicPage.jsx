import { useParams, Navigate, Link } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { getTrack, getTopicsInTrack, loadInterviewSummary, loadTopic } from '../data/registry'
import { getSimulatorType } from '../components/Simulators/simulatorMap'

const TopicSimulator = lazy(() => import('../components/Simulators/TopicSimulator'))
import CodeRunner from '../components/CodeRunner/CodeRunner'
import InteractiveBox from '../components/TopicContent/InteractiveBox'
import DiagramViewer from '../components/TopicContent/DiagramViewer'
import TemplateViewer from '../components/TopicContent/TemplateViewer'
import Quiz from '../components/Quiz/Quiz'
import DesignChallenge from '../components/DesignChallenge/DesignChallenge'
import DebugExercise from '../components/DebugExercise/DebugExercise'
import CodingChallenge from '../components/CodingChallenge/CodingChallenge'
import CaseStudyLab from '../components/CaseStudyLab/CaseStudyLab'
import Flashcard3D from '../components/Flashcard3D/Flashcard3D'
import DeepLessonReader from '../components/TopicContent/DeepLessonReader'
import TechStackGuide from '../components/TopicContent/TechStackGuide'
import TopicNotesPanel from '../components/TopicContent/TopicNotesPanel'
import useLearningStore from '../store/useLearningStore'
import styles from './TopicPage.module.css'

export default function TopicPage() {
  const { trackId, topicSlug } = useParams()
  const track = getTrack(trackId)
  const { recordQuizResult, markTopicDone, toggleTopicDone, isTopicDone } = useLearningStore()
  const [topic, setTopic] = useState(null)
  const [relatedInterviews, setRelatedInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [readProgress, setReadProgress] = useState(0)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const doc = document.documentElement
        const scrollable = doc.scrollHeight - window.innerHeight
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
        setReadProgress(ratio)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [trackId, topicSlug])

  useEffect(() => {
    let active = true
    Promise.all([loadTopic(trackId, topicSlug), loadInterviewSummary()]).then(([data, summary]) => {
      if (!active) return
      setTopic(data)
      setRelatedInterviews(
        summary
          .filter((q) => q.topicRef?.trackId === trackId && q.topicRef?.slug === topicSlug)
          .slice(0, 3)
      )
      setLoading(false)
    })
    return () => { active = false }
  }, [trackId, topicSlug])

  if (!track) return <Navigate to="/" replace />
  if (loading) {
    return (
      <div className={styles.page} style={{ padding: '40px 0', color: 'var(--text-secondary)' }}>
        ⏳ Đang tải nội dung bài học...
      </div>
    )
  }
  if (!topic) return <Navigate to={`/track/${trackId}`} replace />

  const topics = getTopicsInTrack(trackId)
  const idx = topics.findIndex((t) => t.slug === topicSlug)
  const prev = idx > 0 ? topics[idx - 1] : null
  const next = idx < topics.length - 1 ? topics[idx + 1] : null

  const topicKey = `${trackId}:${topicSlug}`
  const done = isTopicDone(trackId, topicSlug)
  const simType = getSimulatorType(topicKey)

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.readProgressBar} aria-hidden="true">
        <div
          className={styles.readProgressFill}
          style={{ transform: `scaleX(${readProgress})`, background: track.color }}
        />
      </div>
      <div className={styles.hero}>
        <div className={styles.heroTopRow}>
          <div className={styles.tag} style={{ '--level-color': track.color }}>
            {topic.emoji} {track.shortTitle} · {topic.levelTag} · Bài {String(topic.order).padStart(2, '0')}
          </div>
          {topic.lesson && <span className={styles.lessonBadge}>📘 Giáo trình hiểu sâu</span>}
        </div>
        <h1 className={styles.title}>{topic.title}</h1>
        <p className={styles.desc}>{topic.description}</p>
        {topic.project && (
          <div className={styles.project}>
            <span className={styles.projectIcon}>🏗️</span>
            <span><strong>Dự án thực hành:</strong> {topic.project}</span>
          </div>
        )}
        <nav className={styles.jumpNav} aria-label="Mục lục bài học">
          {topic.lesson && <a href="#sec-lesson" className={styles.jumpLink}>📘 Bản chất &amp; Cơ chế</a>}
          {topic.techStack?.length > 0 && <a href="#sec-techstack" className={styles.jumpLink}>🛠️ Công nghệ ({topic.techStack.length})</a>}
          {topic.concepts?.length > 0 && <a href="#sec-concepts" className={styles.jumpLink}>📖 Kiến thức ({topic.concepts.length})</a>}
          {topic.diagram && <a href="#sec-diagram" className={styles.jumpLink}>🗺️ Sơ đồ</a>}
          {simType && <a href="#sec-simulator" className={styles.jumpLink}>🕹️ Mô phỏng</a>}
          {topic.problems?.length > 0 && <a href="#sec-problems" className={styles.jumpLink}>⚠️ Vấn đề thực tế</a>}
          {topic.demos?.length > 0 && <a href="#sec-demos" className={styles.jumpLink}>💻 Code</a>}
          {(topic.codingChallenges?.length > 0 || topic.exercises?.length > 0 || topic.caseStudy || topic.challenge) && (
            <a href="#sec-practice" className={styles.jumpLink}>⚡ Thực hành</a>
          )}
          {topic.quiz?.length > 0 && <a href="#sec-quiz" className={styles.jumpLink}>🧠 Quiz</a>}
          <a href="#sec-notes" className={styles.jumpLink}>📝 Ghi chú &amp; Thẻ</a>
        </nav>
      </div>

      {topic.lesson && (
        <section id="sec-lesson" className={styles.anchorSection}>
          <SectionTitle>📘 Hiểu Sâu Bản Chất &amp; Cơ Chế Hoạt Động</SectionTitle>
          <DeepLessonReader lesson={topic.lesson} levelColor={track.color} />
        </section>
      )}

      {topic.techStack?.length > 0 && (
        <section id="sec-techstack" className={styles.anchorSection}>
          <SectionTitle>🛠️ Công Nghệ Thực Tế &amp; Cách Dùng (Production Stack)</SectionTitle>
          <TechStackGuide items={topic.techStack} levelColor={track.color} />
        </section>
      )}

      {topic.concepts?.length > 0 && (
        <ConceptSection
          key={`concepts:${topicKey}`}
          concepts={topic.concepts}
          levelColor={track.color}
          trackId={trackId}
          topicSlug={topicSlug}
          trackLabel={`${track.emoji} ${track.shortTitle}`}
          topicTitle={topic.title}
          topicEmoji={topic.emoji}
          levelTag={topic.levelTag}
        />
      )}

      {topic.diagram && (
        <section id="sec-diagram" className={styles.anchorSection}>
          <SectionTitle>🗺️ Sơ đồ Kiến trúc &amp; Luồng xử lý</SectionTitle>
          <DiagramViewer diagram={topic.diagram} levelColor={track.color} />
        </section>
      )}

      {simType && (
        <section id="sec-simulator" className={styles.anchorSection}>
          <SectionTitle>🕹️ Mô Phỏng Trực Quan Tương Tác</SectionTitle>
          <Suspense fallback={<div style={{ padding: 16, color: 'var(--text-secondary)' }}>⏳ Đang tải mô phỏng...</div>}>
            <TopicSimulator key={`sim:${topicKey}`} type={simType} />
          </Suspense>
        </section>
      )}

      {topic.problems?.length > 0 && (
        <section id="sec-problems" className={styles.anchorSection}>
          <SectionTitle>⚠️ Các vấn đề &amp; Bẫy thực tế khi đi làm</SectionTitle>
          <div className={styles.problemGrid}>
            {topic.problems.map((p, i) => (
              <div key={i} className={styles.problemCard}>
                <div className={styles.problemIcon}>{p.icon}</div>
                <h4>{p.title}</h4>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {topic.demos?.length > 0 && (
        <section id="sec-demos" className={styles.anchorSection}>
          <SectionTitle>💻 Code Minh Họa</SectionTitle>
          <CodeRunner key={`demos:${topicKey}`} demos={topic.demos} />
        </section>
      )}

      {topic.interactive && (
        <section>
          <SectionTitle>🎮 Thử Nghiệm Tương Tác</SectionTitle>
          <InteractiveBox key={`interactive:${topicKey}`} config={topic.interactive} />
        </section>
      )}

      {topic.codingChallenges?.length > 0 && (
        <section id="sec-practice" className={styles.anchorSection}>
          <SectionTitle>⚡ Bài Tập Lập Trình (Auto-Grader)</SectionTitle>
          <CodingChallenge
            key={`coding:${topicKey}`}
            challenges={topic.codingChallenges}
            trackId={trackId}
            slug={topicSlug}
            levelColor={track.color}
          />
        </section>
      )}

      {topic.exercises?.length > 0 && (
        <section id={!topic.codingChallenges?.length ? 'sec-practice' : undefined} className={styles.anchorSection}>
          <SectionTitle>🐞 Bài Tập Sửa Lỗi (sửa code cho đúng output)</SectionTitle>
          <DebugExercise key={`debug:${topicKey}`} exercises={topic.exercises} trackId={trackId} slug={topicSlug} levelColor={track.color} />
        </section>
      )}

      {topic.caseStudy && (
        <section>
          <SectionTitle>📋 Case Study Thực Tế</SectionTitle>
          <CaseStudyLab
            key={`case:${topicKey}`}
            caseStudy={topic.caseStudy}
            draftKey={`case:${topicKey}`}
            levelColor={track.color}
          />
        </section>
      )}

      {(topic.templates?.length > 0 || topic.template) && (
        <section>
          <SectionTitle>📄 Tài Liệu &amp; Template Thực Chiến</SectionTitle>
          <TemplateViewer templates={topic.templates || topic.template} />
        </section>
      )}

      {topic.callouts?.length > 0 && (
        <section>
          <SectionTitle>📌 Tổng Kết &amp; Best Practices</SectionTitle>
          {topic.callouts.map((c, i) => (
            <div key={i} className={`callout ${c.type}`}>
              <span className="callout-icon">{c.icon}</span>
              <div className="callout-body">
                <strong>{c.title}</strong>
                {' — '}
                {c.body}
              </div>
            </div>
          ))}
        </section>
      )}

      {topic.challenge && (
        <section>
          <SectionTitle>🏗️ Bài Tập Thiết Kế Hệ Thống</SectionTitle>
          <DesignChallenge
            key={`design:${topicKey}`}
            challenge={topic.challenge}
            draftKey={`design:${topicKey}`}
            levelColor={track.color}
          />
        </section>
      )}

      {relatedInterviews.length > 0 && (
        <section>
          <SectionTitle>🎤 Câu hỏi phỏng vấn liên quan</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {relatedInterviews.map((q) => (
              <Link
                key={q.id}
                to={`/interview?q=${encodeURIComponent(q.id)}`}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{q.questionVi}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{q.questionEn}</div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--accent2)', flexShrink: 0 }}>Luyện →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {topic.quiz?.length > 0 && (
        <section id="sec-quiz" className={styles.anchorSection}>
          <SectionTitle>🧠 Kiểm tra kiến thức</SectionTitle>
          <Quiz
            key={`quiz:${topicKey}`}
            questions={topic.quiz}
            levelColor={track.color}
            onComplete={(sc, total, wrongIndices) => {
              recordQuizResult(topicKey, sc, total, wrongIndices)
              if (sc / total >= 0.7 && !isTopicDone(trackId, topicSlug)) {
                markTopicDone(trackId, topicSlug)
              }
            }}
          />
        </section>
      )}

      <section id="sec-notes" className={styles.anchorSection}>
        <SectionTitle>📝 Ghi chú cá nhân &amp; Flashcard tự tạo</SectionTitle>
        <TopicNotesPanel
          key={`notes:${topicKey}`}
          topicKey={topicKey}
          trackId={trackId}
          topicSlug={topicSlug}
          topicTitle={topic.title}
          levelColor={track.color}
        />
      </section>

      <div className={styles.completionBox}>
        <div className={styles.completionInfo}>
          <strong>{done ? '🎉 Bạn đã hoàn thành bài học này!' : '📌 Học xong bài này chưa?'}</strong>
          <span>
            {done
              ? 'Tiến độ đã được ghi nhận vào chuỗi học tập và mục tiêu nghề nghiệp.'
              : 'Đánh dấu hoàn thành để cập nhật tiến độ hoặc ôn lại bằng Flashcard.'}
          </span>
        </div>
        <div className={styles.completionActions}>
          <button
            type="button"
            className={`${styles.completeBtn} ${done ? styles.completeBtnDone : ''}`}
            onClick={() => toggleTopicDone(trackId, topicSlug)}
          >
            {done ? '✓ Đã hoàn thành (Bấm để huỷ)' : '✅ Đánh dấu đã hoàn thành bài học'}
          </button>
          <Link
            to={`/review?track=${trackId}&topic=${topicSlug}&mode=deck`}
            className={styles.completeReviewLink}
          >
            🃏 Ôn Flashcard bài này →
          </Link>
        </div>
      </div>

      <nav className={styles.topicNav}>
        {prev ? (
          <Link to={`/track/${trackId}/topic/${prev.slug}`} className={styles.navBtn}>
            ← {prev.emoji} {prev.title}
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/track/${trackId}/topic/${next.slug}`} className={`${styles.navBtn} ${styles.navBtnNext}`}>
            {next.emoji} {next.title} →
          </Link>
        )}
      </nav>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h2 className={styles.sectionTitle}>{children}</h2>
}

function shuffleIndices(length) {
  const indices = Array.from({ length }, (_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  return indices
}

function ConceptSection({
  concepts,
  levelColor,
  trackId,
  topicSlug,
  trackLabel,
  topicTitle,
  topicEmoji,
  levelTag,
}) {
  const [active, setActive] = useState(null)
  const [viewMode, setViewMode] = useState('article') // 'article' | 'chips' | 'flashcard'
  const [fcIdx, setFcIdx] = useState(0)
  const [fcFlipped, setFcFlipped] = useState(false)
  const [fcDir, setFcDir] = useState('next')
  const [fcOrder, setFcOrder] = useState(null)
  const [fcTick, setFcTick] = useState(0)

  const items = concepts.map((c) => (typeof c === 'string' ? { name: c, icon: '📚' } : c))
  const activeConcept = active !== null ? items[active] : null

  const deckItems = (fcOrder || items.map((_, i) => i)).map((origIdx) => {
    const c = items[origIdx]
    return {
      id: `topic-fc:${origIdx}`,
      front: c.name,
      back: c.explain || 'Chưa có nội dung giải thích.',
      tip: c.tip || '',
      example: c.example || '',
      subtitle: `${topicEmoji || '📘'} ${topicTitle || ''}`,
      levelTag,
    }
  })

  const currentFc = deckItems[fcIdx] || deckItems[0]

  const shuffleConceptDeck = () => {
    setFcOrder(shuffleIndices(items.length))
    setFcIdx(0)
    setFcFlipped(false)
    setFcDir('next')
    setFcTick((t) => t + 1)
  }

  return (
    <section id="sec-concepts" className={styles.anchorSection}>
      <div className={styles.conceptHeadRow}>
        <SectionTitle>📖 Kiến thức cần học</SectionTitle>
        <div className={styles.viewToggle} role="tablist" aria-label="Chế độ xem khái niệm">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'article'}
            className={styles.viewToggleBtn}
            onClick={() => setViewMode('article')}
          >
            📖 Đọc liền mạch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'chips'}
            className={styles.viewToggleBtn}
            onClick={() => setViewMode('chips')}
          >
            🏷️ Tóm tắt nhanh
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'flashcard'}
            className={styles.viewToggleBtn}
            onClick={() => {
              setViewMode('flashcard')
              setFcFlipped(false)
            }}
          >
            🃏 Flashcard ({items.length})
          </button>
        </div>
      </div>

      {viewMode === 'article' ? (
        <div className={styles.articleList}>
          {items.map((c, i) => (
            <article key={i} className={styles.articleCard} style={{ '--level-color': levelColor }}>
              <div className={styles.articleHead}>
                <span className={styles.articleNum}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.conceptDetailIcon}>{c.icon ?? '📚'}</span>
                <h3 className={styles.conceptDetailName}>{c.name}</h3>
              </div>
              <p className={styles.articleExplain}>{c.explain ?? 'Chưa có nội dung giải thích.'}</p>
              {c.tip && (
                <div className={styles.conceptDetailTip}>
                  <span>💡</span>
                  <span>{c.tip}</span>
                </div>
              )}
              {c.example && (
                <div className={styles.conceptDetailCode}>
                  <div className={styles.conceptDetailCodeHeader}>
                    <span className={styles.conceptDetailCodeDots}><span /><span /><span /></span>
                    <span className={styles.conceptDetailCodeLabel}>Ví dụ minh họa</span>
                  </div>
                  <pre className={styles.conceptDetailPre}><code>{c.example}</code></pre>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : viewMode === 'flashcard' && currentFc ? (
        <div className={styles.inlineFlashcardWrap}>
          <Flashcard3D
            key={`${currentFc.id}:${fcTick}`}
            card={currentFc}
            flipped={fcFlipped}
            onFlip={() => setFcFlipped((f) => !f)}
            accentColor={levelColor}
            trackLabel={trackLabel}
            sourceLabel="📖 Khái niệm"
            deckDepth={Math.max(0, deckItems.length - fcIdx - 1)}
            direction={fcDir}
            compact
          />
          <div className={styles.inlineFcControls}>
            <button
              type="button"
              className={styles.inlineFcBtn}
              disabled={fcIdx === 0}
              onClick={() => {
                setFcFlipped(false)
                setFcDir('prev')
                setFcIdx((i) => Math.max(0, i - 1))
              }}
            >
              ← Trước
            </button>
            <span className={styles.inlineFcCount}>
              Thẻ <strong>{fcIdx + 1}</strong> / {deckItems.length}
            </span>
            <button
              type="button"
              className={styles.inlineFcBtn}
              onClick={shuffleConceptDeck}
            >
              🔀 Xáo trộn
            </button>
            <button
              type="button"
              className={styles.inlineFcBtn}
              disabled={fcIdx >= deckItems.length - 1}
              onClick={() => {
                setFcFlipped(false)
                setFcDir('next')
                setFcIdx((i) => Math.min(deckItems.length - 1, i + 1))
              }}
            >
              Sau →
            </button>
            <Link
              to={`/review?track=${trackId}&topic=${topicSlug}&mode=deck`}
              className={styles.inlineFcHubLink}
            >
              🧠 Mở trong SRS Hub →
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className={styles.conceptHint}>Click vào một khái niệm để xem giải thích chi tiết</p>
          <div className={styles.conceptList}>
            {items.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.conceptTag} ${active === i ? styles.conceptTagActive : ''}`}
                style={{ '--level-color': levelColor }}
                onClick={() => setActive(active === i ? null : i)}
              >
                <span className={styles.conceptTagIcon}>{c.icon ?? '📚'}</span>
                {c.name}
                <span className={styles.conceptTagChevron}>{active === i ? '▲' : '▼'}</span>
              </button>
            ))}
          </div>

          {activeConcept && (
            <div className={styles.conceptDetail} key={active}>
              <div className={styles.conceptDetailHeader}>
                <span className={styles.conceptDetailIcon}>{activeConcept.icon ?? '📚'}</span>
                <h3 className={styles.conceptDetailName}>{activeConcept.name}</h3>
                <button type="button" className={styles.conceptDetailClose} onClick={() => setActive(null)}>✕</button>
              </div>
              <p className={styles.conceptDetailExplain}>{activeConcept.explain ?? 'Chưa có nội dung giải thích.'}</p>
              {activeConcept.tip && (
                <div className={styles.conceptDetailTip}>
                  <span>💡</span>
                  <span>{activeConcept.tip}</span>
                </div>
              )}
              {activeConcept.example && (
                <div className={styles.conceptDetailCode}>
                  <div className={styles.conceptDetailCodeHeader}>
                    <span className={styles.conceptDetailCodeDots}><span /><span /><span /></span>
                    <span className={styles.conceptDetailCodeLabel}>Ví dụ</span>
                  </div>
                  <pre className={styles.conceptDetailPre}><code>{activeConcept.example}</code></pre>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
