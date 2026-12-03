export default {
  'software-engineering:dsa-patterns': [
    {
      name: 'Java Collections (ArrayDeque & HashMap)',
      category: 'Core Data Structures',
      whenToUse:
        'Dùng khi cài đặt Stack, Queue, BFS/DFS hoặc lookup O(1) trong phỏng vấn DSA và service Java hiệu năng cao.',
      usage: `Deque<Integer> stack = new ArrayDeque<>();
Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent(key, k -> new ArrayList<>()).add(val);
stack.push(10);`,
      pitfall:
        'Tránh dùng class Stack cũ (synchronized toàn bộ method gây chậm) hoặc LinkedList cho Queue vì tốn memory overhead mỗi node.',
    },
    {
      name: 'PriorityQueue & Comparator',
      category: 'Heap & Ordering',
      whenToUse:
        'Dùng cho bài toán Top-K, K-way Merge, Dijkstra hoặc lập lịch tác vụ theo độ ưu tiên trong O(log n).',
      usage: `PriorityQueue<int[]> minHeap = new PriorityQueue<>(
  Comparator.comparingInt(a -> a[1])
);
minHeap.offer(new int[] { nodeId, cost });
int[] best = minHeap.poll();`,
      pitfall:
        'Phép trừ `a - b` trong comparator có thể gây integer overflow với số âm lớn; luôn dùng `Integer.compare(a, b)` hoặc `Comparator.comparingInt`.',
    },
    {
      name: 'JUnit 5 @ParameterizedTest',
      category: 'Algorithm Testing',
      whenToUse:
        'Dùng để kiểm chứng nhanh solution DSA với nhiều edge case (mảng rỗng, 1 phần tử, trùng lặp, số âm) trước khi submit.',
      usage: `@ParameterizedTest
@CsvSource({ "'2,7,11,15', 9, '0,1'", "'3,3', 6, '0,1'" })
void testTwoSum(String nums, int target, String expected) {
  assertArrayEquals(parse(expected), solver.twoSum(parse(nums), target));
}`,
      pitfall:
        'Chỉ test happy path sẽ dễ trượt edge case như overflow, integer division với số âm hoặc đồ thị không liên thông.',
    },
  ],

  'software-engineering:os-concurrency': [
    {
      name: 'Java 21 Virtual Threads',
      category: 'Concurrency Runtime',
      whenToUse:
        'Dùng cho workload I/O-bound (gọi DB, HTTP downstream) cần xử lý hàng chục nghìn request đồng thời mà không tốn OS thread.',
      usage: `try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
  Future<String> user = executor.submit(() -> fetchUser(id));
  Future<String> orders = executor.submit(() -> fetchOrders(id));
  return combine(user.get(), orders.get());
}`,
      pitfall:
        'Pinning virtual thread vào carrier thread xảy ra nếu giữ `synchronized` block khi thực hiện blocking I/O (trên Java 21–23); ưu tiên `ReentrantLock`.',
    },
    {
      name: 'CompletableFuture & Timeout Guard',
      category: 'Async Composition',
      whenToUse:
        'Dùng khi cần fan-out/fan-in nhiều lời gọi bất đồng bộ song song với timeout và fallback rõ ràng.',
      usage: `CompletableFuture<Price> priceFuture = CompletableFuture
  .supplyAsync(() -> pricingClient.getPrice(sku), ioPool)
  .orTimeout(300, TimeUnit.MILLISECONDS)
  .exceptionally(ex -> Price.fallback(sku));`,
      pitfall:
        'Gọi `supplyAsync` không truyền custom `Executor` sẽ dùng `ForkJoinPool.commonPool()` dùng chung toàn JVM, dễ gây thread starvation.',
    },
    {
      name: 'jcmd Thread.print / jstack',
      category: 'OS & Thread Diagnostics',
      whenToUse:
        'Dùng để chụp thread dump trực tiếp trên server production khi service bị treo, CPU tăng vọt hoặc nghi ngờ deadlock.',
      usage: `jcmd 1 Thread.print -l > /tmp/threads.txt
grep -A 5 "Found one Java-level deadlock" /tmp/threads.txt
grep "java.lang.Thread.State: BLOCKED" /tmp/threads.txt | wc -l`,
      pitfall:
        'Chụp một snapshot đơn lẻ dễ đoán nhầm; nên lấy 3 thread dump cách nhau 5–10 giây để phân biệt thread đang bận thật với thread bị kẹt vĩnh viễn.',
    },
  ],

  'software-engineering:networking-http': [
    {
      name: 'curl (HTTP/2 & Timing Breakdown)',
      category: 'HTTP Diagnostics',
      whenToUse:
        'Dùng để đo chi tiết thời gian DNS, TCP connect, TLS handshake, TTFB và debug header/CORS từ terminal.',
      usage: `curl -sS -o /dev/null -w \\
  "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" \\
  --http2 https://api.example.com/health`,
      pitfall:
        'Quên `--connect-timeout` và `--max-time` trong script healthcheck khiến cron/worker bị treo vô thời hạn khi peer drop packet.',
    },
    {
      name: 'dig & openssl s_client',
      category: 'DNS & TLS Inspection',
      whenToUse:
        'Dùng khi debug lỗi DNS propagation, TTL record sai, hoặc kiểm tra chuỗi chứng chỉ TLS sắp hết hạn.',
      usage: `dig +short api.example.com A
dig +nocmd api.example.com ANY +noall +answer
openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null 2>/dev/null | openssl x509 -noout -dates`,
      pitfall:
        'Thiếu `-servername` (SNI) khi chạy `openssl s_client` sẽ nhận về chứng chỉ mặc định sai domain trên các server dùng virtual hosting.',
    },
    {
      name: 'Java HttpClient / Spring WebClient',
      category: 'Resilient HTTP Client',
      whenToUse:
        'Dùng cho giao tiếp service-to-service cần HTTP/2 connection pooling, connect timeout và read timeout tách bạch.',
      usage: `HttpClient client = HttpClient.newBuilder()
  .version(HttpClient.Version.HTTP_2)
  .connectTimeout(Duration.ofSeconds(2))
  .build();
HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build();`,
      pitfall:
        'Cấu hình `idleTimeout` của client lớn hơn `keepAliveTimeout` của server/ALB sẽ gây lỗi `Connection reset by peer` hoặc HTTP 502 ngẫu nhiên.',
    },
  ],

  'software-engineering:web-frontend-foundations': [
    {
      name: 'Lighthouse CI (lhci)',
      category: 'Core Web Vitals',
      whenToUse:
        'Dùng để tự động đo và chặn PR nếu làm suy giảm LCP, INP, CLS hoặc Accessibility score dưới ngưỡng cam kết.',
      usage: `npx @lhci/cli autorun \\
  --collect.url=http://localhost:4173/ \\
  --assert.assertions.largest-contentful-paint="['error', {'maxNumericValue': 2500}]" \\
  --assert.assertions.cumulative-layout-shift="['error', {'maxNumericValue': 0.1}]"`,
      pitfall:
        'Chạy Lighthouse trên dev server (`vite dev`) cho kết quả sai lệch hoàn toàn vì chưa bundle/minify; luôn đo trên production build.',
    },
    {
      name: 'Content-Security-Policy (CSP) Header',
      category: 'Browser Security',
      whenToUse:
        'Dùng tại Nginx, CDN hoặc backend middleware để chặn inline script độc hại và giảm thiểu rủi ro XSS.',
      usage: `Content-Security-Policy: default-src 'self';
  script-src 'self' 'nonce-rAnd0m123';
  style-src 'self' 'unsafe-inline';
  object-src 'none'; base-uri 'self';`,
      pitfall:
        'Thêm `unsafe-inline` hoặc `*` vào `script-src` vô hiệu hóa phần lớn tác dụng chống XSS của CSP; hãy test trước bằng `Content-Security-Policy-Report-Only`.',
    },
    {
      name: 'web-vitals & IntersectionObserver',
      category: 'RUM & Lazy Rendering',
      whenToUse:
        'Dùng để thu thập Real User Monitoring (LCP, INP, CLS) từ trình duyệt người dùng thật và trì hoãn tải ảnh/component ngoài viewport.',
      usage: `import { onLCP, onINP, onCLS } from 'web-vitals';
onLCP((metric) => sendToAnalytics('/rum', metric));
onINP((metric) => sendToAnalytics('/rum', metric));
onCLS((metric) => sendToAnalytics('/rum', metric));`,
      pitfall:
        'Gắn `loading="lazy"` hoặc `IntersectionObserver` cho ảnh hero (LCP element) làm trì hoãn fetch ảnh và kéo tụt điểm LCP.',
    },
  ],

  'software-engineering:clean-code-patterns': [
    {
      name: 'Java Record & Sealed Interface',
      category: 'Domain Modeling',
      whenToUse:
        'Dùng để biểu diễn Value Object bất biến và giới hạn tập trạng thái/kết quả hợp lệ (Algebraic Data Types) với pattern matching.',
      usage: `sealed interface PaymentResult permits Paid, Declined, Pending {}
record Paid(String txId, long amount) implements PaymentResult {}
record Declined(String reason) implements PaymentResult {}
record Pending(String checkUrl) implements PaymentResult {}`,
      pitfall:
        'Thêm nhánh `default` vào `switch` trên `sealed interface` sẽ làm mất cảnh báo compile-time khi đồng nghiệp bổ sung variant mới.',
    },
    {
      name: 'Spring Constructor Injection + Strategy Map',
      category: 'SOLID & Design Patterns',
      whenToUse:
        'Dùng để loại bỏ chuỗi `if/else` dài khi chọn thuật toán theo loại (payment, notification, pricing) theo đúng Open/Closed Principle.',
      usage: `@Service
public class PaymentRouter {
  private final Map<String, PaymentStrategy> strategies;
  public PaymentRouter(Map<String, PaymentStrategy> strategies) { this.strategies = strategies; }
  public Receipt pay(String method, Order o) { return strategies.get(method).charge(o); }
}`,
      pitfall:
        'Quên kiểm tra `null` khi lookup từ `Map` hoặc đặt bean name không khớp enum/config sẽ ném `NullPointerException` lúc runtime.',
    },
    {
      name: 'ArchUnit',
      category: 'Architecture Guardrails',
      whenToUse:
        'Dùng để viết unit test kiểm tra tự động ranh giới tầng (domain không import controller/JPA) và ngăn cyclic dependency.',
      usage: `@ArchTest
static final ArchRule domain_must_not_depend_on_infra =
  noClasses().that().resideInAPackage("..domain..")
    .should().dependOnClassesThat().resideInAnyPackage("..infra..", "..web..");`,
      pitfall:
        'Áp dụng rule quá cứng cho utility/DTO dùng chung ngay từ đầu dễ khiến team đi vòng bằng reflection hoặc duplicate code.',
    },
  ],

  'software-engineering:engineering-craft': [
    {
      name: 'git bisect',
      category: 'Systematic Debugging',
      whenToUse:
        'Dùng để truy tìm chính xác commit gây ra regression bug trong lịch sử hàng trăm commit chỉ với O(log N) bước.',
      usage: `git bisect start
git bisect bad HEAD
git bisect good v1.4.0
git bisect run ./gradlew test --tests OrderPricingTest`,
      pitfall:
        'Chạy `git bisect run` với script test không tự reset trạng thái/DB giữa các lần checkout sẽ cho kết quả skip hoặc báo sai commit.',
    },
    {
      name: 'Testcontainers (JUnit 5)',
      category: 'Integration Testing',
      whenToUse:
        'Dùng để chạy integration test với PostgreSQL, Redis hoặc Kafka thật trong Docker thay vì dùng in-memory mock như H2.',
      usage: `@Container
static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");
@DynamicPropertySource
static void props(DynamicPropertyRegistry r) {
  r.add("spring.datasource.url", pg::getJdbcUrl);
}`,
      pitfall:
        'Khởi tạo container mới cho từng test class thay vì dùng `static` shared container hoặc Reuse mode sẽ làm CI suite chậm gấp nhiều lần.',
    },
    {
      name: 'SLF4J MDC Structured Logging',
      category: 'Observability',
      whenToUse:
        'Dùng để tự động đính kèm `traceId`, `userId`, `orderId` vào mọi dòng log phát sinh trong cùng một HTTP request.',
      usage: `try {
  MDC.put("traceId", traceId);
  log.info("Order checkout started orderId={}", orderId);
} finally {
  MDC.clear();
}`,
      pitfall:
        'Quên gọi `MDC.clear()` trong block `finally` trên thread pool sẽ làm `traceId` của request trước bị rò rỉ sang request sau.',
    },
  ],

  'software-engineering:dsa-arrays-hashing-two-pointers': [
    {
      name: 'HashMap Frequency & Canonical Key',
      category: 'Hashing Pattern',
      whenToUse:
        'Dùng để đếm tần suất, kiểm tra Two Sum hoặc nhóm các chuỗi đồng dạng (Group Anagrams) trong O(n).',
      usage: `Map<String, List<String>> groups = new HashMap<>();
for (String s : strs) {
  char[] chars = s.toCharArray();
  Arrays.sort(chars);
  groups.computeIfAbsent(new String(chars), k -> new ArrayList<>()).add(s);
}`,
      pitfall:
        'Dùng `int[]` làm key trực tiếp trong `HashMap` sẽ so sánh theo reference chứ không theo nội dung; hãy encode thành `String` hoặc `List<Integer>`.',
    },
    {
      name: 'Opposite-Direction Two Pointers',
      category: 'Two Pointers',
      whenToUse:
        'Dùng trên mảng đã sort hoặc bài toán đối xứng (3Sum, Container With Most Water, Valid Palindrome) để hạ từ O(n²) xuống O(n).',
      usage: `Arrays.sort(nums);
for (int l = 0, r = nums.length - 1; l < r; ) {
  int sum = nums[l] + nums[r];
  if (sum == target) return new int[] { l, r };
  if (sum < target) l++; else r--;
}`,
      pitfall:
        'Trong bài toán 3Sum, quên bỏ qua phần tử trùng (`while (l < r && nums[l] == nums[l - 1]) l++`) sẽ sinh ra bộ ba trùng lặp.',
    },
    {
      name: 'Prefix Sum + HashMap',
      category: 'Subarray Sum Pattern',
      whenToUse:
        'Dùng để đếm số subarray có tổng bằng `k` (kể cả khi mảng chứa số âm, nơi Sliding Window không áp dụng được).',
      usage: `Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1));
int sum = 0, count = 0;
for (int x : nums) {
  sum += x; count += seen.getOrDefault(sum - k, 0);
  seen.merge(sum, 1, Integer::sum);
}`,
      pitfall:
        'Quên khởi tạo `seen.put(0, 1)` trước vòng lặp sẽ bỏ sót các subarray hợp lệ bắt đầu ngay từ index 0.',
    },
  ],

  'software-engineering:dsa-sliding-window-stack-bsearch': [
    {
      name: 'Variable Sliding Window',
      category: 'Window Pattern',
      whenToUse:
        'Dùng khi tìm chuỗi con/mảng con liên tiếp dài nhất hoặc ngắn nhất thỏa điều kiện đơn điệu (không có số âm nếu xét tổng).',
      usage: `int left = 0, best = 0;
for (int right = 0; right < s.length(); right++) {
  add(s.charAt(right));
  while (!isValid()) remove(s.charAt(left++));
  best = Math.max(best, right - left + 1);
}`,
      pitfall:
        'Áp dụng Sliding Window cho bài toán tổng subarray có chứa số âm là sai vì việc thu hẹp `left` không đảm bảo tổng giảm đơn điệu.',
    },
    {
      name: 'Monotonic Stack (ArrayDeque)',
      category: 'Stack Pattern',
      whenToUse:
        'Dùng cho bài toán Next Greater Element, Daily Temperatures, hoặc Largest Rectangle in Histogram trong O(n).',
      usage: `Deque<Integer> st = new ArrayDeque<>();
for (int i = 0; i < temps.length; i++) {
  while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
    int idx = st.pop(); ans[idx] = i - idx;
  }
  st.push(i); }`,
      pitfall:
        'Lưu giá trị thay vì lưu index vào stack khiến bạn không tính được khoảng cách `(i - idx)` hoặc chiều rộng hình chữ nhật.',
    },
    {
      name: 'Binary Search on Answer Space',
      category: 'Parametric Search',
      whenToUse:
        'Dùng khi đề hỏi "giá trị nhỏ nhất/lớn nhất khả thi" (Koko Eating Bananas, Capacity To Ship Packages) và có hàm `feasible(mid)` đơn điệu.',
      usage: `long lo = 1, hi = maxBound;
while (lo < hi) {
  long mid = lo + (hi - lo) / 2;
  if (feasible(mid)) hi = mid; else lo = mid + 1;
}
return lo;`,
      pitfall:
        'Viết `(lo + hi) / 2` có thể gây integer overflow khi `lo + hi > Integer.MAX_VALUE`, hoặc đặt `lo = mid` với `mid = (lo + hi)/2` gây lặp vô hạn.',
    },
  ],

  'software-engineering:dsa-trees-graphs-bfs-dfs': [
    {
      name: 'BFS Shortest Path & Grid Traversal',
      category: 'Graph BFS',
      whenToUse:
        'Dùng khi tìm đường đi ngắn nhất trên đồ thị không trọng số hoặc lưới 2D (Rotting Oranges, Word Ladder, Shortest Path in Binary Matrix).',
      usage: `Queue<int[]> q = new ArrayDeque<>();
q.offer(new int[] { sr, sc }); visited[sr][sc] = true;
while (!q.isEmpty()) {
  int[] cur = q.poll();
  for (int[] d : DIRS) { /* check bounds, mark visited BEFORE offer */ }
}`,
      pitfall:
        'Đánh dấu `visited` lúc `poll()` thay vì ngay trước khi `offer()` sẽ khiến cùng một ô bị đẩy vào queue nhiều lần, gây TLE/MLE.',
    },
    {
      name: "Kahn's Algorithm (Topological Sort)",
      category: 'DAG & Cycle Detection',
      whenToUse:
        'Dùng để sắp xếp thứ tự phụ thuộc (Course Schedule, build pipeline) và phát hiện cycle trong đồ thị có hướng.',
      usage: `Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (inDegree[i] == 0) q.offer(i);
while (!q.isEmpty()) {
  int u = q.poll(); processed++;
  for (int v : adj.get(u)) if (--inDegree[v] == 0) q.offer(v);
}`,
      pitfall:
        'Quên kiểm tra `processed == n` sau vòng lặp sẽ bỏ qua việc phát hiện chu trình (cycle) trên các node có `inDegree > 0`.',
    },
    {
      name: 'Bottom-Up Tree DFS',
      category: 'Tree Recursion',
      whenToUse:
        'Dùng để tính chiều cao, kiểm tra Balanced Tree, Diameter of Binary Tree hoặc Lowest Common Ancestor trong một lần duyệt O(n).',
      usage: `int height(TreeNode node) {
  if (node == null) return 0;
  int lh = height(node.left), rh = height(node.right);
  if (lh == -1 || rh == -1 || Math.abs(lh - rh) > 1) return -1;
  return 1 + Math.max(lh, rh);
}`,
      pitfall:
        'Gọi `height()` lặp lại từ mỗi node theo kiểu top-down biến độ phức tạp từ O(n) thành O(n²) với cây lệch.',
    },
  ],

  'software-engineering:dsa-heap-intervals-dp': [
    {
      name: 'Bounded Top-K Min-Heap',
      category: 'Heap Pattern',
      whenToUse:
        'Dùng để tìm K phần tử lớn nhất hoặc K điểm gần nhất trong luồng dữ liệu lớn với bộ nhớ O(K) thay vì sort toàn bộ O(n log n).',
      usage: `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : nums) {
  pq.offer(x);
  if (pq.size() > k) pq.poll();
}
return pq.peek();`,
      pitfall:
        'Nhầm giữa Min-Heap và Max-Heap: để giữ lại Top-K lớn nhất cần dùng **Min-Heap** kích thước K để loại phần tử nhỏ nhất.',
    },
    {
      name: 'Sort & Merge Intervals',
      category: 'Interval Pattern',
      whenToUse:
        'Dùng cho các bài toán gộp lịch, phát hiện xung đột lịch họp hoặc đếm số phòng họp tối thiểu (Meeting Rooms II).',
      usage: `Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
List<int[]> merged = new ArrayList<>();
for (int[] cur : intervals) {
  if (merged.isEmpty() || merged.getLast()[1] < cur[0]) merged.add(cur);
  else merged.getLast()[1] = Math.max(merged.getLast()[1], cur[1]);
}`,
      pitfall:
        'Ghi đè `end = cur[1]` thay vì `Math.max(last[1], cur[1])` làm sai kết quả khi interval sau nằm gọn bên trong interval trước.',
    },
    {
      name: '1D Rolling-Array Bottom-Up DP',
      category: 'Dynamic Programming',
      whenToUse:
        'Dùng cho Unbounded/0-1 Knapsack, Coin Change hoặc House Robber để tối ưu không gian bộ nhớ từ O(n·W) xuống O(W).',
      usage: `int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);
dp[0] = 0;
for (int coin : coins) {
  for (int a = coin; a <= amount; a++) dp[a] = Math.min(dp[a], dp[a - coin] + 1);
}`,
      pitfall:
        'Với 0-1 Knapsack (mỗi item dùng tối đa 1 lần) phải duyệt ngược `for (int w = W; w >= weight; w--)`; duyệt xuôi sẽ biến thành Unbounded Knapsack.',
    },
  ],

  'software-engineering:linux-docker-containers': [
    {
      name: 'Multi-Stage Dockerfile (Exec Form)',
      category: 'Container Packaging',
      whenToUse:
        'Dùng để tách build-time toolchain khỏi runtime image, giảm dung lượng image, thu hẹp bề mặt tấn công và nhận đúng SIGTERM.',
      usage: `FROM eclipse-temurin:21-jdk-alpine AS build
COPY . /app
RUN cd /app && ./mvnw -q package -DskipTests
FROM eclipse-temurin:21-jre-alpine
COPY --from=build /app/target/app.jar /app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]`,
      pitfall:
        'Viết `ENTRYPOINT java -jar app.jar` (shell form) khiến `/bin/sh` giữ PID 1 và không chuyển tiếp SIGTERM tới JVM, làm pod bị `SIGKILL` sau timeout.',
    },
    {
      name: 'JVM Container-Aware Memory Flags',
      category: 'Cgroups & JVM Tuning',
      whenToUse:
        'Dùng khi chạy Java service trong container có memory limit để chừa phần RAM cho Metaspace, Thread Stack và Direct Memory.',
      usage: `ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0 \\
  -XX:InitialRAMPercentage=50.0 \\
  -XX:+ExitOnOutOfMemoryError"`,
      pitfall:
        'Đặt `-Xmx` bằng 100% container memory limit sẽ khiến kernel Linux bắn `OOMKilled` (exit code 137) do off-heap memory vượt trần cgroup.',
    },
    {
      name: 'ss, ps & docker stats',
      category: 'Linux Triage CLI',
      whenToUse:
        'Dùng khi debug port bị chiếm, số lượng socket TIME_WAIT/CLOSE_WAIT tăng cao hoặc container ăn RAM/CPU bất thường.',
      usage: `ss -tulpn | grep 8080
ps -eo pid,ppid,stat,rss,comm --sort=-rss | head -n 10
docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}"`,
      pitfall:
        'Chỉ nhìn `free -m` trên host hoặc `Xmx` trong JVM mà bỏ qua `RES` (RSS) và page cache khiến chẩn đoán sai nguyên nhân OOM.',
    },
  ],

  'software-engineering:database-schema-modeling': [
    {
      name: 'Flyway Versioned Migrations',
      category: 'Schema Evolution',
      whenToUse:
        'Dùng để quản lý thay đổi schema có kiểm soát theo thứ tự phiên bản và thực hiện Expand-and-Contract zero-downtime.',
      usage: `-- V2026_05__add_user_status_expand.sql
ALTER TABLE users ADD COLUMN status VARCHAR(32);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_status
  ON users (status) WHERE deleted_at IS NULL;`,
      pitfall:
        'Chạy `CREATE INDEX` (không có `CONCURRENTLY`) hoặc `ALTER TABLE ... NOT NULL DEFAULT` trên bảng lớn ở PostgreSQL cũ có thể giữ `ACCESS EXCLUSIVE` lock gây downtime.',
    },
    {
      name: 'PostgreSQL Partial & Composite Index',
      category: 'Indexing Strategy',
      whenToUse:
        'Dùng khi bảng có soft delete (`deleted_at`) hoặc query chỉ lọc một tập trạng thái nhỏ (ví dụ `status = PENDING`).',
      usage: `CREATE INDEX CONCURRENTLY idx_orders_pending_user
  ON orders (user_id, created_at DESC)
  WHERE status = 'PENDING' AND deleted_at IS NULL;`,
      pitfall:
        'Đặt sai thứ tự cột trong composite index (Equality trước, Range/Sort sau) khiến index không phục vụ được điều kiện lọc chính.',
    },
    {
      name: 'UUIDv7 & PostgreSQL JSONB GIN',
      category: 'Key & Hybrid Modeling',
      whenToUse:
        'Dùng UUIDv7 cho khóa chính phân tán thân thiện B-Tree (sortable theo thời gian) và JSONB cho metadata linh hoạt cần tìm kiếm.',
      usage: `CREATE TABLE events (
  id UUID PRIMARY KEY, -- UUIDv7 sinh từ application
  payload JSONB NOT NULL
);
CREATE INDEX idx_events_payload ON events USING GIN (payload jsonb_path_ops);`,
      pitfall:
        'Dùng UUIDv4 ngẫu nhiên làm clustered/B-Tree PK trên bảng hàng chục triệu dòng gây B-Tree page split và tụt hiệu năng ghi nặng.',
    },
  ],

  'software-engineering:behavioral-star-communication': [
    {
      name: 'STAR Story Matrix (Quantified)',
      category: 'Interview Framework',
      whenToUse:
        'Dùng để chuẩn bị 6–8 câu chuyện thực chiến (conflict, outage, trade-off, mentorship) có số liệu đo lường trước khi phỏng vấn.',
      usage: `## Story: Giảm p99 checkout từ 1.8s -> 240ms
- Situation: Flash sale gây DB connection pool cạn kiệt (5% lỗi 504).
- Task: Xử lý bottleneck trong 48h không thay đổi schema lớn.
- Action: Bật read-through Redis cache + giảm N+1 query bằng JOIN FETCH.
- Result: p99 giảm 86%, 0 downtime trong đợt sale 40k RPM.`,
      pitfall:
        'Kể dài dòng phần Situation/Task nhưng nói "chúng tôi" ở phần Action khiến interviewer không đánh giá được đóng góp cá nhân của bạn.',
    },
    {
      name: 'ADR (Architecture Decision Record)',
      category: 'Technical Alignment',
      whenToUse:
        'Dùng khi cần chốt một quyết định kiến trúc quan trọng (chọn DB, message broker, auth flow) và lưu lại lý do cho team sau này.',
      usage: `# ADR-012: Dùng Outbox Pattern thay vì Dual-Write
- Status: Accepted
- Context: Publish Kafka sau DB commit từng làm mất 0.2% event khi broker chập chờn.
- Decision: Ghi event vào bảng outbox trong cùng DB transaction + Debezium CDC.
- Consequences: Đảm bảo at-least-once; consumer phải idempotent.`,
      pitfall:
        'Viết ADR chỉ liệt kê giải pháp được chọn mà bỏ qua "Alternatives Considered" và "Consequences" (nhược điểm chấp nhận đánh đổi).',
    },
    {
      name: 'RFC (Request for Comments)',
      category: 'Cross-Team Communication',
      whenToUse:
        'Dùng ở level Middle/Senior khi đề xuất thay đổi ảnh hưởng nhiều team để lấy phản hồi sớm trước khi viết code.',
      usage: `# RFC-04: Chuẩn hóa Idempotency-Key cho Payment API
- Problem: Retry từ mobile client gây double-charge khi mạng yếu.
- Non-Goals: Không áp dụng cho các endpoint GET read-only.
- Rollout: Bật header optional 2 tuần -> log metric -> enforce bắt buộc.`,
      pitfall:
        'Gửi RFC mà thiếu mục Non-Goals và Rollback Plan khiến cuộc họp review lan man sang các bài toán ngoài phạm vi.',
    },
  ],

  'software-engineering:kubernetes-orchestration-production': [
    {
      name: 'Startup, Readiness & Liveness Probes',
      category: 'Pod Health Gating',
      whenToUse:
        'Dùng để tách biệt thời điểm app khởi động xong (`startupProbe`), sẵn sàng nhận traffic (`readinessProbe`) và cần restart (`livenessProbe`).',
      usage: `readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  failureThreshold: 3`,
      pitfall:
        'Cho `livenessProbe` gọi kiểm tra downstream PostgreSQL/Redis sẽ khiến Kubernetes restart hàng loạt pod (CrashLoop) khi DB chập chờn.',
    },
    {
      name: 'Graceful Shutdown & PodDisruptionBudget',
      category: 'Zero-Downtime Rollout',
      whenToUse:
        'Dùng để đảm bảo rolling update hoặc node drain không cắt ngang in-flight request và không trả về 502 Bad Gateway.',
      usage: `spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      lifecycle:
        preStop: { exec: { command: ["sh", "-c", "sleep 10"] } }`,
      pitfall:
        'Thiếu `preStop` sleep khiến kube-proxy/Ingress chưa kịp gỡ endpoint pod khỏi Service trước khi app đóng port, gây 502 cho request mới tới.',
    },
    {
      name: 'kubectl Diagnostics & Resource Limits',
      category: 'K8s Production Triage',
      whenToUse:
        'Dùng để kiểm tra sự kiện pod bị `OOMKilled`, `CrashLoopBackOff` hoặc đo mức tiêu thụ CPU/Memory thực tế so với requests/limits.',
      usage: `kubectl describe pod api-7d9f -n prod | grep -A 8 "Last State"
kubectl logs api-7d9f -n prod --previous --tail=100
kubectl top pods -n prod --sort-by=memory`,
      pitfall:
        'Đặt CPU `limits` quá chặt trên service đa luồng (như JVM) gây Linux CFS throttling làm p99 latency tăng vọt dù CPU trung bình dưới 40%.',
    },
  ],

  'software-engineering:performance-testing-profiling': [
    {
      name: 'Grafana k6 Load Testing',
      category: 'Load & Stress Testing',
      whenToUse:
        'Dùng để giả lập spike traffic, soak test phát hiện memory leak và kiểm tra SLA p95/p99 trước các đợt flash sale.',
      usage: `export const options = {
  stages: [{ duration: '1m', target: 200 }, { duration: '3m', target: 200 }],
  thresholds: { http_req_duration: ['p(99)<300'], http_req_failed: ['rate<0.01'] },
};
export default () => { http.get('https://staging.example.com/api/orders'); };`,
      pitfall:
        'Chạy load test với một payload tĩnh (cùng 1 `userId`) gây cache hit 100% ảo, che giấu hoàn toàn bottleneck trên DB ở production.',
    },
    {
      name: 'async-profiler & JDK Flight Recorder (JFR)',
      category: 'Production Profiling',
      whenToUse:
        'Dùng để tạo Flame Graph tìm hotspot CPU, lock contention hoặc allocation rate với overhead < 1–2% ngay trên production.',
      usage: `jcmd 1 JFR.start name=prod duration=60s settings=profile filename=/tmp/rec.jfr
asprof -d 30 -e cpu -f /tmp/cpu-flamegraph.html 1
asprof -d 30 -e alloc -f /tmp/alloc-flamegraph.html 1`,
      pitfall:
        'Dùng profiler chạy trên Java profiler truyền thống (safepoint-biased) dễ báo sai hàm gây tốn CPU; ưu tiên `async-profiler` hoặc JFR.',
    },
    {
      name: 'jcmd GC.heap_dump & Eclipse MAT',
      category: 'Memory Leak Analysis',
      whenToUse:
        'Dùng khi biểu đồ heap có dạng răng cưa không hạ đáy sau Full GC để tìm chính xác object và GC Root đang giữ bộ nhớ.',
      usage: `jcmd 1 GC.heap_dump /tmp/heap.hprof
# Mở /tmp/heap.hprof bằng Eclipse MAT -> Dominator Tree & Path to GC Roots
jstat -gcutil 1 2000 5`,
      pitfall:
        'Chạy `GC.heap_dump` trực tiếp trên pod đang nhận traffic lớn sẽ gây Stop-The-World pause nhiều giây; nên tách pod ra khỏi Service (drain) trước.',
    },
  ],

  'software-engineering:dsa-linkedlist-trie-backtracking-uf': [
    {
      name: 'Doubly Linked List + HashMap (LRU Cache)',
      category: 'O(1) Cache Structure',
      whenToUse:
        'Dùng khi cần thiết kế LRU Cache hoặc LFU Cache với thao tác `get` và `put` đều đạt O(1) worst-case.',
      usage: `// Sentinel head <-> tail giúp tránh null-check ở 2 đầu
void moveToHead(Node node) {
  remove(node);
  addAfter(head, node);
}`,
      pitfall:
        'Không dùng 2 sentinel node (`head`, `tail`) giả sẽ sinh hàng loạt nhánh `if (node == head)` dễ sai khi list chỉ còn 0 hoặc 1 phần tử.',
    },
    {
      name: 'Trie (Prefix Tree)',
      category: 'String & Autocomplete',
      whenToUse:
        'Dùng cho autocomplete, spell checker, IP routing (Longest Prefix Match) hoặc Word Search II với độ phức tạp O(L) theo độ dài từ.',
      usage: `class TrieNode {
  TrieNode[] children = new TrieNode[26];
  boolean isEnd;
}
// insert(word): duyệt từng char c, tạo node mới tại c - 'a' nếu null`,
      pitfall:
        'Dùng `TrieNode[26]` cho bộ ký tự Unicode hoặc chuỗi URL có nhiều ký tự đặc biệt sẽ gây lãng phí bộ nhớ lớn; hãy chuyển sang `HashMap<Character, TrieNode>`.',
    },
    {
      name: 'Union-Find (Path Compression + Rank)',
      category: 'Disjoint Set Union',
      whenToUse:
        'Dùng để kiểm tra kết nối động giữa các thành phần, đếm số thành phần liên thông hoặc thuật toán Kruskal tìm Minimum Spanning Tree.',
      usage: `int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
boolean union(int a, int b) {
  int ra = find(a), rb = find(b);
  if (ra == rb) return false;
  if (rank[ra] < rank[rb]) parent[ra] = rb; else parent[rb] = ra;
  return true; }`,
      pitfall:
        'Thiếu Path Compression hoặc Union by Rank/Size có thể làm cây thoái hóa thành đường thẳng O(n) trên đồ thị dày đặc.',
    },
  ],

  'software-engineering:sre-incident-management-postmortem': [
    {
      name: 'Prometheus Multi-Window Burn-Rate Alerts',
      category: 'SLO & Alerting',
      whenToUse:
        'Dùng để phát hiện sớm sự cố đang đốt Error Budget nhanh (ví dụ SLO 99.9%) thay vì đặt ngưỡng CPU > 80% gây alert fatigue.',
      usage: `- alert: HighErrorBudgetBurn
  expr: |
    (sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) > (14.4 * 0.001)
    and
    (sum(rate(http_requests_total{status=~"5.."}[1h])) / sum(rate(http_requests_total[1h]))) > (14.4 * 0.001)
  labels: { severity: sev1 }`,
      pitfall:
        'Chỉ cảnh báo trên window 5m đơn lẻ dễ bắn page giả khi có spike 1–2 request lỗi lúc traffic thấp; kết hợp long + short window giúp lọc nhiễu.',
    },
    {
      name: 'Incident Command Runbook (IC / Ops / Comms)',
      category: 'Incident Response',
      whenToUse:
        'Dùng ngay khi kích hoạt sự cố SEV1/SEV2 để tách biệt người điều phối (IC), người sửa kỹ thuật (Ops) và người cập nhật stakeholder (Comms).',
      usage: `# Incident Channel: #inc-2026-1017-checkout-502
- IC: @minh.tran | Ops: @lan.nguyen | Comms: @duc.le
- Impact: 18% checkout requests failing with HTTP 502 (Region ap-southeast-1)
- Mitigation First: Rollback release v2.18.4 -> v2.18.3 BEFORE root-cause deep dive
- Next Status Update: every 15 minutes`,
      pitfall:
        'Đào sâu tìm root cause ngay trong lúc production đang cháy thay vì rollback/failover để khôi phục dịch vụ trước sẽ kéo dài MTTR.',
    },
    {
      name: 'Blameless Postmortem & 5 Whys Template',
      category: 'Postmortem Governance',
      whenToUse:
        'Dùng trong vòng 48 giờ sau sự cố SEV1/SEV2 để rút ra lỗ hổng hệ thống/quy trình và cam kết Action Items có SLA cụ thể.',
      usage: `# Postmortem: INC-2026-1017
- Root Cause (5 Whys): Thiếu readiness probe check pool warmup -> rollback chậm.
- Action Items:
  1. [P0][Owner: @lan][SLA: 7d] Thêm startupProbe & automated canary rollback.
  2. [P1][Owner: @minh][SLA: 14d] Bổ sung k6 spike test vào release gate.`,
      pitfall:
        'Kết luận nguyên nhân là "do kỹ sư A deploy nhầm" thay vì hỏi vì sao hệ thống cho phép một thao tác đơn lẻ gây sập production.',
    },
  ],
}
