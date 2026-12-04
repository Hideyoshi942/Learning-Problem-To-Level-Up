export default {
  'spring-boot:spring-java-platform-foundations': [
    {
      name: 'ParameterizedTypeReference<T>',
      category: 'Generics & Type Erasure',
      whenToUse: 'Giữ nguyên thông tin kiểu Generic (như List<OrderDto>) khi deserialize JSON bằng RestClient/WebClient.',
      usage: `List<OrderDto> list = restClient.get().uri("/orders")
  .retrieve().body(new ParameterizedTypeReference<>() {});`,
      pitfall: 'Dùng `List.class` sẽ làm Jackson deserialize thành `List<LinkedHashMap>` thay vì `OrderDto`.',
    },
    {
      name: 'JDK Proxy & ByteBuddy/CGLIB',
      category: 'Runtime Proxy',
      whenToUse: 'Hiểu cơ chế bọc interface (JDK Proxy) vs subclass (CGLIB/ByteBuddy) mà Spring AOP và Hibernate sử dụng.',
      usage: `Proxy.newProxyInstance(cl, new Class[]{MyApi.class}, (p, m, args) -> m.invoke(target, args));`,
      pitfall: 'CGLIB/ByteBuddy không thể override method `final` hoặc `private`.',
    },
    {
      name: 'ThreadLocal Cleanup / ScopedValue',
      category: 'Thread Context',
      whenToUse: 'Lưu context theo luồng (như TraceId, TenantId) và dọn sạch trong `finally` trên thread pool.',
      usage: `try { TENANT.set(id); return work(); } finally { TENANT.remove(); }`,
      pitfall: 'Quên `remove()` trên Tomcat thread pool gây rò rỉ dữ liệu giữa các user.',
    },
  ],

  'spring-boot:spring-core-ioc-container': [
    {
      name: 'ObjectProvider<T>',
      category: 'IoC Dependency Lookup',
      whenToUse: 'Dùng để inject dependency tùy chọn hoặc lấy instance mới của Prototype/Request bean bên trong Singleton.',
      usage: `private final ObjectProvider<RequestTrace> traceProvider;
public void handle() {
  RequestTrace trace = traceProvider.getIfAvailable(() -> new RequestTrace("default"));
}`,
      pitfall: 'Gọi getObject() khi không có bean nào đăng ký sẽ ném NoSuchBeanDefinitionException; ưu tiên getIfAvailable().',
    },
    {
      name: '@ConditionalOnProperty',
      category: 'Conditional Bean Registration',
      whenToUse: 'Bật/tắt bean hoặc feature adapter dựa trên cấu hình trong application.yml.',
      usage: `@Bean
@ConditionalOnProperty(name = "feature.audit.enabled", havingValue = "true", matchIfMissing = false)
AuditPublisher auditPublisher() { return new KafkaAuditPublisher(); }`,
      pitfall: 'Quên đặt matchIfMissing = false có thể làm feature vô tình bật khi thiếu key cấu hình.',
    },
    {
      name: '@TransactionalEventListener',
      category: 'Application Events',
      whenToUse: 'Phát side-effect (email, notification) chỉ sau khi DB transaction đã commit thành công.',
      usage: `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onOrderPaid(OrderPaidEvent event) {
  emailService.sendReceipt(event.orderId());
}`,
      pitfall: 'Nếu cần ghi DB mới bên trong listener AFTER_COMMIT, phải thêm @Transactional(propagation = REQUIRES_NEW).',
    },
  ],

  'spring-boot:spring-aop-proxies': [
    {
      name: 'AspectJ @Around + @Order',
      category: 'Cross-Cutting AOP',
      whenToUse: 'Đo latency, audit hoặc retry có kiểm soát thứ tự lồng nhau giữa nhiều Aspect.',
      usage: `@Aspect @Order(1) @Component
public class TimingAspect {
  @Around("@annotation(TrackTime)")
  public Object time(ProceedingJoinPoint pjp) throws Throwable {
    long t0 = System.nanoTime();
    try { return pjp.proceed(); } finally { logTime(pjp, t0); }
  }
}`,
      pitfall: 'Quên `return pjp.proceed()` sẽ nuốt mất giá trị trả về của method gốc.',
    },
    {
      name: 'AopUtils.isCglibProxy()',
      category: 'Proxy Diagnostics',
      whenToUse: 'Kiểm tra trong test hoặc startup xem bean có thực sự được bọc CGLIB proxy hay không.',
      usage: `assertTrue(AopUtils.isAopProxy(orderService));
assertTrue(AopUtils.isCglibProxy(orderService));`,
      pitfall: 'Đánh dấu class hoặc method `final` khiến CGLIB không thể override method đó.',
    },
    {
      name: 'Service Extraction Pattern',
      category: 'Self-Invocation Fix',
      whenToUse: 'Tách method cần @Transactional/@Async/@Cacheable sang một @Service riêng để lời gọi luôn đi qua Proxy.',
      usage: `@Service
public class OrderService {
  private final OrderAuditService auditService;
  public void place() { auditService.saveAudit(); } // Qua proxy!
}`,
      pitfall: 'Dùng `AopContext.currentProxy()` làm code phụ thuộc ThreadLocal và dễ vỡ khi test.',
    },
  ],

  'spring-boot:spring-boot-mechanics': [
    {
      name: '@ConfigurationProperties + @Validated',
      category: 'Type-Safe Config',
      whenToUse: 'Gom nhóm cấu hình theo prefix vào Java record bất biến và validate ngay lúc startup.',
      usage: `@Validated
@ConfigurationProperties(prefix = "app.kafka")
public record KafkaProps(@NotBlank String topic, @Min(1) int concurrency) {}`,
      pitfall: 'Quên `@ConfigurationPropertiesScan` hoặc `@EnableConfigurationProperties` khiến record không được bind.',
    },
    {
      name: 'AutoConfiguration.imports',
      category: 'Custom Starter',
      whenToUse: 'Đăng ký class `@AutoConfiguration` cho thư viện/starter nội bộ từ Spring Boot 3+.',
      usage: `# src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
com.company.starter.TelemetryAutoConfiguration`,
      pitfall: 'Đặt class AutoConfiguration trong package bị `@ComponentScan` quét nhầm sẽ làm mất tác dụng điều kiện.',
    },
    {
      name: 'ConditionEvaluationReport (--debug)',
      category: 'Startup Diagnostics',
      whenToUse: 'Debug lý do một Auto-Configuration được kích hoạt hoặc bị loại bỏ.',
      usage: `java -jar app.jar --debug
# Hoặc xem GET /actuator/conditions`,
      pitfall: 'Không bật `debug=true` trên production vì log startup rất dài.',
    },
  ],

  'spring-boot:spring-web-mvc-http-clients': [
    {
      name: 'RestClient + ClientHttpRequestFactory',
      category: 'Synchronous HTTP Client',
      whenToUse: 'Gọi REST API đối tác trong Spring MVC / Virtual Threads với timeout rõ ràng.',
      usage: `var factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(Duration.ofSeconds(2));
factory.setReadTimeout(Duration.ofSeconds(4));
RestClient client = RestClient.builder().baseUrl("https://api.partner.com").requestFactory(factory).build();`,
      pitfall: 'Không cấu hình timeout khiến thread bị treo vô thời hạn khi partner chậm.',
    },
    {
      name: 'ProblemDetail (RFC 9457)',
      category: 'Standard Error Response',
      whenToUse: 'Chuẩn hóa JSON lỗi trả về từ `@RestControllerAdvice` theo chuẩn RFC 9457.',
      usage: `spring.mvc.problemdetails.enabled: true
// Trong @RestControllerAdvice:
ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Order not found");`,
      pitfall: 'Tránh đưa stacktrace hoặc thông tin SQL nội bộ vào field `detail` trên production.',
    },
    {
      name: '@HttpExchange Declarative Client',
      category: 'HTTP Interface Client',
      whenToUse: 'Khai báo HTTP client dạng interface gọn nhẹ thay cho OpenFeign.',
      usage: `public interface InventoryClient {
  @GetExchange("/items/{sku}")
  StockDto getStock(@PathVariable String sku);
}`,
      pitfall: 'Vẫn phải gắn `RestClient` có timeout vào `HttpServiceProxyFactory`.',
    },
  ],

  'spring-boot:spring-data-transactions-jpa': [
    {
      name: '@Version Optimistic Locking',
      category: 'Concurrency Control',
      whenToUse: 'Chống Lost Update khi nhiều request cùng cập nhật một entity với contention thấp/trung bình.',
      usage: `@Entity
public class Wallet {
  @Id private Long id;
  private long balance;
  @Version private Long version;
}`,
      pitfall: 'Phải bắt `OptimisticLockingFailureException` ở tầng trên để retry hoặc trả 409 Conflict.',
    },
    {
      name: '@EntityGraph & JOIN FETCH',
      category: 'N+1 Prevention',
      whenToUse: 'Load sẵn quan hệ lazy trong 1 câu query thay vì sinh N+1 query.',
      usage: `@EntityGraph(attributePaths = {"items", "customer"})
List<Order> findByStatus(OrderStatus status);`,
      pitfall: 'Dùng `JOIN FETCH` trên nhiều collection (`List`) cùng lúc gây Cartesian product và `MultipleBagFetchException`.',
    },
    {
      name: 'Flyway Database Migration',
      category: 'Schema Versioning',
      whenToUse: 'Quản lý thay đổi schema DB có kiểm soát và repeatable trên mọi môi trường.',
      usage: `-- src/main/resources/db/migration/V1__create_orders.sql
CREATE TABLE orders (id BIGINT PRIMARY KEY, status VARCHAR(32) NOT NULL);`,
      pitfall: 'Không bao giờ sửa file migration đã chạy trên staging/prod; hãy tạo file `V{n+1}__...sql` mới.',
    },
  ],

  'spring-boot:spring-testing-mastery': [
    {
      name: 'Testcontainers @ServiceConnection',
      category: 'Integration Testing',
      whenToUse: 'Chạy PostgreSQL/Redis/Kafka thật trong Docker khi test mà không cần H2.',
      usage: `@Bean @ServiceConnection
PostgreSQLContainer<?> postgres() {
  return new PostgreSQLContainer<>("postgres:16-alpine");
}`,
      pitfall: 'Thiếu Docker daemon trên máy dev/CI sẽ làm test fail ngay.',
    },
    {
      name: 'MockMvcTester (AssertJ)',
      category: 'Web Slice Testing',
      whenToUse: 'Test Controller, `@Valid`, serialization và `@RestControllerAdvice` nhanh với `@WebMvcTest`.',
      usage: `assertThat(mvc.post().uri("/api/orders").contentType(MediaType.APPLICATION_JSON).content(json))
  .hasStatus(HttpStatus.BAD_REQUEST);`,
      pitfall: 'Không gắn `@MockitoBean` khác nhau ở mỗi class để tránh phá vỡ TestContext Cache.',
    },
    {
      name: 'ArchUnit',
      category: 'Architecture Testing',
      whenToUse: 'Khóa quy tắc phụ thuộc giữa các package (Controller -> Service -> Repository) trong CI.',
      usage: `@ArchTest
static final ArchRule no_controller_to_repo = noClasses()
  .that().resideInAPackage("..controller..")
  .should().dependOnClassesThat().resideInAPackage("..repository..");`,
      pitfall: 'Cần đặt tên package nhất quán để rule ArchUnit không bị bỏ sót.',
    },
  ],

  'spring-boot:spring-security-deep-dive': [
    {
      name: 'SecurityFilterChain (Stateless JWT)',
      category: 'Authentication & Filter',
      whenToUse: 'Bảo vệ REST API bằng Bearer JWT qua OAuth2 Resource Server.',
      usage: `http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(a -> a.requestMatchers("/actuator/health").permitAll().anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));`,
      pitfall: 'Quên `.anyRequest().authenticated()` ở cuối làm lộ các endpoint mới thêm.',
    },
    {
      name: '@PreAuthorize Object-Level AuthZ',
      category: 'IDOR / BOLA Defense',
      whenToUse: 'Kiểm tra quyền sở hữu tài nguyên (ownerId == currentUser) trước khi thực thi method.',
      usage: `@PreAuthorize("@orderGuard.isOwner(#id, authentication)")
public OrderDto getOrder(Long id) { ... }`,
      pitfall: 'Chỉ kiểm tra role `ROLE_USER` ở URL không ngăn được user A xem dữ liệu của user B.',
    },
    {
      name: 'DelegatingSecurityContextAsyncTaskExecutor',
      category: 'Context Propagation',
      whenToUse: 'Truyền `SecurityContext` sang các thread chạy `@Async`.',
      usage: `@Bean
TaskExecutor asyncExecutor() {
  return new DelegatingSecurityContextAsyncTaskExecutor(new SimpleAsyncTaskExecutor());
}`,
      pitfall: 'Không bọc executor làm `SecurityContextHolder.getContext().getAuthentication()` trả về null trong `@Async`.',
    },
  ],

  'spring-boot:spring-async-messaging-caching': [
    {
      name: 'ShedLock (@SchedulerLock)',
      category: 'Distributed Scheduling',
      whenToUse: 'Đảm bảo `@Scheduled` job chỉ chạy trên 1 pod duy nhất trong cluster.',
      usage: `@Scheduled(cron = "0 */5 * * * *")
@SchedulerLock(name = "syncInvoices", lockAtMostFor = "4m")
public void sync() { ... }`,
      pitfall: 'Đặt `lockAtMostFor` nhỏ hơn thời gian chạy thực tế làm pod khác chiếm lock và chạy đè.',
    },
    {
      name: 'Transactional Outbox Table',
      category: 'Reliable Messaging',
      whenToUse: 'Đảm bảo ghi DB và phát sự kiện Kafka không bao giờ lệch nhau.',
      usage: `@Transactional
public void pay(Order o) {
  orderRepo.save(o);
  outboxRepo.save(OutboxEvent.of("ORDER_PAID", o.getId()));
}`,
      pitfall: 'Thiếu index trên cột `status, created_at` làm polling outbox chậm khi bảng lớn.',
    },
    {
      name: '@Cacheable(sync = true)',
      category: 'Caching & Stampede Guard',
      whenToUse: 'Cache dữ liệu đọc nhiều và chặn nhiều thread cùng query DB khi cache hết hạn.',
      usage: `@Cacheable(value = "catalog", key = "#id", sync = true)
public ItemDto findItem(Long id) { ... }`,
      pitfall: 'Lưu object không Serializable hoặc quên đặt TTL trên Redis.',
    },
  ],

  'spring-boot:spring-production-observability': [
    {
      name: 'Kubernetes Actuator Probes',
      category: 'Health & Readiness',
      whenToUse: 'Tách biệt Liveness (JVM sống) và Readiness (sẵn sàng nhận traffic).',
      usage: `management.endpoint.health.probes.enabled: true
management.health.livenessstate.enabled: true
management.health.readinessstate.enabled: true`,
      pitfall: 'Đưa DB check vào Liveness làm K8s restart hàng loạt pod khi DB chập chờn.',
    },
    {
      name: 'Micrometer ObservationRegistry',
      category: 'Unified Metrics & Tracing',
      whenToUse: 'Tạo đồng thời Prometheus metrics và OpenTelemetry spans từ một API.',
      usage: `Observation.createNotStarted("checkout.run", registry)
  .lowCardinalityKeyValue("channel", "web")
  .observe(() -> execute());`,
      pitfall: 'Gắn `userId`/`orderId` vào lowCardinalityKeyValue làm nổ time-series Prometheus.',
    },
    {
      name: 'Graceful Shutdown + HikariCP',
      category: 'Zero-Downtime Ops',
      whenToUse: 'Drain request đang chạy khi nhận SIGTERM và giới hạn DB connection pool.',
      usage: `server.shutdown: graceful
spring.lifecycle.timeout-per-shutdown-phase: 30s
spring.datasource.hikari.maximum-pool-size: 15`,
      pitfall: '`terminationGracePeriodSeconds` của K8s nhỏ hơn timeout của Spring làm pod bị SIGKILL sớm.',
    },
  ],

  'spring-boot:spring-reactive-webflux': [
    {
      name: 'Mono.zip() Parallel Aggregation',
      category: 'Reactive Composition',
      whenToUse: 'Gọi song song nhiều downstream non-blocking và gộp kết quả.',
      usage: `Mono.zip(userClient.get(id), orderClient.list(id))
  .map(t -> new Dashboard(t.getT1(), t.getT2()));`,
      pitfall: 'Nếu một nhánh lỗi không có `.onErrorReturn()`, toàn bộ `Mono.zip` sẽ fail.',
    },
    {
      name: 'BlockHound',
      category: 'Non-Blocking Verification',
      whenToUse: 'Phát hiện tự động các lời gọi blocking (JDBC, `Thread.sleep`) trên Netty Event Loop.',
      usage: `// Trong test setup:
BlockHound.install();`,
      pitfall: 'Quên chạy BlockHound trên CI khiến blocking call lọt lên production làm treo Event Loop.',
    },
    {
      name: 'Virtual Threads (spring.threads.virtual.enabled)',
      category: 'Alternative to WebFlux',
      whenToUse: 'Mở rộng concurrency I/O-bound trên Spring MVC + JPA mà không cần viết Reactive.',
      usage: `spring.threads.virtual.enabled: true`,
      pitfall: 'Vẫn bị pinning nếu dùng `synchronized` bọc quanh blocking I/O trên Java < 24.',
    },
  ],

  'spring-boot:spring-architecture-modulith': [
    {
      name: 'Spring Modulith ApplicationModules',
      category: 'Modular Monolith',
      whenToUse: 'Kiểm chứng ranh giới giữa các domain module trong cùng một ứng dụng Spring Boot.',
      usage: `@Test
void verifiesModularStructure() {
  ApplicationModules.of(App.class).verify();
}`,
      pitfall: 'Đặt class vào sai package cấp 1 làm Modulith hiểu nhầm là module riêng.',
    },
    {
      name: '@ApplicationModuleListener',
      category: 'Inter-Module Events',
      whenToUse: 'Giao tiếp bất đồng bộ giữa các module với Event Publication Registry lưu DB.',
      usage: `@ApplicationModuleListener
void on(OrderCompletedEvent evt) { inventory.reserve(evt.items()); }`,
      pitfall: 'Quên bật `spring-modulith-starter-jpa` khiến event không được lưu bền vững.',
    },
    {
      name: 'Package-Private Encapsulation',
      category: 'Boundary Enforcement',
      whenToUse: 'Ẩn Repository và internal service khỏi các module khác bằng phạm vi package-private.',
      usage: `interface OrderRepository extends JpaRepository<Order, Long> {} // Không public`,
      pitfall: 'Khai báo `public` mặc định cho mọi class khiến module khác dễ gọi chéo.',
    },
  ],

  'spring-boot:spring-cloud-distributed': [
    {
      name: 'Spring Cloud Gateway',
      category: 'Edge Routing & Rate Limit',
      whenToUse: 'Định tuyến, xác thực JWT và Rate Limiting bằng Redis tại biên hệ thống.',
      usage: `spring:
  cloud:
    gateway:
      routes:
        - id: orders
          uri: lb://order-service
          predicates: [Path=/api/orders/**]`,
      pitfall: 'Viết code blocking (JDBC) trong Gateway GlobalFilter làm nghẽn Netty.',
    },
    {
      name: 'Resilience4j @CircuitBreaker + @Bulkhead',
      category: 'Fault Tolerance',
      whenToUse: 'Fail-fast khi downstream lỗi và cô lập tài nguyên giữa các dependency.',
      usage: `@CircuitBreaker(name = "billing", fallbackMethod = "fallback")
@Bulkhead(name = "billing")
public Invoice callBilling() { ... }`,
      pitfall: 'Bật `@Retry` ở nhiều tầng cùng lúc gây Retry Storm.',
    },
    {
      name: 'Timeout Budget Propagation',
      category: 'Deadline Control',
      whenToUse: 'Đảm bảo tổng timeout của các hop con không vượt quá deadline của caller.',
      usage: `long remainingMs = Math.max(100, deadlineMs - System.currentTimeMillis());`,
      pitfall: 'Đặt timeout hop sau lớn hơn hop trước gây lãng phí tài nguyên xử lý request đã bị client hủy.',
    },
  ],

  'spring-boot:spring-batch-graphql-ai': [
    {
      name: 'Spring Batch Chunk Step',
      category: 'Large-Scale Batch',
      whenToUse: 'Đọc/xử lý/ghi hàng triệu bản ghi theo từng chunk với khả năng restart.',
      usage: `new StepBuilder("etlStep", jobRepo)
  .<Row, Entity>chunk(500, txManager)
  .reader(reader).processor(proc).writer(writer)
  .faultTolerant().skip(ParseException.class).skipLimit(50).build();`,
      pitfall: 'Không cấu hình `skipLimit` làm 1 dòng dữ liệu lỗi dừng cả job lớn.',
    },
    {
      name: 'Spring GraphQL @BatchMapping',
      category: 'N+1 Prevention in GraphQL',
      whenToUse: 'Gom N lời gọi field resolver thành 1 query batch duy nhất.',
      usage: `@BatchMapping
public Map<Order, Customer> customer(List<Order> orders) {
  return customerService.findByOrders(orders);
}`,
      pitfall: 'Thiếu giới hạn query depth khiến client gửi query lồng sâu gây DoS.',
    },
    {
      name: 'Spring AI ChatClient',
      category: 'LLM Integration',
      whenToUse: 'Gọi LLM với Structured Output (`.entity()`) và RAG (`QuestionAnswerAdvisor`).',
      usage: `Summary res = chatClient.prompt()
  .user(prompt)
  .call()
  .entity(Summary.class);`,
      pitfall: 'Không đặt timeout và fallback khi LLM provider chậm hoặc trả lỗi 429.',
    },
  ],

  'spring-boot:spring-internals-source-deep-dive': [
    {
      name: 'DefaultSingletonBeanRegistry (3-Level Cache)',
      category: 'IoC Internals',
      whenToUse: 'Hiểu cách Spring lưu singletonObjects, earlySingletonObjects và singletonFactories.',
      usage: `// 1. singletonObjects (hoàn chỉnh)
// 2. earlySingletonObjects (đang tạo dở)
// 3. singletonFactories (ObjectFactory tạo early proxy)`,
      pitfall: 'Constructor injection không dùng được 3-Level Cache vì chưa có instance để đưa vào L3.',
    },
    {
      name: 'AbstractAutoProxyCreator',
      category: 'AOP Internals',
      whenToUse: 'Điểm đặt breakpoint để debug xem vì sao một bean được hoặc không được bọc proxy.',
      usage: `// Breakpoint: AbstractAutoProxyCreator.wrapIfNecessary(bean, beanName, cacheKey)`,
      pitfall: 'Bean bị proxy sớm qua `getEarlyBeanReference` sẽ không proxy lại ở `postProcessAfterInitialization`.',
    },
    {
      name: 'Spring AOT (process-aot)',
      category: 'Startup Optimization',
      whenToUse: 'Sinh sẵn BeanDefinition và RuntimeHints lúc build để giảm reflection lúc chạy.',
      usage: `mvn spring-boot:process-aot`,
      pitfall: 'Code dùng reflection động không khai báo `RuntimeHints` sẽ lỗi khi chạy AOT/Native.',
    },
  ],

  'spring-boot:spring-senior-capstone': [
    {
      name: 'k6 Load Testing + Prometheus RED',
      category: 'Performance Verification',
      whenToUse: 'Kiểm chứng p95/p99 latency và tìm bottleneck dưới tải 5,000 RPS trước khi go-live.',
      usage: `k6 run --vus 200 --duration 60s flash-sale.js
# Theo dõi hikaricp_connections_pending & http_server_requests_seconds_bucket`,
      pitfall: 'Chạy load test mà không theo dõi DB CPU và Hikari pending count sẽ không thấy nút thắt thật.',
    },
    {
      name: 'Idempotency-Key + Atomic SQL Reservation',
      category: 'Concurrency & Consistency',
      whenToUse: 'Đảm bảo POST /orders không tạo trùng đơn và không bao giờ oversell 500 sản phẩm.',
      usage: `UPDATE inventory SET available = available - :qty WHERE sku = :sku AND available >= :qty;`,
      pitfall: 'Lưu Idempotency-Key ở Redis tách rời DB transaction dễ gây lệch khi DB rollback.',
    },
    {
      name: 'Spring Modulith + Testcontainers CI',
      category: 'Architecture & CI Gate',
      whenToUse: 'Khóa ranh giới 4 module và chạy test đồng thời với Postgres/Kafka thật.',
      usage: `ApplicationModules.of(FlashSaleApp.class).verify();`,
      pitfall: 'Dùng H2 thay Postgres trong CI sẽ bỏ sót lỗi locking và constraint thật.',
    },
  ],
};
