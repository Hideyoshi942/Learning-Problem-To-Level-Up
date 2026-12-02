import { useMemo, useState } from 'react'
import styles from './Simulators.module.css'

const NODE_COLORS = ['#6378ff', '#10b981', '#f59e0b', '#ec4899', '#06b6d4']
const INITIAL_SERVERS = [
  { id: 'S1', angle: 30 },
  { id: 'S2', angle: 150 },
  { id: 'S3', angle: 270 },
]
const INITIAL_KEYS = [
  { id: 'k1', angle: 15 },
  { id: 'k2', angle: 75 },
  { id: 'k3', angle: 130 },
  { id: 'k4', angle: 210 },
  { id: 'k5', angle: 295 },
  { id: 'k6', angle: 340 },
]

function polarToXY(angleDeg, r, cx = 140, cy = 140) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export default function ConsistentHashingSimulator() {
  const [servers, setServers] = useState(INITIAL_SERVERS)
  const [keys, setKeys] = useState(INITIAL_KEYS)
  const [nextSrvNum, setNextSrvNum] = useState(4)
  const [nextKeyNum, setNextKeyNum] = useState(7)

  const ownerOfKey = useMemo(() => {
    const sorted = [...servers].sort((a, b) => a.angle - b.angle)
    const map = {}
    if (sorted.length === 0) return map
    for (const k of keys) {
      const target = sorted.find((s) => s.angle >= k.angle) || sorted[0]
      map[k.id] = target.id
    }
    return map
  }, [servers, keys])

  const addServer = () => {
    if (servers.length >= 5) return
    const angle = (nextSrvNum * 67) % 360
    setServers((prev) => [...prev, { id: `S${nextSrvNum}`, angle }])
    setNextSrvNum((n) => n + 1)
  }

  const removeServer = () => {
    if (servers.length <= 1) return
    setServers((prev) => prev.slice(0, -1))
  }

  const addKey = () => {
    const angle = (nextKeyNum * 53) % 360
    setKeys((prev) => [...prev, { id: `k${nextKeyNum}`, angle }])
    setNextKeyNum((n) => n + 1)
  }

  const reset = () => {
    setServers(INITIAL_SERVERS)
    setKeys(INITIAL_KEYS)
    setNextSrvNum(4)
    setNextKeyNum(7)
  }

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>💍 Consistent Hashing Ring Simulator</h3>
          <p className={styles.sub}>
            Mỗi Key đi theo chiều kim đồng hồ tới Server gần nhất. Thêm/xoá Server chỉ làm dịch chuyển ~1/N số Key.
          </p>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.btnPrimary} onClick={addServer} disabled={servers.length >= 5}>
          + Thêm Server ({servers.length})
        </button>
        <button type="button" className={styles.btn} onClick={removeServer} disabled={servers.length <= 1}>
          − Xoá Server (Crash)
        </button>
        <button type="button" className={styles.btn} onClick={addKey}>
          + Thêm Key ({keys.length})
        </button>
        <button type="button" className={styles.btn} onClick={reset}>
          ↺ Reset
        </button>
      </div>

      <div className={styles.svgWrap}>
        <svg width="280" height="280" viewBox="0 0 280 280" className={styles.svg} role="img" aria-label="Consistent Hashing Ring">
          <circle cx="140" cy="140" r="96" fill="none" stroke="rgba(148,163,184,0.3)" strokeWidth="2" />
          {keys.map((k) => {
            const pos = polarToXY(k.angle, 96)
            const srvIdx = servers.findIndex((s) => s.id === ownerOfKey[k.id])
            const color = NODE_COLORS[Math.max(0, srvIdx) % NODE_COLORS.length]
            return (
              <g key={k.id} transform={`translate(${pos.x}, ${pos.y})`}>
                <circle r="5" fill={color} />
                <text y="-9" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
                  {k.id}→{ownerOfKey[k.id]}
                </text>
              </g>
            )
          })}
          {servers.map((s, idx) => {
            const pos = polarToXY(s.angle, 96)
            const color = NODE_COLORS[idx % NODE_COLORS.length]
            return (
              <g key={s.id} transform={`translate(${pos.x}, ${pos.y})`}>
                <rect x="-13" y="-13" width="26" height="26" rx="6" fill={color} />
                <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
                  {s.id}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
