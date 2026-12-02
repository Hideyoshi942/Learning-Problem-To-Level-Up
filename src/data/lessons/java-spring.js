export default {
  'backend:jvm-gc-virtual-threads': {
    mentalModel: {
      summary:
        'JVM quản lý bộ nhớ tách biệt giữa vùng chia sẻ (Heap cho object, Metaspace cho class metadata) và vùng riêng của từng luồng (Stack lưu frame gọi hàm). Garbage Collector (GC) giải phóng Heap bằng cách phân loại tuổi thọ object (Young/Old Generation) để thu gom nhanh các object ngắn hạn trước khi chạm tới vùng sống lâu. Với sự ra đời của Virtual Threads (Project Loom), JVM tách rời khái niệm luồng logic (Virtual Thread) khỏi luồng hệ điều hành (Platform/Carrier Thread), cho phép hàng triệu tác vụ I/O đồng thời chạy trên một nhóm nhỏ Carrier Thread mà không tốn hàng megabyte Stack cho mỗi luồng.',
      analogyTitle: 'Bãi đỗ xe phân khu và Đội phục vụ bàn linh hoạt',
      analogy:
        'Hãy hình dung Heap như một bãi đỗ xe hai khu: khu đỗ ngắn hạn (Young Gen) dành cho khách ghé mua đồ rồi đi ngay, và khu dài hạn (Old Gen) cho nhân viên làm cả ngày; nhân viên dọn bãi (GC) chỉ cần quét nhanh khu ngắn hạn mà không phải kiểm tra toàn bộ bãi. Trong khi đó, Platform Thread giống như việc mỗi thực khách phải có một nhân viên phục vụ đứng chầu trực suốt bữa ăn, kể cả lúc khách đang chờ bếp nấu (I/O blocking). Virtual Thread biến nhân viên thành đội phục vụ linh hoạt (Carrier Thread): hễ khách đang chờ món, nhân viên lập tức unmount để phục vụ bàn khác và mount lại ngay khi món ra.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân bổ bộ nhớ và Heap Generations',
        detail:
          'Object mới được cấp phát vào vùng Eden thuộc Young Generation. Các biến cục bộ và tham chiếu nằm trên Thread Stack, còn định nghĩa class và bytecode nằm ở Metaspace (native memory ngoài Heap).',
      },
      {
        step: 2,
        title: 'Thu gom rác theo thế hệ (Minor GC & Mixed/Major GC)',
        detail:
          'Khi Eden đầy, Minor GC quét nhanh các object còn sống, chép sang Survivor (S0/S1) và tăng tuổi (age). Object sống sót qua nhiều chu kỳ được promote lên Old Generation; G1GC chia Heap thành nhiều region để thu gom từng phần, còn ZGC dùng colored pointers và load barriers để thực hiện gần như toàn bộ pha đánh dấu/di chuyển đồng thời với pause dưới 1ms.',
      },
      {
        step: 3,
        title: 'Khởi tạo Virtual Thread trên JVM',
        detail:
          'Virtual Thread là một instance nhẹ trong Heap (chỉ vài trăm byte ban đầu) được quản lý bởi JVM thay vì OS kernel. Stack của nó là stack chunk co giãn động trên Heap thay vì cấp phát cố định ~1MB như Platform Thread.',
      },
      {
        step: 4,
        title: 'Mounting và Unmounting trên Carrier Thread',
        detail:
          'ForkJoinPool mặc định cung cấp các Carrier Thread (số lượng bằng số CPU core). Khi Virtual Thread chạy code CPU, nó mount lên một Carrier Thread; khi gặp thao tác blocking I/O (như Socket read, JDBC/HTTP call hỗ trợ Loom), JVM lưu stack chunk vào Heap và unmount Virtual Thread để Carrier Thread rảnh tay chạy Virtual Thread khác.',
      },
      {
        step: 5,
        title: 'Tránh Pinning để giữ thông lượng cao',
        detail:
          'Nếu Virtual Thread gọi I/O blocking bên trong khối synchronized (trước Java 24) hoặc gọi native method (JNI), nó bị ghim (pinned) vào Carrier Thread và không thể unmount, làm giảm thông lượng. Dùng ReentrantLock thay cho synchronized ở các đoạn có I/O giúp tránh pinning.',
      },
    ],
    comparison: {
      title: 'So sánh G1GC vs ZGC và Platform Thread vs Virtual Thread',
      headers: ['Tiêu chí', 'G1GC / Platform Thread', 'ZGC / Virtual Thread'],
      rows: [
        [
          'Mục tiêu tối ưu của GC',
          'G1GC: Cân bằng giữa throughput và pause time (mục tiêu mặc định ~200ms)',
          'ZGC: Ultra-low latency, pause time < 1ms bất kể kích thước Heap (từ vài GB đến TB)',
        ],
        [
          'Chi phí CPU & Memory của GC',
          'G1GC: Overhead thấp hơn, phù hợp Heap vừa và nhỏ',
          'ZGC (Generational): Tốn thêm băng thông CPU cho load barriers và bộ nhớ metadata nhưng loại bỏ spike độ trễ',
        ],
        [
          'Chi phí tạo và chuyển ngữ cảnh Thread',
          'Platform Thread: ~1MB stack cố định, OS kernel context switch tốn kém, giới hạn vài nghìn luồng',
          'Virtual Thread: Vài trăm byte ban đầu trên Heap, JVM user-mode scheduling, hỗ trợ hàng triệu luồng',
        ],
        [
          'Bài toán phù hợp',
          'Platform Thread: Tác vụ CPU-bound thuần túy (mã hóa, xử lý ảnh, tính toán ma trận)',
          'Virtual Thread: Tác vụ I/O-bound đồng thời cao (gọi REST API, query DB, microservice gateway)',
        ],
      ],
    },
    whenToUse: [
      'Dùng Virtual Threads cho các dịch vụ I/O-bound (Spring MVC, Tomcat/Jetty với virtual threads enabled) cần xử lý hàng chục nghìn kết nối đồng thời theo mô hình thread-per-request dễ đọc, dễ debug.',
      'Dùng ZGC (đặc biệt Generational ZGC từ Java 21+) cho hệ thống nhạy cảm với tail latency (p99/p99.9) như giao dịch tài chính, real-time bidding, hoặc Heap lớn (> 16GB).',
      'Dùng G1GC làm mặc định an toàn cho đa số ứng dụng doanh nghiệp cần cân bằng giữa thông lượng (throughput) và độ trễ chấp nhận được.',
      'Dùng Platform Thread Pool giới hạn (bằng số CPU core) cho các tác vụ CPU-intensive để tránh tranh chấp CPU.',
    ],
    whenNotToUse: [
      'Không dùng Virtual Threads để tăng tốc tác vụ CPU-bound vì số lượng Carrier Thread vẫn bị giới hạn bởi số lõi CPU vật lý.',
      'Không tạo thread pool để "tái sử dụng" Virtual Threads — Virtual Thread rẻ đến mức nên tạo mới cho mỗi tác vụ và hủy sau khi xong.',
      'Không dùng ThreadLocal để cache các object nặng (như buffer lớn) trên hàng triệu Virtual Threads vì dễ gây OOM; hãy ưu tiên ScopedValue.',
      'Không chuyển sang ZGC khi Heap quá nhỏ (< 1-2GB) hoặc hệ thống bị giới hạn CPU nghiêm ngặt mà không cần pause dưới 1ms.',
    ],
    misconceptions: [
      {
        myth: 'Virtual Threads chạy nhanh hơn Platform Threads về mặt tốc độ tính toán CPU.',
        reality:
          'Virtual Threads không làm CPU chạy nhanh hơn; chúng chỉ loại bỏ lãng phí khi luồng bị block bởi I/O, giúp tăng khả năng mở rộng (concurrency) và thông lượng (throughput) của hệ thống I/O-bound.',
      },
      {
        myth: 'Tăng kích thước Heap thật lớn sẽ giúp GC chạy ít hơn và ứng dụng mượt hơn.',
        reality:
          'Heap quá lớn với GC không phù hợp (như G1GC/Parallel) có thể dẫn đến các đợt Full GC hoặc Mixed GC kéo dài hàng giây; cần chọn GC phù hợp (như ZGC) và đo lường tỷ lệ sống của object.',
      },
      {
        myth: 'Metaspace nằm trong Heap nên cần chỉnh -Xmx để tránh OutOfMemoryError: Metaspace.',
        reality:
          'Metaspace nằm ở native memory ngoài Heap; để giới hạn hoặc điều chỉnh nó phải dùng -XX:MaxMetaspaceSize và kiểm tra rò rỉ ClassLoader (như tạo proxy động quá mức).',
      },
    ],
    diagram: {
      title: 'JVM Virtual Threads & Bộ nhớ Heap/GC',
      nodes: [
        { id: 'vt', label: 'Virtual Threads', desc: 'Hàng triệu luồng nhẹ trên JVM', layer: 'concurrency' },
        { id: 'fjp', label: 'ForkJoinPool Carriers', desc: 'Số lượng bằng CPU cores', layer: 'concurrency' },
        { id: 'eden', label: 'Heap: Young / Eden', desc: 'Cấp phát object ngắn hạn', layer: 'memory' },
        { id: 'old', label: 'Heap: Old Generation', desc: 'Object sống lâu sau nhiều GC', layer: 'memory' },
        { id: 'gc', label: 'G1GC / ZGC', desc: 'Thu gom rác độ trễ thấp', layer: 'gc' },
      ],
      flows: [
        ['vt', 'fjp', 'Mount / Unmount khi I/O'],
        ['fjp', 'eden', 'Allocate Objects'],
        ['eden', 'old', 'Promote'],
        ['old', 'gc', 'Concurrent Mark & Sweep'],
      ],
    },
  },

  'backend:spring-ioc-aop-transactions': {
    mentalModel: {
      summary:
        'Spring IoC Container quản lý toàn bộ vòng đời của Bean từ khởi tạo, inject dependency, chạy BeanPostProcessor cho đến hủy. Khi một Bean có annotation AOP như @Transactional hoặc @Async, Spring không trả về instance gốc mà bọc nó trong một CGLIB Proxy (subclass động) để chèn logic cắt ngang (cross-cutting) trước và sau lời gọi hàm. Với @Transactional, TransactionInterceptor mở kết nối DB, tắt auto-commit và gắn kết nối đó vào ThreadLocal của luồng hiện tại để mọi repository chạy chung một transaction.',
      analogyTitle: 'Lễ tân đại diện và Thư mục hồ sơ gắn theo bàn',
      analogy:
        'Hãy coi Bean gốc là một chuyên gia ngồi trong phòng, còn CGLIB Proxy là cô lễ tân đứng ở cửa. Mọi khách bên ngoài (caller) đều phải đi qua cô lễ tân để được ghi nhận giờ vào, mở hồ sơ giao dịch (Transaction) và đóng hồ sơ khi ra; nhưng nếu chuyên gia tự gọi điện nội bộ cho chính mình (self-invocation) thì cuộc gọi không đi qua cô lễ tân nên không có hồ sơ nào được mở. Trong suốt quá trình xử lý, kết nối DB giống như kẹp hồ sơ đặt trên bàn làm việc riêng của nhân viên đó (ThreadLocal) để mọi bộ phận cùng ghi vào một bản.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Khởi tạo Bean và Dependency Injection',
        detail:
          'IoC Container đọc metadata (@Component, @Bean), tạo instance qua constructor, sau đó inject các dependency cần thiết (Constructor Injection được khuyến nghị để đảm bảo bất biến).',
      },
      {
        step: 2,
        title: 'BeanPostProcessor và tạo CGLIB Proxy',
        detail:
          'Sau khi khởi tạo và chạy @PostConstruct, các BeanPostProcessor (như InfrastructureAdvisorAutoProxyCreator) kiểm tra xem Bean có khớp với pointcut AOP (@Transactional, @Cacheable, @Async) không. Nếu có, Spring tạo một CGLIB subclass proxy và đăng ký proxy này vào ApplicationContext thay cho instance thật.',
      },
      {
        step: 3,
        title: 'Chặn lời gọi qua Proxy và gắn Connection vào ThreadLocal',
        detail:
          'Khi bên ngoài gọi method có @Transactional trên proxy, TransactionInterceptor tra cứu TransactionManager, lấy một DB Connection từ pool (HikariCP), đặt autoCommit=false và bind Connection đó vào TransactionSynchronizationManager (dựa trên ThreadLocal).',
      },
      {
        step: 4,
        title: 'Thực thi Business Logic và quy tắc Rollback',
        detail:
          'Proxy ủy quyền (delegate) lời gọi vào target bean thật. Nếu method hoàn thành bình thường, proxy gọi commit(); nếu ném ra RuntimeException hoặc Error (Unchecked), proxy tự động rollback(). Mặc định Checked Exception không kích hoạt rollback trừ khi cấu hình rollbackFor.',
      },
      {
        step: 5,
        title: 'Bẫy Self-Invocation và ranh giới Thread',
        detail:
          'Nếu method A() (không có @Transactional) trong cùng class gọi this.B() (có @Transactional), lời gọi đi trực tiếp trên `this` (target thật) chứ không qua proxy, nên @Transactional trên B() bị bỏ qua hoàn toàn. Tương tự, nếu B() spawn thread mới, ThreadLocal không tự truyền sang thread con nên thread con sẽ chạy ngoài transaction.',
      },
    ],
    comparison: {
      title: 'So sánh cơ chế Proxy và chiến lược Transaction Propagation',
      headers: ['Tiêu chí', 'CGLIB Proxy / REQUIRED', 'Self-invocation / REQUIRES_NEW'],
      rows: [
        [
          'Cách thức chặn lời gọi',
          'CGLIB Proxy: Tạo subclass lúc runtime, chặn mọi lời gọi public từ bên ngoài bean',
          'Self-invocation: Gọi trực tiếp `this.method()` bỏ qua proxy, không kích hoạt AOP',
        ],
        [
          'Hành vi Propagation mặc định',
          'REQUIRED: Dùng lại transaction đang mở trên ThreadLocal nếu có, hoặc tạo mới nếu chưa có',
          'REQUIRES_NEW: Tạm treo (suspend) transaction hiện tại, mở một Connection và transaction mới độc lập',
        ],
        [
          'Rủi ro thường gặp',
          'Gọi @Transactional trên method private/final sẽ không hoạt động với CGLIB proxy',
          'REQUIRES_NEW giữ 2 connection cùng lúc trên 1 thread, dễ gây cạn kiệt connection pool (deadlock pool) dưới tải cao',
        ],
        [
          'Quy tắc Rollback mặc định',
          'Rollback với Unchecked Exception (RuntimeException, Error); commit với Checked Exception',
          'Cần khai báo `rollbackFor = Exception.class` nếu muốn rollback cả Checked Exception',
        ],
      ],
    },
    whenToUse: [
      'Dùng @Transactional ở tầng Service (Application/Use-case layer) để gom nhiều thao tác repository thành một đơn vị nguyên tử (atomic).',
      'Dùng `@Transactional(readOnly = true)` cho các hàm chỉ đọc để Hibernate bỏ qua Dirty Checking và DB driver/router có thể tối ưu đọc.',
      'Tách method cần transaction riêng sang một Bean khác (hoặc inject chính mình/dùng TransactionTemplate) khi cần tránh self-invocation.',
      'Dùng `TransactionTemplate` khi cần kiểm soát ranh giới transaction hẹp (programmatic transaction) để không giữ DB connection trong lúc gọi HTTP API bên ngoài.',
    ],
    whenNotToUse: [
      'Không đặt @Transactional lên method có gọi mạng (REST/gRPC, gửi email, upload S3) vì nó giữ DB connection suốt thời gian chờ mạng, làm cạn kiệt HikariCP pool.',
      'Không đặt @Transactional trên method `private`, `final` hoặc gọi nội bộ `this.method()` rồi kỳ vọng AOP hoạt động.',
      'Không lạm dụng `Propagation.REQUIRES_NEW` trong vòng lặp hoặc luồng xử lý chính khi connection pool nhỏ.',
      'Không bắt (catch) RuntimeException bên trong method @Transactional rồi nuốt mất hoặc trả về bình thường nếu bạn vẫn muốn transaction đó rollback.',
    ],
    misconceptions: [
      {
        myth: 'Đặt @Transactional lên bất kỳ method nào trong Service thì cứ gọi là sẽ có transaction.',
        reality:
          'Nếu method đó được gọi nội bộ từ một method khác cùng class (`this.foo()`), lời gọi không đi qua Spring Proxy nên @Transactional hoàn toàn bị vô hiệu.',
      },
      {
        myth: 'Mọi Exception ném ra trong @Transactional đều tự động rollback database.',
        reality:
          'Mặc định Spring chỉ rollback khi gặp RuntimeException hoặc Error; Checked Exception (như IOException, SQLException tự định nghĩa) sẽ khiến transaction commit nếu không có `rollbackFor`.',
      },
      {
        myth: 'Spring AOP luôn dùng JDK Dynamic Proxy cho mọi Bean.',
        reality:
          'Từ Spring Boot 2.x trở đi, CGLIB Proxy (`proxyTargetClass = true`) là mặc định, cho phép tạo proxy trực tiếp cho class mà không bắt buộc phải implement interface.',
      },
    ],
    diagram: {
      title: 'Luồng HTTP qua Spring IoC, AOP Proxy & @Transactional',
      nodes: [
        { id: 'http', label: 'HTTP Request', desc: 'REST API Client', layer: 'web' },
        { id: 'ds', label: 'DispatcherServlet', desc: 'FilterChain + Controller', layer: 'web' },
        { id: 'proxy', label: 'CGLIB AOP Proxy', desc: 'Mở TransactionInterceptor', layer: 'aop' },
        { id: 'svc', label: 'Service Bean', desc: 'Business Logic (Tránh self-call)', layer: 'service' },
        { id: 'hikari', label: 'HikariCP Pool', desc: 'Mượn Connection & Commit/Rollback', layer: 'db' },
      ],
      flows: [
        ['http', 'ds', 'Servlet Filter'],
        ['ds', 'proxy', 'Invoke Bean'],
        ['proxy', 'svc', 'Begin TX'],
        ['svc', 'hikari', 'JDBC / JPA'],
      ],
    },
  },

  'backend:jpa-hibernate-performance': {
    mentalModel: {
      summary:
        'Hibernate quản lý Entity thông qua Persistence Context (bộ nhớ đệm cấp 1 gắn với một Session/Transaction) theo các trạng thái Transient, Managed, Detached và Removed. Mọi Entity ở trạng thái Managed đều được lưu bản sao (snapshot) trong Persistence Context để cuối transaction Hibernate thực hiện Dirty Checking và tự động phát sinh câu lệnh UPDATE cho các trường bị thay đổi. Tuy nhiên, nếu không kiểm soát chiến lược fetch (Lazy vs Eager) và cơ chế phân trang, ứng dụng dễ rơi vào bẫy N+1 query hoặc kéo toàn bộ bảng lên RAM để phân trang.',
      analogyTitle: 'Giỏ hàng kiểm kê tự động và Cái bẫy mua sỉ',
      analogy:
        'Persistence Context giống như một nhân viên kho ghi chép lại tình trạng ban đầu của từng món hàng bạn lấy vào giỏ (Managed). Lúc ra quầy thanh toán (commit), nhân viên tự so sánh món hàng hiện tại với bản ghi ban đầu (Dirty Checking) để tính tiền phần thay đổi mà bạn không cần báo từng món. Còn bẫy Fetch Join + Pagination giống như việc bạn yêu cầu giao 10 đơn hàng kèm toàn bộ sản phẩm bên trong: vì mỗi đơn có nhiều sản phẩm nên dữ liệu bị nhân bản dòng, khiến bạn phải kéo cả kho về nhà rồi mới tự đếm lấy 10 đơn đầu tiên trên RAM.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Vòng đời Entity: Transient -> Managed -> Detached',
        detail:
          'Object mới tạo bằng `new` là Transient (chưa gắn với DB). Khi gọi `persist()` hoặc `find()`, nó trở thành Managed và nằm trong Persistence Context (1st-level cache); khi đóng Session/Transaction, nó thành Detached.',
      },
      {
        step: 2,
        title: '1st-Level Cache và Dirty Checking',
        detail:
          'Trong cùng một Persistence Context, gọi `find(User.class, 1L)` nhiều lần chỉ query DB đúng 1 lần, các lần sau trả về cùng instance từ cache cấp 1. Trước khi flush/commit, Hibernate so sánh trạng thái hiện tại của Managed Entity với snapshot ban đầu để tự động sinh SQL UPDATE.',
      },
      {
        step: 3,
        title: 'Cơ chế Lazy Loading và bẫy N+1 Query',
        detail:
          'Các quan hệ `@OneToMany` mặc định là LAZY: Hibernate chỉ trả về một Proxy cho collection. Khi code lặp qua N parent và truy cập collection con, Hibernate bắn thêm N câu SELECT lẻ tẻ (1 + N queries).',
      },
      {
        step: 4,
        title: 'Fetch Join và cái bẫy Pagination trong bộ nhớ',
        detail:
          'Dùng `JOIN FETCH` gom 1 + N thành 1 câu SQL JOIN duy nhất. Nhưng nếu kết hợp `JOIN FETCH` trên quan hệ `@OneToMany` với `Pageable` (LIMIT/OFFSET), SQL trả về số dòng bị nhân bản theo bảng con nên Hibernate không thể dùng SQL LIMIT; nó cảnh báo `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory` và kéo toàn bộ bảng về RAM.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược tải dữ liệu quan hệ trong JPA/Hibernate',
      headers: ['Tiêu chí', 'JOIN FETCH', '@BatchSize / Subselect', 'EntityGraph / DTO Projection'],
      rows: [
        [
          'Số lượng câu SQL',
          '1 câu SQL duy nhất cho cả cha và con',
          '1 câu cho cha + ceil(N / batch_size) câu cho con',
          '1 câu SQL (chỉ lấy đúng các cột cần thiết với DTO Projection)',
        ],
        [
          'Hỗ trợ Pagination (LIMIT/OFFSET)',
          'Không an toàn với @OneToMany (bị phân trang trên RAM)',
          'An toàn tuyệt đối: phân trang chuẩn xác trên DB bằng LIMIT/OFFSET',
          'DTO Projection hỗ trợ phân trang chuẩn xác và không tốn bộ nhớ Persistence Context',
        ],
        [
          'Chi phí RAM & Persistence Context',
          'Cao nếu join nhiều bảng (tích Đề-các) hoặc dữ liệu con lớn',
          'Trung bình, kiểm soát tốt kích thước lô tải',
          'Thấp nhất với DTO Projection (không tạo snapshot Dirty Checking)',
        ],
      ],
    },
    whenToUse: [
      'Dùng DTO Projection (Interface-based hoặc Class-based `SELECT new ...`) cho các màn hình danh sách, báo cáo, hoặc API chỉ đọc để tránh tải thừa cột và bỏ qua Dirty Checking.',
      'Dùng `JOIN FETCH` hoặc `@EntityGraph` khi cần load một hoặc một ít bản ghi cha kèm quan hệ con để chỉnh sửa (không phân trang).',
      'Dùng chiến lược 2 bước (query ID có `Pageable` trước, sau đó `JOIN FETCH WHERE id IN :ids`) hoặc `@BatchSize(size = 50)` khi bắt buộc phải phân trang trên Entity có quan hệ `@OneToMany`.',
      'Bật `spring.jpa.open-in-view=false` để tránh giữ DB connection trong suốt quá trình render View/JSON.',
    ],
    whenNotToUse: [
      'Không dùng `@OneToMany` với `FetchType.EAGER` vì nó luôn kéo dữ liệu con ở mọi câu query, kể cả khi không dùng.',
      'Không kết hợp `JOIN FETCH` trên collection với `Pageable` vì nguy cơ OOM khi bảng lớn.',
      'Không dùng `save()` trong vòng lặp hàng nghìn bản ghi mà không `flush()`/`clear()` định kỳ, vì 1st-level cache sẽ phình to và làm chậm Dirty Checking.',
      'Không dùng Entity làm DTO trả thẳng ra REST Controller nếu Entity có quan hệ Lazy (dễ gây `LazyInitializationException` hoặc lộ dữ liệu nhạy cảm).',
    ],
    misconceptions: [
      {
        myth: 'Gọi `repository.save(entity)` là lệnh bắt buộc để lưu thay đổi của một Managed Entity.',
        reality:
          'Với Managed Entity trong một `@Transactional`, Hibernate tự động phát hiện thay đổi qua Dirty Checking và UPDATE khi commit; gọi `save()` lúc này là dư thừa.',
      },
      {
        myth: '1st-level cache giúp tăng tốc giữa các HTTP request khác nhau.',
        reality:
          '1st-level cache chỉ sống trong phạm vi một Persistence Context (thường là một HTTP request/transaction) và bị xóa sạch ngay khi transaction kết thúc.',
      },
      {
        myth: 'Dùng `JOIN FETCH` luôn tối ưu hơn mọi cách khác.',
        reality:
          'Nếu `JOIN FETCH` trên nhiều collection cùng lúc (MultipleBagFetchException) hoặc kết hợp phân trang, nó gây nhân bản dữ liệu nghiêm trọng và kéo toàn bộ bảng vào RAM.',
      },
    ],
  },

  'backend:spring-security-spring-ai': {
    mentalModel: {
      summary:
        'Spring Security bảo vệ ứng dụng bằng một chuỗi bộ lọc (SecurityFilterChain) được nhúng vào Servlet Container thông qua DelegatingFilterProxy và FilterChainProxy, chặn mọi request trước khi tới DispatcherServlet. Trong kiến trúc stateless, các filter như BearerTokenAuthenticationFilter giải mã và xác thực chữ ký JWT/OAuth2 rồi nạp thông tin quyền hạn vào SecurityContextHolder (ThreadLocal) chỉ trong phạm vi request đó. Tương tự theo mô hình pipeline, Spring AI dùng ChatClient kết hợp chuỗi Advisors để chặn, làm giàu ngữ cảnh (RAG, Chat Memory) và kiểm duyệt prompt/response trước và sau khi gọi LLM.',
      analogyTitle: 'Trạm kiểm soát an ninh sân bay và Dây chuyền biên tập AI',
      analogy:
        'SecurityFilterChain giống như hàng rào kiểm soát an ninh ở sân bay: mọi hành khách (HTTP request) phải đi qua từng cổng kiểm tra (CORS, CSRF, JWT Filter, Authorization) trước khi được bước vào phòng chờ (Controller). Khi qua cổng JWT, nhân viên chỉ cần soi hộ chiếu có chữ ký hợp lệ (stateless) mà không cần gọi về trụ sở tra sổ lưu trú (Session). Còn Spring AI ChatClient + Advisors giống như dây chuyền biên tập: bản nháp câu hỏi đi qua người bổ sung tài liệu tham khảo (RAG Advisor), người ghi nhớ lịch sử (Memory Advisor), tới tác giả chính (LLM), rồi qua người kiểm duyệt nội dung (SafeGuard) trước khi giao cho khách.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Từ Servlet Container vào SecurityFilterChain',
        detail:
          'Servlet Container (Tomcat) chuyển request qua `DelegatingFilterProxy`, ủy quyền cho `FilterChainProxy` (Spring Bean) để định tuyến request tới `SecurityFilterChain` khớp với URL pattern.',
      },
      {
        step: 2,
        title: 'Xác thực Stateless JWT / OAuth2 Resource Server',
        detail:
          'Khi cấu hình `SessionCreationPolicy.STATELESS`, `BearerTokenAuthenticationFilter` trích xuất token từ header `Authorization: Bearer ...`, dùng `JwtDecoder` kiểm tra chữ ký (JWKS/Public Key), hạn dùng (exp), issuer (iss) và chuyển thành `JwtAuthenticationToken`.',
      },
      {
        step: 3,
        title: 'Nạp SecurityContextHolder và phân quyền (Authorization)',
        detail:
          'Token hợp lệ được đặt vào `SecurityContextHolder` (mặc định dùng ThreadLocal). Sau đó `AuthorizationFilter` kiểm tra quyền (`hasRole`, `hasAuthority`) dựa trên `SecurityContext` trước khi cho phép vào Controller.',
      },
      {
        step: 4,
        title: 'Pipeline của Spring AI ChatClient và Advisors',
        detail:
          'Trong Spring AI, `ChatClient` nhận prompt và đẩy qua danh sách `Advisor` (theo thứ tự ưu tiên): `MessageChatMemoryAdvisor` nạp lịch sử hội thoại, `QuestionAnswerAdvisor` truy vấn VectorStore (RAG) để nhúng ngữ cảnh, rồi gọi `ChatModel` (OpenAI, Anthropic, Ollama...) và trả kết quả qua chuỗi Advisor theo chiều ngược lại.',
      },
    ],
    comparison: {
      title: 'So sánh Stateless JWT vs Stateful Session và Spring AI Advisors',
      headers: ['Tiêu chí', 'Stateless JWT (OAuth2 Resource Server)', 'Stateful Session (Cookie + Redis)'],
      rows: [
        [
          'Lưu trữ trạng thái đăng nhập',
          'Không lưu trên server; mọi thông tin nằm trong chữ ký JWT',
          'Lưu Session ID trên server (RAM/Redis), client chỉ giữ cookie HttpOnly',
        ],
        [
          'Khả năng thu hồi (Revocation)',
          'Khó thu hồi ngay lập tức trước khi token hết hạn (cần blacklist hoặc token ngắn hạn)',
          'Thu hồi tức thì bằng cách xóa session trên server/Redis',
        ],
        [
          'Mở rộng ngang (Horizontal Scaling)',
          'Rất dễ: mọi service chỉ cần public key (JWKS) để xác thực độc lập',
          'Cần shared session store (như Redis) để các instance dùng chung',
        ],
        [
          'Bảo mật trình duyệt (CSRF)',
          'Miễn nhiễm CSRF nếu gửi qua `Authorization` header (không dùng cookie)',
          'Bắt buộc bật CSRF protection hoặc dùng SameSite=Strict/Lax chặt chẽ',
        ],
      ],
    },
    whenToUse: [
      'Dùng Stateless JWT (OAuth2 Resource Server) cho kiến trúc microservices, mobile API, hoặc hệ thống cần scale ngang độc lập giữa các service.',
      'Dùng `SecurityFilterChain` bean (Spring Security 6+ Lambda DSL) thay cho `WebSecurityConfigurerAdapter` đã bị loại bỏ.',
      'Dùng Spring AI `ChatClient` với `Advisors` khi cần tách biệt logic gọi LLM khỏi logic nghiệp vụ phụ trợ như RAG, lịch sử chat, logging token usage, hoặc kiểm duyệt nội dung.',
      'Dùng `SecurityContextHolder` kết hợp `@PreAuthorize` ở tầng Service khi cần kiểm tra quyền chi tiết theo tham số đầu vào.',
    ],
    whenNotToUse: [
      'Không lưu JWT trong `localStorage` cho web app nhạy cảm nếu có nguy cơ XSS; hãy cân nhắc mô hình BFF (Backend-for-Frontend) với HttpOnly Cookie.',
      'Không tắt `csrf()` một cách mù quáng nếu ứng dụng vẫn dùng Session Cookie để xác thực.',
      'Không nhồi nhét toàn bộ tài liệu lớn vào system prompt thay vì dùng `QuestionAnswerAdvisor` (RAG) với VectorStore, vì sẽ vượt context window và tốn chi phí token.',
    ],
    misconceptions: [
      {
        myth: 'JWT được mã hóa nên không ai đọc được nội dung bên trong.',
        reality:
          'JWT chuẩn (JWS) chỉ được Base64Url encode và ký số (signed) để chống giả mạo, bất kỳ ai cũng có thể giải mã đọc payload; tuyệt đối không chứa mật khẩu hay bí mật trong JWT.',
      },
      {
        myth: 'Spring Security bảo vệ bằng cách dùng Spring MVC Interceptor.',
        reality:
          'Spring Security chạy ở tầng Servlet Filter trước khi request chạm tới DispatcherServlet và Interceptor, nên nó bảo vệ được cả các endpoint tĩnh và actuator.',
      },
      {
        myth: 'Mỗi lần gọi `ChatClient` là một lần gọi thẳng tới LLM API không có trạng thái.',
        reality:
          'Thông qua chuỗi `Advisor` (như `MessageChatMemoryAdvisor`, `QuestionAnswerAdvisor`), `ChatClient` tự động quản lý bộ nhớ hội thoại và truy xuất ngữ cảnh trước khi gửi prompt đi.',
      },
    ],
  },

  'backend:spring-cloud-microservices-resilience': {
    mentalModel: {
      summary:
        'Trong hệ thống microservices, sự cố ở một service hạ nguồn (downstream) rất dễ gây ra hiệu ứng domino (cascading failure): các service gọi tới bị treo chờ timeout, làm cạn kiệt thread pool và sập dây chuyền toàn hệ thống. Để cô lập lỗi và tự phục hồi, Resilience4j cung cấp các mẫu thiết kế chịu lỗi: Circuit Breaker (ngắt mạch khi tỷ lệ lỗi vượt ngưỡng), Retry kèm Exponential Backoff + Jitter (tránh thundering herd), Bulkhead (cô lập tài nguyên theo nhóm) và TimeLimiter (giới hạn thời gian chờ).',
      analogyTitle: 'Cầu dao điện, Khoang tàu chống chìm và Xếp hàng giãn cách',
      analogy:
        'Circuit Breaker hoạt động y hệt cầu dao điện trong nhà: khi thiết bị chập cháy liên tục (lỗi vượt ngưỡng), cầu dao tự ngắt (Open) để bảo vệ cả mạng lưới thay vì cố cấp điện mãi; sau một lúc nó thử đóng lại hé mở (Half-Open) xem hết chập chưa. Bulkhead giống như các khoang kín nước trên tàu thủy: nếu một khoang bị thủng (một API đối tác bị chậm), nước chỉ tràn vào khoang đó chứ không làm chìm cả con tàu (cạn thread pool của toàn app). Còn Exponential Backoff + Jitter giống như việc mọi người không cùng lúc bấm gọi lại tổng đài ngay khi vừa rớt mạng, mà mỗi người tự chờ một khoảng thời gian tăng dần kèm chút ngẫu nhiên.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Cơ chế Cascading Failure khi thiếu bảo vệ',
        detail:
          'Service A gọi Service B bị chậm (ví dụ DB của B bị lock). Nếu A không có timeout ngắn hoặc bulkhead, toàn bộ Tomcat thread của A sẽ bị giữ chờ B, khiến các endpoint khác của A cũng không còn thread để phục vụ.',
      },
      {
        step: 2,
        title: 'Máy trạng thái Circuit Breaker (CLOSED -> OPEN -> HALF_OPEN)',
        detail:
          'Ở trạng thái CLOSED, Resilience4j ghi nhận kết quả các lời gọi qua sliding window (theo số lượng hoặc thời gian). Khi tỷ lệ lỗi hoặc slow call vượt ngưỡng (ví dụ > 50%), mạch chuyển sang OPEN và trả về lỗi/fallback ngay lập tức (fail-fast) trong `waitDurationInOpenState`; hết thời gian chờ, nó chuyển sang HALF_OPEN cho phép một số lượng nhỏ request thử nghiệm đi qua để quyết định đóng lại (CLOSED) hay ngắt tiếp (OPEN).',
      },
      {
        step: 3,
        title: 'Retry với Exponential Backoff và Jitter',
        detail:
          'Với lỗi tạm thời (transient error như network blip, 503), Retry thử lại sau khoảng chờ tăng theo cấp số nhân (1s, 2s, 4s...) cộng thêm độ lệch ngẫu nhiên (Jitter) để tránh hàng nghìn client cùng dội lại một lúc (Thundering Herd).',
      },
      {
        step: 4,
        title: 'Bulkhead và TimeLimiter cô lập tài nguyên',
        detail:
          'SemaphoreBulkhead giới hạn số lời gọi đồng thời tối đa tới một service đích, còn ThreadPoolBulkhead tách riêng thread pool cho tác vụ đó. Kết hợp với TimeLimiter để hủy lời gọi bất đồng bộ nếu vượt quá ngưỡng thời gian cho phép.',
      },
    ],
    comparison: {
      title: 'So sánh các cơ chế Resilience4j trong Microservices',
      headers: ['Cơ chế', 'Mục tiêu chính', 'Tình huống áp dụng điển hình'],
      rows: [
        [
          'Circuit Breaker',
          'Fail-fast, bảo vệ hệ thống khỏi gọi liên tục vào service đang chết',
          'Downstream service bị sập hoặc quá tải kéo dài, cần thời gian phục hồi',
        ],
        [
          'Retry (+ Backoff + Jitter)',
          'Tự động khắc phục lỗi mạng/hạ tầng thoáng qua',
          'Lỗi kết nối tạm thời trên các thao tác Idempotent (GET, PUT có idempotency key)',
        ],
        [
          'Bulkhead',
          'Cô lập giới hạn đồng thời, tránh 1 dependency chậm làm cạn thread toàn app',
          'Gọi nhiều đối tác bên thứ 3 có độ ổn định khác nhau trên cùng một service',
        ],
        [
          'TimeLimiter',
          'Chặn đứng các lời gọi treo vô thời hạn',
          'Các tác vụ bất đồng bộ (CompletableFuture/Reactor) gọi I/O bên ngoài',
        ],
      ],
    },
    whenToUse: [
      'Luôn cấu hình Timeout (Connect & Read Timeout) ở tầng HTTP client trước khi áp dụng bất kỳ pattern nào của Resilience4j.',
      'Dùng Circuit Breaker kết hợp Fallback (trả dữ liệu cache, giá trị mặc định, hoặc thông báo thân thiện) cho các dependency quan trọng.',
      'Dùng Retry kèm Exponential Backoff + Jitter chỉ cho các lỗi tạm thời (5xx, timeout) trên API có tính Idempotent.',
      'Dùng Bulkhead khi một service phải gọi nhiều downstream khác nhau để ngăn một downstream chậm kéo sập toàn bộ các luồng còn lại.',
    ],
    whenNotToUse: [
      'Không dùng Retry cho lỗi nghiệp vụ (400 Bad Request, 401, 404) hoặc các thao tác không có tính Idempotent (như trừ tiền, tạo đơn hàng chưa có idempotency key) vì sẽ gây trùng lặp dữ liệu.',
      'Không bọc Retry bên ngoài Circuit Breaker theo thứ tự sai khiến mỗi lần retry đều tính là lỗi làm mở mạch quá sớm, hoặc ngược lại retry cố gọi khi mạch đã OPEN.',
      'Không cấu hình ThreadPoolBulkhead với kích thước quá lớn cho mọi dependency vì sẽ gây tốn bộ nhớ và context switch.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần bật Retry là hệ thống sẽ tự động ổn định khi có sự cố.',
        reality:
          'Retry không có Backoff + Jitter hoặc Retry khi downstream đang quá tải sẽ nhân đôi/nhân ba lưu lượng, khiến downstream sập nặng hơn (Retry Storm).',
      },
      {
        myth: 'Circuit Breaker tự động sửa lỗi của service hạ nguồn.',
        reality:
          'Circuit Breaker chỉ giúp fail-fast để bảo vệ service gọi (upstream) và giảm tải cho service đích (downstream) có cơ hội tự phục hồi, nó không tự sửa bug ở service đích.',
      },
      {
        myth: 'Thứ tự áp dụng các annotation Resilience4j không quan trọng.',
        reality:
          'Thứ tự mặc định trong Resilience4j là `Retry ( CircuitBreaker ( RateLimiter ( TimeLimiter ( Bulkhead ( Function ) ) ) ) )`; hiểu sai thứ tự dễ dẫn đến Retry chạy trên một mạch đã OPEN.',
      },
    ],
  },
};
