import { useState } from 'react'
import styles from './Simulators.module.css'

const NUM_PARTITIONS = 4

function hashKey(key) {
  let h = 0
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0
  }
  return h % NUM_PARTITIONS
}

export default function KafkaSimulator() {
  const [consumers, setConsumers] = useState(2)
  const [rebalanceMode, setRebalanceMode] = useState('cooperative')
  const [keyInput, setKeyInput] = useState('order-42')
  const [partitions, setPartitions] = useState(() => [
    { leo: 2, committed: 2 },
    { leo: 1, committed: 1 },
    { leo: 1, committed: 0 },
    { leo: 0, committed: 0 },
  ])
  const [lastMsg, setLastMsg] = useState('Bấm "Produce Event" để xem key được băm vào đúng Partition.')

  const produceEvent = () => {
    const k = keyInput.trim() || 'default-key'
    const pIdx = hashKey(k)
    setPartitions((prev) =>
      prev.map((p, idx) => (idx === pIdx ? { ...p, leo: p.leo + 1 } : p))
    )
    setLastMsg(`📤 Key "${k}" -> băm vào Partition P${pIdx} (Consumer C${pIdx % consumers} phụ trách).`)
  }

  const pollAll = () => {
    setPartitions((prev) =>
      prev.map((p) => ({
        ...p,
        committed: Math.min(p.leo, p.committed + 1),
      }))
    )
    setLastMsg('⚡ Consumer Group đã poll & commit +1 offset trên các partition có lag.')
  }

  const totalLag = partitions.reduce((sum, p) => sum + (p.leo - p.committed), 0)

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>⚡ Kafka Partition, Consumer Group &amp; Lag Simulator</h3>
          <p className={styles.sub}>{lastMsg}</p>
        </div>
        <div className={styles.pillBar} role="tablist" aria-label="Chế độ Rebalance">
          <button
            type="button"
            role="tab"
            aria-selected={rebalanceMode === 'cooperative'}
            className={styles.pill}
            onClick={() => setRebalanceMode('cooperative')}
          >
            CooperativeSticky
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rebalanceMode === 'eager'}
            className={styles.pill}
            onClick={() => setRebalanceMode('eager')}
          >
            Eager (Stop-World)
          </button>
        </div>
      </div>

      <div className={styles.controls}>
        <input
          id="kafka-sim-key"
          name="kafkaSimKey"
          type="text"
          className={styles.input}
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="Partition Key..."
          aria-label="Partition Key"
        />
        <button type="button" className={styles.btnPrimary} onClick={produceEvent}>
          📤 Produce Event
        </button>
        <button type="button" className={styles.btn} onClick={pollAll} disabled={totalLag === 0}>
          ⚡ Consumer Poll (Lag: {totalLag})
        </button>
        <button
          type="button"
          className={styles.btn}
          disabled={consumers >= 5}
          onClick={() => setConsumers((c) => Math.min(5, c + 1))}
        >
          + Consumer ({consumers})
        </button>
        <button
          type="button"
          className={styles.btn}
          disabled={consumers <= 1}
          onClick={() => setConsumers((c) => Math.max(1, c - 1))}
        >
          − Consumer
        </button>
      </div>

      {consumers > NUM_PARTITIONS && (
        <div className={styles.warnBox}>
          ⚠️ Có {consumers} Consumers nhưng chỉ có {NUM_PARTITIONS} Partitions → {consumers - NUM_PARTITIONS} Consumer bị rỗi (idle)!
        </div>
      )}

      <div className={styles.partitionGrid}>
        {partitions.map((p, idx) => {
          const owner = idx % consumers
          const lag = p.leo - p.committed
          const cells = Array.from({ length: Math.min(12, p.leo) }, (_, i) => i)
          return (
            <div key={idx} className={styles.partitionCard}>
              <div className={styles.partitionHead}>
                <span>Partition P{idx}</span>
                <span className={styles.consumerTag}>Consumer C{owner}</span>
              </div>
              <div className={styles.lagBadge}>
                LEO: {p.leo} · Commit: {p.committed} · Lag: {lag}
              </div>
              <div className={styles.offsetTrack}>
                {cells.map((off) => (
                  <span
                    key={off}
                    className={`${styles.offsetCell} ${
                      off < p.committed ? styles.offsetDone : styles.offsetPending
                    }`}
                  >
                    #{off}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
