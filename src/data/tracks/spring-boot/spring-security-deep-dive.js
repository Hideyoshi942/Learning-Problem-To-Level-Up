export default {
  slug: 'spring-security-deep-dive',
  order: 7,
  title: 'Spring Security 6/7: FilterChain, AuthN/AuthZ, Method Security (IDOR), JWT, OAuth2 & Passkeys',
  emoji: '🔐',
  description:
    'Hiểu kiến trúc FilterChainProxy & SecurityFilterChain, SecurityContextHolder & ThreadLocal, authorizeHttpRequests, Method Security (@PreAuthorize) chống IDOR/BOLA, JWT/OAuth2 Resource Server, CSRF/CORS và Passkeys.',
  project: {
    name: 'Zero-Trust Multi-Tenant Resource Server',
    desc: 'Cấu hình SecurityFilterChain stateless với JWT, tách riêng chain cho Actuator, và chặn IDOR bằng @PreAuthorize ownership check.',
  },
  problems: [
    {
      icon: '🪪',
      title: 'Lỗ hổng IDOR/BOLA: User A xem được hóa đơn của User B',
      desc: 'Endpoint `/api/invoices/{id}` chỉ kiểm tra user đã đăng nhập (`authenticated()`) mà không kiểm tra `invoice.ownerId == currentUser.id`.',
    },
    {
      icon: '🌐',
      title: 'Mở `permitAll()` nhầm hoặc thiếu `authorizeHttpRequests` fallback',
      desc: 'Quên đặt `.anyRequest().authenticated()` ở cuối chain khiến các endpoint mới thêm mặc định bị mở công khai.',
    },
    {
      icon: '🧵',
      title: 'SecurityContext bị null bên trong `@Async` thread',
      desc: 'SecurityContextHolder mặc định lưu trong ThreadLocal nên không tự truyền sang thread pool của `@Async` nếu thiếu DelegatingSecurityContextExecutor.',
    },
  ],
  concepts: [
    {
      name: 'FilterChainProxy & SecurityFilterChain',
      icon: '⛓️',
      explain:
        'DelegatingFilterProxy nối Servlet container vào Spring `FilterChainProxy`. Một ứng dụng có thể có nhiều `@Bean SecurityFilterChain` với `@Order` khác nhau (ví dụ: `@Order(1)` cho `/actuator/**`, `@Order(2)` cho `/api/**`).',
      tip: 'Luôn kết thúc `authorizeHttpRequests` bằng `.anyRequest().authenticated()` (fail-closed).',
      example: `@Bean @Order(2)
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
  return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).build();
}`,
    },
    {
      name: 'SecurityContextHolder & Thread Propagation',
      icon: '🧵',
      explain:
        'SecurityContextHolder lưu `Authentication` hiện tại trong `ThreadLocal`. Khi chạy tác vụ bất đồng bộ (`@Async`), cần bọc Executor bằng `DelegatingSecurityContextAsyncTaskExecutor` hoặc dùng Context Propagation.',
      tip: 'Không lưu toàn bộ JPA User Entity vào SecurityContext; chỉ lưu userId, username và authorities.',
      example: `Authentication auth = SecurityContextHolder.getContext().getAuthentication();`,
    },
    {
      name: 'Method Security & Chống IDOR (@PreAuthorize)',
      icon: '🛡️',
      explain:
        'URL authorization chỉ kiểm tra role thô (`ROLE_USER`). Để chống IDOR/BOLA (Broken Object Level Authorization), bật `@EnableMethodSecurity` và dùng `@PreAuthorize("@authz.isOwner(#id, authentication)")`.',
      tip: 'Với dữ liệu lớn, kết hợp filter `WHERE owner_id = :currentUserId` ngay trong câu SQL thay vì load lên rồi mới check.',
      example: `@PreAuthorize("#userId == authentication.name or hasRole('ADMIN')")
public InvoiceDto getInvoice(String userId, Long invoiceId) { ... }`,
    },
    {
      name: 'Stateless JWT, OAuth2 Resource Server & CSRF/CORS',
      icon: '🎫',
      explain:
        'API dùng Bearer JWT đặt `SessionCreationPolicy.STATELESS` và có thể tắt CSRF vì trình duyệt không tự gửi header Authorization. Nếu dùng Cookie (kể cả HttpOnly), bắt buộc giữ CSRF protection và cấu hình CORS allowlist chặt chẽ.',
      tip: 'Dùng `spring-boot-starter-oauth2-resource-server` để verify JWT chữ ký JWKS chuẩn thay vì tự parse tay.',
      example: `http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));`,
    },
    {
      name: 'Passkeys, One-Time Token & Password Hashing',
      icon: '🔑',
      explain:
        'Spring Security 6.4+/7 hỗ trợ sẵn WebAuthn/Passkeys và One-Time Token Login. Mật khẩu luôn phải hash bằng `BCryptPasswordEncoder` hoặc `Argon2PasswordEncoder` (qua `DelegatingPasswordEncoder`).',
      tip: 'Không bao giờ tự viết thuật toán hash hoặc dùng MD5/SHA-256 trần cho mật khẩu.',
      example: `PasswordEncoder encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();`,
    },
    {
      name: 'OAuth2 / OIDC: Client, Resource & Auth Server',
      icon: '🌐',
      explain:
        'Spring Security hỗ trợ đủ 3 vai trò OAuth2/OIDC: `oauth2Login()` (Client cho web/BFF với Authorization Code + PKCE), `oauth2ResourceServer()` (API verify JWT/Opaque Token), và `Spring Authorization Server` (cấp phát token).',
      tip: 'Với SPA/Mobile, luôn dùng Authorization Code + PKCE, không dùng Implicit flow cũ.',
      example: `// Resource Server verify JWT qua jwk-set-uri tự động`,
    },
    {
      name: 'Security Headers & Actuator FilterChain',
      icon: '🧱',
      explain:
        'Tách riêng một `@Order(1) SecurityFilterChain` cho `/actuator/**` (chỉ mở `/actuator/health/**`, các endpoint còn lại yêu cầu role `ACTUATOR` hoặc chạy trên management port nội bộ). Bật đủ `CSP`, `X-Content-Type-Options`, `HSTS`.',
      tip: 'Không bao giờ đặt `/actuator/**` là `permitAll()` trên internet.',
      example: `@Bean @Order(1)
SecurityFilterChain actuatorChain(HttpSecurity http) throws Exception { ... }`,
    },
  ],
  diagram: {
    title: 'Spring Security FilterChainProxy Architecture',
    caption: 'Request -> DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain',
    nodes: [
      { id: 'req', label: 'HTTP Request', desc: 'Bearer JWT / Session Cookie', layer: 'edge' },
      { id: 'fcp', label: 'FilterChainProxy', desc: 'Chọn SecurityFilterChain khớp URL', layer: 'sec' },
      { id: 'auth', label: 'AuthenticationFilter', desc: 'Verify JWT / Credentials -> SecurityContext', layer: 'auth' },
      { id: 'authz', label: 'AuthorizationFilter', desc: 'URL rules & @PreAuthorize (IDOR check)', layer: 'authz' },
    ],
    flows: [
      ['req', 'fcp', 'Servlet Filter'],
      ['fcp', 'auth', 'Authenticate'],
      ['auth', 'authz', 'Authorize'],
    ],
  },
  demos: [
    {
      id: 'spring-security-chain-demo',
      label: 'Java: Stateless OAuth2 Resource Server + @PreAuthorize',
      language: 'java',
      code: `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
            .build();
    }
}`,
    },
    {
      id: 'js-idor-check-sim',
      label: 'JS: Mô phỏng Object-Level Authorization (Chống IDOR)',
      language: 'javascript',
      code: `function canAccessOrder(order, currentUser) {
  if (!currentUser) return false;
  if (currentUser.roles.includes('ROLE_ADMIN')) return true;
  return order.ownerId === currentUser.id;
}

const order = { id: 101, ownerId: 'u-1' };
console.log('Owner:', canAccessOrder(order, { id: 'u-1', roles: ['ROLE_USER'] }));
console.log('Attacker:', canAccessOrder(order, { id: 'u-2', roles: ['ROLE_USER'] }));`,
    },
  ],
  exercises: [
    {
      id: 'fix-idor-security-check',
      title: 'Chặn lỗ hổng IDOR trong Endpoint xem đơn hàng',
      task: 'Sửa hàm getOrderById để chỉ trả về đơn hàng nếu `currentUser.id === order.ownerId` hoặc có `ROLE_ADMIN`; ngược lại trả về "403_FORBIDDEN".',
      buggyCode: `function getOrderById(order, currentUser) {
  if (!currentUser) return '401_UNAUTHORIZED';
  // Bug: chỉ check đã đăng nhập, không check owner -> IDOR!
  return '200_OK:' + order.id;
}
console.log(getOrderById({ id: 99, ownerId: 'alice' }, { id: 'bob', roles: ['ROLE_USER'] }));`,
      expectedOutput: '403_FORBIDDEN',
      solution: `function getOrderById(order, currentUser) {
  if (!currentUser) return '401_UNAUTHORIZED';
  const isAdmin = (currentUser.roles || []).includes('ROLE_ADMIN');
  if (!isAdmin && order.ownerId !== currentUser.id) return '403_FORBIDDEN';
  return '200_OK:' + order.id;
}
console.log(getOrderById({ id: 99, ownerId: 'alice' }, { id: 'bob', roles: ['ROLE_USER'] }));`,
      hint: 'Kiểm tra quyền sở hữu `order.ownerId === currentUser.id` hoặc vai trò `ROLE_ADMIN`.',
      java: {
        buggyCode: `@RestController
public class OrderApi {
    @GetMapping("/api/orders/{id}")
    public OrderDto getOrder(@PathVariable Long id, Authentication auth) {
        // Bug: thiếu @PreAuthorize kiểm tra quyền sở hữu
        return orderService.findById(id);
    }
}`,
        solution: `@RestController
public class OrderApi {
    @GetMapping("/api/orders/{id}")
    @PreAuthorize("@orderGuard.isOwner(#id, authentication)")
    public OrderDto getOrder(@PathVariable Long id, Authentication auth) {
        return orderService.findById(id);
    }
}`,
        checks: {
          mustContain: [
            { pattern: '@PreAuthorize', label: 'Dùng @PreAuthorize kiểm tra quyền truy cập ở tầng method' },
          ],
          mustNotContain: [
            { pattern: 'thiếu @PreAuthorize', label: 'Đã bổ sung @PreAuthorize' },
          ],
        },
        junitTest: `@Test
void shouldHavePreAuthorizeOnGetOrder() throws NoSuchMethodException {
    var m = OrderApi.class.getMethod("getOrder", Long.class, Authentication.class);
    assertTrue(m.isAnnotationPresent(PreAuthorize.class));
}`,
      },
    },
  ],
  templates: [
    {
      id: 'spring-security-hardening-checklist',
      title: 'Template: Spring Security Production Hardening Checklist',
      filename: 'spring-security-checklist.md',
      content: `# Spring Security Production Checklist
- [ ] Kết thúc authorizeHttpRequests bằng .anyRequest().authenticated() (Fail-Closed).
- [ ] Bật @EnableMethodSecurity và kiểm tra ownership (@PreAuthorize) chống IDOR/BOLA.
- [ ] Tách SecurityFilterChain riêng (@Order(1)) cho /actuator/**.
- [ ] Dùng BCrypt/Argon2 qua DelegatingPasswordEncoder.
- [ ] Bọc Executor bằng DelegatingSecurityContextAsyncTaskExecutor nếu dùng @Async.
- [ ] Cấu hình CORS allowlist cụ thể (không dùng * kèm allowCredentials = true).`,
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🪪',
      title: 'URL Auth không đủ chống IDOR',
      body: 'Luôn kiểm tra quyền sở hữu tài nguyên (ownerId == currentUser) ở tầng Method (@PreAuthorize) hoặc trong SQL.',
    },
    {
      type: 'info',
      icon: '⛓️',
      title: 'Tách riêng Chain cho Actuator',
      body: 'Dùng @Order(1) SecurityFilterChain riêng cho /actuator/** để không làm lộ metrics/env ra public.',
    },
  ],
  quiz: [
    {
      q: 'Lỗi bảo mật nào xảy ra khi endpoint `/api/orders/{id}` chỉ kiểm tra `authenticated()` mà không kiểm tra `order.ownerId == currentUser.id`?',
      options: [
        'XSS (Cross-Site Scripting)',
        'IDOR / BOLA (Broken Object Level Authorization)',
        'SQL Injection',
        'Clickjacking',
      ],
      answer: 1,
      explain:
        'IDOR/BOLA là lỗ hổng phổ biến nhất trên API khi người dùng hợp lệ truy cập được tài nguyên của người dùng khác bằng cách đổi ID.',
    },
    {
      q: 'Khi nào có thể tắt CSRF protection trong Spring Security một cách an toàn?',
      options: [
        'Khi ứng dụng dùng Session Cookie',
        'Khi API hoàn toàn stateless và xác thực bằng Bearer Token trong Authorization header',
        'Khi ứng dụng chỉ chạy trên HTTPS',
        'Khi bật CORS allowAll',
      ],
      answer: 1,
      explain:
        'Trình duyệt không tự động đính kèm `Authorization: Bearer ...` vào cross-site request như Cookie, nên stateless JWT API không bị CSRF.',
    },
    {
      q: 'Vì sao `@Async` method thường thấy `SecurityContextHolder.getContext().getAuthentication()` bị null?',
      options: [
        'Vì Spring Security xóa Authentication sau mỗi Controller',
        'Vì SecurityContext mặc định lưu trong ThreadLocal, không tự copy sang worker thread mới',
        'Vì @Async chỉ chạy với @PermitAll',
        'Vì JWT hết hạn ngay lập tức',
      ],
      answer: 1,
      explain:
        'ThreadLocal gắn với thread gốc; cần dùng `DelegatingSecurityContextAsyncTaskExecutor` để truyền context sang thread con.',
    },
    {
      q: 'Để kích hoạt `@PreAuthorize` trên các `@Service` / `@RestController`, cần annotation nào?',
      options: [
        '@EnableWebSecurity',
        '@EnableMethodSecurity',
        '@EnableGlobalCors',
        '@EnableJpaAuditing',
      ],
      answer: 1,
      explain:
        'Từ Spring Security 6+, `@EnableMethodSecurity` bật `@PreAuthorize`, `@PostAuthorize`, `@Secured`.',
    },
    {
      q: 'Khi có nhiều `@Bean SecurityFilterChain` trong ứng dụng, làm sao quy định thứ tự ưu tiên khớp URL?',
      options: [
        'Đặt tên method theo bảng chữ cái',
        'Gắn `@Order(1)`, `@Order(2)` kết hợp `securityMatcher(...)`',
        'Không thể có nhiều SecurityFilterChain',
        'Dùng `@Primary`',
      ],
      answer: 1,
      explain:
        'Spring Security đánh giá các `SecurityFilterChain` theo thứ tự `@Order` nhỏ trước.',
    },
  ],
};
