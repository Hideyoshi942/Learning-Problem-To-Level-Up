export default {
  'backend:sql': [
    {
      name: 'PostgreSQL 16 (EXPLAIN ANALYZE & pg_stat_statements)',
      category: 'Database Engine',
      whenToUse:
        'Dùng làm OLTP primary database khi cần ACID mạnh, JSONB, partial/covering index và công cụ chẩn đoán query plan chi tiết.',
      usage: `CREATE INDEX CONCURRENTLY idx_orders_status_created
  ON orders (status, created_at DESC) INCLUDE (total_amount);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_amount FROM orders
WHERE status = 'PAID' ORDER BY created_at DESC LIMIT 20;`,
      pitfall:
        'Tạo index không có CONCURRENTLY sẽ lock ghi toàn bảng trên production; quên chạy ANALYZE sau bulk insert khiến planner chọn Seq Scan.',
    },
    {
      name: 'HikariCP',
      category: 'Connection Pool',
      whenToUse:
        'Dùng làm JDBC connection pool mặc định trong Spring Boot để tái sử dụng kết nối DB với overhead cực thấp.',
      usage: `spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=3000
spring.datasource.hikari.max-lifetime=1800000
spring.datasource.hikari.leak-detection-threshold=10000`,
      pitfall:
        'Đặt maximum-pool-size quá lớn (VD 200) gây context-switch và cạn kiệt RAM trên PostgreSQL; công thức tham chiếu là (core_count * 2) + effective_spindle_count.',
    },
    {
      name: 'Flyway',
      category: 'Schema Migration',
      whenToUse:
        'Dùng để quản lý version schema SQL theo dạng immutable migration scripts, chạy tự động trong CI/CD hoặc lúc app khởi động.',
      usage: `-- V12__add_orders_user_idx.sql
SET lock_timeout = '3s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_id
  ON orders (user_id);
-- flyway.yml: spring.flyway.baseline-on-migrate=true`,
      pitfall:
        'Không sửa file migration đã chạy vì checksum mismatch sẽ làm app crash khi boot; với CREATE INDEX CONCURRENTLY cần tắt transactional mode (-- flyway:executeInTransaction=false).',
    },
  ],

  'backend:search': [
    {
      name: 'Elasticsearch 8 / OpenSearch',
      category: 'Full-Text Search Engine',
      whenToUse:
        'Dùng khi cần full-text search tốc độ cao, fuzzy matching, autocomplete, faceted aggregation và scoring phức tạp trên dữ liệu lớn.',
      usage: `POST /products/_search
{ "query": { "bool": {
    "must": [{ "multi_match": { "query": "iphone 15", "fields": ["name^3", "desc"] } }],
    "filter": [{ "term": { "in_stock": true } }]
  }}, "size": 20 }`,
      pitfall:
        'Dùng deep pagination bằng from + size > 10000 gây OOM trên coordinator node; hãy chuyển sang search_after với PIT (Point In Time).',
    },
    {
      name: 'PostgreSQL GIN + pg_trgm',
      category: 'In-DB Search Index',
      whenToUse:
        'Dùng khi hệ thống vừa và nhỏ muốn full-text hoặc ILIKE "%keyword%" nhanh ngay trong PostgreSQL mà chưa cần vận hành cụm Elasticsearch riêng.',
      usage: `CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm
  ON products USING gin (name gin_trgm_ops);

SELECT id, name FROM products
WHERE name ILIKE '%macbook%' LIMIT 20;`,
      pitfall:
        'GIN index tốn chi phí ghi (write amplification) cao hơn B-Tree đáng kể; tránh đánh GIN trên cột cập nhật liên tục với tần suất lớn.',
    },
    {
      name: 'Meilisearch / Typesense',
      category: 'Instant Search Engine',
      whenToUse:
        'Dùng cho search-as-you-type trên e-commerce, docs hoặc SaaS cần typo-tolerance mặc định, latency < 50ms và ít công sức tuning.',
      usage: `curl -X POST 'http://localhost:7700/indexes/books/search' \\
  -H 'Authorization: Bearer MASTER_KEY' \\
  -H 'Content-Type: application/json' \\
  --data-binary '{ "q": "systm desgn", "filter": "category = backend", "limit": 10 }'`,
      pitfall:
        'Dữ liệu index thường giữ phần lớn trên RAM để đạt tốc độ cao; cần dự trù memory và có cơ chế CDC/outbox đồng bộ từ DB chính.',
    },
  ],

  'backend:pagination': [
    {
      name: 'Keyset / Cursor Pagination (SQL)',
      category: 'Query Pattern',
      whenToUse:
        'Dùng cho infinite scroll, newsfeed hoặc export bảng triệu dòng cần độ trễ ổn định O(log n) bất kể trang sâu bao nhiêu.',
      usage: `SELECT id, created_at, title
FROM articles
WHERE (created_at, id) < (:lastCreatedAt, :lastId)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
      pitfall:
        'Nếu chỉ dùng cột timestamp không unique (created_at) mà thiếu tie-breaker (id), các bản ghi trùng timestamp sẽ bị bỏ sót hoặc lặp giữa hai trang.',
    },
    {
      name: 'Spring Data JPA Slice & Page',
      category: 'Framework Abstraction',
      whenToUse:
        'Dùng Slice khi chỉ cần nút "Load more" (bỏ COUNT(*) tốn kém), và chỉ dùng Page khi UI bắt buộc hiển thị tổng số trang.',
      usage: `public interface OrderRepository extends JpaRepository<Order, Long> {
  Slice<Order> findByUserIdOrderByIdDesc(Long userId, Pageable pageable);

  @Query("SELECT o FROM Order o WHERE o.userId = :uid AND o.id < :cursor ORDER BY o.id DESC")
  List<Order> fetchNextPage(@Param("uid") Long uid, @Param("cursor") Long cursor, Limit limit);
}`,
      pitfall:
        'Page.getTotalElements() sinh thêm câu COUNT(*) chạy full/index scan; trên bảng >10M dòng có thể chậm hơn query lấy dữ liệu gấp 10 lần.',
    },
    {
      name: 'Elasticsearch search_after + PIT',
      category: 'Search Pagination',
      whenToUse:
        'Dùng khi phân trang sâu (deep pagination) hoặc crawl toàn bộ kết quả search mà vẫn giữ snapshot dữ liệu nhất quán.',
      usage: `POST /orders/_search
{ "size": 50,
  "pit": { "id": "46ToAwMDaWR5...", "keep_alive": "2m" },
  "sort": [{ "created_at": "desc" }, { "_shard_doc": "asc" }],
  "search_after": [1710000000000, 42] }`,
      pitfall:
        'Quên đóng PIT sau khi dùng hoặc đặt keep_alive quá dài làm giữ segment files trên disk, khiến disk usage và heap tăng bất thường.',
    },
  ],

  'backend:transaction': [
    {
      name: 'Spring @Transactional (Isolation & Propagation)',
      category: 'Transaction Management',
      whenToUse:
        'Dùng để nhóm nhiều thao tác DB thành một đơn vị atomic trong service layer, đảm bảo rollback nhất quán khi xảy ra lỗi.',
      usage: `@Transactional(isolation = Isolation.REPEATABLE_READ,
  propagation = Propagation.REQUIRED,
  rollbackFor = Exception.class, timeout = 5)
public void transfer(Long fromId, Long toId, BigDecimal amount) {
  // Debit & Credit thực hiện atomic trong cùng 1 transaction
}`,
      pitfall:
        'Gọi nội bộ (self-invocation) trong cùng class bỏ qua Spring AOP proxy nên @Transactional không có hiệu lực; mặc định chỉ rollback với RuntimeException nếu thiếu rollbackFor.',
    },
    {
      name: 'Pessimistic Lock (SELECT ... FOR UPDATE)',
      category: 'Concurrency Control',
      whenToUse:
        'Dùng khi contention cao (VD trừ số dư ví, giữ chỗ flash sale) và chi phí retry của optimistic lock quá đắt.',
      usage: `BEGIN;
SELECT id, balance FROM wallets
WHERE id = 101 FOR UPDATE NOWAIT;
UPDATE wallets SET balance = balance - 50000 WHERE id = 101 AND balance >= 50000;
COMMIT;`,
      pitfall:
        'Lock nhiều bản ghi theo thứ tự khác nhau giữa các transaction dễ gây Deadlock; luôn sort ID tăng dần trước khi lock và đặt lock_timeout/NOWAIT.',
    },
    {
      name: 'Optimistic Locking (@Version)',
      category: 'Concurrency Control',
      whenToUse:
        'Dùng khi đọc nhiều ghi ít (low contention) để tránh giữ row lock lâu trong DB nhưng vẫn chặn được lost update.',
      usage: `@Entity
public class Inventory {
  @Id private Long id;
  private int stock;
  @Version private Long version;
} // SQL: UPDATE inventory SET stock=?, version=version+1 WHERE id=? AND version=?`,
      pitfall:
        'Khi xung đột xảy ra, Hibernate ném ObjectOptimisticLockingFailureException; nếu không bọc retry có giới hạn ở caller thì user sẽ gặp lỗi 500 trực tiếp.',
    },
  ],

  'backend:n1query': [
    {
      name: 'JPA @EntityGraph & JOIN FETCH',
      category: 'ORM Query Tuning',
      whenToUse:
        'Dùng khi cần load entity cha kèm collection/association con trong 1 câu SQL thay vì N+1 query lắt nhắt.',
      usage: `public interface OrderRepository extends JpaRepository<Order, Long> {
  @EntityGraph(attributePaths = {"items", "customer"})
  @Query("SELECT o FROM Order o WHERE o.status = :status")
  List<Order> findWithDetailsByStatus(@Param("status") OrderStatus status);
}`,
      pitfall:
        'Kết hợp JOIN FETCH với Pageable trên collection @OneToMany khiến Hibernate cảnh báo HHH90003004 và load toàn bộ bảng vào RAM để phân trang!',
    },
    {
      name: 'Hibernate @BatchSize / default_batch_fetch_size',
      category: 'ORM Batching',
      whenToUse:
        'Dùng cho collection phân trang hoặc đồ thị entity nhiều nhánh mà JOIN FETCH gây Cartesian product bùng nổ số dòng.',
      usage: `spring.jpa.properties.hibernate.default_batch_fetch_size=50
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true`,
      pitfall:
        'Nếu quên tắt spring.jpa.open-in-view (OSIV=true mặc định), view/controller vẫn âm thầm bắn lazy query ngoài transaction và giữ DB connection lâu.',
    },
    {
      name: 'DataLoader (Batching & Caching)',
      category: 'GraphQL / API Resolver',
      whenToUse:
        'Dùng trong GraphQL hoặc BFF aggregator để gom các lời gọi fetch theo ID trong cùng một request thành một batch query WHERE id IN (...).',
      usage: `BatchLoader<Long, UserDto> userBatchLoader = ids ->
  CompletableFuture.supplyAsync(() -> userService.findAllByIds(ids));

DataLoader<Long, UserDto> loader = DataLoaderFactory.newDataLoader(userBatchLoader);
// Trong field resolver: return loader.load(order.getUserId());`,
      pitfall:
        'Tái sử dụng DataLoader instance giữa các HTTP request khác nhau sẽ làm rò rỉ cache dữ liệu user giữa các phiên; luôn tạo DataLoader theo request scope.',
    },
  ],

  'backend:api-design': [
    {
      name: 'OpenAPI 3.1 (Contract-First + Swagger/Redoc)',
      category: 'API Specification',
      whenToUse:
        'Dùng làm single source of truth cho REST API giữa Backend, Frontend và QA trước khi viết code implementation.',
      usage: `openapi: 3.1.0
info: { title: Order API, version: 1.2.0 }
paths:
  /v1/orders:
    post:
      parameters: [{ name: Idempotency-Key, in: header, required: true, schema: { type: string } }]`,
      pitfall:
        'Spec viết xong nhưng không generate DTO/validator hoặc không chạy contract test (Spectral/Schemathesis) sẽ nhanh chóng lệch khỏi code thật.',
    },
    {
      name: 'RFC 9457 (Problem Details for HTTP APIs)',
      category: 'Error Contract',
      whenToUse:
        'Dùng để chuẩn hóa error payload trên mọi microservice thay vì mỗi service trả một cấu trúc JSON lỗi khác nhau.',
      usage: `@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
  @ExceptionHandler(InsufficientBalanceException.class)
  ProblemDetail handleBalance(InsufficientBalanceException ex) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
  } }`,
      pitfall:
        'Trả stack trace hoặc tên bảng/cột SQL vào field detail trên production làm lộ thông tin nội bộ cho kẻ tấn công.',
    },
    {
      name: 'gRPC + Protocol Buffers',
      category: 'Internal RPC',
      whenToUse:
        'Dùng cho giao tiếp service-to-service nội bộ cần latency thấp, payload nhị phân nhỏ gọn và strongly-typed schema với HTTP/2 multiplexing.',
      usage: `syntax = "proto3";
package payment.v1;
service PaymentService {
  rpc Authorize (AuthorizeRequest) returns (AuthorizeResponse);
}
message AuthorizeRequest { string order_id = 1; int64 amount_minor = 2; }`,
      pitfall:
        'Đổi field number hoặc tái sử dụng tag cũ đã xóa gây corrupt dữ liệu giữa client cũ và server mới; luôn đánh dấu field đã bỏ bằng reserved.',
    },
  ],

  'backend:security': [
    {
      name: 'Spring Security 6 + OAuth2 Resource Server (JWT)',
      category: 'AuthN / AuthZ',
      whenToUse:
        'Dùng để bảo vệ stateless REST API bằng JWT xác thực chữ ký RSA/EdDSA qua JWKS endpoint của IdP (Keycloak, Auth0).',
      usage: `@Bean SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
  return http.csrf(AbstractHttpConfigurer::disable)
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(a -> a.requestMatchers("/actuator/health").permitAll().anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults())).build();
}`,
      pitfall:
        'Không validate claim iss, aud hoặc chấp nhận alg=none trong JWT parser tự viết dẫn đến bypass xác thực nghiêm trọng.',
    },
    {
      name: 'Argon2id (Password Hashing)',
      category: 'Cryptography',
      whenToUse:
        'Dùng để hash mật khẩu người dùng và API secret có entropy thấp, chống GPU/ASIC brute-force tốt hơn BCrypt.',
      usage: `@Bean
public PasswordEncoder passwordEncoder() {
  // saltLength=16, hashLength=32, parallelism=1, memory=19456KB, iterations=2
  return new Argon2PasswordEncoder(16, 32, 1, 19456, 2);
}
String encoded = passwordEncoder.encode(rawPassword);`,
      pitfall:
        'Cấu hình memory cost quá cao cho Argon2id mà không giới hạn concurrency ở login endpoint có thể bị lợi dụng để tấn công DoS cạn RAM.',
    },
    {
      name: 'HashiCorp Vault / AWS Secrets Manager',
      category: 'Secrets Management',
      whenToUse:
        'Dùng để lưu, cấp phát động (dynamic credentials) và xoay vòng DB password, API key, TLS cert thay cho file .env tĩnh.',
      usage: `vault write database/config/orders-db \\
  plugin_name=postgresql-database-plugin \\
  allowed_roles="orders-app" \\
  connection_url="postgresql://{{username}}:{{password}}@pg:5432/orders"
vault read database/creds/orders-app`,
      pitfall:
        'Mount secret vào environment variable rồi log toàn bộ env lúc debug hoặc crash dump sẽ làm rò rỉ credentials.',
    },
  ],

  'backend:observability': [
    {
      name: 'OpenTelemetry (OTel Java Agent / Micrometer Tracing)',
      category: 'Distributed Tracing',
      whenToUse:
        'Dùng để tự động propagate traceparent qua HTTP/Kafka/gRPC và đo thời gian xử lý từng hop giữa các microservices.',
      usage: `java -javaagent:/opt/opentelemetry-javaagent.jar \\
  -Dotel.service.name=order-service \\
  -Dotel.exporter.otlp.endpoint=http://otel-collector:4317 \\
  -Dotel.traces.sampler=parentbased_traceidratio \\
  -Dotel.traces.sampler.arg=0.1 -jar app.jar`,
      pitfall:
        'Bật sampling 100% ở traffic cao gây ngập collector và tốn chi phí lưu trữ khổng lồ; hãy dùng head-based sampling thấp hoặc tail-based sampling cho lỗi/slow trace.',
    },
    {
      name: 'Prometheus + Grafana + Micrometer',
      category: 'Metrics & Alerting',
      whenToUse:
        'Dùng để thu thập RED/USE metrics (Request rate, Error rate, Duration histogram p95/p99) và cảnh báo theo SLO.',
      usage: `management.endpoints.web.exposure.include=health,prometheus
management.metrics.distribution.percentiles-histogram.http.server.requests=true
# PromQL p99 latency trong 5m:
# histogram_quantile(0.99, sum(rate(http_server_requests_seconds_bucket[5m])) by (le, uri))`,
      pitfall:
        'Đưa giá trị high-cardinality (như userId, orderId, raw URL chưa template) vào metric label/tag sẽ làm bùng nổ time-series và crash Prometheus.',
    },
    {
      name: 'Structured JSON Logging (Logback + MDC + Loki)',
      category: 'Centralized Logging',
      whenToUse:
        'Dùng để ghi log chuẩn JSON kèm traceId, spanId, userId nhằm lọc và tương quan sự cố nhanh trên Loki/ELK.',
      usage: `<appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
  <encoder class="net.logstash.logback.encoder.LogstashEncoder">
    <includeMdcKeyName>traceId</includeMdcKeyName>
    <includeMdcKeyName>orderId</includeMdcKeyName>
  </encoder>
</appender>`,
      pitfall:
        'Dùng @Async hoặc thread pool mới mà không copy MDC context khiến log mất traceId; cần TaskDecorator hoặc ContextSnapshot của Micrometer.',
    },
  ],

  'backend:testing': [
    {
      name: 'Testcontainers (PostgreSQL / Kafka / Redis)',
      category: 'Integration Testing',
      whenToUse:
        'Dùng để chạy integration test với DB/broker thật trong Docker thay vì H2 in-memory vốn khác biệt cú pháp SQL và locking behavior.',
      usage: `@Testcontainers @SpringBootTest
class OrderRepoIT {
  @Container @ServiceConnection
  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");
  @Test void shouldPersistOrder() { /* test với Postgres thật */ }
}`,
      pitfall:
        'Tạo container mới cho mỗi test class làm CI chạy rất chậm; hãy dùng static singleton container hoặc Testcontainers reuse trong local.',
    },
    {
      name: 'WireMock',
      category: 'HTTP Stubbing & Contract',
      whenToUse:
        'Dùng để giả lập third-party HTTP API (payment gateway, OAuth provider) kèm delay, timeout, HTTP 500 để test resilience.',
      usage: `stubFor(post(urlEqualTo("/v1/charges"))
  .willReturn(aResponse()
    .withStatus(503)
    .withFixedDelay(2500)
    .withHeader("Content-Type", "application/json")
    .withBody('{"error":"upstream_busy"}')));`,
      pitfall:
        'Mock response bị lạc hậu so với API thật của đối tác; cần verify lại bằng schema/contract test định kỳ.',
    },
    {
      name: 'k6 (Load & Stress Testing)',
      category: 'Performance Testing',
      whenToUse:
        'Dùng để kiểm tra throughput, p95/p99 latency, connection pool exhaustion và memory leak trước khi release hoặc chạy campaign lớn.',
      usage: `import http from 'k6/http'; import { check } from 'k6';
export const options = { stages: [{ duration: '1m', target: 200 }, { duration: '2m', target: 200 }] };
export default function () {
  const res = http.get('https://staging.api.local/v1/products');
  check(res, { 'status 200': (r) => r.status === 200 });
}`,
      pitfall:
        'Chạy load test với cùng 1 payload/ID lặp lại làm kết quả ảo vì cache hit 100% và gây contention giả; luôn randomize test data giống phân phối production.',
    },
  ],

  'backend:cicd-deploy': [
    {
      name: 'Docker Multi-Stage Build (Distroless / JRE Alpine)',
      category: 'Containerization',
      whenToUse:
        'Dùng để đóng gói ứng dụng Java/Go/Node với image nhỏ gọn, ít CVE và không chứa compiler/shell thừa trên production.',
      usage: `FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY . . && RUN ./gradlew bootJar --no-daemon
FROM gcr.io/distroless/java21-debian12
COPY --from=build /app/build/libs/*.jar /app/app.jar
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]`,
      pitfall:
        'Không set -XX:MaxRAMPercentage hoặc chạy JVM không nhận cgroup limit khiến container bị Linux OOMKiller giết bất ngờ.',
    },
    {
      name: 'Kubernetes Rolling Update + Readiness/Liveness Probes',
      category: 'Zero-Downtime Deployment',
      whenToUse:
        'Dùng để deploy phiên bản mới mà không rớt request đang phục vụ và chỉ nhận traffic khi app/DB connection đã sẵn sàng.',
      usage: `readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  initialDelaySeconds: 15
lifecycle:
  preStop: { exec: { command: ["sh", "-c", "sleep 10"] } }`,
      pitfall:
        'Đặt livenessProbe trỏ vào /health có check cả DB/Redis; khi DB chập chờn 5 giây, Kubernetes restart hàng loạt pod làm hệ thống sập dây chuyền.',
    },
    {
      name: 'Argo Rollouts (Canary Deployment)',
      category: 'Progressive Delivery',
      whenToUse:
        'Dùng khi cần đẩy traffic dần dần (5% -> 25% -> 100%) vào phiên bản mới và tự động rollback nếu error rate vượt ngưỡng.',
      usage: `strategy:
  canary:
    steps:
      - setWeight: 10
      - pause: { duration: 5m }
      - setWeight: 50`,
      pitfall:
        'Schema DB breaking change (như đổi tên/xóa cột) trong lúc canary chạy song song v1 và v2 sẽ làm một trong hai version lỗi; bắt buộc dùng pattern Expand-and-Contract.',
    },
  ],

  'backend:caching': [
    {
      name: 'Redis (Cache-Aside + TTL Jitter)',
      category: 'In-Memory Cache',
      whenToUse:
        'Dùng cho dữ liệu đọc nhiều ít đổi (profile, catalog, config) để giảm tải DB và hạ latency xuống mức vài mili-giây.',
      usage: `String key = "product:" + id;
String cached = redis.opsForValue().get(key);
if (cached != null) return mapper.readValue(cached, Product.class);
Product p = repo.findById(id).orElseThrow();
long ttlSec = 300 + ThreadLocalRandom.current().nextInt(60); // Jitter chống avalanche
redis.opsForValue().set(key, mapper.writeValueAsString(p), Duration.ofSeconds(ttlSec));`,
      pitfall:
        'Không cache null/empty sentinel cho ID không tồn tại khiến kẻ tấn công gửi hàng loạt request ID giả gây Cache Penetration đánh thẳng vào DB.',
    },
    {
      name: 'Caffeine (Local L1 Cache)',
      category: 'In-Process Cache',
      whenToUse:
        'Dùng làm L1 cache trong RAM ứng dụng cho hot keys cực nóng (VD tỷ giá, feature flags) để tránh cả network round-trip tới Redis.',
      usage: `Cache<String, Config> localCache = Caffeine.newBuilder()
  .maximumSize(10_000)
  .expireAfterWrite(Duration.ofSeconds(30))
  .recordStats()
  .build();
Config cfg = localCache.get(key, k -> loadFromRedisOrDb(k));`,
      pitfall:
        'Không giới hạn maximumSize hoặc dùng unbounded ConcurrentHashMap gây OutOfMemoryError; lưu ý staleness giữa các pod nếu không có Redis Pub/Sub invalidate.',
    },
    {
      name: 'HTTP Cache-Control + ETag',
      category: 'CDN / Edge Caching',
      whenToUse:
        'Dùng để cache response public/semi-static ở CDN (Cloudflare, CloudFront) và trình duyệt, giảm băng thông và tải origin server.',
      usage: `@GetMapping("/v1/catalog/{id}")
public ResponseEntity<CatalogDto> getCatalog(@PathVariable String id) {
  CatalogDto dto = service.find(id);
  return ResponseEntity.ok().eTag(dto.versionHash())
    .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic()).body(dto);
}`,
      pitfall:
        'Trả Cache-Control: public cho endpoint chứa dữ liệu cá nhân (Authorization/Cookie) khiến CDN lưu và phục vụ nhầm dữ liệu người này cho người khác.',
    },
  ],

  'backend:rate-limiting': [
    {
      name: 'Redis + Lua Script (Sliding Window / Token Bucket)',
      category: 'Distributed Rate Limiter',
      whenToUse:
        'Dùng khi cần đếm và giới hạn request chính xác trên nhiều pod backend thông qua thao tác atomic trong Redis.',
      usage: `-- token_bucket.lua (EVALSHA trên Redis)
local tokens = tonumber(redis.call("GET", KEYS[1]) or ARGV[1])
if tokens < 1 then return 0 end
redis.call("DECR", KEYS[1])
redis.call("EXPIRE", KEYS[1], tonumber(ARGV[2]))
return 1`,
      pitfall:
        'Tách GET và INCR/DECR thành 2 lệnh rời ngoài Lua script tạo race condition cho phép request vượt ngưỡng rate limit khi bắn đồng thời.',
    },
    {
      name: 'Bucket4j (Java + Redis ProxyManager)',
      category: 'Library / Middleware',
      whenToUse:
        'Dùng trong hệ sinh thái Java/Spring khi cần thuật toán Token Bucket chuẩn xác, hỗ trợ nhiều tier plan (Free/Pro) và header X-RateLimit-Remaining.',
      usage: `Bandwidth limit = Bandwidth.builder()
  .capacity(100).refillGreedy(100, Duration.ofMinutes(1)).build();
Bucket bucket = proxyManager.builder().build(userKey, () -> BucketConfiguration.builder().addLimit(limit).build());
ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
if (!probe.isConsumed()) return ResponseEntity.status(429).build();`,
      pitfall:
        'Nếu Redis bị lỗi kết nối mà không cấu hình fail-open fallback, toàn bộ API của hệ thống sẽ bị chặn theo lỗi Redis.',
    },
    {
      name: 'Nginx / Kong / Envoy Rate Limiting',
      category: 'API Gateway Layer',
      whenToUse:
        'Dùng để chặn flood/bot ở rìa hạ tầng (edge) trước khi request kịp chạm tới application container và tiêu tốn JVM/DB resources.',
      usage: `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;
server {
  location /api/ {
    limit_req zone=api_limit burst=40 nodelay;
    limit_req_status 429;
  } }`,
      pitfall:
        'Dùng $binary_remote_addr sau CDN/Load Balancer mà không cấu hình set_real_ip_from sẽ lấy nhầm IP của LB làm key, khiến cả hệ thống bị rate limit chung một bucket!',
    },
  ],

  'backend:idempotency': [
    {
      name: 'Idempotency-Key Table + Unique Constraint',
      category: 'Database Pattern',
      whenToUse:
        'Dùng cho API tạo giao dịch/thanh toán (POST /payments) để client retry an toàn khi mất mạng hoặc timeout mà không bị trừ tiền 2 lần.',
      usage: `CREATE TABLE idempotency_keys (
  key_id VARCHAR(64) PRIMARY KEY,
  request_hash CHAR(64) NOT NULL,
  status VARCHAR(16) NOT NULL, -- IN_PROGRESS | COMPLETED
  response_body JSONB, created_at TIMESTAMPTZ DEFAULT now()
);`,
      pitfall:
        'Không lưu request_hash để đối chiếu khiến client tái sử dụng cùng Idempotency-Key cho payload khác nhau vẫn nhận response cũ; không xử lý trạng thái IN_PROGRESS gây chạy song song 2 lần.',
    },
    {
      name: 'Redis SET NX EX + Response Cache',
      category: 'Fast Idempotency Guard',
      whenToUse:
        'Dùng cho API throughput cao cần khóa nhanh request trùng lặp trong cửa sổ thời gian ngắn trước khi đi sâu vào business logic.',
      usage: `Boolean acquired = redis.opsForValue()
  .setIfAbsent("idem:" + key, "PROCESSING", Duration.ofSeconds(30));
if (Boolean.FALSE.equals(acquired)) {
  return fetchSavedResponseOrReturn409(key);
}`,
      pitfall:
        'TTL của lock trên Redis ngắn hơn thời gian xử lý thực tế của request (VD payment gateway chậm 45s) sẽ làm request retry thứ 2 lọt qua khi request 1 chưa xong.',
    },
    {
      name: 'Kafka Consumer Deduplication (Inbox Pattern)',
      category: 'Event Consumer Idempotency',
      whenToUse:
        'Dùng khi consume message ở chế độ at-least-once để đảm bảo mỗi event_id chỉ tạo hiệu ứng nghiệp vụ đúng một lần.',
      usage: `INSERT INTO processed_events (event_id, consumer_group, processed_at)
VALUES (:eventId, 'billing-svc', now())
ON CONFLICT (event_id, consumer_group) DO NOTHING;
-- Nếu rowsAffected == 0 -> ACK và bỏ qua event trùng`,
      pitfall:
        'Lưu event_id trong Redis tách rời transaction DB: nếu Redis ghi thành công nhưng DB commit fail (hoặc ngược lại) thì hệ thống mất tính exactly-once effect.',
    },
  ],

  'backend:distributed-lock': [
    {
      name: 'Redisson (RLock + Watchdog)',
      category: 'Redis Distributed Lock',
      whenToUse:
        'Dùng khi cần mutual exclusion giữa nhiều instance Java (VD chạy cron job phân tán, xử lý thanh toán theo account) với cơ chế tự gia hạn TTL.',
      usage: `RLock lock = redissonClient.getLock("lock:settlement:" + merchantId);
if (lock.tryLock(2, TimeUnit.SECONDS)) { // leaseTime mặc định -> bật Watchdog 30s
  try { processSettlement(merchantId); }
  finally { if (lock.isHeldByCurrentThread()) lock.unlock(); }
}`,
      pitfall:
        'Truyền leaseTime tường minh sẽ tắt Watchdog; nếu tác vụ chạy lâu hơn leaseTime, lock tự hết hạn và thread khác nhảy vào chạy đè. Ngoài ra Redis async replication vẫn có rủi ro mất lock khi failover.',
    },
    {
      name: 'PostgreSQL Advisory Locks',
      category: 'Database Lock',
      whenToUse:
        'Dùng khi đã có sẵn PostgreSQL và muốn lock nhẹ không tạo row, không cần dựng thêm Redis/ZooKeeper chỉ để khóa tác vụ định kỳ.',
      usage: `-- Session-level non-blocking lock
SELECT pg_try_advisory_lock(hashtext('daily-invoice-job'));
-- Sau khi hoàn tất:
SELECT pg_advisory_unlock(hashtext('daily-invoice-job'));
-- Hoặc pg_advisory_xact_lock(id) tự nhả khi COMMIT/ROLLBACK`,
      pitfall:
        'Dùng session-level advisory lock chung với connection pooler ở chế độ transaction pooling (PgBouncer) sẽ bị lỗi hoặc giữ lock kẹt vĩnh viễn trên connection khác.',
    },
    {
      name: 'etcd Lease + Compare-And-Swap (Fencing Token)',
      category: 'Strongly Consistent Lock',
      whenToUse:
        'Dùng cho các bài toán yêu cầu correctness tuyệt đối (không chấp nhận split-brain như Redis async) nhờ Raft consensus và revision fencing token.',
      usage: `etcdctl lease grant 15
# Lease ID: 694d8c528e6b4301
etcdctl put /locks/leader-job "node-2" --lease=694d8c528e6b4301
# Worker gửi kèm mod_revision làm fencing token xuống storage để chặn stale holder`,
      pitfall:
        'Dù có lock từ etcd, nếu storage đích (DB/S3) không kiểm tra fencing token tăng dần thì một worker bị GC pause lâu vẫn có thể ghi đè dữ liệu sau khi mất lock.',
    },
  ],

  'backend:message-queue': [
    {
      name: 'Apache Kafka (Spring Kafka + Manual Ack)',
      category: 'Distributed Event Log',
      whenToUse:
        'Dùng khi cần throughput cực lớn, lưu giữ message theo retention, nhiều consumer group đọc độc lập và có khả năng replay event.',
      usage: `spring.kafka.producer.acks=all
spring.kafka.producer.enable-idempotence=true
spring.kafka.consumer.enable-auto-commit=false
spring.kafka.listener.ack-mode=manual_immediate`,
      pitfall:
        'Bật enable-auto-commit=true khiến offset được commit trước khi xử lý xong -> crash là mất dữ liệu; xử lý quá lâu vượt max.poll.interval.ms gây rebalance storm liên tục.',
    },
    {
      name: 'RabbitMQ (Quorum Queue + DLX)',
      category: 'Smart Broker / Task Queue',
      whenToUse:
        'Dùng cho job queue truyền thống, routing phức tạp theo topic/header, priority queue hoặc delayed retry qua Dead Letter Exchange.',
      usage: `rabbitmqadmin declare queue name=email.send durable=true \\
  arguments='{"x-queue-type":"quorum","x-dead-letter-exchange":"dlx.email"}'
# Consumer prefetch để tránh 1 worker ôm hết message:
spring.rabbitmq.listener.simple.prefetch=10`,
      pitfall:
        'Để prefetch mặc định không giới hạn (hoặc quá cao) khiến worker đầu tiên ôm hàng nghìn message vào RAM rồi OOM; không cấu hình DLQ sẽ làm poison pill message lặp vô tận.',
    },
    {
      name: 'AWS SQS + SNS (Fan-out & Visibility Timeout)',
      category: 'Managed Cloud Queue',
      whenToUse:
        'Dùng trên AWS khi muốn serverless/managed queue không phải vận hành cluster broker, hỗ trợ FIFO ordering group và DLQ có sẵn.',
      usage: `aws sqs create-queue --queue-name order-events.fifo --attributes '{
  "FifoQueue": "true",
  "ContentBasedDeduplication": "true",
  "VisibilityTimeout": "60",
  "RedrivePolicy": "{\\"deadLetterTargetArn\\":\\"arn:aws:sqs:ap-southeast-1:123:dlq.fifo\\",\\"maxReceiveCount\\":\\"3\\"}"
}'`,
      pitfall:
        'Đặt VisibilityTimeout ngắn hơn thời gian xử lý job khiến SQS giao lại message cho worker khác trong lúc worker đầu chưa xong.',
    },
  ],

  'backend:distributed-transaction': [
    {
      name: 'Transactional Outbox + Debezium CDC',
      category: 'Reliable Event Publishing',
      whenToUse:
        'Dùng để giải quyết bài toán dual-write (ghi DB và publish Kafka phải cùng thành công hoặc cùng hủy) mà không cần 2PC.',
      usage: `-- Trong cùng local DB transaction với bảng orders:
INSERT INTO outbox_events (id, aggregate_type, aggregate_id, payload)
VALUES (:id, 'Order', :orderId, :jsonPayload);
-- Debezium PostgresConnector đọc WAL của outbox_events và đẩy lên Kafka`,
      pitfall:
        'Quên dọn hoặc partition bảng outbox_events sẽ khiến bảng phình to hàng trăm GB; nếu dùng polling thay CDC mà thiếu FOR UPDATE SKIP LOCKED sẽ bắn trùng event.',
    },
    {
      name: 'Orchestration Saga (Temporal / Camunda)',
      category: 'Long-Running Workflow',
      whenToUse:
        'Dùng cho quy trình nghiệp vụ nhiều bước qua nhiều service (Đặt vé -> Giữ ghế -> Trừ tiền -> Xuất vé) cần compensating transaction rõ ràng.',
      usage: `Saga saga = new Saga(new Saga.Options.Builder().setParallelCompensation(false).build());
try {
  inventoryClient.reserve(orderId);
  saga.addCompensation(inventoryClient::release, orderId);
  paymentClient.charge(orderId);
} catch (Exception e) { saga.compensate(); throw e; }`,
      pitfall:
        'Viết compensating action không idempotent hoặc có thể fail mà không retry vô hạn (hoặc đẩy sang manual intervention) sẽ để lại trạng thái nửa vời.',
    },
    {
      name: 'TCC (Try - Confirm - Cancel)',
      category: 'Business-Level 2PC',
      whenToUse:
        'Dùng trong hệ thống tài chính/ví cần giữ tài nguyên (freeze balance) ở bước Try rồi chốt ở Confirm thay vì hoàn tác muộn như Saga.',
      usage: `// Phase 1: Try (đóng băng tiền)
UPDATE accounts SET available = available - 100, frozen = frozen + 100 WHERE id = 1 AND available >= 100;
// Phase 2a: Confirm -> UPDATE accounts SET frozen = frozen - 100 WHERE id = 1;
// Phase 2b: Cancel  -> UPDATE accounts SET available = available + 100, frozen = frozen - 100 WHERE id = 1;`,
      pitfall:
        'Phải xử lý được 3 anomaly kinh điển của TCC: Empty Cancel (Cancel đến trước Try), Hang (Try chạy sau khi đã Cancel) và Duplicate Confirm/Cancel.',
    },
  ],

  'backend:event-driven': [
    {
      name: 'CloudEvents Specification',
      category: 'Event Envelope Standard',
      whenToUse:
        'Dùng để chuẩn hóa metadata (id, source, type, time, specversion) cho mọi domain event đi qua Kafka, HTTP webhook hoặc SQS.',
      usage: `{ "specversion": "1.0",
  "id": "b2f8d4a1-9c21-4f88-a111-889900112233",
  "source": "/services/order-service",
  "type": "com.shop.order.paid.v1",
  "data": { "orderId": "ORD-901", "amount": 250000 } }`,
      pitfall:
        'Nhét quá nhiều dữ liệu thay đổi liên tục vào event (fat event) hoặc không đánh version type (v1/v2) khiến consumer cũ bị vỡ khi producer thêm/sửa field.',
    },
    {
      name: 'Schema Registry (Avro / Protobuf)',
      category: 'Schema Governance',
      whenToUse:
        'Dùng cùng Kafka để ép producer/consumer tuân thủ backward/forward compatibility trước khi dữ liệu xấu lọt lên topic.',
      usage: `spring.kafka.properties.schema.registry.url=http://schema-registry:8081
spring.kafka.producer.value-serializer=io.confluent.kafka.serializers.KafkaAvroSerializer
spring.kafka.properties.auto.register.schemas=false
# Kiểm tra compatibility trên CI: BACKWARD_TRANSITIVE`,
      pitfall:
        'Để auto.register.schemas=true trên production khiến producer vô tình đăng ký schema breaking change mà không qua review.',
    },
    {
      name: 'Spring Kafka Non-Blocking Retry & DLT',
      category: 'Error Handling Pattern',
      whenToUse:
        'Dùng khi consumer gặp lỗi tạm thời (upstream 503) nhưng không muốn block cả partition bằng retry tại chỗ.',
      usage: `@RetryableTopic(attempts = "4",
  backoff = @Backoff(delay = 2000, multiplier = 3.0),
  dltStrategy = DltStrategy.FAIL_ON_ERROR)
@KafkaListener(topics = "order-paid")
public void onOrderPaid(OrderPaidEvent event) { /* ... */ }`,
      pitfall:
        'Dùng non-blocking retry topic làm mất thứ tự xử lý (ordering) cho cùng một partition key; nếu thứ tự bắt buộc phải giữ thì không được đẩy sang retry topic riêng.',
    },
  ],

  'backend:event-sourcing': [
    {
      name: 'EventStoreDB (KurrentDB)',
      category: 'Purpose-Built Event Store',
      whenToUse:
        'Dùng khi xây dựng hệ thống Event Sourcing thuần (banking ledger, audit-critical domain) cần append-only stream, optimistic concurrency và projection.',
      usage: `AppendToStreamOptions opts = AppendToStreamOptions.get()
  .expectedRevision(ExpectedRevision.streamRevision(4));
EventData evt = EventData.builderAsJson("FundsDeposited", payload).build();
client.appendToStream("account-1001", opts, evt).get();`,
      pitfall:
        'Lưu snapshot quá thưa cho aggregate có hàng trăm nghìn event làm thời gian rehydrate chậm dần; đổi cấu trúc event cũ mà thiếu upcaster sẽ làm gãy toàn bộ history.',
    },
    {
      name: 'PostgreSQL Append-Only Event Store Table',
      category: 'Relational Event Store',
      whenToUse:
        'Dùng khi muốn áp dụng Event Sourcing cho một vài bounded context quan trọng mà vẫn tận dụng hạ tầng PostgreSQL quen thuộc.',
      usage: `CREATE TABLE domain_events (
  global_seq BIGSERIAL PRIMARY KEY,
  stream_id UUID NOT NULL, version INT NOT NULL,
  event_type VARCHAR(100) NOT NULL, payload JSONB NOT NULL,
  UNIQUE (stream_id, version) -- Optimistic concurrency theo stream
);`,
      pitfall:
        'Không có chiến lược GDPR crypto-shredding (mã hóa PII bằng key riêng của user rồi xóa key khi cần quên dữ liệu) sẽ vi phạm quy định xóa dữ liệu trên bảng append-only.',
    },
    {
      name: 'Axon Framework',
      category: 'Java DDD/ES/CQRS Framework',
      whenToUse:
        'Dùng trong hệ thống Java/Spring phức tạp muốn có sẵn Aggregate lifecycle, @EventSourcingHandler, SnapshotTrigger và Saga orchestration.',
      usage: `@Aggregate
public class AccountAggregate {
  @AggregateIdentifier private String id;
  @CommandHandler public void handle(DepositCmd cmd) { AggregateLifecycle.apply(new DepositedEvt(cmd.id(), cmd.amount())); }
  @EventSourcingHandler public void on(DepositedEvt evt) { this.balance = this.balance.add(evt.amount()); }
}`,
      pitfall:
        'Áp dụng Event Sourcing cho toàn bộ ứng dụng CRUD đơn giản làm tăng độ phức tạp gấp nhiều lần mà không mang lại giá trị nghiệp vụ tương xứng.',
    },
  ],

  'backend:cqrs': [
    {
      name: 'Write PostgreSQL + Read Elasticsearch Projection',
      category: 'Polyglot CQRS',
      whenToUse:
        'Dùng khi write model cần tính toàn vẹn chuẩn hóa (ACID) còn read model đòi hỏi tìm kiếm đa điều kiện, aggregation phức tạp.',
      usage: `// Write side (PostgreSQL): lưu Order & Outbox event
// CDC -> Kafka -> Read Projection Consumer -> Elasticsearch:
esClient.index(i -> i.index("orders_read_v1").id(evt.orderId()).document(viewModel));
// Query side đọc trực tiếp từ Elasticsearch index orders_read_v1`,
      pitfall:
        'Read model bị eventual consistency (trễ vài trăm ms tới vài giây): người dùng vừa bấm "Tạo đơn" xong redirect sang trang danh sách nhưng chưa thấy đơn mới nếu UI không xử lý lạc quan hoặc chờ version.',
    },
    {
      name: 'PostgreSQL Materialized View + Read Replica',
      category: 'Lightweight CQRS',
      whenToUse:
        'Dùng khi muốn tách báo cáo/dashboard nặng khỏi bảng OLTP chính nhưng chưa cần thêm message broker hay search engine.',
      usage: `CREATE MATERIALIZED VIEW mv_daily_revenue AS
SELECT date_trunc('day', created_at) AS day, SUM(total_amount) AS revenue
FROM orders WHERE status = 'PAID' GROUP BY 1;
CREATE UNIQUE INDEX idx_mv_daily_rev_day ON mv_daily_revenue(day);
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_revenue;`,
      pitfall:
        'Chạy REFRESH MATERIALIZED VIEW mà thiếu CONCURRENTLY (và thiếu UNIQUE index) sẽ khóa toàn bộ lượt đọc của view trong suốt thời gian tính toán.',
    },
    {
      name: 'Spring DataSource Routing (Read/Write Split)',
      category: 'Application-Level CQRS',
      whenToUse:
        'Dùng để tự động định tuyến @Transactional(readOnly = true) sang Read Replica và các transaction ghi về Primary DB.',
      usage: `public class ReplicationRoutingDataSource extends AbstractRoutingDataSource {
  @Override
  protected Object determineCurrentLookupKey() {
    return TransactionSynchronizationManager.isCurrentTransactionReadOnly() ? "READ" : "WRITE";
  }
}`,
      pitfall:
        'TransactionSynchronizationManager chỉ xác định readOnly SAU khi LazyConnectionDataSourceProxy lấy connection; nếu không bọc qua LazyConnectionDataSourceProxy, mọi query đều đi về node mặc định.',
    },
  ],

  'backend:service-discovery': [
    {
      name: 'Kubernetes CoreDNS + Service (ClusterIP)',
      category: 'Platform Discovery',
      whenToUse:
        'Dùng mặc định khi hệ thống chạy trên Kubernetes để resolve tên service nội bộ mà không cần code client phải nhúng Eureka client.',
      usage: `apiVersion: v1
kind: Service
metadata: { name: payment-service, namespace: prod }
spec:
  selector: { app: payment-service }
  ports: [{ port: 80, targetPort: 8080 }]`,
      pitfall:
        'JVM mặc định cache DNS kết quả phân giải hoặc dùng HTTP keep-alive vĩnh viễn tới 1 pod qua ClusterIP với gRPC; với gRPC cần headless service (clusterIP: None) hoặc Envoy proxy.',
    },
    {
      name: 'HashiCorp Consul',
      category: 'Service Registry & Health Check',
      whenToUse:
        'Dùng cho hạ tầng hybrid (VM + container + bare-metal) cần service discovery kèm active health check và key-value config.',
      usage: `consul services register -name=inventory-service -port=8080 \\
  -address=10.0.1.15
# Query các instance healthy qua DNS hoặc HTTP API:
curl "http://127.0.0.1:8500/v1/health/service/inventory-service?passing=true"`,
      pitfall:
        'Quên cấu hình deregister_critical_service_after khiến các instance đã chết vẫn nằm lại trong registry làm phình bộ nhớ Consul.',
    },
    {
      name: 'Spring Cloud Netflix Eureka',
      category: 'Client-Side Discovery',
      whenToUse:
        'Dùng trong hệ sinh thái Spring Boot chạy trên VM/ECS cần client-side load balancing (AP model theo định lý CAP).',
      usage: `eureka.client.service-url.defaultZone=http://eureka-1:8761/eureka/,http://eureka-2:8761/eureka/
eureka.instance.lease-renewal-interval-in-seconds=10
eureka.server.enable-self-preservation=true`,
      pitfall:
        'Do cơ chế cache 3 tầng và self-preservation của Eureka, thời gian phát hiện một instance chết có thể kéo dài 60-90 giây nếu không kết hợp retry/circuit breaker ở client.',
    },
  ],

  'backend:db-replication': [
    {
      name: 'PostgreSQL Streaming Replication (Primary-Replica)',
      category: 'Relational Replication',
      whenToUse:
        'Dùng để tăng khả năng chịu lỗi (HA failover) và scale lưu lượng đọc bằng cách đẩy các query báo cáo/read-heavy sang Replica.',
      usage: `# postgresql.conf trên Primary:
wal_level = replica
max_wal_senders = 10
synchronous_commit = on
synchronous_standby_names = 'FIRST 1 (pg_replica_1, pg_replica_2)'`,
      pitfall:
        'Replication lag trên async replica khiến "read-your-own-writes" thất bại; nếu chạy query nặng quá lâu trên replica sẽ xung đột với WAL replay (hot_standby_feedback / max_standby_streaming_delay).',
    },
    {
      name: 'Patroni + etcd (Automated HA Failover)',
      category: 'HA Orchestrator',
      whenToUse:
        'Dùng cho PostgreSQL production tự host trên VM/K8s để tự động bầu Primary mới khi Primary cũ chết mà không gây split-brain.',
      usage: `patronictl -c /etc/patroni.yml list
patronictl -c /etc/patroni.yml switchover --master pg-node-1 --candidate pg-node-2
# Cấu hình bootstrap trong patroni.yml:
# dcs: etcd3, ttl: 30, loop_wait: 10, maximum_lag_on_failover: 1048576`,
      pitfall:
        'Không cấu hình fencing hoặc đặt maximum_lag_on_failover quá lỏng dẫn tới mất dữ liệu giao dịch đã commit khi promote replica bị trễ quá xa.',
    },
    {
      name: 'PgBouncer (Transaction Pooling)',
      category: 'Connection Multiplexer',
      whenToUse:
        'Dùng phía trước cụm Primary/Replica khi hàng trăm pod microservice mở kết nối tới DB nhằm tránh cạn max_connections.',
      usage: `[databases]
orders_primary = host=pg-primary.internal port=5432 dbname=orders
[pgbouncer]
pool_mode = transaction
max_client_conn = 2000
default_pool_size = 40`,
      pitfall:
        'Ở chế độ pool_mode = transaction, các tính năng gắn với session như SET LOCAL thiếu BEGIN, prepared statements cũ (cần PgBouncer >=1.21 hoặc prepareThreshold=0) và LISTEN/NOTIFY sẽ không hoạt động.',
    },
  ],

  'backend:sharding': [
    {
      name: 'Citus (PostgreSQL Distributed Sharding)',
      category: 'Relational Sharding',
      whenToUse:
        'Dùng khi một bảng PostgreSQL vượt mức hàng TB hoặc write throughput vượt ngưỡng 1 máy chủ, nhưng vẫn cần SQL/JOIN theo shard key (tenant_id).',
      usage: `SELECT create_distributed_table('events', 'tenant_id');
SELECT create_reference_table('plans');
-- Query có tenant_id đi thẳng vào 1 shard duy nhất:
SELECT count(*) FROM events WHERE tenant_id = 42 AND created_at > now() - interval '1 day';`,
      pitfall:
        'Chọn shard key sai (VD created_at thay vì tenant_id/user_id) tạo hot shard nơi 100% lượt ghi mới dồn vào đúng một node; query không chứa shard key sẽ phải scatter-gather toàn cụm.',
    },
    {
      name: 'Vitess (Horizontal Sharding for MySQL)',
      category: 'Distributed MySQL',
      whenToUse:
        'Dùng để shard MySQL ở quy mô cực lớn (như YouTube/Slack), hỗ trợ resharding online gần như không downtime và connection pooling.',
      usage: `{
  "sharded": true,
  "vindexes": { "hash": { "type": "xxhash" } },
  "tables": { "orders": { "column_vindexes": [{ "column": "user_id", "name": "hash" }] } }
}`,
      pitfall:
        'Cross-shard JOIN và cross-shard distributed transaction cực kỳ chậm; thiết kế schema cần đặt các bảng liên quan chung vindex/shard key để co-locate.',
    },
    {
      name: 'PostgreSQL Declarative Partitioning (Pre-Sharding)',
      category: 'Vertical / Local Partitioning',
      whenToUse:
        'Dùng trước khi nghĩ tới sharding đa máy chủ: chia bảng trăm triệu dòng thành các partition theo tháng/ngày trên cùng 1 DB để dễ DROP dữ liệu cũ và index gọn nhẹ.',
      usage: `CREATE TABLE audit_logs (
  id BIGINT, created_at TIMESTAMPTZ NOT NULL, payload JSONB
) PARTITION BY RANGE (created_at);
CREATE TABLE audit_logs_2026_12 PARTITION OF audit_logs
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');`,
      pitfall:
        'Quên tạo partition cho tháng tiếp theo (hoặc thiếu DEFAULT partition) khiến toàn bộ lệnh INSERT sang đầu tháng mới bị lỗi ngay lập tức; nên dùng pg_partman tự động tạo trước.',
    },
  ],

  'backend:consistent-hashing': [
    {
      name: 'Consistent Hashing Ring với Virtual Nodes (Java)',
      category: 'Partitioning Algorithm',
      whenToUse:
        'Dùng trong custom distributed cache, sticky router hoặc shard locator để khi thêm/bớt node chỉ phải di chuyển ~1/N lượng key.',
      usage: `private final TreeMap<Long, String> ring = new TreeMap<>();
public void addNode(String node, int vnodes) {
  for (int i = 0; i < vnodes; i++) ring.put(murmurHash(node + "#" + i), node);
}
public String route(String key) {
  var e = ring.ceilingEntry(murmurHash(key)); return (e != null ? e : ring.firstEntry()).getValue(); }`,
      pitfall:
        'Số lượng virtual nodes quá ít (VD < 50 vnodes/node) gây phân bố dữ liệu lệch (skew) nặng giữa các server; không dùng hash function phân bố đều (như Murmur3/xxHash) cũng gây hot spot.',
    },
    {
      name: 'Envoy Ring Hash / Maglev Load Balancer',
      category: 'Consistent Proxy Routing',
      whenToUse:
        'Dùng ở tầng L7 proxy (Envoy/Istio) khi cần sticky routing theo header (x-user-id, x-session-id) vào đúng pod giữ in-memory state/cache.',
      usage: `lb_policy: RING_HASH
ring_hash_lb_config:
  minimum_ring_size: 1024
  hash_function: XX_HASH
# Route dựa trên header: hash_policy: [{ header: { header_name: "x-tenant-id" } }]`,
      pitfall:
        'Nếu một tenant/key chiếm lưu lượng áp đảo (hot key), consistent hashing vẫn dồn toàn bộ traffic của key đó vào 1 pod gây quá tải cục bộ (cần bounded-load hoặc salting).',
    },
    {
      name: 'Redis Cluster Hash Slots (16384 Slots)',
      category: 'Slot-Based Sharding',
      whenToUse:
        'Dùng khi mở rộng Redis theo chiều ngang, cần kiểm soát các key liên quan nằm cùng 1 shard để chạy multi-key command hoặc Lua script.',
      usage: `# Dùng hash tag {...} để ép 2 key rơi vào cùng 1 hash slot (CRC16(tag) % 16384):
SET user:{42}:profile '{"name":"An"}'
SET user:{42}:balance '500000'
CLUSTER KEYSLOT "{42}"`,
      pitfall:
        'Chạy MGET hoặc Lua script trên các key không có cùng hash tag trên Redis Cluster sẽ ném lỗi CROSSSLOT Keys in request dont hash to the same slot.',
    },
  ],

  'backend:leader-election': [
    {
      name: 'Kubernetes Lease API (client-go / Fabric8)',
      category: 'Cloud-Native Leader Election',
      whenToUse:
        'Dùng cho các controller, scheduler hoặc worker chạy trên Kubernetes chỉ muốn 1 pod active làm leader và tự failover khi pod đó chết.',
      usage: `apiVersion: coordination.k8s.io/v1
kind: Lease
metadata: { name: billing-scheduler-leader, namespace: prod }
spec:
  holderIdentity: billing-pod-7f9b
  leaseDurationSeconds: 15`,
      pitfall:
        'Pod mất kết nối API server tạm thời do CPU throttling có thể làm mất lease trong khi tiến trình cũ vẫn đang chạy (split-brain nhẹ); cần kiểm tra lease trước khi commit tác vụ quan trọng.',
    },
    {
      name: 'Apache Curator LeaderLatch (ZooKeeper)',
      category: 'Coordination Service',
      whenToUse:
        'Dùng trong các hệ thống phân tán Java (như Kafka/HBase cũ hoặc custom cluster) cần leader election tin cậy dựa trên ephemeral sequential nodes.',
      usage: `LeaderLatch latch = new LeaderLatch(curatorClient, "/elections/ingest-leader", nodeId);
latch.start();
latch.await(); // Chặn tới khi node này trở thành leader
if (latch.hasLeadership()) { runCoordinatorLoop(); }`,
      pitfall:
        'Không lắng nghe ConnectionStateListener (SUSPENDED/LOST) khiến node vẫn tưởng mình là leader sau khi đứt session ZooKeeper.',
    },
    {
      name: 'etcd Election API (go.etcd.io/etcd/client/v3)',
      category: 'Raft-Backed Election',
      whenToUse:
        'Dùng khi cần leader election có độ nhất quán mạnh (linearizable) kèm fencing revision để bảo vệ tài nguyên downstream.',
      usage: `session, _ := concurrency.NewSession(cli, concurrency.WithTTL(10))
election := concurrency.NewElection(session, "/leaders/cron")
if err := election.Campaign(ctx, nodeAddr); err == nil {
  // Đọc election.Key() và Rev() làm fencing token khi ghi DB
}`,
      pitfall:
        'Đặt Session TTL quá ngắn (1-2s) trong mạng có jitter hoặc GC pause dễ gây flapping (đổi leader liên tục làm gián đoạn xử lý).',
    },
  ],

  'backend:distributed-cache': [
    {
      name: 'Redis Cluster (Sharded In-Memory Cache)',
      category: 'Distributed Cache',
      whenToUse:
        'Dùng khi tổng dung lượng cache vượt RAM của 1 máy chủ (>32-64GB) hoặc throughput vượt khả năng xử lý của 1 single-threaded Redis instance.',
      usage: `spring.data.redis.cluster.nodes=10.0.1.10:6379,10.0.1.11:6379,10.0.1.12:6379
spring.data.redis.cluster.max-redirects=3
spring.data.redis.lettuce.cluster.refresh.adaptive=true
spring.data.redis.lettuce.cluster.refresh.periodic=30s`,
      pitfall:
        'Quên bật topology refresh trên Lettuce client khiến app tiếp tục gửi lệnh vào node cũ sau khi failover hoặc resharding slot.',
    },
    {
      name: 'Redis Sentinel (HA Cache Cluster)',
      category: 'High Availability Redis',
      whenToUse:
        'Dùng khi dữ liệu cache vừa đủ trong 1 node nhưng cần tự động failover từ Master sang Replica khi node Master gặp sự cố.',
      usage: `sentinel monitor mymaster 10.0.1.10 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000
# Spring config: spring.data.redis.sentinel.master=mymaster`,
      pitfall:
        'Deploy số lượng Sentinel chẵn (2 node) không đạt quorum khi 1 node rớt; luôn dùng tối thiểu 3 hoặc 5 Sentinel node đặt ở các Availability Zone khác nhau.',
    },
    {
      name: 'Redis Singleflight / Stampede Protection + Two-Level Cache',
      category: 'Cache Resilience Pattern',
      whenToUse:
        'Dùng để tránh Cache Stampede (hàng nghìn request cùng miss 1 hot key hết hạn và đồng loạt đâm vào DB cùng lúc).',
      usage: `// Kết hợp Logical Expiration + Async Refresh hoặc Distributed Mutex:
if (entry.isLogicallyExpired() && tryAcquireRefreshLock(key)) {
  executor.submit(() -> refreshCacheAsync(key));
}
return entry.value(); // Trả giá trị hơi cũ trong vài trăm ms thay vì nghẽn DB`,
      pitfall:
        'Dùng lock blocking mà thiếu fallback nếu tác vụ refresh bị treo sẽ khiến toàn bộ request đang chờ timeout hàng loạt.',
    },
  ],

  'backend:resilience': [
    {
      name: 'Resilience4j (CircuitBreaker + Retry + TimeLimiter)',
      category: 'Fault Tolerance Library',
      whenToUse:
        'Dùng trong Java/Spring Boot để ngắt mạch sớm khi downstream service chết, tránh thread pool exhaustion và cascading failure.',
      usage: `resilience4j.circuitbreaker.instances.paymentApi.slidingWindowSize=20
resilience4j.circuitbreaker.instances.paymentApi.failureRateThreshold=50
resilience4j.circuitbreaker.instances.paymentApi.waitDurationInOpenState=15s
resilience4j.retry.instances.paymentApi.maxAttempts=3
resilience4j.retry.instances.paymentApi.waitDuration=300ms`,
      pitfall:
        'Bọc Retry BÊN NGOÀI CircuitBreaker với các request non-idempotent (như trừ tiền) hoặc quên thêm jitter vào backoff khiến downstream vừa hồi phục lại bị retry storm đánh sập tiếp.',
    },
    {
      name: 'Bulkhead Pattern (Semaphore / ThreadPool Isolation)',
      category: 'Resource Isolation',
      whenToUse:
        'Dùng để cách ly tài nguyên gọi các downstream khác nhau (VD Partner A chậm không được làm kiệt thread phục vụ Partner B và health check).',
      usage: `resilience4j.bulkhead.instances.slowPartner.maxConcurrentCalls=25
resilience4j.bulkhead.instances.slowPartner.maxWaitDuration=100ms
// Hoặc dùng Tomcat/WebClient connection pool giới hạn riêng cho từng downstream`,
      pitfall:
        'Dùng ThreadPoolBulkhead mà bỏ qua việc propagate SecurityContext/MDC sẽ làm mất thông tin user và traceId ở thread con.',
    },
    {
      name: 'HTTP Client Strict Timeouts (WebClient / RestClient)',
      category: 'Timeout Defense',
      whenToUse:
        'Dùng cho MỌI lời gọi mạng ra ngoài (HTTP, gRPC, Redis, DB) vì thư viện mặc định thường để timeout vô hạn hoặc quá dài.',
      usage: `HttpClient httpClient = HttpClient.create()
  .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 1500)
  .responseTimeout(Duration.ofSeconds(3))
  .doOnConnected(c -> c.addHandlerLast(new ReadTimeoutHandler(3)));`,
      pitfall:
        'Đặt client timeout bằng hoặc lớn hơn server/API gateway timeout làm client tiếp tục giữ connection trong khi phía gọi đã hủy request.',
    },
  ],

  'backend:consensus': [
    {
      name: 'etcd (Raft Consensus Store)',
      category: 'Consensus Key-Value Store',
      whenToUse:
        'Dùng làm control-plane metadata store (như Kubernetes, Patroni) nơi tính nhất quán tuyệt đối quan trọng hơn throughput ghi cực cao.',
      usage: `# Cluster 3 hoặc 5 nodes chịu lỗi (N-1)/2 node chết
etcd --name node1 --initial-cluster-state new \\
  --initial-cluster node1=http://10.0.0.1:2380,node2=http://10.0.0.2:2380,node3=http://10.0.0.3:2380
etcdctl endpoint status --write-out=table`,
      pitfall:
        'Chạy etcd trên ổ đĩa HDD hoặc IOPS thấp làm fsync WAL bị trễ > heartbeat interval, dẫn đến leader mất quorum và bầu chọn lại liên tục; đặt số node chẵn (2, 4) không tăng khả năng chịu lỗi.',
    },
    {
      name: 'Apache Kafka KRaft Mode (Raft Metadata Quorum)',
      category: 'Distributed Log Consensus',
      whenToUse:
        'Dùng trên Kafka 3.3+ trở lên để quản lý metadata partition/controller bằng quorum Raft nội bộ, loại bỏ hoàn toàn sự phụ thuộc vào ZooKeeper.',
      usage: `process.roles=broker,controller
node.id=1
controller.quorum.voters=1@kafka1:9093,2@kafka2:9093,3@kafka3:9093
min.insync.replicas=2`,
      pitfall:
        'Đặt acks=all nhưng thiếu min.insync.replicas >= 2 thì khi chỉ còn 1 replica sống, Kafka vẫn cho ghi thành công rồi mất dữ liệu nếu node đó chết trước khi replicate.',
    },
    {
      name: 'HashiCorp Raft / CockroachDB (Multi-Raft)',
      category: 'Geo-Distributed Consensus',
      whenToUse:
        'Dùng khi cần SQL phân tán (NewSQL) đảm bảo Serializable isolation trên nhiều Availability Zone hoặc Region thông qua nhiều nhóm Raft.',
      usage: `cockroach start --certs-dir=certs --locality=region=ap-southeast,az=1a \\
  --join=crdb1:26257,crdb2:26257,crdb3:26257
SHOW RANGES FROM TABLE orders;`,
      pitfall:
        'Đặt các node Raft trải rộng liên lục địa (latency > 100ms) mà vẫn đòi synchronous commit cho mọi ghi sẽ đẩy write latency lên hàng trăm mili-giây.',
    },
  ],

  'backend:consistency-models': [
    {
      name: 'PostgreSQL SERIALIZABLE (SSI) vs READ COMMITTED',
      category: 'Strong Consistency (ACID)',
      whenToUse:
        'Dùng READ COMMITTED cho đa số tác vụ CRUD, và nâng lên REPEATABLE READ hoặc SERIALIZABLE cho đối soát kế toán cần tránh Write Skew.',
      usage: `BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
SELECT SUM(amount) FROM shifts WHERE doctor_id = 5 AND shift_date = '2026-12-03';
INSERT INTO shifts (doctor_id, shift_date, amount) VALUES (5, '2026-12-03', 1);
COMMIT; -- Nếu có write skew, Postgres ném SQLSTATE 40001 -> app phải retry`,
      pitfall:
        'Bật SERIALIZABLE nhưng ứng dụng không bắt SQLSTATE 40001 (serialization_failure) để retry thì user sẽ nhận lỗi giao dịch thất bại thường xuyên.',
    },
    {
      name: 'Read-Your-Writes (Session Token / Primary Pinning)',
      category: 'Session Consistency Pattern',
      whenToUse:
        'Dùng trong kiến trúc có Read Replica hoặc eventual consistency để đảm bảo user vừa cập nhật profile/đơn hàng sẽ thấy ngay thay đổi của chính mình.',
      usage: `// Sau khi ghi xong, lưu timestamp/LSN vào Redis/Cookie trong 5s:
redis.set("ryw:user:" + userId, primaryLsn, Duration.ofSeconds(5));
// Khi đọc: nếu vẫn trong cửa sổ 5s hoặc replica LSN < primaryLsn -> đọc từ Primary`,
      pitfall:
        'Pin toàn bộ request đọc của user lên Primary quá lâu (VD suốt cả session) làm mất tác dụng scale đọc của các Read Replica.',
    },
    {
      name: 'Apache Cassandra / DynamoDB (Tunable Consistency)',
      category: 'Eventual / Quorum Consistency',
      whenToUse:
        'Dùng khi cần độ sẵn sàng ghi cực cao (AP) trên nhiều datacenter với công thức R + W > N (LOCAL_QUORUM) khi cần đọc nhất quán dữ liệu mới nhất.',
      usage: `// Cassandra CQL / Driver config: W=LOCAL_QUORUM, R=LOCAL_QUORUM (với RF=3 -> 2 + 2 > 3)
SimpleStatement stmt = SimpleStatement.builder("SELECT * FROM user_timeline WHERE user_id = ?")
  .addPositionalValue(userId)
  .setConsistencyLevel(DefaultConsistencyLevel.LOCAL_QUORUM).build();`,
      pitfall:
        'Dùng Last-Write-Wins (LWW) theo đồng hồ client giữa các server bị lệch giờ (clock skew) gây âm thầm mất dữ liệu bản ghi mới hơn; quên chạy nodetool repair định kỳ gây hiện tượng zombie data (dữ liệu đã xóa sống lại).',
    },
  ],

  'backend:url-shortener': [
    {
      name: 'Base62 Encoding + Snowflake / DB Sequence ID',
      category: 'Short Code Generation',
      whenToUse:
        'Dùng để sinh short code 7 ký tự (62^7 ≈ 3.5 nghìn tỷ URL) không đụng độ (collision-free) mà không phải query kiểm tra trùng trong DB.',
      usage: `private static final char[] B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();
public static String encode(long num) {
  StringBuilder sb = new StringBuilder();
  do { sb.append(B62[(int) (num % 62)]); num /= 62; } while (num > 0);
  return sb.reverse().toString();
}`,
      pitfall:
        'Dùng sequence tăng tuần tự 1, 2, 3 rồi encode trực tiếp khiến đối thủ đoán được toàn bộ lưu lượng link mới tạo và crawl hết URL; nên XOR/Feistel cipher hoặc cấp phát block ID ngẫu nhiên.',
    },
    {
      name: 'HTTP 301 vs 302 Redirect + Redis Lookup',
      category: 'Edge Redirect Architecture',
      whenToUse:
        'Dùng HTTP 302/307 khi cần đếm chính xác lượt click (analytics) về server, và chỉ dùng 301 nếu muốn browser cache vĩnh viễn để giảm tải server.',
      usage: `@GetMapping("/{code}")
public ResponseEntity<Void> redirect(@PathVariable String code) {
  String targetUrl = urlLookupService.resolveWithRedis(code); // Cache hit ~1ms
  analyticsProducer.sendAsync(new ClickEvent(code, Instant.now()));
  return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(targetUrl)).build();
}`,
      pitfall:
        'Không validate scheme của targetUrl (cho phép javascript: hoặc data:) tạo lỗ hổng XSS/Open Redirect; ghi đếm click trực tiếp UPDATE DB đồng bộ trong luồng redirect sẽ bóp nghẹt hiệu năng.',
    },
    {
      name: 'Bloom Filter (RedisBloom) Chống URL Không Tồn Tại',
      category: 'Anti-Penetration Guard',
      whenToUse:
        'Dùng trước tầng DB khi hệ thống lưu hàng tỷ URL để lọc ngay 99%+ request quét code rác trước khi chọc xuống storage.',
      usage: `BF.RESERVE short_codes 0.001 100000000
BF.ADD short_codes "a9X2kLp"
# Khi redirect miss Redis: kiểm tra BF.EXISTS short_codes "invalid" -> 0 -> trả 404 ngay`,
      pitfall:
        'Bloom Filter chuẩn không hỗ trợ xóa phần tử; khi URL hết hạn hoặc bị xóa cần xử lý 404 bình thường ở tầng dưới (hoặc dùng Cuckoo Filter / TTL cache âm ngắn hạn).',
    },
  ],

  'backend:chat-system': [
    {
      name: 'Netty / Spring WebSocket (STOMP + Heartbeat)',
      category: 'Real-Time Gateway',
      whenToUse:
        'Dùng ở tầng Chat Gateway để duy trì hàng trăm nghìn kết nối WebSocket full-duplex ổn định với bộ nhớ trên mỗi connection tối ưu.',
      usage: `registry.addEndpoint("/ws-chat")
  .setAllowedOriginPatterns("https://app.example.com")
  .withSockJS();
// Heartbeat mỗi 15s phát hiện half-open TCP connection khi mobile rớt mạng:
config.enableSimpleBroker("/topic").setHeartbeatValue(new long[]{15000, 15000});`,
      pitfall:
        'Dùng in-memory SimpleBroker của Spring khi scale ra từ 2 pod trở lên sẽ làm user nối vào Pod A không nhận được tin nhắn gửi từ Pod B; bắt buộc phải có Redis Pub/Sub hoặc NATS/RabbitMQ relay.',
    },
    {
      name: 'Redis Pub/Sub + Connection Registry (User -> Gateway Map)',
      category: 'Presence & Message Routing',
      whenToUse:
        'Dùng để ánh xạ userId hiện đang kết nối vào Gateway Pod nào và chuyển tiếp tin nhắn real-time sang đúng pod đó.',
      usage: `// Khi user kết nối vào gateway-pod-3:
SETEX ws:session:user_42 90 "gateway-pod-3"
// Khi gửi tin cho user_42: tra gateway-pod-3 rồi publish vào kênh riêng của pod:
PUBLISH gateway:route:gateway-pod-3 '{"to":"user_42","msgId":98123,"text":"Hello"}'`,
      pitfall:
        'Redis Pub/Sub là fire-and-forget (không lưu lại nếu subscriber rớt hoặc client vừa mất sóng 2 giây); tin nhắn bắt buộc phải lưu bền vững xuống DB/Kafka trước rồi mới push qua WebSocket.',
    },
    {
      name: 'Apache Cassandra / ScyllaDB (Time-Series Chat Storage)',
      category: 'Message Persistence',
      whenToUse:
        'Dùng cho ứng dụng chat quy mô lớn cần tốc độ ghi append-only cực nhanh và đọc lịch sử tin nhắn theo từng conversation phân trang theo thời gian.',
      usage: `CREATE TABLE messages_by_channel (
  channel_id UUID, bucket INT, -- YYYYMM chống partition quá 100MB
  message_id TIMEUUID, sender_id BIGINT, content TEXT,
  PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
      pitfall:
        'Thiếu cột bucket trong Partition Key ((channel_id), message_id) khiến các group chat hoạt động nhiều năm tạo thành unbounded wide partition làm chậm compaction và OOM node.',
    },
  ],
}
