export default {
  slug: 'spring-cloud-distributed',
  order: 12,
  title: 'Spring Cloud & Distributed Systems: Config, Discovery, Gateway, Resilience, Timeout Budget & Saga',
  emoji: '☁️',
  description:
    'Kiến trúc phân tán với Spring Cloud: Config vs Kubernetes ConfigMap, Service Discovery & Load Balancing, Spring Cloud Gateway, Resilience4j (Circuit Breaker, Retry, Bulkhead), Timeout Budget & Retry Amplification và Saga Pattern.',
  project: {
    name: 'Resilient API Gateway & Checkout Saga',
    desc: 'Thiết kế Spring Cloud Gateway với Rate Limiter + Circuit Breaker và kiểm soát Timeout Budget xuyên suốt 3 hop microservice.',
  },
  problems: [
    {
      icon: '🌪️',
      title: 'Retry Amplification (Retry Storm) làm sập hệ thống khi downstream chậm',
      desc: 'Service A retry 3 lần -> Service B retry 3 lần -> Service C nhận 9× traffic đúng lúc đang quá tải.',
    },
    {
      icon: '⏱️',
      title: 'Mất kiểm soát Timeout Budget giữa các hop',
      desc: 'Gateway timeout 2s nhưng gọi Service A (timeout 3s) -> Service B (timeout 3s): Gateway đã trả 504 cho client nhưng B vẫn tiếp tục xử lý tốn tài nguyên.',
    },
    {
      icon: '💔',
      title: 'Không có Circuit Breaker khiến thread pool cạn kiệt khi 1 dependency chết',
      desc: 'Mọi request đều chờ đủ 5s timeout trước khi fail, làm nghẽn toàn bộ hệ thống.',
    },
  ],
  concepts: [
    {
      name: 'Spring Cloud Gateway',
      icon: '🚪',
      explain:
        'Xây dựng trên Netty/WebFlux (non-blocking), làm nhiệm vụ định tuyến (Route, Predicate, Filter), Rate Limiting (Redis Token Bucket), JWT validation và Circuit Breaker ở biên hệ thống.',
      tip: 'Không thực hiện business logic nặng hoặc blocking JDBC bên trong Gateway Filter.',
      example: `spring.cloud.gateway.routes[0].uri: lb://order-service`,
    },
    {
      name: 'Resilience4j: Circuit Breaker, Retry & Bulkhead',
      icon: '🛡️',
      explain:
        'Circuit Breaker ngắt mạch (OPEN) khi tỷ lệ lỗi vượt ngưỡng (ví dụ 50%) để fail-fast. Retry chỉ dùng cho lỗi tạm thời (transient) và thao tác idempotent kèm exponential backoff + jitter. Bulkhead giới hạn số concurrent call tới từng downstream.',
      tip: 'Không bao giờ retry lỗi 400 Bad Request hoặc thao tác không idempotent.',
      example: `@CircuitBreaker(name = "payment", fallbackMethod = "fallback")
@Retry(name = "payment")`,
    },
    {
      name: 'Timeout Budget & Deadline Propagation',
      icon: '⏱️',
      explain:
        'Tổng timeout của các hop tuần tự phải nhỏ hơn deadline của caller. Truyền deadline còn lại qua header (hoặc gRPC deadline) để downstream hủy tác vụ nếu thời gian đã hết.',
      tip: 'Đặt timeout giảm dần hoặc tính theo `remainingDeadline` ở mỗi hop.',
      example: `long remainingMs = deadlineEpochMs - System.currentTimeMillis();`,
    },
    {
      name: 'Saga Pattern (Orchestration vs Choreography)',
      icon: '🎭',
      explain:
        'Thay cho 2PC phân tán, Saga chia giao dịch thành các local transaction tuần tự kèm Compensating Transaction để hoàn tác khi có bước thất bại. Choreography dùng event; Orchestration có bộ điều phối trung tâm dễ theo dõi.',
      tip: 'Mọi bước compensating trong Saga phải idempotent.',
      example: `OrderCreated -> ReserveStock -> ChargePayment (Fail -> ReleaseStock -> CancelOrder)`,
    },
    {
      name: 'Spring Cloud Config, Discovery & K8s Native',
      icon: '🧭',
      explain:
        'Trên hạ tầng VM truyền thống, Spring Cloud Config Server + Eureka lo cấu hình tập trung và Service Discovery. Khi chạy trên Kubernetes, `ConfigMap/Secret` và `K8s Service DNS` thay thế trực tiếp 2 thành phần này, giúp kiến trúc gọn nhẹ hơn.',
      tip: 'Nếu đã dùng Kubernetes, không cần dựng thêm Eureka Server.',
      example: `// K8s DNS: http://order-service.prod.svc.cluster.local:8080`,
    },
    {
      name: 'Spring Cloud Stream & Contract Testing',
      icon: '📜',
      explain:
        'Spring Cloud Stream trừu tượng hóa Kafka/RabbitMQ qua functional bindings (`Function<OrderEvent, PaymentEvent>`). Spring Cloud Contract đảm bảo Producer và Consumer không làm gãy schema API/Event của nhau.',
      tip: 'Nếu chỉ dùng thuần Kafka với nhiều tối ưu partition/offset, dùng trực tiếp Spring Kafka sẽ ít lớp trừu tượng hơn.',
      example: `spring.cloud.function.definition: processOrder`,
    },
  ],
  diagram: {
    title: 'Spring Cloud Gateway & Timeout Budget Flow',
    caption: 'Client -> Gateway (2s) -> Order (1.2s) -> Payment (0.6s)',
    nodes: [
      { id: 'gw', label: 'Spring Cloud Gateway', desc: 'RateLimit + Auth + 2000ms budget', layer: 'edge' },
      { id: 'ord', label: 'Order Service', desc: 'CircuitBreaker + Retry', layer: 's1' },
      { id: 'pay', label: 'Payment Service', desc: 'Bulkhead + 600ms timeout', layer: 's2' },
    ],
    flows: [
      ['gw', 'ord', 'Route + Deadline'],
      ['ord', 'pay', 'Resilient HTTP Call'],
    ],
  },
  demos: [
    {
      id: 'spring-resilience4j-demo',
      label: 'Java: Resilience4j @CircuitBreaker + @Retry',
      language: 'java',
      code: `import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.springframework.stereotype.Service;

@Service
public class PartnerGateway {
    @CircuitBreaker(name = "partner", fallbackMethod = "fallbackQuote")
    @Retry(name = "partner")
    public String fetchQuote(String sku) {
        return "QUOTE:" + sku;
    }

    String fallbackQuote(String sku, Throwable ex) {
        return "CACHED_QUOTE:" + sku;
    }
}`,
    },
    {
      id: 'js-timeout-budget-sim',
      label: 'JS: Mô phỏng Timeout Budget qua các Hop',
      language: 'javascript',
      code: `function checkHopBudget(totalBudgetMs, hopsCostMs) {
  let remaining = totalBudgetMs;
  for (const cost of hopsCostMs) {
    remaining -= cost;
    if (remaining <= 0) return { ok: false, remainingMs: 0 };
  }
  return { ok: true, remainingMs: remaining };
}
console.log(JSON.stringify(checkHopBudget(2000, [300, 800, 500])));
console.log(JSON.stringify(checkHopBudget(1000, [600, 500])));`,
    },
  ],
  codingChallenges: [
    {
      id: 'circuit-breaker-state-machine',
      title: 'Circuit Breaker State Machine',
      task: 'Viết hàm evaluateCircuitBreaker(outcomes, failureThresholdPct) nhận mảng `"OK"` / `"FAIL"`. Nếu tỷ lệ `"FAIL"` >= `failureThresholdPct` trả về `"OPEN"`, ngược lại `"CLOSED"`.',
      fnName: 'evaluateCircuitBreaker',
      starterCode: `function evaluateCircuitBreaker(outcomes, failureThresholdPct) {
  // TODO: tính % lỗi và trả về OPEN hoặc CLOSED
  return 'CLOSED';
}`,
      solution: `function evaluateCircuitBreaker(outcomes, failureThresholdPct) {
  if (!outcomes.length) return 'CLOSED';
  const fails = outcomes.filter((x) => x === 'FAIL').length;
  const pct = (fails / outcomes.length) * 100;
  return pct >= failureThresholdPct ? 'OPEN' : 'CLOSED';
}`,
      hint: 'Tính `(fails / outcomes.length) * 100` và so sánh với `failureThresholdPct`.',
      testCases: [
        { name: 'Opens when failure rate >= threshold', args: [['OK', 'FAIL', 'FAIL', 'OK'], 50], expected: 'OPEN' },
        { name: 'Stays closed below threshold', args: [['OK', 'OK', 'FAIL', 'OK'], 50], expected: 'CLOSED' },
      ],
      java: {
        starterCode: `import java.util.List;

public class CircuitBreakerEval {
    public String evaluate(List<String> outcomes, double thresholdPct) {
        return "CLOSED";
    }
}`,
        solution: `import java.util.List;

public class CircuitBreakerEval {
    public String evaluate(List<String> outcomes, double thresholdPct) {
        if (outcomes.isEmpty()) return "CLOSED";
        long fails = outcomes.stream().filter("FAIL"::equals).count();
        double pct = (fails * 100.0) / outcomes.size();
        return pct >= thresholdPct ? "OPEN" : "CLOSED";
    }
}`,
        checks: {
          mustContain: [
            { pattern: '"OPEN"', label: 'Trả về OPEN khi vượt ngưỡng lỗi' },
            { pattern: 'thresholdPct', label: 'So sánh tỷ lệ lỗi với ngưỡng' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldOpenWhenThresholdReached() {
    assertEquals("OPEN", new CircuitBreakerEval().evaluate(List.of("OK", "FAIL", "FAIL", "OK"), 50.0));
}`,
      },
    },
  ],
  interactive: {
    title: '⏱️ Máy tính Timeout Budget & Retry Amplification',
    description: 'Nhập tổng budget (ms), chi phí các hop (cộng dấu +) và số lần retry mỗi tầng để xem nguy cơ Retry Storm.',
    inputLabel: 'Tham số (budget=...,hops=...,retries=...)',
    inputPlaceholder: 'budget=2000,hops=400+600+500,retries=3',
    run: (input) => {
      const m = Object.fromEntries(
        String(input).split(',').map((p) => p.trim().split('=')).filter((a) => a.length === 2)
      );
      const budget = Number(m.budget) || 2000;
      const hops = (m.hops || '400+600+500').split('+').map((n) => Number(n) || 0);
      const retries = Math.max(1, Number(m.retries) || 3);
      const used = hops.reduce((a, b) => a + b, 0);
      const rem = budget - used;
      const amp = Math.pow(retries, hops.length);
      return `Budget còn lại: ${rem}ms (${rem > 0 ? 'OK' : 'TIMEOUT'}) | Hệ số nhân tải nếu cả ${hops.length} tầng đều retry ${retries}x = ${amp}x traffic!`;
    },
  },
  callouts: [
    {
      type: 'danger',
      icon: '🌪️',
      title: 'Tránh Retry Storm',
      body: 'Chỉ retry ở tầng biên (hoặc 1 tầng duy nhất) với backoff + jitter, và chỉ retry thao tác idempotent.',
    },
    {
      type: 'info',
      icon: '⏱️',
      title: 'Timeout Budget',
      body: 'Tổng timeout các hop tuần tự phải nhỏ hơn deadline của Gateway/Client.',
    },
  ],
  challenge: {
    title: 'Thiết kế Checkout Saga & Gateway Resilience',
    brief: 'Thiết kế luồng Checkout gồm Gateway -> Order -> Inventory -> Payment đảm bảo không bị Retry Storm.',
    scale: ['2,000 RPS', 'SLA < 800ms p99'],
    requirements: ['Timeout budget rõ ràng', 'Compensating transaction khi Payment fail'],
    steps: [
      { title: 'Đặt Timeout Budget', prompt: 'Phân bổ timeout cho từng hop.' },
      { title: 'Thiết kế Saga', prompt: 'Liệt kê các bước forward và compensating.' },
    ],
    rubric: ['Có Circuit Breaker + Bulkhead', 'Retry chỉ ở biên hợp lý với backoff + jitter', 'Saga có idempotency'],
  },
  quiz: [
    {
      q: 'Retry Amplification (Retry Storm) xảy ra khi nào?',
      options: [
        'Khi tắt toàn bộ retry',
        'Khi nhiều tầng service nối tiếp nhau đều tự retry đồng thời, nhân bội lượng request lên downstream đang quá tải',
        'Khi dùng HTTP/2',
        'Khi bật Circuit Breaker',
      ],
      answer: 1,
      explain:
        '3 tầng mỗi tầng retry 3 lần tạo ra 3×3×3 = 27× traffic; nên giới hạn retry ở tầng ngoài cùng hoặc dùng retry budget.',
    },
    {
      q: 'Trạng thái `HALF_OPEN` của Circuit Breaker dùng để làm gì?',
      options: [
        'Chặn toàn bộ traffic vĩnh viễn',
        'Cho phép một vài request thử nghiệm đi qua để kiểm tra xem downstream đã hồi phục chưa',
        'Tắt logging',
        'Xóa cache Redis',
      ],
      answer: 1,
      explain:
        'Sau khoảng `waitDurationInOpenState`, Circuit Breaker chuyển sang `HALF_OPEN` để thăm dò trước khi đóng mạch lại.',
    },
    {
      q: 'Trong Kubernetes, công cụ nào thường thay thế Spring Cloud Config Server và Eureka Discovery?',
      options: [
        'K8s ConfigMap/Secret và K8s Service DNS',
        'H2 Database',
        'Thymeleaf',
        'Spring Batch',
      ],
      answer: 0,
      explain:
        'Kubernetes cung cấp sẵn ConfigMap/Secret cho cấu hình và CoreDNS/Service cho discovery & load balancing.',
    },
    {
      q: 'Trong Saga Pattern, điều kiện bắt buộc của mọi Compensating Transaction là gì?',
      options: [
        'Phải chạy bằng WebFlux',
        'Phải idempotent và không được phụ thuộc vào dữ liệu đã bị xóa',
        'Phải chạy trên 1 thread duy nhất',
        'Phải dùng 2PC',
      ],
      answer: 1,
      explain:
        'Vì message có thể được gửi lại (at-least-once), compensating transaction phải idempotent.',
    },
    {
      q: 'Thuật toán nào nên kết hợp cùng Retry để tránh các client đồng loạt gửi lại request vào cùng một thời điểm?',
      options: [
        'Exponential Backoff + Jitter',
        'Fixed 0ms delay',
        'Round Robin',
        'Bubble Sort',
      ],
      answer: 0,
      explain:
        'Jitter (ngẫu nhiên hóa thời gian chờ) giúp phân tán tải retry thay vì tạo spike đồng loạt.',
    },
  ],
};
