export default {
  slug: 'spring-security-spring-ai',
  order: 42,
  title: 'Spring Security 6 (JWT/OAuth2) & Spring AI Production',
  emoji: '🔐',
  description:
    'Thiết kế SecurityFilterChain chuẩn Stateless OAuth2/JWT Resource Server, phân quyền @PreAuthorize, Rate-Limit Filter và tích hợp Spring AI ChatClient với Advisors & Tool Calling an toàn.',
  project:
    'Xây dựng AI Financial Assistant API bảo vệ bằng JWT, RBAC, Rate Limiting và Spring AI Tool Calling.',
  problems: [
    {
      icon: '🔓',
      title: 'Cấu hình SecurityFilterChain sai thứ tự hoặc để lộ endpoint',
      desc: 'Quên SessionCreationPolicy.STATELESS hoặc đặt anyRequest().permitAll() ở trên cùng khiến toàn bộ API mất bảo vệ.'
    },
    {
      icon: '🤖',
      title: 'AI Tool Calling thực thi hành động nhạy cảm không kiểm tra quyền',
      desc: 'LLM gọi @Tool chuyển tiền hoặc xem dữ liệu user khác mà không kiểm tra SecurityContext / tenantId của người dùng hiện tại.'
    },
    {
      icon: '🌊',
      title: 'Prompt Injection & Chi phí Token tăng vọt',
      desc: 'Không có Rate-Limit Filter và Input Guardrail Advisor khiến attacker spam prompt dài làm cạn quota LLM API.'
    }
  ],
  concepts: [
    {
      name: 'SecurityFilterChain & Stateless JWT Resource Server',
      icon: '🛡️',
      explain:
        'Spring Security 6 dùng Lambda DSL cấu hình `SecurityFilterChain`. Với REST API dùng JWT, cần tắt CSRF (nếu không dùng cookie session), đặt `SessionCreationPolicy.STATELESS` và bật `oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))`.',
      tip: 'Luôn đặt `anyRequest().authenticated()` làm quy tắc mặc định ở cuối chain (fail-closed).',
      example:
        'http.csrf(AbstractHttpConfigurer::disable)\n  .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n  .authorizeHttpRequests(auth -> auth.requestMatchers("/actuator/health").permitAll().anyRequest().authenticated());'
    },
    {
      name: '@PreAuthorize & Method Security',
      icon: '🔑',
      explain:
        'Kích hoạt `@EnableMethodSecurity` để dùng `@PreAuthorize("hasRole(\'ADMIN\') or #userId == authentication.name")` ngay trên Service/Controller, giúp kiểm tra quyền ở mức dữ liệu (object-level authorization / chống IDOR).',
      tip: 'Kết hợp RBAC (role) với ownership check (#userId == authentication.name) để chống lỗ hổng IDOR.',
      example:
        '@PreAuthorize("hasAuthority(\'SCOPE_orders:read\')")\npublic Order getOrder(String id) { ... }'
    },
    {
      name: 'Rate-Limit Filter (OncePerRequestFilter)',
      icon: '🚦',
      explain:
        'Chèn một `OncePerRequestFilter` (dùng Bucket4j hoặc Redis Token Bucket) trước `UsernamePasswordAuthenticationFilter` để chặn traffic bất thường và trả về HTTP 429 Too Many Requests.',
      tip: 'Key rate limit nên kết hợp IP (cho anonymous) và userId/clientId (cho authenticated user).',
      example:
        'if (!bucket.tryConsume(1)) { response.setStatus(429); return; }'
    },
    {
      name: 'Spring AI ChatClient & Advisors',
      icon: '🧠',
      explain:
        'Spring AI `ChatClient` hỗ trợ chuỗi `Advisor` (tương tự Filter/Interceptor cho LLM) để tự động đính kèm ChatMemory, RAG (QuestionAnswerAdvisor), logging token usage hoặc kiểm tra Prompt Guardrail trước khi gửi tới model.',
      tip: 'Dùng Advisor để tách biệt cross-cutting concerns (memory, logging, PII masking) khỏi business prompt.',
      example:
        'chatClient.prompt().advisors(new MessageChatMemoryAdvisor(memory)).user(msg).call().content();'
    },
    {
      name: 'Spring AI Tool Calling An Toàn',
      icon: '🛠️',
      explain:
        'Khai báo `@Tool` cho phép LLM gọi hàm Java. Tuy nhiên, tuyệt đối không tin tưởng tham số `userId` do LLM tự điền; phải lấy `userId` trực tiếp từ `SecurityContextHolder.getContext().getAuthentication()` bên trong tool.',
      tip: 'Mọi @Tool có tác động ghi (write/transfer) nên yêu cầu xác nhận hoặc kiểm tra @PreAuthorize.',
      example:
        '@Tool(description = "Get current user balance")\npublic BigDecimal getMyBalance() {\n  String user = SecurityContextHolder.getContext().getAuthentication().getName();\n  return accountRepo.findBalanceByUser(user);\n}'
    }
  ],
  demos: [
    {
      id: 'spring-security-chain-demo',
      label: 'Java: Spring Security 6 Stateless JWT FilterChain',
      language: 'java',
      code: `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
            .build();
    }
}`
    },
    {
      id: 'js-jwt-rbac-sim',
      label: 'JS Simulation: JWT + RBAC + Rate Limit Guard',
      language: 'javascript',
      code: `function checkAccess(req) {
  if (req.remainingTokens <= 0) return { status: 429, allowed: false };
  if (!req.jwtValid) return { status: 401, allowed: false };
  if (!req.scopes.includes(req.requiredScope)) return { status: 403, allowed: false };
  return { status: 200, allowed: true };
}

console.log(checkAccess({
  remainingTokens: 5,
  jwtValid: true,
  scopes: ['orders:read'],
  requiredScope: 'orders:read'
}));`
    }
  ],
  codingChallenges: [
    {
      id: 'spring-jwt-guard',
      title: 'Bộ lọc bảo vệ Request (Rate Limit -> JWT -> Scope)',
      difficulty: 'Medium',
      description:
        'Viết hàm `authorizeRequest(req)` kiểm tra theo đúng thứ tự: (1) Nếu `req.remainingTokens <= 0` trả về `{ allowed: false, status: 429, reason: "RATE_LIMITED" }`. (2) Nếu `!req.jwtValid` trả về `{ allowed: false, status: 401, reason: "UNAUTHORIZED" }`. (3) Nếu `!req.scopes.includes(req.requiredScope)` trả về `{ allowed: false, status: 403, reason: "FORBIDDEN" }`. (4) Ngược lại trả về `{ allowed: true, status: 200, reason: "OK" }`.',
      fnName: 'authorizeRequest',
      starterCode: `function authorizeRequest(req) {
  // TODO: Kiểm tra Rate Limit -> JWT -> Scope
  return { allowed: false, status: 500, reason: 'NOT_IMPLEMENTED' };
}`,
      solution: `function authorizeRequest(req) {
  if (req.remainingTokens <= 0) {
    return { allowed: false, status: 429, reason: 'RATE_LIMITED' };
  }
  if (!req.jwtValid) {
    return { allowed: false, status: 401, reason: 'UNAUTHORIZED' };
  }
  if (!req.scopes.includes(req.requiredScope)) {
    return { allowed: false, status: 403, reason: 'FORBIDDEN' };
  }
  return { allowed: true, status: 200, reason: 'OK' };
}`,
      testCases: [
        {
          name: 'Hết token rate limit -> 429',
          args: [{ remainingTokens: 0, jwtValid: true, scopes: ['ai:chat'], requiredScope: 'ai:chat' }],
          expected: { allowed: false, status: 429, reason: 'RATE_LIMITED' }
        },
        {
          name: 'JWT không hợp lệ -> 401',
          args: [{ remainingTokens: 3, jwtValid: false, scopes: ['ai:chat'], requiredScope: 'ai:chat' }],
          expected: { allowed: false, status: 401, reason: 'UNAUTHORIZED' }
        },
        {
          name: 'Thiếu scope -> 403',
          args: [{ remainingTokens: 3, jwtValid: true, scopes: ['orders:read'], requiredScope: 'ai:chat' }],
          expected: { allowed: false, status: 403, reason: 'FORBIDDEN' }
        },
        {
          name: 'Hợp lệ -> 200 OK',
          args: [{ remainingTokens: 3, jwtValid: true, scopes: ['ai:chat'], requiredScope: 'ai:chat' }],
          expected: { allowed: true, status: 200, reason: 'OK' }
        }
      ],
      java: {
        starterCode: `@Configuration
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // TODO: Cấu hình STATELESS và oauth2ResourceServer JWT
        return http.authorizeHttpRequests(a -> a.anyRequest().permitAll()).build();
    }
}`,
        solution: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a.anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
    }
}`,
        checks: {
          mustContain: ['SessionCreationPolicy.STATELESS', 'oauth2ResourceServer', 'authenticated()'],
          mustNotContain: ['anyRequest().permitAll()']
        },
        junitTest: `@Test
void shouldRejectUnauthenticatedRequestWith401() throws Exception {
    mockMvc.perform(get("/api/ai/chat"))
        .andExpect(status().isUnauthorized());
}`
      }
    }
  ],
  quiz: [
    {
      q: 'Trong Spring Security 6 cho REST API dùng JWT, cấu hình SessionManagement nào là đúng chuẩn?',
      options: [
        'SessionCreationPolicy.ALWAYS',
        'SessionCreationPolicy.IF_REQUIRED',
        'SessionCreationPolicy.STATELESS',
        'SessionCreationPolicy.NEVER'
      ],
      answer: 2,
      explain:
        'REST API dùng JWT không lưu session trên server nên phải cấu hình SessionCreationPolicy.STATELESS.'
    },
    {
      q: 'Tại sao không nên truyền userId trực tiếp từ tham số của Spring AI @Tool do LLM sinh ra?',
      options: [
        'Vì LLM không biết kiểu dữ liệu String',
        'Vì Prompt Injection có thể lừa LLM truyền userId của người khác (lỗ hổng IDOR)',
        'Vì @Tool chỉ nhận kiểu int',
        'Vì Spring AI không hỗ trợ tham số'
      ],
      answer: 1,
      explain:
        'Phải lấy danh tính người dùng từ SecurityContextHolder thay vì tin vào tham số do LLM tự điền.'
    },
    {
      q: 'Advisor trong Spring AI ChatClient có vai trò gì?',
      options: [
        'Thay thế hoàn toàn database',
        'Đóng vai trò interceptor cho prompt/response để gắn ChatMemory, RAG, logging hoặc guardrail',
        'Tự động deploy model lên Kubernetes',
        'Tăng tốc độ CPU của JVM'
      ],
      answer: 1,
      explain:
        'Advisors bọc quanh lời gọi ChatClient để xử lý cross-cutting concerns như memory, RAG và kiểm soát đầu vào/ra.'
    },
    {
      q: 'Sự khác biệt giữa HTTP 401 và HTTP 403 trong Spring Security là gì?',
      options: [
        '401 là chưa xác thực (Unauthorized/Unauthenticated); 403 là đã xác thực nhưng không đủ quyền (Forbidden)',
        '401 là lỗi server; 403 là lỗi mạng',
        '401 và 403 hoàn toàn giống nhau',
        '403 xảy ra khi JWT hết hạn'
      ],
      answer: 0,
      explain:
        '401 trả về khi thiếu hoặc sai thông tin xác thực (JWT invalid/expired); 403 trả về khi đã xác thực nhưng thiếu role/scope.'
    }
  ]
};
