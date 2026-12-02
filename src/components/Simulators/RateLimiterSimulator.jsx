import { useState } from 'react'
import styles from './Simulators.module.css'

const CAPACITY = 5

export default function RateLimiterSimulator() {
  const [algo, setAlgo] = useState('token-bucket')
  const [tokens, setTokens] = useState(CAPACITY)
  const [logs, setLogs] = useState([])
  const [passed, setPassed] = useState(0)
  const [rejected, setRejected] = useState(0)

  const sendRequests = (count) => {
    let cur = tokens
    let okAdd = 0
    let errAdd = 0
    const newLogs = []
    for (let i = 0; i < count; i++) {
      if (cur > 0) {
        cur -= 1
        okAdd += 1
        newLogs.push({ ok: true, label: '200 OK' })
      } else {
        errAdd += 1
        newLogs.push({ ok: false, label: '429 Too Many' })
      }
    }
    setTokens(cur)
    setPassed((p) => p + okAdd)
    setRejected((r) => r + errAdd)
    setLogs((prev) => [...newLogs, ...prev].slice(0, 16))
  }

  const refill = () => {
    setTokens((t) => (algo === 'token-bucket' ? Math.min(CAPACITY, t + 2) : CAPACITY))
  }

  const reset = () => {
    setTokens(CAPACITY)
    setLogs([])
    setPassed(0)
    setRejected(0)
  }

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>🚦 Rate Limiter Simulator (Capacity = {CAPACITY})</h3>
          <p className={styles.sub}>
            Thử gửi burst request để thấy sự khác biệt giữa 200 OK và 429 Too Many Requests.
          </p>
        </div>
        <div className={styles.pillBar} role="tablist" aria-label="Thuật toán Rate Limiter">
          <button
            type="button"
            role="tab"
            aria-selected={algo === 'token-bucket'}
            className={styles.pill}
            onClick={() => { setAlgo('token-bucket'); reset() }}
          >
            Token Bucket
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={algo === 'sliding-window'}
            className={styles.pill}
            onClick={() => { setAlgo('sliding-window'); reset() }}
          >
            Sliding Window
          </button>
        </div>
      </div>

      <div className={styles.statsRow}>
        <span className={styles.statChip}>🪙 Quota còn lại: <strong>{tokens}/{CAPACITY}</strong></span>
        <span className={styles.statChip}>✅ Passed: <strong>{passed}</strong></span>
        <span className={styles.statChip}>🛑 Rejected (429): <strong>{rejected}</strong></span>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.btnPrimary} onClick={() => sendRequests(1)}>
          ▶ Gửi 1 Request
        </button>
        <button type="button" className={styles.btn} onClick={() => sendRequests(5)}>
          💥 Gửi Burst (5 req)
        </button>
        <button type="button" className={styles.btn} onClick={refill}>
          ⏱️ +1 giây (Refill)
        </button>
        <button type="button" className={styles.btn} onClick={reset}>
          ↺ Reset
        </button>
      </div>

      {logs.length > 0 && (
        <div className={styles.logList}>
          {logs.map((l, i) => (
            <span key={i} className={l.ok ? styles.logOk : styles.logErr}>
              {l.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
