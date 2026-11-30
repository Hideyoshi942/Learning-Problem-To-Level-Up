import { useState } from 'react'
import useLearningStore from '../../store/useLearningStore'
import styles from './CaseStudyLab.module.css'

export default function CaseStudyLab({ caseStudy, draftKey, levelColor }) {
  const { practiceDrafts, savePracticeDraft } = useLearningStore()
  const saved = practiceDrafts[draftKey] || {}
  const [openStep, setOpenStep] = useState(0)
  const [revealedHints, setRevealedHints] = useState({})
  const [showExpert, setShowExpert] = useState(false)

  if (!caseStudy) return null
  const { title, scenario, context = [], steps = [], expertAnalysis, rubric = [] } = caseStudy
  const notes = saved.notes || {}
  const checked = new Set(saved.rubricChecked || [])

  const updateNote = (i, val) => {
    savePracticeDraft(draftKey, {
      notes: { ...notes, [i]: val },
    })
  }

  const toggleCheck = (i) => {
    const next = new Set(checked)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    savePracticeDraft(draftKey, {
      rubricChecked: Array.from(next),
    })
  }

  const pct = rubric.length ? Math.round((checked.size / rubric.length) * 100) : 0

  return (
    <div className={styles.box} style={{ '--level-color': levelColor }}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <p className={styles.scenario}>{scenario}</p>

      {context.length > 0 && (
        <div className={styles.contextRow}>
          {context.map((c, i) => (
            <span key={i} className={styles.contextChip}>📌 {c}</span>
          ))}
        </div>
      )}

      {steps.length > 0 && (
        <div className={styles.steps}>
          {steps.map((st, i) => {
            const isOpen = openStep === i
            return (
              <div key={i} className={styles.step}>
                <button
                  type="button"
                  className={styles.stepHead}
                  onClick={() => setOpenStep(isOpen ? null : i)}
                >
                  <span className={styles.stepNum}>{i + 1}</span>
                  <span className={styles.stepTitle}>{st.title}</span>
                  <span className={styles.chevron}>{isOpen ? '▲' : '▼'}</span>
                </button>
                {isOpen && (
                  <div className={styles.stepBody}>
                    <p className={styles.stepPrompt}>{st.prompt}</p>
                    <textarea
                      className={styles.textarea}
                      placeholder="Ghi phân tích / quyết định của bạn ở đây (tự động lưu)..."
                      value={notes[i] || ''}
                      onChange={(e) => updateNote(i, e.target.value)}
                    />
                    {st.hint && (
                      revealedHints[i] ? (
                        <div className={styles.hint}><span>💡</span><span>{st.hint}</span></div>
                      ) : (
                        <button
                          type="button"
                          className={styles.hintBtn}
                          onClick={() => setRevealedHints((h) => ({ ...h, [i]: true }))}
                        >
                          💡 Xem gợi ý
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {expertAnalysis && (
        <div className={styles.expertWrap}>
          <button
            type="button"
            className={styles.expertBtn}
            onClick={() => setShowExpert((v) => !v)}
          >
            🏛️ {showExpert ? 'Ẩn phân tích chuyên gia' : 'Xem phân tích & Trade-off mẫu'}
          </button>
          {showExpert && (
            <div className={styles.expertBox}>{expertAnalysis}</div>
          )}
        </div>
      )}

      {rubric.length > 0 && (
        <div className={styles.rubricBlock}>
          <h4 className={styles.rubricTitle}>📋 Rubric tự chấm — {checked.size}/{rubric.length} ({pct}%)</h4>
          <div className={styles.rubricList}>
            {rubric.map((r, i) => (
              <label key={i} className={`${styles.rubricItem} ${checked.has(i) ? styles.rubricDone : ''}`}>
                <input type="checkbox" checked={checked.has(i)} onChange={() => toggleCheck(i)} />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
