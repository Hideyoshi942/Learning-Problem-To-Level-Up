import styles from './DiagramViewer.module.css'

export default function DiagramViewer({ diagram, levelColor }) {
  if (!diagram) return null
  const { title, caption, nodes = [], flows = [], rawMermaid } = diagram
  const labelMap = Object.fromEntries(nodes.map((n) => [n.id, n.label || n.id]))

  return (
    <div className={styles.box} style={{ '--level-color': levelColor }}>
      {title && <div className={styles.title}>🗺️ {title}</div>}
      {caption && <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 10 }}>{caption}</p>}

      {nodes.length > 0 ? (
        <div className={styles.nodes}>
          {nodes.map((n) => (
            <div key={n.id} className={styles.node}>
              {n.layer && <span className={styles.layer}>{n.layer}</span>}
              <div className={styles.nodeLabel}>{n.label}</div>
              {n.desc && <div className={styles.nodeDesc}>{n.desc}</div>}
            </div>
          ))}
        </div>
      ) : rawMermaid ? (
        <pre style={{ background: 'var(--bg-code)', padding: 12, borderRadius: 8, fontSize: 12, overflowX: 'auto', color: 'var(--text-code)' }}>
          {rawMermaid}
        </pre>
      ) : null}

      {flows.length > 0 && (
        <div className={styles.flows}>
          <div className={styles.flowsTitle}>Luồng dữ liệu / quyết định:</div>
          <div className={styles.flowList}>
            {flows.map(([from, to, label], i) => (
              <div key={i} className={styles.flowItem}>
                <span className={styles.flowNode}>{labelMap[from] || from}</span>
                <span className={styles.flowArrow}>→ {label ? `(${label}) ` : ''}→</span>
                <span className={styles.flowNode}>{labelMap[to] || to}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
