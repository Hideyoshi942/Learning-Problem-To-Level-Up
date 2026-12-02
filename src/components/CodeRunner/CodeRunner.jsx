import { useState, useCallback } from 'react'
import { runInSandbox } from './sandbox'
import { highlightCode } from '../../utils/highlightCode'
import CodeEditor from '../CodeEditor/CodeEditor'
import styles from './CodeRunner.module.css'

export default function CodeRunner({ demos }) {
  const [activeTab, setActiveTab] = useState(demos[0]?.id)
  const [outputs, setOutputs] = useState({})
  const [running, setRunning] = useState({})
  const [editing, setEditing] = useState({})   // id -> bool (đang ở chế độ sửa)
  const [edited, setEdited] = useState({})      // id -> code đã sửa

  const [copiedId, setCopiedId] = useState(null)

  const activeDemo = demos.find((d) => d.id === activeTab)
  const canRun = activeDemo?.language === 'javascript'
  const currentCode = edited[activeTab] ?? activeDemo?.code ?? ''
  const isEditing = !!editing[activeTab]

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentCode)
      setCopiedId(activeTab)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleRun = useCallback(async (demo, codeOverride) => {
    setRunning((r) => ({ ...r, [demo.id]: true }))
    setOutputs((o) => ({ ...o, [demo.id]: null }))
    const logs = await runInSandbox(codeOverride ?? demo.code)
    setOutputs((o) => ({ ...o, [demo.id]: logs.join('\n') }))
    setRunning((r) => ({ ...r, [demo.id]: false }))
  }, [])

  const output = outputs[activeTab]
  const isRunning = running[activeTab]

  return (
    <div className={styles.wrapper}>
      {/* Tabs */}
      <div className={styles.tabs} role="tablist" aria-label="Code demo tabs">
        {demos.map((d) => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={activeTab === d.id}
            className={`${styles.tab} ${activeTab === d.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(d.id)}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Code panel */}
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.dots}>
            <span className={`${styles.dot} ${styles.red}`} />
            <span className={`${styles.dot} ${styles.yellow}`} />
            <span className={`${styles.dot} ${styles.green}`} />
          </div>
          <span className={styles.lang}>{activeDemo?.language?.toUpperCase() ?? 'CODE'}</span>

          {canRun ? (
            <div className={styles.actions}>
              {!isEditing ? (
                <button
                  className={styles.editBtn}
                  onClick={() => setEditing((e) => ({ ...e, [activeTab]: true }))}
                >
                  ✎ Sửa
                </button>
              ) : (
                <button
                  className={styles.editBtn}
                  onClick={() => {
                    setEdited((e) => ({ ...e, [activeTab]: activeDemo.code }))
                  }}
                >
                  ↺ Khôi phục
                </button>
              )}
              <button
                className={styles.runBtn}
                onClick={() => handleRun(activeDemo, currentCode)}
                disabled={isRunning}
              >
                {isRunning ? (<><span className="spinning">⟳</span> Running…</>) : (<>▶ Chạy Code</>)}
              </button>
            </div>
          ) : (
            <div className={styles.actions}>
              <button type="button" className={styles.editBtn} onClick={copyCode}>
                {copiedId === activeTab ? '✓ Đã copy' : '📋 Copy Code'}
              </button>
            </div>
          )}
        </div>

        {/* Code: editable CodeEditor khi đang sửa, ngược lại hiển thị highlight */}
        {isEditing ? (
          <CodeEditor
            value={currentCode}
            onChange={(next) => setEdited((prev) => ({ ...prev, [activeTab]: next }))}
            language={activeDemo?.language || 'javascript'}
            onRun={() => handleRun(activeDemo, currentCode)}
            minHeight={240}
          />
        ) : (
          <pre
            className={styles.code}
            dangerouslySetInnerHTML={{ __html: highlightCode(currentCode) }}
          />
        )}

        {/* Output */}
        {canRun && (
          <div className={`${styles.output} ${output == null ? styles.outputEmpty : ''}`}>
            {output == null
              ? '▶ Nhấn "Chạy Code" để xem kết quả…'
              : output || '(No output)'}
          </div>
        )}
      </div>
    </div>
  )
}
