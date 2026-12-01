import { useState } from 'react'
import { runInSandbox } from '../CodeRunner/sandbox'
import { checkJavaCode } from '../../utils/javaChecker'
import useLearningStore from '../../store/useLearningStore'
import styles from './DebugExercise.module.css'

function normalize(s) {
  return String(s)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join('\n')
    .trim()
}

export default function DebugExercise({ exercises, levelColor }) {
  if (!exercises?.length) return null
  return (
    <div style={{ '--level-color': levelColor }}>
      {exercises.map((ex) => <ExerciseCard key={ex.id} ex={ex} />)}
    </div>
  )
}

function ExerciseCard({ ex }) {
  const { preferredCodeLang, setPreferredCodeLang } = useLearningStore()
  const hasJava = Boolean(ex.java)
  const activeLang = hasJava && preferredCodeLang === 'java' ? 'java' : 'javascript'

  const [code, setCode] = useState(ex.buggyCode)
  const [javaCode, setJavaCode] = useState(ex.java?.buggyCode || '')
  const [output, setOutput] = useState(null)
  const [javaRes, setJavaRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  const runJs = async () => {
    setRunning(true)
    setOutput(null)
    const logs = await runInSandbox(code)
    setOutput(logs.join('\n'))
    setRunning(false)
  }

  const runJavaCheck = () => {
    if (!ex.java) return
    setJavaRes(checkJavaCode(javaCode, { ...ex.java, starterCode: ex.java.buggyCode }))
  }

  const passed = output != null && normalize(output) === normalize(ex.expectedOutput)

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.tag}>🐞 Bài tập</span>
        <h4 className={styles.title}>{ex.title}</h4>
      </div>

      {hasJava && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <button
            type="button"
            className={styles.linkBtn}
            style={activeLang === 'java' ? { borderColor: 'var(--accent)', color: 'var(--accent2)' } : {}}
            onClick={() => setPreferredCodeLang('java')}
          >
            ☕ Java / Spring Boot
          </button>
          <button
            type="button"
            className={styles.linkBtn}
            style={activeLang === 'javascript' ? { borderColor: 'var(--accent)', color: 'var(--accent2)' } : {}}
            onClick={() => setPreferredCodeLang('javascript')}
          >
            ⚡ JS (Chạy output)
          </button>
        </div>
      )}

      <p className={styles.task}>{ex.task}</p>

      {activeLang === 'javascript' && (
        <div className={styles.expected}>
          <span className={styles.expectedLabel}>🎯 Output kỳ vọng:</span>
          <pre className={styles.expectedPre}>{ex.expectedOutput}</pre>
        </div>
      )}

      <textarea
        className={styles.editor}
        spellCheck={false}
        value={activeLang === 'java' ? javaCode : code}
        onChange={(e) => (activeLang === 'java' ? setJavaCode(e.target.value) : setCode(e.target.value))}
      />

      <div className={styles.toolbar}>
        {activeLang === 'java' ? (
          <>
            <button type="button" className={styles.runBtn} onClick={runJavaCheck}>
              ▶ Kiểm tra bản sửa Java
            </button>
            <button type="button" className={styles.resetBtn} onClick={() => { setJavaCode(ex.java.buggyCode); setJavaRes(null) }}>
              ↺ Code gốc
            </button>
          </>
        ) : (
          <>
            <button type="button" className={styles.runBtn} onClick={runJs} disabled={running}>
              {running ? (<><span className="spinning">⟳</span> Running…</>) : (<>▶ Chạy &amp; Kiểm tra</>)}
            </button>
            <button type="button" className={styles.resetBtn} onClick={() => { setCode(ex.buggyCode); setOutput(null) }}>
              ↺ Code gốc
            </button>
          </>
        )}
        {ex.hint && (
          <button type="button" className={styles.linkBtn} onClick={() => setShowHint((v) => !v)}>
            💡 {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
          </button>
        )}
        {(ex.solution || ex.java?.solution) && (
          <button type="button" className={styles.linkBtn} onClick={() => setShowSolution((v) => !v)}>
            🔑 {showSolution ? 'Ẩn lời giải' : 'Lời giải'}
          </button>
        )}
      </div>

      {showHint && ex.hint && (
        <div className={styles.hint}><span>💡</span><span>{ex.hint}</span></div>
      )}

      {activeLang === 'java' && javaRes && (
        <div className={`${styles.result} ${javaRes.ok ? styles.pass : styles.fail}`}>
          <div className={styles.resultHead}>
            {javaRes.ok
              ? `✅ Đạt ${javaRes.passedCount}/${javaRes.totalCount} kiểm tra bản sửa Java!`
              : `❌ Đạt ${javaRes.passedCount}/${javaRes.totalCount} kiểm tra — xem chi tiết bên dưới.`}
          </div>
          {javaRes.checks.filter((c) => !c.passed).map((c, i) => (
            <div key={i} style={{ fontSize: 12.5, marginTop: 4 }}>✗ {c.label}: {c.detail}</div>
          ))}
        </div>
      )}

      {activeLang === 'javascript' && output != null && (
        <div className={`${styles.result} ${passed ? styles.pass : styles.fail}`}>
          <div className={styles.resultHead}>
            {passed ? '✅ Chính xác! Output khớp với kỳ vọng.' : '❌ Chưa khớp. Xem output thực tế bên dưới rồi sửa tiếp.'}
          </div>
          <pre className={styles.outputPre}>{output || '(No output)'}</pre>
        </div>
      )}

      {showSolution && (
        <div className={styles.solution}>
          <span className={styles.solutionLabel}>🔑 Lời giải tham khảo:</span>
          <pre className={styles.solutionPre}>
            {activeLang === 'java' && ex.java?.solution ? ex.java.solution : ex.solution}
          </pre>
        </div>
      )}
    </div>
  )
}
