export default {
  slug: 'spring-cloud-microservices-resilience',
  order: 49,
  title: 'Spring Cloud, Microservices & Resilience4j',
  emoji: '🛡️',
  description: 'Thiết kế hệ thống phân tán chịu lỗi: Spring Cloud Gateway, Declarative HTTP Clients (@HttpExchange/RestClient), Resilience4j Circuit Breaker, Retry with Exponential Backoff + Full Jitter, Bulkhead, TimeLimiter và Externalized Config.',
  project: 'Xây dựng API Gateway và Payment Service Client có khả năng tự phục hồi (self-healing) trước downstream latency spike, tránh cascading failure và thundering herd.',
  problems: [
    'Cascading failure: một downstream service chậm làm nghẽn toàn bộ thread pool của upstream service.',
    'Thundering herd: hàng nghìn client retry cùng lúc theo chu kỳ cố định đánh sập service đang hồi phục.',
    'Duplicate side-effect: retry POST/PATCH không idempotent gây trừ tiền hoặc tạo đơn hàng trùng lặp.'
  ],
  concepts: [
    {
      name: 'Spring Cloud Gateway (Predicates, Filters & Rate Limiting)',
      icon: '🚪',
      explain: 'Spring Cloud Gateway đóng vai trò Edge Router dựa trên Project Reactor (non-blocking Netty). Request đi qua Route Predicate (khớp path, header, method) rồi qua GatewayFilter (rewrite path, thêm header, circuit breaker, Redis Token Bucket Rate Limiter) trước khi forward tới downstream.',
      tip: 'Luôn đặt Redis Rate Limiter ở Gateway để chặn traffic đột biến trước khi chạm tới business service.',
      example: 'spring.cloud.gateway.routes[0].predicates[0]=Path=/api/orders/**\nspring.cloud.gateway.routes[0].filters[0]=RequestRateLimiter'
    },
    {
      name: 'Declarative HTTP Clients (RestClient & @HttpExchange)',
      icon: '🔌',
      explain: 'Từ Spring Framework 6 / Boot 3, RestClient (đồng bộ, fluent API thay thế RestTemplate) kết hợp @HttpExchange cho phép định nghĩa HTTP client bằng Java interface khai báo, không cần boilerplate code như OpenFeign cũ.',
      tip: 'Luôn cấu hình connectTimeout và readTimeout tường minh trên HttpClient/RestClient; timeout mặc định vô hạn là nguyên nhân hàng đầu gây treo thread.',
      example: '@HttpExchange("/payments")\npublic interface PaymentClient {\n  @GetExchange("/{id}")\n  PaymentDto getPayment(@PathVariable String id);\n}'
    },
    {
      name: 'Resilience4j Circuit Breaker (Closed / Open / Half-Open)',
      icon: '⚡',
      explain: 'Circuit Breaker theo dõi tỷ lệ lỗi (failureRateThreshold) hoặc slow call (slowCallRateThreshold) trong sliding window. Khi vượt ngưỡng, mạch chuyển từ CLOSED sang OPEN để fail-fast ngay lập tức (trả fallback), sau waitDurationInOpenState chuyển sang HALF-OPEN thử vài request trước khi đóng lại.',
      tip: 'Phân biệt lỗi nghiệp vụ (400 Bad Request, 404) với lỗi hệ thống (5xx, Timeout) bằng ignoreExceptions để không mở mạch oan.',
      example: '@CircuitBreaker(name = "paymentSvc", fallbackMethod = "fallbackPay")\npublic PayResult pay(PayReq req) { ... }'
    },
    {
      name: 'Retry với Exponential Backoff + Full Jitter',
      icon: '🔁',
      explain: 'Retry chỉ an toàn cho operation idempotent (GET, PUT hoặc POST có Idempotency-Key). Thay vì retry đều đặn, dùng Exponential Backoff (delay = base * 2^attempt) kết hợp Full Jitter (random(0, min(cap, delay))) để phân tán tải và tránh thundering herd.',
      tip: 'Đặt @Retry bọc ngoài @CircuitBreaker hoặc ngược lại tùy chiến lược: nếu muốn Circuit Breaker đếm từng lần retry thất bại hay chỉ đếm kết quả cuối cùng, hãy cấu hình aspectOrder rõ ràng.',
      example: 'delay = Math.random() * Math.min(maxDelayMs, baseMs * Math.pow(2, attempt))'
    },
    {
      name: 'Bulkhead (Semaphore vs ThreadPool) & TimeLimiter',
      icon: '🧱',
      explain: 'Bulkhead cô lập tài nguyên để một dependency chậm không chiếm hết thread của toàn app. SemaphoreBulkhead giới hạn số concurrent call trên caller thread (nhẹ, hợp non-blocking/sync nhanh); ThreadPoolBulkhead dùng thread pool riêng (cách ly hoàn toàn nhưng tốn context switch). TimeLimiter giới hạn tổng thời gian chờ của CompletableFuture.',
      tip: 'Dùng SemaphoreBulkhead cho đa số service call có timeout rõ ràng; dùng ThreadPoolBulkhead khi gọi thư viện blocking không hỗ trợ interrupt.',
      example: '@Bulkhead(name = "inventorySvc", type = Bulkhead.Type.SEMAPHORE)'
    },
    {
      name: 'Externalized Config & Graceful Refresh',
      icon: '⚙️',
      explain: 'Trong microservices, cấu hình (timeout, feature flag, rate limit) được tách khỏi artifact qua Spring Cloud Config Server hoặc Kubernetes ConfigMap/Secret. Với @RefreshScope hoặc Spring Cloud Bus, bean nhận cấu hình mới mà không cần restart pod.',
      tip: 'Tránh lạm dụng @RefreshScope cho bean giữ connection pool (DataSource) vì refresh sẽ đóng pool đột ngột; ưu tiên @ConfigurationProperties cho các tham số động nhẹ.',
      example: '@RefreshScope\n@RestController\nclass FeatureController { @Value("${app.promo.enabled}") boolean enabled; }'
    }
  ],
  demos: [
    {
      title: 'Java: Resilience4j @CircuitBreaker + @Retry + Fallback',
      language: 'java',
      code: `import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.springframework.stereotype.Service;

@Service
public class PaymentGatewayService {

    private final PaymentClient paymentClient;

    public PaymentGatewayService(PaymentClient paymentClient) {
        this.paymentClient = paymentClient;
    }

    @CircuitBreaker(name = "paymentService", fallbackMethod = "paymentFallback")
    @Retry(name = "paymentService")
    public PaymentResult charge(String orderId, long amount) {
        return paymentClient.charge(orderId, amount);
    }

    public PaymentResult paymentFallback(String orderId, long amount, Throwable ex) {
        return new PaymentResult(orderId, "PENDING_RETRY", "Fallback triggered: " + ex.getMessage());
    }
}`
    },
    {
      title: 'JS: Mô phỏng Circuit Breaker State Machine (Closed/Open/Half-Open)',
      language: 'javascript',
      code: `function createCircuitBreaker(failureThreshold, halfOpenMaxCalls) {
  let state = 'CLOSED';
  let failures = 0;
  let halfOpenSuccess = 0;

  return function call(shouldFail) {
    if (state === 'OPEN') {
      return { state, allowed: false, result: 'FAIL_FAST_FALLBACK' };
    }
    if (shouldFail) {
      failures++;
      if (state === 'HALF_OPEN' || failures >= failureThreshold) {
        state = 'OPEN';
        halfOpenSuccess = 0;
      }
      return { state, allowed: true, result: 'ERROR' };
    }
    if (state === 'HALF_OPEN') {
      halfOpenSuccess++;
      if (halfOpenSuccess >= halfOpenMaxCalls) {
        state = 'CLOSED';
        failures = 0;
      }
    } else {
      failures = 0;
    }
    return { state, allowed: true, result: 'OK' };
  };
}

const cb = createCircuitBreaker(2, 2);
console.log(cb(true));
console.log(cb(true));
console.log(cb(false));`
    }
  ],
  codingChallenges: [
    {
      id: 'resilience4j-backoff-jitter',
      title: 'Tính Exponential Backoff với Full Jitter',
      task: 'Viết hàm computeBackoffDelay(attempt, baseMs, maxMs, rand) trả về delay (làm tròn số nguyên bằng Math.floor). Công thức: cap = Math.min(maxMs, baseMs * Math.pow(2, attempt)), trả về Math.floor(rand * cap). Nếu attempt < 0 hoặc baseMs <= 0 hoặc maxMs <= 0 thì trả về 0.',
      fnName: 'computeBackoffDelay',
      starterCode: `function computeBackoffDelay(attempt, baseMs, maxMs, rand) {
  // TODO: Tính exponential backoff với full jitter
  return 0;
}`,
      solution: `function computeBackoffDelay(attempt, baseMs, maxMs, rand) {
  if (attempt < 0 || baseMs <= 0 || maxMs <= 0) return 0;
  const cap = Math.min(maxMs, baseMs * Math.pow(2, attempt));
  return Math.floor(rand * cap);
}`,
      hint: 'Tính cap = Math.min(maxMs, baseMs * Math.pow(2, attempt)) rồi nhân với rand và dùng Math.floor.',
      testCases: [
        { name: 'Attempt 0 với rand 0.5', args: [0, 100, 5000, 0.5], expected: 50 },
        { name: 'Attempt 3 với rand 0.5', args: [3, 100, 5000, 0.5], expected: 400 },
        { name: 'Vượt quá maxMs bị cap lại', args: [10, 100, 2000, 0.75], expected: 1500 },
        { name: 'Attempt âm trả về 0', args: [-1, 100, 2000, 0.5], expected: 0 }
      ],
      java: {
        starterCode: `public class BackoffCalculator {
    public static long computeBackoffDelay(int attempt, long baseMs, long maxMs, double rand) {
        // TODO: Tính exponential backoff với full jitter
        return 0;
    }
}`,
        solution: `public class BackoffCalculator {
    public static long computeBackoffDelay(int attempt, long baseMs, long maxMs, double rand) {
        if (attempt < 0 || baseMs <= 0 || maxMs <= 0) {
            return 0;
        }
        long exp = baseMs * (1L << Math.min(attempt, 30));
        long cap = Math.min(maxMs, exp);
        return (long) Math.floor(rand * cap);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Math', label: 'Sử dụng Math.min / Math.floor' },
            { pattern: 'cap', label: 'Có biến cap giới hạn maxMs' },
            { pattern: 'attempt < 0', label: 'Kiểm tra biên attempt < 0' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BackoffCalculatorTest {
    @Test
    void testBackoffWithCap() {
        assertEquals(50, BackoffCalculator.computeBackoffDelay(0, 100, 5000, 0.5));
        assertEquals(1500, BackoffCalculator.computeBackoffDelay(10, 100, 2000, 0.75));
        assertEquals(0, BackoffCalculator.computeBackoffDelay(-1, 100, 2000, 0.5));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Không bao giờ Retry blind trên Non-Idempotent API',
      body: 'Retry một request POST /payments không có Idempotency-Key khi gặp ReadTimeout có thể khiến khách hàng bị trừ tiền 2 lần. Chỉ retry khi có Idempotency-Key hoặc thao tác là GET/PUT idempotent.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Thứ tự Aspect mặc định của Resilience4j',
      body: 'Mặc định trong Spring Boot: Retry (bên ngoài) -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead (bên trong). Nhờ vậy mỗi lần retry đều được CircuitBreaker ghi nhận.'
    }
  ],
  quiz: [
    {
      q: 'Mục đích chính của Full Jitter trong Exponential Backoff là gì?',
      options: [
        'Tăng tốc độ mạng của TCP connection',
        'Phân tán thời điểm retry của các client để tránh Thundering Herd',
        'Giảm kích thước payload JSON gửi qua Gateway',
        'Thay thế hoàn toàn Circuit Breaker'
      ],
      answer: 1,
      explain: 'Full Jitter thêm yếu tố ngẫu nhiên vào thời gian chờ giữa các lần retry, ngăn hàng loạt client đánh vào server cùng một mili-giây.'
    },
    {
      q: 'Khi Circuit Breaker ở trạng thái OPEN, điều gì xảy ra với các request mới?',
      options: [
        'Request được xếp hàng chờ đến khi hết timeout',
        'Request bị từ chối ngay lập tức (fail-fast) và gọi fallbackMethod nếu có',
        'Request tự động chuyển sang retry vô hạn',
        'Circuit Breaker tự xóa cache của ứng dụng'
      ],
      answer: 1,
      explain: 'Ở trạng thái OPEN, Circuit Breaker không gọi downstream mà fail-fast ngay để bảo vệ hệ thống và kích hoạt fallback.'
    },
    {
      q: 'Vì sao không nên kiểm tra các lỗi 400 Bad Request vào tỷ lệ lỗi của Circuit Breaker?',
      options: [
        'Vì 400 là lỗi dữ liệu đầu vào từ client, không phải dấu hiệu downstream bị sập',
        'Vì Spring Boot không hỗ trợ bắt HTTP 400',
        'Vì 400 tự động kích hoạt ThreadPoolBulkhead',
        'Vì Circuit Breaker chỉ hoạt động với giao thức gRPC'
      ],
      answer: 0,
      explain: 'Nếu tính 400 vào failureRate, một client gửi sai payload liên tục có thể làm mở mạch và chặn luôn các client hợp lệ khác.'
    },
    {
      q: 'Điểm khác biệt chính giữa SemaphoreBulkhead và ThreadPoolBulkhead là gì?',
      options: [
        'SemaphoreBulkhead chạy trên caller thread với chi phí thấp; ThreadPoolBulkhead dùng pool riêng để cách ly hoàn toàn',
        'ThreadPoolBulkhead chỉ dùng được cho WebFlux',
        'SemaphoreBulkhead không giới hạn số lượng concurrent calls',
        'Cả hai đều yêu cầu Redis để hoạt động'
      ],
      answer: 0,
      explain: 'SemaphoreBulkhead dùng counter trên thread hiện tại, còn ThreadPoolBulkhead đẩy task sang thread pool riêng.'
    },
    {
      q: 'Trong Spring Framework 6 / Boot 3, lựa chọn hiện đại nào thay thế RestTemplate cho HTTP client đồng bộ dạng khai báo?',
      options: [
        'SoapClient',
        'RestClient kết hợp @HttpExchange',
        'JdbcTemplate',
        'WebSocketHandler'
      ],
      answer: 1,
      explain: 'RestClient là HTTP client đồng bộ mới thay RestTemplate, và @HttpExchange cho phép khai báo interface giống Feign.'
    }
  ]
};
