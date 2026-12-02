import { useState } from 'react'
import { runInSandbox } from '../CodeRunner/sandbox'
import { checkJavaCode } from '../../utils/javaChecker'
import { JAVA_DEBUG_EXERCISES } from '../../data/javaDebugExercises'
import useLearningStore from '../../store/useLearningStore'
import CodeEditor from '../CodeEditor/CodeEditor'
import styles from './DebugExercise.module.css'

function normalize(s) {
  return String(s)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join('\n')
    .trim()
}

export default function DebugExercise({ exercises, trackId, slug, levelColor }) {
  if (!exercises?.length) return null
  return (
    <div style={{ '--level-color': levelColor }}>
      {exercises.map((ex) => (
        <ExerciseCard
          key={`${trackId || ''}:${slug || ''}:${ex.id}`}
          ex={ex}
          trackId={trackId}
          slug={slug}
        />
      ))}
    </div>
  )
}

function ExerciseCard({ ex, trackId, slug }) {
  const { isExerciseSolved, markExerciseSolved, preferredCodeLang, setPreferredCodeLang } = useLearningStore()
  const exerciseKey = trackId && slug ? `debug:${trackId}:${slug}:${ex.id}` : null
  const solved = exerciseKey ? isExerciseSolved(exerciseKey) : false

  const javaSpec =
    ex.java ||
    (trackId && slug ? JAVA_DEBUG_EXERCISES[`${trackId}:${slug}:${ex.id}`] : null) ||
    JAVA_DEBUG_EXERCISES[ex.id] ||
    null
  const hasJava = Boolean(javaSpec)
  const activeLang = hasJava && preferredCodeLang === 'java' ? 'java' : 'javascript'

  const [code, setCode] = useState(ex.buggyCode)
  const [javaCode, setJavaCode] = useState(javaSpec?.buggyCode || '')
  const [output, setOutput] = useState(null)
  const [javaRes, setJavaRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [copiedJunit, setCopiedJunit] = useState(false)

  const runJs = async () => {
    setRunning(true)
    setOutput(null)
    const logs = await runInSandbox(code)
    const out = logs.join('\n')
    setOutput(out)
    setRunning(false)
    if (exerciseKey && normalize(out) === normalize(ex.expectedOutput)) {
      markExerciseSolved(exerciseKey)
    }
  }

  const runJavaCheck = () => {
    if (!javaSpec) return
    const res = checkJavaCode(javaCode, { ...javaSpec, starterCode: javaSpec.buggyCode })
    setJavaRes(res)
    if (res.ok && exerciseKey) {
      markExerciseSolved(exerciseKey)
    }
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

  const passed = output != null && normalize(output) === normalize(ex.expectedOutput)

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.tag}>🐞 Debug Lab</span>
        <h4 className={styles.title}>{ex.title}</h4>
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
            ⚡ JS (Chạy output)
          </button>
        </div>
      )}

      <p className={styles.task}>{ex.task}</p>

      {activeLang === 'java' && javaSpec ? (
        <div className={styles.javaNote}>
          ☕ <strong>Chế độ Java Offline:</strong> kiểm tra cấu trúc bản sửa lỗi &amp; pattern Spring Boot/Java. Bấm <strong>Copy + JUnit 5</strong> để chạy thật trên IntelliJ/Maven.
        </div>
      ) : (
        <div className={styles.expected}>
          <span className={styles.expectedLabel}>🎯 Output kỳ vọng:</span>
          <pre className={styles.expectedPre}>{ex.expectedOutput}</pre>
        </div>
      )}

      <CodeEditor
        value={activeLang === 'java' ? javaCode : code}
        onChange={(next) => (activeLang === 'java' ? setJavaCode(next) : setCode(next))}
        language={activeLang}
        onRun={activeLang === 'java' ? runJavaCheck : runJs}
        ariaLabel={`Code sửa lỗi cho ${ex.title}`}
      />

      <div className={styles.toolbar}>
        {activeLang === 'java' && javaSpec ? (
          <>
            <button type="button" className={styles.runBtn} onClick={runJavaCheck}>
              ▶ Kiểm tra bản sửa Java
            </button>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => { setJavaCode(javaSpec.buggyCode); setJavaRes(null) }}
            >
              ↺ Code gốc
            </button>
            {javaSpec.junitTest && (
              <button type="button" className={styles.linkBtn} onClick={copyWithJunit}>
                {copiedJunit ? '✓ Đã copy JUnit 5' : '📋 Copy + JUnit 5'}
              </button>
            )}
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
        {(ex.solution || javaSpec?.solution) && (
          <button type="button" className={styles.linkBtn} onClick={() => setShowSolution((v) => !v)}>
            🔑 {showSolution ? 'Ẩn lời giải' : activeLang === 'java' ? 'Lời giải Java' : 'Lời giải'}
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
            <div key={i} style={{ fontSize: 12.5, padding: '6px 14px', color: 'var(--danger)' }}>
              ✗ {c.label}: {c.detail}
            </div>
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
          <span className={styles.solutionLabel}>
            🔑 {activeLang === 'java' ? 'Lời giải Java / Spring Boot tham khảo:' : 'Lời giải tham khảo:'}
          </span>
          <pre className={styles.solutionPre}>
            {activeLang === 'java' && javaSpec?.solution ? javaSpec.solution : ex.solution}
          </pre>
        </div>
      )}
    </div>
  )
}
