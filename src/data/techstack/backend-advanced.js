export default {
  'backend:news-feed': [
    {
      name: 'Redis Sorted Set (ZSET) Timeline Cache',
      category: 'In-Memory Timeline Store',
      whenToUse: 'Dùng để lưu timeline đã fan-out của từng user theo timestamp score, giúp đọc feed O(log N + K) với độ trễ dưới 5ms cho 99% user thường.',
      usage: `ZADD feed:user:4821 1712048100 "post:99104"
ZREVRANGE feed:user:4821 0 19 WITHSCORES
ZREMRANGEBYRANK feed:user:4821 0 -1001
EXPIRE feed:user:4821 604800`,
      pitfall: 'Không trim độ dài ZSET (ví dụ giữ tối đa 1000 post) sẽ làm phình RAM không kiểm soát; cần kết hợp fallback DB khi user scroll sâu hơn trang đầu.',
    },
    {
      name: 'Apache Kafka Fan-out Pipeline',
      category: 'Event Streaming',
      whenToUse: 'Dùng làm backbone tách rời luồng ghi bài viết (Post Service) khỏi tác vụ fan-out bất đồng bộ tới hàng nghìn follower trong hybrid push/pull.',
      usage: `kafkaTemplate.send("post.published", authorId, new PostEvent(postId, createdAt));
@KafkaListener(topics = "post.published", concurrency = "12")
public void fanout(PostEvent evt) {
  if (followerCount(evt.authorId()) < 10_000) pushToFollowerFeeds(evt);
}`,
      pitfall: 'Celebrity có hàng triệu follower nếu đi qua cùng pipeline push sẽ gây consumer lag đột biến; phải rẽ nhánh pull-on-read dựa trên ngưỡng follower.',
    },
    {
      name: 'Cassandra / ScyllaDB User Feed Partition',
      category: 'Wide-Column Storage',
      whenToUse: 'Dùng làm persistent timeline store khi lượng write fan-out cực lớn và cần truy vấn theo thứ tự thời gian ngược trên partition key user_id.',
      usage: `CREATE TABLE user_feed (
  user_id bigint, bucket text, post_id timeuuid,
  author_id bigint, PRIMARY KEY ((user_id, bucket), post_id)
) WITH CLUSTERING ORDER BY (post_id DESC);`,
      pitfall: 'Thiếu time-bucket (ví dụ theo tháng yyyy-MM) trong partition key khiến partition của user hoạt động lâu năm phình to vượt ngưỡng 100MB, gây GC stall.',
    },
  ],

  'backend:video-streaming': [
    {
      name: 'FFmpeg HLS / DASH Transcoding',
      category: 'Media Processing',
      whenToUse: 'Dùng để cắt video gốc thành nhiều độ phân giải (ABR ladder: 1080p, 720p, 480p) và segment .ts/.m4s phục vụ phát thích ứng theo băng thông.',
      usage: `ffmpeg -i input.mp4 -c:v libx264 -preset veryfast -g 48 -sc_threshold 0 \\
  -map 0:v:0 -b:v:0 5000k -s:v:0 1920x1080 \\
  -map 0:v:0 -b:v:1 1500k -s:v:1 854x480 \\
  -f hls -hls_time 4 -hls_playlist_type vod master.m3u8`,
      pitfall: 'Quên đồng bộ keyframe interval (-g 48 -sc_threshold 0) khiến các variant không khớp biên segment, gây giật khựng khi player chuyển chất lượng.',
    },
    {
      name: 'CloudFront + S3 Origin Shield',
      category: 'CDN Edge Delivery',
      whenToUse: 'Dùng để cache segment video tại edge POP gần người xem, giảm băng thông egress từ object storage và bảo vệ origin khi video viral.',
      usage: `CacheControl: public, max-age=31536000, immutable
# Segment .m4s/.ts dùng URL có content-hash nên cache dài hạn
# Manifest .m3u8 (live) chỉ cache ngắn: max-age=2, s-maxage=2
aws cloudfront create-distribution --origin-domain-name vod-bucket.s3.amazonaws.com`,
      pitfall: 'Đặt TTL dài cho file manifest .m3u8 của livestream khiến người xem bị kẹt ở segment cũ hoặc không nhận được segment mới.',
    },
    {
      name: 'S3 Multipart Upload + Pre-signed URL',
      category: 'Direct Client Upload',
      whenToUse: 'Dùng khi creator upload file video dung lượng hàng GB trực tiếp từ client lên S3 mà không đi qua app server, hỗ trợ resume từng part.',
      usage: `CreateMultipartUploadRequest req = CreateMultipartUploadRequest.builder()
    .bucket("raw-uploads").key(videoKey).contentType("video/mp4").build();
String uploadId = s3Client.createMultipartUpload(req).uploadId();
// Client upload từng chunk 10MB bằng pre-signed UploadPart URL`,
      pitfall: 'Không cấu hình S3 Lifecycle Rule dọn dẹp IncompleteMultipartUpload sau 1-3 ngày sẽ làm tích tụ hàng TB rác ẩn tốn phí lưu trữ.',
    },
  ],

  'backend:ride-hailing': [
    {
      name: 'Redis GEO (Geohash Sorted Set)',
      category: 'Spatial Indexing',
      whenToUse: 'Dùng để cập nhật vị trí tài xế mỗi 3-5 giây và tìm tài xế đang rảnh trong bán kính R km quanh khách hàng với độ trễ vài millisecond.',
      usage: `GEOADD drivers:available:hcm 106.70098 10.77689 "driver:9012"
GEOSEARCH drivers:available:hcm FROMLONLAT 106.701 10.777 BYRADIUS 3 km ASC COUNT 10
EXPIRE drivers:heartbeat:9012 15`,
      pitfall: 'Redis GEOADD không có TTL cho từng member; nếu tài xế mất mạng đột ngột, vị trí ma vẫn nằm trong index nếu thiếu job dọn member hết heartbeat.',
    },
    {
      name: 'Uber H3 Hexagonal Grid',
      category: 'Spatial Partitioning',
      whenToUse: 'Dùng để chia bản đồ thành các ô lục giác đều nhau phục vụ tính surge pricing theo cung/cầu khu vực và shard Location Service theo cell.',
      usage: `H3Core h3 = H3Core.newInstance();
long hexId = h3.latLngToCell(10.77689, 106.70098, 8);
List<Long> nearbyCells = h3.gridDisk(hexId, 2);
// Aggregate supply/demand count per hexId in Redis/Flink`,
      pitfall: 'Chọn resolution quá lớn (ô quá nhỏ) làm số ô tăng vọt và dữ liệu cung/cầu bị thưa, gây nhiễu hệ số surge pricing.',
    },
    {
      name: 'WebSocket + Kafka Trip Dispatch State Machine',
      category: 'Realtime Dispatch',
      whenToUse: 'Dùng để đẩy lời mời nhận chuyến realtime tới tài xế qua WebSocket và xử lý lock phân chuyến tránh 2 tài xế nhận cùng một cuốc.',
      usage: `Boolean locked = redis.opsForValue()
    .setIfAbsent("trip:lock:" + tripId, driverId, Duration.ofSeconds(15));
if (Boolean.TRUE.equals(locked)) {
  kafkaTemplate.send("trip.events", tripId, new TripAccepted(tripId, driverId));
}`,
      pitfall: 'Gửi dispatch tuần tự không có timeout ngắn hoặc không hủy invite cũ khi tài xế timeout dẫn đến khách chờ lâu hoặc double-accept khi mạng chập chờn.',
    },
  ],

  'backend:payment-gateway': [
    {
      name: 'Double-Entry Ledger (PostgreSQL)',
      category: 'Financial Core',
      whenToUse: 'Dùng làm sổ cái bất biến ghi nhận mọi giao dịch theo nguyên tắc Nợ = Có (debit/credit), đảm bảo kiểm toán tài chính chính xác tuyệt đối.',
      usage: `INSERT INTO ledger_entries (tx_id, account_id, direction, amount_minor, currency)
VALUES ($1, $2, 'DEBIT', 500000, 'VND'),
       ($1, $3, 'CREDIT', 500000, 'VND');
-- Trigger/Constraint xác minh SUM(DEBIT) = SUM(CREDIT) theo tx_id`,
      pitfall: 'Dùng kiểu FLOAT/DOUBLE thay vì integer minor unit (hoặc NUMERIC) gây sai số làm tròn; UPDATE trực tiếp balance mà không giữ ledger append-only khiến mất dấu vết đối soát.',
    },
    {
      name: 'Transactional Outbox + Idempotency Key',
      category: 'Reliable Payment Execution',
      whenToUse: 'Dùng để đảm bảo API trừ tiền không bao giờ thực thi 2 lần khi client retry và sự kiện thanh toán luôn được phát sang Kafka đồng bộ với DB commit.',
      usage: `@Transactional
public PaymentResult charge(String idempotencyKey, ChargeCmd cmd) {
  return idempotencyRepo.findOrInsert(idempotencyKey)
      .orElseGet(() -> executeAndSaveOutbox(cmd));
}`,
      pitfall: 'Gọi API cổng thanh toán bên thứ ba (Stripe/VNPay) bên trong @Transactional đang giữ DB lock làm cạn connection pool khi đối tác phản hồi chậm.',
    },
    {
      name: 'HMAC-SHA256 Webhook Verification & Reconciliation',
      category: 'PSP Integration',
      whenToUse: 'Dùng để xác thực chữ ký webhook từ PSP chống giả mạo và chạy batch đối soát cuối ngày phát hiện sai lệch trạng thái (stuck pending).',
      usage: `Mac mac = Mac.getInstance("HmacSHA256");
mac.init(new SecretKeySpec(webhookSecret.getBytes(), "HmacSHA256"));
String sig = HexFormat.of().formatHex(mac.doFinal(rawBody.getBytes()));
if (!MessageDigest.isEqual(sig.getBytes(), headerSig.getBytes())) throw new SecurityException();`,
      pitfall: 'So sánh chữ ký bằng String.equals() dễ dính timing attack, hoặc parse JSON rồi serialize lại mới hash làm sai lệch raw payload dẫn đến verify fail.',
    },
  ],

  'backend:ticket-booking': [
    {
      name: 'PostgreSQL Pessimistic Lock (SKIP LOCKED)',
      category: 'Concurrency Control',
      whenToUse: 'Dùng khi giữ chỗ/ghế trong flash sale có contention cao nhưng muốn tránh deadlock hoặc thread chờ xếp hàng dài khi chọn ghế tự động.',
      usage: `SELECT id, seat_code FROM seats
WHERE event_id = $1 AND status = 'AVAILABLE'
ORDER BY id LIMIT 2
FOR UPDATE SKIP LOCKED;`,
      pitfall: 'Giữ transaction DB mở qua bước thanh toán cổng ngoài sẽ khóa connection pool; chỉ nên lock để chuyển trạng thái sang HELD kèm held_until rồi commit ngay.',
    },
    {
      name: 'Redis Lua Atomic Seat Hold + TTL',
      category: 'High-Throughput Reservation',
      whenToUse: 'Dùng ở tầng đầu chịu tải hàng trăm nghìn request/giây khi mở bán vé concert để giữ ghế tạm thời 5-10 phút trước khi tạo đơn DB.',
      usage: `if redis.call("GET", KEYS[1]) == false then
  redis.call("SET", KEYS[1], ARGV[1], "EX", ARGV[2])
  return 1
end
return 0`,
      pitfall: 'Chỉ dựa vào Redis mà không đối soát khi Redis failover có thể gây overbooking; các ghế VIP hoặc xác nhận thanh toán cuối cùng vẫn cần constraint UNIQUE tại DB.',
    },
    {
      name: 'Virtual Waiting Room Queue',
      category: 'Traffic Shaping',
      whenToUse: 'Dùng để điều tiết lưu lượng đột biến (spike) bằng token cấp theo thứ tự vào hàng đợi, bảo vệ hệ thống core khỏi sập ngay phút mở bán.',
      usage: `INCR queue:event:101:seq
ZADD queue:event:101:waiting 1712048100 "user:5521"
# Worker cấp admit token (JWT ngắn hạn) theo tốc độ xử lý thực tế (ví dụ 2000 user/phút)`,
      pitfall: 'Không gắn token vào session/IP hoặc để user bypass trực tiếp endpoint checkout mà không kiểm tra admission token tại API Gateway.',
    },
  ],

  'backend:search-engine': [
    {
      name: 'Elasticsearch Inverted Index & Custom Analyzer',
      category: 'Full-Text Search',
      whenToUse: 'Dùng khi cần tìm kiếm toàn văn có tách từ tiếng Việt/Anh, xử lý dấu, synonym và typo tolerance với độ trễ thấp.',
      usage: `PUT /products
{ "settings": { "analysis": { "analyzer": { "vi_search": {
    "tokenizer": "standard", "filter": ["lowercase", "asciifolding"] } } } },
  "mappings": { "properties": { "name": { "type": "text", "analyzer": "vi_search" } } } }`,
      pitfall: 'Bật wildcard leading (*phone) hoặc regex nặng trên trường text lớn khiến ES quét toàn bộ dictionary, đẩy CPU lên 100%.',
    },
    {
      name: 'Debezium CDC + Kafka Search Sync',
      category: 'Index Synchronization',
      whenToUse: 'Dùng để đồng bộ thay đổi sản phẩm/tài liệu từ PostgreSQL/MySQL sang Elasticsearch near-realtime mà không làm bẩn code nghiệp vụ bằng dual-write.',
      usage: `"connector.class": "io.debezium.connector.postgresql.PostgresConnector",
"table.include.list": "public.products,public.categories",
"plugin.name": "pgoutput",
"transforms.unwrap.type": "io.debezium.transforms.ExtractNewRecordState"`,
      pitfall: 'Cập nhật từng document đơn lẻ sang Elasticsearch thay vì dùng Bulk API (bulk size 5-15MB) khiến ES quá tải thread pool write và tạo quá nhiều segment nhỏ.',
    },
    {
      name: 'Learning to Rank / Function Score',
      category: 'Relevance Tuning',
      whenToUse: 'Dùng để kết hợp điểm BM25 với tín hiệu kinh doanh như độ phổ biến, tồn kho, tỷ lệ chuyển đổi và vector similarity.',
      usage: `{ "query": { "function_score": {
    "query": { "match": { "title": "laptop gaming" } },
    "field_value_factor": { "field": "sales_30d", "modifier": "log1p", "factor": 1.2 },
    "boost_mode": "sum" } } }`,
      pitfall: 'Dùng script_score chạy Painless script phức tạp trên tập kết quả lớn chưa lọc trước sẽ làm tăng vọt query latency; cần giới hạn bằng rescore top N.',
    },
  ],

  'backend:distributed-fs': [
    {
      name: 'MinIO / Ceph S3 Erasure Coding',
      category: 'Distributed Object Storage',
      whenToUse: 'Dùng khi cần lưu trữ hàng trăm TB đến PB dữ liệu phi cấu trúc on-premise với độ bền cao mà tiết kiệm dung lượng hơn nhân bản 3 bản.',
      usage: `mc alias set prod https://minio.internal ACCESS_KEY SECRET_KEY
mc mb prod/media-assets --with-lock
mc ilm rule add prod/media-assets --transition-days 30 --storage-class GLACIER
# Reed-Solomon EC:4 parity chịu mất đồng thời 4 ổ/node trong stripe 16 ổ`,
      pitfall: 'Chọn parity quá thấp hoặc đặt tất cả chunk cùng rack/failure domain khiến mất điện một tủ rack làm hỏng toàn bộ object.',
    },
    {
      name: 'Content-Addressable Chunking & Metadata DB',
      category: 'Storage Architecture',
      whenToUse: 'Dùng để chia file lớn thành các chunk cố định (ví dụ 64MB), định danh bằng SHA-256 nhằm hỗ trợ deduplication và đọc song song nhiều chunk server.',
      usage: `MessageDigest md = MessageDigest.getInstance("SHA-256");
byte[] chunk = readFixedChunk(inputStream, 64 * 1024 * 1024);
String chunkHash = HexFormat.of().formatHex(md.digest(chunk));
// Metadata lưu: file_id -> [chunk_index, chunk_hash, node_locations]`,
      pitfall: 'Lưu hàng tỷ small file trực tiếp thành từng inode trên filesystem hoặc lưu metadata đơn lẻ trong single-node RDBMS gây nghẽn NameNode/Metadata server.',
    },
    {
      name: 'Raft-Replicated Metadata Consensus',
      category: 'Metadata High Availability',
      whenToUse: 'Dùng cho tầng điều phối (như etcd, TiKV PD, HDFS QJM) để quản lý namespace, vị trí chunk và trạng thái chunk server không bị split-brain.',
      usage: `etcdctl --endpoints=10.0.1.1:2379,10.0.1.2:2379,10.0.1.3:2379 \\
  endpoint status --write-out=table
etcdctl put /dfs/chunks/c991 '{"nodes":["ds-1","ds-3","ds-5"],"size":67108864}'
etcdctl member list --write-out=json`,
      pitfall: 'Triển khai số node chẵn (2 hoặc 4 node) hoặc đặt etcd trên ổ HDD chậm khiến Raft heartbeat timeout liên tục và leader election xảy ra dây chuyền.',
    },
  ],

  'backend:recommendation': [
    {
      name: 'pgvector / Qdrant HNSW Candidate Retrieval',
      category: 'Vector Similarity Search',
      whenToUse: 'Dùng ở tầng Retrieval (stage 1) để thu hẹp hàng triệu item xuống top 500 ứng viên gần nhất với user embedding trong vài millisecond.',
      usage: `CREATE INDEX idx_items_emb ON item_embeddings
USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 128);
SELECT item_id FROM item_embeddings
ORDER BY embedding <=> $1::vector LIMIT 200;`,
      pitfall: 'Áp dụng pre-filter/post-filter thuộc tính chọn lọc cao (ví dụ in_stock = true chỉ còn 1%) không đúng cách khiến HNSW trả về ít hơn K kết quả.',
    },
    {
      name: 'Feast / Redis Online Feature Store',
      category: 'Real-time Feature Serving',
      whenToUse: 'Dùng để cung cấp feature thời gian thực (lịch sử click 5 phút gần nhất, affinity category) cho mô hình Ranking (stage 2) với độ trễ < 10ms.',
      usage: `HSET user_features:8821 recent_clicks_5m "12,45,98" top_categories "laptop"
HMGET user_features:8821 recent_clicks_5m top_categories price_sensitivity
EXPIRE user_features:8821 86400
# Flink job cập nhật online feature store ngay sau mỗi event click`,
      pitfall: 'Training-serving skew: logic tính feature lúc train offline (Spark/SQL) khác với logic phục vụ online (Java/Python) làm mô hình tụt chất lượng ngoài thực tế.',
    },
    {
      name: 'Triton Inference Server + Batching',
      category: 'Model Serving',
      whenToUse: 'Dùng để host các model ranking nặng (DeepFM, Two-Tower, Cross-Encoder) với dynamic batching gom nhiều candidate của một request chấm điểm một lần.',
      usage: `dynamic_batching {
  preferred_batch_size: [ 32, 64 ]
  max_queue_delay_microseconds: 2000
}
instance_group [{ count: 2, kind: KIND_GPU }]`,
      pitfall: 'Không cấu hình fallback heuristic (trending/popular items) khi inference service timeout sẽ khiến trang chủ hoặc màn hình gợi ý trả về rỗng.',
    },
  ],

  'backend:jvm-gc-virtual-threads': [
    {
      name: 'Java 21+ Virtual Threads (Project Loom)',
      category: 'JVM Concurrency',
      whenToUse: 'Dùng cho service Spring Boot I/O-bound (gọi DB, REST, gRPC nhiều) để tăng concurrency lên hàng chục nghìn request đồng thời với code blocking đơn giản.',
      usage: `spring:
  threads:
    virtual:
      enabled: true
# Hoặc tạo executor trực tiếp:
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) { ... }`,
      pitfall: 'Gọi I/O blocking bên trong khối `synchronized` (trên JDK 21-23) gây thread pinning lên carrier thread; cần thay bằng `ReentrantLock` hoặc nâng lên JDK 24+ (JEP 491).',
    },
    {
      name: 'Generational ZGC (-XX:+UseZGC)',
      category: 'Low-Latency Garbage Collector',
      whenToUse: 'Dùng cho service nhạy cảm với P99 tail latency (< 10ms) và heap lớn (từ 8GB đến hàng trăm GB) cần pause time dưới 1ms.',
      usage: `java -XX:+UseZGC -XX:+ZGenerational \\
  -Xms16g -Xmx16g \\
  -Xlog:gc*:file=/var/log/gc.log:time,uptime:filecount=5,filesize=20m \\
  -jar app.jar`,
      pitfall: 'Cấp phát memory container sát với `-Xmx` mà quên chừa overhead cho metaspace, direct buffers và thread stacks sẽ bị Linux OOMKiller giết container.',
    },
    {
      name: 'JFR (Java Flight Recorder) + Async-Profiler',
      category: 'JVM Diagnostics',
      whenToUse: 'Dùng để thu thập flame graph CPU, allocation hotspot và lock contention ngay trên production với overhead cực thấp (< 1%).',
      usage: `jcmd 1 JFR.start name=prod-diag settings=profile duration=60s filename=/tmp/rec.jfr
./asprof -d 30 -e alloc -f /tmp/alloc-flame.html <pid>
jcmd 1 Thread.dump_to_file -format=json /tmp/vthreads.json`,
      pitfall: 'Dùng `jstack` truyền thống để dump hàng trăm nghìn virtual threads có thể treo hoặc thiếu thông tin; nên dùng `jcmd Thread.dump_to_file`.',
    },
  ],

  'backend:spring-ioc-aop-transactions': [
    {
      name: 'Spring @Transactional Propagation & Rollback',
      category: 'Transaction Management',
      whenToUse: 'Dùng để kiểm soát ranh giới transaction ACID, tách transaction độc lập (REQUIRES_NEW) cho audit log hoặc đánh dấu chỉ đọc tối ưu Hibernate.',
      usage: `@Transactional(readOnly = true)
public OrderDto getOrder(Long id) { return mapper.toDto(repo.findById(id).orElseThrow()); }

@Transactional(rollbackFor = Exception.class, timeout = 5)
public void placeOrder(OrderCmd cmd) { /* write logic */ }`,
      pitfall: 'Self-invocation (gọi method `@Transactional` trong cùng một class qua `this.method()`) sẽ bypass Spring AOP proxy khiến annotation hoàn toàn không có tác dụng.',
    },
    {
      name: 'TransactionSynchronizationManager / @TransactionalEventListener',
      category: 'Post-Commit Side Effects',
      whenToUse: 'Dùng để chỉ bắn event Kafka, gửi email hoặc xóa cache Redis SAU KHI database transaction đã commit thành công.',
      usage: `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onOrderPaid(OrderPaidEvent event) {
  kafkaTemplate.send("order.paid", event.orderId().toString(), event);
}`,
      pitfall: 'Thực hiện thao tác ghi DB mới trong `AFTER_COMMIT` mà không mở `@Transactional(propagation = REQUIRES_NEW)` sẽ không lưu được dữ liệu vì transaction cũ đã đóng.',
    },
    {
      name: 'Spring AOP Proxy (@Around Aspect)',
      category: 'Cross-Cutting Concerns',
      whenToUse: 'Dùng để đóng gói logic xuyên suốt như đo execution time, distributed lock hoặc idempotency annotation sạch sẽ tách khỏi business code.',
      usage: `@Around("@annotation(idempotent)")
public Object enforceIdempotency(ProceedingJoinPoint pjp, Idempotent idempotent) throws Throwable {
  String key = resolveKey(pjp, idempotent.keyExpr());
  return lockAndExecute(key, pjp::proceed);
}`,
      pitfall: 'Không dùng `@Order` khi kết hợp nhiều Aspect (ví dụ `@Retryable`, `@DistributedLock`, `@Transactional`) dễ dẫn đến lock nhả trước khi transaction commit.',
    },
  ],

  'backend:jpa-hibernate-performance': [
    {
      name: '@EntityGraph & JOIN FETCH',
      category: 'N+1 Query Elimination',
      whenToUse: 'Dùng để tải sẵn association cần thiết trong đúng 1 câu SQL JOIN khi đọc entity cùng child collection (OneToMany/ManyToOne).',
      usage: `@EntityGraph(attributePaths = {"items", "customer"})
@Query("SELECT o FROM Order o WHERE o.status = :status")
List<Order> findWithDetails(@Param("status") OrderStatus status);`,
      pitfall: 'Kết hợp `JOIN FETCH` trên collection (`OneToMany`) với `Pageable` khiến Hibernate kéo toàn bộ dữ liệu lên RAM rồi phân trang in-memory (`HHH90003004`).',
    },
    {
      name: 'Spring Data Projections / DTO Queries',
      category: 'Read Optimization',
      whenToUse: 'Dùng cho màn hình danh sách, dashboard hoặc API đọc nhiều để chỉ SELECT đúng các cột cần thiết và bỏ qua Hibernate dirty checking.',
      usage: `@Query("""
  SELECT new com.app.dto.OrderSummary(o.id, c.name, o.totalAmount)
  FROM Order o JOIN o.customer c WHERE o.createdAt >= :since""")
Page<OrderSummary> findSummaries(@Param("since") Instant since, Pageable pageable);`,
      pitfall: 'Load toàn bộ Entity graph nặng cho API chỉ hiển thị 3 trường làm tốn băng thông DB, tốn bộ nhớ Persistence Context và tăng CPU cho dirty checking.',
    },
    {
      name: 'Hibernate JDBC Batching',
      category: 'Bulk Write Optimization',
      whenToUse: 'Dùng khi insert/update hàng nghìn record trong một tác vụ import hoặc batch job để gộp nhiều statement thành một network round-trip.',
      usage: `spring.jpa.properties.hibernate.jdbc.batch_size: 50
spring.jpa.properties.hibernate.order_inserts: true
spring.jpa.properties.hibernate.order_updates: true
# Dùng Sequence/UUID generator; tránh GenerationType.IDENTITY`,
      pitfall: 'Dùng `GenerationType.IDENTITY` (auto_increment) ép Hibernate phải insert từng dòng một để lấy ID ngay, vô hiệu hóa hoàn toàn `jdbc.batch_size`.',
    },
  ],

  'backend:spring-security-spring-ai': [
    {
      name: 'Spring Security OAuth2 Resource Server (JWT)',
      category: 'Stateless Auth & RBAC',
      whenToUse: 'Dùng để xác thực JWT từ IdP (Keycloak, Auth0) bằng JWKS public key và phân quyền chi tiết qua `@PreAuthorize` ở tầng service.',
      usage: `@Bean
SecurityFilterChain apiFilter(HttpSecurity http) throws Exception {
  return http.csrf(AbstractHttpConfigurer::disable)
      .authorizeHttpRequests(a -> a.requestMatchers("/api/admin/**").hasRole("ADMIN").anyRequest().authenticated())
      .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults())).build();
}`,
      pitfall: 'Để `spring.security.oauth2` tự gọi JWKS endpoint không có cache hoặc không cấu hình `clockSkew` chuẩn gây fail xác thực hàng loạt khi IdP chập chờn.',
    },
    {
      name: 'Spring AI ChatClient + Structured Output',
      category: 'LLM Integration',
      whenToUse: 'Dùng để gọi LLM qua interface thống nhất (OpenAI, Anthropic, Vertex, Ollama) và ánh xạ kết quả thẳng về Java `record` có kiểm soát.',
      usage: `ProductInsight insight = chatClient.prompt()
    .system("Trích xuất thông tin sản phẩm dạng JSON")
    .user(rawReviewText)
    .advisors(new SimpleLoggerAdvisor())
    .call().entity(ProductInsight.class);`,
      pitfall: 'Đưa trực tiếp input người dùng vào `.system(...)` thay vì `.user(...)` mở lỗ hổng Prompt Injection làm rò rỉ system prompt hoặc vượt qua guardrail.',
    },
    {
      name: 'Spring AI VectorStore & QuestionAnswerAdvisor',
      category: 'Enterprise RAG in Spring',
      whenToUse: 'Dùng để xây dựng luồng RAG truy vấn tài liệu nội bộ lưu trên PgVector/Qdrant ngay trong hệ sinh thái Spring Boot.',
      usage: `ChatResponse res = chatClient.prompt()
    .advisors(QuestionAnswerAdvisor.builder(pgVectorStore)
        .searchRequest(SearchRequest.builder().topK(5).similarityThreshold(0.75).build())
        .build())
    .user(question).call().chatResponse();`,
      pitfall: 'Không truyền metadata filter (tenant_id, role_allowed) vào `SearchRequest` dẫn đến rò rỉ tài liệu mật của tenant hoặc phòng ban khác sang user không có quyền.',
    },
  ],

  'backend:kafka-rabbitmq-production': [
    {
      name: 'Kafka Producer Idempotence & acks=all',
      category: 'Zero Data Loss Publishing',
      whenToUse: 'Dùng cho các topic tài chính, đơn hàng hoặc audit đòi hỏi không mất message khi broker leader failover và không duplicate khi producer retry.',
      usage: `spring.kafka.producer:
  acks: all
  retries: 2147483647
  properties:
    enable.idempotence: true
    max.in.flight.requests.per.connection: 5`,
      pitfall: 'Cấu hình `acks=all` trên topic có `min.insync.replicas=1` vẫn mất dữ liệu nếu leader sập trước khi replicate; production cần `replication.factor=3` và `min.insync.replicas=2`.',
    },
    {
      name: 'Kafka Non-Blocking Retry & DLT',
      category: 'Resilient Consumer',
      whenToUse: 'Dùng để tách lỗi tạm thời (external API timeout) sang các retry topic trễ dần (10s, 1m, 5m) mà không làm tắc nghẽn partition chính.',
      usage: `@RetryableTopic(attempts = "4", backoff = @Backoff(delay = 5000, multiplier = 2.0),
    dltStrategy = DltStrategy.FAIL_ON_ERROR)
@KafkaListener(topics = "payment.events")
public void handle(PaymentEvent evt) { process(evt); }`,
      pitfall: 'Bỏ qua thứ tự xử lý khi dùng non-blocking retry topic: các event cùng key đến sau có thể chạy trước event cũ đang nằm trong retry topic.',
    },
    {
      name: 'RabbitMQ Quorum Queues + Dead Letter Exchange',
      category: 'HA Task Queue',
      whenToUse: 'Dùng trong production thay cho Classic Mirrored Queue (đã deprecated) khi cần độ bền dữ liệu theo Raft consensus và cơ chế retry/DLQ linh hoạt.',
      usage: `Map<String, Object> args = Map.of(
    "x-queue-type", "quorum",
    "x-dead-letter-exchange", "orders.dlx",
    "x-delivery-limit", 5);
return new Queue("orders.work", true, false, false, args);`,
      pitfall: 'Quên giới hạn `prefetch` (QoS) trên consumer RabbitMQ khiến broker đẩy hàng chục nghìn message vào RAM một consumer chậm gây OOM.',
    },
  ],

  'backend:monitoring-alerting-opentelemetry': [
    {
      name: 'OpenTelemetry Collector + Auto-Instrumentation',
      category: 'Distributed Tracing',
      whenToUse: 'Dùng để thu thập trace xuyên suốt Gateway -> Spring Boot -> Kafka -> DB theo chuẩn W3C TraceContext mà không bị vendor lock-in.',
      usage: `receivers:
  otlp: { protocols: { grpc: { endpoint: 0.0.0.0:4317 } } }
processors:
  tail_sampling:
    policies: [{ name: errors, type: status_code, status_code: { status_codes: [ERROR] } }]
exporters: { otlp/tempo: { endpoint: tempo:4317 } }`,
      pitfall: 'Gửi 100% trace khi lưu lượng cao làm phình chi phí storage; nên bật tail-based sampling giữ 100% error/slow trace và chỉ lấy mẫu 1-5% request bình thường.',
    },
    {
      name: 'Micrometer + Prometheus Histogram SLO',
      category: 'Metrics & Alerting',
      whenToUse: 'Dùng để đo bộ chỉ số RED (Rate, Errors, Duration) và thiết lập cảnh báo theo Error Budget Burn Rate thay vì ngưỡng CPU tĩnh.',
      usage: `management:
  metrics.distribution.percentiles-histogram.http.server.requests: true
# PromQL tính P99 latency trong 5 phút:
# histogram_quantile(0.99, sum(rate(http_server_requests_seconds_bucket[5m])) by (le, uri))`,
      pitfall: 'Đặt label có cardinality cao (như `user_id`, `order_id`, raw URL chưa normalize) vào Prometheus metric sẽ làm nổ số time-series và sập Prometheus server.',
    },
    {
      name: 'Structured JSON Logging + TraceId MDC',
      category: 'Log Correlation',
      whenToUse: 'Dùng để tự động gắn `traceId`, `spanId` vào mọi dòng log JSON gửi lên Loki/ELK, cho phép nhảy thẳng từ một log lỗi sang flame graph trace.',
      usage: `<configuration>
  <appender name="JSON" class="ch.qos.logback.core.ConsoleAppender">
    <encoder class="net.logstash.logback.encoder.LogstashEncoder"/>
  </appender>
</configuration>`,
      pitfall: 'Log toàn bộ request/response payload chứa PII (số thẻ, token, CCCD) không masking gây vi phạm bảo mật và tăng chi phí log ingestion.',
    },
  ],

  'backend:redis-internals-production': [
    {
      name: 'Redis Cluster (16384 Hash Slots) & Hash Tags',
      category: 'Horizontal Scaling',
      whenToUse: 'Dùng khi dữ liệu hoặc throughput vượt quá giới hạn 1 node Redis và cần sharding tự động với High Availability qua replica mỗi shard.',
      usage: `MGET {user:1024}:profile {user:1024}:balance
# Hash tag {...} ép các key cùng đi vào chung 1 hash slot
redis-cli --cluster create 10.0.0.1:6379 10.0.0.2:6379 10.0.0.3:6379 \\
  10.0.0.4:6379 10.0.0.5:6379 10.0.0.6:6379 --cluster-replicas 1`,
      pitfall: 'Thực hiện lệnh multi-key (`MGET`, `RENAME`, Lua script) trên các key không dùng chung `{hash_tag}` sẽ bị lỗi `CROSSSLOT Keys in request don\'t hash to the same slot`.',
    },
    {
      name: 'Redis Pipelining & Lua Scripting',
      category: 'Latency Optimization',
      whenToUse: 'Dùng khi cần thực thi hàng trăm lệnh đọc/ghi liên tiếp (giảm RTT mạng) hoặc cần nhiều bước đọc-kiểm tra-ghi diễn ra atomic trên single-thread event loop.',
      usage: `List<Object> res = redisTemplate.executePipelined((RedisCallback<Object>) conn -> {
  for (String k : keys) conn.stringCommands().get(k.getBytes());
  return null;
});`,
      pitfall: 'Viết Lua script có vòng lặp lớn hoặc gọi lệnh `KEYS *` sẽ block toàn bộ Redis event loop, làm mọi client khác timeout dây chuyền.',
    },
    {
      name: 'AOF + RDB Persistence & Memory Policy',
      category: 'Production Hardening',
      whenToUse: 'Dùng để tinh chỉnh cân bằng giữa độ an toàn dữ liệu và hiệu năng I/O, đồng thời ngăn crash OOM bằng chính sách eviction hợp lý.',
      usage: `maxmemory 8gb
maxmemory-policy allkeys-lru
appendonly yes
appendfsync everysec
activedefrag yes`,
      pitfall: 'Dùng `noeviction` cho Redis cache khiến mọi lệnh `SET` lỗi ngay khi đầy RAM; bật `BGSAVE` trên máy không đủ RAM trống cho Linux Copy-on-Write sẽ gây OOM kill.',
    },
  ],

  'backend:postgresql-internals-tuning': [
    {
      name: 'EXPLAIN (ANALYZE, BUFFERS) + Partial/Covering Index',
      category: 'Query Plan Tuning',
      whenToUse: 'Dùng để tìm nguyên nhân query chậm (Seq Scan, excessive shared read/hit, bad row estimate) và tối ưu bằng index chỉ bao phủ tập dữ liệu nóng.',
      usage: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders WHERE status = 'PENDING' AND tenant_id = 42;
CREATE INDEX CONCURRENTLY idx_orders_pending_tenant
ON orders (tenant_id) INCLUDE (total) WHERE status = 'PENDING';`,
      pitfall: 'Chạy `CREATE INDEX` không có `CONCURRENTLY` trên bảng lớn ở production sẽ lock mọi thao tác INSERT/UPDATE/DELETE trong suốt thời gian build index.',
    },
    {
      name: 'Autovacuum Tuning & Bloat Control',
      category: 'MVCC Maintenance',
      whenToUse: 'Dùng cho các bảng có tần suất UPDATE/DELETE cao để dọn dead tuples kịp thời, cập nhật visibility map cho Index-Only Scan và tránh Transaction ID Wraparound.',
      usage: `ALTER TABLE ledger_queue SET (
  autovacuum_vacuum_scale_factor = 0.01,
  autovacuum_analyze_scale_factor = 0.005,
  autovacuum_vacuum_cost_limit = 2000
);`,
      pitfall: 'Để transaction `idle in transaction` mở hàng giờ sẽ chặn autovacuum dọn dead tuples của toàn database, gây phình dung lượng và suy giảm hiệu năng nghiêm trọng.',
    },
    {
      name: 'PgBouncer Transaction Pooling',
      category: 'Connection Management',
      whenToUse: 'Dùng trước PostgreSQL khi có hàng chục microservice/pod mở tổng cộng hàng nghìn kết nối, giúp giảm chi phí fork process và context switch của Postgres.',
      usage: `[pgbouncer]
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 40
ignore_startup_parameters = extra_float_digits`,
      pitfall: 'Dùng `pool_mode = transaction` kết hợp với session-level features như `SET LOCAL` (nhầm thành `SET`), `LISTEN/NOTIFY` hoặc prepared statements chưa tắt trên driver cũ gây lỗi ngẫu nhiên.',
    },
  ],

  'backend:grpc-graphql-realtime-apis': [
    {
      name: 'gRPC + Protobuf + Deadline Propagation',
      category: 'Internal Microservice RPC',
      whenToUse: 'Dùng cho giao tiếp service-to-service hiệu năng cao, contract chặt chẽ qua `.proto`, hỗ trợ multiplexing HTTP/2 và streaming hai chiều.',
      usage: `syntax = "proto3";
service InventoryService {
  rpc ReserveStock (ReserveReq) returns (ReserveRes);
}
// Client luôn gắn deadline: stub.withDeadlineAfter(300, TimeUnit.MILLISECONDS)`,
      pitfall: 'Không gắn `withDeadlineAfter` trên gRPC call hoặc dùng L4 Load Balancer cho HTTP/2 mà không dùng L7 gRPC proxy (Envoy/Linkerd) làm traffic dính hết vào 1 pod.',
    },
    {
      name: 'GraphQL + DataLoader Batching',
      category: 'BFF & Aggregation API',
      whenToUse: 'Dùng cho Backend-for-Frontend khi mobile/web cần lấy dữ liệu lồng nhau linh hoạt theo màn hình và tránh lỗi N+1 trong GraphQL resolvers.',
      usage: `DataLoader<Long, User> userLoader = DataLoaderFactory.newMappedDataLoader(
    userIds -> CompletableFuture.supplyAsync(() -> userRepo.findAllByIdInMap(userIds)));
// Resolver gọi: return userLoader.load(order.getUserId());`,
      pitfall: 'Không giới hạn Query Depth và Query Complexity cho phép kẻ tấn công gửi câu query lồng 20 tầng gây cạn kiệt CPU/DB (GraphQL DoS).',
    },
    {
      name: 'Server-Sent Events (SSE) / WebSocket Gateway',
      category: 'Realtime Push APIs',
      whenToUse: 'Dùng SSE cho luồng đẩy 1 chiều từ server (tiến trình AI streaming, thông báo, ticker giá) trên HTTP chuẩn; dùng WebSocket khi cần tương tác 2 chiều liên tục.',
      usage: `@GetMapping(path = "/stream/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public Flux<ServerSentEvent<String>> stream(@RequestHeader(required = false) String lastEventId) {
  return sink.asFlux().map(e -> ServerSentEvent.builder(e.data()).id(e.id()).build());
}`,
      pitfall: 'Reverse proxy (Nginx/ALB) có idle timeout mặc định 60s sẽ tự ngắt kết nối SSE/WebSocket nếu server không gửi heartbeat comment (`: ping\\n\\n`) định kỳ.',
    },
  ],

  'backend:elasticsearch-search-internals': [
    {
      name: 'Index Lifecycle Management (ILM) & Rollover',
      category: 'Index & Shard Sizing',
      whenToUse: 'Dùng cho dữ liệu time-series (logs, events, audit) để tự động cắt index mới khi đạt ngưỡng 30-50GB/shard và chuyển dần sang warm/cold/delete.',
      usage: `PUT _ilm/policy/logs-policy
{ "policy": { "phases": {
    "hot": { "actions": { "rollover": { "max_primary_shard_size": "40gb", "max_age": "7d" } } },
    "delete": { "min_age": "30d", "actions": { "delete": {} } } } } }`,
      pitfall: 'Tạo quá nhiều shard nhỏ (oversharding) khiến mỗi shard tiêu tốn heap JVM cho Lucene segment metadata, dẫn đến node mất ổn định dù dung lượng disk thấp.',
    },
    {
      name: 'search_after + Point in Time (PIT)',
      category: 'Deep Pagination',
      whenToUse: 'Dùng để phân trang sâu vượt quá 10.000 kết quả (scroll export hoặc infinite scroll) với hiệu năng ổn định và snapshot dữ liệu nhất quán.',
      usage: `POST /products/_search
{ "size": 50,
  "pit": { "id": "46ToAwMDaWR5...", "keep_alive": "2m" },
  "sort": [ { "created_at": "desc" }, { "_shard_doc": "asc" } ],
  "search_after": [ 1712048100000, 412 ] }`,
      pitfall: 'Dùng `from + size` cho trang sâu (ví dụ `from=50000`) ép mọi shard phải sort và trả về 50.000 document lên coordinating node gây tốn CPU/RAM cực lớn.',
    },
    {
      name: 'Hybrid Search (BM25 + kNN Vector via RRF)',
      category: 'Semantic + Lexical Search',
      whenToUse: 'Dùng khi cần vừa bắt chính xác mã sản phẩm/từ khóa (BM25), vừa hiểu ngữ nghĩa đồng nghĩa (dense_vector kNN) kết hợp qua Reciprocal Rank Fusion.',
      usage: `POST /docs/_search
{ "retriever": { "rrf": { "retrievers": [
    { "standard": { "query": { "match": { "body": "lỗi thanh toán" } } } },
    { "knn": { "field": "emb", "query_vector": [...], "k": 50, "num_candidates": 200 } }
  ], "rank_window_size": 100 } } }`,
      pitfall: 'Đặt `num_candidates` quá thấp hoặc index vector `dims` quá lớn mà chưa lượng tử hóa (int8/bbq) khiến toàn bộ HNSW graph không vừa page cache OS, làm truy vấn chậm gấp 10 lần.',
    },
  ],

  'backend:spring-cloud-microservices-resilience': [
    {
      name: 'Resilience4j Circuit Breaker + Bulkhead',
      category: 'Fault Isolation',
      whenToUse: 'Dùng để ngắt mạch nhanh khi downstream service sập và cô lập thread/semaphore pool, ngăn một dependency chậm kéo sập toàn bộ microservice.',
      usage: `resilience4j.circuitbreaker.instances.paymentSvc:
  slidingWindowSize: 20
  failureRateThreshold: 50
  waitDurationInOpenState: 15s
  permittedNumberOfCallsInHalfOpenState: 5`,
      pitfall: 'Kết hợp Retry và Circuit Breaker sai thứ tự khiến mỗi request fail retry 3 lần trước khi ghi nhận hoặc tính sai failure rate; cần đặt timeout ngắn cho từng retry attempt.',
    },
    {
      name: 'Spring Cloud Gateway RateLimiter & Routing',
      category: 'Edge Gateway',
      whenToUse: 'Dùng làm cổng vào tập trung để định tuyến, xác thực token, gắn correlation ID và giới hạn tốc độ theo user/tenant bằng Redis Token Bucket.',
      usage: `spring.cloud.gateway.routes:
  - id: order-service
    uri: lb://order-service
    predicates: [ "Path=/api/orders/**" ]
    filters:
      - { name: RequestRateLimiter, args: { redis-rate-limiter.replenishRate: 50, redis-rate-limiter.burstCapacity: 100 } }`,
      pitfall: 'Thực hiện business logic nặng hoặc gọi blocking I/O (JDBC) bên trong Gateway filter làm block Netty event loop threads, gây nghẽn toàn bộ API hệ thống.',
    },
    {
      name: 'Feign / RestClient + Hedged & Retry Config',
      category: 'Resilient Service Client',
      whenToUse: 'Dùng cho lời gọi HTTP đồng bộ giữa các Spring service với đầy đủ connect/read timeout chặt chẽ và retry chỉ dành cho idempotent GET/PUT.',
      usage: `RestClient.builder()
  .requestFactory(ClientHttpRequestFactories.get(ClientHttpRequestFactorySettings.DEFAULTS
      .withConnectTimeout(Duration.ofMillis(500))
      .withReadTimeout(Duration.ofMillis(1500))))
  .baseUrl("http://inventory-service").build();`,
      pitfall: 'Dùng HTTP client mặc định không set timeout (vô hạn) và retry không có jitter cho request POST không idempotent dẫn đến retry storm và tạo đơn hàng trùng.',
    },
  ],

  'backend:batch-scheduling-workflow-engines': [
    {
      name: 'Temporal Durable Workflow Engine',
      category: 'Durable Execution',
      whenToUse: 'Dùng cho quy trình dài hạn (onboarding, saga hoàn tiền, ETL nhiều bước) cần tự động resume đúng trạng thái sau crash, hỗ trợ sleep nhiều ngày và retry từng activity.',
      usage: `@WorkflowMethod
public void processRefund(String orderId) {
  paymentActivity.voidAuthorization(orderId);
  Workflow.sleep(Duration.ofHours(24));
  notifyActivity.sendRefundReceipt(orderId);
}`,
      pitfall: 'Viết code không deterministic trong Workflow method (dùng `LocalDateTime.now()`, `UUID.randomUUID()`, gọi I/O trực tiếp ngoài Activity) gây lỗi `NonDeterministicException` khi replay.',
    },
    {
      name: 'Spring Batch Chunk-Oriented Processing',
      category: 'High-Volume ETL Batch',
      whenToUse: 'Dùng để xử lý hàng triệu bản ghi định kỳ (đối soát, xuất sao kê, tính cước) với cơ chế chunk commit, skip/retry từng item lỗi và restart từ điểm dừng.',
      usage: `return new StepBuilder("settleStep", jobRepo)
    .<RawTx, SettledTx>chunk(500, txManager)
    .reader(jdbcCursorReader).processor(txProcessor).writer(jdbcBatchWriter)
    .faultTolerant().skipLimit(100).skip(ValidationException.class).build();`,
      pitfall: 'Dùng `JpaPagingItemReader` mà không sắp xếp theo unique key cố định trong khi dữ liệu đang thay đổi sẽ làm bỏ sót hoặc đọc trùng bản ghi giữa các trang.',
    },
    {
      name: 'ShedLock Distributed Scheduler Lock',
      category: 'Cron Deduplication',
      whenToUse: 'Dùng khi chạy `@Scheduled` trên nhiều pod Kubernetes để đảm bảo tại một thời điểm chỉ duy nhất 1 instance thực thi cron job.',
      usage: `@Scheduled(cron = "0 */5 * * * *")
@SchedulerLock(name = "expirePendingOrders", lockAtMostFor = "4m", lockAtLeastFor = "1m")
public void expireOrders() {
  orderService.expireOlderThan(Instant.now().minusSeconds(900));
}`,
      pitfall: 'Đặt `lockAtMostFor` ngắn hơn thời gian chạy thực tế của job khiến pod khác nhảy vào chạy song song trước khi pod đầu hoàn tất.',
    },
  ],

  'backend:nosql-olap-databases': [
    {
      name: 'ClickHouse MergeTree + Materialized View',
      category: 'Real-time OLAP',
      whenToUse: 'Dùng để phân tích tỷ dòng event (clickstream, metrics, doanh thu theo phút) với tốc độ aggregate dưới 1 giây nhờ lưu trữ dạng cột và pre-aggregation.',
      usage: `CREATE TABLE events (
  tenant_id UInt32, ts DateTime, event_type LowCardinality(String), amount Decimal64(2)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(ts) ORDER BY (tenant_id, event_type, ts);`,
      pitfall: 'Insert từng dòng nhỏ lẻ trực tiếp vào ClickHouse tạo hàng nghìn part/giây gây lỗi `Too many parts`; phải gom batch (10k-100k dòng) hoặc bật `async_insert`.',
    },
    {
      name: 'DynamoDB Single-Table Design',
      category: 'Key-Value / Wide-Column NoSQL',
      whenToUse: 'Dùng khi cần độ trễ P99 ổn định dưới 10ms ở mọi quy mô (millions RPS) với các access pattern đã biết trước qua Partition Key (PK) và Sort Key (SK).',
      usage: `aws dynamodb query --table-name AppCore \\
  --key-condition-expression "PK = :pk AND begins_with(SK, :prefix)" \\
  --expression-attribute-values '{":pk":{"S":"ORG#42"},":prefix":{"S":"ORDER#2026"}}'`,
      pitfall: 'Thiết kế PK có độ phân tán thấp (ví dụ status hoặc ngày hiện tại) tạo hot partition bị throttle dù tổng throughput của bảng chưa đạt giới hạn.',
    },
    {
      name: 'MongoDB Compound Index (ESR Rule)',
      category: 'Document Store',
      whenToUse: 'Dùng cho dữ liệu schema linh hoạt (catalog đa thuộc tính, CMS) và tối ưu compound index theo quy tắc Equality -> Sort -> Range.',
      usage: `db.orders.createIndex({ tenantId: 1, status: 1, createdAt: -1 })
db.orders.find({ tenantId: "t1", status: "PAID", total: { $gte: 100 } })
  .sort({ createdAt: -1 }).limit(20)`,
      pitfall: 'Nhúng mảng tăng trưởng vô hạn (unbounded array như comment/log) vào trong 1 document làm vượt giới hạn 16MB của BSON và gây fragmentation khi di chuyển document.',
    },
  ],

  'backend:object-storage-cdn-media-pipeline': [
    {
      name: 'Cloudflare R2 / S3 + Image Proxy (imgproxy)',
      category: 'On-the-Fly Media Pipeline',
      whenToUse: 'Dùng để lưu 1 bản ảnh gốc duy nhất trên object storage và resize/convert sang WebP/AVIF theo kích thước thiết bị ngay tại CDN edge.',
      usage: `# URL ký HMAC chống lạm dụng resize tuỳ ý:
GET https://cdn.app.vn/insecure/rs:fit:800:600/format:webp/plain/s3://media/p123.jpg
# Origin trả Cache-Control: public, max-age=31536000, immutable`,
      pitfall: 'Mở URL resize ảnh không có HMAC signature cho phép kẻ xấu gửi hàng triệu kích thước ngẫu nhiên (1x1, 1x2...) làm tràn disk cache và cháy CPU server.',
    },
    {
      name: 'Asynchronous Media Processing Pipeline (SQS + Worker)',
      category: 'Upload & Malware/EXIF Pipeline',
      whenToUse: 'Dùng để tách luồng upload file của user khỏi bước quét virus, xóa EXIF GPS nhạy cảm, tạo thumbnail và trích xuất metadata.',
      usage: `// S3 Event Notification -> SQS -> Worker container
exiftool -all= -tagsFromFile @ -Orientation uploaded.jpg
clamdscan --no-summary uploaded.jpg && aws s3 mv uploaded.jpg s3://clean-bucket/`,
      pitfall: 'Phục vụ file user upload trực tiếp từ cùng domain chính (`app.vn/uploads/...`) mà không đặt header `Content-Disposition: attachment` hoặc domain riêng gây lỗ hổng Stored XSS qua SVG/HTML.',
    },
    {
      name: 'CDN Stale-While-Revalidate & Cache Tag Purge',
      category: 'Edge Cache Control',
      whenToUse: 'Dùng để giữ latency cực thấp cho nội dung bán tĩnh (trang sản phẩm, bài viết) bằng cách trả cache cũ ngay lập tức trong khi CDN âm thầm làm mới nền.',
      usage: `Cache-Control: public, max-age=60, stale-while-revalidate=300
Surrogate-Key: product-992 category-laptop
# Khi giá sản phẩm đổi, gọi API purge theo Surrogate-Key`,
      pitfall: 'Quên tách `Vary: Accept-Encoding` hoặc để header `Set-Cookie` lọt vào response cacheable khiến CDN không cache hoặc tệ hơn là cache nhầm dữ liệu cá nhân của user này cho user khác.',
    },
  ],

  'backend:load-balancing-reverse-proxy-dns': [
    {
      name: 'Nginx / Envoy L7 Reverse Proxy & Upstream Pool',
      category: 'L7 Load Balancing',
      whenToUse: 'Dùng tại edge hoặc ingress để terminate TLS, nén Brotli/Gzip, keepalive kết nối tới backend và phân tải theo least_conn hoặc weighted round-robin.',
      usage: `upstream backend_pool {
  least_conn;
  server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
  keepalive 64;
}
proxy_http_version 1.1; proxy_set_header Connection "";`,
      pitfall: 'Quên bật `proxy_http_version 1.1` và `Connection ""` trong Nginx khiến mỗi request mở một kết nối TCP mới tới backend, gây cạn ephemeral ports (TIME_WAIT exhaustion).',
    },
    {
      name: 'AWS ALB / NLBs + Graceful Drain',
      category: 'Cloud Load Balancing',
      whenToUse: 'Dùng NLB (L4) khi cần ultra-low latency, static IP, preserve client IP hoặc hàng triệu kết nối TCP/gRPC; dùng ALB (L7) khi cần path/host routing và WAF.',
      usage: `# Kubernetes PreStop hook + Spring Boot Graceful Shutdown:
server.shutdown: graceful
spring.lifecycle.timeout-per-shutdown-phase: 30s
# K8s preStop: ["sh", "-c", "sleep 10"] để LB kịp gỡ pod khỏi target group`,
      pitfall: 'Tắt pod ngay lập tức khi nhận `SIGTERM` trước khi Load Balancer kịp cập nhật endpoint list sẽ gây ra hàng loạt lỗi HTTP 502 Bad Gateway trong lúc deploy.',
    },
    {
      name: 'GeoDNS + Anycast + Health-Checked Failover',
      category: 'Global Traffic Management',
      whenToUse: 'Dùng để điều hướng người dùng tới region gần nhất (latency-based routing) và tự động chuyển hướng sang region dự phòng khi health check toàn cụm fail.',
      usage: `; Route53 / Cloudflare DNS record
api.example.com.  60  IN  A  203.0.113.10 ; Region AP-Southeast (HealthCheck OK)
; Fallback Secondary Region khi primary healthcheck fail 3 lần liên tiếp`,
      pitfall: 'Đặt DNS TTL quá cao (ví dụ 3600s) làm quá trình failover sang region dự phòng mất hàng giờ vì client/ISP vẫn cache IP cũ đã chết.',
    },
  ],

  'backend:spring-testing-testcontainers-contract': [
    {
      name: 'Testcontainers (@ServiceConnection)',
      category: 'Real-Dependency Integration Test',
      whenToUse: 'Dùng để chạy test trực tiếp với PostgreSQL, Redis, Kafka thật trong Docker thay vì H2 in-memory nhằm bắt sớm lỗi SQL dialect, Flyway migration và serialization.',
      usage: `@Testcontainers
@SpringBootTest
class OrderRepoIT {
  @Container @ServiceConnection
  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");
}`,
      pitfall: 'Khởi tạo container mới cho từng test class thay vì dùng Singleton Container / `.withReuse(true)` làm thời gian chạy test suite kéo dài hàng chục phút.',
    },
    {
      name: 'Spring Cloud Contract / Pact',
      category: 'Consumer-Driven Contract Testing',
      whenToUse: 'Dùng trong kiến trúc microservices để xác minh Provider không vô tình phá vỡ JSON schema hoặc HTTP status mà Consumer đang kỳ vọng trước khi deploy.',
      usage: `Contract.make {
  request { method GET(); url "/api/v1/users/42" }
  response { status OK(); body(id: 42, tier: $(regex("FREE|PRO"))) }
}`,
      pitfall: 'Viết contract test kiểm tra quá chặt giá trị dữ liệu cụ thể thay vì kiểm tra schema/kiểu dữ liệu, khiến mọi lần thay đổi dữ liệu seed đều làm vỡ test.',
    },
    {
      name: 'WireMock + ArchUnit',
      category: 'External Mocking & Architecture Guard',
      whenToUse: 'Dùng WireMock để giả lập timeout/503/rate-limit của cổng thanh toán bên ngoài và dùng ArchUnit tự động chặn vi phạm kiến trúc (như Controller gọi thẳng Repository).',
      usage: `@AnalyzeClasses(packages = "com.acme.app")
class ArchitectureTest {
  @ArchTest static final ArchRule noCtrlToRepo = noClasses().that()
      .resideInAPackage("..controller..").should().dependOnClassesThat().resideInAPackage("..repository..");
}`,
      pitfall: 'Chỉ test happy-path trong WireMock mà bỏ qua các kịch bản lỗi mạng (`Fault.CONNECTION_RESET_BY_PEER`, `withFixedDelay`) khiến circuit breaker và timeout chưa từng được kiểm chứng.',
    },
  ],

  'backend:reactive-webflux-vs-virtual-threads': [
    {
      name: 'Spring MVC + Virtual Threads (Imperative)',
      category: 'Blocking-Style High Concurrency',
      whenToUse: 'Dùng làm mặc định cho hầu hết microservice mới dùng JDBC/JPA, RestClient vì giữ được stack trace dễ debug, transaction đồng bộ và thông lượng I/O rất cao.',
      usage: `spring.threads.virtual.enabled: true
spring.datasource.hikari.maximum-pool-size: 30
# Mỗi request chạy trên 1 virtual thread riêng, viết code tuần tự dễ đọc
var user = userClient.getById(id);
var orders = orderRepo.findByUserId(id);`,
      pitfall: 'Tăng số virtual thread lên hàng chục nghìn nhưng quên giới hạn semaphore/bulkhead cho các downstream yếu (như HikariCP pool 30 connections) gây tắc nghẽn tại pool.',
    },
    {
      name: 'Spring WebFlux + Project Reactor',
      category: 'Non-Blocking Reactive Stack',
      whenToUse: 'Dùng cho API Gateway, streaming backpressure (SSE/WebSocket hàng trăm nghìn kết nối mở) hoặc hệ thống cần kết hợp song song nhiều I/O stream phức tạp.',
      usage: `public Mono<DashboardDto> loadDashboard(String userId) {
  return Mono.zip(
      profileClient.getProfile(userId),
      orderClient.getRecent(userId).collectList(),
      DashboardDto::new);
}`,
      pitfall: 'Gọi bất kỳ thư viện blocking nào (`Thread.sleep`, JDBC truyền thống, `.block()`) trên Netty event loop thread sẽ làm đóng băng toàn bộ ứng dụng; bật `BlockHound` ở dev/test để phát hiện sớm.',
    },
    {
      name: 'Structured Concurrency (Java 21+ Preview / CompletableFuture)',
      category: 'Fan-out Fan-in Aggregation',
      whenToUse: 'Dùng trong Spring MVC với Virtual Threads để gọi song song nhiều API/DB độc lập và tự động hủy các nhánh còn lại ngay khi một nhánh lỗi.',
      usage: `try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
  Subtask<Profile> p = scope.fork(() -> profileSvc.fetch(uid));
  Subtask<List<Order>> o = scope.fork(() -> orderSvc.fetch(uid));
  scope.join().throwIfFailed();
  return new Summary(p.get(), o.get());
}`,
      pitfall: 'Quên propagate `SecurityContext`, `MDC` (traceId) hoặc `ThreadLocal` sang các thread con khi fork tác vụ song song làm mất log correlation và thông tin user.',
    },
  ],

  'backend:kafka-deep-dive-spring-kafka': [
    {
      name: 'CooperativeStickyAssignor & Static Membership',
      category: 'Consumer Group Rebalancing',
      whenToUse: 'Dùng trong Kubernetes khi rolling deploy để tránh hiện tượng "Stop-the-world" rebalance khiến toàn bộ partition ngừng tiêu thụ mỗi khi một pod restart.',
      usage: `spring.kafka.consumer.properties:
  partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
  group.instance.id: \${HOSTNAME}
  session.timeout.ms: 45000`,
      pitfall: 'Đặt `max.poll.interval.ms` nhỏ hơn thời gian xử lý một batch (ví dụ `max.poll.records=500`) khiến coordinator tưởng consumer chết và kick khỏi group liên tục (rebalance storm).',
    },
    {
      name: 'Kafka Batch Listener + Manual Ack',
      category: 'High-Throughput Ingestion',
      whenToUse: 'Dùng khi consumer cần throughput hàng trăm nghìn msg/giây để ghi batch vào ClickHouse/Postgres/Elasticsearch và chỉ commit offset sau khi flush xong.',
      usage: `@KafkaListener(topics = "telemetry.raw", containerFactory = "batchFactory")
public void onBatch(List<ConsumerRecord<String, Event>> records, Acknowledgment ack) {
  analyticsRepo.batchInsert(records);
  ack.acknowledge();
}`,
      pitfall: 'Bật auto-commit (`enable.auto.commit=true`) trong khi xử lý bất đồng bộ ở thread pool khác sẽ làm commit offset trước khi xử lý xong, gây mất dữ liệu nếu pod crash.',
    },
    {
      name: 'Exactly-Once Semantics (EOS) Read-Process-Write',
      category: 'Transactional Kafka Pipeline',
      whenToUse: 'Dùng khi ứng dụng đọc từ Kafka topic A, xử lý và ghi ra Kafka topic B đòi hỏi atomicity cả việc ghi message và commit consumer offset.',
      usage: `spring.kafka.producer.transaction-id-prefix: tx-billing-
spring.kafka.consumer.isolation-level: read_committed
# Spring Kafka tự đồng bộ KafkaTransactionManager giữa listener và template.send()`,
      pitfall: 'Hiểu nhầm EOS của Kafka bao trùm cả database ngoài (PostgreSQL/Redis); EOS chỉ đảm bảo atomic trong nội bộ Kafka, giao tiếp DB ngoài vẫn phải dùng Outbox/Idempotency.',
    },
  ],

  'backend:rabbitmq-deep-dive-amqp': [
    {
      name: 'Topic Exchange & Routing Key Wildcards',
      category: 'Flexible Message Routing',
      whenToUse: 'Dùng khi cần phân luồng sự kiện phức tạp theo cấu trúc phân cấp (ví dụ `order.vn.paid`, `order.*.failed`) tới các queue chuyên biệt.',
      usage: `BindingBuilder.bind(fraudQueue)
    .to(new TopicExchange("events.topic"))
    .with("order.*.high_value");
rabbitTemplate.convertAndSend("events.topic", "order.vn.high_value", payload);`,
      pitfall: 'Tạo hàng chục nghìn binding hoặc queue tạm (exclusive/auto-delete) không dọn dẹp khiến Erlang node quản lý routing table tốn RAM và chậm dần.',
    },
    {
      name: 'Publisher Confirms & Mandatory Return',
      category: 'Reliable Publishing',
      whenToUse: 'Dùng để đảm bảo broker thực sự đã ghi message vào đĩa/quorum replica và bắt được trường hợp message bị rớt do sai routing key không khớp queue nào.',
      usage: `spring.rabbitmq:
  publisher-confirm-type: correlated
  publisher-returns: true
  template.mandatory: true
# Kiểm tra CorrelationData.getFuture() để xác nhận ACK từ broker`,
      pitfall: 'Gửi message tới Exchange không có queue khớp mà tắt `mandatory: true` sẽ làm RabbitMQ âm thầm vứt bỏ message mà ứng dụng không hề hay biết.',
    },
    {
      name: 'RabbitMQ Streams / Consumer Prefetch Tuning',
      category: 'Throughput & Replayability',
      whenToUse: 'Dùng `prefetch` hợp lý (10-100) cho Work Queue để cân bằng tải, hoặc dùng RabbitMQ Streams khi cần replay message theo offset với tốc độ hàng triệu msg/s.',
      usage: `spring.rabbitmq.listener.simple:
  acknowledge-mode: manual
  prefetch: 25
  concurrency: 4
  max-concurrency: 16`,
      pitfall: 'Gọi `basicNack(..., requeue = true)` cho một poison message (lỗi deserialize/nghiệp vụ vĩnh viễn) sẽ tạo vòng lặp vô tận đốt 100% CPU consumer; phải set `requeue = false` để đẩy sang DLX.',
    },
  ],

  'backend:stream-processing-flink-kafka-streams': [
    {
      name: 'Apache Flink Event-Time Tumbling Window & Watermark',
      category: 'Stateful Stream Processing',
      whenToUse: 'Dùng khi cần tính toán chính xác trên luồng dữ liệu lớn đến trễ hoặc sai thứ tự (gian lận giao dịch 5 phút, đếm impression quảng cáo) có RocksDB state lớn.',
      usage: `WatermarkStrategy<TxEvent> wm = WatermarkStrategy
    .<TxEvent>forBoundedOutOfOrderness(Duration.ofSeconds(10))
    .withTimestampAssigner((e, ts) -> e.occurredAtMillis());
stream.assignTimestampsAndWatermarks(wm).keyBy(TxEvent::userId)
    .window(TumblingEventTimeWindows.of(Duration.ofMinutes(5))).sum("amount");`,
      pitfall: 'Không cấu hình `allowedLateness` hoặc `sideOutputLateData` khiến các sự kiện đến sau watermark bị âm thầm drop; không bật RocksDB incremental checkpoint làm checkpoint chậm khi state lớn.',
    },
    {
      name: 'Kafka Streams KStream-KTable Join',
      category: 'Lightweight Stream Enrichment',
      whenToUse: 'Dùng ngay trong ứng dụng Java/Spring Boot (không cần dựng cluster Flink/Spark riêng) để làm giàu event stream với bảng tra cứu thay đổi liên tục.',
      usage: `KStream<String, Order> orders = builder.stream("orders");
KTable<String, User> users = builder.table("users-cdc");
orders.selectKey((k, o) -> o.userId())
      .join(users, (order, user) -> enrich(order, user))
      .to("orders-enriched");`,
      pitfall: 'Join hai stream/table chưa co-partition (khác số lượng partition hoặc khác key phân vùng) sẽ kích hoạt repartition ngầm hoặc khiến join miss bản ghi.',
    },
    {
      name: 'Flink Checkpointing & Savepoints',
      category: 'Fault-Tolerant State Recovery',
      whenToUse: 'Dùng để đảm bảo Exactly-Once state recovery khi job crash (checkpoint) và nâng cấp code/thay đổi parallelism không mất state đang chạy (savepoint).',
      usage: `env.enableCheckpointing(30_000, CheckpointingMode.EXACTLY_ONCE);
env.getCheckpointConfig().setExternalizedCheckpointCleanup(RETAIN_ON_CANCELLATION);
# CLI trước khi nâng cấp job:
flink stop --savepointPath s3://flink-sp/prod <jobId>`,
      pitfall: 'Thay đổi logic topology mà không gán `.uid("operator-id")` cố định cho từng operator trong Flink khiến job mới không map được state từ savepoint cũ.',
    },
  ],

  'backend:java-concurrency-jmm-deep-dive': [
    {
      name: 'ReentrantLock / StampedLock Optimistic Read',
      category: 'Fine-Grained Locking',
      whenToUse: 'Dùng `StampedLock` khi tài nguyên đọc cực nhiều, ghi rất ít (bảng giá tỷ giá, cache config in-memory) để reader không bị block bởi nhau; dùng `ReentrantLock` thay `synchronized` với Virtual Threads.',
      usage: `long stamp = lock.tryOptimisticRead();
double x = this.x, y = this.y;
if (!lock.validate(stamp)) {
  stamp = lock.readLock();
  try { x = this.x; y = this.y; } finally { lock.unlockRead(stamp); }
}`,
      pitfall: '`StampedLock` KHÔNG reentrant (cùng 1 thread gọi lock lần 2 sẽ tự deadlock chính mình) và không hỗ trợ Condition.',
    },
    {
      name: 'LongAdder / Striped64 & AtomicReference',
      category: 'Lock-Free Counters & CAS',
      whenToUse: 'Dùng `LongAdder` thay cho `AtomicLong` khi có hàng chục thread cùng tăng bộ đếm metric liên tục (giảm CAS contention), và `AtomicReference` cho cập nhật snapshot immutable.',
      usage: `private final LongAdder requestCounter = new LongAdder();
public void recordHit() { requestCounter.increment(); }
public long totalHits() { return requestCounter.sum(); }`,
      pitfall: 'Dùng `volatile` cho các thao tác ghép (như `count++` hay check-then-act) tưởng rằng thread-safe nhưng thực chất vẫn bị race condition vì `volatile` chỉ đảm bảo visibility (happens-before), không đảm bảo atomicity.',
    },
    {
      name: 'CompletableFuture Custom Bounded Executor',
      category: 'Async Task Orchestration',
      whenToUse: 'Dùng khi chạy các tác vụ bất đồng bộ song song cần kiểm soát chặt queue capacity, timeout và chính sách từ chối (backpressure) rõ ràng.',
      usage: `ExecutorService ioPool = new ThreadPoolExecutor(16, 32, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(500), new ThreadPoolExecutor.CallerRunsPolicy());
CompletableFuture.supplyAsync(() -> callPartner(), ioPool)
    .orTimeout(800, TimeUnit.MILLISECONDS);`,
      pitfall: 'Dùng `CompletableFuture.supplyAsync(...)` không truyền Executor sẽ chạy trên `ForkJoinPool.commonPool()` (chỉ có số thread = CPU cores - 1), làm tắc nghẽn toàn bộ JVM nếu chạy tác vụ blocking I/O.',
    },
  ],

  'backend:mysql-innodb-internals-tuning': [
    {
      name: 'InnoDB Clustered Index & Covering Secondary Index',
      category: 'B+Tree Storage Layout',
      whenToUse: 'Dùng để tối ưu tốc độ đọc/ghi của InnoDB bằng cách thiết kế Primary Key tăng tuần tự (UUIDv7/BIGINT) và tạo composite index bao phủ truy vấn tránh lookup ngược vào clustered index.',
      usage: `CREATE TABLE orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL, status TINYINT NOT NULL, total BIGINT NOT NULL,
  INDEX idx_user_status_total (user_id, status, total)
) ENGINE=InnoDB;`,
      pitfall: 'Dùng UUIDv4 ngẫu nhiên làm Primary Key trong InnoDB gây page split liên tục trên B+Tree, phình kích thước mọi secondary index (vì secondary index chứa PK) và tụt hiệu năng buffer pool.',
    },
    {
      name: 'Buffer Pool & Redo Log (WAL) Tuning',
      category: 'Memory & Durability',
      whenToUse: 'Dùng trên server MySQL dedicated để giữ toàn bộ working set index/data nóng trong RAM và cấu hình durability chuẩn ACID cho hệ thống tài chính.',
      usage: `innodb_buffer_pool_size = 24G       # ~70-75% RAM trên dedicated DB
innodb_redo_log_capacity = 4G       # MySQL 8.0.30+
innodb_flush_log_at_trx_commit = 1  # Bắt buộc = 1 cho ACID tuyệt đối
sync_binlog = 1`,
      pitfall: 'Hạ `innodb_flush_log_at_trx_commit = 2` hoặc `0` để lấy benchmark đẹp mà quên rằng mất điện OS có thể làm mất 1 giây giao dịch vừa commit.',
    },
    {
      name: 'Gap Lock & Next-Key Lock Diagnostics',
      category: 'Deadlock Troubleshooting',
      whenToUse: 'Dùng khi gặp deadlock thường xuyên ở mức cô lập mặc định `REPEATABLE READ` do InnoDB khóa khoảng trống (gap lock) giữa các bản ghi index.',
      usage: `SHOW ENGINE INNODB STATUS\\G
-- Kiểm tra phần LATEST DETECTED DEADLOCK
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
-- Hoặc luôn cập nhật bản ghi theo thứ tự ID tăng dần để tránh lock cycle`,
      pitfall: 'Chạy `UPDATE/DELETE ... WHERE` trên cột chưa có index ở `REPEATABLE READ` khiến InnoDB quét và khóa toàn bộ bảng (table-level next-key locks), làm treo toàn bộ ứng dụng.',
    },
  ],

  'backend:notification-system-design': [
    {
      name: 'Multi-Channel Priority Queue (Kafka / SQS)',
      category: 'Channel & Priority Isolation',
      whenToUse: 'Dùng để tách biệt kênh OTP/bảo mật (priority cao, SLA < 3s) khỏi thông báo marketing hàng loạt, tránh chiến dịch promo làm trễ mã OTP đăng nhập.',
      usage: `// Định tuyến theo priority và channel sang topic riêng
String topic = switch (cmd.priority()) {
  case CRITICAL -> "notif.otp.critical";
  case NORMAL -> "notif.transactional";
  case BULK -> "notif.marketing.bulk";
};`,
      pitfall: 'Đẩy 5 triệu push notification marketing vào chung một queue với OTP/payment alert gây Head-of-Line blocking khiến người dùng không nhận được mã OTP.',
    },
    {
      name: 'Provider Adapter + Circuit Breaker + Fallback',
      category: 'Multi-Vendor Reliability',
      whenToUse: 'Dùng để bọc các nhà cung cấp gửi SMS/Email/Push (FCM, APNs, Twilio, SES) sau interface thống nhất, tự động chuyển nhà cung cấp dự phòng khi vendor chính lỗi hoặc bị throttle.',
      usage: `try {
  primarySmsVendor.send(msg);
} catch (VendorRateLimitException | CallNotPermittedException ex) {
  fallbackSmsVendor.send(msg);
}`,
      pitfall: 'Không xử lý webhook bounce/uninstalled token từ FCM/APNs/SES khiến hệ thống tiếp tục bắn lặp vào token chết, dẫn đến bị nhà cung cấp đánh tụt reputation hoặc khóa tài khoản.',
    },
    {
      name: 'Rate Limiting, User Preferences & Deduplication',
      category: 'Anti-Spam & Idempotency',
      whenToUse: 'Dùng trước khi gọi vendor ngoài để kiểm tra cài đặt tắt thông báo của user, giới hạn tần suất (frequency capping) và chặn gửi trùng thông báo khi upstream retry.',
      usage: `Boolean firstTime = redis.opsForValue()
    .setIfAbsent("notif:dedup:" + eventId + ":" + channel, "1", Duration.ofHours(24));
if (!Boolean.TRUE.equals(firstTime) || !prefService.isAllowed(userId, type)) return;`,
      pitfall: 'Kiểm tra preference và gửi thông báo mà không có deduplication key khiến một sự kiện retry từ Kafka gửi 5 email giống hệt nhau cho khách hàng.',
    },
  ],
}
