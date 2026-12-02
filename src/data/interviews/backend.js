export default [
  // =========================================================================
  // JUNIOR (be-1 .. be-10)
  // =========================================================================
  {
    id: 'be-1',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Index trong SQL hoạt động như thế nào (B-Tree) và khi nào việc đánh index lại làm chậm hệ thống?',
    questionEn: 'How does a SQL B-Tree index work, and when can adding an index actually slow down the system?',
    topicRef: { trackId: 'backend', slug: 'sql' },
    timeLimitSec: 240,
    keyPoints: [
      'B-Tree (balanced tree) giữ các khóa được sắp xếp theo thứ tự, cho phép tìm kiếm, range scan và sorting với độ phức tạp O(log N) thay vì full table scan O(N).',
      'Composite index tuân theo quy tắc leftmost prefix: index trên (a, b, c) hỗ trợ query lọc theo (a), (a, b), (a, b, c) nhưng không hiệu quả nếu chỉ lọc theo (b) hoặc (c).',
      'Trade-off của index: mỗi thao tác INSERT, UPDATE, DELETE phải cập nhật lại cấu trúc cây index và tốn thêm dung lượng lưu trữ (disk/memory).',
      'Tránh đánh index trên cột có cardinality thấp (như boolean/gender) hoặc bảng quá nhỏ nơi sequential scan nhanh hơn.'
    ],
    redFlags: [
      'Nghĩ rằng index luôn làm mọi query nhanh hơn mà không biết chi phí write amplification.',
      'Không giải thích được leftmost prefix hoặc sự khác biệt giữa clustered và non-clustered index.'
    ],
    followUps: [
      'Làm thế nào để đọc output của EXPLAIN ANALYZE khi nghi ngờ query không dùng index?',
      'Covering index là gì và khi nào nên dùng INCLUDE columns?'
    ],
    sampleFramework: '1. Cấu trúc B-Tree & O(log N) lookup -> 2. Leftmost prefix & covering index -> 3. Chi phí write (INSERT/UPDATE/DELETE) & storage -> 4. Cách kiểm tra bằng EXPLAIN ANALYZE.'
  },
  {
    id: 'be-2',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Sự khác biệt giữa tìm kiếm bằng SQL LIKE "%keyword%" và Full-Text Search (Inverted Index) là gì?',
    questionEn: 'What is the difference between SQL LIKE "%keyword%" and Full-Text Search using an Inverted Index?',
    topicRef: { trackId: 'backend', slug: 'search' },
    timeLimitSec: 210,
    keyPoints: [
      'LIKE "%keyword%" với wildcard ở đầu không thể sử dụng B-Tree index thông thường, dẫn đến full table scan O(N).',
      'Full-Text Search (Elasticsearch, PostgreSQL GIN/tsvector) sử dụng Inverted Index: ánh xạ từ từng token/từ đã chuẩn hóa tới danh sách document IDs chứa từ đó.',
      'Pipeline xử lý text gồm tokenization, lowercasing, stop-words removal và stemming/lemmatization, hỗ trợ ranking theo độ liên quan (BM25/TF-IDF).',
      'Nếu vẫn cần substring search trong PostgreSQL, có thể cân nhắc pg_trgm (trigram GIN/GiST index) cho dữ liệu vừa phải.'
    ],
    redFlags: [
      'Đề xuất dùng B-Tree index để tăng tốc LIKE "%abc%".',
      'Không phân biệt được exact match/prefix match với full-text relevance ranking.'
    ],
    followUps: [
      'Làm thế nào để đồng bộ dữ liệu từ PostgreSQL sang Elasticsearch một cách đáng tin cậy?',
      'Khi nào chỉ cần PostgreSQL Full-Text Search là đủ thay vì dựng thêm Elasticsearch?'
    ],
    sampleFramework: '1. Vấn đề của LIKE "%...%" (full scan) -> 2. Cơ chế Inverted Index & text analysis -> 3. Relevance scoring (BM25) -> 4. Lựa chọn thực tế (pg_trgm/tsvector vs Elasticsearch).'
  },
  {
    id: 'be-3',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'So sánh Offset Pagination và Cursor (Keyset) Pagination. Khi nào nên dùng loại nào?',
    questionEn: 'Compare Offset Pagination and Cursor (Keyset) Pagination. When should you use each?',
    topicRef: { trackId: 'backend', slug: 'pagination' },
    timeLimitSec: 240,
    keyPoints: [
      'Offset pagination (LIMIT/OFFSET) đơn giản, hỗ trợ nhảy trực tiếp đến trang bất kỳ (page 10), nhưng chậm dần khi offset lớn vì DB vẫn phải đọc và bỏ qua N dòng đầu.',
      'Offset pagination dễ bị trùng hoặc sót bản ghi (drift) khi có dữ liệu mới được chèn hoặc xóa giữa các lần chuyển trang.',
      'Cursor pagination dùng điều kiện WHERE (created_at, id) < (last_created_at, last_id) kết hợp index, giữ hiệu năng ổn định O(log N) ở mọi độ sâu.',
      'Cursor pagination phù hợp cho infinite scroll / feeds; Offset phù hợp cho admin table cần nhảy trang và tổng số trang.'
    ],
    redFlags: [
      'Không biết vấn đề hiệu năng của OFFSET lớn (ví dụ OFFSET 1000000).',
      'Dùng cursor chỉ dựa trên một cột không unique (như created_at) gây mất dữ liệu khi trùng timestamp.'
    ],
    followUps: [
      'Làm sao thiết kế cursor an toàn để client không tự ý sửa giá trị bên trong?',
      'Nếu product yêu cầu hiển thị tổng số trang trên bảng dữ liệu lớn, bạn tối ưu COUNT(*) như thế nào?'
    ],
    sampleFramework: '1. Cơ chế & nhược điểm Offset (deep offset scan, data drift) -> 2. Cơ chế Cursor/Keyset (tie-breaker unique ID) -> 3. Use case phù hợp cho từng loại.'
  },
  {
    id: 'be-4',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'ACID trong Database Transaction là gì? Giải thích ngắn gọn các Isolation Levels phổ biến.',
    questionEn: 'What is ACID in Database Transactions? Briefly explain common Isolation Levels.',
    topicRef: { trackId: 'backend', slug: 'transaction' },
    timeLimitSec: 270,
    keyPoints: [
      'ACID gồm Atomicity (toàn bộ thành công hoặc rollback), Consistency (đảm bảo invariant/constraint), Isolation (các transaction đồng thời không làm hỏng nhau), Durability (lưu bền vững sau commit).',
      'Các hiện tượng bất thường khi đồng thời: Dirty Read, Non-Repeatable Read, Phantom Read.',
      '4 Isolation Levels chuẩn SQL: Read Uncommitted, Read Committed (mặc định của PostgreSQL), Repeatable Read (mặc định của MySQL InnoDB), Serializable.',
      'Isolation càng cao thì tính đúng đắn càng lớn nhưng khả năng concurrency giảm do lock hoặc serialization failure.'
    ],
    redFlags: [
      'Nhầm lẫn giữa Consistency trong ACID (data invariants) với Consistency trong CAP theorem.',
      'Không nêu được sự khác biệt giữa Non-Repeatable Read và Phantom Read.'
    ],
    followUps: [
      'SELECT ... FOR UPDATE hoạt động như thế nào và khi nào cần dùng nó?',
      'Deadlock xảy ra khi nào và ứng dụng nên xử lý thế nào khi DB báo lỗi deadlock?'
    ],
    sampleFramework: '1. Định nghĩa 4 chữ cái ACID -> 2. 3 read phenomena -> 3. 4 Isolation levels & mặc định của Postgres/MySQL -> 4. Trade-off giữa correctness và throughput.'
  },
  {
    id: 'be-5',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Lỗi N+1 Query là gì? Hãy nêu nguyên nhân thường gặp và cách khắc phục.',
    questionEn: 'What is the N+1 Query problem? Explain common causes and how to fix it.',
    topicRef: { trackId: 'backend', slug: 'n1query' },
    timeLimitSec: 210,
    keyPoints: [
      'N+1 xảy ra khi ứng dụng chạy 1 query lấy danh sách N bản ghi cha, rồi lặp qua từng bản ghi để chạy thêm N query lấy dữ liệu con.',
      'Thường gặp khi dùng ORM với lazy loading (ví dụ truy cập order.user trong vòng lặp hoặc khi serialize JSON).',
      'Cách khắc phục: Eager loading (JOIN FETCH hoặc IN clause batching như WHERE user_id IN (...)), hoặc dùng DataLoader (batching + per-request caching) cho GraphQL.',
      'Phát hiện bằng SQL query logging, APM traces, hoặc test assertion đếm số lượng query.'
    ],
    redFlags: [
      'Chỉ đề xuất tăng connection pool hoặc nâng cấp DB thay vì sửa query.',
      'Không biết rằng dùng JOIN cho quan hệ 1-N có thể gây nhân bản dữ liệu (Cartesian explosion) nếu không cẩn thận.'
    ],
    followUps: [
      'Khi nào nên dùng WHERE IN (...) batching thay vì LEFT JOIN?',
      'DataLoader giải quyết N+1 trong GraphQL theo cơ chế nào?'
    ],
    sampleFramework: '1. Định nghĩa & ví dụ cụ thể (1 + N queries) -> 2. Nguyên nhân (ORM lazy loading) -> 3. Giải pháp (Eager loading, IN batching, DataLoader) -> 4. Cách phát hiện.'
  },
  {
    id: 'be-6',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Khi thiết kế RESTful API, bạn xử lý HTTP methods, status codes và versioning như thế nào?',
    questionEn: 'When designing a RESTful API, how do you handle HTTP methods, status codes, and versioning?',
    topicRef: { trackId: 'backend', slug: 'api-design' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng đúng ngữ nghĩa HTTP methods: GET (safe, idempotent), POST (tạo mới, non-idempotent), PUT (thay thế toàn bộ, idempotent), PATCH (cập nhật một phần), DELETE (idempotent).',
      'Status codes rõ ràng: 200/201/204 cho thành công, 400 (validation), 401 (chưa xác thực), 403 (không có quyền), 404 (không tìm thấy), 409 (conflict), 429 (rate limit), 5xx (lỗi server).',
      'Format lỗi nhất quán (ví dụ RFC 7807 Problem Details hoặc { code, message, details }) để client dễ xử lý.',
      'Versioning qua URL path (/v1/...) hoặc header; ưu tiên backward-compatible changes (thêm field optional) trước khi bump version.'
    ],
    redFlags: [
      'Trả về HTTP 200 cho mọi response kể cả khi có lỗi nghiệp vụ.',
      'Nhầm lẫn giữa 401 Unauthorized và 403 Forbidden.'
    ],
    followUps: [
      'Sự khác biệt giữa PUT và PATCH là gì?',
      'Làm sao thiết kế API cho một thao tác mất nhiều thời gian (long-running operation)?'
    ],
    sampleFramework: '1. Resource naming & HTTP verbs -> 2. Status codes chuẩn -> 3. Error payload thống nhất -> 4. Chiến lược API versioning & backward compatibility.'
  },
  {
    id: 'be-7',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Làm thế nào để phòng chống SQL Injection, XSS và CSRF trong ứng dụng Backend?',
    questionEn: 'How do you prevent SQL Injection, XSS, and CSRF in a Backend application?',
    topicRef: { trackId: 'backend', slug: 'security' },
    timeLimitSec: 270,
    keyPoints: [
      'SQL Injection: luôn dùng Parameterized Queries / Prepared Statements; không bao giờ nối chuỗi trực tiếp input của user vào câu SQL.',
      'XSS (Cross-Site Scripting): escape/encode output theo ngữ cảnh, sanitize HTML nếu cho phép rich text, bật Content-Security-Policy (CSP) và đặt HttpOnly cho cookie nhạy cảm.',
      'CSRF (Cross-Site Request Forgery): dùng SameSite=Lax/Strict cookie, CSRF token (Synchronizer Token hoặc Double Submit Cookie), và kiểm tra Origin/Referer header.',
      'Áp dụng nguyên tắc defense-in-depth: validate input ở server, principle of least privilege cho DB user.'
    ],
    redFlags: [
      'Nghĩ rằng chỉ cần validate/filter ký tự đặc biệt bằng regex ở frontend là đủ chống SQL Injection.',
      'Không phân biệt được XSS (chạy script phía client) và CSRF (lợi dụng cookie tự động gửi).'
    ],
    followUps: [
      'Nếu dùng JWT lưu trong localStorage thay vì Cookie, rủi ro XSS và CSRF thay đổi thế nào?',
      'Làm sao xử lý an toàn khi cần sort động (ORDER BY column_name) từ input của user?'
    ],
    sampleFramework: '1. SQLi -> Prepared Statements & allowlist cho dynamic identifiers -> 2. XSS -> Output encoding, CSP, HttpOnly -> 3. CSRF -> SameSite cookie & CSRF tokens.'
  },
  {
    id: 'be-8',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Ba trụ cột của Observability (Logs, Metrics, Traces) khác nhau như thế nào và dùng mỗi loại khi nào?',
    questionEn: 'How do the three pillars of Observability (Logs, Metrics, Traces) differ, and when do you use each?',
    topicRef: { trackId: 'backend', slug: 'observability' },
    timeLimitSec: 240,
    keyPoints: [
      'Metrics là các số liệu tổng hợp theo thời gian (CPU, RPS, latency p95/p99, error rate) — rẻ, nhẹ, dùng để alerting và theo dõi xu hướng.',
      'Logs là bản ghi sự kiện rời rạc (nên dùng structured JSON logging kèm requestId/traceId) — dùng để điều tra chi tiết nguyên nhân lỗi.',
      'Distributed Traces theo dõi hành trình một request đi qua nhiều services/DB (spans, parent-child) — dùng để tìm bottleneck độ trễ.',
      'Kết hợp cả 3 bằng correlation ID / traceId để đi từ alert (Metric) -> request chậm (Trace) -> chi tiết lỗi (Log).'
    ],
    redFlags: [
      'Log toàn bộ payload nhạy cảm (password, token, PII) ra file log.',
      'Chỉ dùng console.log text thuần mà không có structured logging hay correlation ID.'
    ],
    followUps: [
      'Tại sao nên theo dõi p95/p99 latency thay vì chỉ nhìn average latency?',
      'Khi nào cần áp dụng sampling cho traces?'
    ],
    sampleFramework: '1. Metrics (What is broken / alerting) -> 2. Traces (Where is it slow) -> 3. Logs (Why did it fail) -> 4. Correlation bằng traceId & bảo mật log.'
  },
  {
    id: 'be-9',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Phân biệt Unit Test, Integration Test và End-to-End (E2E) Test theo Test Pyramid.',
    questionEn: 'Differentiate Unit Tests, Integration Tests, and End-to-End (E2E) Tests according to the Test Pyramid.',
    topicRef: { trackId: 'backend', slug: 'testing' },
    timeLimitSec: 210,
    keyPoints: [
      'Unit Test kiểm tra một hàm/module độc lập, mock các dependencies bên ngoài — chạy cực nhanh, số lượng nhiều nhất.',
      'Integration Test kiểm tra sự phối hợp giữa code và hạ tầng thật (DB, Redis, message broker qua Docker/Testcontainers) hoặc giữa các modules.',
      'E2E Test kiểm tra toàn bộ luồng từ góc nhìn người dùng/API gateway — chậm, dễ flaky, chỉ nên giữ cho các critical user journeys.',
      'Mocking quá mức ở tầng DB có thể khiến test pass nhưng code vẫn lỗi SQL thật khi chạy production.'
    ],
    redFlags: [
      'Viết E2E test cho mọi trường hợp nhỏ lẻ (Ice-cream cone anti-pattern).',
      'Không biết cách cô lập dữ liệu giữa các integration tests.'
    ],
    followUps: [
      'Testcontainers giải quyết vấn đề gì trong Integration Test?',
      'Code coverage cao (ví dụ 90%) có đảm bảo không còn bug không?'
    ],
    sampleFramework: '1. Test Pyramid (tỷ lệ, tốc độ, chi phí) -> 2. Vai trò từng loại -> 3. Chiến lược mock vs real dependencies (Testcontainers).'
  },
  {
    id: 'be-10',
    role: 'Backend Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Quy trình CI/CD cơ bản cho một Backend service gồm những bước nào và làm sao deploy không bị downtime?',
    questionEn: 'What are the core steps of a CI/CD pipeline for a Backend service, and how do you achieve zero-downtime deployment?',
    topicRef: { trackId: 'backend', slug: 'cicd-deploy' },
    timeLimitSec: 240,
    keyPoints: [
      'CI (Continuous Integration): lint/format, build, chạy unit/integration tests, security/dependency scan, đóng gói artifact (Docker image).',
      'CD (Continuous Deployment/Delivery): deploy lên staging, chạy smoke tests, rồi đẩy lên production.',
      'Zero-downtime deployment: Rolling update hoặc Blue-Green deployment kết hợp health check (/healthz, /readyz) và graceful shutdown (đợi request đang chạy xong trước khi tắt process).',
      'Database migration phải tương thích ngược (expand-and-contract) để code cũ và code mới chạy song song không bị lỗi.'
    ],
    redFlags: [
      'Restart server trực tiếp mà không có health check hay graceful shutdown.',
      'Chạy migration xóa cột ngay lập tức trước khi code mới được rollout hoàn toàn.'
    ],
    followUps: [
      'Sự khác biệt giữa Liveness probe và Readiness probe trong Kubernetes là gì?',
      'Khi deploy lỗi trên production, bạn rollback như thế nào?'
    ],
    sampleFramework: '1. CI stages -> 2. CD strategies (Rolling, Blue-Green, Canary) -> 3. Health checks & graceful shutdown -> 4. Backward-compatible DB migrations.'
  },

  // =========================================================================
  // MIDDLE (be-11 .. be-20)
  // =========================================================================
  {
    id: 'be-11',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'So sánh các chiến lược Caching (Cache-Aside, Write-Through, Write-Behind) và cách xử lý Cache Stampede.',
    questionEn: 'Compare Caching strategies (Cache-Aside, Write-Through, Write-Behind) and how to handle Cache Stampede.',
    topicRef: { trackId: 'backend', slug: 'caching' },
    timeLimitSec: 300,
    keyPoints: [
      'Cache-Aside (Lazy Loading): App đọc cache trước, miss thì đọc DB rồi ghi vào cache. Phổ biến nhất, nhưng lần đầu bị miss và có thể stale data.',
      'Write-Through: Ghi đồng bộ vào cache và DB cùng lúc — dữ liệu nhất quán hơn nhưng tăng write latency.',
      'Write-Behind (Write-Back): Ghi vào cache trước, flush xuống DB bất đồng bộ — throughput ghi rất cao nhưng có rủi ro mất dữ liệu nếu cache crash.',
      'Cache Stampede (Thundering Herd): khi hot key hết hạn, hàng loạt request cùng đập vào DB. Khắc phục bằng distributed lock/singleflight, probabilistic early expiration, hoặc stale-while-revalidate.'
    ],
    redFlags: [
      'Không đề cập đến vấn đề cache invalidation hoặc stale data.',
      'Không có giải pháp cho Cache Penetration (request key không tồn tại liên tục).'
    ],
    followUps: [
      'Làm sao chống Cache Penetration khi user/bot liên tục query ID không tồn tại?',
      'Nên chọn TTL cố định hay thêm jitter?'
    ],
    sampleFramework: '1. 3 chiến lược & trade-offs -> 2. Cache Stampede & cách chống (singleflight, jitter TTL) -> 3. Cache Penetration (null caching, Bloom filter).'
  },
  {
    id: 'be-12',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Rate Limiter phân tán: so sánh Token Bucket, Sliding Window Log và Sliding Window Counter.',
    questionEn: 'Design a distributed Rate Limiter: compare Token Bucket, Sliding Window Log, and Sliding Window Counter.',
    topicRef: { trackId: 'backend', slug: 'rate-limiting' },
    timeLimitSec: 300,
    keyPoints: [
      'Token Bucket: cho phép burst traffic trong giới hạn bucket size, nạp token đều đặn theo rate — dùng rất phổ biến (API Gateway, Stripe).',
      'Sliding Window Log: lưu timestamp từng request (Redis Sorted Set), chính xác tuyệt đối nhưng tốn bộ nhớ khi traffic cao.',
      'Sliding Window Counter: kết hợp 2 fixed windows liền kề với trọng số — tiết kiệm bộ nhớ, tránh được boundary burst của Fixed Window.',
      'Trong môi trường phân tán dùng Redis + Lua script để đảm bảo thao tác đọc-kiểm tra-cập nhật là atomic, tránh race condition.'
    ],
    redFlags: [
      'Dùng INCR và EXPIRE thành 2 lệnh riêng lẻ không atomic (dễ bị leak key nếu crash giữa chừng).',
      'Lưu state rate limit trong bộ nhớ local của từng instance mà không đồng bộ khi có nhiều server.'
    ],
    followUps: [
      'Nếu Redis bị chậm hoặc down, Rate Limiter nên fail-open hay fail-closed?',
      'Làm sao trả về thông tin rate limit chuẩn cho client (X-RateLimit-Remaining, Retry-After)?'
    ],
    sampleFramework: '1. So sánh thuật toán (Token Bucket vs Sliding Window) -> 2. Kiến trúc Redis + Lua atomic -> 3. Edge cases (Redis failure: fail-open vs fail-closed).'
  },
  {
    id: 'be-13',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Idempotency là gì và bạn thiết kế Idempotency Key cho API thanh toán như thế nào?',
    questionEn: 'What is Idempotency, and how do you design an Idempotency Key mechanism for a payment API?',
    topicRef: { trackId: 'backend', slug: 'idempotency' },
    timeLimitSec: 270,
    keyPoints: [
      'Idempotency đảm bảo gọi cùng một request nhiều lần (do network retry/timeout) chỉ tạo ra kết quả giống như gọi một lần duy nhất.',
      'Client gửi header Idempotency-Key (UUID) cho mỗi thao tác tạo mới/thanh toán.',
      'Server lưu key kèm trạng thái (IN_PROGRESS, COMPLETED, response payload) trong DB/Redis với unique constraint.',
      'Nếu 2 request trùng key đến cùng lúc, dùng lock/unique constraint để request sau trả về 409 Conflict hoặc đợi kết quả; kiểm tra payload hash để tránh dùng lại key cho request khác.'
    ],
    redFlags: [
      'Chỉ kiểm tra "nếu key tồn tại thì bỏ qua" mà không xử lý concurrent requests đến cùng millisecond.',
      'Không lưu lại response cũ để trả về cho client khi retry.'
    ],
    followUps: [
      'Nên đặt thời gian sống (TTL) cho Idempotency Key là bao lâu?',
      'Nếu bước trừ tiền thành công nhưng bước lưu Idempotency Key bị lỗi thì xử lý sao?'
    ],
    sampleFramework: '1. Định nghĩa & lý do cần (network retries) -> 2. Luồng xử lý Idempotency-Key (Unique constraint + state machine) -> 3. Concurrent requests & payload mismatch.'
  },
  {
    id: 'be-14',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Distributed Lock hoạt động như thế nào? Phân tích rủi ro của Redis SET NX EX và vai trò của Fencing Token.',
    questionEn: 'How does a Distributed Lock work? Analyze the risks of Redis SET NX EX and the role of Fencing Tokens.',
    topicRef: { trackId: 'backend', slug: 'distributed-lock' },
    timeLimitSec: 300,
    keyPoints: [
      'Redis lock cơ bản dùng SET key value NX PX ttl để đảm bảo atomic acquire và tránh deadlock nếu client crash.',
      'Khi unlock phải dùng Lua script kiểm tra value (owner token) khớp mới DEL, tránh xóa nhầm lock của process khác.',
      'Rủi ro lớn nhất: GC pause hoặc network delay khiến lock hết hạn (TTL) trong khi process A vẫn nghĩ mình đang giữ lock -> process B lấy được lock -> cả hai cùng ghi vào DB.',
      'Fencing Token (số tăng dần do lock service cấp) giúp storage/DB từ chối các request có token cũ hơn token mới nhất đã thấy.'
    ],
    redFlags: [
      'Dùng lệnh DEL key trực tiếp khi unlock mà không kiểm tra owner token.',
      'Tin rằng Redis lock (kể cả Redlock) đảm bảo 100% mutual exclusion mà không cần Fencing Token ở tầng storage.'
    ],
    followUps: [
      'Khi nào nên dùng Redis lock vs ZooKeeper/etcd lock?',
      'Lock extension (watchdog) giải quyết được vấn đề gì và không giải quyết được vấn đề gì?'
    ],
    sampleFramework: '1. SET NX PX + Lua unlock -> 2. Vấn đề TTL expiry / GC pause -> 3. Fencing Token ở tầng DB -> 4. So sánh Redis vs etcd/ZooKeeper.'
  },
  {
    id: 'be-15',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'So sánh Kafka và RabbitMQ. Trong Message Queue, làm thế nào để đảm bảo không mất message và xử lý duplicate?',
    questionEn: 'Compare Kafka and RabbitMQ. In a Message Queue, how do you prevent message loss and handle duplicates?',
    topicRef: { trackId: 'backend', slug: 'message-queue' },
    timeLimitSec: 300,
    keyPoints: [
      'RabbitMQ là smart broker / dumb consumer (push-based, routing linh hoạt, xóa message sau khi ack); Kafka là distributed append-only log (pull-based, high throughput, giữ message theo retention, hỗ trợ replay).',
      'Chống mất message ở 3 điểm: Producer (acks=all / publisher confirms), Broker (replication + disk flush), Consumer (manual ack/commit offset chỉ sau khi xử lý xong).',
      'Hệ thống phân tán thực tế thường đạt At-Least-Once delivery, nên duplicate là không thể tránh khỏi.',
      'Consumer phải thiết kế Idempotent (dùng messageId unique constraint hoặc state check) và có Dead Letter Queue (DLQ) cho message lỗi.'
    ],
    redFlags: [
      'Auto-commit offset ngay khi nhận message trước khi xử lý xong.',
      'Cho rằng Exactly-Once delivery ở tầng network là miễn phí và không cần consumer idempotency.'
    ],
    followUps: [
      'Kafka Consumer Group hoạt động thế nào khi số consumer nhiều hơn số partition?',
      'Thiết kế retry với exponential backoff và DLQ như thế nào?'
    ],
    sampleFramework: '1. Kafka vs RabbitMQ (log vs queue, pull vs push) -> 2. Độ bền ở 3 chặng (Producer, Broker, Consumer) -> 3. At-least-once + Idempotent Consumer + DLQ.'
  },
  {
    id: 'be-16',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'So sánh 2PC (Two-Phase Commit) và Saga Pattern. Giải thích Transactional Outbox Pattern.',
    questionEn: 'Compare 2PC (Two-Phase Commit) and the Saga Pattern. Explain the Transactional Outbox Pattern.',
    topicRef: { trackId: 'backend', slug: 'distributed-transaction' },
    timeLimitSec: 330,
    keyPoints: [
      '2PC đảm bảo strong consistency nhưng là blocking protocol, giữ lock lâu, nhạy cảm với coordinator failure — kém mở rộng cho microservices.',
      'Saga chia transaction lớn thành chuỗi local transactions; nếu bước sau lỗi thì chạy compensating transactions để hoàn tác (eventual consistency).',
      'Saga có 2 dạng: Choreography (event-driven, ít coupling nhưng khó theo dõi) và Orchestration (có coordinator trung tâm, dễ quản lý luồng phức tạp).',
      'Transactional Outbox: ghi business data và event vào bảng outbox trong cùng 1 local DB transaction, sau đó worker/CDC (Debezium) đẩy event sang Kafka để tránh dual-write problem.'
    ],
    redFlags: [
      'Ghi DB xong rồi mới gọi Kafka producer ngoài transaction mà không có Outbox (lỗi dual-write).',
      'Không biết rằng compensating transaction cần phải idempotent và có thể cần retry.'
    ],
    followUps: [
      'CDC (Change Data Capture) với Debezium hoạt động tốt hơn polling bảng Outbox ở điểm nào?',
      'Làm sao xử lý khi một compensating transaction trong Saga cũng bị lỗi?'
    ],
    sampleFramework: '1. 2PC vs Saga (blocking vs eventual consistency) -> 2. Choreography vs Orchestration -> 3. Dual-write problem & Transactional Outbox.'
  },
  {
    id: 'be-17',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'Event-Driven Architecture (EDA) mang lại lợi ích gì và những thách thức nào về độ phức tạp?',
    questionEn: 'What are the benefits of Event-Driven Architecture (EDA), and what complexity challenges does it introduce?',
    topicRef: { trackId: 'backend', slug: 'event-driven' },
    timeLimitSec: 270,
    keyPoints: [
      'Lợi ích: Loose coupling giữa producer và consumer, dễ mở rộng thêm consumer mới mà không sửa producer, tăng khả năng chịu tải (buffering spikes).',
      'Thách thức: Eventual consistency (khó debug trạng thái tức thời), mất khả năng trace luồng đồng bộ nếu thiếu distributed tracing.',
      'Vấn đề ordering (đảm bảo thứ tự event theo partition key) và schema evolution (dùng Schema Registry với Avro/Protobuf).',
      'Cẩn thận với "event storm" hoặc circular dependencies giữa các services.'
    ],
    redFlags: [
      'Dùng EDA cho mọi thứ kể cả khi một lời gọi RPC/HTTP đơn giản là đủ.',
      'Thay đổi cấu trúc event tùy tiện làm gãy các consumer đang chạy.'
    ],
    followUps: [
      'Phân biệt Event Notification, Event-Carried State Transfer và Domain Event.',
      'Làm sao quản lý backward/forward compatibility của event schema?'
    ],
    sampleFramework: '1. Lợi ích (decoupling, scalability) -> 2. Thách thức (eventual consistency, ordering, observability) -> 3. Schema Registry & best practices.'
  },
  {
    id: 'be-18',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'Event Sourcing là gì? Khi nào nên dùng và khi nào KHÔNG nên dùng Event Sourcing?',
    questionEn: 'What is Event Sourcing? When should you use it, and when should you NOT use it?',
    topicRef: { trackId: 'backend', slug: 'event-sourcing' },
    timeLimitSec: 270,
    keyPoints: [
      'Thay vì chỉ lưu trạng thái hiện tại (current state), Event Sourcing lưu toàn bộ chuỗi sự kiện bất biến (append-only event store) đã dẫn đến trạng thái đó.',
      'Ưu điểm: Audit log hoàn hảo, khả năng time-travel / replay events để dựng lại state hoặc sửa bug, phù hợp cho tài chính/ledger/workflow.',
      'Nhược điểm: Độ phức tạp cao, query trực tiếp trên event log rất khó (thường phải kết hợp CQRS để tạo read projections), cần snapshotting nếu entity có quá nhiều events.',
      'Không nên dùng cho CRUD đơn giản vì chi phí thiết kế và vận hành quá lớn.'
    ],
    redFlags: [
      'Nghĩ rằng Event-Driven Architecture đồng nghĩa với Event Sourcing.',
      'Không biết cách tối ưu việc load entity có hàng triệu events (Snapshotting).'
    ],
    followUps: [
      'Làm thế nào để xử lý yêu cầu xóa dữ liệu cá nhân (GDPR) trong một hệ thống append-only Event Store?',
      'Event versioning xử lý ra sao khi replay lại các event cũ?'
    ],
    sampleFramework: '1. Khái niệm (state as sequence of events) -> 2. Snapshotting & Projections -> 3. Khi nào nên dùng (ledger/audit) vs tránh dùng (CRUD).'
  },
  {
    id: 'be-19',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'CQRS (Command Query Responsibility Segregation) giải quyết bài toán gì và cần lưu ý gì khi triển khai?',
    questionEn: 'What problem does CQRS solve, and what should you watch out for when implementing it?',
    topicRef: { trackId: 'backend', slug: 'cqrs' },
    timeLimitSec: 240,
    keyPoints: [
      'CQRS tách biệt mô hình ghi (Command - tối ưu cho validation, business rules, consistency) và mô hình đọc (Query - tối ưu cho tốc độ đọc, denormalized views).',
      'Hữu ích khi tỷ lệ đọc/ghi chênh lệch lớn hoặc cấu trúc dữ liệu hiển thị khác hoàn toàn cấu trúc lưu trữ chuẩn hóa.',
      'Có thể dùng chung 1 DB (tách model/view) hoặc tách hẳn 2 DB (ví dụ PostgreSQL cho write, Elasticsearch/Redis cho read).',
      'Lưu ý lớn nhất khi tách DB: Eventual Consistency (replication lag) — user vừa tạo xong có thể chưa thấy ngay trên màn hình đọc.'
    ],
    redFlags: [
      'Cho rằng CQRS bắt buộc phải đi kèm Event Sourcing và 2 database riêng biệt.',
      'Không có giải pháp UX/kỹ thuật cho độ trễ đồng bộ (read-your-own-writes).'
    ],
    followUps: [
      'Làm sao giải quyết bài toán "read-your-own-writes" khi dùng CQRS tách DB?',
      'Khi nào chỉ cần Read Replica thay vì CQRS?'
    ],
    sampleFramework: '1. Tách Command vs Query -> 2. Mức độ áp dụng (1 DB vs 2 DB) -> 3. Trade-off (Eventual consistency & sync complexity).'
  },
  {
    id: 'be-20',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'Service Discovery hoạt động như thế nào trong kiến trúc Microservices? So sánh Client-side và Server-side.',
    questionEn: 'How does Service Discovery work in Microservices? Compare Client-side and Server-side discovery.',
    topicRef: { trackId: 'backend', slug: 'service-discovery' },
    timeLimitSec: 240,
    keyPoints: [
      'Trong môi trường dynamic (containers/autoscaling), IP của service thay đổi liên tục nên cần Service Registry (Consul, etcd, Kubernetes DNS/Endpoints).',
      'Client-side discovery: Client tự query registry để lấy danh sách IP và tự load balance (ví dụ Eureka + Ribbon). Linh hoạt nhưng logic bị lặp lại ở mọi ngôn ngữ/client.',
      'Server-side discovery: Client gọi qua Load Balancer / K8s Service / Service Mesh (Envoy), hạ tầng tự định tuyến đến instance khỏe mạnh.',
      'Health checks (active/passive) rất quan trọng để loại bỏ instance chết khỏi registry kịp thời.'
    ],
    redFlags: [
      'Hardcode IP hoặc domain tĩnh cho từng instance trong config.',
      'Không phân biệt được vai trò của Service Registry và Load Balancer.'
    ],
    followUps: [
      'Kubernetes Service (ClusterIP) thực hiện Service Discovery bằng cơ chế gì?',
      'Nếu Service Registry bị mất kết nối tạm thời, hệ thống nên xử lý thế nào (caching local)?'
    ],
    sampleFramework: '1. Bài toán dynamic IPs -> 2. Client-side vs Server-side (K8s/LB) -> 3. Health checks & stale cache handling.'
  },

  // =========================================================================
  // SENIOR (be-21 .. be-30)
  // =========================================================================
  {
    id: 'be-21',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'So sánh Synchronous, Asynchronous và Semi-synchronous DB Replication. Làm sao xử lý Replication Lag?',
    questionEn: 'Compare Synchronous, Asynchronous, and Semi-synchronous DB Replication. How do you handle Replication Lag?',
    topicRef: { trackId: 'backend', slug: 'db-replication' },
    timeLimitSec: 300,
    keyPoints: [
      'Async replication: Primary commit xong trả về ngay, replica cập nhật sau — latency thấp, nhưng có nguy cơ mất dữ liệu nếu Primary sập trước khi sync.',
      'Sync replication: Primary đợi tất cả replica confirm mới trả về — không mất dữ liệu nhưng latency cao và availability giảm nếu 1 replica chết.',
      'Semi-sync: Đợi ít nhất 1 replica ghi nhận vào log trước khi ack client — cân bằng giữa durability và availability.',
      'Xử lý Replication Lag: Read-your-own-writes (route request của user vừa ghi về Primary trong vài giây), monotonic reads (pin user vào 1 replica), hoặc dùng LSN/GTID để đợi replica bắt kịp.'
    ],
    redFlags: [
      'Không biết về Replication Lag khi đề xuất tách Read/Write lên Primary/Replica.',
      'Nhầm lẫn giữa Replication (tăng read throughput & HA) và Sharding (tăng write throughput & storage).'
    ],
    followUps: [
      'Split-brain xảy ra khi nào trong quá trình failover Primary và làm sao phòng tránh?',
      'WAL (Write-Ahead Log) đóng vai trò gì trong PostgreSQL streaming replication?'
    ],
    sampleFramework: '1. Async vs Sync vs Semi-sync -> 2. Replication lag anomalies -> 3. Chiến lược giảm thiểu (read-your-writes, monotonic reads, LSN).'
  },
  {
    id: 'be-22',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi nào cần Sharding Database? Phân tích cách chọn Shard Key và các vấn đề phát sinh (Hotspot, Cross-shard query).',
    questionEn: 'When should you shard a database? Analyze Shard Key selection and challenges like Hotspots and Cross-shard queries.',
    topicRef: { trackId: 'backend', slug: 'sharding' },
    timeLimitSec: 360,
    keyPoints: [
      'Chỉ shard khi đã tối ưu query/index, caching, read replicas và vertical scaling không còn đủ (thường do write throughput hoặc dung lượng vượt giới hạn 1 node).',
      'Chọn Shard Key: cần cardinality cao và phân phối đều (ví dụ user_id/tenant_id), tránh monotonic key (timestamp) gây write hotspot.',
      'Chiến lược: Hash-based (đều nhưng khó range query) vs Range-based (tốt cho range query nhưng dễ lệch tải).',
      'Thách thức: Cross-shard JOIN/transaction rất chậm (tránh bằng denormalization), resharding phức tạp, và celebrity/hot-tenant problem.'
    ],
    redFlags: [
      'Đề xuất Sharding ngay từ đầu khi hệ thống mới có vài nghìn users.',
      'Không có phương án xử lý cross-shard pagination hoặc global secondary index.'
    ],
    followUps: [
      'Nếu một tenant/celebrity quá lớn làm quá tải 1 shard, bạn xử lý thế nào?',
      'Làm sao thực hiện resharding (thêm shard mới) mà không downtime?'
    ],
    sampleFramework: '1. Khi nào mới shard -> 2. Tiêu chí chọn Shard Key -> 3. Hash vs Range -> 4. Giải quyết Hotspot & Cross-shard queries.'
  },
  {
    id: 'be-23',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Consistent Hashing hoạt động như thế nào và tại sao Virtual Nodes lại quan trọng?',
    questionEn: 'How does Consistent Hashing work, and why are Virtual Nodes important?',
    topicRef: { trackId: 'backend', slug: 'consistent-hashing' },
    timeLimitSec: 270,
    keyPoints: [
      'Hash(key) % N khiến gần như toàn bộ keys phải di chuyển khi N (số node) thay đổi — gây cache miss hàng loạt.',
      'Consistent Hashing ánh xạ cả nodes và keys lên một vòng tròn hash (0 .. 2^32 - 1); mỗi key thuộc về node đầu tiên gặp được theo chiều kim đồng hồ.',
      'Khi thêm/bớt 1 node, chỉ khoảng K/N keys bị ảnh hưởng thay vì toàn bộ.',
      'Virtual Nodes (nhiều điểm đại diện cho 1 physical node trên vòng tròn) giúp phân phối dữ liệu đều hơn và hỗ trợ gán trọng số cho máy mạnh/yếu.'
    ],
    redFlags: [
      'Không giải thích được công thức K/N keys bị di chuyển.',
      'Bỏ qua vấn đề phân phối không đều (skew) khi số lượng physical nodes ít.'
    ],
    followUps: [
      'Consistent Hashing được ứng dụng thực tế ở những hệ thống nào (DynamoDB, Cassandra, Redis Cluster, CDN)?',
      'Khi một node bị sập, làm sao đảm bảo dữ liệu không bị mất (replication factor trên hash ring)?'
    ],
    sampleFramework: '1. Vấn đề của modulo hashing -> 2. Hash ring & cơ chế lookup -> 3. Virtual nodes (load balancing + heterogeneity).'
  },
  {
    id: 'be-24',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Giải thích cơ chế đồng thuận Raft (Leader Election, Log Replication) và vai trò của Quorum trong hệ phân tán.',
    questionEn: 'Explain the Raft consensus algorithm (Leader Election, Log Replication) and the role of Quorum in distributed systems.',
    topicRef: { trackId: 'backend', slug: 'consensus' },
    timeLimitSec: 330,
    keyPoints: [
      'Raft đạt đồng thuận qua 2 pha chính: Leader Election (dùng Term tăng dần và randomized election timeout để tránh split vote) và Log Replication.',
      'Mọi write đi qua Leader; Leader gửi AppendEntries tới Followers, chỉ commit khi nhận được xác nhận từ đa số (Quorum = N/2 + 1).',
      'Quorum đảm bảo 2 tập đa số bất kỳ luôn giao nhau ít nhất 1 node, giúp giữ an toàn dữ liệu khi network partition.',
      'Đây là nền tảng của etcd (Kubernetes), Consul, CockroachDB.'
    ],
    redFlags: [
      'Cho rằng cụm 2 nodes có thể chịu được lỗi 1 node (Quorum của 2 là 2, không có fault tolerance; cần ít nhất 3 nodes).',
      'Không giải thích được tại sao Raft dùng randomized timeout.'
    ],
    followUps: [
      'Tại sao cụm Raft thường dùng số node lẻ (3, 5, 7) thay vì chẵn?',
      'Làm sao xử lý Stale Read nếu client đọc trực tiếp từ Follower?'
    ],
    sampleFramework: '1. Leader Election (Term, randomized timeout) -> 2. Log Replication & Quorum (N/2 + 1) -> 3. Safety & ứng dụng thực tế (etcd, Consul).'
  },
  {
    id: 'be-25',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Phân tích CAP Theorem và PACELC. Phân biệt Linearizability và Eventual Consistency.',
    questionEn: 'Analyze the CAP Theorem and PACELC. Differentiate Linearizability from Eventual Consistency.',
    topicRef: { trackId: 'backend', slug: 'consistency-models' },
    timeLimitSec: 300,
    keyPoints: [
      'CAP: Khi xảy ra Network Partition (P), hệ thống phải chọn giữa Consistency (CP - từ chối phục vụ nếu không chắc dữ liệu mới nhất) hoặc Availability (AP - vẫn trả về dữ liệu có thể cũ).',
      'PACELC mở rộng CAP: ngay cả khi không có Partition (Else), hệ thống vẫn phải đánh đổi giữa Latency (L) và Consistency (C).',
      'Linearizability (Strong Consistency): mọi thao tác đọc đều thấy kết quả của lần ghi mới nhất đã hoàn thành theo thời gian thực.',
      'Eventual Consistency: nếu ngừng ghi, sau một khoảng thời gian tất cả các bản sao sẽ hội tụ về cùng một giá trị.'
    ],
    redFlags: [
      'Nói rằng hệ thống có thể đạt cả C, A, P cùng lúc (CA là bất khả thi trong mạng phân tán thực tế).',
      'Nhầm lẫn Consistency trong CAP (linearizability) với Consistency trong ACID (invariants).'
    ],
    followUps: [
      'DynamoDB / Cassandra thuộc nhóm nào trong PACELC và làm sao tune consistency theo từng query (R + W > N)?',
      'Causal Consistency khác gì với Eventual Consistency?'
    ],
    sampleFramework: '1. CAP (P bắt buộc -> chọn C hoặc A) -> 2. PACELC (thêm Latency vs Consistency) -> 3. Linearizability vs Eventual Consistency.'
  },
  {
    id: 'be-26',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống chịu lỗi (Resilience): Circuit Breaker, Bulkhead, Timeout và Retry với Jitter phối hợp với nhau thế nào?',
    questionEn: 'Design for Resilience: how do Circuit Breaker, Bulkhead, Timeout, and Retry with Jitter work together?',
    topicRef: { trackId: 'backend', slug: 'resilience' },
    timeLimitSec: 300,
    keyPoints: [
      'Timeout: ngăn thread/connection bị treo vô hạn khi downstream chậm.',
      'Retry với Exponential Backoff + Jitter: xử lý lỗi tạm thời mà không tạo ra "retry storm" đánh sập thêm downstream đang hồi phục.',
      'Circuit Breaker (Closed -> Open -> Half-Open): ngắt mạch nhanh (fail-fast) khi tỷ lệ lỗi vượt ngưỡng, cho downstream thời gian hồi phục.',
      'Bulkhead: cô lập tài nguyên (thread pool/connection pool riêng cho từng dependency) để 1 service chết không kéo sập toàn bộ hệ thống (cascading failure).'
    ],
    redFlags: [
      'Retry ngay lập tức không có backoff/jitter, hoặc retry cho cả lỗi non-idempotent / 4xx.',
      'Đặt timeout ở tầng ngoài ngắn hơn hoặc không đồng bộ với timeout của tầng trong.'
    ],
    followUps: [
      'Load Shedding và Graceful Degradation khác nhau như thế nào?',
      'Tại sao chỉ nên retry các thao tác idempotent?'
    ],
    sampleFramework: '1. Timeout (chặn treo) -> 2. Retry + Backoff + Jitter (lỗi tạm thời) -> 3. Circuit Breaker (fail-fast) -> 4. Bulkhead (cô lập lỗi).'
  },
  {
    id: 'be-27',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống URL Shortener (như bit.ly) chịu tải 100M DAU, tỷ lệ đọc/ghi 100:1.',
    questionEn: 'Design a URL Shortener (like bit.ly) supporting 100M DAU with a 100:1 read-to-write ratio.',
    topicRef: { trackId: 'backend', slug: 'url-shortener' },
    timeLimitSec: 360,
    keyPoints: [
      'Ước lượng tải: ~100M writes/month (~40-50 RPS write, ~4k-5k RPS read, peak gấp 3-5x).',
      'Sinh short code (6-7 ký tự Base62 = 62^7 ≈ 3.5 nghìn tỷ): dùng distributed ID generator (Snowflake / DB range allocator) hoặc hash + collision check.',
      'Lưu trữ: NoSQL/KV hoặc sharded SQL; tầng đọc dùng Redis cache (80/20 rule) để đạt latency < 10ms.',
      'Redirect dùng 301 (cache ở browser, giảm tải server) vs 302 (luôn đi qua server, cần thiết nếu muốn track analytics chính xác).'
    ],
    redFlags: [
      'Dùng MD5/SHA256 cắt 6 ký tự đầu mà không xử lý collision.',
      'Không phân biệt được 301 và 302 trong bài toán analytics.'
    ],
    followUps: [
      'Làm sao thiết kế hệ thống đếm click analytics mà không làm chậm luồng redirect?',
      'Chống spam/abuse hoặc custom alias như thế nào?'
    ],
    sampleFramework: '1. Requirements & Capacity estimation -> 2. Short code generation (Base62 + ID gen) -> 3. Read path (Redis + 301/302) -> 4. Async Analytics.'
  },
  {
    id: 'be-28',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Chat Real-time (1-1 và Group Chat) hỗ trợ hàng triệu kết nối đồng thời.',
    questionEn: 'Design a Real-time Chat system (1-1 and Group Chat) supporting millions of concurrent connections.',
    topicRef: { trackId: 'backend', slug: 'chat-system' },
    timeLimitSec: 420,
    keyPoints: [
      'Giao thức: WebSocket (persistent bi-directional) cho chat real-time; HTTP cho login/upload media.',
      'Kiến trúc: Chat Servers giữ WebSocket connections, dùng Service Discovery + Pub/Sub (Redis/Kafka) để route tin nhắn giữa các server.',
      'Lưu trữ tin nhắn: Wide-column DB (Cassandra/ScyllaDB) partition theo channel_id và cluster theo message_id (Snowflake/TimeUUID) để tối ưu ghi và đọc lịch sử.',
      'Group chat: Fan-out on write cho nhóm nhỏ; Fan-out on read hoặc hybrid cho nhóm cực lớn. Xử lý offline push notification và read receipts.'
    ],
    redFlags: [
      'Dùng HTTP polling liên tục cho hàng triệu user.',
      'Lưu toàn bộ tin nhắn vào 1 bảng SQL truyền thống không phân mảnh.'
    ],
    followUps: [
      'Làm sao đảm bảo thứ tự tin nhắn hiển thị đúng trên nhiều thiết bị của cùng 1 user?',
      'Thiết kế tính năng Online/Offline Presence mà không làm quá tải hệ thống?'
    ],
    sampleFramework: '1. WebSocket & Connection Management -> 2. Message routing (Pub/Sub) -> 3. Storage (Cassandra/ScyllaDB) -> 4. Group fan-out & Presence.'
  },
  {
    id: 'be-29',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế Payment Gateway / Ledger đảm bảo không bao giờ trừ tiền sai hoặc mất dấu giao dịch.',
    questionEn: 'Design a Payment Gateway / Ledger system ensuring zero double-charging or lost transactions.',
    topicRef: { trackId: 'backend', slug: 'payment-gateway' },
    timeLimitSec: 420,
    keyPoints: [
      'Double-entry bookkeeping (ghi sổ kép): mọi giao dịch đều có bút toán Nợ (Debit) và Có (Credit) cân bằng, bảng ledger là append-only immutable.',
      'Idempotency Key bắt buộc từ client đến PSP (Stripe/VNPay) để chống trừ tiền 2 lần khi retry.',
      'State machine chặt chẽ cho Payment Intent (CREATED -> PENDING -> SUCCEEDED/FAILED), chỉ cho phép chuyển trạng thái hợp lệ.',
      'Reconciliation (đối soát) định kỳ giữa internal ledger và báo cáo từ ngân hàng/PSP để phát hiện sai lệch.'
    ],
    redFlags: [
      'Chỉ UPDATE số dư (balance = balance - amount) trực tiếp mà không có bảng ledger lịch sử.',
      'Dùng kiểu số thực float/double để lưu tiền tệ thay vì integer (cents/xu) hoặc Decimal.'
    ],
    followUps: [
      'Xử lý trường hợp webhook từ PSP đến chậm hoặc bị lặp như thế nào?',
      'Làm sao chống race condition khi 1 ví thực hiện nhiều giao dịch rút tiền cùng lúc?'
    ],
    sampleFramework: '1. Double-entry immutable ledger -> 2. Idempotency & State Machine -> 3. Webhook handling & PSP integration -> 4. Reconciliation.'
  },
  {
    id: 'be-30',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống đặt vé sự kiện (Ticket Booking) khi có hàng trăm nghìn người cùng săn 1.000 vé trong 1 giây.',
    questionEn: 'Design a Ticket Booking system handling hundreds of thousands of concurrent users competing for 1,000 tickets in 1 second.',
    topicRef: { trackId: 'backend', slug: 'ticket-booking' },
    timeLimitSec: 420,
    keyPoints: [
      'Bài toán cốt lõi là High Contention trên cùng một tập ghế/vé -> không thể để tất cả đập thẳng vào DB.',
      'Tách làm 2 pha: Virtual Waiting Room (hàng đợi điều tiết lưu lượng) + Seat Hold tạm thời (ví dụ 10 phút) dùng Redis atomic (Lua script) hoặc DB optimistic/pessimistic lock tùy quy mô.',
      'Nếu giữ ghế bằng Redis TTL, cần cơ chế release ghế tự động khi hết hạn mà chưa thanh toán.',
      'Thanh toán xong mới confirm trạng thái SOLD trong DB; dùng Idempotency Key để tránh double-booking.'
    ],
    redFlags: [
      'Dùng SELECT ... FOR UPDATE trực tiếp trên DB cho 100k concurrent requests (sẽ làm sập connection pool và deadlock).',
      'Không có cơ chế giữ ghế tạm thời (seat reservation timeout) khi user đang ở bước thanh toán.'
    ],
    followUps: [
      'Nếu Redis giữ trạng thái ghế bị crash, làm sao khôi phục lại trạng thái chính xác từ DB?',
      'Thiết kế Virtual Waiting Room hoạt động như thế nào?'
    ],
    sampleFramework: '1. Traffic shaping (Waiting Room / Rate Limit) -> 2. Seat Hold (Redis atomic / TTL) -> 3. Checkout & DB Confirmation -> 4. Failure recovery.'
  },
  // =========================================================================
  // JAVA & SPRING BOOT PRODUCTION (be-31 .. be-44)
  // =========================================================================
  {
    id: 'be-31',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: 'Sự khác biệt giữa JVM Heap và Metaspace là gì? Làm sao xử lý lỗi OutOfMemoryError: Metaspace trên production?',
    questionEn: 'What is the difference between JVM Heap and Metaspace, and how do you troubleshoot OutOfMemoryError: Metaspace in production?',
    topicRef: { trackId: 'backend', slug: 'jvm-gc-virtual-threads' },
    timeLimitSec: 240,
    keyPoints: [
      'Heap lưu object instances (Young/Old Gen), còn Metaspace nằm ở Native Memory (Off-Heap) lưu class metadata, bytecode và reflection info.',
      'Nguyên nhân phổ biến của Metaspace OOM: dynamic proxy leak (CGLIB/ByteBuddy), classloader leak khi redeploy, hoặc không giới hạn -XX:MaxMetaspaceSize.',
      'Cách điều tra: bật -XX:+HeapDumpOnOutOfMemoryError, dùng jcmd GC.class_histogram hoặc Eclipse MAT kiểm tra classloader nào giữ nhiều class nhất.'
    ],
    redFlags: [
      'Nhầm lẫn Metaspace nằm trong Heap hoặc đề xuất tăng -Xmx để sửa lỗi Metaspace.',
      'Không biết cách giới hạn MaxMetaspaceSize trong container Kubernetes.'
    ],
    followUps: [
      'Tại sao Java 8 bỏ PermGen và chuyển sang Metaspace?',
      'DirectByteBuffer OOM khác gì với Heap OOM?'
    ],
    sampleFramework: '1. Phân biệt Heap vs Metaspace (Off-Heap) -> 2. Nguyên nhân phổ biến (proxy/classloader leak) -> 3. Công cụ chẩn đoán (jcmd, MAT) -> 4. Cách phòng ngừa (-XX:MaxMetaspaceSize).'
  },
  {
    id: 'be-32',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'So sánh G1GC và Generational ZGC (Java 21). Khi nào bạn chọn ZGC cho hệ thống production?',
    questionEn: 'Compare G1GC and Generational ZGC in Java 21. When would you choose ZGC for a production system?',
    topicRef: { trackId: 'backend', slug: 'jvm-gc-virtual-threads' },
    timeLimitSec: 240,
    keyPoints: [
      'G1GC cân bằng throughput và pause time (mục tiêu mặc định ~200ms), phù hợp đa số workload vừa và nhỏ.',
      'Generational ZGC (-XX:+UseZGC -XX:+ZGenerational) thực hiện concurrent marking/relocation với pause time < 1ms bất kể kích thước Heap.',
      'Chọn ZGC khi hệ thống yêu cầu p99 latency cực thấp (payment, trading, real-time API) và có đủ CPU/RAM headroom.'
    ],
    redFlags: [
      'Nghĩ rằng ZGC luôn cho throughput cao hơn G1GC trong mọi trường hợp.',
      'Không biết ZGC có bản Generational từ Java 21.'
    ],
    followUps: [
      'Colored pointers và load barriers trong ZGC hoạt động ở mức khái niệm như thế nào?',
      'Làm sao đọc GC logs để biết pause time thực tế?'
    ],
    sampleFramework: '1. Cơ chế G1GC vs ZGC -> 2. Trade-off (Latency < 1ms vs Throughput/CPU overhead) -> 3. Use case chọn ZGC.'
  },
  {
    id: 'be-33',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Java 21 Virtual Threads hoạt động như thế nào và lỗi "synchronized pinning" xảy ra khi nào?',
    questionEn: 'How do Java 21 Virtual Threads work, and when does "synchronized pinning" happen?',
    topicRef: { trackId: 'backend', slug: 'jvm-gc-virtual-threads' },
    timeLimitSec: 270,
    keyPoints: [
      'Virtual Thread là lightweight thread do JVM quản lý, chạy trên ForkJoinPool (Carrier Threads). Khi gặp blocking I/O, nó tự unmount khỏi Carrier Thread.',
      'Nếu blocking I/O xảy ra bên trong khối synchronized, Virtual Thread bị ghim (pinned) vào Carrier Thread và không thể unmount, làm cạn pool.',
      'Cách khắc phục: thay synchronized bằng ReentrantLock, và bật -Djdk.tracePinnedThreads=full khi test để phát hiện điểm pinning.'
    ],
    redFlags: [
      'Dùng Executors.newFixedThreadPool() để pool Virtual Threads (anti-pattern).',
      'Không biết sự khác biệt giữa synchronized và ReentrantLock trên Java 21.'
    ],
    followUps: [
      'Có nên dùng Virtual Threads cho tác vụ CPU-bound nặng không?',
      'StructuredTaskScope giải quyết vấn đề gì so với CompletableFuture?'
    ],
    sampleFramework: '1. M:N scheduling & unmount khi I/O -> 2. Nguyên nhân synchronized pinning -> 3. Giải pháp ReentrantLock & tracePinnedThreads.'
  },
  {
    id: 'be-34',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: 'Tại sao gọi this.methodB() trong cùng một Spring @Service lại khiến @Transactional trên methodB() không hoạt động?',
    questionEn: 'Why does calling this.methodB() inside the same Spring @Service cause @Transactional on methodB() to be ignored?',
    topicRef: { trackId: 'backend', slug: 'spring-ioc-aop-transactions' },
    timeLimitSec: 210,
    keyPoints: [
      'Spring AOP tạo CGLIB/JDK Dynamic Proxy bọc quanh bean. TransactionInterceptor chỉ chạy khi lời gọi đi qua Proxy từ bên ngoài.',
      'Gọi nội bộ qua `this.methodB()` đi thẳng vào target object, bỏ qua Proxy nên không mở/tạo transaction mới.',
      'Cách sửa: tách methodB() sang một @Service khác (khuyến nghị) hoặc dùng TransactionTemplate.'
    ],
    redFlags: [
      'Nghĩ rằng chỉ cần thêm `public` là this.methodB() sẽ có transaction.',
      'Không giải thích được cơ chế Proxy của Spring AOP.'
    ],
    followUps: [
      '@Async và @Cacheable có gặp lỗi self-invocation tương tự không?',
      'Spring Bean Lifecycle tạo AOP Proxy ở bước nào?'
    ],
    sampleFramework: '1. Cơ chế CGLIB Proxy -> 2. Lý do this.method() bypass Proxy -> 3. Cách khắc phục chuẩn.'
  },
  {
    id: 'be-35',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: '@Transactional mặc định rollback với loại Exception nào? Khi nào cần rollbackFor và Propagation.REQUIRES_NEW?',
    questionEn: 'Which exceptions trigger @Transactional rollback by default? When do you need rollbackFor and Propagation.REQUIRES_NEW?',
    topicRef: { trackId: 'backend', slug: 'spring-ioc-aop-transactions' },
    timeLimitSec: 240,
    keyPoints: [
      'Mặc định @Transactional chỉ rollback với Unchecked Exception (RuntimeException, Error), KHÔNG rollback với Checked Exception.',
      'Cần khai báo `@Transactional(rollbackFor = Exception.class)` nếu nghiệp vụ có ném Checked Exception.',
      'REQUIRES_NEW tạm dừng transaction cha và mở transaction mới với DB connection riêng (dùng cho audit log), nhưng cần cẩn thận cạn HikariCP pool.'
    ],
    redFlags: [
      'Nghĩ rằng @Transactional tự động rollback mọi Exception.',
      'Lạm dụng REQUIRES_NEW mà không biết nó giữ 2 DB connections cùng lúc.'
    ],
    followUps: [
      'Nếu bắt (try-catch) RuntimeException bên trong method @Transactional mà không ném lại, transaction có rollback không?',
      'TransactionTemplate có lợi thế gì so với @Transactional?'
    ],
    sampleFramework: '1. Unchecked vs Checked Exception -> 2. rollbackFor -> 3. REQUIRES_NEW & rủi ro connection pool.'
  },
  {
    id: 'be-36',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Điều gì xảy ra nếu bạn gọi External HTTP API bên trong một method @Transactional? Làm sao thiết kế lại cho đúng?',
    questionEn: 'What happens if you call an External HTTP API inside a @Transactional method, and how should you redesign it?',
    topicRef: { trackId: 'backend', slug: 'spring-ioc-aop-transactions' },
    timeLimitSec: 240,
    keyPoints: [
      'DB connection từ HikariCP bị giữ suốt thời gian chờ HTTP response (có thể vài giây), gây cạn kiệt connection pool khi traffic tăng.',
      'Thiết kế đúng: thực hiện HTTP call bên ngoài transaction, sau đó dùng TransactionTemplate chỉ bọc phần đọc/ghi DB ngắn gọn.',
      'Nếu cần đảm bảo nhất quán giữa DB và external call, áp dụng Outbox Pattern hoặc Saga.'
    ],
    redFlags: [
      'Đề xuất tăng HikariCP pool size lên hàng trăm connections để né vấn đề.',
      'Không nhận ra mối liên hệ giữa @Transactional và thời gian giữ physical DB connection.'
    ],
    followUps: [
      'Kích thước HikariCP pool tối ưu thường được tính theo công thức nào?',
      'Outbox Pattern giải quyết bài toán dual-write như thế nào?'
    ],
    sampleFramework: '1. Tác hại giữ DB connection -> 2. Tách HTTP I/O ra ngoài với TransactionTemplate -> 3. Outbox Pattern cho tính nhất quán.'
  },
  {
    id: 'be-37',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: 'Spring Boot bật Open Session In View (OSIV) mặc định. Tại sao nên tắt nó trên production?',
    questionEn: 'Spring Boot enables Open Session In View (OSIV) by default. Why should you disable it in production?',
    topicRef: { trackId: 'backend', slug: 'jpa-hibernate-performance' },
    timeLimitSec: 210,
    keyPoints: [
      'OSIV giữ Hibernate Session và DB connection mở từ đầu HTTP request tới tận lúc serialize JSON/render View.',
      'Điều này làm tăng thời gian giữ connection, dễ gây cạn HikariCP pool và che giấu lỗi LazyInitializationException (khiến dev vô tình tạo N+1 query ở Controller).',
      'Nên set `spring.jpa.open-in-view=false` và fetch đủ dữ liệu ở tầng Service.'
    ],
    redFlags: [
      'Không biết OSIV là gì hoặc nghĩ tắt OSIV sẽ làm mất dữ liệu.',
      'Dùng EAGER fetch trên mọi quan hệ để sửa LazyInitializationException.'
    ],
    followUps: [
      'Sau khi tắt OSIV, làm sao tránh LazyInitializationException mà vẫn tối ưu hiệu năng?',
      '@Transactional(readOnly = true) giúp ích gì cho Hibernate?'
    ],
    sampleFramework: '1. Cơ chế OSIV -> 2. Rủi ro giữ connection & N+1 ẩn -> 3. Tắt OSIV & fetch chủ động ở Service.'
  },
  {
    id: 'be-38',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'So sánh các cách xử lý N+1 Query trong Hibernate: JOIN FETCH, @EntityGraph, @BatchSize và DTO Projection.',
    questionEn: 'Compare ways to solve the N+1 query problem in Hibernate: JOIN FETCH, @EntityGraph, @BatchSize, and DTO Projections.',
    topicRef: { trackId: 'backend', slug: 'jpa-hibernate-performance' },
    timeLimitSec: 270,
    keyPoints: [
      'JOIN FETCH / @EntityGraph: load quan hệ trong 1 câu SQL, nhưng không nên dùng với Pageable trên @OneToMany vì sẽ phân trang in-memory (HHH90003004).',
      '@BatchSize(size = 50): gom N query thành N/50 query dùng `WHERE id IN (...)`, an toàn khi phân trang.',
      'DTO Projection: chỉ select đúng cột cần thiết, bỏ qua Persistence Context và Dirty Checking, tối ưu nhất cho API chỉ đọc.'
    ],
    redFlags: [
      'Đề xuất đổi FetchType.LAZY sang FetchType.EAGER để sửa N+1.',
      'Không biết tác hại của JOIN FETCH + Pageable.'
    ],
    followUps: [
      'Làm sao phân trang chính xác khi cần load cả @OneToMany collection?',
      'Dirty Checking trong Hibernate hoạt động như thế nào?'
    ],
    sampleFramework: '1. Bản chất N+1 -> 2. JOIN FETCH / @EntityGraph -> 3. @BatchSize cho pagination -> 4. DTO Projection cho read-only.'
  },
  {
    id: 'be-39',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Khi nào dùng Optimistic Locking (@Version) và khi nào dùng Pessimistic Locking (FOR UPDATE) trong JPA?',
    questionEn: 'When should you use Optimistic Locking (@Version) vs Pessimistic Locking (FOR UPDATE) in JPA?',
    topicRef: { trackId: 'backend', slug: 'jpa-hibernate-performance' },
    timeLimitSec: 240,
    keyPoints: [
      'Optimistic Lock (@Version): không khóa dòng ở DB, kiểm tra `WHERE id = ? AND version = ?` khi UPDATE. Phù hợp khi xung đột ghi thấp.',
      'Pessimistic Lock (SELECT ... FOR UPDATE): khóa dòng ngay khi đọc, phù hợp khi xung đột ghi cao (ví dụ trừ tồn kho flash sale) để tránh retry liên tục.',
      'Với contention cực cao, có thể dùng atomic SQL UPDATE (`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty >= 1`).'
    ],
    redFlags: [
      'Dùng Pessimistic Lock cho mọi API đọc ghi thông thường.',
      'Không xử lý ObjectOptimisticLockingFailureException (retry hoặc báo lỗi 409 Conflict).'
    ],
    followUps: [
      'Nếu dùng @Version mà quên truyền version từ frontend lên backend thì có chống được Lost Update không?',
      'Deadlock có thể xảy ra với Pessimistic Lock không?'
    ],
    sampleFramework: '1. Cơ chế @Version -> 2. Cơ chế FOR UPDATE -> 3. Tiêu chí chọn theo mức độ contention.'
  },
  {
    id: 'be-40',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: 'Cấu hình SecurityFilterChain chuẩn cho một Stateless REST API dùng JWT trong Spring Security 6 gồm những gì?',
    questionEn: 'What are the essential parts of a SecurityFilterChain for a Stateless JWT REST API in Spring Security 6?',
    topicRef: { trackId: 'backend', slug: 'spring-security-spring-ai' },
    timeLimitSec: 240,
    keyPoints: [
      'Tắt CSRF (vì không dùng cookie session), đặt `SessionCreationPolicy.STATELESS`.',
      'Cấu hình `authorizeHttpRequests` theo nguyên tắc fail-closed (`anyRequest().authenticated()` ở cuối).',
      'Bật `oauth2ResourceServer(oauth2 -> oauth2.jwt(...))` để verify chữ ký, expiry và claims của JWT.'
    ],
    redFlags: [
      'Bỏ quên `SessionCreationPolicy.STATELESS` khiến server vẫn tạo HttpSession.',
      'Đặt `anyRequest().permitAll()` làm mặc định.'
    ],
    followUps: [
      'Sự khác biệt giữa Authentication (401) và Authorization (403) trong FilterChain?',
      'Làm sao thu hồi (revoke) một JWT trước khi nó hết hạn?'
    ],
    sampleFramework: '1. CSRF disable & STATELESS -> 2. Fail-closed authorization -> 3. OAuth2 Resource Server JWT.'
  },
  {
    id: 'be-41',
    role: 'Backend Engineer (Java)',
    level: 'Mid-Level',
    round: 'Technical',
    questionVi: 'Làm sao dùng @PreAuthorize để chống lỗ hổng IDOR (Insecure Direct Object Reference) trong Spring Boot?',
    questionEn: 'How can you use @PreAuthorize to prevent IDOR (Insecure Direct Object Reference) in Spring Boot?',
    topicRef: { trackId: 'backend', slug: 'spring-security-spring-ai' },
    timeLimitSec: 210,
    keyPoints: [
      'Bật `@EnableMethodSecurity` và kiểm tra cả role lẫn quyền sở hữu (ownership) trên tham số method.',
      'Ví dụ: `@PreAuthorize("hasRole(\'ADMIN\') or #userId == authentication.name")`.',
      'Với tài nguyên phức tạp (Order chỉ có orderId), dùng custom permission evaluator hoặc kiểm tra `order.getOwnerId().equals(currentUserId)`.'
    ],
    redFlags: [
      'Chỉ kiểm tra `hasRole("USER")` mà không kiểm tra user đó có sở hữu resource không.',
      'Tin tưởng `userId` gửi từ request body/query param thay vì lấy từ `SecurityContextHolder`.'
    ],
    followUps: [
      'Sự khác biệt giữa `hasRole("ADMIN")` và `hasAuthority("ROLE_ADMIN")`?',
      '@PostAuthorize dùng trong trường hợp nào?'
    ],
    sampleFramework: '1. Bài toán IDOR -> 2. @EnableMethodSecurity & SpEL ownership check -> 3. Custom PermissionEvaluator.'
  },
  {
    id: 'be-42',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Thiết kế Rate-Limit Filter trong Spring Boot cho hệ thống chạy nhiều instance (multi-pod Kubernetes).',
    questionEn: 'Design a Rate-Limit Filter in Spring Boot for a multi-pod Kubernetes deployment.',
    topicRef: { trackId: 'backend', slug: 'spring-security-spring-ai' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng `OncePerRequestFilter` chạy trước filter xác thực nặng hoặc ngay sau JWT decode để lấy clientId/userId.',
      'Vì chạy nhiều pod, trạng thái rate limit phải lưu tập trung ở Redis (Token Bucket / Sliding Window bằng Lua script hoặc Bucket4j-Redis) thay vì in-memory.',
      'Trả về HTTP 429 Too Many Requests kèm header `Retry-After`.'
    ],
    redFlags: [
      'Dùng ConcurrentHashMap hoặc Guava RateLimiter in-memory cho hệ thống multi-pod.',
      'Không xử lý fallback (fail-open hoặc fail-closed) khi Redis gặp sự cố.'
    ],
    followUps: [
      'Token Bucket khác gì với Fixed Window Counter?',
      'Khi nào nên rate limit ở API Gateway thay vì trong Spring Boot?'
    ],
    sampleFramework: '1. OncePerRequestFilter -> 2. Distributed state với Redis/Bucket4j -> 3. HTTP 429 & Fail-open/closed.'
  },
  {
    id: 'be-43',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Advisors trong Spring AI ChatClient hoạt động như thế nào và dùng để giải quyết bài toán gì?',
    questionEn: 'How do Advisors in Spring AI ChatClient work, and what problems do they solve?',
    topicRef: { trackId: 'backend', slug: 'spring-security-spring-ai' },
    timeLimitSec: 240,
    keyPoints: [
      'Advisor hoạt động giống Filter/Interceptor trong chuỗi gọi LLM của `ChatClient`.',
      'Dùng cho cross-cutting concerns: tự động gắn lịch sử hội thoại (`MessageChatMemoryAdvisor`), RAG (`QuestionAnswerAdvisor`), logging token usage, hoặc kiểm tra PII/Prompt Guardrail.',
      'Giúp tách bạch logic nghiệp vụ khỏi hạ tầng AI.'
    ],
    redFlags: [
      'Nhồi nhét toàn bộ logic RAG, memory và logging vào một chuỗi string prompt thủ công.',
      'Không kiểm soát kích thước context window khi gắn ChatMemory.'
    ],
    followUps: [
      'Làm sao giới hạn số lượng tin nhắn trong MessageChatMemoryAdvisor?',
      'Có thể tự viết Custom Advisor để chặn Prompt Injection không?'
    ],
    sampleFramework: '1. Mô hình Interceptor của Advisor -> 2. Các Advisor có sẵn (Memory, RAG) -> 3. Custom Guardrail Advisor.'
  },
  {
    id: 'be-44',
    role: 'Backend Engineer (Java)',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Rủi ro bảo mật lớn nhất khi dùng Spring AI Tool Calling (@Tool) là gì và cách phòng tránh?',
    questionEn: 'What is the biggest security risk when using Spring AI Tool Calling (@Tool), and how do you mitigate it?',
    topicRef: { trackId: 'backend', slug: 'spring-security-spring-ai' },
    timeLimitSec: 240,
    keyPoints: [
      'Rủi ro: Prompt Injection có thể lừa LLM gọi @Tool với tham số độc hại (ví dụ `userId` của người khác hoặc số tiền chuyển khoản lớn).',
      'Phòng tránh: KHÔNG bao giờ lấy `userId`/`tenantId` từ tham số của @Tool; luôn lấy từ `SecurityContextHolder`.',
      'Áp dụng nguyên tắc least privilege cho các @Tool, và yêu cầu human-in-the-loop confirmation cho các thao tác ghi/nhạy cảm.'
    ],
    redFlags: [
      'Tin tưởng hoàn toàn vào tham số mà LLM truyền vào @Tool.',
      'Cấp quyền admin DB cho tài khoản thực thi @Tool.'
    ],
    followUps: [
      'Làm sao truyền SecurityContext khi Spring AI gọi Tool trên thread khác?',
      'Cách audit log mọi lần LLM gọi @Tool?'
    ],
    sampleFramework: '1. Rủi ro Prompt Injection & IDOR -> 2. Lấy identity từ SecurityContextHolder -> 3. Least privilege & Confirmation.'
  },
  // =========================================================================
  // SENIOR BEHAVIORAL, INCIDENT & SYSTEM DESIGN (be-45 .. be-54)
  // =========================================================================
  {
    id: 'be-45',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Incident',
    questionVi: 'Production API đột ngột tăng p99 latency từ 40ms lên 3 giây và DB CPU đạt 100%. Bạn điều tra theo thứ tự nào trong 15 phút đầu?',
    questionEn: 'Production API p99 latency suddenly spikes from 40ms to 3s and DB CPU hits 100%. What is your investigation order in the first 15 minutes?',
    topicRef: { trackId: 'backend', slug: 'observability' },
    timeLimitSec: 300,
    keyPoints: [
      '1. Triage & Mitigate trước: kiểm tra xem có deploy/config change gần nhất không (rollback nếu có), bật rate limit/circuit breaker nếu có traffic spike.',
      '2. Kiểm tra DB active queries (`pg_stat_activity` / `SHOW PROCESSLIST`) để tìm slow query, lock contention hoặc missing index.',
      '3. Kiểm tra HikariCP metrics (pending threads) và JVM GC pauses để loại trừ nguyên nhân từ app.'
    ],
    redFlags: [
      'Vào đọc code ngay từ phút đầu tiên mà không xem metrics/logs/DB active queries.',
      'Restart DB hoặc pod hàng loạt trước khi thu thập bằng chứng.'
    ],
    followUps: [
      'Nếu phát hiện 1 câu query mới đang full-scan bảng 50 triệu dòng, bạn xử lý nóng như thế nào?',
      'Sau sự cố, bạn viết Post-mortem gồm những mục gì?'
    ],
    sampleFramework: '1. Mitigate (Rollback/Rate limit) -> 2. DB Active Queries & Locks -> 3. App Metrics (Pool/GC) -> 4. Root cause & Post-mortem.'
  },
  {
    id: 'be-46',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Incident',
    questionVi: 'HikariCP báo lỗi "Connection is not available, request timed out after 30000ms". Các nguyên nhân gốc rễ có thể là gì?',
    questionEn: 'HikariCP throws "Connection is not available, request timed out after 30000ms". What are the possible root causes?',
    topicRef: { trackId: 'backend', slug: 'spring-ioc-aop-transactions' },
    timeLimitSec: 270,
    keyPoints: [
      'Giữ transaction quá lâu (ví dụ gọi HTTP/Kafka bên trong @Transactional hoặc OSIV bật).',
      'Connection leak (mở connection thủ công bằng DataSource mà quên đóng) hoặc REQUIRES_NEW deadlock khi pool nhỏ.',
      'DB bị chậm/lock khiến query không trả về kịp, làm toàn bộ pool bị chiếm dụng.'
    ],
    redFlags: [
      'Chỉ trả lời "tăng maximum-pool-size lên 200" mà không tìm nguyên nhân giữ connection.',
      'Không biết cách bật `leak-detection-threshold` của HikariCP.'
    ],
    followUps: [
      'Cài đặt `leak-detection-threshold` như thế nào để debug?',
      'Tại sao pool size quá lớn lại làm DB chậm hơn?'
    ],
    sampleFramework: '1. Long-running TX / External I/O -> 2. Connection leak / REQUIRES_NEW deadlock -> 3. DB slowness -> 4. Cách debug với leak-detection-threshold.'
  },
  {
    id: 'be-47',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Outbox Pattern + Debezium (CDC) để đảm bảo gửi event sang Kafka không bao giờ mất dữ liệu khi DB commit thành công.',
    questionEn: 'Design an Outbox Pattern + Debezium (CDC) system to guarantee reliable Kafka event publishing after DB commits.',
    topicRef: { trackId: 'backend', slug: 'event-driven' },
    timeLimitSec: 360,
    keyPoints: [
      'Ghi business entity và bản ghi `outbox_events` trong cùng một ACID DB transaction (loại bỏ bài toán dual-write).',
      'Debezium đọc trực tiếp transaction log (WAL của Postgres / binlog của MySQL) và đẩy event vào Kafka với độ trễ thấp.',
      'Consumer phải thiết kế Idempotent vì CDC đảm bảo At-Least-Once delivery (có thể gửi trùng khi restart).'
    ],
    redFlags: [
      'Gọi `kafkaTemplate.send()` trực tiếp bên trong DB transaction và nghĩ rằng nó atomic.',
      'Quên yếu tố Idempotency ở phía Consumer.'
    ],
    followUps: [
      'Bảng `outbox_events` phình to theo thời gian thì dọn dẹp như thế nào?',
      'So sánh Polling Publisher và CDC (Debezium).'
    ],
    sampleFramework: '1. Vấn đề Dual-Write -> 2. Same-TX Outbox table -> 3. Debezium CDC -> 4. Idempotent Consumer & Cleanup.'
  },
  {
    id: 'be-48',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Idempotency cho API Thanh toán (Payment) để đảm bảo user bấm nút Pay 5 lần chỉ trừ tiền đúng 1 lần.',
    questionEn: 'Design an Idempotency mechanism for a Payment API so that clicking Pay 5 times charges the user only once.',
    topicRef: { trackId: 'backend', slug: 'payment-gateway' },
    timeLimitSec: 330,
    keyPoints: [
      'Client gửi `Idempotency-Key` (UUID) trong header cho mỗi lần thanh toán.',
      'Server dùng Redis `SET key value NX EX` hoặc bảng DB với UNIQUE constraint trên `idempotency_key` để khóa request trùng.',
      'Lưu lại trạng thái (IN_PROGRESS, COMPLETED, FAILED) và response body; nếu request trùng đến khi đang IN_PROGRESS thì trả 409 Conflict, nếu COMPLETED thì trả lại response cũ.'
    ],
    redFlags: [
      'Chỉ check trùng bằng `SELECT` rồi mới `INSERT` mà không có lock/unique constraint (race condition).',
      'Không kiểm tra payload hash đi kèm Idempotency-Key.'
    ],
    followUps: [
      'Nếu server crash giữa lúc đang IN_PROGRESS thì xử lý thế nào?',
      'Nên giữ Idempotency-Key trong bao lâu?'
    ],
    sampleFramework: '1. Idempotency-Key header -> 2. Atomic Lock (DB Unique / Redis NX) -> 3. State machine & Response caching -> 4. Crash recovery.'
  },
  {
    id: 'be-49',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Làm sao thiết kế Multi-tenant SaaS trên Spring Boot & PostgreSQL để đảm bảo dữ liệu giữa các tenant không bao giờ rò rỉ?',
    questionEn: 'How do you design a Multi-tenant SaaS with Spring Boot and PostgreSQL to guarantee zero cross-tenant data leakage?',
    topicRef: { trackId: 'backend', slug: 'security' },
    timeLimitSec: 330,
    keyPoints: [
      '3 mô hình: Database-per-tenant, Schema-per-tenant, Shared-table (`tenant_id` column).',
      'Với Shared-table, kết hợp Hibernate `@Filter` + PostgreSQL Row-Level Security (RLS) làm lớp bảo vệ kép (defense-in-depth).',
      'Lấy `tenant_id` từ JWT claim đã verify, lưu vào ThreadLocal/ScopedValue và nhớ clear sau mỗi request (trong `finally`).'
    ],
    redFlags: [
      'Chỉ dựa vào việc dev nhớ thêm `WHERE tenant_id = ?` ở mọi câu query.',
      'Quên clear ThreadLocal khi dùng thread pool hoặc Virtual Threads.'
    ],
    followUps: [
      'PostgreSQL RLS ảnh hưởng thế nào đến query planner và index?',
      'Làm sao xử lý khi 1 tenant lớn chiếm 80% tài nguyên (noisy neighbor)?'
    ],
    sampleFramework: '1. Chọn mô hình (Shared vs Schema vs DB) -> 2. Defense-in-depth (Hibernate Filter + Postgres RLS) -> 3. TenantContext lifecycle.'
  },
  {
    id: 'be-50',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn tối ưu một hệ thống hoặc câu query chậm trên production. Bạn đã đo lường và chứng minh kết quả như thế nào?',
    questionEn: 'Tell me about a time you optimized a slow production system or query. How did you measure and prove the impact?',
    topicRef: { trackId: 'backend', slug: 'observability' },
    timeLimitSec: 240,
    keyPoints: [
      'Áp dụng cấu trúc STAR: Situation (metrics trước khi sửa), Task, Action (profiling/EXPLAIN ANALYZE/tối ưu cụ thể), Result (metrics sau khi sửa).',
      'Nêu rõ số liệu trước/sau: p95/p99 latency, DB CPU, số lượng queries hoặc throughput.',
      'Nhấn mạnh việc kiểm chứng trên staging/load test trước khi lên production.'
    ],
    redFlags: [
      'Nói chung chung "em sửa code cho nhanh hơn" mà không có bất kỳ số liệu đo lường nào.',
      'Không giải thích được tại sao giải pháp đó lại hiệu quả.'
    ],
    followUps: [
      'Bạn đã dùng công cụ gì để tìm bottleneck?',
      'Có trade-off nào khi áp dụng tối ưu đó không?'
    ],
    sampleFramework: '1. Baseline metrics (p99, CPU) -> 2. Profiling & Root cause -> 3. Giải pháp & Trade-off -> 4. Kết quả đo lường thực tế.'
  },
  {
    id: 'be-51',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Hãy kể về một quyết định kiến trúc (Architecture Decision) mà bạn phải đánh đổi giữa tốc độ ra mắt (time-to-market) và nợ kỹ thuật (tech debt).',
    questionEn: 'Describe an architecture decision where you had to trade off time-to-market against technical debt.',
    topicRef: { trackId: 'backend', slug: 'resilience' },
    timeLimitSec: 240,
    keyPoints: [
      'Thể hiện tư duy sản phẩm: hiểu rõ deadline kinh doanh nhưng vẫn đặt ranh giới an toàn (không thỏa hiệp về bảo mật và tính đúng đắn dữ liệu).',
      'Ghi lại quyết định bằng ADR (Architecture Decision Record) và có kế hoạch trả nợ kỹ thuật rõ ràng.',
      'Nêu kết quả thực tế: launch đúng hạn và sau đó đã refactor thành công như thế nào.'
    ],
    redFlags: [
      'Luôn đòi viết lại hoàn hảo bất chấp deadline kinh doanh, hoặc ngược lại: bỏ qua mọi chuẩn mực bảo mật/test.',
      'Không có kế hoạch theo dõi hoặc trả tech debt.'
    ],
    followUps: [
      'Làm sao bạn thuyết phục PM/Stakeholders dành thời gian trả tech debt sau khi launch?',
      'Nếu được làm lại, bạn có thay đổi quyết định đó không?'
    ],
    sampleFramework: '1. Bối cảnh & Ràng buộc -> 2. Các phương án & Trade-off -> 3. Ranh giới an toàn & ADR -> 4. Kết quả & Kế hoạch refactor.'
  },
  {
    id: 'be-52',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Khi xảy ra sự cố nghiêm trọng trên production do code của đồng nghiệp vừa merge, bạn xử lý tình huống và giao tiếp với team như thế nào?',
    questionEn: 'When a critical production incident is caused by a teammate’s recently merged code, how do you handle the situation and communicate?',
    topicRef: { trackId: 'backend', slug: 'observability' },
    timeLimitSec: 210,
    keyPoints: [
      'Ưu tiên khôi phục dịch vụ (rollback/hotfix) trước, tuyệt đối không đổ lỗi (blameless culture).',
      'Giao tiếp minh bạch với stakeholders về tác động và ETA khắc phục.',
      'Trong buổi Post-mortem, tập trung cải thiện quy trình/hệ thống (thêm integration test, canary deploy, feature flag) để lỗi tương tự không lặp lại.'
    ],
    redFlags: [
      'Đổ lỗi cá nhân ("tại bạn A không test kỹ").',
      'Cố gắng tự sửa lặng lẽ mà không thông báo cho team/on-call.'
    ],
    followUps: [
      'Làm sao để buổi Post-mortem thực sự blameless nhưng vẫn đảm bảo trách nhiệm?',
      'Bạn đã từng đề xuất cơ chế phòng ngừa nào sau một sự cố?'
    ],
    sampleFramework: '1. Khôi phục hệ thống (Rollback) -> 2. Giao tiếp minh bạch -> 3. Blameless Post-mortem -> 4. Cải tiến quy trình.'
  },
  {
    id: 'be-53',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế chiến lược Zero-Downtime Database Migration khi cần đổi tên cột hoặc tách bảng trên PostgreSQL đang có hàng trăm triệu dòng.',
    questionEn: 'Design a Zero-Downtime Database Migration strategy to rename a column or split a table on a 100M-row PostgreSQL database.',
    topicRef: { trackId: 'backend', slug: 'sql' },
    timeLimitSec: 300,
    keyPoints: [
      'Áp dụng Expand-and-Contract pattern: (1) Thêm cột mới (nullable), (2) Dual-write cả cột cũ và mới + backfill dữ liệu cũ theo batch nhỏ, (3) Chuyển app sang đọc cột mới, (4) Ngừng ghi cột cũ và drop cột cũ.',
      'Tránh `ALTER TABLE` gây `ACCESS EXCLUSIVE` lock kéo dài; dùng `CREATE INDEX CONCURRENTLY` để không chặn đọc/ghi.',
      'Đảm bảo tương thích ngược giữa version code cũ và mới trong lúc rolling deploy.'
    ],
    redFlags: [
      'Chạy trực tiếp `ALTER TABLE RENAME COLUMN` trên production.',
      'Backfill 100 triệu dòng trong 1 câu `UPDATE` duy nhất (gây lock và bloat).'
    ],
    followUps: [
      'Làm sao kiểm tra dữ liệu giữa cột cũ và mới khớp 100% trước khi cắt hoàn toàn?',
      'Rolling deployment ảnh hưởng thế nào nếu không dùng Expand-and-Contract?'
    ],
    sampleFramework: '1. Expand (Add new column) -> 2. Dual-write & Batch Backfill -> 3. Switch reads -> 4. Contract (Drop old column).'
  },
  {
    id: 'be-54',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Hệ thống Microservices bị hiệu ứng Domino (Cascading Failure) khi một service phụ thuộc bị chậm. Bạn thiết kế cơ chế phòng vệ nào?',
    questionEn: 'A Microservices system suffers from Cascading Failure when a downstream dependency slows down. What resilience patterns do you design?',
    topicRef: { trackId: 'backend', slug: 'resilience' },
    timeLimitSec: 300,
    keyPoints: [
      'Timeouts: luôn đặt connect timeout và read timeout chặt chẽ (không bao giờ để vô hạn).',
      'Circuit Breaker (Resilience4j): ngắt mạch nhanh (fail-fast) khi tỷ lệ lỗi/chậm vượt ngưỡng, trả fallback response.',
      'Bulkhead: cô lập thread pool / semaphore cho từng downstream service để 1 service chậm không làm chết toàn bộ app.'
    ],
    redFlags: [
      'Retry liên tục không có Exponential Backoff & Jitter (gây Retry Storm đánh sập downstream).',
      'Không đặt timeout cho HTTP client.'
    ],
    followUps: [
      'Khi nào KHÔNG nên dùng Retry?',
      'Sự khác biệt giữa Semaphore Bulkhead và ThreadPool Bulkhead?'
    ],
    sampleFramework: '1. Strict Timeouts -> 2. Circuit Breaker & Fallback -> 3. Bulkhead isolation -> 4. Retry with Exponential Backoff + Jitter.'
  },
  {
    id: 'be-55',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Trong Apache Kafka ở production, bạn cấu hình `acks`, `min.insync.replicas`, `replication.factor` và Idempotent Producer như thế nào để đảm bảo không mất dữ liệu (zero data loss) mà vẫn giữ throughput cao?',
    questionEn: 'In production Apache Kafka, how do you configure `acks`, `min.insync.replicas`, `replication.factor`, and Idempotent Producer to guarantee zero data loss while maintaining high throughput?',
    topicRef: { trackId: 'backend', slug: 'kafka-rabbitmq-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Đặt `replication.factor=3`, `min.insync.replicas=2` và producer `acks=all` để message chỉ được coi là thành công khi đã ghi vào ít nhất 2 replicas.',
      'Bật `enable.idempotence=true` (kết hợp `retries` cao) để tránh duplicate message khi producer retry do network blip.',
      'Tối ưu throughput bằng batching (`linger.ms`, `batch.size`) và compression (`lz4` hoặc `zstd`) thay vì giảm `acks`.'
    ],
    redFlags: [
      'Dùng `acks=1` cho dữ liệu tài chính/đơn hàng quan trọng.',
      'Tắt `unclean.leader.election.enable=false` không được nhắc tới khi nói về zero data loss.'
    ],
    followUps: [
      'Nếu 2 trong 3 broker bị sập cùng lúc với cấu hình `min.insync.replicas=2` và `acks=all`, điều gì xảy ra với producer?',
      'Khi nào bạn chọn RabbitMQ thay vì Kafka?'
    ],
    sampleFramework: '1. Durability (RF=3, min.ISR=2, acks=all) -> 2. Idempotency -> 3. Batching & Compression.'
  },
  {
    id: 'be-56',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Consumer Group trên Kafka bị tăng Consumer Lag liên tục và thường xuyên xảy ra Rebalance Storm. Bạn chẩn đoán và xử lý như thế nào?',
    questionEn: 'A Kafka Consumer Group experiences continuously growing Consumer Lag and frequent Rebalance Storms. How do you diagnose and resolve this?',
    topicRef: { trackId: 'backend', slug: 'kafka-rabbitmq-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Kiểm tra `max.poll.interval.ms` và `max.poll.records`: nếu xử lý một batch lâu hơn `max.poll.interval.ms`, consumer bị coi là chết và trigger rebalance.',
      'Tách I/O chậm ra khỏi poll loop (hoặc giảm `max.poll.records`), dùng `CooperativeStickyAssignor` để tránh stop-the-world rebalance.',
      'Kiểm tra xem số lượng partition có đủ để scale số lượng consumer hay không, hoặc có hot partition do chọn sai partition key.'
    ],
    redFlags: [
      'Tăng số lượng consumer vượt quá số lượng partition của topic.',
      'Tăng `session.timeout.ms` lên quá cao mà không xử lý nguyên nhân poll loop bị block.'
    ],
    followUps: [
      'Làm sao xử lý poison-pill message (message lỗi liên tục khiến consumer crash) mà không làm kẹt cả partition?',
      'Static Group Membership (`group.instance.id`) giúp ích gì khi restart pod?'
    ],
    sampleFramework: '1. Poll Loop vs Processing Time -> 2. Cooperative Rebalancing -> 3. DLQ & Partition Scaling.'
  },
  {
    id: 'be-57',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Bạn thiết kế chiến lược Retry và Dead Letter Queue (DLQ) cho RabbitMQ hoặc Kafka như thế nào để xử lý lỗi tạm thời (transient) và lỗi vĩnh viễn (poison pill) mà không làm nghẽn luồng chính?',
    questionEn: 'How do you design a Retry and Dead Letter Queue (DLQ) strategy for RabbitMQ or Kafka to handle transient and permanent failures without blocking the main stream?',
    topicRef: { trackId: 'backend', slug: 'kafka-rabbitmq-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Phân loại lỗi: lỗi transient (network timeout, DB lock) đẩy sang retry topic/queue với exponential backoff; lỗi permanent (schema sai, business rule) đẩy thẳng sang DLQ.',
      'Trong Kafka, dùng non-blocking retry topics (`topic-retry-1m`, `topic-retry-5m`, `topic-dlq`) để không block các message phía sau trên cùng partition.',
      'Xây dựng công cụ/dashboard replay DLQ có kiểm soát (idempotent consumer) và alert khi DLQ có message mới.'
    ],
    redFlags: [
      'Sleep/retry đồng bộ ngay trong consumer thread làm đứng toàn bộ partition.',
      'Đẩy vào DLQ nhưng không có cơ chế cảnh báo hoặc replay.'
    ],
    followUps: [
      'Non-blocking retry có nhược điểm gì về thứ tự (ordering) của message?',
      'Trong RabbitMQ, làm sao implement delayed retry bằng TTL + Dead Letter Exchange (DLX)?'
    ],
    sampleFramework: '1. Classify Error (Transient vs Permanent) -> 2. Non-blocking Delayed Retry -> 3. DLQ Alerting & Safe Replay.'
  },
  {
    id: 'be-58',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Bạn thiết kế hệ thống Observability (Logs, Metrics, Traces) với OpenTelemetry cho kiến trúc microservices như thế nào để tối ưu chi phí lưu trữ mà vẫn debug được sự cố p99 latency?',
    questionEn: 'How do you design an Observability stack (Logs, Metrics, Traces) using OpenTelemetry for microservices to control storage costs while still debugging p99 latency issues?',
    topicRef: { trackId: 'backend', slug: 'monitoring-alerting-opentelemetry' },
    timeLimitSec: 300,
    keyPoints: [
      'Áp dụng Tail-based Sampling tại OpenTelemetry Collector: giữ 100% traces có lỗi (5xx) hoặc latency cao (> p95), còn traffic bình thường chỉ sample 1-5%.',
      'Tương quan hóa (Correlation): inject `trace_id` và `span_id` vào structured JSON logs và exemplars trong Prometheus metrics.',
      'Tuân thủ RED metrics (Rate, Errors, Duration) cho services và USE metrics (Utilization, Saturation, Errors) cho hạ tầng.'
    ],
    redFlags: [
      'Bật 100% trace sampling ở production cho hệ thống traffic lớn gây nổ chi phí.',
      'Dùng high-cardinality labels (như `user_id`, `request_id`) trong Prometheus metrics.'
    ],
    followUps: [
      'Head-based sampling khác gì với Tail-based sampling?',
      'Tại sao high-cardinality labels lại làm sập Prometheus/TSDB?'
    ],
    sampleFramework: '1. OTel Collector + Tail Sampling -> 2. Trace-Log-Metric Correlation -> 3. Cardinality Control.'
  },
  {
    id: 'be-59',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Làm thế nào để xây dựng hệ thống Alerting dựa trên SLO/Error Budget (Multi-window, Multi-burn-rate) để giảm Alert Fatigue cho team on-call?',
    questionEn: 'How do you design SLO/Error Budget-based alerting (Multi-window, Multi-burn-rate) to reduce Alert Fatigue for on-call engineers?',
    topicRef: { trackId: 'backend', slug: 'monitoring-alerting-opentelemetry' },
    timeLimitSec: 240,
    keyPoints: [
      'Định nghĩa SLI rõ ràng (tỷ lệ request thành công, latency < ngưỡng) và SLO (ví dụ 99.9% trong 30 ngày -> Error Budget = 43.2 phút).',
      'Dùng Multi-window, Multi-burn-rate alert: chỉ page (PagerDuty) khi cả cửa sổ ngắn (5m) và cửa sổ dài (1h) đều có burn rate cao (ví dụ đốt hết 2% budget trong 1h).',
      'Mọi alert phải actionable (có runbook đi kèm); các cảnh báo không cần xử lý ngay chuyển sang ticket/Slack thay vì gọi điện.'
    ],
    redFlags: [
      'Đặt alert theo CPU > 80% trong 1 phút gây spam on-call.',
      'Không có runbook hoặc phân biệt mức độ severity.'
    ],
    followUps: [
      'Khi Error Budget của một service đã cạn kiệt (0%), team nên hành động thế nào?',
      'Tại sao cần kết hợp cả short window và long window trong burn-rate alert?'
    ],
    sampleFramework: '1. Define SLI/SLO -> 2. Burn-Rate Alerting -> 3. Actionable Runbooks & Severity Tiers.'
  },
  {
    id: 'be-60',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Khi một request đi qua 6 microservices bị chậm bất thường ở production, bạn dùng Distributed Tracing và Metrics như thế nào để khoanh vùng đúng service và dòng code gây nghẽn?',
    questionEn: 'When a request traversing 6 microservices becomes unusually slow in production, how do you use Distributed Tracing and Metrics to pinpoint the exact service and bottleneck?',
    topicRef: { trackId: 'backend', slug: 'monitoring-alerting-opentelemetry' },
    timeLimitSec: 240,
    keyPoints: [
      'Mở trace của request chậm, xem Waterfall/Flamegraph để tìm span chiếm phần lớn critical path (self-time vs total-time).',
      'Phân biệt thời gian chờ mạng/queue (gap giữa parent span và child span) với thời gian xử lý thực tế trong service.',
      'Kiểm tra span attributes/events (SQL query, cache miss, retry count) và đối chiếu với RED/USE metrics của pod đó tại thời điểm xảy ra.'
    ],
    redFlags: [
      'Đọc log rời rạc của từng service bằng tay mà không lọc theo `trace_id`.',
      'Nhầm lẫn tổng thời gian của parent span với lỗi của chính parent service.'
    ],
    followUps: [
      'Nếu `trace_id` bị đứt gãy giữa các service giao tiếp qua Kafka/RabbitMQ, bạn khắc phục thế nào?',
      'Clock skew giữa các server ảnh hưởng thế nào đến trace waterfall?'
    ],
    sampleFramework: '1. Trace Waterfall (Critical Path) -> 2. Identify Gaps vs Self-Time -> 3. Correlate Pod Metrics & Logs.'
  },
  {
    id: 'be-61',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Redis chạy đơn luồng (single-threaded) cho command execution. Những thao tác nào có thể làm block Redis ở production và bạn xử lý Cache Stampede (Thundering Herd) như thế nào?',
    questionEn: 'Redis executes commands on a single thread. Which operations can block Redis in production, and how do you prevent Cache Stampede (Thundering Herd)?',
    topicRef: { trackId: 'backend', slug: 'redis-internals-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Tránh các lệnh O(N) trên tập dữ liệu lớn như `KEYS *`, `FLUSHALL`, `HGETALL`/`SMEMBERS` trên key hàng trăm nghìn phần tử; thay bằng `SCAN`, `UNLINK` (async delete), hoặc chia nhỏ key.',
      'Chống Cache Stampede khi hot key hết hạn: dùng Distributed Lock (singleflight) để chỉ 1 request query DB và nạp lại cache, hoặc dùng Logical Expiration / Probabilistic Early Expiration.',
      'Cấu hình `maxmemory-policy` phù hợp (như `allkeys-lru` hoặc `volatile-lru`) và theo dõi `evicted_keys`.'
    ],
    redFlags: [
      'Dùng `KEYS *` trong code production hoặc dùng `DEL` trên key khổng lồ.',
      'Để hàng nghìn concurrent requests cùng miss cache và đâm thẳng xuống Database.'
    ],
    followUps: [
      'Redis I/O threads (từ Redis 6+) giúp tăng tốc phần nào và phần nào vẫn single-threaded?',
      'Cache Penetration (query liên tục vào key không tồn tại) xử lý bằng gì?'
    ],
    sampleFramework: '1. Avoid O(N) & Blocking Ops -> 2. Singleflight / Early Expiration -> 3. Eviction & Memory Tuning.'
  },
  {
    id: 'be-62',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'So sánh Redis Sentinel và Redis Cluster. Khi dữ liệu vượt quá RAM của 1 node hoặc cần High Availability, bạn chọn mô hình nào và xử lý Hash Tag / Multi-key operations ra sao?',
    questionEn: 'Compare Redis Sentinel and Redis Cluster. When data exceeds a single node RAM or requires High Availability, which topology do you choose and how do you handle Hash Tags / Multi-key operations?',
    topicRef: { trackId: 'backend', slug: 'redis-internals-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Redis Sentinel phù hợp khi dữ liệu vừa 1 node RAM nhưng cần HA (auto-failover); Redis Cluster chia 16,384 hash slots qua nhiều master nodes để scale ngang cả RAM lẫn write throughput.',
      'Trong Redis Cluster, lệnh multi-key (`MGET`, Lua script, transaction) chỉ chạy được nếu các key nằm cùng slot -> dùng Hash Tag `{user:123}:profile`, `{user:123}:cart`.',
      'Lưu ý split-brain khi network partition: cấu hình `min-replicas-to-write` và `min-replicas-max-lag`.'
    ],
    redFlags: [
      'Dùng `MGET` với các key khác nhau trên Redis Cluster mà không dùng Hash Tag gây lỗi `CROSSSLOT`.',
      'Nghĩ rằng Redis Sentinel giúp tăng dung lượng RAM lưu trữ.'
    ],
    followUps: [
      'RDB và AOF khác nhau thế nào về durability và hiệu năng khi restart?',
      'Hiện tượng `fork()` latency spike khi chạy BGSAVE/AOF rewrite xảy ra khi nào?'
    ],
    sampleFramework: '1. Sentinel (HA) vs Cluster (Sharding + HA) -> 2. Hash Tags for Multi-key -> 3. Persistence & Split-Brain.'
  },
  {
    id: 'be-63',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Bạn thiết kế Rate Limiter phân tán bằng Redis (Sliding Window hoặc Token Bucket) như thế nào để đảm bảo tính nguyên tử (atomicity) và chịu được tải cao?',
    questionEn: 'How do you design a distributed Rate Limiter using Redis (Sliding Window or Token Bucket) ensuring atomicity under high concurrency?',
    topicRef: { trackId: 'backend', slug: 'redis-internals-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Dùng Redis Lua Script (hoặc Redis Functions) để gộp toàn bộ logic đọc-kiểm tra-cập nhật thành 1 bước atomic, tránh race condition giữa `GET` và `INCR`.',
      'Sliding Window Counter hoặc Token Bucket cân bằng giữa độ chính xác và bộ nhớ (so với lưu toàn bộ timestamp trong ZSET).',
      'Cơ chế Fail-open (cho qua nếu Redis sập) kèm local in-memory fallback để không làm chết toàn bộ API.'
    ],
    redFlags: [
      'Thực hiện `GET` rồi mới `INCR` từ application code gây race condition.',
      'Không đặt TTL cho key rate limit làm rò rỉ bộ nhớ Redis.'
    ],
    followUps: [
      'So sánh Sliding Window Log (ZSET) và Sliding Window Counter về bộ nhớ.',
      'Nếu Redis bị chậm, làm sao để rate limiter không trở thành điểm nghẽn?'
    ],
    sampleFramework: '1. Atomic Lua Script -> 2. Memory-efficient Algorithm -> 3. Fail-open + Local Fallback.'
  },
  {
    id: 'be-64',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Trong PostgreSQL, bảng có hàng chục triệu dòng bị chậm dần theo thời gian và kích thước đĩa phình to bất thường dù số dòng không tăng nhiều. Bạn giải thích cơ chế MVCC, Table Bloat và cấu hình Autovacuum như thế nào?',
    questionEn: 'In PostgreSQL, a table with tens of millions of rows degrades in performance and bloats on disk even though row count stays flat. How do you explain MVCC, Table Bloat, and tune Autovacuum?',
    topicRef: { trackId: 'backend', slug: 'postgresql-internals-tuning' },
    timeLimitSec: 300,
    keyPoints: [
      'MVCC không xóa/ghi đè trực tiếp dòng cũ khi `UPDATE`/`DELETE` mà tạo tuple mới và đánh dấu tuple cũ là dead tuple.',
      'Nếu Autovacuum không chạy kịp (do `autovacuum_vacuum_scale_factor` mặc định 20% quá lớn với bảng 50M dòng), dead tuples tích tụ gây Table/Index Bloat và làm Sequential/Index Scan chậm.',
      'Tune per-table autovacuum (`autovacuum_vacuum_scale_factor = 0.01`, tăng `autovacuum_vacuum_cost_limit`), tránh long-running transactions giữ `xmin` horizon, và dùng `pg_repack` để thu hồi dung lượng không lock bảng.'
    ],
    redFlags: [
      'Chạy `VACUUM FULL` trên bảng production lớn (gây `ACCESS EXCLUSIVE` lock, dừng toàn bộ đọc/ghi).',
      'Tắt Autovacuum để "tiết kiệm CPU".'
    ],
    followUps: [
      'Transaction ID Wraparound là gì và tại sao nó cực kỳ nguy hiểm trong PostgreSQL?',
      'HOT (Heap-Only Tuple) update giúp giảm bloat như thế nào?'
    ],
    sampleFramework: '1. MVCC Dead Tuples -> 2. Per-table Autovacuum Tuning -> 3. Long-Tx Prevention & pg_repack.'
  },
  {
    id: 'be-65',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Một câu query trên PostgreSQL chạy nhanh ở staging nhưng chậm đột biến trên production. Bạn đọc `EXPLAIN (ANALYZE, BUFFERS)` như thế nào để tìm nguyên nhân và tối ưu Index?',
    questionEn: 'A PostgreSQL query runs fast on staging but is extremely slow in production. How do you read `EXPLAIN (ANALYZE, BUFFERS)` to diagnose the issue and optimize indexes?',
    topicRef: { trackId: 'backend', slug: 'postgresql-internals-tuning' },
    timeLimitSec: 300,
    keyPoints: [
      'So sánh `Estimated Rows` vs `Actual Rows`: nếu lệch lớn, thống kê bảng (`ANALYZE`) bị cũ hoặc dữ liệu bị skew.',
      'Xem `Buffers: shared hit` vs `read` (disk I/O), `Rows Removed by Filter` (index chưa đủ chọn lọc), và kiểu join (`Nested Loop` trên tập lớn thay vì `Hash Join`).',
      'Thiết kế Composite Index theo thứ tự `Equality -> Sort -> Range` (ESR), dùng Partial Index hoặc Covering Index (`INCLUDE`) để đạt `Index Only Scan`.'
    ],
    redFlags: [
      'Chỉ chạy `EXPLAIN` mà không có `ANALYZE, BUFFERS` nên không thấy thời gian thực và I/O.',
      'Tạo index tràn lan trên mọi cột làm chậm `INSERT`/`UPDATE`.'
    ],
    followUps: [
      'Tại sao `OFFSET 100000 LIMIT 20` lại chậm và bạn thay bằng kỹ thuật gì (Keyset/Cursor Pagination)?',
      'Khi nào `BRIN` index tốt hơn `B-Tree` index?'
    ],
    sampleFramework: '1. EXPLAIN (ANALYZE, BUFFERS) -> 2. Check Cardinality & I/O -> 3. Composite/Partial/Covering Index.'
  },
  {
    id: 'be-66',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi hệ thống có hàng trăm microservice instances kết nối vào một PostgreSQL primary, bạn thiết kế Connection Pooling (PgBouncer) và Read Replicas như thế nào để tránh cạn kiệt connection và Replication Lag?',
    questionEn: 'When hundreds of microservice instances connect to a single PostgreSQL primary, how do you design Connection Pooling (PgBouncer) and Read Replicas to avoid connection exhaustion and Replication Lag issues?',
    topicRef: { trackId: 'backend', slug: 'postgresql-internals-tuning' },
    timeLimitSec: 300,
    keyPoints: [
      'Đặt PgBouncer ở chế độ `transaction` pooling giữa app và Postgres để tái sử dụng server connections (lưu ý tắt prepared statements hoặc dùng bản PgBouncer >= 1.21 hỗ trợ protocol-level prepared statements).',
      'Tách Read/Write: đọc từ Read Replicas nhưng với các luồng Read-Your-Own-Writes (sau khi user vừa tạo/sửa), định tuyến đọc tạm thời về Primary hoặc kiểm tra LSN.',
      'Theo dõi replication lag (`pg_stat_replication`) và cấu hình circuit breaker fallback về Primary nếu replica lag vượt ngưỡng.'
    ],
    redFlags: [
      'Tăng `max_connections` của Postgres lên 5,000 thay vì dùng PgBouncer.',
      'Đọc ngay từ Read Replica sau khi ghi mà không xử lý Read-Your-Own-Writes.'
    ],
    followUps: [
      'Sự khác nhau giữa Session pooling và Transaction pooling trong PgBouncer là gì?',
      'Công thức ước lượng kích thước connection pool tối ưu cho Postgres là gì?'
    ],
    sampleFramework: '1. PgBouncer (Transaction Mode) -> 2. Read/Write Splitting -> 3. Replication Lag & Read-Your-Writes.'
  },
  {
    id: 'be-67',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'So sánh REST, gRPC và GraphQL cho hệ thống microservices và BFF (Backend for Frontend). Khi nào bạn chọn gRPC và làm sao xử lý Load Balancing cho gRPC?',
    questionEn: 'Compare REST, gRPC, and GraphQL for microservices and BFFs. When do you choose gRPC and how do you handle gRPC Load Balancing?',
    topicRef: { trackId: 'backend', slug: 'grpc-graphql-realtime-apis' },
    timeLimitSec: 300,
    keyPoints: [
      'gRPC (HTTP/2 + Protobuf) tối ưu cho giao tiếp nội bộ service-to-service cần latency thấp, strong typing và streaming; GraphQL phù hợp BFF tổng hợp nhiều nguồn dữ liệu cho client; REST phù hợp public API.',
      'Vì gRPC dùng HTTP/2 persistent connection, L4 Load Balancer (TCP) sẽ dồn toàn bộ request vào 1 pod mới/cũ -> cần L7 Load Balancing (Envoy, Linkerd, Istio) hoặc client-side LB.',
      'Quản lý Protobuf schema evolution: không tái sử dụng field number đã xóa, dùng `reserved`, và giữ backward compatibility.'
    ],
    redFlags: [
      'Dùng Kubernetes ClusterIP mặc định (L4 kube-proxy) cho gRPC và thắc mắc tại sao traffic không chia đều.',
      'Đổi field number trong `.proto` đang chạy production.'
    ],
    followUps: [
      'GraphQL hay gặp lỗi N+1 query ở resolver, bạn giải quyết bằng gì (DataLoader)?',
      'gRPC-Web hoạt động thế nào khi trình duyệt không hỗ trợ raw HTTP/2 framing?'
    ],
    sampleFramework: '1. Protocol Fit (Internal vs BFF vs Public) -> 2. L7 Load Balancing -> 3. Schema Evolution.'
  },
  {
    id: 'be-68',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Realtime Notification / Live Updates cho 500,000 kết nối đồng thời. Bạn chọn WebSockets, Server-Sent Events (SSE) hay Long Polling, và scale kiến trúc đó như thế nào?',
    questionEn: 'Design a Realtime Notification / Live Updates system for 500,000 concurrent connections. How do you choose between WebSockets, SSE, and Long Polling, and how do you scale it?',
    topicRef: { trackId: 'backend', slug: 'grpc-graphql-realtime-apis' },
    timeLimitSec: 300,
    keyPoints: [
      'Nếu chỉ đẩy dữ liệu 1 chiều (Server -> Client), SSE nhẹ hơn, chạy trên HTTP chuẩn, tự reconnect; nếu cần 2 chiều (chat, collaborative editing), dùng WebSockets.',
      'Tách lớp Connection Gateway (stateless giữ socket) và lớp Business Service; dùng Redis Pub/Sub hoặc NATS/Kafka để fan-out message tới đúng Gateway đang giữ connection của user.',
      'Xử lý reconnection storm khi server restart bằng jittered exponential backoff và heartbeat/ping-pong.'
    ],
    redFlags: [
      'Lưu WebSocket connections trong bộ nhớ của 1 server duy nhất mà không có Pub/Sub backplane.',
      'Không có heartbeat khiến firewall/NAT ngắt kết nối ngầm.'
    ],
    followUps: [
      'Giới hạn file descriptors (`ulimit -n`) và ephemeral ports ảnh hưởng thế nào đến 1 node giữ 100k WebSockets?',
      'Làm sao đảm bảo user không bị mất tin nhắn trong lúc rớt mạng vài giây?'
    ],
    sampleFramework: '1. SSE vs WebSockets -> 2. Gateway + Pub/Sub Backplane -> 3. Heartbeat & Jittered Reconnect.'
  },
  {
    id: 'be-69',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi triển khai GraphQL ở production, bạn bảo vệ server trước các truy vấn độc hại (deeply nested queries, query complexity attack) và tối ưu caching như thế nào?',
    questionEn: 'When running GraphQL in production, how do you protect the server against malicious queries (deeply nested or high-complexity attacks) and handle caching?',
    topicRef: { trackId: 'backend', slug: 'grpc-graphql-realtime-apis' },
    timeLimitSec: 240,
    keyPoints: [
      'Giới hạn Query Depth, Query Complexity/Cost Analysis trước khi thực thi, và đặt timeout cho resolver.',
      'Dùng Persisted Queries (APQ) để client chỉ gửi query hash thay vì raw query string, vừa giảm payload vừa chặn arbitrary queries.',
      'Dùng DataLoader (batching + per-request caching) để giải quyết N+1 problem và CDN/Redis caching cho persisted GET queries.'
    ],
    redFlags: [
      'Cho phép client gửi query lồng nhau vô hạn (ví dụ `user -> friends -> friends -> ...`).',
      'Bỏ qua N+1 query trong các nested resolvers.'
    ],
    followUps: [
      'Persisted Queries giúp ích gì cho HTTP caching (CDN) so với GraphQL POST thông thường?',
      'GraphQL Federation giải quyết bài toán gì khi nhiều team cùng sở hữu schema?'
    ],
    sampleFramework: '1. Depth & Complexity Limits -> 2. Persisted Queries -> 3. DataLoader & Caching.'
  },
  {
    id: 'be-70',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Giải thích cơ chế Inverted Index, Sharding và Near Real-Time (NRT) search trong Elasticsearch. Tại sao `deep pagination` (`from + size` lớn) lại gây tốn RAM/CPU và bạn thay thế bằng gì?',
    questionEn: 'Explain Inverted Index, Sharding, and Near Real-Time (NRT) search in Elasticsearch. Why does deep pagination (`from + size`) hurt RAM/CPU and what do you use instead?',
    topicRef: { trackId: 'backend', slug: 'elasticsearch-search-internals' },
    timeLimitSec: 300,
    keyPoints: [
      'Inverted Index ánh xạ token -> danh sách document IDs; mỗi shard là một Lucene index độc lập gồm các immutable segments được refresh định kỳ (mặc định 1s -> NRT).',
      '`from + size` lớn (ví dụ `from=10000, size=20`) buộc mỗi shard phải sort và trả về `10020` docs cho coordinating node để merge -> bùng nổ RAM/CPU.',
      'Thay bằng `search_after` (kết hợp Point-in-Time `PIT` để dữ liệu nhất quán) cho user pagination, hoặc `scroll` chỉ cho batch export.'
    ],
    redFlags: [
      'Tăng `index.max_result_window` lên hàng trăm nghìn để dùng `from + size`.',
      'Chọn quá nhiều shards nhỏ (oversharding) gây tốn heap cho cluster state và segment metadata.'
    ],
    followUps: [
      'Sự khác nhau giữa `keyword` và `text` field trong Elasticsearch mapping là gì?',
      'Làm sao chọn số lượng primary shards phù hợp cho một index?'
    ],
    sampleFramework: '1. Inverted Index & Segments (NRT) -> 2. Deep Pagination Cost -> 3. search_after + PIT.'
  },
  {
    id: 'be-71',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Làm thế nào để đồng bộ dữ liệu từ PostgreSQL sang Elasticsearch một cách tin cậy (không mất dữ liệu, xử lý out-of-order) và re-index zero-downtime khi đổi mapping?',
    questionEn: 'How do you reliably sync data from PostgreSQL to Elasticsearch (zero data loss, handling out-of-order updates) and perform zero-downtime re-indexing when mappings change?',
    topicRef: { trackId: 'backend', slug: 'elasticsearch-search-internals' },
    timeLimitSec: 300,
    keyPoints: [
      'Dùng Change Data Capture (Debezium + Kafka) hoặc Outbox Pattern thay vì dual-write trực tiếp từ application code.',
      'Dùng `external` version hoặc timestamp/LSN để Elasticsearch từ chối các bản ghi cũ đến muộn (out-of-order).',
      'Re-index zero-downtime bằng Index Alias: tạo index mới với mapping mới -> `_reindex` từ index cũ + dual-write/CDC -> trỏ alias sang index mới atomic.'
    ],
    redFlags: [
      'Ghi vào Postgres rồi gọi HTTP sang Elasticsearch trong cùng request (dual-write dễ gây lệch dữ liệu khi 1 bên lỗi).',
      'Xóa index cũ và tạo lại trực tiếp trên production gây downtime search.'
    ],
    followUps: [
      'So sánh Outbox Pattern và Debezium CDC về độ phức tạp vận hành.',
      'Trong quá trình `_reindex`, làm sao đồng bộ các bản ghi mới vừa phát sinh?'
    ],
    sampleFramework: '1. CDC / Outbox Pattern -> 2. Versioned Writes -> 3. Index Alias + Reindex.'
  },
  {
    id: 'be-72',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Bạn thiết kế tính năng Autocomplete và Fuzzy Search (chịu lỗi chính tả, hỗ trợ tiếng Việt có dấu/không dấu) trên Elasticsearch như thế nào?',
    questionEn: 'How do you design Autocomplete and Fuzzy Search (typo tolerance, Vietnamese diacritics/unaccented support) in Elasticsearch?',
    topicRef: { trackId: 'backend', slug: 'elasticsearch-search-internals' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng `edge_ngram` tokenizer (hoặc `search_as_you_type` field type) cho autocomplete; tách `index_analyzer` và `search_analyzer` để tránh match thừa.',
      'Hỗ trợ tiếng Việt không dấu bằng `asciifolding` token filter (lưu multi-fields: 1 field giữ dấu để boost điểm cao hơn, 1 field không dấu).',
      'Kết hợp `fuzziness: AUTO` cho lỗi chính tả và `Completion Suggester` (FST in-memory) nếu cần latency < 10ms.'
    ],
    redFlags: [
      'Dùng `wildcard` query (`*keyword*`) cho autocomplete trên tập dữ liệu lớn gây full scan.',
      'Áp dụng `edge_ngram` cho cả `search_analyzer` làm sai lệch kết quả.'
    ],
    followUps: [
      'Tại sao `Completion Suggester` nhanh hơn `match_phrase_prefix` nhưng lại tốn RAM hơn?',
      'Làm sao boost điểm cho sản phẩm bán chạy hoặc khớp chính xác có dấu lên đầu?'
    ],
    sampleFramework: '1. Edge N-gram / search_as_you_type -> 2. Multi-field (Accented + asciifolding) -> 3. Fuzziness & Boosting.'
  },
  {
    id: 'be-73',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Trong hệ thống Spring Cloud Microservices, bạn kết hợp Resilience4j (Circuit Breaker, Retry, Bulkhead, Rate Limiter) theo thứ tự lồng nhau (aspect order) như thế nào để tránh xung đột?',
    questionEn: 'In a Spring Cloud Microservices system, how do you order Resilience4j decorators (Circuit Breaker, Retry, Bulkhead, Rate Limiter) to avoid conflicts?',
    topicRef: { trackId: 'backend', slug: 'spring-cloud-microservices-resilience' },
    timeLimitSec: 300,
    keyPoints: [
      'Thứ tự chuẩn từ ngoài vào trong: `Retry ( RateLimiter ( CircuitBreaker ( Bulkhead ( TimeLimiter ( Function ) ) ) ) )` (hoặc CircuitBreaker ngoài Retry tùy nhu cầu đếm failure).',
      'Nếu đặt `Retry` bên ngoài `CircuitBreaker`, mỗi lần retry thất bại đều tính vào failure rate của CircuitBreaker và khi mạch mở (`CallNotPermittedException`), Retry nên dừng ngay (ignore exception).',
      'Luôn cấu hình `TimeLimiter` kết hợp `Bulkhead` để giải phóng thread/semaphore khi downstream treo.'
    ],
    redFlags: [
      'Để `Retry` tự động retry cả `CallNotPermittedException` khi Circuit Breaker đã mở.',
      'Không cấu hình fallback hoặc trả về lỗi 500 nguyên thủy cho client.'
    ],
    followUps: [
      'Khi nào nên dùng `ThreadPoolBulkhead` thay vì `SemaphoreBulkhead` trong Spring Boot?',
      'Làm sao theo dõi trạng thái CLOSED / OPEN / HALF_OPEN của Circuit Breaker trên Grafana?'
    ],
    sampleFramework: '1. Decorator Ordering -> 2. Ignore CallNotPermittedException in Retry -> 3. Fallback & Metrics.'
  },
  {
    id: 'be-74',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Trong Spring Cloud Gateway, bạn thiết kế cơ chế Dynamic Routing, Distributed Rate Limiting và Propagating Context (JWT, Trace ID) xuống các downstream services như thế nào?',
    questionEn: 'In Spring Cloud Gateway, how do you design Dynamic Routing, Distributed Rate Limiting, and Context Propagation (JWT, Trace ID) to downstream services?',
    topicRef: { trackId: 'backend', slug: 'spring-cloud-microservices-resilience' },
    timeLimitSec: 240,
    keyPoints: [
      'Spring Cloud Gateway chạy trên nền tảng Reactive (Netty/WebFlux) -> tuyệt đối không gọi blocking I/O (JDBC, `Thread.sleep`) trong custom GlobalFilter.',
      'Dùng `RedisRateLimiter` tích hợp sẵn với `KeyResolver` theo `user_id` hoặc `tenant_id` (lấy từ JWT claims).',
      'Xác thực JWT tại Gateway, strip các header nhạy cảm từ client gửi lên, và inject internal headers (`X-User-Id`, `traceparent`) trước khi forward.'
    ],
    redFlags: [
      'Viết code blocking (như `RestTemplate` hoặc JPA) bên trong Gateway Filter làm nghẽn Netty event loop.',
      'Tin tưởng header `X-User-Id` từ client gửi lên mà không strip/verify tại Gateway.'
    ],
    followUps: [
      'Nếu cần gọi Auth Service để kiểm tra token revocation từ Gateway, làm sao không block Netty event loop?',
      'Circuit Breaker ở Gateway khác gì với Circuit Breaker ở từng microservice?'
    ],
    sampleFramework: '1. Non-blocking Reactive Filters -> 2. Redis Rate Limiter -> 3. Header Sanitization & Context Propagation.'
  },
  {
    id: 'be-75',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi xử lý giao dịch phân tán qua nhiều Spring Boot microservices, bạn chọn Choreography Saga (Event-driven) hay Orchestration Saga (Temporal/State Machine)? Cần đảm bảo điều kiện gì để Saga không bị kẹt?',
    questionEn: 'When handling distributed transactions across Spring Boot microservices, how do you choose between Choreography Saga and Orchestration Saga, and what guarantees are needed so a Saga never gets stuck?',
    topicRef: { trackId: 'backend', slug: 'spring-cloud-microservices-resilience' },
    timeLimitSec: 300,
    keyPoints: [
      'Choreography phù hợp luồng đơn giản (2-3 services); Orchestration phù hợp luồng phức tạp cần visibility, timeout và compensating actions rõ ràng.',
      'Bắt buộc dùng Outbox Pattern để đảm bảo cập nhật DB và phát event là atomic.',
      'Mọi bước thực thi và compensating action phải Idempotent; có cơ chế timeout/dead-letter để xử lý khi một bước không phản hồi.'
    ],
    redFlags: [
      'Dùng 2PC (Two-Phase Commit) qua HTTP/REST giữa các microservices.',
      'Viết compensating action không idempotent dẫn đến hoàn tiền 2 lần.'
    ],
    followUps: [
      'Semantic Lock (trạng thái `PENDING`) trong Saga giúp tránh vấn đề gì?',
      'Nếu bước Compensating Action tự nó bị lỗi (ví dụ hoàn tiền thất bại), hệ thống xử lý thế nào?'
    ],
    sampleFramework: '1. Choreography vs Orchestration -> 2. Outbox Pattern -> 3. Idempotent Forward & Compensating Actions.'
  },
  {
    id: 'be-76',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi triển khai Cron Job / Scheduled Task trên nhiều replica của ứng dụng (Kubernetes), làm thế nào để đảm bảo job chỉ chạy đúng 1 lần tại một thời điểm và chịu được lỗi nếu pod đang chạy bị crash?',
    questionEn: 'When running Cron Jobs / Scheduled Tasks across multiple application replicas (Kubernetes), how do you ensure a job runs only once at a time and recovers if the executing pod crashes?',
    topicRef: { trackId: 'backend', slug: 'batch-scheduling-workflow-engines' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng Distributed Lock có TTL (ShedLock với DB/Redis hoặc Kubernetes CronJob tách riêng khỏi web pods).',
      'Với tác vụ nặng hoặc chạy lâu, tách khỏi web server thành dedicated worker/K8s Job để không ảnh hưởng latency của API.',
      'Thiết kế job Idempotent và có checkpointing để nếu pod bị OOM/evict giữa chừng, lần chạy tiếp theo không xử lý trùng hoặc bỏ sót.'
    ],
    redFlags: [
      'Dùng `@Scheduled` mặc định của Spring trên 5 pods mà không có ShedLock/distributed lock.',
      'Đặt lock không có TTL khiến job bị kẹt vĩnh viễn nếu pod crash.'
    ],
    followUps: [
      'ShedLock xử lý trường hợp clock skew giữa các node như thế nào?',
      'Khi nào nên nâng cấp từ CronJob + ShedLock lên Workflow Engine như Temporal?'
    ],
    sampleFramework: '1. Distributed Lock with TTL / K8s CronJob -> 2. Isolate Worker Resources -> 3. Idempotency & Checkpointing.'
  },
  {
    id: 'be-77',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Batch Processing xử lý 10 triệu bản ghi đối soát tài chính mỗi đêm trong vòng 2 giờ. Bạn tối ưu Chunking, Parallelism và Fault Tolerance như thế nào?',
    questionEn: 'Design a Batch Processing system to reconcile 10 million financial records nightly within a 2-hour window. How do you optimize Chunking, Parallelism, and Fault Tolerance?',
    topicRef: { trackId: 'backend', slug: 'batch-scheduling-workflow-engines' },
    timeLimitSec: 300,
    keyPoints: [
      'Dùng mô hình Chunk-oriented processing (Read -> Process -> Write theo batch 500-2000 dòng) kết hợp Keyset Pagination thay vì `OFFSET` hay load toàn bộ vào RAM.',
      'Partitioning dữ liệu theo range ID hoặc hash để nhiều worker chạy song song không đụng nhau.',
      'Lưu Checkpoint sau mỗi chunk commit thành công để restart từ điểm lỗi; tách các bản ghi lỗi (Skip/Retry policy) ra bảng riêng để không làm hỏng cả batch.'
    ],
    redFlags: [
      'Load 10 triệu records vào `List` trong bộ nhớ rồi mới xử lý.',
      'Commit từng dòng một (10 triệu transactions) hoặc 1 transaction khổng lồ cho cả 10 triệu dòng.'
    ],
    followUps: [
      'Kích thước chunk quá lớn hoặc quá nhỏ ảnh hưởng thế nào đến hiệu năng và rollback?',
      'Làm sao tránh việc batch job ban đêm làm nghẽn Database đang phục vụ user?'
    ],
    sampleFramework: '1. Keyset Chunking -> 2. Partitioned Parallelism -> 3. Checkpointing & Skip/Retry Policy.'
  },
  {
    id: 'be-78',
    role: 'Senior Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'So sánh Workflow Engine (Temporal / Conductor) với Message Queue thuần túy cho các quy trình nghiệp vụ kéo dài nhiều ngày (ví dụ: Onboarding, Payout, Approval). Temporal giải quyết bài toán gì?',
    questionEn: 'Compare a Workflow Engine (Temporal / Conductor) with raw Message Queues for long-running business processes (e.g., Onboarding, Payout, Approval). What problems does Temporal solve?',
    topicRef: { trackId: 'backend', slug: 'batch-scheduling-workflow-engines' },
    timeLimitSec: 300,
    keyPoints: [
      'Temporal cung cấp Durable Execution: tự động lưu Event History của mọi bước, giúp workflow sống sót qua crash/restart và tiếp tục đúng trạng thái mà không cần tự viết state machine trên DB.',
      'Hỗ trợ sẵn durable timers (chờ 7 ngày), exponential retry policies, signals (nhận input từ người dùng) và visibility trạng thái từng workflow.',
      'Lưu ý quan trọng: code Workflow phải Deterministic (không gọi `random()`, `Date.now()`, hoặc I/O trực tiếp trong workflow code mà phải đưa vào Activities).'
    ],
    redFlags: [
      'Gọi HTTP API hoặc DB trực tiếp bên trong Temporal Workflow function thay vì Activity.',
      'Tự xây dựng lại state machine + cron + retry table trên Postgres cho luồng phức tạp nhiều nhánh.'
    ],
    followUps: [
      'Tại sao code Temporal Workflow bắt buộc phải Deterministic khi Replay?',
      'Làm sao deploy phiên bản code mới khi vẫn còn hàng nghìn workflow cũ đang chạy dở?'
    ],
    sampleFramework: '1. Durable Execution & Event History -> 2. Built-in Timers/Signals -> 3. Determinism & Versioning.'
  },
  {
    id: 'be-79',
    role: 'backend',
    level: 'mid',
    round: 'System Design',
    questionVi: 'Khi nào bạn chọn NoSQL (MongoDB/DynamoDB) thay vì Relational DB (Postgres), và ngược lại? Làm sao thiết kế Partition Key hiệu quả trong DynamoDB?',
    questionEn: 'When would you choose NoSQL (MongoDB/DynamoDB) over a Relational DB (Postgres), and vice versa? How do you design an effective Partition Key in DynamoDB?',
    topicRef: { trackId: 'backend', slug: 'nosql-olap-databases' },
    timeLimitSec: 240,
    keyPoints: [
      'Chọn Postgres khi cần ACID transactions phức tạp, nhiều JOINs, hoặc ad-hoc queries linh hoạt; chọn DynamoDB/NoSQL khi cần throughput cực lớn, latency ổn định (single-digit ms) với access patterns cố định.',
      'Partition Key tốt phải có high cardinality và phân bố đều tải (tránh hot partition như `country` hoặc `status`).',
      'Có thể dùng Composite Key (PK + SK) và Single-Table Design hoặc write sharding (thêm suffix ngẫu nhiên) cho các key có lưu lượng đột biến.'
    ],
    redFlags: [
      'Chọn NoSQL chỉ vì "nghe nói nó scale tốt hơn" mà vẫn cố query kiểu JOIN trên tầng application.',
      'Dùng `date` (YYYY-MM-DD) làm Partition Key khiến toàn bộ traffic hôm nay đổ vào đúng 1 partition.'
    ],
    followUps: [
      'Global Secondary Index (GSI) trong DynamoDB có bị throttling ảnh hưởng ngược lại bảng chính không?',
      'Khi nào nên dùng JSONB trong Postgres thay vì tách sang MongoDB?'
    ],
    sampleFramework: '1. Access Patterns & Consistency Needs -> 2. High-Cardinality Partition Key -> 3. Hot Partition Mitigation.'
  },
  {
    id: 'be-80',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Tại sao không nên chạy các câu lệnh Analytical (OLAP) nặng như `GROUP BY` hàng trăm triệu dòng trực tiếp trên Postgres OLTP? Kiến trúc CDC + ClickHouse giải quyết việc này thế nào?',
    questionEn: 'Why should you avoid running heavy analytical (OLAP) queries like `GROUP BY` over hundreds of millions of rows on your OLTP Postgres? How does a CDC + ClickHouse architecture solve this?',
    topicRef: { trackId: 'backend', slug: 'nosql-olap-databases' },
    timeLimitSec: 300,
    keyPoints: [
      'OLTP lưu trữ theo dòng (Row-oriented), tối ưu cho đọc/ghi từng record nhỏ; query OLAP quét toàn bộ cột sẽ làm cạn kiệt IOPS, RAM (shared_buffers) và gây lock/latency spike cho giao dịch người dùng.',
      'ClickHouse lưu trữ theo cột (Columnar) với nén dữ liệu cao và vectorized execution, đọc chỉ những cột cần thiết nên nhanh hơn gấp nhiều lần cho aggregation.',
      'Dùng CDC (Debezium -> Kafka -> ClickHouse) để đồng bộ dữ liệu gần thời gian thực (near real-time) mà không tạo tải query lên DB chính.'
    ],
    redFlags: [
      'Chạy báo cáo BI trực tiếp trên Primary DB hoặc dùng Read Replica nhưng vẫn bị replication lag/IOPS bão hòa.',
      'Insert từng dòng đơn lẻ (single-row INSERT) liên tục vào ClickHouse thay vì batching, gây ra lỗi "Too many parts".'
    ],
    followUps: [
      'Làm sao xử lý các bản ghi bị UPDATE hoặc DELETE từ OLTP khi đồng bộ sang ClickHouse (ReplacingMergeTree)?',
      'Khi nào chỉ cần Materialized View trong Postgres là đủ thay vì dựng thêm ClickHouse?'
    ],
    sampleFramework: '1. Row vs Columnar Storage -> 2. Resource Isolation (OLTP Protection) -> 3. CDC Pipeline & Batch Ingestion.'
  },
  {
    id: 'be-81',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Trong hệ thống phân tán, Eventual Consistency trên NoSQL hoặc Read Replica gây ra vấn đề "Read-your-own-writes" như thế nào và cách khắc phục?',
    questionEn: 'In distributed systems, how does Eventual Consistency in NoSQL or Read Replicas cause the "Read-your-own-writes" problem, and how do you mitigate it?',
    topicRef: { trackId: 'backend', slug: 'nosql-olap-databases' },
    timeLimitSec: 210,
    keyPoints: [
      'Người dùng vừa cập nhật profile hoặc tạo đơn hàng xong, F5 lại trang nhưng request đọc rơi vào replica chưa kịp đồng bộ nên thấy dữ liệu cũ.',
      'Khắc phục: định tuyến các request đọc của chính user đó về Primary/Leader trong một khoảng thời gian ngắn sau khi ghi (ví dụ: lưu timestamp lần ghi cuối vào session/cookie).',
      'Hoặc dùng Strong/Consistent Read cho các thao tác quan trọng (như DynamoDB `ConsistentRead=true`), hoặc trả về dữ liệu mới trực tiếp từ response của API ghi để client cập nhật UI.'
    ],
    redFlags: [
      'Ép toàn bộ mọi câu query đọc trong hệ thống đều dùng Strong Consistency, làm mất lợi ích scale của replica.',
      'Không nhận ra sự khác biệt giữa Read-your-own-writes và Monotonic Reads.'
    ],
    followUps: [
      'Nếu dùng Redis cache kết hợp Read Replica, làm sao tránh việc cache lại dữ liệu cũ từ replica vừa bị lag?',
      'Causal Consistency khác gì với Eventual Consistency?'
    ],
    sampleFramework: '1. Problem Definition -> 2. Leader Routing / Session Stickiness -> 3. Selective Consistent Reads.'
  },
  {
    id: 'be-82',
    role: 'backend',
    level: 'mid',
    round: 'System Design',
    questionVi: 'Tại sao không nên cho user upload file (ảnh/video 50MB) đi xuyên qua Backend API Server rồi mới đẩy lên S3? Presigned URL hoạt động ra sao và cần lưu ý bảo mật gì?',
    questionEn: 'Why should you avoid proxying large file uploads (e.g., 50MB images/videos) through your Backend API Server to S3? How do Presigned URLs work and what security controls are needed?',
    topicRef: { trackId: 'backend', slug: 'object-storage-cdn-media-pipeline' },
    timeLimitSec: 240,
    keyPoints: [
      'Proxy qua Backend gây tốn băng thông gấp đôi, chiếm giữ thread/connection pool và memory của API server, dễ gây OOM hoặc timeout khi có nhiều user upload cùng lúc.',
      'Với Presigned URL: Client xin URL có chữ ký (kèm thời hạn ngắn) từ Backend -> Client upload trực tiếp lên S3 -> S3 bắn event (hoặc client báo lại) để Backend xác nhận.',
      'Bảo mật: giới hạn `Content-Type`, `Content-Length` (max file size) trong policy của Presigned URL, đặt expiry ngắn (1-5 phút), và quét malware/re-encode ở bước hậu xử lý.'
    ],
    redFlags: [
      'Cấp Presigned URL không giới hạn kích thước file hoặc thời hạn quá dài.',
      'Tin tưởng hoàn toàn vào tên file hoặc đuôi file client gửi lên mà không kiểm tra magic bytes.'
    ],
    followUps: [
      'Với file video lớn (vài GB), bạn kết hợp Presigned URL với Multipart Upload như thế nào?',
      'Làm sao biết chắc chắn client đã upload thành công lên S3 nếu client bị rớt mạng ngay sau khi upload xong?'
    ],
    sampleFramework: '1. Bottleneck of Backend Proxy -> 2. Direct-to-S3 Presigned Flow -> 3. Policy Constraints & Post-Processing.'
  },
  {
    id: 'be-83',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế Media Pipeline xử lý ảnh/video sau khi upload (tạo thumbnail, transcode HLS nhiều độ phân giải) và phân phối qua CDN sao cho tối ưu chi phí và cache hit rate.',
    questionEn: 'Design a Media Pipeline for post-upload processing (thumbnails, multi-bitrate HLS transcoding) and CDN delivery to optimize cost and cache hit rate.',
    topicRef: { trackId: 'backend', slug: 'object-storage-cdn-media-pipeline' },
    timeLimitSec: 300,
    keyPoints: [
      'Upload vào Raw Bucket (private) -> kích hoạt S3 Event / SQS -> Worker (FFmpeg / libvips) xử lý bất đồng bộ, tách thành nhiều chunk/resolution -> lưu vào Processed Bucket.',
      'Dùng Content-Addressed naming (hash hoặc UUID + version) cho file output để đặt `Cache-Control: public, max-age=31536000, immutable` trên CDN.',
      'Áp dụng S3 Lifecycle Policy để xóa file raw tạm hoặc chuyển sang Glacier/Infrequent Access sau 30 ngày.'
    ],
    redFlags: [
      'Xử lý FFmpeg đồng bộ ngay trong HTTP request upload.',
      'Dùng cùng một URL cố định (ví dụ `avatar.jpg`) khi user đổi ảnh rồi phải gọi CDN Invalidation liên tục.'
    ],
    followUps: [
      'Khi nào nên dùng On-the-fly image resizing (qua CDN Worker/Imgproxy) thay vì pre-generate mọi kích thước?',
      'Làm sao bảo vệ nội dung media trả phí (private video) khi phân phối qua CDN (Signed Cookies / Signed URLs)?'
    ],
    sampleFramework: '1. Async Event-Driven Processing -> 2. Immutable URLs & Long TTL -> 3. Storage Lifecycle & Cost Control.'
  },
  {
    id: 'be-84',
    role: 'backend',
    level: 'junior',
    round: 'Technical',
    questionVi: 'Giải thích cơ chế Cache Stampede (Thundering Herd) trên CDN hoặc Redis khi một key phổ biến vừa hết hạn, và cách phòng tránh.',
    questionEn: 'Explain Cache Stampede (Thundering Herd) on a CDN or Redis when a popular key expires, and how to prevent it.',
    topicRef: { trackId: 'backend', slug: 'object-storage-cdn-media-pipeline' },
    timeLimitSec: 180,
    keyPoints: [
      'Khi một key có traffic cực lớn hết hạn (TTL=0), hàng nghìn request đồng thời bị cache miss và cùng lao xuống Origin/Database để tính toán lại, gây sập hệ thống.',
      'Cách tránh: dùng Request Coalescing / Singleflight (chỉ cho 1 request xuống origin, các request khác đợi kết quả), hoặc `stale-while-revalidate` trên CDN.',
      'Thêm Jitter vào TTL để tránh nhiều key hết hạn cùng một thời điểm.'
    ],
    redFlags: [
      'Chỉ tăng TTL lên vô hạn mà không có cơ chế làm mới dữ liệu.',
      'Không biết về `stale-while-revalidate` hoặc mutex lock khi rebuild cache.'
    ],
    followUps: [
      'Nếu dùng distributed lock để rebuild cache mà node giữ lock bị crash thì xử lý thế nào?',
      'Origin Shield trên CDN giúp ích gì cho bài toán này?'
    ],
    sampleFramework: '1. Stampede Mechanism -> 2. Request Coalescing / Singleflight -> 3. Stale-While-Revalidate & TTL Jitter.'
  },
  {
    id: 'be-85',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'So sánh Layer 4 (Transport) và Layer 7 (Application) Load Balancer. Khi nào bạn cần L4 thay vì L7?',
    questionEn: 'Compare Layer 4 (Transport) and Layer 7 (Application) Load Balancers. When do you need L4 instead of L7?',
    topicRef: { trackId: 'backend', slug: 'load-balancing-reverse-proxy-dns' },
    timeLimitSec: 210,
    keyPoints: [
      'L4 (TCP/UDP) chỉ nhìn vào IP và Port để forward packet (NAT/Direct Server Return), không giải mã TLS hay đọc HTTP header -> cực nhanh, overhead thấp.',
      'L7 (HTTP/gRPC) terminate TLS, đọc được URL path, headers, cookies để route thông minh (ví dụ `/api` đi service A, `/static` đi service B), hỗ trợ rate limit và sticky session.',
      'Dùng L4 cho các giao thức non-HTTP (Database, MQTT, Gaming UDP), hoặc làm lớp đầu tiên trước cụm L7 proxy (Envoy/Nginx) để đạt throughput hàng triệu kết nối.'
    ],
    redFlags: [
      'Nghĩ rằng L4 có thể route theo URL path hoặc HTTP header.',
      'Không biết rằng L7 Load Balancer cần terminate TLS (hoặc giữ TLS cert) để đọc được HTTP.'
    ],
    followUps: [
      'Tại sao khi dùng L4 Load Balancer trước Nginx/API, backend server thường chỉ thấy IP của Load Balancer thay vì IP thật của client? Cách lấy lại IP thật (Proxy Protocol / X-Forwarded-For)?',
      'Thuật toán Least Connections tốt hơn Round Robin trong trường hợp nào?'
    ],
    sampleFramework: '1. L4 (IP/Port, High Throughput) -> 2. L7 (Content-based Routing, TLS Termination) -> 3. Use-Case Selection.'
  },
  {
    id: 'be-86',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Khi dùng Reverse Proxy (Nginx/Envoy) đứng trước Backend, những cấu hình nào quan trọng nhất để tránh cạn kiệt kết nối và đảm bảo Zero-Downtime khi deploy?',
    questionEn: 'When placing a Reverse Proxy (Nginx/Envoy) in front of your Backend, what configurations are most critical to prevent connection exhaustion and ensure Zero-Downtime deployments?',
    topicRef: { trackId: 'backend', slug: 'load-balancing-reverse-proxy-dns' },
    timeLimitSec: 270,
    keyPoints: [
      'Bật HTTP Keep-Alive từ Proxy tới Upstream để tái sử dụng TCP connection, tránh tốn CPU bắt tay TCP/TLS liên tục và cạn kiệt ephemeral ports.',
      'Cấu hình chặt chẽ `connect_timeout`, `read_timeout`, `send_timeout` và giới hạn kích thước request body để chống Slowloris attack.',
      'Zero-downtime: cấu hình active/passive Health Checks và Connection Draining (khi backend nhận SIGTERM, ngừng nhận request mới nhưng hoàn thành nốt các request đang chạy).'
    ],
    redFlags: [
      'Để timeout mặc định quá dài hoặc vô hạn khiến 1 slow downstream làm treo toàn bộ worker của proxy.',
      'Tắt pod/process backend ngay lập tức khi deploy mà không drain connection đang mở.'
    ],
    followUps: [
      'Sự khác biệt giữa Liveness Probe và Readiness Probe trong Kubernetes khi kết hợp với Load Balancer?',
      'Tại sao cần truyền `Connection: ""` trong Nginx khi bật `proxy_http_version 1.1`?'
    ],
    sampleFramework: '1. Upstream Keep-Alive -> 2. Strict Timeouts -> 3. Health Checks & Graceful Connection Draining.'
  },
  {
    id: 'be-87',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'DNS đóng vai trò gì trong kiến trúc Multi-Region? Những hạn chế của DNS-based Load Balancing (như Route53) là gì?',
    questionEn: 'What role does DNS play in a Multi-Region architecture? What are the limitations of DNS-based Load Balancing (e.g., Route53)?',
    topicRef: { trackId: 'backend', slug: 'load-balancing-reverse-proxy-dns' },
    timeLimitSec: 210,
    keyPoints: [
      'DNS hỗ trợ Geo-routing (điều hướng user về region gần nhất) và Failover (chuyển sang region dự phòng khi health check báo lỗi).',
      'Hạn chế lớn nhất là DNS Caching ở nhiều tầng (OS, Browser, ISP resolver) thường bỏ qua TTL thấp, khiến việc failover không thể diễn ra tức thì (có thể mất vài phút).',
      'Khắc phục: kết hợp Anycast IP (Cloudflare/AWS Global Accelerator) ở tầng mạng để chuyển hướng tức thì khi một region gặp sự cố.'
    ],
    redFlags: [
      'Nghĩ rằng đặt DNS TTL = 5 giây thì 100% client sẽ chuyển sang IP mới sau đúng 5 giây.',
      'Không có cơ chế Health Check tự động trước khi trả về IP của region.'
    ],
    followUps: [
      'So sánh CNAME record và ALIAS/ANAME record ở root domain (apex domain)?',
      'Weighted DNS routing thường được dùng cho mục đích gì?'
    ],
    sampleFramework: '1. Geo & Failover Routing -> 2. DNS Caching & TTL Limitations -> 3. Anycast / Global Accelerator.'
  },
  {
    id: 'be-88',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Tại sao nên dùng Testcontainers thay vì H2 in-memory database khi viết Integration Test cho Spring Boot?',
    questionEn: 'Why should you use Testcontainers instead of an H2 in-memory database when writing Integration Tests for Spring Boot?',
    topicRef: { trackId: 'backend', slug: 'spring-testing-testcontainers-contract' },
    timeLimitSec: 210,
    keyPoints: [
      'H2 không tương thích 100% với Postgres/MySQL (thiếu JSONB, CTE phức tạp, window functions, hoặc khác biệt về locking/isolation level), dẫn đến test xanh trên H2 nhưng lỗi trên Production.',
      'Testcontainers chạy Docker container thật của chính DB production, kiểm chứng được cả Flyway/Liquibase migration scripts và native SQL queries.',
      'Trong Spring Boot 3.1+, `@ServiceConnection` tự động cấu hình datasource URL/username/password từ container mà không cần viết `@DynamicPropertySource` thủ công.'
    ],
    redFlags: [
      'Dùng H2 với `ddl-auto=create-drop` thay cho Flyway migration rồi tự tin rằng DB schema đã được test.',
      'Khởi tạo một container mới cho mỗi class test mà không tái sử dụng (Singleton container pattern), làm CI chạy cực chậm.'
    ],
    followUps: [
      'Làm sao tăng tốc độ chạy Testcontainers trong CI/CD (reuse, singleton container, tmpfs)?',
      'Khi nào vẫn nên dùng `@WebMvcTest` với Mockito thay vì `@SpringBootTest` + Testcontainers?'
    ],
    sampleFramework: '1. H2 Dialect Mismatch -> 2. Real DB & Migration Verification -> 3. Singleton Container Optimization.'
  },
  {
    id: 'be-89',
    role: 'backend',
    level: 'senior',
    round: 'Technical',
    questionVi: 'Contract Testing (ví dụ Pact hoặc Spring Cloud Contract) giải quyết vấn đề gì trong kiến trúc Microservices mà End-to-End Test không làm tốt?',
    questionEn: 'What problem does Contract Testing (e.g., Pact or Spring Cloud Contract) solve in Microservices that End-to-End Tests struggle with?',
    topicRef: { trackId: 'backend', slug: 'spring-testing-testcontainers-contract' },
    timeLimitSec: 240,
    keyPoints: [
      'E2E test yêu cầu dựng toàn bộ hệ thống các service liên quan, rất chậm, dễ flaky và khó cô lập nguyên nhân khi fail.',
      'Consumer-Driven Contract Testing (Pact): Consumer định nghĩa kỳ vọng về request/response (Contract), chạy test với Mock Provider -> đẩy Contract lên Broker -> Provider tự chạy verify contract đó trong CI của mình.',
      'Phát hiện sớm breaking changes (đổi tên field, đổi kiểu dữ liệu, thiếu enum) trước khi merge mà không cần 2 service phải chạy cùng lúc.'
    ],
    redFlags: [
      'Chỉ viết unit test mock tay response của service khác rồi nghĩ rằng integration đã an toàn.',
      'Nhầm lẫn Contract Testing với Schema Validation (OpenAPI) tĩnh mà không kiểm tra behavior thực tế.'
    ],
    followUps: [
      'Nếu một Provider có 5 Consumers khác nhau, làm sao biết bản deploy mới của Provider không làm gãy bất kỳ Consumer nào (`can-i-deploy`)?',
      'Contract Testing có áp dụng được cho giao tiếp bất đồng bộ qua Kafka/Message Queue không?'
    ],
    sampleFramework: '1. Pain of E2E Suites -> 2. Consumer-Driven Contract Flow -> 3. Fast Feedback & Independent Deployability.'
  },
  {
    id: 'be-90',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Trong Spring Boot, sự khác nhau giữa `@Mock` và `@MockBean` (hoặc `@MockitoBean` trong Spring Boot 3.4+) là gì? Khi nào dùng cái nào?',
    questionEn: 'In Spring Boot, what is the difference between `@Mock` and `@MockBean` (or `@MockitoBean` in Spring Boot 3.4+)? When do you use each?',
    topicRef: { trackId: 'backend', slug: 'spring-testing-testcontainers-contract' },
    timeLimitSec: 180,
    keyPoints: [
      '`@Mock` thuộc Mockito thuần, dùng cho Unit Test không khởi tạo Spring ApplicationContext (chạy cực nhanh, dùng với `@ExtendWith(MockitoExtension.class)`).',
      '`@MockBean` / `@MockitoBean` thay thế một bean thật bằng mock bên trong Spring ApplicationContext, dùng cho Slice Test (`@WebMvcTest`) hoặc `@SpringBootTest`.',
      'Lưu ý: lạm dụng `@MockBean` với cấu hình khác nhau ở nhiều class test sẽ làm Spring không tái sử dụng được Context Cache, khiến bộ test chậm đi đáng kể.'
    ],
    redFlags: [
      'Dùng `@SpringBootTest` + `@MockBean` cho mọi unit test đơn giản.',
      'Không biết về cơ chế Spring TestContext Caching và lý do bộ test bị chậm dần.'
    ],
    followUps: [
      'Làm sao để test một Repository layer (`@DataJpaTest`) mà không load toàn bộ Controller và Service?',
      'Sự khác biệt giữa `@SpyBean` và `@MockBean` là gì?'
    ],
    sampleFramework: '1. Pure Unit Test (@Mock) -> 2. Spring Context Test (@MockitoBean) -> 3. Context Caching Impact.'
  },
  {
    id: 'be-91',
    role: 'backend',
    level: 'senior',
    round: 'Technical',
    questionVi: 'So sánh Spring WebFlux (Reactive/Netty) và Java 21+ Virtual Threads (Project Loom) trên Spring MVC. Khi nào nên chọn cái nào?',
    questionEn: 'Compare Spring WebFlux (Reactive/Netty) and Java 21+ Virtual Threads (Project Loom) with Spring MVC. When should you choose one over the other?',
    topicRef: { trackId: 'backend', slug: 'reactive-webflux-vs-virtual-threads' },
    timeLimitSec: 270,
    keyPoints: [
      'Cả hai đều giải quyết bài toán I/O-bound concurrency cao (không bị giới hạn bởi số lượng OS thread), nhưng WebFlux dùng mô hình bất đồng bộ non-blocking (Event Loop + Mono/Flux), còn Virtual Threads giữ nguyên code đồng bộ (imperative) dễ đọc, dễ debug.',
      'Virtual Threads là lựa chọn mặc định tốt hơn cho hầu hết REST API mới trên Java 21+ vì giữ được stack trace rõ ràng và tương thích thư viện JDBC truyền thống.',
      'WebFlux vẫn có lợi thế khi cần Backpressure thực thụ, streaming dữ liệu liên tục, hoặc hệ thống đã đầu tư sâu vào reactive stack (R2DBC, Reactive Kafka).'
    ],
    redFlags: [
      'Gọi blocking I/O (như `RestTemplate`, JDBC, `Thread.sleep`) bên trong Event Loop thread của WebFlux, làm đứng toàn bộ server.',
      'Nghĩ rằng Virtual Threads giúp code CPU-bound (tính toán nặng) chạy nhanh hơn.'
    ],
    followUps: [
      'Hiện tượng "Thread Pinning" trên Virtual Threads (Java 21) xảy ra khi nào và cách khắc phục (ReentrantLock vs synchronized, hoặc nâng cấp Java 24)?',
      'Tại sao không nên dùng `ThreadLocal` để lưu dữ liệu lớn trên hàng triệu Virtual Threads?'
    ],
    sampleFramework: '1. Concurrency Model (Event Loop vs Virtual Threads) -> 2. Developer Experience & Debugging -> 3. Selection Criteria.'
  },
  {
    id: 'be-92',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Trong Reactive Programming (Project Reactor), Backpressure là gì và `flatMap` khác gì `concatMap`?',
    questionEn: 'In Reactive Programming (Project Reactor), what is Backpressure, and how does `flatMap` differ from `concatMap`?',
    topicRef: { trackId: 'backend', slug: 'reactive-webflux-vs-virtual-threads' },
    timeLimitSec: 210,
    keyPoints: [
      'Backpressure là cơ chế cho phép Consumer (người nhận) báo cho Producer (người gửi) biết mình có thể xử lý tối đa bao nhiêu item (`request(n)`), tránh tràn bộ nhớ (OOM) khi Producer bắn dữ liệu quá nhanh.',
      '`flatMap` subscribe tất cả inner Publishers song song nên cho throughput cao nhưng không đảm bảo thứ tự kết quả.',
      '`concatMap` xử lý từng inner Publisher tuần tự theo đúng thứ tự ban đầu, chậm hơn nhưng giữ nguyên order.'
    ],
    redFlags: [
      'Gọi `.block()` bên trong một chuỗi reactive operator trên Netty thread.',
      'Dùng `flatMap` cho các tác vụ bắt buộc phải đúng thứ tự (như cập nhật trạng thái tuần tự).'
    ],
    followUps: [
      'Nếu một Producer không hỗ trợ Backpressure (như mouse events hoặc Kafka stream tốc độ cao), các chiến lược xử lý (`onBackpressureBuffer`, `onBackpressureDrop`, `onBackpressureLatest`) là gì?',
      'Sự khác biệt giữa `subscribeOn` và `publishOn` trong Reactor?'
    ],
    sampleFramework: '1. Backpressure (Pull-based Demand) -> 2. flatMap (Concurrent) vs concatMap (Sequential) -> 3. Avoiding .block().'
  },
  {
    id: 'be-93',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Nếu bạn đang dùng Spring MVC + Virtual Threads (`spring.threads.virtual.enabled=true`), cần lưu ý gì về Connection Pool (HikariCP) và Semaphore?',
    questionEn: 'If you enable Virtual Threads in Spring MVC (`spring.threads.virtual.enabled=true`), what must you watch out for regarding Connection Pools (HikariCP) and Semaphores?',
    topicRef: { trackId: 'backend', slug: 'reactive-webflux-vs-virtual-threads' },
    timeLimitSec: 210,
    keyPoints: [
      'Virtual Threads không giới hạn số lượng request đồng thời, nhưng Database Connection Pool (HikariCP) vẫn bị giới hạn (ví dụ 20-50 connections). Nếu 10.000 virtual threads cùng chờ DB, chúng sẽ bị nghẽn ở `getConnection()` và timeout.',
      'Không nên pool Virtual Threads (tránh dùng `Executors.newFixedThreadPool` cho virtual threads); thay vào đó dùng `Semaphore` để giới hạn concurrency vào các tài nguyên downstream yếu.',
      'Kiểm tra các thư viện cũ xem có dùng `synchronized` bao quanh I/O gây pinning OS thread không.'
    ],
    redFlags: [
      'Tăng `maximum-pool-size` của HikariCP lên 5.000 cho khớp với số Virtual Threads, làm sập Database.',
      'Dùng `ThreadLocal` để cache các object nặng (như buffer, formatter) trên Virtual Threads gây tốn RAM.'
    ],
    followUps: [
      'Scoped Values (`ScopedValue` trong Java) giải quyết nhược điểm nào của `ThreadLocal` khi dùng Virtual Threads?',
      'Làm sao phát hiện Thread Pinning trong môi trường staging/production (`-Djdk.tracePinnedThreads=full` hoặc JFR)?'
    ],
    sampleFramework: '1. Downstream Bottleneck (DB Pool) -> 2. Rate Limiting via Semaphore -> 3. Memory & Pinning Hygiene.'
  },
  {
    id: 'be-94',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Trong hệ thống phân tán, làm sao ngăn chặn tình trạng Split-Brain (hai node cùng nghĩ mình là Leader) khi dùng Lease-based Leader Election?',
    questionEn: 'In a distributed system, how do you prevent Split-Brain (two nodes both believing they are the Leader) when using Lease-based Leader Election?',
    topicRef: { trackId: 'backend', slug: 'leader-election' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng Fencing Token (một số monotonic tăng dần do Consensus service như ZooKeeper/etcd cấp mỗi lần bầu Leader mới). Downstream storage (DB, S3) phải kiểm tra và từ chối mọi request có token nhỏ hơn token lớn nhất đã thấy.',
      'Dùng Consensus quorum (Raft/Paxos) với đa số phiếu (N/2 + 1) để bầu Leader, đảm bảo chỉ một partition có đa số mới bầu được Leader.',
      'Chú ý Clock Drift và GC Pause (Stop-the-World): Leader cũ có thể bị pause lâu hơn thời gian lease, tỉnh dậy và vẫn tưởng mình là Leader nếu không có Fencing Token.'
    ],
    redFlags: [
      'Chỉ dựa vào Heartbeat timeout hoặc đồng hồ vật lý (wall-clock) mà không có Fencing Token ở tầng Storage.',
      'Cho phép cụm có số node chẵn (ví dụ 2 hoặc 4 node) mà không có tie-breaker.'
    ],
    followUps: [
      'Nếu downstream storage là một hệ thống cũ không hỗ trợ kiểm tra Fencing Token, bạn xử lý thế nào?',
      'Sự khác biệt giữa Ephemeral Node trong ZooKeeper và Lease trong etcd là gì?'
    ],
    sampleFramework: '1. Quorum-based Election (Raft/Paxos) -> 2. Lease & Clock Drift/GC Pause Risk -> 3. Fencing Tokens at Storage Layer.'
  },
  {
    id: 'be-95',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'So sánh Bully Algorithm và Raft trong bài toán Leader Election. Tại sao các hệ thống thực tế như etcd, CockroachDB lại chọn Raft thay vì Bully?',
    questionEn: 'Compare the Bully Algorithm and Raft for Leader Election. Why do production systems like etcd and CockroachDB choose Raft over Bully?',
    topicRef: { trackId: 'backend', slug: 'leader-election' },
    timeLimitSec: 210,
    keyPoints: [
      'Bully Algorithm chọn node có ID cao nhất làm Leader, nhưng không đảm bảo an toàn khi mạng bị phân mảnh (network partition) — dễ dẫn đến nhiều Leader cùng lúc.',
      'Raft kết hợp Leader Election với Log Replication dựa trên Term (nhiệm kỳ tăng dần) và Majority Quorum, đảm bảo tính nhất quán mạnh (Linearizability).',
      'Raft dùng Randomized Election Timeout để tránh tình trạng Split Vote kéo dài khi nhiều node cùng ứng cử.'
    ],
    redFlags: [
      'Cho rằng Bully Algorithm an toàn trong môi trường mạng bất đồng bộ (asynchronous network).',
      'Không biết về khái niệm Term hoặc Majority Quorum trong Raft.'
    ],
    followUps: [
      'Pre-Vote phase trong Raft giải quyết vấn đề gì khi một node bị cô lập quay trở lại cluster?',
      'Khi nào nên dùng Redis Redlock vs etcd/ZooKeeper cho Leader Election?'
    ],
    sampleFramework: '1. Bully (ID-based, Partition-unsafe) -> 2. Raft (Term + Quorum + Log Completeness) -> 3. Production Guarantees.'
  },
  {
    id: 'be-96',
    role: 'backend',
    level: 'mid',
    round: 'System Design',
    questionVi: 'Phân biệt Cache Stampede (Thundering Herd), Cache Penetration và Cache Avalanche. Nêu giải pháp thực tế cho từng hiện tượng.',
    questionEn: 'Distinguish between Cache Stampede (Thundering Herd), Cache Penetration, and Cache Avalanche. Provide practical solutions for each.',
    topicRef: { trackId: 'backend', slug: 'distributed-cache' },
    timeLimitSec: 240,
    keyPoints: [
      'Cache Stampede: một hot key hết hạn khiến hàng nghìn request cùng lúc đánh thẳng vào DB. Giải pháp: Mutex/Singleflight (chỉ 1 request query DB, các request khác đợi) hoặc Logical Expiration (refresh ngầm).',
      'Cache Penetration: request liên tục hỏi các key không tồn tại trong cả Cache lẫn DB. Giải pháp: Bloom Filter trước Cache hoặc cache giá trị `null` với TTL ngắn.',
      'Cache Avalanche: hàng loạt key hết hạn cùng một lúc (ví dụ sau khi restart hoặc set TTL giống nhau). Giải pháp: thêm Random Jitter vào TTL, dùng multi-tier cache.'
    ],
    redFlags: [
      'Trộn lẫn 3 khái niệm này hoặc chỉ đề xuất "tăng RAM Redis" cho mọi vấn đề.',
      'Dùng distributed lock cho mọi cache miss thông thường gây chậm toàn hệ thống.'
    ],
    followUps: [
      'Làm sao triển khai Singleflight pattern trong Go hoặc Java?',
      'Bloom Filter có nhược điểm gì khi dữ liệu bị xóa (delete) liên tục?'
    ],
    sampleFramework: '1. Stampede (Singleflight / Logical TTL) -> 2. Penetration (Bloom Filter / Null Cache) -> 3. Avalanche (TTL Jitter).'
  },
  {
    id: 'be-97',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Khi thiết kế Distributed Cache, tại sao dùng Consistent Hashing thay vì Modulo Hashing (`hash(key) % N`)? Virtual Nodes giải quyết vấn đề gì?',
    questionEn: 'When designing a Distributed Cache, why use Consistent Hashing instead of Modulo Hashing (`hash(key) % N`)? What problem do Virtual Nodes solve?',
    topicRef: { trackId: 'backend', slug: 'distributed-cache' },
    timeLimitSec: 210,
    keyPoints: [
      'Modulo Hashing làm thay đổi vị trí của hầu hết các key (~(N-1)/N) khi thêm hoặc bớt 1 node, gây ra Cache Avalanche diện rộng.',
      'Consistent Hashing sắp xếp cả node và key lên một vòng tròn (Hash Ring); khi thêm/bớt node chỉ có khoảng `K/N` key bị di chuyển.',
      'Virtual Nodes (gán nhiều điểm ảo trên vòng cho mỗi node vật lý) giúp phân bố dữ liệu đều hơn (tránh lệch tải/hot shard) và tận dụng được cấu hình phần cứng khác nhau (weighted nodes).'
    ],
    redFlags: [
      'Không giải thích được tỷ lệ key phải di chuyển khi scale cluster với Modulo Hashing.',
      'Quên mất vấn đề Hot Key (một key được đọc quá nhiều) mà Consistent Hashing đơn thuần không giải quyết được.'
    ],
    followUps: [
      'Nếu một key duy nhất (ví dụ tin tức nóng) làm quá tải 1 node Redis, bạn xử lý thế nào?',
      'So sánh Consistent Hashing với Rendezvous Hashing (HRW).'
    ],
    sampleFramework: '1. Modulo Remapping Storm -> 2. Hash Ring (K/N Migration) -> 3. Virtual Nodes for Uniformity.'
  },
  {
    id: 'be-98',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế News Feed (như Facebook/X): phân tích trade-off giữa Fan-out on Write (Push) và Fan-out on Read (Pull). Xử lý bài toán Celebrity (người có hàng triệu followers) ra sao?',
    questionEn: 'Design a News Feed (like Facebook/X): analyze the trade-offs between Fan-out on Write (Push) and Fan-out on Read (Pull). How do you handle Celebrities with millions of followers?',
    topicRef: { trackId: 'backend', slug: 'news-feed' },
    timeLimitSec: 300,
    keyPoints: [
      'Fan-out on Write (Push): khi user đăng bài, đẩy post_id vào feed cache của tất cả followers. Đọc cực nhanh (O(1)), nhưng ghi chậm và tốn băng thông nếu nhiều followers.',
      'Fan-out on Read (Pull): khi user mở app, query bài mới từ những người họ follow và merge lại. Ghi nhanh, nhưng đọc chậm và tốn CPU/DB.',
      'Hybrid Model: dùng Push cho user thường (ít followers) và Pull cho Celebrities (tránh đẩy hàng triệu job vào queue), sau đó merge kết quả lúc đọc.'
    ],
    redFlags: [
      'Chọn thuần Push cho cả hệ thống, dẫn đến nghẽn queue hàng giờ khi một ngôi sao đăng bài.',
      'Lưu toàn bộ nội dung bài viết (text, image URL) vào từng feed cache của follower thay vì chỉ lưu `post_id` (lãng phí RAM và khó sửa/xóa bài).'
    ],
    followUps: [
      'Làm sao sắp xếp News Feed theo thuật toán Ranking (ML) thay vì chỉ theo thời gian (chronological)?',
      'Xử lý Cursor-based Pagination khi feed liên tục có bài mới được đẩy vào đầu danh sách?'
    ],
    sampleFramework: '1. Push vs Pull Trade-offs -> 2. Hybrid Model for Celebrities -> 3. Post-ID Hydration & Cursor Pagination.'
  },
  {
    id: 'be-99',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Video Streaming (như YouTube): giải thích quy trình từ lúc user upload video thô đến khi phát mượt mà trên nhiều thiết bị và tốc độ mạng khác nhau.',
    questionEn: 'Design a Video Streaming system (like YouTube): explain the pipeline from raw video upload to smooth playback across diverse devices and network speeds.',
    topicRef: { trackId: 'backend', slug: 'video-streaming' },
    timeLimitSec: 300,
    keyPoints: [
      'Upload trực tiếp lên Object Storage (S3) qua Presigned URL để không làm nghẽn API server; hỗ trợ Multipart Upload và Resume khi rớt mạng.',
      'Transcoding Pipeline (bất đồng bộ qua Queue/DAG): chia video thành các chunk nhỏ (GOP), encode song song sang nhiều độ phân giải (360p, 720p, 1080p, 4K) và codec (H.264, VP9, AV1).',
      'Adaptive Bitrate Streaming (HLS / MPEG-DASH): tạo file manifest (`.m3u8` / `.mpd`) trỏ tới các segment (`.ts` / `.m4s`) dài 2-6 giây, phân phối qua CDN để client tự chuyển chất lượng theo băng thông.'
    ],
    redFlags: [
      'Stream file MP4 nguyên khối trực tiếp từ server backend.',
      'Upload video đi qua API Gateway / Application Server trước khi lưu vào S3.'
    ],
    followUps: [
      'Làm sao tối ưu chi phí lưu trữ và băng thông CDN cho các video ít người xem (long-tail) vs video viral?',
      'DRM (Digital Rights Management) hoạt động ở bước nào trong pipeline này?'
    ],
    sampleFramework: '1. Presigned Multipart Upload -> 2. DAG Parallel Transcoding -> 3. HLS/DASH + CDN Adaptive Playback.'
  },
  {
    id: 'be-100',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Ride-Hailing (như Grab/Uber): làm sao lưu trữ và truy vấn vị trí tài xế theo thời gian thực (cập nhật mỗi 3-5 giây) và tìm tài xế gần nhất?',
    questionEn: 'Design a Ride-Hailing system (like Grab/Uber): how do you store and query real-time driver locations (updated every 3-5 seconds) and find the nearest drivers?',
    topicRef: { trackId: 'backend', slug: 'ride-hailing' },
    timeLimitSec: 300,
    keyPoints: [
      'Không ghi trực tiếp mỗi lần cập nhật vị trí vào Disk-based RDBMS; dùng In-memory store (Redis Geo, hoặc custom QuadTree/S2/H3 in-memory) với TTL ngắn.',
      'Dùng Spatial Indexing như Geohash, Google S2 hoặc Uber H3 (lục giác) để chia bản đồ thành các cell, giúp tìm kiếm lân cận (k-nearest) nhanh chóng.',
      'Khi match tài xế, cần cơ chế Distributed Lock (hoặc trạng thái atomic trên Trip/Driver) để đảm bảo 1 tài xế không bị gán cho 2 chuyến xe cùng lúc.'
    ],
    redFlags: [
      'Chạy câu lệnh SQL `SQRT(POW(lat1-lat2, 2) + ...)` quét toàn bảng Drivers mỗi khi khách đặt xe.',
      'Dùng Geohash mà quên kiểm tra 8 ô lân cận (boundary issue) khiến bỏ sót tài xế ở ngay sát ranh giới.'
    ],
    followUps: [
      'Tại sao Uber chuyển từ Geohash/S2 sang H3 (hình lục giác)?',
      'Làm sao xử lý việc lưu lịch sử hành trình (Location History) để tính tiền và phục vụ audit mà không làm chậm luồng real-time?'
    ],
    sampleFramework: '1. High-Throughput In-Memory Ingestion -> 2. Spatial Index (H3/S2/Geohash) -> 3. Atomic Driver Locking.'
  },
  {
    id: 'be-101',
    role: 'backend',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Inverted Index (Chỉ mục đảo) trong Search Engine (như Elasticsearch) hoạt động như thế nào? Tại sao nó tìm kiếm full-text nhanh hơn `LIKE %keyword%` trong SQL?',
    questionEn: 'How does an Inverted Index work in a Search Engine (like Elasticsearch)? Why is it faster for full-text search than SQL `LIKE %keyword%`?',
    topicRef: { trackId: 'backend', slug: 'search-engine' },
    timeLimitSec: 210,
    keyPoints: [
      'Inverted Index ánh xạ từ Term (từ khóa đã qua Tokenization, Lowercase, Stemming) tới danh sách các Document IDs chứa từ đó (Posting List) kèm vị trí/tần suất.',
      'SQL `LIKE %keyword%` (có wildcard ở đầu) không thể dùng B-Tree index thông thường mà phải Full Table Scan O(N).',
      'Inverted Index dùng FST (Finite State Transducer) hoặc Skip List trên Posting List giúp giao/hợp (AND/OR) nhiều từ khóa trong thời gian O(1) hoặc O(log N).'
    ],
    redFlags: [
      'Nghĩ rằng Elasticsearch chỉ là một database NoSQL lưu JSON bình thường.',
      'Không nhắc đến bước Text Analysis (Tokenizer, Stemmer, Stop words) trước khi đánh index.'
    ],
    followUps: [
      'Thuật toán BM25 tính điểm liên quan (relevance score) dựa trên những yếu tố nào (TF, IDF, Document Length)?',
      'Tại sao Elasticsearch lại dùng khái niệm Segment bất biến (immutable segments) và Refresh Interval (1s)?'
    ],
    sampleFramework: '1. Text Analysis Pipeline -> 2. Term -> Posting List Mapping -> 3. Why SQL LIKE Fails (Full Scan).'
  },
  {
    id: 'be-102',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế tính năng Search Autocomplete (Typeahead) với độ trễ < 50ms cho hàng trăm triệu truy vấn mỗi ngày.',
    questionEn: 'Design a Search Autocomplete (Typeahead) feature with < 50ms latency for hundreds of millions of daily queries.',
    topicRef: { trackId: 'backend', slug: 'search-engine' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng cấu trúc dữ liệu Trie (Prefix Tree) lưu trong RAM; tối ưu bằng cách cache sẵn Top-K (ví dụ Top 10) gợi ý phổ biến nhất tại mỗi node của Trie để đọc trong O(len(prefix)).',
      'Không cập nhật Trie real-time theo từng lượt tìm kiếm; gom log tìm kiếm qua Kafka, dùng MapReduce/Spark/Flink tổng hợp tần suất định kỳ (ví dụ mỗi giờ/ngày) rồi build lại Trie snapshot.',
      'Phía Client: dùng Debouncing (ví dụ 150-200ms) và cache kết quả cục bộ; phía Server: sharding Trie theo chữ cái đầu (có cân bằng tải cho chữ cái phổ biến) và đặt CDN/Edge cache.'
    ],
    redFlags: [
      'Mỗi ký tự user gõ lại chạy `SELECT ... LIKE prefix% ORDER BY count DESC` thẳng vào SQL Database.',
      'Cập nhật trực tiếp cây Trie trên RAM theo mỗi request tìm kiếm gây contention/lock.'
    ],
    followUps: [
      'Làm sao xử lý lỗi chính tả (Typo tolerance / Fuzzy matching) trong Autocomplete?',
      'Làm sao cá nhân hóa (Personalize) kết quả gợi ý theo vị trí hoặc lịch sử của user?'
    ],
    sampleFramework: '1. Trie with Precomputed Top-K -> 2. Offline/Batch Trie Rebuilding -> 3. Client Debounce & Edge Caching.'
  },
  {
    id: 'be-103',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Trong Distributed File System (như GFS/HDFS), tại sao lại tách biệt hoàn toàn luồng Metadata (NameNode/Master) và luồng Data (DataNode/ChunkServer)?',
    questionEn: 'In a Distributed File System (like GFS/HDFS), why are the Metadata path (NameNode/Master) and Data path (DataNode/ChunkServer) completely separated?',
    topicRef: { trackId: 'backend', slug: 'distributed-fs' },
    timeLimitSec: 240,
    keyPoints: [
      'Tránh biến Master/NameNode thành nút thắt cổ chai (bottleneck): Client chỉ hỏi Master vị trí các Chunk/Block (metadata nhỏ), sau đó đọc/ghi trực tiếp với DataNode.',
      'Master lưu toàn bộ Metadata trên RAM để đạt tốc độ phản hồi cực nhanh, đồng thời dễ dàng quản lý Replication, Heartbeat và Garbage Collection.',
      'Cho phép scale băng thông đọc/ghi tuyến tính theo số lượng DataNode.'
    ],
    redFlags: [
      'Cho dữ liệu file đi xuyên qua Master node khi đọc/ghi.',
      'Không đề cập đến kích thước Chunk lớn (64MB - 128MB) để giảm lượng metadata trên RAM của Master.'
    ],
    followUps: [
      'Master/NameNode có thể trở thành Single Point of Failure (SPOF) không? Giải quyết thế nào?',
      'HDFS giải quyết vấn đề "Small Files Problem" (hàng triệu file vài KB) như thế nào?'
    ],
    sampleFramework: '1. Control Plane (Master in RAM) -> 2. Direct Data Plane (Client <-> ChunkServer) -> 3. Large Chunk Size Trade-off.'
  },
  {
    id: 'be-104',
    role: 'backend',
    level: 'senior',
    round: 'Technical',
    questionVi: 'So sánh Erasure Coding (ví dụ Reed-Solomon) và Replication (nhân bản 3x) trong Distributed Storage. Khi nào nên dùng cái nào?',
    questionEn: 'Compare Erasure Coding (e.g., Reed-Solomon) and Replication (3x) in Distributed Storage. When should you use each?',
    topicRef: { trackId: 'backend', slug: 'distributed-fs' },
    timeLimitSec: 210,
    keyPoints: [
      '3x Replication: tốn 200% overhead lưu trữ (lưu 3 bản), nhưng đọc/ghi cực nhanh, phục hồi node chết đơn giản và ít tốn CPU.',
      'Erasure Coding (ví dụ RS(10, 4)): chia dữ liệu thành 10 mảnh + 4 mảnh parity (chịu được 4 node chết cùng lúc) chỉ tốn 40% overhead, tiết kiệm chi phí lưu trữ lớn.',
      'Trade-off: Erasure Coding tốn CPU để tính toán parity và tốn băng thông mạng khi reconstruct dữ liệu bị mất -> Phù hợp cho Cold/Warm data; Replication phù hợp cho Hot data cần độ trễ thấp.'
    ],
    redFlags: [
      'Nghĩ rằng Erasure Coding luôn tốt hơn Replication trong mọi trường hợp.',
      'Không biết về chi phí CPU và Network amplification khi khôi phục dữ liệu của Erasure Coding.'
    ],
    followUps: [
      'Trong hệ thống thực tế như S3 hay HDFS, làm sao kết hợp cả hai (Tiered Storage)?',
      'Tại sao Erasure Coding thường không phù hợp cho dữ liệu nhỏ hoặc random write liên tục?'
    ],
    sampleFramework: '1. Replication (Low Latency, 200% Overhead) -> 2. Erasure Coding (Low Storage Cost, High CPU/Network) -> 3. Hot vs Cold Tiering.'
  },
  {
    id: 'be-105',
    role: 'backend',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Thiết kế kiến trúc hệ thống Recommendation (Gợi ý sản phẩm/video) ở quy mô lớn: giải thích mô hình 2 giai đoạn (Candidate Generation & Ranking).',
    questionEn: 'Design a large-scale Recommendation System (products/videos): explain the two-stage architecture (Candidate Generation & Ranking).',
    topicRef: { trackId: 'backend', slug: 'recommendation' },
    timeLimitSec: 270,
    keyPoints: [
      'Không thể chạy model Deep Learning phức tạp lên hàng triệu item trong thời gian thực (< 100ms). Cần chia thành phễu nhiều tầng.',
      'Giai đoạn 1 - Candidate Generation (Retrieval): lọc từ hàng triệu item xuống còn vài trăm item liên quan bằng các kỹ thuật nhanh như Collaborative Filtering, Embedding + Vector Search (ANN/FAISS/Milvus).',
      'Giai đoạn 2 - Ranking & Re-ranking: dùng model nặng hơn (như Two-Tower, DLRM, XGBoost) chấm điểm chi tiết dựa trên context (thời gian, thiết bị, lịch sử gần nhất), sau đó Re-rank để đảm bảo tính đa dạng (diversity) và quy tắc kinh doanh.'
    ],
    redFlags: [
      'Đề xuất chạy một model ML duy nhất chấm điểm toàn bộ database sản phẩm cho mỗi request.',
      'Bỏ qua bài toán Cold Start (user mới tinh hoặc sản phẩm mới chưa có tương tác).'
    ],
    followUps: [
      'Làm sao giải quyết vấn đề Cold Start cho cả User mới và Item mới?',
      'Feature Store (như Feast) đóng vai trò gì để tránh Training-Serving Skew?'
    ],
    sampleFramework: '1. Funnel Architecture -> 2. Retrieval (ANN/Embeddings) -> 3. Ranking & Business Re-ranking -> 4. Cold Start.'
  },
  {
    id: 'be-w4-01',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'KRaft trong Apache Kafka giải quyết vấn đề gì của ZooKeeper và Zero-Copy sendfile() hoạt động ra sao?',
    questionEn: 'What problems does KRaft solve over ZooKeeper in Kafka, and how does Zero-Copy sendfile() work?',
    topicRef: { trackId: 'backend', slug: 'kafka-deep-dive-spring-kafka' },
    keyPoints: [
      'KRaft lưu metadata vào internal topic __cluster_metadata quản lý bởi Raft Controllers, bỏ ZooKeeper và giảm failover từ hàng chục giây xuống < 1s.',
      'Zero-Copy sendfile() chuyển byte trực tiếp từ OS Page Cache sang NIC socket buffer, bỏ qua User Space/JVM Heap nên giảm mạnh CPU và GC pause.'
    ],
    redFlags: ['Cấp toàn bộ RAM cho JVM Heap (-Xmx) khiến OS không còn RAM làm Page Cache.'],
    followUps: ['Tại sao Kafka Broker chỉ nên đặt -Xmx khoảng 6GB dù máy chủ có 64GB RAM?'],
    sampleFramework: '1. ZooKeeper bottleneck -> 2. KRaft Raft metadata -> 3. OS Page Cache + sendfile().'
  },
  {
    id: 'be-w4-02',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Khi một Hot Key chiếm 80% traffic trên Kafka, bạn xử lý thế nào? @RetryableTopic có đánh đổi gì?',
    questionEn: 'How do you handle a Hot Key taking 80% of Kafka traffic, and what is the trade-off of @RetryableTopic?',
    topicRef: { trackId: 'backend', slug: 'kafka-deep-dive-spring-kafka' },
    keyPoints: [
      'Dùng Hot-Key Salting gắn hậu tố ngẫu nhiên (#0..#N) cho các hot key để rải đều qua nhiều partition.',
      '@RetryableTopic tránh head-of-line blocking bằng cách đẩy lỗi sang retry topics riêng, nhưng đánh đổi thứ tự xử lý (ordering) theo key.'
    ],
    redFlags: ['Tăng số partition lên 1000 nhưng vẫn giữ nguyên 1 key nóng duy nhất.'],
    followUps: ['Khi nào bắt buộc phải dùng Blocking Retry thay vì Non-Blocking Retry?'],
    sampleFramework: '1. Hot-key salting -> 2. Non-blocking retry topics -> 3. Ordering trade-off.'
  },
  {
    id: 'be-w4-03',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'Exactly-Once Semantics (EOS) trong Kafka hoạt động thế nào và giới hạn của nó là gì?',
    questionEn: 'How does Kafka Exactly-Once Semantics (EOS) work and what are its boundaries?',
    topicRef: { trackId: 'backend', slug: 'kafka-deep-dive-spring-kafka' },
    keyPoints: [
      'Kết hợp Idempotent Producer (PID + Sequence), Transactional Producer (transactional.id) và Consumer isolation.level=read_committed.',
      'EOS chỉ đảm bảo trong phạm vi Kafka-to-Kafka; khi ghi ra DB ngoài vẫn cần Idempotent Consumer hoặc Outbox.'
    ],
    redFlags: ['Nghĩ rằng bật enable.idempotence=true là tự động Exactly-Once tới PostgreSQL.'],
    followUps: ['Làm sao thiết kế Idempotent Consumer khi ghi vào DB?'],
    sampleFramework: '1. 3 lớp EOS -> 2. Kafka-to-Kafka boundary -> 3. External DB idempotency.'
  },
  {
    id: 'be-w4-04',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Trong RabbitMQ, bạn thiết kế Delayed Retry Exponential Backoff bằng TTL + DLX như thế nào?',
    questionEn: 'How do you design Delayed Retry with Exponential Backoff using TTL + DLX in RabbitMQ?',
    topicRef: { trackId: 'backend', slug: 'rabbitmq-deep-dive-amqp' },
    keyPoints: [
      'Tạo các retry queue riêng theo mức delay (retry.5s.q, retry.30s.q, retry.5m.q) không có consumer, đặt x-message-ttl ở cấp queue.',
      'Gắn x-dead-letter-exchange trỏ ngược về main exchange để khi hết TTL, message tự quay lại main queue.'
    ],
    redFlags: ['Đặt TTL khác nhau cho từng message trong cùng 1 queue gây head-of-line blocking.'],
    followUps: ['So sánh Quorum Queues với Classic Queues và RabbitMQ Streams?'],
    sampleFramework: '1. Per-queue TTL tiers -> 2. DLX back to main -> 3. Max retry -> DLQ.'
  },
  {
    id: 'be-w4-05',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'Deep Dive',
    questionVi: 'Giải thích Publisher Confirms, Mandatory Returns và Prefetch QoS trong RabbitMQ production.',
    questionEn: 'Explain Publisher Confirms, Mandatory Returns, and Prefetch QoS in RabbitMQ production.',
    topicRef: { trackId: 'backend', slug: 'rabbitmq-deep-dive-amqp' },
    keyPoints: [
      'Publisher Confirms xác nhận bất đồng bộ từ broker rằng message đã ghi an toàn; Mandatory Returns bắt message không khớp queue nào.',
      'Prefetch QoS giới hạn số message unacked mỗi consumer giữ để tránh OOM và chia đều tải.'
    ],
    redFlags: ['Để prefetch = 0 (unlimited) trên production.'],
    followUps: ['Tại sao không nên dùng AMQP Transactions (txSelect) thay cho Publisher Confirms?'],
    sampleFramework: '1. Publisher Confirms -> 2. Mandatory Returns -> 3. Prefetch QoS.'
  },
  {
    id: 'be-w4-06',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Topic Exchange trong RabbitMQ định tuyến wildcard * và # như thế nào?',
    questionEn: 'How does RabbitMQ Topic Exchange route messages using * and # wildcards?',
    topicRef: { trackId: 'backend', slug: 'rabbitmq-deep-dive-amqp' },
    keyPoints: [
      'Các từ trong routing key phân tách bởi dấu chấm; * khớp đúng 1 từ, # khớp 0 hoặc nhiều từ.',
      'Nếu không có queue nào khớp và mandatory=false, broker sẽ drop message.'
    ],
    redFlags: ['Nhầm lẫn giữa * (1 từ) và # (0..n từ).'],
    followUps: ['Khi nào nên dùng RabbitMQ Streams thay cho Quorum Queues?'],
    sampleFramework: '1. Dot-delimited tokens -> 2. * vs # rules -> 3. Unroutable handling.'
  },
  {
    id: 'be-w4-07',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Phân biệt Event Time vs Processing Time và vai trò của Watermark trong Flink / Kafka Streams.',
    questionEn: 'Differentiate Event Time vs Processing Time and explain the role of Watermarks in stream processing.',
    topicRef: { trackId: 'backend', slug: 'stream-processing-flink-kafka-streams' },
    keyPoints: [
      'Event Time là thời điểm sự kiện thực sự xảy ra; Processing Time là lúc server đọc được sự kiện. Event Time giúp replay nhất quán.',
      'Watermark = maxEventTime - maxOutOfOrderness dùng để quyết định thời điểm đóng window và xử lý late-arriving data.'
    ],
    redFlags: ['Dùng Processing Time cho báo cáo tài chính hoặc tính toán window khi replay.'],
    followUps: ['Xử lý thế nào với các sự kiện đến muộn hơn cả Watermark?'],
    sampleFramework: '1. Event Time vs Processing Time -> 2. Watermark formula -> 3. Side Output / Allowed Lateness.'
  },
  {
    id: 'be-w4-08',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'So sánh Tumbling, Hopping và Session Window; State Store trên RocksDB phục hồi ra sao khi crash?',
    questionEn: 'Compare Tumbling, Hopping, and Session Windows, and explain how RocksDB state recovers after a crash.',
    topicRef: { trackId: 'backend', slug: 'stream-processing-flink-kafka-streams' },
    keyPoints: [
      'Tumbling không chồng lấn; Hopping trượt theo bước nhảy và chồng lấn; Session đóng theo khoảng nghỉ inactivity gap.',
      'Kafka Streams sao lưu RocksDB state vào compacted changelog topic; Flink dùng Chandy-Lamport checkpoints lên S3/HDFS.'
    ],
    redFlags: ['Nghĩ rằng state chỉ nằm trong RAM và mất hết khi pod restart.'],
    followUps: ['Điều kiện co-partitioning khi join KStream với KTable là gì?'],
    sampleFramework: '1. 3 Window types -> 2. RocksDB local state -> 3. Changelog / Checkpoint recovery.'
  },
  {
    id: 'be-w4-09',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Khi nào chọn Kafka, RabbitMQ, Redis Streams hay AWS SQS/SNS?',
    questionEn: 'When should you choose Kafka, RabbitMQ, Redis Streams, or AWS SQS/SNS?',
    topicRef: { trackId: 'backend', slug: 'stream-processing-flink-kafka-streams' },
    keyPoints: [
      'Kafka cho throughput cực cao, replay dài ngày, CDC và stream processing.',
      'RabbitMQ cho routing phức tạp, delayed retry TTL+DLX; Redis Streams cho hệ thống nhẹ có sẵn Redis; SQS/SNS cho serverless zero-ops.'
    ],
    redFlags: ['Dựng cụm Kafka phức tạp chỉ để gửi vài chục email mỗi phút.'],
    followUps: ['Tại sao Redis Streams bị giới hạn khi cần lưu trữ lịch sử hàng tuần?'],
    sampleFramework: '1. Workload & Replay -> 2. Routing complexity -> 3. Ops budget.'
  },
  {
    id: 'be-w4-10',
    role: 'Java Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'Java Memory Model (JMM) & Happens-Before là gì? Vì sao volatile không thay thế được AtomicInteger cho count++?',
    questionEn: 'What are JMM & Happens-Before, and why cannot volatile replace AtomicInteger for count++?',
    topicRef: { trackId: 'backend', slug: 'java-concurrency-jmm-deep-dive' },
    keyPoints: [
      'Happens-Before đảm bảo visibility và ordering giữa các thread bất chấp CPU cache và instruction reordering.',
      'count++ là thao tác read-modify-write không nguyên tử; volatile chỉ đảm bảo visibility chứ không có atomicity.'
    ],
    redFlags: ['Khai báo `volatile int count` rồi dùng `count++` trong môi trường đa luồng.'],
    followUps: ['Khi nào nên dùng LongAdder thay cho AtomicLong?'],
    sampleFramework: '1. CPU Cache & Reordering -> 2. Happens-Before -> 3. Visibility vs Atomicity.'
  },
  {
    id: 'be-w4-11',
    role: 'Java Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'Giải thích thứ tự tiếp nhận task của ThreadPoolExecutor và bẫy dùng ForkJoinPool.commonPool() trong CompletableFuture.',
    questionEn: 'Explain ThreadPoolExecutor task submission order and the pitfall of ForkJoinPool.commonPool() in CompletableFuture.',
    topicRef: { trackId: 'backend', slug: 'java-concurrency-jmm-deep-dive' },
    keyPoints: [
      'ThreadPoolExecutor điền Core Pool -> đẩy vào WorkQueue -> chỉ tạo Extra Threads tới Max khi Queue đầy -> chạy RejectionPolicy.',
      'CompletableFuture.supplyAsync không truyền Executor sẽ dùng chung commonPool() nhỏ, dễ bị starvation nếu chạy blocking I/O.'
    ],
    redFlags: ['Dùng unbounded LinkedBlockingQueue và kỳ vọng maxPoolSize sẽ hoạt động.'],
    followUps: ['CallerRunsPolicy giúp tạo backpressure như thế nào?'],
    sampleFramework: '1. Core -> Queue -> Max -> Reject -> 2. Bounded queue -> 3. Custom Executor for I/O.'
  },
  {
    id: 'be-w4-12',
    role: 'Java Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'So sánh ReentrantReadWriteLock vs StampedLock và lợi ích của StructuredTaskScope (Java 21+).',
    questionEn: 'Compare ReentrantReadWriteLock vs StampedLock and explain StructuredTaskScope benefits.',
    topicRef: { trackId: 'backend', slug: 'java-concurrency-jmm-deep-dive' },
    keyPoints: [
      'StampedLock hỗ trợ tryOptimisticRead() không khóa, nhanh hơn nhiều cho workload 99% đọc nhưng không hỗ trợ reentrant.',
      'StructuredTaskScope gắn vòng đời các subtask vào block try-with-resources, tự cancel nhánh thừa khi fail-fast.'
    ],
    redFlags: ['Gọi StampedLock lồng nhau trên cùng 1 thread gây tự deadlock.'],
    followUps: ['Tại sao ScopedValue phù hợp với Virtual Threads hơn ThreadLocal?'],
    sampleFramework: '1. Optimistic Read -> 2. Non-reentrant caveat -> 3. Structured Concurrency.'
  },
  {
    id: 'be-w4-13',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'Clustered Index trong MySQL InnoDB khác gì Heap Table của PostgreSQL và vì sao gây Double-Lookup?',
    questionEn: 'How does InnoDB Clustered Index differ from PostgreSQL Heap, and why does it cause Double-Lookup?',
    topicRef: { trackId: 'backend', slug: 'mysql-innodb-internals-tuning' },
    keyPoints: [
      'InnoDB lưu toàn bộ row data ngay tại leaf node của Clustered Index (theo PK); Secondary Index chỉ lưu (col, PK).',
      'Khi query qua Secondary Index cần cột ngoài index, InnoDB phải tra thêm 1 lần vào Clustered Index (Double-Lookup); khắc phục bằng Covering Index.'
    ],
    redFlags: ['Chọn UUIDv4 ngẫu nhiên làm Primary Key trên bảng ghi lớn gây page split và phình mọi Secondary Index.'],
    followUps: ['Tại sao UUIDv7 hoặc AUTO_INCREMENT tốt hơn UUIDv4 trong InnoDB?'],
    sampleFramework: '1. Clustered vs Heap -> 2. Double-Lookup -> 3. Covering Index & PK design.'
  },
  {
    id: 'be-w4-14',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'Deep Dive',
    questionVi: 'Giải thích Next-Key Lock (Record + Gap Lock) trong MySQL InnoDB và cách xử lý Deadlock khi insert đồng thời.',
    questionEn: 'Explain Next-Key Lock (Record + Gap Lock) in InnoDB and how to mitigate concurrent insert deadlocks.',
    topicRef: { trackId: 'backend', slug: 'mysql-innodb-internals-tuning' },
    keyPoints: [
      'Trong REPEATABLE READ, InnoDB dùng Next-Key Lock khóa khoảng (low, high] để chống Phantom Read.',
      'Nhiều transaction cùng khóa gap rồi insert vào gap đó dễ deadlock; có thể dùng READ COMMITTED (tắt Gap Lock) hoặc SHOW ENGINE INNODB STATUS để phân tích.'
    ],
    redFlags: ['Nghĩ rằng chỉ khóa 1 dòng chưa tồn tại thì không thể gây deadlock.'],
    followUps: ['Vai trò của Two-Phase Commit giữa Redo Log và Binlog trong InnoDB là gì?'],
    sampleFramework: '1. Record + Gap = Next-Key -> 2. Deadlock scenario -> 3. READ COMMITTED / Index tuning.'
  },
  {
    id: 'be-w4-15',
    role: 'Backend Engineer',
    level: 'Middle',
    round: 'Production',
    questionVi: 'Làm sao thực hiện ALTER TABLE trên bảng MySQL 50 triệu dòng mà không làm treo API production?',
    questionEn: 'How do you run ALTER TABLE on a 50M-row MySQL table without blocking production traffic?',
    topicRef: { trackId: 'backend', slug: 'mysql-innodb-internals-tuning' },
    keyPoints: [
      'Dùng ALGORITHM=INSTANT (MySQL 8.0+) cho các thao tác chỉ sửa metadata như thêm cột cuối bảng.',
      'Với thay đổi nặng, dùng gh-ost hoặc pt-online-schema-change tạo bảng shadow, copy ngầm và đồng bộ binlog rồi swap atomic.'
    ],
    redFlags: ['Chạy ALTER TABLE mặc định trực tiếp trên bảng 50M dòng giờ cao điểm.'],
    followUps: ['Buffer Pool và Change Buffer ảnh hưởng thế nào đến hiệu năng ghi?'],
    sampleFramework: '1. ALGORITHM=INSTANT -> 2. gh-ost shadow table -> 3. Metadata lock check.'
  },
  {
    id: 'be-w4-16',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống Notification đa kênh đảm bảo Marketing không làm chậm OTP và chống gửi trùng.',
    questionEn: 'Design a multi-channel Notification System ensuring Marketing blasts do not delay OTPs and preventing duplicates.',
    topicRef: { trackId: 'backend', slug: 'notification-system-design' },
    keyPoints: [
      'Cô lập hoàn toàn Priority Queues và Worker Pools: P0 (OTP/Security) tách khỏi P1..P3 (Marketing).',
      'Dùng notification_id làm Deduplication key trên Redis/DB trước khi gọi vendor để chống gửi trùng khi retry.'
    ],
    redFlags: ['Dùng chung 1 queue và 1 worker pool cho cả OTP lẫn email quảng cáo.'],
    followUps: ['Làm sao xử lý Quiet Hours và Per-User Frequency Cap?'],
    sampleFramework: '1. Priority Bulkhead -> 2. Dedup Guard -> 3. Preferences & Frequency Cap.'
  },
  {
    id: 'be-w4-17',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Làm sao xử lý Multi-Vendor Failover và bảo vệ Sender Reputation trong hệ thống Notification?',
    questionEn: 'How do you handle Multi-Vendor Failover and protect Sender Reputation in a Notification System?',
    topicRef: { trackId: 'backend', slug: 'notification-system-design' },
    keyPoints: [
      'Tích hợp >= 2 vendor mỗi kênh (SES/SendGrid, Twilio/Vonage) bọc qua Circuit Breaker để tự failover khi tỷ lệ lỗi tăng.',
      'Lắng nghe Webhook Hard-Bounce và Invalid Token để ngừng gửi vào địa chỉ chết, bảo vệ IP/Domain reputation.'
    ],
    redFlags: ['Phụ thuộc 1 vendor duy nhất và bỏ qua webhook bounce/unsubscribe.'],
    followUps: ['Template Versioning và i18n nên đặt ở tầng API hay Worker?'],
    sampleFramework: '1. Multi-Vendor + Circuit Breaker -> 2. Delivery Webhooks -> 3. Bounce Cleanup.'
  },
  {
    id: 'be-w4-18',
    role: 'Backend Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Nếu phải gửi 5 triệu Push Notification trong 5 phút (ví dụ Flash Sale), kiến trúc cần chú ý gì?',
    questionEn: 'What architectural considerations are needed to send 5M push notifications within 5 minutes?',
    topicRef: { trackId: 'backend', slug: 'notification-system-design' },
    keyPoints: [
      'Dùng batching API của FCM/APNs, horizontal auto-scaling cho P3 workers và rate-limit/shaping để không bị vendor throttle.',
      'Cache template đã compile và user device tokens, đẩy tracking/analytics bất đồng bộ.'
    ],
    redFlags: ['Gọi từng HTTP request tuần tự 5 triệu lần từ 1 service.'],
    followUps: ['Cách xử lý khi FCM trả về lỗi 429 Too Many Requests?'],
    sampleFramework: '1. Batching & Worker Scaling -> 2. Vendor Rate Shaping -> 3. Async Analytics.'
  }
];
