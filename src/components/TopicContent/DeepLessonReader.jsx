import styles from './DeepLessonReader.module.css'

export default function DeepLessonReader({ lesson, levelColor }) {
  if (!lesson) return null
  const {
    mentalModel,
    howItWorks = [],
    comparison,
    whenToUse = [],
    whenNotToUse = [],
    misconceptions = [],
  } = lesson

  return (
    <div className={styles.wrap} style={{ '--level-color': levelColor || 'var(--accent)' }}>
      {/* 1. Mental Model & Everyday Analogy */}
      {mentalModel && (
        <div className={styles.mentalCard}>
          <div className={styles.blockHead}>
            <span className={styles.blockBadge}>💡 Bản chất cốt lõi (First Principles)</span>
          </div>
          <p className={styles.summary}>{mentalModel.summary}</p>
          {mentalModel.analogy && (
            <div className={styles.analogyBox}>
              <div className={styles.analogyTitle}>
                🎯 Hình dung thực tế: {mentalModel.analogyTitle || 'Ví dụ đời thường'}
              </div>
              <p className={styles.analogyText}>{mentalModel.analogy}</p>
            </div>
          )}
        </div>
      )}

      {/* 2. Step-by-Step Under the Hood */}
      {howItWorks.length > 0 && (
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>⚙️ Cơ chế hoạt động bên trong từng bước</h3>
          <ol className={styles.stepList}>
            {howItWorks.map((item, idx) => (
              <li key={idx} className={styles.stepItem}>
                <span className={styles.stepNum}>{String(item.step || idx + 1).padStart(2, '0')}</span>
                <div className={styles.stepBody}>
                  <h4 className={styles.stepTitle}>{item.title}</h4>
                  <p className={styles.stepDetail}>{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 3. Comparison & Trade-offs Table */}
      {comparison && comparison.headers?.length > 0 && comparison.rows?.length > 0 && (
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>⚖️ {comparison.title || 'So sánh & Trade-offs'}</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption className={styles.srOnly}>{comparison.title || 'Bảng so sánh kỹ thuật'}</caption>
              <thead>
                <tr>
                  {comparison.headers.map((h, i) => (
                    <th key={i} scope="col">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className={ci === 0 ? styles.rowLabel : undefined}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Decision Matrix: When to Use vs Avoid */}
      {(whenToUse.length > 0 || whenNotToUse.length > 0) && (
        <div className={styles.decisionGrid}>
          {whenToUse.length > 0 && (
            <div className={`${styles.decisionCard} ${styles.useCard}`}>
              <h4>✅ Khi nào NÊN dùng</h4>
              <ul>
                {whenToUse.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {whenNotToUse.length > 0 && (
            <div className={`${styles.decisionCard} ${styles.avoidCard}`}>
              <h4>⚠️ Khi nào KHÔNG NÊN dùng</h4>
              <ul>
                {whenNotToUse.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 5. Common Misconceptions */}
      {misconceptions.length > 0 && (
        <div className={styles.block}>
          <h3 className={styles.blockTitle}>🚫 Hiểu nhầm phổ biến &amp; Cách hiểu đúng</h3>
          <div className={styles.mythList}>
            {misconceptions.map((m, i) => (
              <div key={i} className={styles.mythCard}>
                <div className={styles.mythRow}>
                  <span className={styles.mythBadge}>❌ Hiểu nhầm</span>
                  <p>{m.myth}</p>
                </div>
                <div className={styles.realityRow}>
                  <span className={styles.realityBadge}>✅ Thực tế</span>
                  <p>{m.reality}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
