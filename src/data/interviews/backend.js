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
  }
];
