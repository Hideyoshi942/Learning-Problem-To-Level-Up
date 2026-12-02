export default {
  'backend:kafka-deep-dive-spring-kafka': {
    mentalModel: {
      summary:
        'Apache Kafka đạt thông lượng hàng triệu message/giây không phải nhờ giữ dữ liệu trong JVM Heap mà nhờ thiết kế Append-Only Log tuần tự kết hợp OS Page Cache và system call Zero-Copy `sendfile()`. Từ Kafka 3.3+, KRaft loại bỏ hoàn toàn ZooKeeper để quản lý metadata qua Raft quorum nội bộ. Ở tầng ứng dụng, Exactly-Once Semantics (EOS) và Non-Blocking Retry (`@RetryableTopic`) giúp xử lý sự cố mà không làm nghẽn partition.',
      analogyTitle: 'Băng chuyền kho hàng nối thẳng từ xe tải ra cửa xuất',
      analogy:
        'Thay vì bốc từng kiện hàng vào phòng kiểm đếm (JVM Heap) rồi đóng gói lại mới giao, Kafka dùng cầu trượt `sendfile()` nối thẳng từ kho đệm hệ điều hành (Page Cache) ra xe giao hàng (NIC), giúp CPU gần như không tốn sức.',
    },
    howItWorks: [
      { step: 1, title: 'KRaft Controller Quorum', detail: 'Các Controller dùng Raft bầu Leader và lưu mọi thay đổi metadata vào `__cluster_metadata`, rút ngắn thời gian failover xuống dưới 1 giây.' },
      { step: 2, title: 'Ghi tuần tự & Page Cache', detail: 'Producer gửi batch nén (LZ4/Zstd); Broker append tuần tự vào Log Segment trong OS Page Cache.' },
      { step: 3, title: 'Zero-Copy Fetch', detail: 'Consumer đọc dữ liệu qua `sendfile()`, đẩy byte trực tiếp từ Page Cache sang socket mà không copy qua User Space.' },
      { step: 4, title: 'Non-Blocking Retry & DLT', detail: 'Khi consumer gặp lỗi tạm thời, `@RetryableTopic` đẩy bản ghi sang topic retry có delay tăng dần, giữ cho partition chính tiếp tục chạy.' },
    ],
    comparison: {
      title: 'So sánh chiến lược Retry trong Spring Kafka',
      headers: ['Tiêu chí', 'Blocking Retry (SeekToCurrent)', 'Non-Blocking (@RetryableTopic)', 'Bỏ qua + DLT ngay'],
      rows: [
        ['Thứ tự (Ordering)', 'Giữ nguyên tuyệt đối theo key', 'Không giữ thứ tự khi retry', 'Mất dữ liệu lỗi khỏi luồng chính'],
        ['Head-of-Line Blocking', 'Có — chặn cả partition', 'Không — partition vẫn chạy', 'Không'],
        ['Số lượng Topic', '1 topic chính + 1 DLT', '1 chính + N retry + 1 DLT', '1 chính + 1 DLT'],
        ['Phù hợp khi', 'State machine bắt buộc thứ tự', 'Gửi email/webhook/tác vụ độc lập', 'Log/telemetry không quan trọng'],
      ],
    },
    whenToUse: [
      'Triển khai KRaft cho mọi cluster Kafka mới để bỏ gánh nặng vận hành ZooKeeper.',
      'Dùng Hot-Key Salting khi một vài key chiếm > 20–30% tổng traffic gây lệch tải partition.',
      'Dùng `@RetryableTopic` cho các consumer gọi API ngoài hay bị timeout tạm thời.',
    ],
    whenNotToUse: [
      'Không cấp `-Xmx` quá lớn (> 8GB) cho Kafka Broker vì sẽ cướp mất RAM của OS Page Cache.',
      'Không bật EOS (`transactional.id`) nếu nghiệp vụ chỉ cần At-Least-Once + Idempotent Consumer (EOS có overhead latency).',
      'Không dùng `@RetryableTopic` nếu các event cùng key bắt buộc phải xử lý đúng thứ tự thời gian.',
    ],
    misconceptions: [
      { myth: 'Bật `enable.idempotence=true` là tự động có Exactly-Once end-to-end tới Database.', reality: 'Idempotent Producer chỉ chống trùng khi ghi vào Kafka; ghi ra DB ngoài vẫn cần Idempotent Consumer hoặc Outbox.' },
      { myth: 'Càng nhiều Partition thì Kafka càng nhanh.', reality: 'Quá nhiều Partition làm tăng số file descriptor, thời gian rebalance và độ trễ leader election.' },
    ],
  },

  'backend:rabbitmq-deep-dive-amqp': {
    mentalModel: {
      summary:
        'RabbitMQ là Smart Broker / Dumb Consumer theo chuẩn AMQP: Exchange chịu trách nhiệm định tuyến linh hoạt (`Direct`, `Topic`, `Fanout`, `Headers`) tới các Queue, còn Broker theo dõi trạng thái ACK của từng message. Trong production, Quorum Queues (Raft) đảm bảo an toàn dữ liệu, kết hợp Publisher Confirms, Prefetch QoS và chuỗi Retry Queue dùng `TTL + DLX`.',
      analogyTitle: 'Bưu điện phân loại thư thông minh',
      analogy:
        'Exchange giống nhân viên phân loại đọc địa chỉ trên phong bì (`order.paid.vn`) để bỏ vào đúng hòm thư (Queue). Nhân viên giao thư (Consumer) chỉ nhận tối đa 20 lá mỗi lượt (`prefetch = 20`) và phải ký xác nhận (`ACK`) sau khi giao xong.',
    },
    howItWorks: [
      { step: 1, title: 'Publisher Confirms', detail: 'Producer gửi message tới Exchange và đợi Broker trả Confirm bất đồng bộ sau khi Quorum Queue ghi Raft quorum.' },
      { step: 2, title: 'Exchange Routing', detail: 'Exchange khớp `routingKey` với các Binding (chính xác hoặc wildcard `*`, `#`) để đẩy vào một hoặc nhiều Queue.' },
      { step: 3, title: 'Prefetch QoS Delivery', detail: 'Broker đẩy tối đa `prefetchCount` message chưa ACK tới mỗi Consumer để cân bằng tải và tránh OOM.' },
      { step: 4, title: 'TTL + DLX Delayed Retry', detail: 'Message lỗi được NACK sang `retry.30s.q`; khi hết TTL, DLX tự động chuyển ngược về `main.q` để thử lại.' },
    ],
    comparison: {
      title: 'So sánh Quorum Queues vs Classic Queues vs RabbitMQ Streams',
      headers: ['Tiêu chí', 'Classic Queue', 'Quorum Queue', 'RabbitMQ Stream'],
      rows: [
        ['Cơ chế HA', 'Mirrored (đã deprecated)', 'Raft Consensus', 'Append-only Log + Raft'],
        ['Xóa sau khi ACK', 'Có', 'Có', 'Không — giữ lại theo retention'],
        ['Replay lịch sử', 'Không', 'Không', 'Có (theo offset/timestamp)'],
        ['Throughput', 'Trung bình', 'Cao & an toàn', 'Rất cao (hàng triệu msg/s)'],
      ],
    },
    whenToUse: [
      'Cần định tuyến phức tạp theo pattern (`Topic Exchange`) hoặc header.',
      'Cần Work Queue xóa message ngay sau khi xử lý xong hoặc Delayed Retry bằng TTL + DLX.',
      'Cần kiểm soát chặt chẽ độ đồng đều phân phối task giữa các worker bằng `prefetch`.',
    ],
    whenNotToUse: [
      'Không nối 1 RabbitMQ cluster xuyên qua nhiều region WAN (nên dùng Federation hoặc Shovel).',
      'Không đặt `prefetch = 0` trên production.',
      'Không lưu hàng trăm GB tồn đọng lâu dài trong Quorum Queue (hãy dùng RabbitMQ Streams hoặc Kafka).',
    ],
    misconceptions: [
      { myth: 'RabbitMQ chỉ gửi được 1 message cho 1 consumer.', reality: 'Với Fanout/Topic Exchange hoặc RabbitMQ Streams, 1 message có thể phát tán tới nhiều queue/consumer.' },
      { myth: 'AMQP Transactions (`txSelect`) nhanh hơn Publisher Confirms.', reality: 'Transactions đồng bộ chậm hơn Publisher Confirms tới ~100 lần.' },
    ],
  },

  'backend:stream-processing-flink-kafka-streams': {
    mentalModel: {
      summary:
        'Stream Processing xử lý dữ liệu liên tục ngay khi vừa phát sinh thay vì đợi gom batch cuối ngày. Trái tim của tính toán luồng chính xác là tách biệt **Event Time** khỏi **Processing Time**, dùng **Watermark** để cân bằng giữa độ trễ và dữ liệu đến muộn (late data), và lưu trạng thái trung gian trên RocksDB có sao lưu changelog.',
      analogyTitle: 'Chuyến xe buýt chốt cửa theo giờ ghi trên vé',
      analogy:
        'Event Time là giờ ghi trên vé của hành khách; Watermark là mốc thời gian tài xế chờ thêm tối đa 5 phút cho khách kẹt xe trước khi đóng cửa chốt sổ chuyến đó (Window).',
    },
    howItWorks: [
      { step: 1, title: 'Extract Event Time', detail: 'Timestamp Assigner đọc thời gian phát sinh thực tế từ payload sự kiện.' },
      { step: 2, title: 'Advance Watermark', detail: 'Engine tính `Watermark = maxEventTime - maxOutOfOrderness` để biết mốc an toàn đóng window.' },
      { step: 3, title: 'Update RocksDB State', detail: 'Các phép đếm/tổng hợp/join cập nhật state cục bộ trên RocksDB và backup changelog.' },
      { step: 4, title: 'Emit & Handle Late Data', detail: 'Khi Watermark vượt qua cuối window, kết quả được đẩy ra Sink; sự kiện quá trễ đi vào Side Output.' },
    ],
    comparison: {
      title: 'Ma trận chọn Messaging & Streaming Platform',
      headers: ['Nền tảng', 'Điểm mạnh nhất', 'Replay / Retention', 'Trường hợp nên chọn'],
      rows: [
        ['Apache Kafka', 'Log phân tán throughput cực cao', 'Có (ngày/tuần/compact)', 'Event backbone, CDC, Stream processing'],
        ['RabbitMQ', 'Routing linh hoạt, RPC, TTL+DLX', 'Không (trừ Streams)', 'Task queue, microservices routing phức tạp'],
        ['Redis Streams', 'Độ trễ sub-ms, siêu nhẹ', 'Có (giới hạn RAM)', 'Hệ thống nhỏ/vừa đã có sẵn Redis'],
        ['AWS SQS / SNS', 'Serverless zero-ops, tự scale', 'Không (chỉ DLQ)', 'Cloud-native muốn giảm chi phí vận hành'],
      ],
    },
    whenToUse: [
      'Cần tính toán tổng hợp realtime theo cửa sổ thời gian (doanh thu 5 phút, phát hiện gian lận).',
      'Cần làm giàu sự kiện (KStream-KTable join) mà không gọi API đồng bộ.',
      'Cần kết quả nhất quán dù replay lại dữ liệu lịch sử.',
    ],
    whenNotToUse: [
      'Không dựng Apache Flink cluster chỉ cho các tác vụ CRUD hoặc lọc/biến đổi stateless đơn giản.',
      'Không dùng Processing Time cho báo cáo tài chính/SLA.',
      'Không join 2 KStream lớn với cửa sổ thời gian quá dài nếu chưa tính toán dung lượng SSD cho RocksDB.',
    ],
    misconceptions: [
      { myth: 'Tumbling Window và Hopping Window giống nhau.', reality: 'Tumbling không chồng lấn (mỗi event vào đúng 1 window); Hopping có thể chồng lấn (1 event vào nhiều window).' },
      { myth: 'Watermark giúp ngăn chặn 100% dữ liệu đến trễ.', reality: 'Watermark chỉ là ngưỡng đánh đổi giữa độ trễ và độ đầy đủ; vẫn cần Side Output hoặc Allowed Lateness.' },
    ],
  },

  'backend:java-concurrency-jmm-deep-dive': {
    mentalModel: {
      summary:
        'Lập trình đa luồng trong Java không chỉ là tạo `Thread` mà là kiểm soát **Visibility**, **Ordering** và **Atomicity** theo **Java Memory Model (JMM)**. Trên thực tế production, hiểu đúng thứ tự nhận task của `ThreadPoolExecutor`, tránh làm nghẽn `ForkJoinPool.commonPool()`, và chọn đúng `LongAdder` / `StampedLock` / `StructuredTaskScope` quyết định trực tiếp độ ổn định dưới tải cao.',
      analogyTitle: 'Bàn làm việc riêng và Bảng thông báo chung',
      analogy:
        'Mỗi CPU core có sổ tay riêng (L1/L2 Cache). Nếu không có quy tắc `volatile` hoặc `synchronized` (Happens-Before), một nhân viên sửa số liệu trên sổ tay riêng mà không dán lên bảng chung thì người khác sẽ đọc mãi số cũ.',
    },
    howItWorks: [
      { step: 1, title: 'Happens-Before Guarantee', detail: 'Ghi `volatile` hoặc thoát `synchronized` đẩy dữ liệu từ CPU cache ra bộ nhớ chính để thread đọc sau nhìn thấy.' },
      { step: 2, title: 'Lock-Free CAS & LongAdder', detail: 'Atomic dùng lệnh CPU CAS; `LongAdder` tách nhiều cell giảm xung đột cache line khi đếm tần suất cao.' },
      { step: 3, title: 'ThreadPoolExecutor Queueing', detail: 'Task mới vào Core Threads -> Bounded Queue -> Extra Threads (tới Max) -> Rejection Policy.' },
      { step: 4, title: 'Structured Concurrency', detail: '`StructuredTaskScope` quản lý vòng đời subtask theo scope, tự động hủy nhánh thừa khi fail-fast.' },
    ],
    comparison: {
      title: 'So sánh cơ chế đồng bộ hóa trong Java',
      headers: ['Cơ chế', 'Visibility', 'Atomicity', 'Phù hợp nhất khi'],
      rows: [
        ['volatile', 'Có', 'Không (chỉ đọc/ghi đơn)', 'Cờ trạng thái boolean, Double-Checked Locking'],
        ['AtomicLong / CAS', 'Có', 'Có', 'Biến đếm/ID contention thấp–trung bình'],
        ['LongAdder', 'Có', 'Có (cuối cùng qua sum())', 'Metrics/counters contention cực cao'],
        ['StampedLock', 'Có', 'Có', 'Dữ liệu 99% đọc, 1% ghi (Optimistic Read)'],
      ],
    },
    whenToUse: [
      'Luôn dùng Bounded Queue (`ArrayBlockingQueue`) cho `ThreadPoolExecutor` để kích hoạt `maxPoolSize` và backpressure.',
      'Luôn truyền Executor riêng vào `CompletableFuture.supplyAsync(fn, executor)` khi có I/O.',
      'Dùng `LongAdder` cho bộ đếm throughput cao thay vì `AtomicLong`.',
    ],
    whenNotToUse: [
      'Không dùng `volatile` cho phép toán `count++`.',
      'Không gọi `StampedLock` lồng nhau (không hỗ trợ reentrant).',
      'Không dùng `ThreadLocal` chứa object nặng trên hàng triệu Virtual Threads.',
    ],
    misconceptions: [
      { myth: '`ThreadPoolExecutor` sẽ tạo tới `maxPoolSize` ngay khi `corePoolSize` bận.', reality: 'Nó đẩy vào `workQueue` trước; chỉ khi queue ĐẦY mới tạo thêm thread vượt `corePoolSize`.' },
      { myth: '`CompletableFuture.supplyAsync` tự động tạo thread mới không giới hạn.', reality: 'Mặc định nó dùng `ForkJoinPool.commonPool()` có kích thước rất nhỏ bằng số CPU cores - 1.' },
    ],
  },

  'backend:mysql-innodb-internals-tuning': {
    mentalModel: {
      summary:
        'Khác với PostgreSQL lưu dòng ở Heap tách rời, **MySQL InnoDB** lưu toàn bộ dữ liệu bảng ngay tại Leaf Page của **Clustered Index (B+Tree theo Primary Key)**. Mọi Secondary Index đều trỏ về PK (gây Double-Lookup nếu thiếu Covering Index). Đồng thời, cơ chế **Next-Key Lock** (Record + Gap Lock) trong `REPEATABLE READ` và **Two-Phase Commit** giữa Redo Log và Binlog là chìa khóa để giải quyết deadlock và đảm bảo zero data loss.',
      analogyTitle: 'Từ điển xếp theo Số thứ tự và Danh mục tra cứu phụ',
      analogy:
        'Clustered Index giống cuốn từ điển xếp thẳng theo mã số (PK) chứa đầy đủ nội dung. Secondary Index giống mục lục phụ theo Tên: muốn đọc chi tiết, bạn phải tra Tên lấy mã số rồi lật lại cuốn từ điển chính (Double-Lookup).',
    },
    howItWorks: [
      { step: 1, title: 'Clustered & Secondary Lookup', detail: 'Truy vấn qua Secondary Index lấy PK rồi tra lại Clustered Index, trừ khi mọi cột đã nằm trong Covering Index.' },
      { step: 2, title: 'Buffer Pool & Change Buffer', detail: 'Đọc/ghi diễn ra trên trang 16KB trong Buffer Pool; ghi secondary index chưa có trong RAM được gộp qua Change Buffer.' },
      { step: 3, title: 'Next-Key Locking', detail: 'Trong `REPEATABLE READ`, InnoDB khóa cả bản ghi lẫn khoảng trống xung quanh `(low, high]` để chống Phantom Read.' },
      { step: 4, title: '2PC Redo & Binlog', detail: 'Khi commit, InnoDB chuẩn bị Redo Log, ghi Binlog rồi đánh dấu commit để Crash Recovery và Replication luôn khớp.' },
    ],
    comparison: {
      title: 'So sánh PostgreSQL vs MySQL InnoDB Internals',
      headers: ['Đặc điểm', 'PostgreSQL', 'MySQL InnoDB'],
      rows: [
        ['Lưu trữ bảng', 'Heap Table tách rời Index', 'Clustered Index theo Primary Key'],
        ['MVCC', 'Tạo tuple mới ngay trong Heap (cần Autovacuum)', 'Dùng Undo Log Rollback Segment'],
        ['Isolation mặc định', 'READ COMMITTED', 'REPEATABLE READ (có Gap/Next-Key Lock)'],
        ['Online DDL bảng lớn', 'CREATE INDEX CONCURRENTLY', 'ALGORITHM=INSTANT hoặc gh-ost'],
      ],
    },
    whenToUse: [
      'Chọn Primary Key tăng dần và nhỏ gọn (`BIGINT AUTO_INCREMENT` hoặc `UUIDv7`).',
      'Tạo Covering Index cho các truy vấn đọc tần suất cao để loại bỏ Double-Lookup.',
      'Dùng `ALGORITHM=INSTANT` hoặc `gh-ost` khi thêm cột/index trên bảng hàng chục triệu dòng.',
    ],
    whenNotToUse: [
      'Không dùng UUIDv4 ngẫu nhiên làm Primary Key trên bảng ghi lớn.',
      'Không chạy `ALTER TABLE` mặc định trực tiếp trên bảng production đang có traffic cao.',
      'Không bỏ qua `SHOW ENGINE INNODB STATUS` khi gặp deadlock lặp lại.',
    ],
    misconceptions: [
      { myth: 'MySQL `REPEATABLE READ` vẫn bị Phantom Read nên không an toàn.', reality: 'InnoDB dùng Next-Key Lock (Record + Gap Lock) để ngăn chặn Phantom Read ngay trong `REPEATABLE READ`.' },
      { myth: 'Đổi sang UUID làm Primary Key không ảnh hưởng gì tới Secondary Index.', reality: 'Mỗi Secondary Index đều lưu kèm PK ở leaf node, nên PK to sẽ làm phình toàn bộ Secondary Index.' },
    ],
  },

  'backend:notification-system-design': {
    mentalModel: {
      summary:
        'Hệ thống thông báo đa kênh ở quy mô hàng chục triệu lượt/ngày không khó ở việc gọi API gửi tin, mà ở **cô lập độ ưu tiên (Bulkhead)** để chiến dịch Marketing không làm chậm mã OTP, **chống gửi trùng (Deduplication)**, **tôn trọng giới hạn/giờ nghỉ người dùng (Rate Limit & Quiet Hours)** và **tự động chuyển nhà cung cấp (Multi-Vendor Failover)**.',
      analogyTitle: 'Bệnh viện phân luồng Cấp cứu và Khám định kỳ',
      analogy:
        'Xe cấp cứu (P0 OTP) luôn có làn đường và bác sĩ trực riêng, không bao giờ phải xếp hàng chung với đoàn người đi khám sức khỏe định kỳ (P3 Marketing).',
    },
    howItWorks: [
      { step: 1, title: 'Validate & Deduplicate', detail: 'Notification API kiểm tra schema, template và gắn `notification_id` chống trùng.' },
      { step: 2, title: 'Priority Queue Routing', detail: 'Đẩy vào queue riêng theo mức P0 (OTP) -> P3 (Marketing) để cô lập SLA.' },
      { step: 3, title: 'Preferences & Frequency Cap', detail: 'Worker kiểm tra opt-out, Quiet Hours và Redis rate-limit theo user (trừ P0).' },
      { step: 4, title: 'Vendor Failover & Webhook', detail: 'Gửi qua vendor chính (có Circuit Breaker failover sang vendor phụ) và nhận webhook xử lý bounce.' },
    ],
    comparison: {
      title: 'Phân tầng SLA theo Priority trong Notification System',
      headers: ['Mức độ', 'Ví dụ', 'SLA độ trễ', 'Áp dụng Opt-out / Quiet Hours'],
      rows: [
        ['P0 · Critical', 'OTP đăng nhập, cảnh báo bảo mật', '< 2 giây', 'Không (luôn gửi)'],
        ['P1 · Transactional', 'Xác nhận thanh toán, giao hàng', '< 10 giây', 'Chỉ theo kênh thiết yếu'],
        ['P2 · Social', 'Bình luận, lượt thích mới', '< 1 phút', 'Có (gom batch/digest)'],
        ['P3 · Marketing', 'Khuyến mãi, bản tin tuần', 'Vài phút – giờ', 'Bắt buộc tuân thủ 100%'],
      ],
    },
    whenToUse: [
      'Tách riêng queue và worker pool cho P0 (OTP) và P3 (Marketing).',
      'Tích hợp tối thiểu 2 nhà cung cấp (ví dụ SES + SendGrid, Twilio + Vonage) qua Circuit Breaker.',
      'Lắng nghe Webhook Hard-Bounce để tự động vô hiệu hóa email/device token chết.',
    ],
    whenNotToUse: [
      'Không gọi API vendor đồng bộ trực tiếp trong luồng HTTP request của user.',
      'Không gửi P3 Marketing khi chưa kiểm tra Quiet Hours theo múi giờ người dùng.',
      'Không bỏ qua Deduplication key khi worker có cơ chế retry.',
    ],
    misconceptions: [
      { myth: 'Chỉ cần 1 hàng đợi Kafka/RabbitMQ chung rồi sort theo priority là đủ.', reality: 'Queue chung vẫn có thể bị nghẽn worker pool; phải tách cả queue lẫn worker pool riêng cho P0.' },
      { myth: 'Gửi càng nhiều thông báo marketing càng tăng doanh thu.', reality: 'Gửi quá ngưỡng làm tăng tỷ lệ opt-out và hard-bounce, khiến domain bị đánh dấu Spam.' },
    ],
  },
}
