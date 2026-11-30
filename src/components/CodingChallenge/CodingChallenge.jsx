import { useState } from 'react'
import { runTestSuite } from '../CodeRunner/sandbox'
import useLearningStore from '../../store/useLearningStore'
import styles from './CodingChallenge.module.css'

export default function CodingChallenge({ challenges, trackId, slug, levelColor }) {
  if (!challenges?.length) return null
  return (
    <div style={{ '--level-color': levelColor }}>
      {challenges.map((ch) => (
        <ChallengeCard
          key={`${trackId}:${slug}:${ch.id}`}
          ch={ch}
          exerciseKey={`coding:${trackId}:${slug}:${ch.id}`}
        />
      ))}
    </div>
  )
}

function ChallengeCard({ ch, exerciseKey }) {
  const { isExerciseSolved, markExerciseSolved } = useLearningStore()
  const solved = isExerciseSolved(exerciseKey)

  const [code, setCode] = useState(ch.starterCode)
  const [suiteRes, setSuiteRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  const handleRun = async () => {
    setRunning(true)
    const res = await runTestSuite(code, { fnName: ch.fnName || ch.functionName, testCases: ch.testCases || [] })
    setSuiteRes(res)
    setRunning(false)
    if (res.ok) {
      markExerciseSolved(exerciseKey)
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.tag}>⚡ Coding Challenge</span>
        <h4 className={styles.title}>{ch.title}</h4>
        {solved && <span className={styles.solvedBadge}>✓ Đã giải</span>}
      </div>

      <p className={styles.task}>{ch.task}</p>

      <textarea
        className={styles.editor}
        spellCheck={false}
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />

      <div className={styles.toolbar}>
        <button type="button" className={styles.runBtn} onClick={handleRun} disabled={running}>
          {running ? (<><span className="spinning">⟳</span> Đang chấm…</>) : (<>▶ Chạy Test Suite ({ch.testCases?.length || 0} cases)</>)}
        </button>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => { setCode(ch.starterCode); setSuiteRes(null) }}
        >
          ↺ Code gốc
        </button>
        {ch.hint && (
          <button type="button" className={styles.linkBtn} onClick={() => setShowHint((v) => !v)}>
            💡 {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
          </button>
        )}
        {ch.solution && (
          <button type="button" className={styles.linkBtn} onClick={() => setShowSolution((v) => !v)}>
            🔑 {showSolution ? 'Ẩn lời giải' : 'Lời giải'}
          </button>
        )}
      </div>

      {showHint && ch.hint && (
        <div className={styles.hint}><span>💡</span><span>{ch.hint}</span></div>
      )}

      {suiteRes && (
        <div className={`${styles.result} ${suiteRes.ok ? styles.pass : styles.fail}`}>
          <div className={styles.resultHead}>
            {suiteRes.ok
              ? `✅ Pass ${suiteRes.passedCount}/${suiteRes.totalCount} test cases!`
              : `❌ Pass ${suiteRes.passedCount}/${suiteRes.totalCount} test cases — kiểm tra các case lỗi bên dưới.`}
          </div>

          <div className={styles.cases}>
            {suiteRes.results.map((r, i) => (
              <div key={i} className={`${styles.caseRow} ${r.passed ? styles.casePass : styles.caseFail}`}>
                <span className={styles.caseIcon}>{r.passed ? '✓' : '✗'}</span>
                <div className={styles.caseBody}>
                  <div className={styles.caseName}>
                    {r.name} <span className={styles.caseTime}>{r.durationMs}ms</span>
                  </div>
                  {!r.passed && (
                    <div className={styles.caseDiff}>
                      {r.error ? (
                        <span className={styles.caseErr}>{r.error}</span>
                      ) : (
                        <>
                          <span>Expected: <code>{JSON.stringify(r.expected)}</code></span>
                          <span>Actual: <code>{JSON.stringify(r.actual)}</code></span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {suiteRes.logs?.length > 0 && (
            <pre className={styles.logs}>{suiteRes.logs.join('\n')}</pre>
          )}
        </div>
      )}

      {showSolution && ch.solution && (
        <div className={styles.solution}>
          <span className={styles.solutionLabel}>🔑 Lời giải tham khảo:</span>
          <pre className={styles.solutionPre}>{ch.solution}</pre>
        </div>
      )}
    </div>
  )
}
