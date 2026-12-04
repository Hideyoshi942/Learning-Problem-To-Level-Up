import { useState } from 'react'
import styles from './Simulators.module.css'

const LIFECYCLE_STEPS = [
  { id: 'inst', label: '1. Instantiate', note: 'Gọi Constructor tạo raw object (chưa có dependency).' },
  { id: 'di', label: '2. Populate DI', note: 'Inject dependencies vào bean.' },
  { id: 'post', label: '3. @PostConstruct', note: 'Chạy init logic. ⚠️ AOP Proxy chưa bọc ở bước này!' },
  { id: 'bpp', label: '4. BeanPostProcessor', note: 'AbstractAutoProxyCreator bọc CGLIB/JDK Proxy quanh target.' },
  { id: 'ready', label: '5. Ready in Context', note: 'Bean sẵn sàng phục vụ qua Proxy.' },
  { id: 'destroy', label: '6. @PreDestroy', note: 'Dọn dẹp tài nguyên khi ApplicationContext đóng.' },
]

export default function SpringProxyLifecycleSimulator() {
  const [mode, setMode] = useState('proxy') // 'proxy' | 'lifecycle' | 'cache'
  const [callType, setCallType] = useState('external') // 'external' | 'self'
  const [orderMode, setOrderMode] = useState('retry-outer') // 'retry-outer' | 'tx-outer'
  const [lifeIdx, setLifeIdx] = useState(0)
  const [cacheMode, setCacheMode] = useState('setter') // 'setter' | 'constructor'

  const trace = (() => {
    if (callType === 'self') {
      return [
        { ok: false, text: 'caller -> target.placeOrder() (this.saveAudit() bypasses Proxy!)' },
        { ok: false, text: '⚠️ TransactionInterceptor KHÔNG chạy — @Transactional bị bỏ qua âm thầm' },
        { ok: true, text: 'target.saveAudit() chạy như hàm Java thường (no TX)' },
      ]
    }
    if (orderMode === 'retry-outer') {
      return [
        { ok: true, text: '1. Proxy -> RetryAdvisor (@Order(1)) Enter' },
        { ok: true, text: '2. TransactionInterceptor (@Order(100)) -> Begin TX 1' },
        { ok: true, text: '3. Target.placeOrder() -> DB Deadlock -> Rollback TX 1' },
        { ok: true, text: '4. RetryAdvisor -> Mở TX 2 sạch -> Commit TX 2 ✅' },
      ]
    }
    return [
      { ok: false, text: '1. Proxy -> TransactionInterceptor (@Order(1)) -> Begin TX 1' },
      { ok: false, text: '2. RetryAdvisor (@Order(100)) nằm TRONG TX 1' },
      { ok: false, text: '3. Lỗi DB -> TX 1 bị đánh dấu rollback-only' },
      { ok: false, text: '4. Retry lần 2 vẫn fail UnexpectedRollbackException ❌' },
    ]
  })()

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>🌱 Spring AOP Proxy &amp; Bean Lifecycle Simulator</h3>
          <p className={styles.sub}>
            Thử nghiệm cơ chế CGLIB Proxy, bẫy Self-Invocation, thứ tự @Order và vòng đời Bean.
          </p>
        </div>
        <div className={styles.pillBar} role="tablist" aria-label="Chế độ mô phỏng Spring">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'proxy'}
            className={styles.pill}
            onClick={() => setMode('proxy')}
          >
            🎭 AOP Proxy &amp; @Order
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'lifecycle'}
            className={styles.pill}
            onClick={() => setMode('lifecycle')}
          >
            🔄 Bean Lifecycle
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cache'}
            className={styles.pill}
            onClick={() => setMode('cache')}
          >
            🗄️ 3-Level Cache
          </button>
        </div>
      </div>

      {mode === 'proxy' ? (
        <>
          <div className={styles.controls}>
            <button
              type="button"
              className={callType === 'external' ? styles.btnPrimary : styles.btn}
              onClick={() => setCallType('external')}
            >
              ✅ External Call (qua Proxy)
            </button>
            <button
              type="button"
              className={callType === 'self' ? styles.btnPrimary : styles.btn}
              onClick={() => setCallType('self')}
            >
              ⚠️ Self-Invocation (this.method)
            </button>
            {callType === 'external' && (
              <button
                type="button"
                className={styles.btn}
                onClick={() => setOrderMode((m) => (m === 'retry-outer' ? 'tx-outer' : 'retry-outer'))}
              >
                🔀 Đổi @Order ({orderMode === 'retry-outer' ? 'Retry ngoài TX' : 'TX ngoài Retry'})
              </button>
            )}
          </div>

          <div className={styles.logBox}>
            {trace.map((item, idx) => (
              <div key={idx} className={item.ok ? styles.logOk : styles.logErr}>
                {item.text}
              </div>
            ))}
          </div>
        </>
      ) : mode === 'lifecycle' ? (
        <>
          <div className={styles.statsRow}>
            {LIFECYCLE_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                className={idx === lifeIdx ? styles.btnPrimary : styles.btn}
                onClick={() => setLifeIdx(idx)}
              >
                {st.label}
              </button>
            ))}
          </div>
          <div className={styles.logBox}>
            <div className={lifeIdx === 2 ? styles.logErr : styles.logOk}>
              <strong>{LIFECYCLE_STEPS[lifeIdx].label}:</strong> {LIFECYCLE_STEPS[lifeIdx].note}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={styles.controls}>
            <button
              type="button"
              className={cacheMode === 'setter' ? styles.btnPrimary : styles.btn}
              onClick={() => setCacheMode('setter')}
            >
              ✅ Setter/Field Injection (L3 Cache PASS)
            </button>
            <button
              type="button"
              className={cacheMode === 'constructor' ? styles.btnPrimary : styles.btn}
              onClick={() => setCacheMode('constructor')}
            >
              ❌ Constructor Injection (Cycle FAIL)
            </button>
          </div>
          <div className={styles.logBox}>
            {cacheMode === 'setter' ? (
              <>
                <div className={styles.logOk}>1. OrderService: createBeanInstance() -&gt; đưa ObjectFactory vào L3 (singletonFactories)</div>
                <div className={styles.logOk}>2. OrderService.populateBean() -&gt; cần PaymentService -&gt; tạo PaymentService</div>
                <div className={styles.logOk}>3. PaymentService cần OrderService -&gt; Hit L3 -&gt; getEarlyBeanReference() -&gt; chuyển sang L2 (earlySingletonObjects)</div>
                <div className={styles.logOk}>4. Hoàn tất cả 2 -&gt; Promote lên L1 (singletonObjects) ✅</div>
              </>
            ) : (
              <>
                <div className={styles.logErr}>1. OrderService: gọi constructor(PaymentService) — chưa có instance để đưa vào L3!</div>
                <div className={styles.logErr}>2. PaymentService: gọi constructor(OrderService) — L1, L2, L3 đều trống!</div>
                <div className={styles.logErr}>3. Throw BeanCurrentlyInCreationException ngay lúc startup ❌</div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
