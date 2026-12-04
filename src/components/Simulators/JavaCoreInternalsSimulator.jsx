import { useState } from 'react'
import styles from './Simulators.module.css'

export default function JavaCoreInternalsSimulator() {
  const [tab, setTab] = useState('hashmap') // 'hashmap' | 'jit'
  const [binSize, setBinSize] = useState(1)
  const [cap, setCap] = useState(16)
  const [mutableBug, setMutableBug] = useState(false)

  const [invocations, setInvocations] = useState(15000)
  const [optMode, setOptMode] = useState('orElse') // 'orElse' | 'orElseGet'

  const addCollision = () => {
    const next = binSize + 1
    setBinSize(next)
    if (next >= 8 && cap < 64) {
      setCap((c) => Math.min(64, c * 2))
    }
  }

  const resetHashMap = () => {
    setBinSize(1)
    setCap(16)
    setMutableBug(false)
  }

  const bucketType = binSize >= 8 && cap >= 64 ? '🌳 Red-Black Tree (O(log n))' : '🔗 LinkedList (O(n))'
  const jitTier = invocations < 1500 ? 'Tier 0: Interpreter' : invocations < 10000 ? 'Tier 1-3: C1 Compiler' : 'Tier 4: C2 (Inlining + Escape Analysis Stack Alloc)'

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>☕ Java Core &amp; JVM Internals Simulator</h3>
          <p className={styles.sub}>
            Mô phỏng HashMap Treeify (Java 8+), Mutable Key Leak, JIT Tiered Compilation và bẫy Optional.orElse().
          </p>
        </div>
        <div className={styles.pillBar} role="tablist" aria-label="Chế độ mô phỏng Java">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hashmap'}
            className={styles.pill}
            onClick={() => setTab('hashmap')}
          >
            🗺️ HashMap Bucket &amp; Treeify
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'jit'}
            className={styles.pill}
            onClick={() => setTab('jit')}
          >
            ⚡ JIT C1/C2 &amp; Optional Trap
          </button>
        </div>
      </div>

      {tab === 'hashmap' ? (
        <>
          <div className={styles.statsRow}>
            <span className={styles.statChip}>📦 Bin Size: <strong>{binSize}</strong></span>
            <span className={styles.statChip}>📏 Table Capacity: <strong>{cap}</strong></span>
            <span className={styles.statChip}>Cấu trúc Bucket: <strong>{bucketType}</strong></span>
          </div>
          <div className={styles.controls}>
            <button type="button" className={styles.btnPrimary} onClick={addCollision}>
              ➕ Thêm Key trùng Hash (+1)
            </button>
            <button type="button" className={styles.btn} onClick={() => setMutableBug((b) => !b)}>
              {mutableBug ? '✅ Key Immutable' : '⚠️ Giả lập Mutable Key'}
            </button>
            <button type="button" className={styles.btn} onClick={resetHashMap}>
              ↺ Reset
            </button>
          </div>
          <div className={styles.logBox}>
            <div className={binSize >= 8 && cap >= 64 ? styles.logOk : styles.logOk}>
              {binSize < 8
                ? `Bucket đang có ${binSize} node (< 8) -> giữ nguyên LinkedList.`
                : cap < 64
                  ? `Bucket đạt ${binSize} (>= 8) nhưng capacity=${cap} (< 64) -> HashMap ưu tiên resize lên ${Math.min(64, cap * 2)} trước!`
                  : `Bucket đạt ${binSize} (>= 8) & capacity=${cap} (>= 64) -> Treeify thành Red-Black Tree! ✅`}
            </div>
            {mutableBug && (
              <div className={styles.logErr}>
                ❌ Key bị sửa field làm đổi hashCode() -&gt; map.get(key) tìm sai bucket và trả về null (Memory Leak)!
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles.controls}>
            {[500, 2500, 15000].map((n) => (
              <button
                key={n}
                type="button"
                className={invocations === n ? styles.btnPrimary : styles.btn}
                onClick={() => setInvocations(n)}
              >
                {n.toLocaleString()} calls
              </button>
            ))}
            <button
              type="button"
              className={optMode === 'orElse' ? styles.btn : styles.btnPrimary}
              onClick={() => setOptMode((m) => (m === 'orElse' ? 'orElseGet' : 'orElse'))}
            >
              Optional: {optMode}()
            </button>
          </div>
          <div className={styles.logBox}>
            <div className={styles.logOk}>🔥 JIT Status: <strong>{jitTier}</strong></div>
            <div className={optMode === 'orElse' ? styles.logErr : styles.logOk}>
              {optMode === 'orElse'
                ? '⚠️ Optional.of("OK").orElse(insertDbDefault()) -> VẪN CHẠY insertDbDefault() dù không null! ❌'
                : '✅ Optional.of("OK").orElseGet(() -> insertDbDefault()) -> KHÔNG chạy supplier khi đã có giá trị!'}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
