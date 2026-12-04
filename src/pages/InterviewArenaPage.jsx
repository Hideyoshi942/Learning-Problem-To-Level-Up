import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { TRACKS, loadAllInterviewBanks } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import styles from './InterviewArenaPage.module.css'

const TABS = [
  { id: 'bank', label: '📚 Ngân hàng câu hỏi' },
  { id: 'mock', label: '⏱️ Mock Interview' },
  { id: 'history', label: '📊 Lịch sử phỏng vấn' },
]

export default function InterviewArenaPage() {
  const [searchParams] = useSearchParams()
  const initialTrack = searchParams.get('track') || 'all'
  const focusQ = searchParams.get('q') || ''

  const { interviewNotes, saveInterviewNote, interviewHistory, recordMockSession } = useLearningStore()
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('bank')

  // Bank filters
  const [trackFilter, setTrackFilter] = useState(initialTrack)
  const [levelFilter, setLevelFilter] = useState('all')
  const [roundFilter, setRoundFilter] = useState('all')
  const [langMode, setLangMode] = useState('both') // 'both' | 'vi' | 'en'
  const [openId, setOpenId] = useState(focusQ)
  const [revealedRubric, setRevealedRubric] = useState({})

  // Mock interview state
  const [mockTrack, setMockTrack] = useState('backend')
  const [mockLevel, setMockLevel] = useState('all')
  const [mockDuration, setMockDuration] = useState(15) // 15 | 30 | 45
  const [mockSession, setMockSession] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    let active = true
    loadAllInterviewBanks().then((all) => {
      if (!active) return
      setQuestions(all)
      setLoading(false)
    })
    return () => { active = false }
  }, [])

  // Countdown timer during active mock session
  useEffect(() => {
    if (!mockSession || mockSession.finished) return
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [mockSession])

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (trackFilter !== 'all' && q.trackId !== trackFilter) return false
      if (levelFilter !== 'all' && q.level !== levelFilter) return false
      if (roundFilter !== 'all' && q.round !== roundFilter) return false
      return true
    })
  }, [questions, trackFilter, levelFilter, roundFilter])

  const startMock = () => {
    const pool = questions.filter((q) => {
      if (mockTrack !== 'all' && q.trackId !== mockTrack) return false
      if (mockLevel !== 'all' && q.level !== mockLevel) return false
      return true
    })
    const count = mockDuration === 15 ? 3 : mockDuration === 30 ? 5 : 7
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length))
    if (picked.length === 0) return
    setMockSession({
      id: `mock_${Date.now()}`,
      trackId: mockTrack,
      level: mockLevel,
      durationMin: mockDuration,
      questions: picked,
      idx: 0,
      drafts: {},
      ratings: {},
      finished: false,
    })
    setSecondsLeft(mockDuration * 60)
  }

  const finishMock = () => {
    if (!mockSession) return
    const ratings = Object.values(mockSession.ratings)
    const avg = ratings.length
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / (mockSession.questions.length * 4)) * 100)
      : 0
    const weakTopics = mockSession.questions
      .filter((q) => (mockSession.ratings[q.id] ?? 0) <= 2 && q.topicRef)
      .map((q) => q.topicRef)

    for (const q of mockSession.questions) {
      saveInterviewNote(q.id, mockSession.drafts[q.id] || '', mockSession.ratings[q.id] ?? 2)
    }

    recordMockSession({
      id: mockSession.id,
      trackId: mockSession.trackId,
      level: mockSession.level,
      durationMin: mockSession.durationMin,
      totalQuestions: mockSession.questions.length,
      scorePct: avg,
      weakTopics,
      finishedAt: Date.now(),
    })

    setMockSession((s) => ({ ...s, finished: true, scorePct: avg, weakTopics }))
  }

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <h1>🎤 Đấu Trường Phỏng Vấn Song Ngữ</h1>
        <p>Ngân hàng câu hỏi Việt–Anh theo Role &amp; Level, kèm Mock Interview bấm giờ và chấm điểm theo Rubric.</p>
      </div>

      <div className={styles.tablist} role="tablist" aria-label="Chế độ phỏng vấn">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={styles.tab}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.empty}>⏳ Đang tải ngân hàng câu hỏi phỏng vấn...</div>
      ) : activeTab === 'bank' ? (
        <>
          <div className={styles.filters}>
            <select id="iv-track" name="ivTrack" aria-label="Lọc theo mảng" className={styles.select} value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)}>
              <option value="all">Tất cả {TRACKS.length} mảng ({questions.length} câu)</option>
              {TRACKS.map((t) => (
                <option key={t.id} value={t.id}>{t.emoji} {t.roleLabel}</option>
              ))}
            </select>
            <select id="iv-level" name="ivLevel" aria-label="Lọc theo cấp độ" className={styles.select} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="all">Mọi cấp độ</option>
              <option value="Junior">Junior</option>
              <option value="Middle">Middle</option>
              <option value="Senior">Senior</option>
            </select>
            <select id="iv-round" name="ivRound" aria-label="Lọc theo vòng" className={styles.select} value={roundFilter} onChange={(e) => setRoundFilter(e.target.value)}>
              <option value="all">Mọi vòng</option>
              <option value="Technical">Technical</option>
              <option value="Coding">Coding</option>
              <option value="System Design">System Design</option>
              <option value="Case">Case</option>
              <option value="Behavioral">Behavioral</option>
            </select>
            <select id="iv-lang" name="ivLang" aria-label="Ngôn ngữ hiển thị" className={styles.select} value={langMode} onChange={(e) => setLangMode(e.target.value)}>
              <option value="both">🇻🇳 + 🇬🇧 Song ngữ</option>
              <option value="vi">🇻🇳 Tiếng Việt</option>
              <option value="en">🇬🇧 English</option>
            </select>
          </div>

          <div className={styles.qList}>
            {filteredQuestions.map((q) => {
              const isOpen = openId === q.id
              const note = interviewNotes[q.id]
              const showRubric = !!revealedRubric[q.id]
              return (
                <div key={q.id} className={styles.qCard}>
                  <button
                    type="button"
                    className={styles.qHead}
                    onClick={() => setOpenId(isOpen ? '' : q.id)}
                  >
                    <div className={styles.qMeta}>
                      <span className={styles.badge}>{q.role}</span>
                      <span className={styles.badge}>{q.level}</span>
                      <span className={styles.badge}>{q.round}</span>
                      {note?.rating && <span className={styles.ratingTag}>Tự chấm: {note.rating}/4</span>}
                    </div>
                    {(langMode === 'both' || langMode === 'vi') && (
                      <div className={styles.qVi}>{q.questionVi}</div>
                    )}
                    {(langMode === 'both' || langMode === 'en') && (
                      <div className={styles.qEn}>{q.questionEn}</div>
                    )}
                  </button>

                  {isOpen && (
                    <div className={styles.qBody}>
                      <textarea
                        className={styles.textarea}
                        placeholder="Viết dàn ý câu trả lời của bạn trước khi xem đáp án mẫu..."
                        value={note?.draft || ''}
                        onChange={(e) => saveInterviewNote(q.id, e.target.value, note?.rating)}
                      />

                      <div className={styles.qActions}>
                        <button
                          type="button"
                          className={styles.revealBtn}
                          onClick={() => setRevealedRubric((r) => ({ ...r, [q.id]: !r[q.id] }))}
                        >
                          {showRubric ? 'Ẩn Rubric & Gợi ý' : '👁️ Xem Key Points & Red Flags'}
                        </button>
                        {q.topicRef && (
                          <Link
                            to={`/track/${q.topicRef.trackId}/topic/${q.topicRef.slug}`}
                            className={styles.topicLink}
                          >
                            📖 Ôn bài liên quan →
                          </Link>
                        )}
                      </div>

                      {showRubric && (
                        <div className={styles.rubricBox}>
                          <div>
                            <strong>✅ Key Points bắt buộc:</strong>
                            <ul>{q.keyPoints.map((kp, i) => <li key={i}>{kp}</li>)}</ul>
                          </div>
                          <div>
                            <strong>🚩 Red Flags cần tránh:</strong>
                            <ul>{q.redFlags.map((rf, i) => <li key={i}>{rf}</li>)}</ul>
                          </div>
                          <div>
                            <strong>🔁 Follow-up Questions:</strong>
                            <ul>{q.followUps.map((fu, i) => <li key={i}>{fu}</li>)}</ul>
                          </div>
                          {q.sampleFramework && (
                            <div className={styles.framework}>
                              <strong>🧭 Khung trả lời mẫu:</strong> {q.sampleFramework}
                            </div>
                          )}
                        </div>
                      )}

                      <div className={styles.rateRow}>
                        <span>Tự chấm mức độ tự tin (1–2 sẽ tự đẩy vào SRS):</span>
                        {[1, 2, 3, 4].map((r) => (
                          <button
                            key={r}
                            type="button"
                            className={`${styles.rateBtn} ${note?.rating === r ? styles.rateActive : ''}`}
                            onClick={() => saveInterviewNote(q.id, note?.draft || '', r)}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : activeTab === 'mock' ? (
        <div className={styles.mockBox}>
          {!mockSession ? (
            <div className={styles.mockSetup}>
              <h2>⏱️ Thiết lập buổi Mock Interview</h2>
              <div className={styles.filters}>
                <select className={styles.select} value={mockTrack} onChange={(e) => setMockTrack(e.target.value)}>
                  <option value="all">Tổng hợp các mảng</option>
                  {TRACKS.map((t) => (
                    <option key={t.id} value={t.id}>{t.emoji} {t.roleLabel}</option>
                  ))}
                </select>
                <select className={styles.select} value={mockLevel} onChange={(e) => setMockLevel(e.target.value)}>
                  <option value="all">Mọi cấp độ</option>
                  <option value="Junior">Junior</option>
                  <option value="Middle">Middle</option>
                  <option value="Senior">Senior</option>
                </select>
                <select className={styles.select} value={mockDuration} onChange={(e) => setMockDuration(Number(e.target.value))}>
                  <option value={15}>15 phút (3 câu)</option>
                  <option value={30}>30 phút (5 câu)</option>
                  <option value={45}>45 phút (7 câu)</option>
                </select>
              </div>
              <button type="button" className={styles.startMockBtn} onClick={startMock}>
                ▶ Bắt đầu phỏng vấn
              </button>
            </div>
          ) : mockSession.finished ? (
            <div className={styles.scorecard}>
              <h2>🎉 Hoàn thành Mock Interview!</h2>
              <div className={styles.scoreNum}>{mockSession.scorePct}%</div>
              <p>Các câu tự chấm ≤ 2 điểm đã được tự động đưa vào lịch ôn tập SRS.</p>
              {mockSession.weakTopics?.length > 0 && (
                <div className={styles.weakList}>
                  <strong>Chủ đề cần củng cố:</strong>
                  {mockSession.weakTopics.map((ref, i) => (
                    <Link key={i} to={`/track/${ref.trackId}/topic/${ref.slug}`} className={styles.topicLink}>
                      📖 {ref.slug} →
                    </Link>
                  ))}
                </div>
              )}
              <button type="button" className={styles.startMockBtn} onClick={() => setMockSession(null)}>
                ↻ Tạo buổi mới
              </button>
            </div>
          ) : (
            (() => {
              const q = mockSession.questions[mockSession.idx]
              return (
                <div className={styles.activeMock}>
                  <div className={styles.mockTop}>
                    <span>Câu {mockSession.idx + 1} / {mockSession.questions.length} · {q.round}</span>
                    <span className={styles.timer}>⏱️ {formatTime(secondsLeft)}</span>
                  </div>
                  <h3 className={styles.qVi}>{q.questionVi}</h3>
                  <div className={styles.qEn}>{q.questionEn}</div>
                  <textarea
                    className={styles.textarea}
                    placeholder="Ghi câu trả lời của bạn..."
                    value={mockSession.drafts[q.id] || ''}
                    onChange={(e) =>
                      setMockSession((s) => ({
                        ...s,
                        drafts: { ...s.drafts, [q.id]: e.target.value },
                      }))
                    }
                  />
                  <div className={styles.rateRow}>
                    <span>Tự chấm câu này:</span>
                    {[1, 2, 3, 4].map((r) => (
                      <button
                        key={r}
                        type="button"
                        className={`${styles.rateBtn} ${mockSession.ratings[q.id] === r ? styles.rateActive : ''}`}
                        onClick={() =>
                          setMockSession((s) => ({
                            ...s,
                            ratings: { ...s.ratings, [q.id]: r },
                          }))
                        }
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className={styles.mockNav}>
                    {mockSession.idx > 0 && (
                      <button
                        type="button"
                        className={styles.revealBtn}
                        onClick={() => setMockSession((s) => ({ ...s, idx: s.idx - 1 }))}
                      >
                        ← Câu trước
                      </button>
                    )}
                    {mockSession.idx < mockSession.questions.length - 1 ? (
                      <button
                        type="button"
                        className={styles.startMockBtn}
                        onClick={() => setMockSession((s) => ({ ...s, idx: s.idx + 1 }))}
                      >
                        Câu tiếp →
                      </button>
                    ) : (
                      <button type="button" className={styles.startMockBtn} onClick={finishMock}>
                        ✅ Kết thúc &amp; Chấm điểm
                      </button>
                    )}
                  </div>
                </div>
              )
            })()
          )}
        </div>
      ) : (
        <div className={styles.historyList}>
          {interviewHistory.length === 0 ? (
            <div className={styles.empty}>Chưa có buổi Mock Interview nào. Hãy thử chế độ Mock Interview!</div>
          ) : (
            interviewHistory.map((h) => (
              <div key={h.id} className={styles.historyCard}>
                <div>
                  <strong>{h.trackId} · {h.level}</strong> ({h.durationMin} phút · {h.totalQuestions} câu)
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(h.finishedAt).toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className={styles.scoreBadge}>{h.scorePct}%</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
