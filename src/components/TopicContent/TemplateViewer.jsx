import { useState } from 'react'
import styles from './TemplateViewer.module.css'

export default function TemplateViewer({ templates }) {
  const list = Array.isArray(templates) ? templates : templates ? [templates] : []
  const [copiedId, setCopiedId] = useState(null)

  if (list.length === 0) return null

  const copy = async (tpl) => {
    try {
      await navigator.clipboard.writeText(tpl.content)
      setCopiedId(tpl.id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  }

  const download = (tpl) => {
    const blob = new Blob([tpl.content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = tpl.filename || `${tpl.id}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={styles.wrap}>
      {list.map((tpl) => (
        <div key={tpl.id} className={styles.card}>
          <div className={styles.head}>
            <span className={styles.title}>📄 {tpl.title}</span>
            <div className={styles.actions}>
              <button type="button" className={styles.btn} onClick={() => copy(tpl)}>
                {copiedId === tpl.id ? '✓ Đã sao chép' : '📋 Copy Markdown'}
              </button>
              <button type="button" className={styles.btn} onClick={() => download(tpl)}>
                ⬇ Tải .md
              </button>
            </div>
          </div>
          <pre className={styles.pre}>{tpl.content}</pre>
        </div>
      ))}
    </div>
  )
}
