import { useState } from 'react'
import styles from './Simulators.module.css'

export default function BTreeIndexSimulator() {
  const [targetId, setTargetId] = useState(42)
  const [covering, setCovering] = useState(false)

  const id = Math.min(120, Math.max(1, Number(targetId) || 1))
  const branchIdx = id <= 40 ? 0 : id <= 80 ? 1 : 2
  const leafIdx = Math.min(5, Math.floor((id - 1) / 20))
  const pagesRead = covering ? 3 : 4

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>🌳 B-Tree Index vs Sequential Scan Simulator</h3>
          <p className={styles.sub}>
            Nhập <code>user_id</code> (1–120) để xem đường đi từ Root → Branch → Leaf {covering ? '(Index-Only Scan)' : '→ Heap Page'}.
          </p>
        </div>
      </div>

      <div className={styles.controls}>
        <input
          id="btree-user-id"
          name="btreeUserId"
          type="number"
          min={1}
          max={120}
          className={styles.input}
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          aria-label="user_id cần tìm"
        />
        <button
          type="button"
          className={covering ? styles.btnPrimary : styles.btn}
          onClick={() => setCovering((v) => !v)}
        >
          {covering ? '✓ Covering Index (Index-Only)' : 'Bật Covering Index'}
        </button>
      </div>

      <div className={styles.statsRow}>
        <span className={styles.statChip}>⚡ Index Scan: <strong>{pagesRead} pages</strong></span>
        <span className={styles.statChip}>🐢 Sequential Scan: <strong>1,200 pages</strong></span>
      </div>

      <div className={styles.svgWrap}>
        <svg width="560" height="210" viewBox="0 0 560 210" className={styles.svg} role="img" aria-label="B-Tree Lookup Path">
          {/* Root */}
          <rect x="220" y="10" width="120" height="32" rx="6" fill="var(--accent)" />
          <text x="280" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">
            Root [1..120]
          </text>

          {/* Branches */}
          {[0, 1, 2].map((b) => {
            const x = 60 + b * 165
            const active = b === branchIdx
            return (
              <g key={b}>
                <line x1="280" y1="42" x2={x + 55} y2="70" stroke={active ? 'var(--success)' : 'rgba(148,163,184,0.3)'} strokeWidth={active ? 2.5 : 1} />
                <rect x={x} y="70" width="110" height="30" rx="6" fill={active ? 'var(--success)' : 'var(--bg-surface)'} stroke="var(--border-strong)" />
                <text x={x + 55} y="89" textAnchor="middle" fontSize="11" fontWeight="600" fill={active ? '#06281e' : 'var(--text-primary)'}>
                  Branch [{b * 40 + 1}..{(b + 1) * 40}]
                </text>
              </g>
            )
          })}

          {/* Leaves */}
          {[0, 1, 2, 3, 4, 5].map((l) => {
            const x = 16 + l * 90
            const parentX = 60 + Math.floor(l / 2) * 165 + 55
            const active = l === leafIdx
            return (
              <g key={l}>
                <line x1={parentX} y1="100" x2={x + 40} y2="128" stroke={active ? 'var(--success)' : 'rgba(148,163,184,0.3)'} strokeWidth={active ? 2.5 : 1} />
                <rect x={x} y="128" width="80" height="28" rx="5" fill={active ? 'var(--success)' : 'var(--bg-surface)'} stroke="var(--border-strong)" />
                <text x={x + 40} y="146" textAnchor="middle" fontSize="10" fontWeight="600" fill={active ? '#06281e' : 'var(--text-secondary)'}>
                  Leaf [{l * 20 + 1}..{(l + 1) * 20}]
                </text>
              </g>
            )
          })}

          {/* Heap */}
          <rect
            x="200"
            y="174"
            width="160"
            height="28"
            rx="6"
            fill={covering ? 'rgba(148,163,184,0.12)' : 'var(--warning)'}
            stroke="var(--border-strong)"
          />
          <text x="280" y="192" textAnchor="middle" fontSize="11" fontWeight="700" fill={covering ? 'var(--text-muted)' : '#1e1b4b'}>
            {covering ? 'Skipped Heap (Index-Only!)' : `Heap Page (Row #${id})`}
          </text>
        </svg>
      </div>
    </div>
  )
}
