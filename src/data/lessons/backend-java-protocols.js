export default {
  'backend:batch-scheduling-workflow-engines': {
    mentalModel: {
      summary:
        'Batch processing, scheduling và workflow engines giải quyết ba bài toán khác nhau của công việc chạy nền: xử lý tập dữ liệu lớn theo lô có thể khôi phục (chunking & checkpoint), kích hoạt tác vụ đúng thời điểm (cron/timer), và điều phối chuỗi bước phức tạp kéo dài nhiều giờ hoặc nhiều ngày (durable execution). Điểm cốt lõi là tách biệt giữa lịch kích hoạt, trạng thái thực thi (state persistence) và logic nghiệp vụ để hệ thống sống sót qua crash hoặc restart. Nếu chỉ dùng `@Scheduled` trong memory, mọi trạng thái đang chạy sẽ biến mất khi pod bị kill; ngược lại, workflow engine lưu lịch sử sự kiện (event history) để replay chính xác từ điểm dừng.',
      analogyTitle: 'Bếp công nghiệp, đồng hồ báo thức và dây chuyền lắp ráp có sổ nhật ký',
      analogy:
        'Scheduler giống như đồng hồ báo thức reo đúng 2 giờ sáng để mở bếp. Batch job giống như đầu bếp thái 10.000 củ khoai theo từng rổ 100 củ (chunk): thái xong rổ nào ghi sổ rổ đó để nếu cúp điện thì không phải thái lại từ đầu. Workflow engine giống như dây chuyền lắp ráp ô tô đa công đoạn: mỗi bước hoàn thành đều được đóng dấu vào sổ nhật ký, dù nhà máy tạm dừng 3 ngày để chờ linh kiện từ nhà cung cấp, khi có hàng vẫn lắp tiếp đúng công đoạn đang dở.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kích hoạt & Khóa phân tán (Trigger & Distributed Lock)',
        detail:
          'Scheduler (Quartz, ShedLock, hoặc Kubernetes CronJob) đảm bảo tại một thời điểm chỉ có duy nhất một instance được phép khởi chạy job, tránh chạy trùng lặp khi scale nhiều pod.'
      },
      {
        step: 2,
        title: 'Đọc dữ liệu theo trang hoặc con trỏ (Cursor/Paging Reader)',
        detail:
          'Batch engine (như Spring Batch) đọc dữ liệu đầu vào theo từng chunk nhỏ thay vì load toàn bộ vào RAM, giúp kiểm soát bộ nhớ ổn định bất kể bảng có hàng triệu dòng.'
      },
      {
        step: 3,
        title: 'Xử lý & Ghi nhận Checkpoint (Processor, Writer & Commit)',
        detail:
          'Mỗi chunk sau khi transform được ghi xuống DB trong một transaction riêng và cập nhật bảng metadata (JobRepository) đánh dấu vị trí đã hoàn tất để hỗ trợ restartable.'
      },
      {
        step: 4,
        title: 'Điều phối trạng thái bền vững (Durable State / Event Sourcing)',
        detail:
          'Với workflow engine (Temporal, Camunda), mỗi activity thành công hay thất bại được ghi thành event bất biến; nếu worker sập, worker khác replay lịch sử event để khôi phục biến cục bộ mà không chạy lại bước đã xong.'
      },
      {
        step: 5,
        title: 'Xử lý lỗi, Retry & Bù trừ (Retry Policy & Saga Compensation)',
        detail:
          'Lỗi tạm thời (transient error) được retry theo exponential backoff; lỗi nghiệp vụ không thể phục hồi sẽ kích hoạt compensation step để hoàn tác các bước trước đó.'
      }
    ],
    comparison: {
      title: 'So sánh Scheduler, Batch Engine và Workflow Engine',
      headers: ['Tiêu chí', 'Simple Scheduler (@Scheduled / ShedLock)', 'Batch Engine (Spring Batch)', 'Workflow Engine (Temporal / Camunda)'],
      rows: [
        ['Mục đích chính', 'Chạy tác vụ ngắn định kỳ theo lịch', 'Xử lý khối lượng dữ liệu lớn (ETL, đối soát)', 'Điều phối quy trình dài hạn, nhiều bước, có chờ đợi'],
        ['Lưu trạng thái (State)', 'Không lưu (in-memory) hoặc chỉ lưu lock', 'Lưu checkpoint theo chunk/step trong DB', 'Lưu toàn bộ lịch sử sự kiện (Event History)'],
        ['Khả năng chịu lỗi', 'Chạy lại từ đầu ở lần kích hoạt sau', 'Restart từ chunk bị lỗi, skip/retry record lỗi', 'Replay chính xác từ bước đang dở, hỗ trợ timer nhiều ngày'],
        ['Độ phức tạp vận hành', 'Rất thấp', 'Trung bình (cần DB metadata)', 'Cao (cần cluster riêng hoặc broker)']
      ]
    },
    whenToUse: [
      'Dùng Batch Engine khi cần đối soát giao dịch cuối ngày, xuất báo cáo hàng triệu dòng hoặc migrate dữ liệu lớn cần kiểm soát RAM và restart khi lỗi.',
      'Dùng Workflow Engine (Temporal/Camunda) cho quy trình đa dịch vụ kéo dài (đặt vé, duyệt hồ sơ, thanh toán đa bước) cần human-in-the-loop hoặc chờ webhook.',
      'Dùng Simple Scheduler + ShedLock cho các tác vụ dọn dẹp cache, gửi email nhắc nhở ngắn gọn dưới vài giây.',
      'Dùng cơ chế Partitioning trong Batch khi cần chia nhỏ 10 triệu bản ghi cho nhiều worker chạy song song.'
    ],
    whenNotToUse: [
      'Không dùng `@Scheduled` thuần (không có ShedLock/Quartz) trong môi trường multi-instance vì mọi pod sẽ chạy trùng job cùng lúc.',
      'Không dùng Workflow Engine cho các API đồng bộ cần phản hồi dưới 50ms vì chi phí persist event history sẽ làm tăng latency.',
      'Không dùng Batch Engine để xử lý sự kiện real-time từng message một; hãy dùng Kafka/RabbitMQ consumer.',
      'Không dùng CronJob để thay thế hàng đợi công việc (job queue) khi tần suất kích hoạt phụ thuộc vào hành động người dùng.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần thêm `@Scheduled` là đủ cho mọi tác vụ chạy ngầm trong Spring Boot.',
        reality: 'Mặc định `@Scheduled` chạy trên một single-thread pool và không có distributed lock; khi scale 3 pod, job sẽ chạy 3 lần gây trùng dữ liệu hoặc race condition.'
      },
      {
        myth: 'Workflow Engine chỉ là phiên bản đẹp hơn của CronJob.',
        reality: 'CronJob chỉ kích hoạt theo thời gian; Workflow Engine quản lý state machine bền vững, retry từng bước, timer dài hạn và saga compensation.'
      },
      {
        myth: 'Batch job chậm thì chỉ cần tăng kích thước chunk lên thật lớn.',
        reality: 'Chunk quá lớn làm phình transaction log, giữ lock DB lâu và nếu lỗi ở dòng cuối cùng thì toàn bộ chunk lớn đó bị rollback.'
      }
    ]
  },

  'backend:spring-testing-testcontainers-contract': {
    mentalModel: {
      summary:
        'Chiến lược kiểm thử hiệu quả trong Spring Boot tuân theo tháp kiểm thử thực dụng: unit test thuần (không load Spring context) kiểm tra logic nghiệp vụ với tốc độ mili-giây, integration test với Testcontainers kiểm tra tương tác thật với PostgreSQL/Redis/Kafka, và Contract Testing đảm bảo API giữa Producer và Consumer không bị gãy khi triển khai độc lập. Sai lầm phổ biến nhất là dùng H2 in-memory để giả lập PostgreSQL hoặc lạm dụng `@SpringBootTest` cho mọi test, dẫn đến test vừa chậm vừa bỏ sót lỗi SQL dialect hay serialization.',
      analogyTitle: 'Kiểm tra từng linh kiện, chạy thử trên đường thật và bản vẽ khớp nối',
      analogy:
        'Unit test giống như đo điện trở từng con chip trên bàn kỹ thuật: cực nhanh và cô lập. Testcontainers giống như đưa động cơ lên bệ thử có xăng thật, gió thật thay vì mô phỏng bằng quạt máy (H2), giúp phát hiện rò rỉ ngay lập tức. Contract Testing giống như bản vẽ chuẩn kích thước đầu cắm giữa nhà máy sản xuất động cơ và nhà máy làm khung xe: hai bên không cần lắp ráp chung mới biết có vừa nhau hay không.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Cô lập Unit Test không cần Spring Context',
        detail:
          'Sử dụng JUnit 5 và Mockito (`@ExtendWith(MockitoExtension.class)`) để test Service và Domain logic thuần túy, tránh khởi tạo ApplicationContext tốn vài giây cho mỗi class.'
      },
      {
        step: 2,
        title: 'Test tầng Web & Persistence bằng Test Slice',
        detail:
          'Dùng `@WebMvcTest` để chỉ load Controller, Filter và Jackson mapper, hoặc `@DataJpaTest` để chỉ load Entity và Repository, giúp thu hẹp phạm vi context.'
      },
      {
        step: 3,
        title: 'Chạy Integration Test với Testcontainers thật',
        detail:
          'Khởi tạo container Docker thật (PostgreSQL, Kafka, Redis) bằng `@Testcontainers` và `@ServiceConnection` (Spring Boot 3.1+), tái sử dụng container qua các test class để giảm thời gian khởi động.'
      },
      {
        step: 4,
        title: 'Xác minh hợp đồng API bằng Contract Testing',
        detail:
          'Consumer định nghĩa kỳ vọng request/response (Pact hoặc Spring Cloud Contract) thành file contract; Producer chạy test xác minh mình vẫn đáp ứng đúng contract đó trước khi merge code.'
      }
    ],
    comparison: {
      title: 'So sánh các cấp độ kiểm thử trong Spring Boot',
      headers: ['Tiêu chí', 'Unit Test (Mockito)', 'Slice / Integration (Testcontainers)', 'Contract Test (Pact / SCC)'],
      rows: [
        ['Tốc độ chạy', 'Rất nhanh (< 10ms/test)', 'Trung bình - Chậm (vài giây khởi tạo Docker)', 'Nhanh (chạy độc lập không cần môi trường staging)'],
        ['Độ tin cậy hạ tầng', 'Thấp (mock toàn bộ DB/Network)', 'Rất cao (chạy đúng engine DB/Broker thật)', 'Cao về schema & giao thức API giữa các service'],
        ['Phát hiện lỗi SQL/Migration', 'Không', 'Có (Flyway/Liquibase chạy trên DB thật)', 'Không'],
        ['Phát hiện breaking change API', 'Không', 'Chỉ khi chạy E2E nhiều service', 'Có, phát hiện ngay trên CI của từng service']
      ]
    },
    whenToUse: [
      'Dùng Unit Test thuần cho các hàm tính toán giá, rule nghiệp vụ phức tạp, state machine và edge cases.',
      'Dùng Testcontainers cho mọi repository query phức tạp (JSONB, window function, native SQL), Flyway migration và Kafka/Redis integration.',
      'Dùng `@WebMvcTest` để kiểm tra validation (`@Valid`), HTTP status code, security rule và JSON serialization.',
      'Dùng Contract Testing khi hệ thống có nhiều team phát triển các microservice giao tiếp qua REST/gRPC/Event độc lập.'
    ],
    whenNotToUse: [
      'Không dùng H2 in-memory để test các câu query PostgreSQL/MySQL đặc thù vì khác biệt syntax và hành vi lock sẽ tạo ra test xanh giả.',
      'Không dùng `@SpringBootTest` cho các test logic đơn giản chỉ cần 1-2 class Java thuần.',
      'Không dùng Testcontainers để thay thế hoàn toàn Unit Test, vì bộ test 1000 case chạy bằng Docker sẽ làm CI kéo dài hàng chục phút.',
      'Không dùng Contract Testing để kiểm tra logic nghiệp vụ bên trong của Producer; contract chỉ nên kiểm tra cấu trúc và kiểu dữ liệu giao tiếp.'
    ],
    misconceptions: [
      {
        myth: 'Test chạy pass trên H2 nghĩa là sẽ chạy đúng trên PostgreSQL production.',
        reality: 'H2 không hỗ trợ đầy đủ kiểu dữ liệu (như JSONB, Array), cú pháp `ON CONFLICT` hay cơ chế transaction isolation giống PostgreSQL.'
      },
      {
        myth: 'Cứ viết `@SpringBootTest` cho mọi file test là an toàn nhất.',
        reality: 'Mỗi cấu hình context khác nhau sẽ buộc Spring tạo lại ApplicationContext mới, khiến bộ test chậm đi gấp nhiều lần và khó bảo trì.'
      },
      {
        myth: 'Mocking 100% mọi dependency là chuẩn mực của clean test.',
        reality: 'Mock quá mức khiến test bị gắn chặt vào chi tiết cài đặt (implementation details); chỉ cần đổi tên hàm nội bộ là test gãy dù hành vi không đổi.'
      }
    ]
  },

  'backend:reactive-webflux-vs-virtual-threads': {
    mentalModel: {
      summary:
        'Cả Spring WebFlux (Reactive) và Java 21 Virtual Threads đều giải quyết bài toán C10K: phục vụ hàng chục nghìn kết nối đồng thời bị nghẽn I/O (I/O-bound) mà không bị cạn kiệt OS thread. Khác biệt nằm ở mô hình lập trình: WebFlux dùng event loop bất đồng bộ với ít OS thread và ép code phải viết theo chuỗi callback/Mono/Flux; còn Virtual Threads giữ nguyên mô hình imperative (viết code tuần tự dễ đọc) nhưng JVM tự động "unmount" virtual thread khỏi OS carrier thread mỗi khi gặp thao tác I/O chặn.',
      analogyTitle: 'Bồi bàn chạy bàn sự kiện vs. Nhân viên phân thân tự động',
      analogy:
        'Platform Thread truyền thống giống như mỗi khách hàng có 1 bồi bàn riêng đứng đợi suốt bữa ăn: hết bồi bàn là quán nghẽn. WebFlux giống như 4 bồi bàn siêu tốc chạy vòng quanh event loop: họ không bao giờ đứng đợi bếp nấu, nhưng mọi quy trình gọi món phải viết thành phiếu hẹn phức tạp (reactive pipeline). Virtual Threads giống như phép phân thân: vẫn viết quy trình phục vụ tuần tự cho từng khách, nhưng khi khách đang đợi bếp nấu, bồi bàn tự động rút hồn sang phục vụ bàn khác và quay lại ngay khi món xong.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Mô hình Thread-per-Request truyền thống (Tomcat)',
        detail:
          'Mỗi request chiếm 1 OS thread (~1MB stack). Khi gọi DB hoặc HTTP API mất 200ms, OS thread bị block hoàn toàn, giới hạn thông thường chỉ khoảng vài trăm đến vài nghìn request đồng thời.'
      },
      {
        step: 2,
        title: 'Event Loop & Non-blocking I/O (WebFlux / Netty)',
        detail:
          'Chỉ dùng số OS thread bằng số CPU core. Mọi tác vụ I/O phải dùng driver non-blocking (R2DBC, WebClient); nếu lỡ gọi một hàm blocking (như JDBC), toàn bộ event loop sẽ bị đơ.'
      },
      {
        step: 3,
        title: 'Mount & Unmount trên Carrier Thread (Virtual Threads)',
        detail:
          'JVM tạo hàng triệu Virtual Thread nhẹ (vài KB). Khi Virtual Thread gặp I/O blocking (JDBC, `RestClient`, `Socket`), JVM tự động park stack của nó vào heap và trả OS carrier thread cho Virtual Thread khác.'
      },
      {
        step: 4,
        title: 'Backpressure & Kiểm soát tài nguyên hạ tầng',
        detail:
          'Dù dùng WebFlux hay Virtual Threads, tốc độ tối đa vẫn bị giới hạn bởi DB connection pool hoặc downstream API; cần dùng Semaphore/Bulkhead hoặc Reactive Backpressure để tránh làm sập DB.'
      }
    ],
    comparison: {
      title: 'So sánh Spring WebFlux và Java 21+ Virtual Threads',
      headers: ['Tiêu chí', 'Spring MVC + Virtual Threads (Java 21+)', 'Spring WebFlux (Reactive / Netty)'],
      rows: [
        ['Phong cách code', 'Tuần tự (Imperative), dễ đọc, dễ debug stacktrace', 'Hàm bất đồng bộ (Mono/Flux), khó debug stacktrace'],
        ['Tương thích thư viện', 'Tương thích hầu hết thư viện cũ (JDBC, JPA, RestClient)', 'Bắt buộc dùng driver non-blocking (R2DBC, WebClient)'],
        ['Hỗ trợ Backpressure', 'Không có sẵn trong luồng; cần dùng Semaphore/Queue', 'Có sẵn chuẩn Reactive Streams (request(n))'],
        ['Rủi ro đặc thù', 'Thread pinning (khi dùng `synchronized` giữ lock qua I/O)', 'Chặn event loop nếu lỡ gọi blocking I/O']
      ]
    },
    whenToUse: [
      'Chọn Spring MVC + Virtual Threads (`spring.threads.virtual.enabled=true`) cho hầu hết ứng dụng CRUD, microservice gọi DB/REST trên Java 21+ vì giữ được sự đơn giản của JPA/JDBC.',
      'Chọn Spring WebFlux khi xây dựng API Gateway, streaming server (SSE/WebSocket mật độ cực cao) hoặc hệ thống cần backpressure chặt chẽ giữa producer và consumer.',
      'Chọn WebFlux nếu toàn bộ hệ sinh thái dự án đã chuẩn hóa non-blocking (R2DBC, Reactive Redis, Reactive Kafka).',
      'Nâng cấp lên Java 24+ nếu dùng Virtual Threads với nhiều thư viện cũ có khối `synchronized` để loại bỏ hoàn toàn hiện tượng thread pinning.'
    ],
    whenNotToUse: [
      'Không dùng WebFlux hay Virtual Threads để tăng tốc tác vụ CPU-bound (nén video, tính toán ma trận, mã hóa nặng); chúng chỉ giải quyết bài toán chờ I/O.',
      'Không dùng WebFlux cho team chưa có kinh nghiệm reactive nếu yêu cầu chỉ là CRUD thông thường trên Java 21+, vì chi phí bảo trì và debug rất cao.',
      'Không kết hợp JPA/Hibernate với WebFlux vì JDBC là blocking, sẽ làm nghẽn event loop của Netty.'
    ],
    misconceptions: [
      {
        myth: 'Virtual Threads chạy nhanh hơn Platform Threads cho một request đơn lẻ.',
        reality: 'Virtual Threads tăng thông lượng (throughput) khi có nhiều request chờ I/O đồng thời, không làm giảm độ trễ (latency) của một phép tính đơn lẻ.'
      },
      {
        myth: 'Bật Virtual Threads xong thì không cần quan tâm đến connection pool của database nữa.',
        reality: 'Nếu 10.000 virtual thread cùng lúc đòi kết nối DB trong khi HikariCP chỉ có 20 connection, 9.980 thread vẫn phải xếp hàng chờ hoặc timeout.'
      },
      {
        myth: 'WebFlux luôn nhanh hơn Spring MVC trong mọi bài toán.',
        reality: 'Với các tác vụ đơn giản hoặc ít concurrency, overhead của reactive operator thậm chí khiến WebFlux chậm hơn hoặc tương đương Spring MVC.'
      }
    ]
  },

  'backend:grpc-graphql-realtime-apis': {
    mentalModel: {
      summary:
        'REST/JSON không phải lúc nào cũng tối ưu cho mọi kịch bản giao tiếp. gRPC tối ưu cho giao tiếp nội bộ giữa các microservice nhờ HTTP/2 multiplexing và dữ liệu nhị phân Protobuf nhỏ gọn; GraphQL giải quyết bài toán over-fetching/under-fetching khi frontend đa dạng (mobile, web) cần tự chọn đúng trường dữ liệu; còn WebSocket và Server-Sent Events (SSE) giải quyết bài toán đẩy dữ liệu thời gian thực từ server xuống client.',
      analogyTitle: 'Ống dẫn khí nén, thực đơn tự chọn và bộ đàm trực tiếp',
      analogy:
        'REST giống như gọi món theo combo cố định: đôi khi bạn chỉ muốn ăn khoai tây nhưng vẫn phải nhận cả phần hamburger (over-fetching). GraphQL giống như thực đơn tự chọn: bạn ghi chính xác món mình cần và nhận về đúng phần đó trong một lần gọi. gRPC giống như ống dẫn khí nén tốc độ cao giữa các phòng ban nội bộ: đóng gói cực gọn bằng mã nhị phân (Protobuf) và chạy nhiều ống song song. SSE giống như loa phát thanh một chiều, còn WebSocket giống như bộ đàm hai chiều nói-nghe liên tục.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Định nghĩa Schema / Contract trước (Schema-First)',
        detail:
          'gRPC dùng file `.proto` để sinh code client/server đa ngôn ngữ; GraphQL dùng SDL (Schema Definition Language) định nghĩa Type, Query và Mutation.'
      },
      {
        step: 2,
        title: 'Vận chuyển & Mã hóa (Transport & Serialization)',
        detail:
          'gRPC chạy trên HTTP/2 cho phép gửi nhiều request/response song song trên 1 kết nối TCP (multiplexing) với payload nhị phân Protobuf. GraphQL thường chạy trên HTTP POST/JSON.'
      },
      {
        step: 3,
        title: 'Phân giải dữ liệu (Resolver & DataLoader)',
        detail:
          'Trong GraphQL, mỗi trường có thể có một resolver riêng; dùng DataLoader để gom nhóm (batching) các query con, tránh lỗi N+1 query xuống database.'
      },
      {
        step: 4,
        title: 'Duy trì kết nối thời gian thực (SSE vs WebSocket)',
        detail:
          'SSE giữ một kết nối HTTP một chiều để server stream text/event liên tục (rất hợp cho AI streaming, notification). WebSocket nâng cấp kết nối HTTP lên TCP hai chiều (full-duplex) cho chat, game hoặc bảng giá.'
      }
    ],
    comparison: {
      title: 'So sánh REST, gRPC, GraphQL, SSE và WebSocket',
      headers: ['Tiêu chí', 'gRPC', 'GraphQL', 'SSE / WebSocket'],
      rows: [
        ['Định dạng dữ liệu', 'Nhị phân (Protobuf), kích thước rất nhỏ', 'JSON (linh hoạt theo query client)', 'Text/Event (SSE) hoặc Binary/Text (WebSocket)'],
        ['Hướng giao tiếp', 'Request-Response & Bidirectional Streaming', 'Request-Response (thêm Subscription cho realtime)', '1 chiều Server->Client (SSE) / 2 chiều (WebSocket)'],
        ['Hỗ trợ trình duyệt', 'Cần gRPC-Web proxy', 'Trực tiếp qua HTTP', 'Trực tiếp (native `EventSource` / `WebSocket`)'],
        ['Điểm mạnh nhất', 'Hiệu năng cao, type-safe giữa các microservice', 'Tránh over-fetching cho BFF / nhiều loại client', 'Đẩy dữ liệu tức thì không cần polling']
      ]
    },
    whenToUse: [
      'Dùng gRPC cho giao tiếp nội bộ (service-to-service) có lưu lượng lớn, yêu cầu độ trễ thấp và cần hợp đồng kiểu dữ liệu chặt chẽ giữa các ngôn ngữ (Go, Java, Python).',
      'Dùng GraphQL ở tầng BFF (Backend-for-Frontend) khi một màn hình cần gom dữ liệu từ nhiều nguồn và mobile/web cần lấy lượng trường khác nhau.',
      'Dùng SSE khi chỉ cần server đẩy dữ liệu xuống client (AI token streaming, thông báo, tiến trình build) vì tự động reconnect và đi qua HTTP chuẩn dễ dàng.',
      'Dùng WebSocket khi cần tương tác hai chiều liên tục độ trễ thấp (chat, collaborative editing, game nhiều người chơi).'
    ],
    whenNotToUse: [
      'Không dùng gRPC làm public API trực tiếp cho trình duyệt web thông thường nếu không muốn dựng thêm tầng gRPC-Web proxy.',
      'Không dùng GraphQL cho hệ thống CRUD đơn giản ít thực thể vì chi phí setup schema, bảo mật depth-limiting và DataLoader sẽ dư thừa.',
      'Không dùng WebSocket nếu chỉ cần cập nhật trạng thái mỗi 30 giây hoặc chỉ server gửi xuống; hãy dùng SSE hoặc short polling để tiết kiệm tài nguyên kết nối.'
    ],
    misconceptions: [
      {
        myth: 'GraphQL luôn nhanh hơn REST.',
        reality: 'Nếu không dùng DataLoader và kiểm soát query depth, GraphQL dễ gây ra N+1 query làm database quá tải nặng hơn nhiều so với REST.'
      },
      {
        myth: 'WebSocket là lựa chọn duy nhất cho mọi tính năng real-time.',
        reality: 'Với các luồng một chiều từ server (như stream câu trả lời LLM hoặc notification), SSE nhẹ hơn, tự động kết nối lại và thân thiện với load balancer HTTP.'
      },
      {
        myth: 'Dùng gRPC thì không cần quan tâm đến backward compatibility.',
        reality: 'Vẫn phải tuân thủ nghiêm ngặt quy tắc đánh số field trong `.proto` (không tái sử dụng tag number đã xóa) để tránh client cũ giải mã sai dữ liệu.'
      }
    ]
  },

  'backend:elasticsearch-search-internals': {
    mentalModel: {
      summary:
        'Elasticsearch không phải là database quan hệ để JOIN bảng hay thực hiện transaction ACID; nó là một công cụ tìm kiếm phân tán xây dựng trên Apache Lucene. Sức mạnh tìm kiếm toàn văn (full-text search) đến từ Inverted Index (chỉ mục đảo ngược): thay vì quét từng dòng văn bản để tìm từ khóa, nó lập danh sách ngược lại từ "từ khóa" trỏ tới "các tài liệu chứa từ khóa đó". Dữ liệu được chia thành các Shard (mỗi shard là một Lucene index độc lập) và cập nhật theo cơ chế gần thời gian thực (near real-time) thông qua chu kỳ refresh.',
      analogyTitle: 'Trang mục lục từ khóa ở cuối sách giáo khoa',
      analogy:
        'Tìm kiếm bằng `LIKE %keyword%` trong SQL giống như việc bạn lật từng trang của cuốn sách 1.000 trang để tìm chữ "thuật toán". Inverted Index của Elasticsearch giống như trang mục lục từ khóa (Index) ở cuối sách: bạn tra chữ "thuật toán" và thấy ngay nó nằm ở trang 12, 45, 208. Còn Analyzer giống như người biên tập viên chuẩn hóa từ ngữ trước khi ghi vào mục lục (chuyển chữ hoa thành thường, bỏ dấu, tách từ).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tích văn bản (Analysis & Tokenization)',
        detail:
          'Khi index một document, trường `text` đi qua Analyzer (Character Filter -> Tokenizer -> Token Filter) để tách thành các từ chuẩn hóa (token), ví dụ bỏ dấu tiếng Việt hoặc chuyển về chữ thường.'
      },
      {
        step: 2,
        title: 'Xây dựng Inverted Index & Ghi Segment',
        detail:
          'Các token được đưa vào Inverted Index lưu danh sách Document ID và vị trí xuất hiện. Dữ liệu mới nằm trong in-memory buffer và định kỳ (mặc định 1 giây) được `refresh` thành segment bất biến để có thể tìm kiếm (Near Real-Time).'
      },
      {
        step: 3,
        title: 'Phân tán dữ liệu qua Primary & Replica Shard',
        detail:
          'Mỗi index được chia thành nhiều Primary Shard (để scale ghi và dung lượng) và Replica Shard (để chịu lỗi và scale đọc). Document được định tuyến vào shard dựa trên hash của `_id`.'
      },
      {
        step: 4,
        title: 'Truy vấn 2 pha: Query Then Fetch & Chấm điểm BM25',
        detail:
          'Node điều phối gửi query tới tất cả shard; mỗi shard tính điểm liên quan bằng thuật toán BM25 và trả về top N ID. Sau đó node điều phối gộp kết quả, chọn top N cuối cùng và mới fetch nội dung đầy đủ từ các shard tương ứng.'
      }
    ],
    comparison: {
      title: 'So sánh Elasticsearch với PostgreSQL Full-Text Search',
      headers: ['Tiêu chí', 'Elasticsearch', 'PostgreSQL (tsvector / GIN)'],
      rows: [
        ['Khả năng mở rộng', 'Scale ngang (horizontal) tự nhiên qua Sharding', 'Chủ yếu scale dọc (vertical) trên 1 node chính'],
        ['Tính năng tìm kiếm', 'Rất mạnh: fuzzy, autocomplete, synonyms, vector search, aggregation phức tạp', 'Đủ dùng cho tìm kiếm cơ bản, ít hỗ trợ fuzzy/scoring nâng cao'],
        ['Tính nhất quán (Consistency)', 'Near Real-Time (mất ~1s refresh), không có ACID transaction đa document', 'ACID mạnh mẽ, nhất quán tức thì với dữ liệu bảng'],
        ['Chi phí vận hành', 'Cao (cần cluster riêng, đồng bộ dữ liệu từ DB chính)', 'Thấp (dùng chung ngay trên DB hiện có)']
      ]
    },
    whenToUse: [
      'Dùng Elasticsearch khi cần tìm kiếm toàn văn phức tạp: gõ sai chính tả (fuzzy), gợi ý tìm kiếm (autocomplete), trọng số theo từng trường và lọc facet/aggregation tốc độ cao.',
      'Dùng cho hệ thống log tập trung (ELK stack) hoặc phân tích dữ liệu lớn theo thời gian thực.',
      'Dùng làm lớp chỉ mục đọc (Read Model) đồng bộ từ DB chính qua CDC (Debezium) hoặc sự kiện Kafka.'
    ],
    whenNotToUse: [
      'Không dùng Elasticsearch làm Primary Database (Source of Truth) lưu dữ liệu tài chính, đơn hàng cần ACID transaction.',
      'Không dùng `from + size` để phân trang sâu (deep pagination, ví dụ trang 10.000) vì tốn RAM khổng lồ; hãy dùng `search_after`.',
      'Không dựng thêm cluster Elasticsearch nếu ứng dụng chỉ có vài chục nghìn bản ghi và nhu cầu tìm kiếm đơn giản mà PostgreSQL đã đáp ứng tốt.'
    ],
    misconceptions: [
      {
        myth: 'Vừa ghi document vào Elasticsearch xong là có thể query thấy ngay lập tức trong 0ms.',
        reality: 'Mặc định Elasticsearch có chu kỳ `refresh_interval` là 1 giây; dữ liệu mới ghi chưa được tạo segment thì chưa thể tìm thấy.'
      },
      {
        myth: 'Càng chia nhiều Primary Shard cho một index thì query càng nhanh.',
        reality: 'Quá nhiều shard nhỏ (oversharding) gây lãng phí RAM quản lý cluster và làm chậm quá trình gộp kết quả; mỗi shard nên nằm khoảng 10GB-50GB.'
      },
      {
        myth: 'Trường `keyword` và `text` trong Elasticsearch giống nhau.',
        reality: '`text` được phân tích (tokenized) để tìm kiếm toàn văn, còn `keyword` giữ nguyên chuỗi gốc để lọc chính xác (exact match), sắp xếp (sort) và gom nhóm (aggregation).'
      }
    ]
  },

  'software-engineering:os-concurrency': {
    mentalModel: {
      summary:
        'Concurrency (đồng thời) là cấu trúc để nhiều tác vụ có thể tiến triển xen kẽ nhau, còn Parallelism (song song) là việc thực thi nhiều tác vụ tại cùng một thời điểm vật lý trên nhiều CPU core. Khi nhiều thread cùng truy cập và thay đổi dữ liệu dùng chung (shared mutable state), thứ tự thực thi không xác định của bộ lập lịch hệ điều hành sẽ gây ra Race Condition. Để đảm bảo tính đúng đắn, ta phải dùng các cơ chế đồng bộ hóa (Mutex, Semaphore, Atomic/CAS), nhưng nếu thiết kế sai thứ tự khóa sẽ dẫn đến Deadlock.',
      analogyTitle: 'Một đầu bếp nấu nhiều món vs. Hai đầu bếp cùng dùng một con dao',
      analogy:
        'Concurrency giống như 1 đầu bếp vừa luộc rau vừa rán trứng bằng cách đảo qua lại giữa hai bếp. Parallelism giống như 2 đầu bếp đứng ở 2 bếp nấu cùng lúc. Mutex (khóa độc quyền) giống như chìa khóa nhà vệ sinh: tại một thời điểm chỉ 1 người được vào. Deadlock giống như hai người gặp nhau ở hành lang hẹp: người A giữ thìa và đòi nĩa, người B giữ nĩa và đòi thìa, cả hai đứng nhìn nhau mãi mãi không ai chịu nhường.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chuyển đổi ngữ cảnh (Context Switching)',
        detail:
          'Hệ điều hành phân chia thời gian CPU cho các thread. Khi chuyển từ thread này sang thread khác, OS phải lưu trạng thái thanh ghi (registers) và nạp trạng thái mới, tạo ra chi phí CPU nếu có quá nhiều thread.'
      },
      {
        step: 2,
        title: 'Bảo vệ vùng găng (Critical Section) bằng Mutex / Lock',
        detail:
          'Để tránh Race Condition khi đọc-sửa-ghi biến dùng chung, thread phải lấy được Mutex trước khi vào vùng găng và giải phóng sau khi xong, buộc các thread khác phải chờ.'
      },
      {
        step: 3,
        title: 'Điều phối số lượng truy cập bằng Semaphore & Atomic',
        detail:
          'Semaphore cho phép tối đa N thread cùng truy cập tài nguyên (như connection pool). Các phép toán Atomic dùng lệnh phần cứng CAS (Compare-And-Swap) để cập nhật biến an toàn mà không cần khóa nặng (lock-free).'
      },
      {
        step: 4,
        title: 'Phòng tránh Deadlock theo 4 điều kiện Coffman',
        detail:
          'Deadlock xảy ra khi hội đủ 4 điều kiện: Mutual Exclusion, Hold and Wait, No Preemption, và Circular Wait. Phá vỡ vòng tròn chờ (luôn khóa tài nguyên theo một thứ tự cố định) là cách phòng tránh phổ biến nhất.'
      }
    ],
    comparison: {
      title: 'So sánh các cơ chế đồng bộ hóa phổ biến',
      headers: ['Tiêu chí', 'Mutex / ReentrantLock', 'Semaphore', 'Atomic (CAS / Lock-free)'],
      rows: [
        ['Số lượng truy cập cùng lúc', 'Đúng 1 thread (độc quyền)', 'Tối đa N thread (đếm giấy phép)', 'Nhiều thread cạnh tranh trực tiếp ở mức CPU'],
        ['Quyền sở hữu khóa', 'Thread nào khóa thì thread đó phải mở', 'Không có khái niệm sở hữu (thread khác có thể release)', 'Không dùng khóa'],
        ['Chi phí hiệu năng', 'Cao hơn nếu tranh chấp nhiều (có thể gây sleep/context switch)', 'Trung bình', 'Rất thấp khi ít tranh chấp; tốn CPU spin nếu tranh chấp cực cao'],
        ['Ứng dụng điển hình', 'Bảo vệ cấu trúc dữ liệu, critical section', 'Giới hạn số kết nối DB, rate limiter', 'Bộ đếm (counter), sequence ID, trạng thái cờ']
      ]
    },
    whenToUse: [
      'Dùng `AtomicInteger` / `AtomicReference` cho các bộ đếm đơn giản hoặc cập nhật trạng thái đơn lẻ thay vì dùng `synchronized` nặng nề.',
      'Dùng Semaphore khi cần giới hạn số lượng tác vụ đồng thời gọi tới một dịch vụ ngoài hoặc tài nguyên hữu hạn.',
      'Ưu tiên thiết kế dữ liệu bất biến (Immutability) hoặc cô lập theo từng thread (Thread-local / Message passing) để triệt tiêu nhu cầu dùng lock.',
      'Luôn đặt timeout (`tryLock(timeout)`) hoặc khóa theo thứ tự ID tăng dần khi phải giữ nhiều lock cùng lúc.'
    ],
    whenNotToUse: [
      'Không giữ lock (đặc biệt là `synchronized`) trong lúc thực hiện tác vụ I/O chậm (gọi HTTP, query DB) vì sẽ làm nghẽn toàn bộ các thread khác.',
      'Không dùng `volatile` để thay thế cho `Atomic` hay `Mutex` khi thực hiện phép toán phức hợp như `count++` (đọc-cộng-ghi), vì `volatile` chỉ đảm bảo tính nhìn thấy (visibility), không đảm bảo tính nguyên tử (atomicity).',
      'Không tạo hàng nghìn OS thread cho tác vụ CPU-bound vì chi phí context switching sẽ làm hệ thống chậm hơn chạy tuần tự.'
    ],
    misconceptions: [
      {
        myth: 'Từ khóa `volatile` giúp biến an toàn tuyệt đối cho mọi thao tác đa luồng.',
        reality: '`volatile` chỉ đảm bảo mọi thread đọc được giá trị mới nhất từ RAM chứ không ngăn được Race Condition ở các thao tác gồm nhiều bước như `x = x + 1`.'
      },
      {
        myth: 'Concurrency và Parallelism là hai từ đồng nghĩa.',
        reality: 'Concurrency là khả năng xử lý nhiều việc xen kẽ (có thể chỉ trên 1 CPU core), còn Parallelism là chạy nhiều việc cùng lúc trên nhiều CPU core.'
      },
      {
        myth: 'Cứ thêm nhiều thread là chương trình sẽ chạy nhanh hơn.',
        reality: 'Vượt quá số lượng tối ưu, chi phí context switching và tranh chấp lock (lock contention) sẽ làm thông lượng giảm mạnh.'
      }
    ]
  }
};
