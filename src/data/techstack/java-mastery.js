export default {
  'java-mastery:java-core-string-bigdecimal-time': [
    {
      name: 'BigDecimal + RoundingMode.HALF_EVEN',
      category: 'Financial Precision',
      whenToUse: 'Tính toán tiền tệ, thuế, chiết khấu không được phép có sai số dấu phẩy động.',
      usage: `BigDecimal total = new BigDecimal("19.99")
  .multiply(new BigDecimal("1.08"))
  .setScale(2, RoundingMode.HALF_EVEN);`,
      pitfall: 'Dùng `new BigDecimal(0.1)` hoặc `equals()` (phân biệt scale) sẽ gây sai lệch.',
    },
    {
      name: 'java.time.Instant & Clock',
      category: 'Date & Time API',
      whenToUse: 'Lưu timestamp UTC vào DB và inject `Clock` để unit test logic hết hạn.',
      usage: `Instant now = Instant.now(clock);
ZonedDateTime vn = now.atZone(ZoneId.of("Asia/Ho_Chi_Minh"));`,
      pitfall: 'Không dùng `java.util.Date` hoặc `SimpleDateFormat` static (không thread-safe).',
    },
    {
      name: 'Objects.equals() & try-with-resources',
      category: 'Core Safety',
      whenToUse: 'So sánh wrapper ngoài `-128..127` và tự động đóng tài nguyên `AutoCloseable`.',
      usage: `if (Objects.equals(a, b)) {
  try (var stream = Files.newInputStream(path)) { /* ... */ }
}`,
      pitfall: 'Dùng `==` so sánh `Integer`/`Long` > 127 sẽ trả về `false`.',
    },
  ],

  'java-mastery:java-collections-hashmap-internals': [
    {
      name: 'HashMap.newHashMap(expectedSize)',
      category: 'HashMap Sizing',
      whenToUse: 'Khởi tạo HashMap khi biết trước số phần tử để tránh resize 2x nhiều lần.',
      usage: `Map<String, Order> map = HashMap.newHashMap(1000);`,
      pitfall: 'Dùng object mutable làm key khiến `get()` trả về `null` sau khi sửa field.',
    },
    {
      name: 'ConcurrentHashMap',
      category: 'Concurrent Collections',
      whenToUse: 'Cache/counter in-memory chia sẻ giữa nhiều thread với CAS + node-level lock.',
      usage: `ConcurrentHashMap<String, LongAdder> metrics = new ConcurrentHashMap<>();
metrics.computeIfAbsent(key, k -> new LongAdder()).increment();`,
      pitfall: 'Cấm `null` key/value và tránh gọi đệ quy `computeIfAbsent()` gây deadlock.',
    },
    {
      name: 'ArrayDeque & EnumMap',
      category: 'High-Speed Structures',
      whenToUse: 'Dùng `ArrayDeque` thay `Stack`/`LinkedList`; dùng `EnumMap` khi key là Enum.',
      usage: `Deque<String> queue = new ArrayDeque<>();
EnumMap<Status, Integer> counts = new EnumMap<>(Status.class);`,
      pitfall: 'Dùng `LinkedList` làm Stack/Queue gây tốn RAM và cache miss.',
    },
  ],

  'java-mastery:java-functional-streams-optional': [
    {
      name: 'Collectors.toMap(..., mergeFn)',
      category: 'Stream Aggregation',
      whenToUse: 'Chuyển List sang Map an toàn khi có khả năng trùng key.',
      usage: `Map<String, Integer> totals = sales.stream()
  .collect(Collectors.toMap(Sale::sku, Sale::qty, Integer::sum));`,
      pitfall: 'Thiếu merge function thứ 3 sẽ ném `IllegalStateException: Duplicate key`.',
    },
    {
      name: 'Optional.orElseGet(Supplier)',
      category: 'Lazy Fallback',
      whenToUse: 'Chỉ thực thi hàm fallback tốn kém (query DB/API) khi `Optional` rỗng.',
      usage: `User u = repo.findById(id).orElseGet(() -> createDefaultUser());`,
      pitfall: 'Dùng `orElse(createDefaultUser())` luôn chạy hàm tạo dù `Optional` có giá trị.',
    },
    {
      name: 'Stream.mapMulti() (Java 16+)',
      category: 'Low-Allocation Stream',
      whenToUse: 'Thay `flatMap` khi biến đổi 1 phần tử thành 0..N phần tử mà không muốn tạo nhiều Stream nhỏ.',
      usage: `list.stream().<String>mapMulti((item, consumer) -> {
  if (item.isValid()) consumer.accept(item.code());
}).toList();`,
      pitfall: 'Dùng `parallelStream()` cho tác vụ I/O làm nghẽn `ForkJoinPool.commonPool()`.',
    },
  ],

  'java-mastery:java-generics-pecs-modern-serialization': [
    {
      name: 'PECS Wildcards (? extends / ? super)',
      category: 'Generic API Design',
      whenToUse: 'Thiết kế hàm nhận Collection linh hoạt mà vẫn an toàn kiểu lúc compile.',
      usage: `public static <T> void copy(List<? extends T> src, List<? super T> dst) {
  for (T item : src) dst.add(item);
}`,
      pitfall: 'Dùng `List<T>` cứng nhắc khiến không truyền được `List<Integer>` vào nơi nhận `List<Number>`.',
    },
    {
      name: 'Sealed Interface + Record ADT',
      category: 'Modern Domain Modeling',
      whenToUse: 'Mô hình hóa tập hợp trạng thái đóng để `switch` kiểm tra đủ nhánh lúc biên dịch.',
      usage: `public sealed interface Result permits Ok, Err {}
public record Ok(String val) implements Result {}
public record Err(String msg) implements Result {}`,
      pitfall: 'Quên `sealed` khiến `switch` vẫn đòi nhánh `default`.',
    },
    {
      name: 'FFM API (Arena & MemorySegment)',
      category: 'Native Interop (Java 22+)',
      whenToUse: 'Thay thế JNI để gọi thư viện C/C++ hoặc cấp phát off-heap memory an toàn.',
      usage: `try (Arena arena = Arena.ofConfined()) {
  MemorySegment seg = arena.allocate(1024);
}`,
      pitfall: 'Dùng `ObjectInputStream` (Java `Serializable`) cho dữ liệu mạng gây rủi ro RCE.',
    },
  ],

  'java-mastery:java-jvm-classloader-jit-jmh': [
    {
      name: 'JMH (@Benchmark + Blackhole)',
      category: 'Microbenchmarking',
      whenToUse: 'Đo hiệu năng hot-path Java chính xác với JVM Warmup và chống Dead Code Elimination.',
      usage: `@Benchmark
public void bench(Blackhole bh) {
  bh.consume(hashAndSpread(input));
}`,
      pitfall: 'Đo bằng `System.nanoTime()` trong vòng `for` không có warmup cho kết quả sai lệch.',
    },
    {
      name: 'java.lang.ref.Cleaner',
      category: 'Resource Cleanup',
      whenToUse: 'Thay thế `finalize()` để dọn dẹp tài nguyên native khi object bị GC thu hồi.',
      usage: `private static final Cleaner CLEANER = Cleaner.create();
// CLEANER.register(this, cleanupRunnable);`,
      pitfall: 'Dùng `finalize()` làm chậm GC và có thể hồi sinh object.',
    },
    {
      name: 'JIT Escape Analysis Flags',
      category: 'JIT Diagnostics',
      whenToUse: 'Kiểm tra và tận dụng Scalar Replacement trên Stack cho các DTO ngắn hạn.',
      usage: `// Mặc định bật: -XX:+DoEscapeAnalysis
// Giữ method nhỏ gọn để C2 dễ Method Inlining`,
      pitfall: 'Giữ tham chiếu static tới object tạm làm Escape Analysis thất bại.',
    },
  ],

  'java-mastery:java-io-nio-offheap-build': [
    {
      name: 'FileChannel.transferTo() (Zero-Copy)',
      category: 'High-Throughput I/O',
      whenToUse: 'Truyền file lớn từ OS Page Cache thẳng ra Network Socket không qua JVM Heap.',
      usage: `fileChannel.transferTo(0, fileChannel.size(), socketChannel);`,
      pitfall: 'Đọc toàn bộ file lớn bằng `Files.readAllBytes()` gây OOM Heap.',
    },
    {
      name: 'java.net.http.HttpClient',
      category: 'Standard HTTP/2 Client',
      whenToUse: 'Gọi HTTP/2 đồng bộ hoặc bất đồng bộ (`sendAsync`) không cần thêm thư viện ngoài.',
      usage: `var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();`,
      pitfall: 'Tạo mới `HttpClient` cho mỗi request làm rò rỉ connection pool và selector threads.',
    },
    {
      name: 'Container Off-Heap & BOM Config',
      category: 'Build & Runtime',
      whenToUse: 'Giới hạn Direct Memory trong Docker và khóa version đồng bộ qua BOM.',
      usage: `java -XX:MaxRAMPercentage=75.0 -XX:MaxDirectMemorySize=256m -jar app.jar`,
      pitfall: 'Không đặt `-XX:MaxDirectMemorySize` dễ gây `OutOfMemoryError: Direct buffer memory`.',
    },
  ],
};
