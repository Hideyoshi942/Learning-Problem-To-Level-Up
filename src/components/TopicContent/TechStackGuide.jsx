import { useState } from 'react'
import { highlightCode } from '../../utils/highlightCode'
import styles from './TechStackGuide.module.css'

export default function TechStackGuide({ items = [], levelColor }) {
  const [copiedIdx, setCopiedIdx] = useState(null)

  if (!items || items.length === 0) return null

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIdx(idx)
      setTimeout(() => setCopiedIdx(null), 1600)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className={styles.grid} style={{ '--level-color': levelColor || 'var(--accent)' }}>
      {items.map((item, idx) => (
        <article key={idx} className={styles.card}>
          <div className={styles.head}>
            <div className={styles.titleWrap}>
              <h3 className={styles.name}>{item.name}</h3>
              <span className={styles.category}>{item.category}</span>
            </div>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={() => handleCopy(item.usage, idx)}
            >
              {copiedIdx === idx ? '✓ Đã copy' : '📋 Copy'}
            </button>
          </div>

          <p className={styles.whenToUse}>{item.whenToUse}</p>

          <pre
            className={styles.codeBlock}
            dangerouslySetInnerHTML={{ __html: highlightCode(item.usage) }}
          />

          {item.pitfall && (
            <div className={styles.pitfall}>
              <span>⚠️</span>
              <span><strong>Lưu ý Production:</strong> {item.pitfall}</span>
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
