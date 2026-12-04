export default {
  'spring-boot:spring-java-platform-foundations': {
    mentalModel: {
      summary:
        'Toàn bộ phép màu của Spring Framework (DI, AOP, `@Transactional`, `SecurityContext`, `RestClient`) đều được xây trực tiếp trên 4 cơ chế cốt lõi của Java Platform: Reflection & `@Retention(RUNTIME)` để đọc metadata; Dynamic Proxy (JDK `Proxy` cho interface, CGLIB/ByteBuddy cho class) để chặn lời gọi; `ParameterizedTypeReference` để vượt qua Type Erasure; và `ThreadLocal` / `ScopedValue` để gắn context giao dịch & bảo mật vào luồng thực thi (hoặc Virtual Thread).',
      analogyTitle: 'Bộ khung xương và Hệ thần kinh của Spring',
      analogy:
        'Nếu Spring Boot là một chiếc xe tự lái hiện đại, thì Reflection là đôi mắt đọc biển báo (`@Service`, `@Transactional`), Dynamic Proxy là hệ thống phanh tự động chặn ở cửa, còn `ThreadLocal` là chiếc cặp hồ sơ gắn theo từng tài xế trên suốt chặng đường.',
    },
    howItWorks: [
      { step: 1, title: 'Annotation & Reflection', detail: 'Spring quét `@Retention(RetentionPolicy.RUNTIME)` lúc khởi động để dựng `BeanDefinition` và metadata AOP.' },
      { step: 2, title: 'Vượt qua Type Erasure', detail: '`ParameterizedTypeReference<T>` tạo anonymous subclass để giữ lại thông tin Generic trong bytecode.' },
      { step: 3, title: 'Dynamic Proxy', detail: 'JDK `Proxy.newProxyInstance()` bọc interface; CGLIB/ByteBuddy sinh subclass động khi không có interface.' },
      { step: 4, title: 'ThreadLocal & Cleanup', detail: '`TransactionSynchronizationManager` và `SecurityContextHolder` lưu state vào `ThreadLocal`; luôn phải `remove()` trong `finally`.' },
      { step: 5, title: 'Java 21 Virtual Threads', detail: 'Virtual Thread tự unmount khỏi Carrier Thread khi gặp I/O; thay `synchronized` bằng `ReentrantLock` để tránh Pinning.' },
    ],
    comparison: {
      title: 'JDK Dynamic Proxy vs CGLIB/ByteBuddy & ThreadLocal vs ScopedValue',
      headers: ['Tiêu chí', 'JDK Proxy / ThreadLocal', 'CGLIB / ScopedValue (Java 21+)'],
      rows: [
        ['Yêu cầu đối tượng', 'JDK Proxy bắt buộc có interface', 'CGLIB tạo subclass, không cần interface'],
        ['Giới hạn chặn method', 'Chỉ method trên interface', 'Không chặn được `final` hoặc `private`'],
        ['Quản lý vòng đời Context', 'ThreadLocal: mutable, dễ leak nếu quên `remove()`', 'ScopedValue: immutable, tự giải phóng khi thoát scope'],
        ['Chi phí Virtual Threads', 'ThreadLocal tốn RAM nếu tạo hàng triệu VT', 'ScopedValue cực nhẹ, thiết kế riêng cho Virtual Threads'],
      ],
    },
    whenToUse: [
      'Dùng `record` cho DTO/Config bất biến và `sealed interface` để mô hình hóa domain state.',
      'Dùng `ParameterizedTypeReference<List<T>>` khi gọi `RestClient` hoặc `WebClient` với kiểu Generic.',
      'Dùng `ReentrantLock` thay cho `synchronized` ở các đoạn code có blocking I/O trên Java 21.',
    ],
    whenNotToUse: [
      'Không quên `ThreadLocal.remove()` trong khối `finally` trên Tomcat/Jetty thread pool.',
      'Không gọi Reflection trong hot-path mỗi request; hãy cache metadata hoặc dùng Spring AOT.',
      'Không dùng `ThreadLocal` để cache buffer nặng trên hàng triệu Virtual Threads.',
    ],
    misconceptions: [
      {
        myth: '`List<Order>.class` có thể dùng trực tiếp để deserialize JSON trong Java.',
        reality: 'Type Erasure xóa kiểu Generic lúc biên dịch; phải dùng `ParameterizedTypeReference<List<Order>>`.',
      },
      {
        myth: 'Virtual Threads chạy nhanh hơn Platform Threads về tốc độ tính toán CPU.',
        reality: 'Virtual Threads chỉ tối ưu khả năng mở rộng I/O-bound bằng cách unmount khi chờ mạng/DB.',
      },
      {
        myth: 'Annotation `@Retention(CLASS)` vẫn đọc được bằng Reflection lúc runtime.',
        reality: 'Chỉ `@Retention(RetentionPolicy.RUNTIME)` mới tồn tại cho Reflection lúc chạy.',
      },
    ],
  },

  'spring-boot:spring-core-ioc-container': {
    mentalModel: {
      summary:
        'Spring IoC Container là bộ máy quản lý toàn bộ vòng đời và sự phụ thuộc (Dependency Injection) của các đối tượng (Bean) trong ứng dụng. Thay vì code nghiệp vụ tự `new` các dependency cứng nhắc, container đọc metadata (`@Component`, `@Bean`), giải quyết đồ thị phụ thuộc, chạy các `BeanPostProcessor` (nơi AOP Proxy được gắn vào) và quản lý scope (Singleton, Prototype, Request).',
      analogyTitle: 'Nhà máy lắp ráp tự động và Kho linh kiện trung tâm',
      analogy:
        'Hãy hình dung ApplicationContext như một nhà máy lắp ráp thông minh: bạn chỉ cần khai báo bản thiết kế (BeanDefinition) và yêu cầu linh kiện qua constructor. Nhà máy tự động chế tạo từng bộ phận theo đúng thứ tự, gắn thêm lớp vỏ bảo vệ (BeanPostProcessor/Proxy) rồi mới giao cho dây chuyền sử dụng.',
    },
    howItWorks: [
      { step: 1, title: 'Đọc BeanDefinition', detail: 'Quét `@ComponentScan` và `@Configuration` để thu thập metadata của các bean.' },
      { step: 2, title: 'BeanFactoryPostProcessor', detail: 'Cho phép chỉnh sửa BeanDefinition (như thay thế placeholder `${...}`) trước khi khởi tạo object.' },
      { step: 3, title: 'Khởi tạo & Inject Dependency', detail: 'Gọi constructor (Constructor Injection) và nối các bean phụ thuộc.' },
      { step: 4, title: 'Initialization & BeanPostProcessor', detail: 'Chạy `@PostConstruct` và `postProcessAfterInitialization` (nơi bọc AOP Proxy).' },
      { step: 5, title: 'Sẵn sàng & Hủy', detail: 'Bean nằm trong Singleton Pool phục vụ request; khi tắt app chạy `@PreDestroy`.' },
    ],
    comparison: {
      title: 'So sánh @Configuration Full Mode vs Lite Mode & Singleton vs Prototype',
      headers: ['Tiêu chí', 'Full Mode / Singleton', 'Lite Mode / Prototype'],
      rows: [
        ['Cơ chế tạo @Bean', 'CGLIB proxy chặn lời gọi nội bộ, trả về cùng instance', 'Gọi trực tiếp method tạo instance mới mỗi lần'],
        ['Chi phí khởi động', 'Tốn thêm chi phí tạo CGLIB subclass lúc startup', 'Nhẹ hơn nếu các @Bean không gọi chéo nhau'],
        ['Vòng đời Bean', 'Singleton: 1 instance/context, Spring quản lý @PreDestroy', 'Prototype: tạo mới mỗi lần getBean(), Spring không gọi @PreDestroy'],
        ['Null Safety (Spring 7)', 'Chuẩn hóa theo JSpecify @NullMarked / @Nullable', 'Tránh NPE ngay từ lúc biên dịch'],
      ],
    },
    whenToUse: [
      'Luôn dùng Constructor Injection cho các dependency bắt buộc để đảm bảo bất biến và dễ unit test.',
      'Dùng `ObjectProvider<T>` khi cần lấy bean Prototype hoặc bean tùy chọn bên trong Singleton.',
      'Dùng `@TransactionalEventListener(AFTER_COMMIT)` để phát sự kiện sau khi DB commit thành công.',
    ],
    whenNotToUse: [
      'Không dùng Field Injection (`@Autowired` trên field) vì che giấu sự phụ thuộc và khó test.',
      'Không gọi logic AOP (`@Transactional`, `@Async`) bên trong `@PostConstruct`.',
      'Không giữ `proxyBeanMethods = true` nếu các `@Bean` trong `@Configuration` không gọi chéo nhau.',
    ],
    misconceptions: [
      {
        myth: 'Inject Prototype bean vào Singleton sẽ tự động tạo instance mới ở mỗi request.',
        reality: 'Singleton chỉ inject dependency đúng 1 lần lúc khởi tạo; phải dùng `ObjectProvider<T>` hoặc Scoped Proxy.',
      },
      {
        myth: 'Circular dependency luôn giải quyết được bằng Spring.',
        reality: 'Constructor injection circular dependency sẽ làm sập app ngay lúc startup; đó là dấu hiệu thiết kế cần tách module.',
      },
      {
        myth: '`@EventListener` mặc định chạy bất đồng bộ ở thread khác.',
        reality: 'Mặc định `@EventListener` chạy đồng bộ trong cùng thread của publisher trừ khi gắn thêm `@Async`.',
      },
    ],
  },

  'spring-boot:spring-aop-proxies': {
    mentalModel: {
      summary:
        'Spring AOP hoạt động bằng cách bọc Bean thật trong một Dynamic Proxy (CGLIB subclass hoặc JDK interface proxy). Mọi lời gọi từ bên ngoài đi qua Proxy -> chuỗi Advisor theo thứ tự `@Order` -> Target Bean. Lời gọi nội bộ qua `this.method()` bỏ qua Proxy hoàn toàn.',
      analogyTitle: 'Cô lễ tân đứng trước cửa phòng chuyên gia',
      analogy:
        'Proxy giống như cô lễ tân kiểm soát vé vào cửa (mở transaction, ghi log, retry). Khách từ ngoài vào đều phải qua lễ tân; nhưng nếu chuyên gia tự gọi nội bộ cho chính mình (`this.method()`) thì không qua cửa lễ tân nên mọi quy trình kiểm soát bị bỏ qua.',
    },
    howItWorks: [
      { step: 1, title: 'Tìm Pointcut khớp', detail: '`AbstractAutoProxyCreator` kiểm tra bean có khớp `@Transactional`, `@Async`, `@Aspect` không.' },
      { step: 2, title: 'Tạo Proxy', detail: 'Spring Boot mặc định tạo CGLIB subclass proxy (`proxyTargetClass = true`).' },
      { step: 3, title: 'Sắp xếp Advisor', detail: 'Các Advisor được sắp xếp theo `@Order` (số nhỏ nằm vòng ngoài).' },
      { step: 4, title: 'Chặn lời gọi', detail: 'Proxy chạy `Before` / `Around` advice rồi ủy quyền vào target method.' },
      { step: 5, title: 'Hoàn tất Advice', detail: 'Chạy `After` / `AfterReturning` / `AfterThrowing` khi target trả về hoặc ném lỗi.' },
    ],
    comparison: {
      title: 'JDK Dynamic Proxy vs CGLIB Subclass Proxy',
      headers: ['Tiêu chí', 'JDK Dynamic Proxy', 'CGLIB Proxy (Mặc định Boot)'],
      rows: [
        ['Yêu cầu Interface', 'Bắt buộc target implement ít nhất 1 interface', 'Không cần interface, tạo subclass động'],
        ['Giới hạn', 'Chỉ proxy được các method khai báo trên interface', 'Không proxy được class `final` hoặc method `final`/`private`'],
        ['Self-Invocation', 'Bị bypass khi gọi `this.method()`', 'Bị bypass khi gọi `this.method()`'],
        ['Thứ tự nhiều Advisor', 'Điều khiển bằng `@Order` (nhỏ hơn nằm vòng ngoài)', 'Điều khiển bằng `@Order` (Onion model)'],
      ],
    },
    whenToUse: [
      'Dùng AOP cho cross-cutting concerns: Transaction, Security, Metrics, Audit Logging, Retry.',
      'Tách method cần AOP sang `@Service` riêng để tránh self-invocation.',
      'Đặt `@Order` rõ ràng khi kết hợp `@Retryable` (ngoài) và `@Transactional` (trong).',
    ],
    whenNotToUse: [
      'Không gắn AOP annotation lên method `private`, `static` hoặc `final`.',
      'Không dùng Spring AOP để chặn object tạo bằng `new` (cần AspectJ weaving).',
      'Không lạm dụng `AopContext.currentProxy()` khi có thể tách Service sạch hơn.',
    ],
    misconceptions: [
      {
        myth: 'Gắn `@Transactional` lên method `private` vẫn chạy bình thường.',
        reality: 'CGLIB không thể override method `private` nên annotation bị bỏ qua âm thầm.',
      },
      {
        myth: 'Thứ tự các annotation `@Retryable` và `@Transactional` trên cùng 1 method không quan trọng.',
        reality: 'Nếu Transaction bọc ngoài Retry, lần retry thứ 2 có thể chạy trên transaction đã bị đánh dấu rollback-only.',
      },
      {
        myth: 'Spring AOP sửa bytecode của class gốc ngay lúc biên dịch.',
        reality: 'Mặc định Spring AOP tạo Dynamic Proxy lúc runtime, không phải AspectJ compile-time weaving.',
      },
    ],
  },

  'spring-boot:spring-boot-mechanics': {
    mentalModel: {
      summary:
        'Spring Boot loại bỏ cấu hình boilerplate bằng 3 cơ chế: Starter + BOM (đồng bộ version thư viện), Auto-Configuration (đọc `AutoConfiguration.imports` và lọc qua `@Conditional`), và Externalized Configuration (`@ConfigurationProperties` + `@Validated`).',
      analogyTitle: 'Bộ lắp ráp xe hơi tiêu chuẩn kèm tùy chọn nâng cấp',
      analogy:
        'Spring Boot giống như việc mua xe lắp sẵn đầy đủ động cơ, phanh, đèn (Auto-Configuration). Nếu bạn không tự lắp phanh riêng, xe dùng phanh chuẩn (`@ConditionalOnMissingBean`); nếu bạn gắn phanh độ của mình, hệ thống tự nhường chỗ.',
    },
    howItWorks: [
      { step: 1, title: 'Nạp Environment', detail: 'Đọc CLI args, Env vars, `application-{profile}.yml`, `application.yml` theo thứ tự ưu tiên.' },
      { step: 2, title: 'Đọc AutoConfiguration.imports', detail: '`AutoConfigurationImportSelector` nạp danh sách các class cấu hình tự động.' },
      { step: 3, title: 'Đánh giá @Conditional', detail: 'Kiểm tra `@ConditionalOnClass`, `@ConditionalOnProperty`, `@ConditionalOnMissingBean`.' },
      { step: 4, title: 'Bind @ConfigurationProperties', detail: 'Ánh xạ cấu hình vào Java record/class và kiểm tra `@Validated` ngay lúc startup.' },
      { step: 5, title: 'Runners & Ready', detail: 'Chạy `ApplicationRunner` / `CommandLineRunner` và phát `ApplicationReadyEvent`.' },
    ],
    comparison: {
      title: '@ConfigurationProperties vs @Value',
      headers: ['Tiêu chí', '@ConfigurationProperties', '@Value'],
      rows: [
        ['Cấu trúc', 'Gom nhóm theo prefix vào object/record bất biến', 'Rải rác từng field riêng lẻ'],
        ['Validation', 'Hỗ trợ `@Validated` (JSR-380) fail-fast lúc startup', 'Không tự validate nhóm phức tạp'],
        ['Relaxed Binding', 'Tự map `APP_TIMEOUT_MS` -> `app.timeoutMs`', 'Phải khớp chính xác key'],
        ['Đóng gói Docker', 'Layered JAR tách dependencies giúp cache build nhanh', 'Fat JAR đơn làm mỗi lần deploy phải push lại hàng chục MB'],
      ],
    },
    whenToUse: [
      'Dùng `@ConfigurationProperties` + `@Validated` trên Java `record` cho mọi cấu hình nghiệp vụ.',
      'Dùng `@ConditionalOnMissingBean` khi viết thư viện/starter nội bộ.',
      'Dùng Layered JAR + Structured Logging (`ecs`/`logstash`) khi chạy trên Kubernetes.',
    ],
    whenNotToUse: [
      'Không tự ghi đè version Jackson/Netty/Hibernate trừ khi có lý do tương thích rõ ràng.',
      'Không commit secrets vào `application.yml`; hãy truyền qua Environment Variables hoặc Secret Manager.',
      'Không bật `debug=true` trên môi trường production vì log khởi động rất dài.',
    ],
    misconceptions: [
      {
        myth: 'Spring Boot quét toàn bộ classpath để tự đoán mọi bean.',
        reality: 'Nó chỉ đọc danh sách cố định trong `AutoConfiguration.imports` và đánh giá điều kiện `@Conditional`.',
      },
      {
        myth: 'Cấu hình trong `application.yml` luôn ghi đè biến môi trường.',
        reality: 'Biến môi trường và CLI arguments có độ ưu tiên cao hơn `application.yml`.',
      },
      {
        myth: 'Jackson 3 trong Boot 4 vẫn dùng package `com.fasterxml.jackson.*`.',
        reality: 'Jackson 3 chuyển sang package `tools.jackson.*` với `JsonMapper` bất biến.',
      },
    ],
  },

  'spring-boot:spring-web-mvc-http-clients': {
    mentalModel: {
      summary:
        'Mọi HTTP request trong Spring MVC đi qua `Servlet Filter` -> `DispatcherServlet` -> `HandlerInterceptor` -> `Controller` (validate DTO bằng `@Valid`) -> `@RestControllerAdvice` (chuẩn hóa lỗi RFC 9457 `ProblemDetail`). Khi gọi ra ngoài bằng `RestClient` / `@HttpExchange`, bắt buộc cấu hình timeout và chống SSRF.',
      analogyTitle: 'Trạm kiểm soát sân bay nhiều lớp',
      analogy:
        'Servlet Filter là cổng an ninh ngoài cùng (CORS, Auth); DispatcherServlet là quầy điều phối; Interceptor là kiểm tra vé trước khi lên máy bay (Controller); và RestControllerAdvice là bộ phận xử lý sự cố trả về biên bản chuẩn (ProblemDetail).',
    },
    howItWorks: [
      { step: 1, title: 'Servlet Filter Chain', detail: 'Xử lý CORS, Security, Request Logging trước khi vào Spring MVC.' },
      { step: 2, title: 'DispatcherServlet & Mapping', detail: 'Tìm `@RestController` method khớp URL/HTTP Method.' },
      { step: 3, title: 'Interceptor & @Valid', detail: 'Chạy `preHandle()`, parse JSON sang DTO record và validate `@Valid`.' },
      { step: 4, title: 'Controller & RestClient', detail: 'Thực thi nghiệp vụ; gọi partner qua `RestClient` có connect/read timeout.' },
      { step: 5, title: 'ProblemDetail Advice', detail: 'Bắt exception tập trung tại `@RestControllerAdvice` trả về RFC 9457.' },
    ],
    comparison: {
      title: 'RestClient vs WebClient vs RestTemplate',
      headers: ['Tiêu chí', 'RestClient (Spring 6.1+)', 'WebClient (WebFlux)'],
      rows: [
        ['Mô hình thực thi', 'Đồng bộ (tối ưu với Java 21 Virtual Threads)', 'Non-blocking reactive (Project Reactor)'],
        ['API Style', 'Fluent API hiện đại (thay thế RestTemplate)', 'Fluent API trả về Mono/Flux'],
        ['Phù hợp', 'Đa số ứng dụng Spring MVC & Virtual Threads', 'Ứng dụng WebFlux hoặc streaming/Gateway'],
        ['Streaming / SSE', 'Hỗ trợ `SseEmitter` & `StreamingResponseBody`', 'Hỗ trợ `Flux<ServerSentEvent>` native'],
      ],
    },
    whenToUse: [
      'Dùng `RestClient` + `SimpleClientHttpRequestFactory` (hoặc JDK `HttpClient`) với timeout rõ ràng.',
      'Dùng `ProblemDetail` (RFC 9457) để chuẩn hóa toàn bộ lỗi API.',
      'Dùng Java `record` làm DTO kết hợp `@Valid` ở Controller.',
    ],
    whenNotToUse: [
      'Không bind trực tiếp JPA `@Entity` vào `@RequestBody`.',
      'Không gọi HTTP tới URL do user nhập mà chưa chặn IP nội bộ (SSRF).',
      'Không để lộ stacktrace hoặc tên bảng SQL trong `ProblemDetail.detail` trên production.',
    ],
    misconceptions: [
      {
        myth: '`RestClient.create()` mặc định đã có timeout an toàn.',
        reality: 'Timeout mặc định phụ thuộc JDK/client bên dưới và có thể treo rất lâu; luôn phải set `connectTimeout` và `readTimeout`.',
      },
      {
        myth: 'Kiểm tra `url.startsWith("https://")` là đủ để chống SSRF.',
        reality: 'Attacker có thể dùng domain trỏ DNS về `127.0.0.1` hoặc `169.254.169.254`; phải kiểm tra IP sau khi resolve DNS.',
      },
      {
        myth: 'Servlet Filter và HandlerInterceptor là giống nhau.',
        reality: 'Filter chạy ở tầng Servlet container ngoài DispatcherServlet, còn Interceptor chạy bên trong Spring MVC và biết được HandlerMethod.',
      },
    ],
  },

  'spring-boot:spring-data-transactions-jpa': {
    mentalModel: {
      summary:
        'Spring `@Transactional` quản lý ranh giới giao dịch DB, còn JPA `EntityManager` quản lý Persistence Context (L1 Cache + Dirty Checking). Để tránh Lost Update khi ghi đồng thời ở `READ_COMMITTED`, phải dùng Atomic SQL, `@Version` (Optimistic Lock) hoặc `PESSIMISTIC_WRITE`.',
      analogyTitle: 'Bản nháp trên bàn làm việc và Khóa phiên bản hồ sơ',
      analogy:
        'Persistence Context giống như bản nháp đặt trên bàn: mọi sửa đổi trên entity được ghi nhận và chỉ gửi xuống DB khi flush/commit. `@Version` giống như số phiên bản trên hợp đồng: nếu có người khác đã sửa và tăng số phiên bản trước bạn, hệ thống từ chối ghi đè.',
    },
    howItWorks: [
      { step: 1, title: 'Mở Transaction', detail: 'Proxy lấy connection từ HikariCP, đặt `autoCommit=false`.' },
      { step: 2, title: 'Persistence Context (L1)', detail: 'Entity load lên được lưu snapshot trong L1 Cache.' },
      { step: 3, title: 'Dirty Checking', detail: 'Khi flush, Hibernate so sánh field hiện tại với snapshot để sinh `UPDATE`.' },
      { step: 4, title: 'Locking Check', detail: 'Nếu có `@Version`, câu SQL kèm `WHERE version = ?`; nếu 0 dòng bị ảnh hưởng -> ném `OptimisticLockingFailureException`.' },
      { step: 5, title: 'Commit & Release', detail: 'Commit xuống DB và trả connection về HikariCP.' },
    ],
    comparison: {
      title: 'Optimistic Locking (@Version) vs Pessimistic Locking (FOR UPDATE)',
      headers: ['Tiêu chí', 'Optimistic (@Version)', 'Pessimistic (PESSIMISTIC_WRITE)'],
      rows: [
        ['Cơ chế', 'Không khóa DB khi đọc; kiểm tra version lúc UPDATE', 'Khóa dòng trong DB bằng `SELECT ... FOR UPDATE`'],
        ['Hiệu năng', 'Cao khi ít xung đột (low contention)', 'Tránh retry nhưng dễ gây chờ lock/deadlock khi tải cao'],
        ['Xử lý khi đụng độ', 'App bắt `OptimisticLockingFailureException` và retry', 'Transaction sau phải chờ transaction trước commit'],
        ['Báo cáo / Bulk SQL', 'Dùng `JdbcClient` hoặc DTO Projection', 'Tránh load cả JPA Entity graph'],
      ],
    },
    whenToUse: [
      'Tắt `spring.jpa.open-in-view=false` trên mọi dự án production.',
      'Dùng `@Transactional(readOnly = true)` cho các truy vấn chỉ đọc.',
      'Dùng Flyway để quản lý schema migration theo version và Expand-Contract khi đổi cột.',
    ],
    whenNotToUse: [
      'Không dùng `GenerationType.IDENTITY` nếu cần JDBC batch insert.',
      'Không để `ddl-auto=update` trên production.',
      'Không dùng `@Id` tự sinh làm cơ sở cho `equals()`/`hashCode()` của JPA Entity.',
    ],
    misconceptions: [
      {
        myth: '`@Transactional` mặc định chống được Lost Update giữa 2 request đồng thời.',
        reality: 'Ở mức `READ_COMMITTED`, 2 transaction vẫn có thể đọc cùng giá trị cũ và ghi đè nhau nếu thiếu `@Version` hoặc `FOR UPDATE`.',
      },
      {
        myth: 'JPA L1 Cache giúp tiết kiệm RAM khi xử lý batch 100.000 dòng.',
        reality: 'Ngược lại, L1 Cache giữ toàn bộ 100.000 entity trong Heap nếu bạn không gọi `flush()` và `clear()` định kỳ.',
      },
      {
        myth: 'Bật `open-in-view=true` là vô hại.',
        reality: 'OSIV giữ DB connection suốt quá trình render JSON ở Controller, dễ làm cạn HikariCP pool khi traffic tăng.',
      },
    ],
  },

  'spring-boot:spring-testing-mastery': {
    mentalModel: {
      summary:
        'Chiến lược test Spring hiệu quả tuân theo Test Pyramid: Unit Test thuần Java cho domain logic, Slice Test (`@WebMvcTest`, `@DataJpaTest`) cho từng tầng, và `@SpringBootTest` + Testcontainers (`@ServiceConnection`) với Postgres/Kafka thật. Giữ cấu hình test đồng nhất để tận dụng Spring TestContext Caching.',
      analogyTitle: 'Kiểm tra từng linh kiện trước khi chạy thử xe trên đường thật',
      analogy:
        'Unit test là kiểm tra từng con ốc; Slice test là thử riêng hệ thống phanh hoặc động cơ; Testcontainers là chạy thử xe trên đường nhựa thật (Postgres thật) thay vì đường giả lập (H2).',
    },
    howItWorks: [
      { step: 1, title: 'Unit Test (JUnit 5 + Mockito)', detail: 'Test domain/service thuần Java không nạp Spring Context (< 10ms).' },
      { step: 2, title: 'Slice Test', detail: '`@WebMvcTest` với `MockMvcTester` test validation/serialization; `@DataJpaTest` test query.' },
      { step: 3, title: 'Testcontainers @ServiceConnection', detail: 'Spring Boot tự khởi tạo Postgres/Redis container và inject connection.' },
      { step: 4, title: 'Context Caching', detail: 'Các test dùng chung cấu hình/mocks tái sử dụng cùng ApplicationContext.' },
      { step: 5, title: 'ArchUnit', detail: 'Kiểm tra tự động ranh giới kiến trúc giữa các package trong CI.' },
    ],
    comparison: {
      title: 'Testcontainers (Postgres thật) vs H2 In-Memory',
      headers: ['Tiêu chí', 'Testcontainers + @ServiceConnection', 'H2 In-Memory'],
      rows: [
        ['Độ chính xác SQL/Locking', '100% giống production (JSONB, Flyway, FOR UPDATE)', 'Khác cú pháp và hành vi locking'],
        ['Tốc độ khởi động', 'Vài giây (có thể reuse container)', 'Rất nhanh (< 1 giây)'],
        ['Độ tin cậy CI', 'Cao, bắt được lỗi migration thật', 'Dễ pass giả trên test nhưng lỗi trên prod'],
        ['Async & HTTP Mock', 'Dùng Awaitility + WireMock + Clock injection', 'Tránh `Thread.sleep()` gây flaky test'],
      ],
    },
    whenToUse: [
      'Dùng `@ServiceConnection` cho Postgres, Redis, Kafka trong integration test.',
      'Dùng `BaseIntegrationTest` chung để tối đa hóa TestContext cache hit.',
      'Dùng Awaitility cho async assertion và ArchUnit để khóa ranh giới kiến trúc.',
    ],
    whenNotToUse: [
      'Không gắn `@Transactional` lên `@SpringBootTest(webEnvironment = RANDOM_PORT)`.',
      'Không lạm dụng `@DirtiesContext` làm chậm CI.',
      'Không dùng `Thread.sleep()` trong test bất đồng bộ.',
    ],
    misconceptions: [
      {
        myth: 'Mọi test trong Spring đều nên dùng `@SpringBootTest`.',
        reality: 'Nạp toàn bộ context cho unit test làm CI chậm gấp 10-50 lần; hãy ưu tiên Unit Test và Slice Test.',
      },
      {
        myth: 'H2 với `MODE=PostgreSQL` giống hệt PostgreSQL thật.',
        reality: 'Vẫn có nhiều khác biệt về kiểu dữ liệu, index và transaction isolation.',
      },
      {
        myth: 'Test luôn XANH là test tốt.',
        reality: 'Theo Mutation Thinking, một test tốt phải ĐỎ khi bạn cố tình sửa logic chính thành sai.',
      },
    ],
  },

  'spring-boot:spring-security-deep-dive': {
    mentalModel: {
      summary:
        'Spring Security hoạt động ở tầng Servlet Filter thông qua `FilterChainProxy` điều phối tới các `SecurityFilterChain`. Sau khi xác thực (AuthN) và lưu `Authentication` vào `SecurityContextHolder` (ThreadLocal), hệ thống kiểm tra phân quyền (AuthZ) ở cả tầng URL (`authorizeHttpRequests`) lẫn tầng Method (`@PreAuthorize`) để chống IDOR/BOLA.',
      analogyTitle: 'Hệ thống thẻ từ tòa nhà và Kiểm tra quyền sở hữu phòng',
      analogy:
        '`authorizeHttpRequests` giống như bảo vệ sảnh kiểm tra bạn có thẻ nhân viên không; còn `@PreAuthorize` giống như khóa cửa từng phòng đảm bảo bạn chỉ mở được phòng của chính mình (chống IDOR).',
    },
    howItWorks: [
      { step: 1, title: 'DelegatingFilterProxy -> FilterChainProxy', detail: 'Chuyển request từ Servlet container vào chuỗi filter của Spring Security.' },
      { step: 2, title: 'AuthenticationFilter', detail: 'Verify JWT/Session/Passkey và tạo đối tượng `Authentication`.' },
      { step: 3, title: 'SecurityContextHolder', detail: 'Lưu `Authentication` vào `ThreadLocal` của request thread hiện tại.' },
      { step: 4, title: 'AuthorizationFilter', detail: 'Kiểm tra rule URL (`requestMatchers`, `.anyRequest().authenticated()`).' },
      { step: 5, title: 'Method Security (@PreAuthorize)', detail: 'Kiểm tra quyền sở hữu đối tượng (Object-level AuthZ) trước khi vào service.' },
    ],
    comparison: {
      title: 'Stateless JWT API vs Stateful Session Cookie',
      headers: ['Tiêu chí', 'Stateless JWT (OAuth2 Resource Server)', 'Stateful Session Cookie'],
      rows: [
        ['SessionCreationPolicy', 'STATELESS (không tạo HttpSession)', 'IF_REQUIRED'],
        ['CSRF Protection', 'Có thể tắt nếu chỉ dùng Authorization Bearer header', 'Bắt buộc bật CSRF token'],
        ['Thu hồi quyền (Revoke)', 'Khó revoke ngay lập tức trước khi JWT hết hạn', 'Xóa session trên Redis là có hiệu lực ngay'],
        ['Actuator Security', 'Tách `@Order(1) SecurityFilterChain` riêng cho `/actuator/**`', 'Không mở `/actuator/**` ra public'],
      ],
    },
    whenToUse: [
      'Luôn kết thúc `authorizeHttpRequests` bằng `.anyRequest().authenticated()`.',
      'Dùng `@EnableMethodSecurity` + `@PreAuthorize` (hoặc filter `owner_id` trong SQL) để chống IDOR.',
      'Dùng `DelegatingSecurityContextAsyncTaskExecutor` khi có `@Async`.',
    ],
    whenNotToUse: [
      'Không tự parse/verify JWT bằng thư viện lạ khi đã có `oauth2ResourceServer().jwt()`.',
      'Không tắt CSRF nếu ứng dụng dùng Cookie để xác thực.',
      'Không cấu hình CORS `*` đi kèm `allowCredentials = true`.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần cấu hình `authenticated()` trên `/api/orders/{id}` là đã an toàn.',
        reality: 'Nếu không kiểm tra `order.ownerId == currentUser.id`, bất kỳ user nào đăng nhập cũng xem được đơn của người khác (IDOR).',
      },
      {
        myth: 'SecurityContext tự động có sẵn trong `@Async` thread.',
        reality: 'Vì dùng ThreadLocal, phải bọc Executor bằng `DelegatingSecurityContextAsyncTaskExecutor`.',
      },
      {
        myth: 'Spring Security chạy bên trong Spring MVC Controller.',
        reality: 'Nó chạy ở tầng Servlet Filter (`FilterChainProxy`) trước khi request chạm tới `DispatcherServlet`.',
      },
    ],
  },
};
