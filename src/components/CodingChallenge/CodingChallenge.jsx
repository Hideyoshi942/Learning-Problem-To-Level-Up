import { useState } from 'react'
import { runTestSuite } from '../CodeRunner/sandbox'
import { checkJavaCode } from '../../utils/javaChecker'
import { JAVA_CHALLENGES } from '../../data/javaChallenges'
import useLearningStore from '../../store/useLearningStore'
import CodeEditor from '../CodeEditor/CodeEditor'
import styles from './CodingChallenge.module.css'

export default function CodingChallenge({ challenges, trackId, slug, levelColor }) {
  if (!challenges?.length) return null
  return (
    <div style={{ '--level-color': levelColor }}>
      {challenges.map((ch) => (
        <ChallengeCard
          key={`${trackId}:${slug}:${ch.id}`}
          ch={ch}
          trackId={trackId}
          slug={slug}
          exerciseKey={`coding:${trackId}:${slug}:${ch.id}`}
        />
      ))}
    </div>
  )
}

function ChallengeCard({ ch, trackId, slug, exerciseKey }) {
  const { isExerciseSolved, markExerciseSolved, preferredCodeLang, setPreferredCodeLang } = useLearningStore()
  const solved = isExerciseSolved(exerciseKey)
  const javaSpec = ch.java || JAVA_CHALLENGES[`${trackId}:${slug}:${ch.id}`] || JAVA_CHALLENGES[ch.id] || null
  const hasJava = Boolean(javaSpec)
  const activeLang = hasJava && preferredCodeLang === 'java' ? 'java' : 'javascript'

  const [jsCode, setJsCode] = useState(ch.starterCode)
  const [javaCode, setJavaCode] = useState(javaSpec?.starterCode || '')
  const [suiteRes, setSuiteRes] = useState(null)
  const [javaRes, setJavaRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [copiedJunit, setCopiedJunit] = useState(false)

  const handleRunJs = async () => {
    setRunning(true)
    const res = await runTestSuite(jsCode, { fnName: ch.fnName || ch.functionName, testCases: ch.testCases || [] })
    setSuiteRes(res)
    setRunning(false)
    if (res.ok) markExerciseSolved(exerciseKey)
  }

  const handleCheckJava = () => {
    if (!javaSpec) return
    const res = checkJavaCode(javaCode, javaSpec)
    setJavaRes(res)
    if (res.ok) markExerciseSolved(exerciseKey)
  }

  const copyWithJunit = async () => {
    if (!javaSpec) return
    const bundle = `${javaCode}\n\n// === JUnit 5 Test ===\n${javaSpec.junitTest || ''}`
    try {
      await navigator.clipboard.writeText(bundle)
      setCopiedJunit(true)
      setTimeout(() => setCopiedJunit(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.tag}>⚡ Coding Challenge</span>
        <h4 className={styles.title}>{ch.title}</h4>
        {solved && <span className={styles.solvedBadge}>✓ Đã giải</span>}
      </div>

      {hasJava && (
        <div className={styles.langRow} role="tablist" aria-label="Ngôn ngữ thực hành">
          <button
            type="button"
            role="tab"
            aria-selected={activeLang === 'java'}
            className={styles.langTab}
            onClick={() => setPreferredCodeLang('java')}
          >
            ☕ Java / Spring Boot
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeLang === 'javascript'}
            className={styles.langTab}
            onClick={() => setPreferredCodeLang('javascript')}
          >
            ⚡ JS Auto-Grader
          </button>
        </div>
      )}

      <p className={styles.task}>{ch.task}</p>

      {activeLang === 'java' && javaSpec ? (
        <>
          <div className={styles.javaNote}>
            ☕ <strong>Chế độ Java Offline:</strong> kiểm tra cú pháp, chữ ký hàm &amp; pattern thực chiến. Bấm <strong>Copy + JUnit 5</strong> để chạy thật trên IntelliJ/Maven.
          </div>
          <CodeEditor
            value={javaCode}
            onChange={setJavaCode}
            language="java"
            onRun={handleCheckJava}
            ariaLabel={`Code Java cho ${ch.title}`}
          />
          <div className={styles.toolbar}>
            <button type="button" className={styles.runBtn} onClick={handleCheckJava}>
              ▶ Kiểm tra cấu trúc Java
            </button>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => { setJavaCode(javaSpec.starterCode); setJavaRes(null) }}
            >
              ↺ Code gốc
            </button>
            {javaSpec.junitTest && (
              <button type="button" className={styles.linkBtn} onClick={copyWithJunit}>
                {copiedJunit ? '✓ Đã copy JUnit 5' : '📋 Copy + JUnit 5'}
              </button>
            )}
            {ch.hint && (
              <button type="button" className={styles.linkBtn} onClick={() => setShowHint((v) => !v)}>
                💡 {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
              </button>
            )}
            <button type="button" className={styles.linkBtn} onClick={() => setShowSolution((v) => !v)}>
              🔑 {showSolution ? 'Ẩn lời giải' : 'Lời giải Java'}
            </button>
          </div>
        </>
      ) : (
        <>
          <CodeEditor
            value={jsCode}
            onChange={setJsCode}
            language="javascript"
            onRun={handleRunJs}
            ariaLabel={`Code JavaScript cho ${ch.title}`}
          />
          <div className={styles.toolbar}>
            <button type="button" className={styles.runBtn} onClick={handleRunJs} disabled={running}>
              {running ? (<><span className="spinning">⟳</span> Đang chấm…</>) : (<>▶ Chạy Test Suite ({ch.testCases?.length || 0} cases)</>)}
            </button>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => { setJsCode(ch.starterCode); setSuiteRes(null) }}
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
        </>
      )}

      {showHint && ch.hint && (
        <div className={styles.hint}><span>💡</span><span>{ch.hint}</span></div>
      )}

      {activeLang === 'java' && javaRes && (
        <div className={`${styles.result} ${javaRes.ok ? styles.pass : styles.fail}`}>
          <div className={styles.resultHead}>
            {javaRes.ok
              ? `✅ Đạt ${javaRes.passedCount}/${javaRes.totalCount} kiểm tra cấu trúc Java!`
              : `❌ Đạt ${javaRes.passedCount}/${javaRes.totalCount} kiểm tra — xem chi tiết bên dưới.`}
          </div>
          <div className={styles.cases}>
            {javaRes.checks.map((c, i) => (
              <div key={i} className={`${styles.caseRow} ${c.passed ? styles.casePass : styles.caseFail}`}>
                <span className={styles.caseIcon}>{c.passed ? '✓' : '✗'}</span>
                <div className={styles.caseBody}>
                  <div className={styles.caseName}>{c.label}</div>
                  {!c.passed && <div className={styles.caseDiff}><span className={styles.caseErr}>{c.detail}</span></div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeLang === 'javascript' && suiteRes && (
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
          {suiteRes.logs?.length > 0 && <pre className={styles.logs}>{suiteRes.logs.join('\n')}</pre>}
        </div>
      )}

      {showSolution && (
        <div className={styles.solution}>
          <span className={styles.solutionLabel}>
            🔑 {activeLang === 'java' ? 'Lời giải Java / Spring Boot tham khảo:' : 'Lời giải tham khảo:'}
          </span>
          <pre className={styles.solutionPre}>
            {activeLang === 'java' && javaSpec ? javaSpec.solution : ch.solution}
          </pre>
        </div>
      )}
    </div>
  )
}
