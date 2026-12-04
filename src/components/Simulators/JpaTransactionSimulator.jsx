import { useState } from 'react'
import styles from './Simulators.module.css'

export default function JpaTransactionSimulator() {
  const [tab, setTab] = useState('version') // 'version' | 'pool'
  const [useVersion, setUseVersion] = useState(true)
  const [propagation, setPropagation] = useState('REQUIRED')

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>🗄️ JPA Persistence Context &amp; @Transactional Simulator</h3>
          <p className={styles.sub}>
            Mô phỏng Lost Update với @Version Optimistic Locking và rủi ro cạn HikariCP Pool với REQUIRES_NEW.
          </p>
        </div>
        <div className={styles.pillBar} role="tablist" aria-label="Chế độ mô phỏng JPA">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'version'}
            className={styles.pill}
            onClick={() => setTab('version')}
          >
            🔒 @Version vs Lost Update
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pool'}
            className={styles.pill}
            onClick={() => setTab('pool')}
          >
            🏊 Propagation &amp; HikariCP
          </button>
        </div>
      </div>

      {tab === 'version' ? (
        <>
          <div className={styles.controls}>
            <button
              type="button"
              className={useVersion ? styles.btnPrimary : styles.btn}
              onClick={() => setUseVersion(true)}
            >
              ✅ Bật @Version (Optimistic Lock)
            </button>
            <button
              type="button"
              className={!useVersion ? styles.btnPrimary : styles.btn}
              onClick={() => setUseVersion(false)}
            >
              ⚠️ Tắt @Version (READ_COMMITTED)
            </button>
          </div>
          <div className={styles.logBox}>
            <div className={styles.logOk}>Trạng thái ban đầu: Wallet(balance=100, version=1)</div>
            <div className={styles.logOk}>Tx1 đọc balance=100, v=1 | Tx2 đọc balance=100, v=1</div>
            {useVersion ? (
              <>
                <div className={styles.logOk}>Tx1 UPDATE balance=70, version=2 WHERE id=1 AND version=1 -&gt; 1 row updated ✅</div>
                <div className={styles.logErr}>Tx2 UPDATE balance=80, version=2 WHERE id=1 AND version=1 -&gt; 0 rows -&gt; OptimisticLockingFailureException!</div>
                <div className={styles.logOk}>Tx2 retry đọc lại (balance=70, v=2) -&gt; trừ 20 -&gt; balance=50, v=3 (Chính xác!) ✅</div>
              </>
            ) : (
              <>
                <div className={styles.logOk}>Tx1 ghi balance=70 -&gt; Commit</div>
                <div className={styles.logErr}>Tx2 ghi đè balance=80 -&gt; Commit -&gt; LOST UPDATE (mất giao dịch -30 của Tx1)! ❌</div>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles.controls}>
            <button
              type="button"
              className={propagation === 'REQUIRED' ? styles.btnPrimary : styles.btn}
              onClick={() => setPropagation('REQUIRED')}
            >
              ✅ Propagation.REQUIRED
            </button>
            <button
              type="button"
              className={propagation === 'REQUIRES_NEW' ? styles.btnPrimary : styles.btn}
              onClick={() => setPropagation('REQUIRES_NEW')}
            >
              ⚠️ Propagation.REQUIRES_NEW (Pool max=2)
            </button>
          </div>
          <div className={styles.logBox}>
            {propagation === 'REQUIRED' ? (
              <>
                <div className={styles.logOk}>Thread-1 giữ Conn #1 -&gt; Gọi method con dùng chung Conn #1</div>
                <div className={styles.logOk}>Tổng connection sử dụng = 1/2 -&gt; Không deadlock pool ✅</div>
              </>
            ) : (
              <>
                <div className={styles.logErr}>Thread-1 giữ Conn #1 (suspend TX cha) -&gt; xin Conn #2</div>
                <div className={styles.logErr}>Thread-2 giữ Conn #2 (suspend TX cha) -&gt; chờ Conn #1</div>
                <div className={styles.logErr}>Cả 2 thread cùng chờ connection mới -&gt; HikariPool Connection Timeout Deadlock! ❌</div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
