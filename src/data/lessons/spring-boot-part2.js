export default {
  'spring-boot:spring-async-messaging-caching': {
    mentalModel: {
      summary:
        'Trong hệ thống phân tán, các tác vụ phụ (gửi email, phát event, cronjob) cần tách khỏi luồng chính bằng `@Async` (với custom Executor), `@Scheduled` + ShedLock (chống chạy trùng nhiều pod), `@Cacheable(sync = true)` và Transactional Outbox Pattern để đảm bảo không mất event khi DB commit.',
      analogyTitle: 'Bưu điện nội bộ đáng tin cậy',
      analogy:
        'Thay vì tự chạy đi giao thư ngay lúc đang ký hợp đồng (gọi Kafka trong @Transactional), bạn bỏ lá thư vào hộp thư đi đặt ngay trên bàn làm việc (bảng Outbox trong cùng DB transaction). Nhân viên bưu tá (Relay) sẽ định kỳ lấy thư đi gửi.',
    },
    howItWorks: [
      { step: 1, title: '@Async Custom Executor', detail: 'Đẩy tác vụ sang `ThreadPoolTaskExecutor` hoặc Virtual Threads để không nghẽn HTTP thread.' },
      { step: 2, title: 'ShedLock cho @Scheduled', detail: 'Chiếm lock phân tán trong DB/Redis trước khi chạy cronjob trên cluster.' },
      { step: 3, title: 'Spring Cache', detail: '`@Cacheable(sync = true)` chống cache stampede; `@CacheEvict` xóa cache khi ghi.' },
      { step: 4, title: 'Transactional Outbox', detail: 'Lưu nghiệp vụ + OutboxEvent trong cùng 1 local DB transaction.' },
      { step: 5, title: 'Relay & Idempotent Consumer', detail: 'Worker phát event lên Kafka/RabbitMQ; consumer lọc trùng theo `event_id`.' },
    ],
    comparison: {
      title: 'Gọi Kafka trực tiếp vs Transactional Outbox',
      headers: ['Tiêu chí', 'Gọi Kafka trực tiếp trong @Transactional', 'Transactional Outbox Pattern'],
      rows: [
        ['Tính nhất quán', 'Dễ lệch dữ liệu nếu DB commit xong nhưng Kafka fail', 'Đảm bảo atomicity giữa DB và Outbox'],
        ['Hiệu năng DB TX', 'Giữ DB connection chờ mạng Kafka', 'Chỉ ghi thêm 1 dòng SQL rất nhanh'],
        ['Độ phức tạp', 'Đơn giản', 'Cần thêm bảng Outbox + Relay/CDC'],
        ['Poison Pill Message', 'Dễ kẹt consumer nếu không có DLT', 'Dùng `@RetryableTopic` + Dead Letter Topic'],
      ],
    },
    whenToUse: [
      'Dùng ShedLock cho mọi `@Scheduled` job khi deploy >= 2 instances.',
      'Dùng Outbox Pattern cho các domain event quan trọng (thanh toán, đơn hàng).',
      'Dùng `ContextPropagatingTaskDecorator` để giữ `traceId` qua `@Async`.',
    ],
    whenNotToUse: [
      'Không dùng `@Async` với `SimpleAsyncTaskExecutor` mặc định vì không giới hạn thread.',
      'Không gọi `@Cacheable` qua `this.method()` (bẫy self-invocation).',
      'Không bỏ qua TTL khi lưu cache vào Redis.',
    ],
    misconceptions: [
      {
        myth: 'Đặt `kafkaTemplate.send()` ở dòng cuối cùng của `@Transactional` là an toàn.',
        reality: 'Nếu `send()` thành công nhưng `commit()` DB sau đó bị lỗi (hoặc ngược lại), dữ liệu vẫn bị lệch.',
      },
      {
        myth: '`@Scheduled` tự động chỉ chạy trên 1 pod trong Kubernetes.',
        reality: 'Mỗi pod là một JVM độc lập; nếu không có ShedLock, tất cả pod sẽ chạy cronjob cùng lúc.',
      },
      {
        myth: '`@Cacheable` luôn ngăn được nhiều thread cùng query DB khi cache hết hạn.',
        reality: 'Phải bật `sync = true` trên `@Cacheable` để chống Cache Stampede.',
      },
    ],
  },

  'spring-boot:spring-production-observability': {
    mentalModel: {
      summary:
        'Production readiness trong Spring Boot gồm 4 trụ cột: Actuator Probes tách bạch Liveness/Readiness, Micrometer Observation API thống nhất Metrics + OTel Tracing + MDC, định cỡ HikariCP hợp lý (`(cores * 2) + 1`), và Graceful Shutdown (`server.shutdown=graceful`) kèm AOT/CDS tối ưu khởi động.',
      analogyTitle: 'Bảng điều khiển máy bay và Quy trình hạ cánh an toàn',
      analogy:
        'Liveness kiểm tra động cơ còn quay không; Readiness kiểm tra đường băng (DB) có sẵn sàng đón khách không. Graceful shutdown giống như việc ngừng nhận khách mới lên máy bay nhưng vẫn chờ hành khách đang làm thủ tục hoàn tất trước khi đóng cửa.',
    },
    howItWorks: [
      { step: 1, title: 'Health Probes', detail: 'K8s gọi `/actuator/health/liveness` và `/actuator/health/readiness`.' },
      { step: 2, title: 'Observation API', detail: 'Một `Observation` tự động sinh Prometheus metric và OpenTelemetry span.' },
      { step: 3, title: 'Structured Logs + MDC', detail: 'Gắn `traceId` vào mọi dòng log JSON để tra cứu xuyên service.' },
      { step: 4, title: 'HikariCP Bounded Pool', detail: 'Giữ pool nhỏ (10-20/pod) và bật `leak-detection-threshold` ở staging.' },
      { step: 5, title: 'Graceful Shutdown', detail: 'Khi nhận SIGTERM, ngừng nhận request mới và drain request đang chạy.' },
    ],
    comparison: {
      title: 'Liveness Probe vs Readiness Probe',
      headers: ['Tiêu chí', 'Liveness (`/health/liveness`)', 'Readiness (`/health/readiness`)'],
      rows: [
        ['Mục đích', 'Kiểm tra tiến trình JVM còn sống không', 'Kiểm tra app sẵn sàng nhận traffic chưa'],
        ['Hành động của K8s khi DOWN', 'Restart Pod', 'Gỡ Pod khỏi Service Load Balancer (không restart)'],
        ['Có nên check DB/Redis?', 'KHÔNG (tránh restart hàng loạt khi DB chậm)', 'CÓ (ngắt traffic khi mất kết nối DB)'],
        ['Graceful Shutdown', 'Không áp dụng trực tiếp', 'Ngừng nhận request mới & drain in-flight requests'],
      ],
    },
    whenToUse: [
      'Luôn bật `server.shutdown=graceful` trên mọi service chạy container.',
      'Dùng `lowCardinalityKeyValue` cho Metrics và `highCardinalityKeyValue` cho Trace.',
      'Bật `leak-detection-threshold` trên staging để bắt rò rỉ HikariCP connection.',
    ],
    whenNotToUse: [
      'Không đưa `userId`/`orderId` vào Prometheus metric tags.',
      'Không đặt HikariCP `maximum-pool-size` quá lớn (ví dụ 100/pod).',
      'Không để `terminationGracePeriodSeconds` của K8s nhỏ hơn timeout shutdown của Spring Boot.',
    ],
    misconceptions: [
      {
        myth: 'Tăng HikariCP pool size càng lớn thì database càng nhanh.',
        reality: 'Quá nhiều connection gây tranh chấp CPU và context switch trên DB, làm giảm throughput tổng thể.',
      },
      {
        myth: 'Muốn khởi động nhanh bắt buộc phải dùng GraalVM Native Image.',
        reality: 'AppCDS + Spring AOT trên JVM thường giảm 30-50% startup time mà giữ nguyên hệ sinh thái JVM.',
      },
      {
        myth: 'Đưa kiểm tra DB vào Liveness Probe giúp hệ thống tự phục hồi tốt hơn.',
        reality: 'Ngược lại, khi DB chậm tạm thời, K8s sẽ restart hàng loạt pod gây cascading failure.',
      },
    ],
  },

  'spring-boot:spring-reactive-webflux': {
    mentalModel: {
      summary:
        'Project Reactor (`Mono`/`Flux`) thực thi theo mô hình lazy (Assembly -> Subscription -> Execution) trên Netty Event Loop ít thread với cơ chế Backpressure (`request(n)`). Vì Event Loop không được phép bị block, mọi I/O phải non-blocking (WebClient, R2DBC) và cần kiểm tra bằng BlockHound.',
      analogyTitle: 'Đầu bếp phục vụ băng chuyền theo yêu cầu',
      analogy:
        'Thay vì mỗi bàn có 1 bồi bàn đứng chờ bếp (thread-per-request), Netty dùng vài đầu bếp siêu nhanh xử lý hàng nghìn đơn cùng lúc. Nhưng nếu một đầu bếp dừng lại ngủ 5 giây (`Thread.sleep` hoặc JDBC blocking), cả nhà hàng bị tắc nghẽn.',
    },
    howItWorks: [
      { step: 1, title: 'Assembly Time', detail: 'Xây dựng chuỗi operator (`map`, `flatMap`, `zip`); chưa có dữ liệu nào chạy.' },
      { step: 2, title: 'Subscription Time', detail: 'Khi WebFlux/caller gọi `subscribe()`, tín hiệu chảy ngược lên Publisher.' },
      { step: 3, title: 'Backpressure (request(n))', detail: 'Subscriber báo số lượng phần tử có thể nhận để tránh tràn bộ nhớ.' },
      { step: 4, title: 'Non-Blocking I/O', detail: 'WebClient/R2DBC trả thread về Netty Event Loop trong lúc chờ mạng.' },
      { step: 5, title: 'BlockHound Guard', detail: 'Chạy BlockHound trong test để bắt mọi blocking call vô tình lọt vào.' },
    ],
    comparison: {
      title: 'Spring WebFlux vs Spring MVC + Java 21 Virtual Threads',
      headers: ['Tiêu chí', 'Spring WebFlux (Reactive)', 'Spring MVC + Virtual Threads'],
      rows: [
        ['Mô hình lập trình', 'Functional/Reactive (`Mono`/`Flux`), khó debug stacktrace', 'Imperative quen thuộc, stacktrace rõ ràng'],
        ['Hệ sinh thái DB', 'Phải dùng R2DBC (không dùng được JPA/Hibernate)', 'Dùng trọn vẹn JDBC, JPA/Hibernate, HikariCP'],
        ['Phù hợp nhất', 'Streaming/SSE lớn, API Gateway, Backpressure phức tạp', 'Đa số REST/CRUD microservices I/O-bound'],
        ['Chuyển đổi Thread', 'Dùng `publishOn` / `subscribeOn` và Reactor `Context`', 'Dùng `ThreadLocal` / `ScopedValue`'],
      ],
    },
    whenToUse: [
      'Dùng `Mono.zip()` để gọi song song nhiều downstream độc lập.',
      'Dùng `Spring MVC + Virtual Threads` làm mặc định cho service nghiệp vụ thông thường.',
      'Dùng `BlockHound` trong test suite của dự án WebFlux.',
    ],
    whenNotToUse: [
      'Không gọi JDBC/JPA hoặc `Thread.sleep()` trên Netty Event Loop.',
      'Không dùng `flatMap` nếu cần giữ đúng thứ tự (hãy dùng `concatMap`).',
      'Không quên `.onErrorReturn()` / `.onErrorResume()` trong `Mono.zip()`.',
    ],
    misconceptions: [
      {
        myth: 'WebFlux làm 1 request đơn lẻ chạy nhanh hơn Spring MVC.',
        reality: 'WebFlux tối ưu concurrency (nhiều request đồng thời với ít RAM/thread), không làm giảm latency của 1 request đơn lẻ.',
      },
      {
        myth: 'Chỉ cần dùng WebFlux là tự động non-blocking kể cả khi gọi JPA.',
        reality: 'JPA/JDBC là blocking; gọi JPA trong WebFlux sẽ làm nghẽn Netty Event Loop.',
      },
      {
        myth: '`subscribeOn` và `publishOn` có tác dụng giống hệt nhau.',
        reality: '`subscribeOn` định tuyến từ nguồn Publisher đi xuống, còn `publishOn` đổi thread cho các operator phía sau nó.',
      },
    ],
  },

  'spring-boot:spring-architecture-modulith': {
    mentalModel: {
      summary:
        'Kiến trúc bền vững bắt đầu từ Modular Monolith: tổ chức code theo feature (`orders`, `inventory`), ẩn chi tiết triển khai trong `internal/`, giao tiếp liên module qua Domain Events (`@ApplicationModuleListener` + Event Publication Registry) và khóa ranh giới bằng `ApplicationModules.verify()` hoặc ArchUnit.',
      analogyTitle: 'Tòa nhà văn phòng chia vách ngăn chuẩn',
      analogy:
        'Modular Monolith giống như một tòa nhà chung cư có vách ngăn và đồng hồ điện riêng cho từng căn hộ (module). Mọi người đi qua cửa chính (public API/Events) thay vì đục tường đi xuyên phòng nhau; khi cần chuyển ra ở riêng (tách Microservice), mọi thứ đã sẵn sàng.',
    },
    howItWorks: [
      { step: 1, title: 'Package-by-Feature', detail: 'Chia top-level package theo domain nghiệp vụ thay vì `controller/service/repo`.' },
      { step: 2, title: 'Đóng gói internal/', detail: 'Đặt Repository và implementation vào `internal/` để ẩn khỏi module khác.' },
      { step: 3, title: 'Domain Events', detail: 'Giao tiếp bất đồng bộ qua `@ApplicationModuleListener` lưu event xuống DB.' },
      { step: 4, title: 'Boundary Verification', detail: 'Chạy `ApplicationModules.of(App.class).verify()` trong CI.' },
      { step: 5, title: 'Tiến hóa sang Microservice', detail: 'Khi có module cần scale độc lập, tách nguyên package đó ra service riêng.' },
    ],
    comparison: {
      title: 'Layered Monolith vs Modular Monolith (Spring Modulith) vs Microservices',
      headers: ['Tiêu chí', 'Layered Monolith', 'Modular Monolith', 'Microservices'],
      rows: [
        ['Ranh giới module', 'Yếu, dễ thành Big Ball of Mud', 'Chặt chẽ, được kiểm tra bởi CI', 'Tách biệt hoàn toàn theo process'],
        ['Độ phức tạp vận hành', 'Thấp', 'Thấp (1 deployable)', 'Cao (mạng, tracing, saga)'],
        ['Tốc độ phát triển', 'Nhanh lúc đầu, chậm dần về sau', 'Nhanh và bền vững', 'Chậm hơn do overhead phân tán'],
        ['Giao tiếp liên module', 'Gọi chéo Service/Repo trực tiếp', '`@ApplicationModuleListener` + Outbox', 'HTTP/gRPC + Kafka/RabbitMQ'],
      ],
    },
    whenToUse: [
      'Dùng Spring Modulith cho các hệ thống mới để giữ kiến trúc sạch với chi phí vận hành thấp.',
      'Dùng Hexagonal (Ports & Adapters) cho các domain core có logic nghiệp vụ phức tạp.',
      'Dùng ArchUnit + `ApplicationModules.verify()` trong CI để khóa ranh giới.',
    ],
    whenNotToUse: [
      'Không tách Microservices khi team nhỏ và domain chưa ổn định.',
      'Không dùng `@ManyToOne` nối trực tiếp giữa các Aggregate thuộc 2 module khác nhau.',
      'Không để mọi class trong module đều là `public`.',
    ],
    misconceptions: [
      {
        myth: 'Muốn kiến trúc sạch bắt buộc phải tách thành Microservices ngay từ đầu.',
        reality: 'Modular Monolith giải quyết phần lớn bài toán ranh giới mà không phải trả giá cho độ phức tạp mạng.',
      },
      {
        myth: 'Hexagonal Architecture bắt buộc phải tạo interface cho mọi class kể cả CRUD đơn giản.',
        reality: 'Áp dụng linh hoạt; chỉ tách Port/Adapter ở những ranh giới thực sự cần thay thế hoặc bảo vệ domain.',
      },
      {
        myth: 'Chia package `controller/`, `service/`, `repository/` là kiến trúc tốt nhất cho Spring.',
        reality: 'Package-by-feature kết hợp `internal/` giúp đóng gói tốt hơn và tránh phụ thuộc chéo.',
      },
    ],
  },

  'spring-boot:spring-cloud-distributed': {
    mentalModel: {
      summary:
        'Trong hệ thống phân tán, lỗi mạng và độ trễ là chắc chắn xảy ra. Spring Cloud cung cấp Gateway ở biên, Resilience4j (`CircuitBreaker`, `Retry`, `Bulkhead`) để fail-fast, Timeout Budget để tránh lãng phí tài nguyên qua nhiều hop, và Saga Pattern thay cho 2PC.',
      analogyTitle: 'Cầu dao điện và Ngân sách thời gian',
      analogy:
        'Circuit Breaker giống như cầu dao tự ngắt khi quá tải để không cháy cả nhà. Timeout Budget giống như tổng thời gian 2 tiếng để nấu một bữa tiệc: nếu khâu đi chợ đã mất 1.5 tiếng thì khâu nấu chỉ còn tối đa 30 phút.',
    },
    howItWorks: [
      { step: 1, title: 'API Gateway', detail: 'Định tuyến, Rate Limiting và xác thực JWT tại biên hệ thống.' },
      { step: 2, title: 'Timeout Budget', detail: 'Truyền deadline còn lại qua các hop; hủy sớm nếu đã hết giờ.' },
      { step: 3, title: 'Circuit Breaker & Bulkhead', detail: 'Ngắt mạch khi tỷ lệ lỗi cao và cô lập thread/semaphore theo từng downstream.' },
      { step: 4, title: 'Controlled Retry', detail: 'Chỉ retry lỗi tạm thời trên thao tác idempotent với backoff + jitter.' },
      { step: 5, title: 'Saga Compensation', detail: 'Hoàn tác các bước trước đó bằng compensating transaction khi bước sau lỗi.' },
    ],
    comparison: {
      title: 'Spring Cloud Config/Eureka vs Kubernetes Native',
      headers: ['Tiêu chí', 'Spring Cloud Config + Eureka', 'Kubernetes ConfigMap + Service DNS'],
      rows: [
        ['Môi trường phù hợp', 'VM / On-prem / Không dùng K8s', 'Hệ thống chạy trên Kubernetes'],
        ['Cơ chế Discovery', 'Client-side registry qua Eureka', 'CoreDNS + kube-proxy / Service Mesh'],
        ['Cấu hình', 'Git-backed Config Server', 'K8s ConfigMap & Secret'],
        ['Resilience', 'Resilience4j CircuitBreaker + Bulkhead', 'Kết hợp Resilience4j & Envoy/Istio'],
      ],
    },
    whenToUse: [
      'Luôn đặt Timeout Budget giảm dần qua các hop và tắt retry ở các tầng bên trong.',
      'Dùng Resilience4j Circuit Breaker cho mọi lời gọi external/downstream quan trọng.',
      'Dùng Spring Cloud Contract khi nhiều team phát triển song song Producer/Consumer.',
    ],
    whenNotToUse: [
      'Không retry các lỗi 4xx (Bad Request, Unauthorized) hoặc POST không idempotent.',
      'Không dựng thêm Eureka nếu đã deploy hoàn toàn trên Kubernetes.',
      'Không viết code blocking (JDBC) trong Spring Cloud Gateway Filter.',
    ],
    misconceptions: [
      {
        myth: 'Cứ bật `@Retry` ở mọi service là hệ thống sẽ bền vững hơn.',
        reality: 'Retry ở nhiều tầng cùng lúc gây Retry Storm, nhân bội tải lên đúng lúc downstream đang hấp hối.',
      },
      {
        myth: 'Saga Pattern đảm bảo Isolation (tính cô lập) như ACID.',
        reality: 'Saga chỉ đảm bảo Eventual Consistency; dữ liệu trung gian có thể nhìn thấy được trước khi hoàn tất.',
      },
      {
        myth: 'Spring Cloud luôn bắt buộc phải có Eureka và Config Server.',
        reality: 'Trên Kubernetes, ConfigMap/Secret và K8s Service DNS thay thế trực tiếp 2 thành phần này.',
      },
    ],
  },

  'spring-boot:spring-batch-graphql-ai': {
    mentalModel: {
      summary:
        'Hệ sinh thái Spring mở rộng sang các bài toán chuyên biệt: **Spring Batch** xử lý hàng triệu bản ghi theo Chunk + `JobRepository` hỗ trợ restart; **Spring GraphQL** dùng Schema-first + `@BatchMapping` (DataLoader) chống N+1; **Spring AI** chuẩn hóa gọi LLM qua `ChatClient`, `.entity()` Structured Output và RAG.',
      analogyTitle: 'Băng chuyền đóng gói, Gom đơn hàng và Trợ lý AI có khuôn mẫu',
      analogy:
        'Spring Batch giống như đóng gói hàng theo từng thùng 500 món (chunk) — rớt thùng nào chỉ làm lại thùng đó. `@BatchMapping` giống như gom 50 đơn hỏi địa chỉ khách hàng thành 1 chuyến đi hỏi một lượt thay vì chạy 50 lần.',
    },
    howItWorks: [
      { step: 1, title: 'Spring Batch Chunk', detail: '`ItemReader` đọc từng dòng -> `ItemProcessor` xử lý -> `ItemWriter` ghi cả chunk.' },
      { step: 2, title: 'Fault Tolerance', detail: 'Cấu hình `skipLimit` và `retry` để không sập cả job vì vài dòng dữ liệu bẩn.' },
      { step: 3, title: 'GraphQL @BatchMapping', detail: 'Gom danh sách parent keys thành 1 query `WHERE id IN (...)`.' },
      { step: 4, title: 'Spring AI ChatClient', detail: 'Gọi LLM với `QuestionAnswerAdvisor` (RAG) và `.entity(Record.class)`.' },
      { step: 5, title: 'Scale & Bảo mật', detail: 'Dùng Partitioning cho Batch lớn và giới hạn query depth/complexity cho GraphQL.' },
    ],
    comparison: {
      title: 'Spring Batch vs @Scheduled thường',
      headers: ['Tiêu chí', 'Spring Batch', '@Scheduled + JPA findAll()'],
      rows: [
        ['Bộ nhớ (RAM)', 'O(chunkSize), xử lý được hàng chục triệu dòng', 'Dễ OOM khi load nhiều dữ liệu'],
        ['Restart khi lỗi', 'Tiếp tục từ chunk bị lỗi qua JobRepository', 'Phải chạy lại từ đầu'],
        ['Skip / Retry từng dòng', 'Hỗ trợ sẵn `skipLimit`', 'Phải tự code try/catch thủ công'],
        ['Scale ngang', 'Hỗ trợ Partitioning / Multi-threaded Step', 'Khó chia đều dữ liệu giữa các pod'],
      ],
    },
    whenToUse: [
      'Dùng Spring Batch cho ETL, đối soát tài chính, xuất báo cáo dữ liệu lớn.',
      'Dùng `@BatchMapping` cho mọi quan hệ 1-N/N-1 trong Spring GraphQL.',
      'Dùng Spring AI `ChatClient.entity(...)` khi cần LLM trả về JSON đúng schema.',
    ],
    whenNotToUse: [
      'Không dùng Spring Batch cho tác vụ nhỏ vài trăm dòng (dùng `@Scheduled` + ShedLock gọn hơn).',
      'Không mở GraphQL không giới hạn độ sâu query hoặc bật GraphiQL trên production.',
      'Không gọi LLM API qua Spring AI mà thiếu timeout và fallback.',
    ],
    misconceptions: [
      {
        myth: 'Spring GraphQL tự động tối ưu N+1 query cho mọi field lồng nhau.',
        reality: 'Bạn phải chủ động dùng `@BatchMapping` (DataLoader) cho các field tham chiếu sang entity khác.',
      },
      {
        myth: 'Spring AI chỉ hỗ trợ OpenAI.',
        reality: 'Spring AI hỗ trợ đa dạng provider: OpenAI, Anthropic, Google Gemini, Azure, Ollama...',
      },
      {
        myth: 'Spring Batch load toàn bộ dữ liệu vào RAM rồi mới chia chunk.',
        reality: 'Paging/Cursor ItemReader chỉ đọc từng trang/con trỏ nhỏ vào RAM theo `chunkSize`.',
      },
    ],
  },

  'spring-boot:spring-internals-source-deep-dive': {
    mentalModel: {
      summary:
        'Đọc mã nguồn Spring xoay quanh 4 điểm cốt lõi: `AbstractApplicationContext.refresh()` khởi động container; `doCreateBean()` dùng 3-Level Cache (`singletonObjects`, `earlySingletonObjects`, `singletonFactories`) để xử lý circular dependency; `AbstractAutoProxyCreator` bọc AOP proxy; và `TransactionAspectSupport` điều phối commit/rollback.',
      analogyTitle: 'Bản thiết kế động cơ bên trong chiếc xe',
      analogy:
        '3-Level Cache giống như xưởng lắp ráp: kho 1 chứa xe hoàn chỉnh; kho 2 chứa xe đang lắp dở đã gắn biển số; kho 3 chứa phiếu hẹn tạo biển số sớm (`ObjectFactory`) để nếu xe B cần tham chiếu xe A lúc A chưa xong thì vẫn có địa chỉ hợp lệ.',
    },
    howItWorks: [
      { step: 1, title: 'refresh()', detail: 'Chuẩn bị BeanFactory -> chạy BFPP -> đăng ký BPP -> khởi tạo singletons.' },
      { step: 2, title: 'doCreateBean() & L3 Cache', detail: 'Tạo instance -> đưa `ObjectFactory` vào `singletonFactories` (L3) -> populateBean.' },
      { step: 3, title: 'getEarlyBeanReference()', detail: 'Nếu có circular ref, L3 trả về early proxy và chuyển sang L2.' },
      { step: 4, title: 'AbstractAutoProxyCreator', detail: 'Bọc CGLIB/JDK proxy ở `postProcessAfterInitialization` (nếu chưa proxy sớm).' },
      { step: 5, title: 'AOT Processing', detail: 'Sinh code đăng ký BeanDefinition lúc build để giảm reflection lúc runtime.' },
    ],
    comparison: {
      title: '3-Level Cache trong DefaultSingletonBeanRegistry',
      headers: ['Tầng Cache', 'Tên Map trong Spring', 'Vai trò'],
      rows: [
        ['Level 1', 'singletonObjects', 'Chứa bean đã khởi tạo và proxy hoàn chỉnh 100%'],
        ['Level 2', 'earlySingletonObjects', 'Chứa bean tạo dở đã gọi ObjectFactory (tránh gọi factory nhiều lần)'],
        ['Level 3', 'singletonFactories', 'Chứa `ObjectFactory` để `AbstractAutoProxyCreator` tạo early proxy khi cần'],
        ['Web & Security', 'DispatcherServlet & FilterChainProxy', 'Điều phối HTTP request qua SecurityFilterChain -> HandlerAdapter'],
      ],
    },
    whenToUse: [
      'Đặt breakpoint tại `AbstractAutoProxyCreator.wrapIfNecessary` hoặc `TransactionAspectSupport.invokeWithinTransaction` khi debug lỗi AOP/TX.',
      'Bật Spring AOT + CDS khi cần tối ưu cold-start cho serverless/Kubernetes.',
      'Đặt breakpoint tại `DispatcherServlet.doDispatch()` để trace toàn bộ luồng MVC.',
    ],
    whenNotToUse: [
      'Không phụ thuộc vào 3-Level Cache để viết circular dependency (từ Spring Boot 2.6+ mặc định cấm circular ref).',
      'Không dùng reflection động không khai báo `RuntimeHints` nếu có kế hoạch bật Spring AOT/Native.',
      'Không chỉnh sửa trực tiếp class nội bộ của Spring bằng reflection (dễ gãy khi nâng cấp version).',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần 2-Level Cache là đủ cho Spring.',
        reality: 'Tầng 3 (`singletonFactories`) cần thiết để chỉ tạo early AOP proxy khi thực sự có circular dependency xảy ra.',
      },
      {
        myth: 'Spring Boot khởi động chậm hoàn toàn do JVM.',
        reality: 'Phần lớn thời gian là classpath scanning và reflection; Spring AOT + CDS giải quyết trực tiếp điểm này.',
      },
      {
        myth: '3-Level Cache giải quyết được cả Constructor Injection circular dependency.',
        reality: 'Constructor Injection cần dependency ngay lúc `createBeanInstance()` trước khi kịp đưa vào L3.',
      },
    ],
  },

  'spring-boot:spring-senior-capstone': {
    mentalModel: {
      summary:
        'Senior Spring Boot Capstone kết hợp toàn bộ kiến thức từ m00–m14 vào một bài toán thực chiến: Flash-Sale Order Platform 5.000 RPS. Cốt lõi của cấp Senior là đoán trước failure mode (oversell, cạn pool, retry storm, mất event), chọn trade-off có ADR và chứng minh 10 NFR bằng test đồng thời, k6 load test và metrics đo được.',
      analogyTitle: 'Chạy thử nghiệm chịu tải cầu treo trước ngày thông xe',
      analogy:
        'Một kỹ sư Senior không đợi tới 20:00 mở bán mới biết hệ thống sập ở đâu: họ tính trước tải trọng (Little’s Law), lắp cầu dao ngắt mạch (Circuit Breaker), đặt hộp đen ghi vết (OTel + RED) và chạy thử nghiệm 5.000 RPS trước khi thông xe.',
    },
    howItWorks: [
      { step: 1, title: 'Modular Monolith', detail: 'Tách 4 module `catalog`, `inventory`, `orders`, `payments` và khóa ranh giới bằng `ApplicationModules.verify()`.' },
      { step: 2, title: 'Idempotent & Atomic Reserve', detail: 'Kiểm tra `Idempotency-Key` và trừ tồn kho bằng Atomic SQL UPDATE trong cùng DB transaction.' },
      { step: 3, title: 'Async Payment & Outbox', detail: 'Tách thanh toán bất đồng bộ (TTL 10 phút); ghi `OrderPaid` vào Outbox để không mất event.' },
      { step: 4, title: 'Resilience & Little’s Law', detail: 'Đặt Timeout + Circuit Breaker cho upstream; định cỡ HikariCP theo tải và độ trễ DB.' },
      { step: 5, title: 'Verify 10 NFR', detail: 'Chạy test đồng thời >= 200 threads, k6 load test, rolling restart và viết Pre-mortem.' },
    ],
    comparison: {
      title: 'Chiến lược chống Oversell & Outbox trong Flash-Sale',
      headers: ['Quyết định', 'Phương án chọn (Senior)', 'Phương án loại bỏ'],
      rows: [
        ['Trừ tồn kho', 'Atomic SQL UPDATE `WHERE available >= qty`', 'Đọc lên Java rồi trừ (`READ_COMMITTED` oversell)'],
        ['Thanh toán', 'Bất đồng bộ + giữ hàng TTL 10 phút', 'Gọi HTTP đồng bộ trong `@Transactional`'],
        ['Phát OrderPaid', 'Transactional Outbox + Idempotent Consumer', 'Gọi `kafkaTemplate.send()` trực tiếp trong TX'],
        ['Phân trang', 'Cursor / Keyset Pagination `(created_at, id)`', '`OFFSET` chậm và lệch trang khi có đơn mới'],
      ],
    },
    whenToUse: [
      'Dùng Atomic SQL UPDATE hoặc `@Version` cho hot-row flash-sale.',
      'Dùng `Idempotency-Key` lưu trong DB transaction cho mọi API tạo đơn/thanh toán.',
      'Dùng k6 + Prometheus + OTel để đo p95/p99 và kiểm chứng giả thuyết trước khi go-live.',
    ],
    whenNotToUse: [
      'Không giữ DB transaction mở trong lúc chờ Payment Gateway.',
      'Không đưa tuyên bố suông ("hệ thống chịu được 5000 RPS") mà không có số đo k6.',
      'Không bỏ qua Pre-mortem và ADR cho các quyết định trade-off lớn.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần code chạy đúng happy path là xong bài Capstone.',
        reality: 'Giá trị của Capstone nằm ở 10 NFR đo được, test đồng thời, xử lý lỗi cục bộ và Pre-mortem.',
      },
      {
        myth: 'Dùng Redis `DECR` là đủ thay cho database transaction.',
        reality: 'Nếu Redis và Postgres không đồng bộ hoặc Redis mất dữ liệu khi failover, tồn kho sẽ bị lệch.',
      },
      {
        myth: 'Thêm instance app luôn giúp hệ thống scale tuyến tính.',
        reality: 'Nếu DB connection pool hoặc hot-row lock là nút thắt, thêm pod chỉ làm DB chết nhanh hơn.',
      },
    ],
  },
};
