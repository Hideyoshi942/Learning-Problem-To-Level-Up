import { useState } from 'react'
import styles from './Simulators.module.css'

const SCENARIOS = [
  {
    id: 'actuator',
    label: 'GET /actuator/health',
    steps: [
      { ok: true, text: '1. FilterChainProxy -> Khớp SecurityFilterChain @Order(1) (/actuator/**)' },
      { ok: true, text: '2. AuthorizationFilter -> permitAll() cho /actuator/health -> 200 OK ✅' },
    ],
  },
  {
    id: 'ok',
    label: 'GET /api/orders/101 (JWT + Owner)',
    steps: [
      { ok: true, text: '1. FilterChainProxy -> Chain @Order(2) (/api/**)' },
      { ok: true, text: '2. BearerTokenAuthenticationFilter -> Verify JWKS OK -> SecurityContextHolder' },
      { ok: true, text: '3. DispatcherServlet -> @PreAuthorize(isOwner) PASS -> 200 OK ✅' },
    ],
  },
  {
    id: 'unauth',
    label: 'GET /api/orders/101 (JWT hết hạn)',
    steps: [
      { ok: true, text: '1. FilterChainProxy -> Chain @Order(2) (/api/**)' },
      { ok: false, text: '2. BearerTokenAuthenticationFilter -> JwtValidationException -> 401 Unauthorized ❌' },
    ],
  },
  {
    id: 'idor',
    label: 'GET /api/orders/999 (IDOR: User khác)',
    steps: [
      { ok: true, text: '1. FilterChainProxy -> BearerTokenAuthenticationFilter (JWT hợp lệ)' },
      { ok: true, text: '2. AuthorizationFilter URL check -> authenticated() PASS' },
      { ok: false, text: '3. MethodSecurity (@PreAuthorize ownerId == auth.name) -> 403 Forbidden (Chặn IDOR!) 🛡️' },
    ],
  },
  {
    id: 'valid',
    label: 'POST /api/orders (DTO sai @Valid)',
    steps: [
      { ok: true, text: '1. SecurityFilterChain PASS -> DispatcherServlet -> HandlerInterceptor.preHandle()' },
      { ok: false, text: '2. RequestResponseBodyMethodProcessor (@Valid) -> MethodArgumentNotValidException' },
      { ok: false, text: '3. @RestControllerAdvice -> Trả về 400 Bad Request ProblemDetail (RFC 9457) 📋' },
    ],
  },
]

export default function SpringSecurityMvcSimulator() {
  const [selected, setSelected] = useState('ok')
  const current = SCENARIOS.find((s) => s.id === selected) || SCENARIOS[0]

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>🔐 Spring Security FilterChain &amp; MVC Pipeline Tracer</h3>
          <p className={styles.sub}>
            Chọn kịch bản HTTP Request để xem luồng xử lý qua FilterChainProxy, SecurityContext, @PreAuthorize và ProblemDetail.
          </p>
        </div>
      </div>

      <div className={styles.controls}>
        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={sc.id === selected ? styles.btnPrimary : styles.btn}
            onClick={() => setSelected(sc.id)}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <div className={styles.logBox}>
        {current.steps.map((st, idx) => (
          <div key={idx} className={st.ok ? styles.logOk : styles.logErr}>
            {st.text}
          </div>
        ))}
      </div>
    </div>
  )
}
