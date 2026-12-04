export default {
  slug: 'spring-production-observability',
  order: 9,
  title: 'Production Readiness: Actuator, Micrometer, OTel Tracing, HikariCP, Graceful Shutdown & AOT/CDS',
  emoji: '📡',
  description:
    'Vận hành Spring Boot trên production: Actuator health (liveness vs readiness), Micrometer Observation API, Distributed Tracing (OTel) & MDC, định cỡ HikariCP, Graceful Shutdown, JVM trong container và AOT/CDS.',
  project: {
    name: 'Production-Grade Observable Service',
    desc: 'Cấu hình Actuator probes cho Kubernetes, Observation API cho metrics/tracing, HikariCP pool sizing và graceful shutdown.',
  },
  problems: [
    {
      icon: '💀',
      title: 'Liveness probe trỏ vào DB khiến Kubernetes restart toàn bộ pod khi DB chập chờn',
      desc: 'Đưa kiểm tra Postgres/Redis vào `/actuator/health/liveness`: khi DB chậm 5 giây, K8s tưởng app chết và restart hàng loạt gây cascading failure.',
    },
    {
      icon: '🔌',
      title: 'HikariCP pool quá lớn (100 connections/pod × 20 pods = 2000) làm sập Postgres',
      desc: 'Đặt `maximum-pool-size` quá lớn gây context switch và contention trên CPU của database.',
    },
    {
      icon: '✂️',
      title: 'Rolling deploy làm đứt ngang các HTTP request đang xử lý',
      desc: 'Thiếu `server.shutdown=graceful` khiến container bị SIGKILL ngay lập tức khi đang ghi dữ liệu.',
    },
  ],
  concepts: [
    {
      name: 'Actuator: Liveness vs Readiness Probes',
      icon: '💓',
      explain:
        'Liveness (`/actuator/health/liveness`) chỉ kiểm tra JVM/app còn sống không (không check DB/Redis ngoài). Readiness (`/actuator/health/readiness`) kiểm tra app đã sẵn sàng nhận traffic chưa (có thể check DB).',
      tip: 'Bật `management.endpoint.health.probes.enabled=true` khi chạy trên Kubernetes.',
      example: `management.endpoint.health.probes.enabled: true`,
    },
    {
      name: 'Micrometer Metrics & Observation API',
      icon: '📊',
      explain:
        'Spring Boot 3+ dùng Micrometer `ObservationRegistry` thống nhất cả Metrics (Prometheus) lẫn Tracing (OpenTelemetry) chỉ với một API (`Observation.createNotStarted(...)` hoặc `@Observed`).',
      tip: 'Tránh gắn tag có cardinality cao (như `userId`, `orderId`) vào metrics vì sẽ làm nổ RAM Prometheus.',
      example: `Observation.createNotStarted("payment.charge", registry).observe(() -> charge());`,
    },
    {
      name: 'Distributed Tracing & Structured Logs (MDC)',
      icon: '🔍',
      explain:
        'Micrometer Tracing + OpenTelemetry tự động gắn `traceId` và `spanId` vào HTTP header (`traceparent`) và SLF4J MDC, giúp gom toàn bộ log của một request xuyên qua nhiều microservice.',
      tip: 'Xuất log dạng JSON (`logging.structured.format.console=ecs` trong Boot 3.4+) để ELK/Loki parse trực tiếp.',
      example: `logging.structured.format.console: ecs`,
    },
    {
      name: 'HikariCP Pool Sizing & Leak Detection',
      icon: '🏊',
      explain:
        'Công thức chuẩn của HikariCP: `pool_size = (core_count * 2) + effective_spindle_count` (thường 10–20 cho mỗi service instance). Bật `leak-detection-threshold: 5000` ở staging để bắt kết nối không được đóng.',
      tip: 'Pool nhỏ nhưng transaction ngắn luôn nhanh hơn pool khổng lồ.',
      example: `spring.datasource.hikari.maximum-pool-size: 15
spring.datasource.hikari.connection-timeout: 3000`,
    },
    {
      name: 'Graceful Shutdown & AOT / CDS',
      icon: '🛑',
      explain:
        '`server.shutdown=graceful` ngừng nhận request mới khi nhận SIGTERM và chờ các request đang chạy hoàn tất tối đa `spring.lifecycle.timeout-per-shutdown-phase=30s`. CDS (Class Data Sharing) và Spring AOT giúp giảm thời gian khởi động 30–50% mà không cần GraalVM Native Image.',
      tip: 'Đảm bảo `terminationGracePeriodSeconds` của K8s lớn hơn timeout shutdown của Spring Boot.',
      example: `server.shutdown: graceful
spring.lifecycle.timeout-per-shutdown-phase: 30s`,
    },
    {
      name: 'GraalVM Native Image (RuntimeHints) & CRaC',
      icon: '⚡',
      explain:
        'Build GraalVM Native Image cần khai báo `RuntimeHintsRegistrar` cho reflection/proxy/resources không tĩnh. **CRaC** (Coordinated Restore at Checkpoint) chụp snapshot JVM đã warmup để khởi động lại < 50ms mà vẫn giữ được JIT C2.',
      tip: 'Với đa số service chạy lâu dài trên K8s, JVM + AppCDS/CRaC cho peak throughput cao hơn Native Image.',
      example: `class MyHints implements RuntimeHintsRegistrar {
  public void registerHints(RuntimeHints h, ClassLoader cl) { h.resources().registerPattern("*.sql"); }
}`,
    },
    {
      name: 'OpenRewrite Upgrade Playbook (Boot 2 -> 3 -> 4)',
      icon: '🔄',
      explain:
        'Dùng **OpenRewrite** (`rewrite-spring`) để tự động hóa nâng cấp hàng trăm file khi lên Spring Boot 3/4: `javax.* -> jakarta.*`, Security `authorizeRequests -> authorizeHttpRequests`, `RestTemplate -> RestClient`, Jackson 2 -> 3.',
      tip: 'Chạy OpenRewrite theo từng bước minor/major và kiểm chứng bằng bộ test Testcontainers.',
      example: `mvn -U org.openrewrite.maven:rewrite-maven-plugin:run -Drewrite.recipeArtifactCoordinates=...`,
    },
  ],
  diagram: {
    title: 'Observability & Graceful Shutdown Lifecycle',
    caption: 'Traffic -> Observation (Metrics + Trace + MDC) -> HikariCP -> Graceful SIGTERM',
    nodes: [
      { id: 'k8s', label: 'K8s Ingress / Probes', desc: 'Liveness & Readiness tách biệt', layer: 'edge' },
      { id: 'obs', label: 'Observation API', desc: 'Prometheus Metrics + OTel Trace + MDC', layer: 'obs' },
      { id: 'pool', label: 'HikariCP Pool (10-20)', desc: 'Bounded DB connections', layer: 'db' },
      { id: 'sig', label: 'SIGTERM Graceful Shutdown', desc: 'Drain in-flight requests trước khi thoát', layer: 'ops' },
    ],
    flows: [
      ['k8s', 'obs', 'Route ready traffic'],
      ['obs', 'pool', 'Timed DB query'],
      ['k8s', 'sig', 'Rolling update SIGTERM'],
    ],
  },
  demos: [
    {
      id: 'spring-observability-demo',
      label: 'Java: Micrometer Observation API',
      language: 'java',
      code: `import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import org.springframework.stereotype.Service;

@Service
public class PaymentMetricsService {
    private final ObservationRegistry registry;

    public PaymentMetricsService(ObservationRegistry registry) {
        this.registry = registry;
    }

    public String process(String provider) {
        return Observation.createNotStarted("payment.process", registry)
            .lowCardinalityKeyValue("provider", provider)
            .observe(() -> "OK:" + provider);
    }
}`,
    },
    {
      id: 'js-hikari-sizing-sim',
      label: 'JS: Tính toán tổng DB Connections khi Scale Pods',
      language: 'javascript',
      code: `function checkDbCapacity(pods, poolPerPod, dbMaxConnections) {
  const total = pods * poolPerPod;
  return {
    totalRequested: total,
    safe: total <= dbMaxConnections * 0.8,
    recommendation: total > dbMaxConnections * 0.8 ? 'REDUCE_POOL_SIZE' : 'OK',
  };
}
console.log(JSON.stringify(checkDbCapacity(10, 15, 200)));
console.log(JSON.stringify(checkDbCapacity(20, 50, 200)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'k8s-probe-evaluator',
      title: 'Actuator Liveness vs Readiness Evaluator',
      task: 'Viết hàm evaluateProbes(jvmAlive, dbUp, shuttingDown) trả về `{ liveness: "UP"|"DOWN", readiness: "UP"|"OUT_OF_SERVICE" }`. Liveness chỉ phụ thuộc `jvmAlive`; Readiness chỉ `"UP"` khi `jvmAlive && dbUp && !shuttingDown`.',
      fnName: 'evaluateProbes',
      starterCode: `function evaluateProbes(jvmAlive, dbUp, shuttingDown) {
  // TODO: tách bạch liveness và readiness
  return { liveness: 'DOWN', readiness: 'OUT_OF_SERVICE' };
}`,
      solution: `function evaluateProbes(jvmAlive, dbUp, shuttingDown) {
  return {
    liveness: jvmAlive ? 'UP' : 'DOWN',
    readiness: jvmAlive && dbUp && !shuttingDown ? 'UP' : 'OUT_OF_SERVICE',
  };
}`,
      hint: 'Không đưa `dbUp` hay `shuttingDown` vào `liveness`.',
      testCases: [
        {
          name: 'DB down keeps liveness UP but readiness OUT_OF_SERVICE',
          args: [true, false, false],
          expected: { liveness: 'UP', readiness: 'OUT_OF_SERVICE' },
        },
        {
          name: 'All healthy',
          args: [true, true, false],
          expected: { liveness: 'UP', readiness: 'UP' },
        },
      ],
      java: {
        starterCode: `public class ProbeEvaluator {
    public record ProbeStatus(String liveness, String readiness) {}

    public ProbeStatus evaluate(boolean jvmAlive, boolean dbUp, boolean shuttingDown) {
        return new ProbeStatus("DOWN", "OUT_OF_SERVICE");
    }
}`,
        solution: `public class ProbeEvaluator {
    public record ProbeStatus(String liveness, String readiness) {}

    public ProbeStatus evaluate(boolean jvmAlive, boolean dbUp, boolean shuttingDown) {
        String live = jvmAlive ? "UP" : "DOWN";
        String ready = (jvmAlive && dbUp && !shuttingDown) ? "UP" : "OUT_OF_SERVICE";
        return new ProbeStatus(live, ready);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'OUT_OF_SERVICE', label: 'Trả về OUT_OF_SERVICE khi chưa sẵn sàng nhận traffic' },
          ],
          mustNotContain: [
            { pattern: 'new ProbeStatus\\("DOWN", "OUT_OF_SERVICE"\\)', label: 'Không hardcode kết quả' },
          ],
        },
        junitTest: `@Test
void shouldKeepLivenessUpWhenDbIsDown() {
    var s = new ProbeEvaluator().evaluate(true, false, false);
    assertEquals("UP", s.liveness());
    assertEquals("OUT_OF_SERVICE", s.readiness());
}`,
      },
    },
  ],
  caseStudy: {
    id: 'case-hikari-exhaustion',
    title: 'Sự cố cạn HikariCP Pool trên Production',
    scenario: 'Service Checkout chạy 12 pods, mỗi pod `maximum-pool-size=30`. Khi đối tác thanh toán chậm 8 giây, toàn bộ request trả về 500 `HikariPool-1 - Connection is not available, request timed out after 30000ms`.',
    context: ['12 pods × 30 connections = 360 connections', 'Gọi HTTP đối tác nằm bên trong @Transactional'],
    steps: [
      { title: 'Tìm nguyên nhân gốc', prompt: 'Vì sao đối tác HTTP chậm lại làm cạn DB Connection Pool?', hint: 'Kiểm tra phạm vi @Transactional.' },
      { title: 'Đề xuất khắc phục', prompt: 'Nêu 3 hành động cần làm ngay để xử lý dứt điểm.', hint: 'TransactionTemplate, HTTP timeout, Pool sizing.' },
    ],
    expertAnalysis: '1) Tách lời gọi HTTP đối tác ra khỏi @Transactional bằng TransactionTemplate. 2) Đặt connect/read timeout 2-3s trên RestClient. 3) Giảm HikariCP pool mỗi pod xuống ~12-15 và bật `leak-detection-threshold`.',
    rubric: ['Nhận diện HTTP I/O nằm trong @Transactional', 'Đặt timeout cho HTTP client', 'Điều chỉnh HikariCP pool size hợp lý'],
  },
  interactive: {
    title: '🏊 Máy tính định cỡ HikariCP & Pod Capacity',
    description: 'Nhập số lượng pod, số CPU core mỗi pod và max_connections của DB để kiểm tra an toàn.',
    inputLabel: 'Tham số (pods=...,cores=...,dbMax=...)',
    inputPlaceholder: 'pods=8,cores=4,dbMax=200',
    run: (input) => {
      const m = Object.fromEntries(
        String(input).split(',').map((p) => p.trim().split('=')).filter((a) => a.length === 2)
      );
      const pods = Math.max(1, Number(m.pods) || 8);
      const cores = Math.max(1, Number(m.cores) || 4);
      const dbMax = Math.max(10, Number(m.dbMax) || 200);
      const recommendedPerPod = Math.min(20, cores * 2 + 1);
      const total = pods * recommendedPerPod;
      const safeLimit = Math.floor(dbMax * 0.8);
      const status = total <= safeLimit ? '✅ AN TOÀN' : '⚠️ QUÁ TẢI DB (cần giảm pool/pod hoặc dùng PgBouncer)';
      return `Gợi ý pool/pod = ${recommendedPerPod} | Tổng connections = ${total}/${dbMax} (ngưỡng an toàn <= ${safeLimit}) -> ${status}`;
    },
  },
  templates: [
    {
      id: 'spring-observability-prod-yaml',
      title: 'Template: Production Actuator, Micrometer & Graceful Shutdown',
      filename: 'spring-observability-prod.yml',
      content: `server:
  shutdown: graceful
spring:
  lifecycle.timeout-per-shutdown-phase: 30s
  datasource.hikari:
    maximum-pool-size: 15
    connection-timeout: 3000
    leak-detection-threshold: 5000
management:
  endpoint.health.probes.enabled: true
  endpoints.web.exposure.include: health,info,prometheus
  tracing.sampling.probability: 0.1`,
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '💓',
      title: 'Tách bạch Liveness và Readiness',
      body: 'Không đưa kiểm tra DB/Redis vào Liveness Probe để tránh Kubernetes restart hàng loạt pod khi DB chậm tạm thời.',
    },
    {
      type: 'info',
      icon: '📊',
      title: 'Cardinality trong Metrics',
      body: 'Chỉ gắn tag ít giá trị (status, provider) vào Prometheus metrics; gắn userId/orderId vào Trace hoặc MDC log.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao không nên đưa kiểm tra kết nối Database vào Liveness Probe của Kubernetes?',
      options: [
        'Vì Actuator không hỗ trợ DB health check',
        'Vì nếu DB chập chờn tạm thời, K8s sẽ restart toàn bộ pod gây cascading failure thay vì chỉ ngắt traffic qua Readiness',
        'Vì Liveness Probe chỉ chạy 1 lần lúc khởi động',
        'Vì K8s chỉ đọc được Readiness',
      ],
      answer: 1,
      explain:
        'Readiness probe ngắt traffic vào pod khi DB lỗi; Liveness probe chỉ nên restart pod khi chính tiến trình JVM bị treo/deadlock.',
    },
    {
      q: 'Trong Micrometer Metrics, vì sao phải tránh đưa `userId` hoặc `orderId` vào metric tag?',
      options: [
        'Vì Micrometer chỉ nhận số nguyên',
        'Vì high-cardinality tags tạo ra hàng triệu time-series làm nổ bộ nhớ Prometheus',
        'Vì vi phạm chuẩn HTTP/2',
        'Vì làm chậm JDBC',
      ],
      answer: 1,
      explain:
        'Mỗi tổ hợp tag value tạo một time-series mới trong Prometheus; dùng `lowCardinalityKeyValue` cho metrics và `highCardinalityKeyValue` cho trace/span.',
    },
    {
      q: 'Cấu hình nào bật chế độ chờ request đang chạy hoàn tất trước khi tắt Spring Boot?',
      options: [
        'spring.main.lazy-initialization=true',
        'server.shutdown=graceful',
        'management.endpoints.web.exposure.include=*',
        'spring.jpa.open-in-view=false',
      ],
      answer: 1,
      explain:
        '`server.shutdown=graceful` kết hợp `spring.lifecycle.timeout-per-shutdown-phase` giúp drain các request đang xử lý khi nhận SIGTERM.',
    },
    {
      q: 'Giải pháp nào giúp giảm 30-50% thời gian khởi động Spring Boot trên JVM mà không cần biên dịch Native Image?',
      options: [
        'AppCDS (Class Data Sharing) & Spring AOT cache',
        'Tăng heap -Xmx lên 32GB',
        'Dùng Prototype scope cho mọi bean',
        'Tắt toàn bộ logging',
      ],
      answer: 0,
      explain:
        'Spring Boot 3.3+ hỗ trợ tốt CDS / AOT cache giúp JVM nạp class metadata đã tối ưu sẵn cực nhanh.',
    },
    {
      q: 'Cấu hình nào giúp phát hiện sớm kết nối DB bị quên đóng (connection leak) trong HikariCP ở môi trường staging?',
      options: [
        'spring.datasource.hikari.leak-detection-threshold=5000',
        'spring.jpa.show-sql=true',
        'server.shutdown=immediate',
        'management.health.db.enabled=false',
      ],
      answer: 0,
      explain:
        '`leak-detection-threshold` ghi log stacktrace cảnh báo nếu một connection bị giữ quá số ms quy định.',
    },
    {
      q: 'Công nghệ nào cho phép JVM chụp snapshot trạng thái đã warmup và khởi động lại dưới 50ms mà vẫn giữ JIT C2?',
      options: [
        'CRaC (Coordinated Restore at Checkpoint)',
        'H2 Database',
        'ShedLock',
        'Open-in-View',
      ],
      answer: 0,
      explain:
        'Spring Boot 3.2+ hỗ trợ CRaC để khôi phục nhanh từ checkpoint đã warmup.',
    },
  ],
};
