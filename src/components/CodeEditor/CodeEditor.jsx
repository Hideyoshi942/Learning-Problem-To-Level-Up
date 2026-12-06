import { useId, useMemo, useRef } from 'react'
import { highlightCode } from '../../utils/highlightCode'
import styles from './CodeEditor.module.css'

export default function CodeEditor({
  value = '',
  onChange,
  language = 'javascript',
  onRun,
  minHeight = 200,
  ariaLabel = 'Trình soạn thảo mã nguồn',
}) {
  const editorId = useId()
  const preRef = useRef(null)
  const gutterRef = useRef(null)
  const textareaRef = useRef(null)

  const lines = useMemo(() => String(value).split('\n'), [value])
  const highlighted = useMemo(() => highlightCode(value), [value])

  const syncScroll = () => {
    const ta = textareaRef.current
    if (!ta) return
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop
      preRef.current.scrollLeft = ta.scrollLeft
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop
    }
  }

  const updateValue = (nextVal, nextStart, nextEnd) => {
    onChange?.(nextVal)
    requestAnimationFrame(() => {
      const ta = textareaRef.current
      if (ta && typeof nextStart === 'number') {
        ta.selectionStart = nextStart
        ta.selectionEnd = nextEnd ?? nextStart
      }
    })
  }

  const handleKeyDown = (e) => {
    const ta = e.currentTarget
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const val = ta.value

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      onRun?.()
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      if (start === end && !e.shiftKey) {
        const nextVal = `${val.slice(0, start)}  ${val.slice(end)}`
        updateValue(nextVal, start + 2, start + 2)
        return
      }
      const lineStart = val.lastIndexOf('\n', start - 1) + 1
      const lineEndIdx = val.indexOf('\n', end)
      const blockEnd = lineEndIdx === -1 ? val.length : lineEndIdx
      const block = val.slice(lineStart, blockEnd)
      const blockLines = block.split('\n')

      if (e.shiftKey) {
        let removedFirst = 0
        let totalRemoved = 0
        const nextLines = blockLines.map((line, i) => {
          const m = line.match(/^ {1,2}/)
          const r = m ? m[0].length : 0
          if (i === 0) removedFirst = r
          totalRemoved += r
          return line.slice(r)
        })
        const nextVal = `${val.slice(0, lineStart)}${nextLines.join('\n')}${val.slice(blockEnd)}`
        updateValue(
          nextVal,
          Math.max(lineStart, start - removedFirst),
          Math.max(lineStart, end - totalRemoved)
        )
      } else {
        const nextLines = blockLines.map((line) => `  ${line}`)
        const nextVal = `${val.slice(0, lineStart)}${nextLines.join('\n')}${val.slice(blockEnd)}`
        updateValue(nextVal, start + 2, end + blockLines.length * 2)
      }
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      const lineStart = val.lastIndexOf('\n', start - 1) + 1
      const currentLineBefore = val.slice(lineStart, start)
      const indentMatch = currentLineBefore.match(/^[ \t]*/)
      const baseIndent = indentMatch ? indentMatch[0] : ''
      const trimmed = currentLineBefore.trimEnd()
      const extraIndent = trimmed.endsWith('{') || trimmed.endsWith('(') ? '  ' : ''
      const insert = `\n${baseIndent}${extraIndent}`
      const nextVal = `${val.slice(0, start)}${insert}${val.slice(end)}`
      const cursor = start + insert.length
      updateValue(nextVal, cursor, cursor)
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className={styles.langBadge}>
          {language === 'java' ? '☕ Java / Spring Boot' : '⚡ JavaScript'}
        </span>
        <span className={styles.meta}>
          {lines.length} dòng · Tab thụt lề · Ctrl+Enter chạy
        </span>
      </div>
      <div className={styles.editorBody} style={{ minHeight }}>
        <div ref={gutterRef} className={styles.gutter} aria-hidden="true">
          {lines.map((_, i) => (
            <div key={i} className={styles.lineNum}>
              {i + 1}
            </div>
          ))}
        </div>
        <div className={styles.codeArea}>
          <pre
            ref={preRef}
            className={styles.highlightLayer}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
          <textarea
            id={editorId}
            name="codeEditor"
            data-code-editor="true"
            ref={textareaRef}
            className={styles.textarea}
            aria-label={ariaLabel}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>
    </div>
  )
}
