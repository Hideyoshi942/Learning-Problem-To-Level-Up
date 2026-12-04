export default {
  slug: 'spring-web-mvc-http-clients',
  order: 4,
  title: 'Spring Web MVC, Validation, ProblemDetail & HTTP Clients (RestClient / Timeout / SSRF)',
  emoji: '🌐',
  description:
    'Nắm vững DispatcherServlet pipeline, Filter vs HandlerInterceptor vs @ControllerAdvice, Bean Validation, chuẩn lỗi RFC 9457 ProblemDetail, RestClient / @HttpExchange, cấu hình Timeout bắt buộc và phòng chống SSRF.',
  project: {
    name: 'Resilient Partner API Gateway Controller',
    desc: 'Xây dựng REST API chuẩn RFC 9457 ProblemDetail, validate DTO đầu vào và gọi partner bằng RestClient có connect/read timeout + SSRF allowlist.',
  },
  problems: [
    {
      icon: '⏳',
      title: 'RestClient / RestTemplate không set Timeout làm treo toàn bộ Thread Pool',
      desc: 'Partner API bị treo TCP không trả lời; vì không cấu hình connectTimeout và readTimeout, các Tomcat/Jetty thread bị giữ vô thời hạn khiến toàn bộ service sập theo.',
    },
    {
      icon: '🕳️',
      title: 'Lỗ hổng SSRF khi nhận webhook/avatar URL từ người dùng',
      desc: 'Backend gọi trực tiếp RestClient tới URL user gửi lên mà không chặn IP nội bộ (127.0.0.1, 169.254.169.254), cho phép attacker đọc cloud metadata.',
    },
    {
      icon: '💥',
      title: 'Trả về stacktrace hoặc cấu trúc lỗi không nhất quán',
      desc: 'Mỗi controller tự try/catch trả về JSON khác nhau, khiến frontend khó xử lý và lộ thông tin nội bộ.',
    },
  ],
  concepts: [
    {
      name: 'DispatcherServlet Request Pipeline',
      icon: '🚦',
      explain:
        'Request đi qua Servlet Filter Chain -> DispatcherServlet -> HandlerMapping -> HandlerInterceptor.preHandle() -> HandlerAdapter (ArgumentResolver, MessageConverter, @Valid) -> Controller -> ReturnValueHandler -> @ControllerAdvice -> View/JSON response.',
      tip: 'Filter chạy ở tầng Servlet (ngoài Spring MVC), còn Interceptor chạy bên trong DispatcherServlet và biết được HandlerMethod.',
      example: `// Thứ tự: Filter -> DispatcherServlet -> Interceptor -> Controller`,
    },
    {
      name: 'Bean Validation (@Valid) & DTO',
      icon: '✅',
      explain:
        'Dùng Jakarta Bean Validation (@NotBlank, @Positive, @Size) trên Request DTO (Java record) kết hợp @Valid ở Controller. Không bao giờ bind trực tiếp JPA @Entity vào @RequestBody để tránh Mass Assignment.',
      tip: 'Dùng Java record cho Request/Response DTO để đảm bảo bất biến và gọn nhẹ.',
      example: `public record CreateOrderReq(@NotBlank String sku, @Positive int qty) {}`,
    },
    {
      name: 'RFC 9457 ProblemDetail & @RestControllerAdvice',
      icon: '📋',
      explain:
        'Spring Framework 6+ hỗ trợ sẵn `ProblemDetail` (type, title, status, detail, instance) theo chuẩn RFC 9457. Kết hợp `@RestControllerAdvice` và `ResponseEntityExceptionHandler` để chuẩn hóa toàn bộ lỗi API.',
      tip: 'Bật `spring.mvc.problemdetails.enabled=true` để các lỗi mặc định của Spring MVC cũng trả về ProblemDetail.',
      example: `@ExceptionHandler(OrderNotFoundException.class)
ProblemDetail handleNotFound(OrderNotFoundException ex) {
  return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
}`,
    },
    {
      name: 'RestClient, @HttpExchange & Timeout bắt buộc',
      icon: '🔌',
      explain:
        '`RestClient` (Spring 6.1+) thay thế RestTemplate với fluent API hiện đại, đồng bộ và hỗ trợ Virtual Threads tốt. `@HttpExchange` cho phép khai báo declarative HTTP client như Feign. Luôn cấu hình `connectTimeout` và `readTimeout` qua `ClientHttpRequestFactory`.',
      tip: 'Không bao giờ dùng HTTP client với timeout mặc định (thường là vô hạn hoặc quá dài).',
      example: `var factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(Duration.ofSeconds(2));
factory.setReadTimeout(Duration.ofSeconds(5));
RestClient client = RestClient.builder().requestFactory(factory).build();`,
    },
    {
      name: 'Phòng chống SSRF (Server-Side Request Forgery)',
      icon: '🛡️',
      explain:
        'Khi server phải fetch URL do user cung cấp, bắt buộc: (1) Chỉ cho phép scheme `https`; (2) Resolve DNS trước và chặn loopback (127.0.0.0/8), private IP (10.x, 172.16.x, 192.168.x), link-local (169.254.169.254); (3) Tắt HTTP redirect tự động.',
      tip: 'Kiểm tra IP sau khi resolve DNS để tránh bị bypass bằng domain trỏ về 127.0.0.1.',
      example: `if (inetAddr.isLoopbackAddress() || inetAddr.isSiteLocalAddress() || inetAddr.isLinkLocalAddress()) {
  throw new SecurityException("Blocked internal IP");
}`,
    },
    {
      name: 'Content Negotiation, SSE & Streaming',
      icon: '📡',
      explain:
        'Spring MVC dùng `HttpMessageConverter` để tự động serialize JSON/XML theo `Accept` header. Với dữ liệu real-time một chiều hoặc stream token AI, dùng `SseEmitter` hoặc `StreamingResponseBody` (tránh giữ buffer lớn trong RAM).',
      tip: 'Cấu hình CORS tập trung qua `WebMvcConfigurer.addCorsMappings` hoặc `CorsConfigurationSource` trong Security.',
      example: `@GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public SseEmitter stream() { return new SseEmitter(60_000L); }`,
    },
    {
      name: 'Spring WebSocket & STOMP (Multi-Pod)',
      icon: '🔌',
      explain:
        'Dùng `@MessageMapping` + STOMP cho giao tiếp 2 chiều realtime. Lưu ý: `enableSimpleBroker()` chỉ lưu session trong RAM của 1 JVM; khi scale nhiều pod phải chuyển sang `enableStompBrokerRelay()` (RabbitMQ/ActiveMQ) hoặc Redis Pub/Sub.',
      tip: 'Luôn cấu hình `setAllowedOriginPatterns` và xác thực JWT ở `ChannelInterceptor` khi handshake/CONNECT.',
      example: `registry.enableStompBrokerRelay("/topic", "/queue").setRelayHost("rabbitmq");`,
    },
    {
      name: 'OpenAPI / Swagger (springdoc-openapi)',
      icon: '📖',
      explain:
        '`springdoc-openapi` tự động sinh spec OpenAPI 3 từ `@RestController` và Bean Validation (`@Valid`). Với API lớn, ưu tiên **Contract-First** (`openapi-generator`) để giữ hợp đồng ổn định, và tắt Swagger UI trên production.',
      tip: 'Đặt `springdoc.swagger-ui.enabled=false` trên môi trường production.',
      example: `springdoc.swagger-ui.enabled: false
springdoc.api-docs.enabled: false`,
    },
  ],
  diagram: {
    title: 'Spring MVC Request & Exception Pipeline',
    caption: 'Filter -> DispatcherServlet -> Interceptor -> Controller -> RestControllerAdvice',
    nodes: [
      { id: 'filter', label: 'Servlet Filters', desc: 'CORS, Auth, Logging (MDC)', layer: 'edge' },
      { id: 'ds', label: 'DispatcherServlet', desc: 'Front Controller điều phối', layer: 'core' },
      { id: 'inter', label: 'HandlerInterceptor', desc: 'preHandle / postHandle', layer: 'mvc' },
      { id: 'ctrl', label: '@RestController + @Valid', desc: 'Validate DTO & gọi Service', layer: 'app' },
      { id: 'adv', label: '@RestControllerAdvice', desc: 'Chuẩn hóa lỗi ProblemDetail', layer: 'err' },
    ],
    flows: [
      ['filter', 'ds', 'HttpServletRequest'],
      ['ds', 'inter', 'HandlerMapping'],
      ['inter', 'ctrl', 'Invoke Controller'],
      ['ctrl', 'adv', 'On Exception'],
    ],
  },
  demos: [
    {
      id: 'spring-problemdetail-demo',
      label: 'Java: @RestControllerAdvice với ProblemDetail (RFC 9457)',
      language: 'java',
      code: `import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.net.URI;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleBadRequest(IllegalArgumentException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        pd.setTitle("Invalid Request");
        pd.setType(URI.create("https://api.example.com/errors/bad-request"));
        return pd;
    }
}`,
    },
    {
      id: 'js-ssrf-guard-sim',
      label: 'JS: Mô phỏng SSRF URL & IP Validator',
      language: 'javascript',
      code: `function isBlockedIp(ip) {
  return (
    ip === '127.0.0.1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.')
  );
}

function validateOutboundUrl(urlStr, resolvedIp) {
  const u = new URL(urlStr);
  if (u.protocol !== 'https:') return 'BLOCKED_PROTOCOL';
  if (isBlockedIp(resolvedIp)) return 'BLOCKED_PRIVATE_IP';
  return 'ALLOWED';
}

console.log(validateOutboundUrl('https://169.254.169.254/latest', '169.254.169.254'));
console.log(validateOutboundUrl('https://api.partner.com/hook', '34.120.10.5'));`,
    },
  ],
  exercises: [
    {
      id: 'fix-restclient-timeout-ssrf',
      title: 'Sửa lỗi thiếu Timeout & lỗ hổng SSRF trong HTTP Client',
      task: 'Cập nhật hàm fetchPartnerWebhook để chặn URL không phải https hoặc IP nội bộ (127.0.0.1, 169.254.x) và bắt buộc timeoutMs > 0.',
      buggyCode: `function fetchPartnerWebhook(urlStr, resolvedIp, timeoutMs) {
  // Bug: không kiểm tra protocol, IP nội bộ và timeoutMs
  return 'FETCHING:' + urlStr;
}
console.log(fetchPartnerWebhook('http://169.254.169.254/meta', '169.254.169.254', 0));`,
      expectedOutput: 'BLOCKED',
      solution: `function fetchPartnerWebhook(urlStr, resolvedIp, timeoutMs) {
  const u = new URL(urlStr);
  if (u.protocol !== 'https:' || timeoutMs <= 0) return 'BLOCKED';
  if (resolvedIp === '127.0.0.1' || resolvedIp.startsWith('169.254.') || resolvedIp.startsWith('10.')) {
    return 'BLOCKED';
  }
  return 'FETCHING:' + urlStr;
}
console.log(fetchPartnerWebhook('http://169.254.169.254/meta', '169.254.169.254', 0));`,
      hint: 'Kiểm tra protocol === "https:", timeoutMs > 0 và chặn các dải IP nội bộ/metadata.',
      java: {
        buggyCode: `@Configuration
public class PartnerClientConfig {
    @Bean
    RestClient partnerRestClient() {
        // Bug: không cấu hình connectTimeout và readTimeout
        return RestClient.create();
    }
}`,
        solution: `@Configuration
public class PartnerClientConfig {
    @Bean
    RestClient partnerRestClient() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(2));
        factory.setReadTimeout(Duration.ofSeconds(5));
        return RestClient.builder().requestFactory(factory).build();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'setConnectTimeout', label: 'Cấu hình connectTimeout cho RestClient' },
            { pattern: 'setReadTimeout', label: 'Cấu hình readTimeout cho RestClient' },
          ],
          mustNotContain: [
            { pattern: 'RestClient\\.create\\(\\)', label: 'Không dùng RestClient.create() thiếu timeout' },
          ],
        },
        junitTest: `@Test
void shouldConfigureTimeoutsOnRestClient() {
    var cfg = new PartnerClientConfig();
    assertNotNull(cfg.partnerRestClient());
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⏱️',
      title: 'Không bao giờ gọi HTTP thiếu Timeout',
      body: 'Luôn cấu hình connectTimeout và readTimeout trên RestClient/WebClient để tránh cạn kiệt thread pool khi partner chậm.',
    },
    {
      type: 'danger',
      icon: '🛡️',
      title: 'Phòng chống SSRF triệt để',
      body: 'Khi fetch URL từ user, bắt buộc chỉ cho HTTPS, resolve DNS chặn IP private/169.254.169.254 và tắt auto-redirect.',
    },
  ],
  quiz: [
    {
      q: 'Thứ tự thực thi đúng của một HTTP request trong Spring Web MVC là gì?',
      options: [
        'Controller -> Filter -> Interceptor',
        'Servlet Filter -> DispatcherServlet -> HandlerInterceptor -> Controller',
        'HandlerInterceptor -> Servlet Filter -> DispatcherServlet',
        'DispatcherServlet -> Filter -> Controller',
      ],
      answer: 1,
      explain:
        'Servlet Filter thuộc Servlet container nên chạy trước DispatcherServlet; HandlerInterceptor chạy bên trong DispatcherServlet ngay trước Controller.',
    },
    {
      q: 'Chuẩn RFC 9457 trong Spring Framework 6+ được biểu diễn bằng class nào?',
      options: [
        'ApiErrorResponse',
        'ProblemDetail',
        'ErrorEntity',
        'HttpFault',
      ],
      answer: 1,
      explain:
        'Spring Framework 6+ tích hợp sẵn `org.springframework.http.ProblemDetail` theo chuẩn RFC 9457.',
    },
    {
      q: 'Tại sao không nên bind trực tiếp JPA @Entity vào @RequestBody của Controller?',
      options: [
        'Vì Jackson không serialize được @Entity',
        'Vì dễ dính lỗ hổng Mass Assignment và lộ/thay đổi nhầm các trường nhạy cảm trong DB',
        'Vì @Entity không thể dùng với @PostMapping',
        'Vì @Entity luôn là immutable',
      ],
      answer: 1,
      explain:
        'Dùng DTO riêng (Java record) giúp kiểm soát chính xác các trường được phép nhận từ client và áp dụng Bean Validation sạch sẽ.',
    },
    {
      q: 'Biện pháp nào sau đây là bắt buộc để chống SSRF khi backend gọi URL do người dùng nhập?',
      options: [
        'Chỉ kiểm tra đuôi `.com` bằng regex',
        'Chỉ cho phép HTTPS, resolve DNS để chặn IP private/loopback/link-local và tắt auto-redirect',
        'Tăng readTimeout lên 60 giây',
        'Dùng GET thay vì POST',
      ],
      answer: 1,
      explain:
        'SSRF thường nhắm vào `127.0.0.1` hoặc `169.254.169.254` (cloud metadata); cần validate IP sau khi resolve DNS và tắt redirect.',
    },
    {
      q: 'Trong Spring MVC, thành phần nào chịu trách nhiệm chuyển đổi Java record sang JSON và ngược lại?',
      options: [
        'HandlerMapping',
        'HttpMessageConverter (Jackson)',
        'ViewResolver',
        'JdbcTemplate',
      ],
      answer: 1,
      explain:
        '`HttpMessageConverter` (mặc định là `MappingJackson2HttpMessageConverter` / `JacksonJsonHttpMessageConverter`) thực hiện đọc/ghi body.',
    },
    {
      q: 'Khi deploy Spring WebSocket (STOMP) lên nhiều pod Kubernetes, vì sao không thể dùng `enableSimpleBroker()`?',
      options: [
        'Vì `SimpleBroker` chỉ lưu subscription trong RAM của từng pod nên user ở pod A không nhận được message từ pod B',
        'Vì `SimpleBroker` không hỗ trợ JSON',
        'Vì `SimpleBroker` chỉ chạy trên HTTP/1.0',
        'Vì `SimpleBroker` yêu cầu PostgreSQL',
      ],
      answer: 0,
      explain:
        'Phải dùng `enableStompBrokerRelay()` (RabbitMQ/ActiveMQ) hoặc Redis Pub/Sub để đồng bộ message giữa các pod.',
    },
  ],
};
