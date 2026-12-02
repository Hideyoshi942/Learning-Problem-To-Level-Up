export default {
  slug: 'java-concurrency-jmm-deep-dive',
  order: 59,
  title: 'Java Concurrency, JMM & Multithreading Deep Dive',
  emoji: '🧵',
  description:
    'Java Memory Model (JMM) & Happens-Before, volatile vs synchronized vs CAS/LongAdder, StampedLock, tinh chỉnh ThreadPoolExecutor, bẫy CompletableFuture và Structured Concurrency.',
  project: {
    name: 'High-Contention Telemetry & Async Orchestrator',
    desc: 'Xây dựng bộ đếm hiệu năng cao với LongAdder/StampedLock và điều phối tác vụ song song không deadlock bằng ThreadPoolExecutor & StructuredTaskScope.',
  },
  problems: [
    'Thread A cập nhật cờ `running = false` nhưng Thread B chạy vòng lặp vô tận không bao giờ thấy giá trị mới do CPU cache reordering.',
    'Dùng `Executors.newFixedThreadPool` với `LinkedBlockingQueue` không giới hạn làm OOM khi traffic tăng đột biến.',
    'Đặt blocking I/O trong `CompletableFuture.supplyAsync()` không truyền Executor riêng làm nghẽn toàn bộ `ForkJoinPool.commonPool()`.',
  ],
  concepts: [
    {
      name: 'Java Memory Model (JMM) & Happens-Before',
      icon: '🧠',
      explain:
        'CPU hiện đại có L1/L2 cache riêng từng core và cho phép instruction reordering. JMM định nghĩa quy tắc Happens-Before: nếu hành động A happens-before B (qua `volatile` write->read, `synchronized` unlock->lock, `Thread.start()`), mọi thay đổi bộ nhớ ở A chắc chắn hiển thị với B.',
      tip: 'Double-Checked Locking Singleton bắt buộc phải khai báo biến `private static volatile Instance` để tránh đọc phải object khởi tạo dở.',
      example: `private static volatile boolean running = true;
// Thread A ghi running = false -> Thread B thấy ngay lập tức nhờ happens-before`,
    },
    {
      name: 'volatile vs synchronized vs Lock-Free CAS / LongAdder',
      icon: '⚛️',
      explain:
        '`volatile` chỉ đảm bảo visibility + ordering, KHÔNG đảm bảo atomicity cho `count++`. `AtomicLong` dùng CAS (Compare-And-Swap) nhanh khi ít xung đột. Khi contention cực cao (nhiều thread cùng tăng 1 bộ đếm), `LongAdder` tách thành nhiều cell giảm xung đột cache-line.',
      tip: 'Dùng `LongAdder` cho metrics/counters high-throughput; dùng `AtomicLong` khi cần đọc chính xác từng bước hoặc `compareAndSet`.',
      example: `private final LongAdder requestCounter = new LongAdder();
public void onRequest() { requestCounter.increment(); }`,
    },
    {
      name: 'ReentrantReadWriteLock vs StampedLock (Optimistic Read)',
      icon: '🔐',
      explain:
        '`ReentrantReadWriteLock` cho phép nhiều reader đọc song song nhưng vẫn phải cập nhật atomic reader count (tốn cache coherency). `StampedLock` bổ sung `tryOptimisticRead()` không khóa, chỉ kiểm tra `validate(stamp)` sau khi đọc — nhanh hơn nhiều cho workload 99% đọc.',
      tip: 'Cẩn thận: `StampedLock` KHÔNG hỗ trợ reentrant (tái nhập), gọi lock 2 lần trên cùng 1 thread sẽ tự deadlock.',
      example: `long stamp = lock.tryOptimisticRead();
double curX = x, curY = y;
if (!lock.validate(stamp)) { /* fallback sang readLock() */ }`,
    },
    {
      name: 'Tinh chỉnh ThreadPoolExecutor (Core, Queue, Max, Rejection)',
      icon: '⚙️',
      explain:
        'Thứ tự nhận task của `ThreadPoolExecutor`: (1) Nếu `active < corePoolSize` -> tạo thread mới; (2) Nếu đủ core -> đẩy vào `workQueue`; (3) Nếu queue ĐẦY và `active < maxPoolSize` -> tạo thêm extra thread; (4) Nếu cả max đầy -> chạy `RejectedExecutionHandler` (như `CallerRunsPolicy`).',
      tip: 'Nếu dùng unbounded queue (`newLinkedBlockingQueue()`), `maxPoolSize` bị vô hiệu hóa hoàn toàn! Luôn dùng bounded queue.',
      example: `new ThreadPoolExecutor(8, 16, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(200), new ThreadPoolExecutor.CallerRunsPolicy());`,
    },
    {
      name: 'Bẫy CompletableFuture & CommonPool',
      icon: '🕸️',
      explain:
        'Mặc định `CompletableFuture.supplyAsync(fn)` dùng `ForkJoinPool.commonPool()` (số thread = CPU cores - 1), vốn thiết kế cho CPU-bound. Nếu gọi DB/HTTP blocking bên trong mà không truyền custom Executor, toàn bộ ứng dụng có thể bị starvation.',
      tip: 'Luôn truyền Executor riêng (ví dụ Virtual Thread executor hoặc IO pool) vào `supplyAsync(fn, ioExecutor)` và gắn `.orTimeout()`.',
      example: `CompletableFuture.supplyAsync(() -> callPaymentApi(), ioExecutor)
    .orTimeout(2, TimeUnit.SECONDS);`,
    },
    {
      name: 'Structured Concurrency & ScopedValue (Java 21+)',
      icon: '🏗️',
      explain:
        '`StructuredTaskScope` đảm bảo vòng đời của các subtask gắn chặt với block `try-with-resources`, tự động cancel các nhánh còn lại khi 1 nhánh lỗi. `ScopedValue` thay thế `ThreadLocal` cho Virtual Threads với chi phí bộ nhớ cực thấp và bất biến.',
      tip: 'Tránh dùng `ThreadLocal` nặng với hàng triệu Virtual Threads vì dễ gây rò rỉ/phình RAM.',
      example: `static final ScopedValue<String> TRACE_ID = ScopedValue.newInstance();
ScopedValue.where(TRACE_ID, "req-99").run(() -> handleRequest());`,
    },
  ],
  diagram: {
    title: 'Luồng Tiếp Nhận Task của ThreadPoolExecutor',
    caption: 'Thứ tự ưu tiên: Core Threads -> Bounded Queue -> Extra Threads -> Rejection Policy',
    nodes: [
      { id: 'sub', label: 'execute(task)', desc: 'Task mới gửi vào Pool', layer: 'input' },
      { id: 'core', label: 'Core Pool (< coreSize)', desc: 'Tạo Core Thread chạy ngay', layer: 'stage1' },
      { id: 'q', label: 'Bounded WorkQueue', desc: 'Xếp hàng chờ nếu core bận', layer: 'stage2' },
      { id: 'max', label: 'Extra Threads (< maxSize)', desc: 'Tạo thêm thread khi queue đầy', layer: 'stage3' },
      { id: 'rej', label: 'RejectedExecutionHandler', desc: 'Abort / CallerRunsPolicy', layer: 'reject' },
    ],
    flows: [
      ['sub', 'core', 'threads < core'],
      ['core', 'q', 'core đầy -> vào Queue'],
      ['q', 'max', 'Queue đầy & < max'],
      ['max', 'rej', 'Queue & max đều đầy'],
    ],
  },
  demos: [
    {
      id: 'java-threadpool-config',
      label: 'Java: Bounded ThreadPoolExecutor + CallerRunsPolicy',
      language: 'java',
      code: `import java.util.concurrent.*;

public class BoundedPoolDemo {
  public static ExecutorService createIoPool() {
    return new ThreadPoolExecutor(
        4,
        16,
        30L, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(100),
        new ThreadPoolExecutor.CallerRunsPolicy()
    );
  }
}`,
    },
    {
      id: 'js-threadpool-sim',
      label: 'JS: Mô phỏng thứ tự nhận task của ThreadPoolExecutor',
      language: 'javascript',
      code: `function routeTask(active, queueLen, coreSize, queueCap, maxSize) {
  if (active < coreSize) return "RUN_CORE";
  if (queueLen < queueCap) return "ENQUEUE";
  if (active < maxSize) return "RUN_EXTRA";
  return "REJECT";
}

console.log("active=2, q=0:", routeTask(2, 0, 4, 10, 8));
console.log("active=4, q=10:", routeTask(4, 10, 4, 10, 8));
console.log("active=8, q=10:", routeTask(8, 10, 4, 10, 8));`,
    },
  ],
  codingChallenges: [
    {
      id: 'threadpool-executor-simulator',
      title: 'ThreadPoolExecutor Task Router',
      task: 'Viết hàm simulateThreadPool(tasksCount, coreSize, queueCap, maxSize) mô phỏng `tasksCount` task gửi đồng thời vào ThreadPoolExecutor (chưa có task nào xong): trả về object `{ running, queued, rejected }` theo đúng thứ tự: ưu tiên `running < coreSize`, rồi `queued < queueCap`, rồi `running < maxSize`, còn lại `rejected`.',
      fnName: 'simulateThreadPool',
      starterCode: `function simulateThreadPool(tasksCount, coreSize, queueCap, maxSize) {
  // TODO: mô phỏng lần lượt từng task từ 0..tasksCount-1
  return { running: 0, queued: 0, rejected: 0 };
}`,
      solution: `function simulateThreadPool(tasksCount, coreSize, queueCap, maxSize) {
  let running = 0;
  let queued = 0;
  let rejected = 0;
  for (let i = 0; i < tasksCount; i++) {
    if (running < coreSize) running++;
    else if (queued < queueCap) queued++;
    else if (running < maxSize) running++;
    else rejected++;
  }
  return { running, queued, rejected };
}`,
      hint: 'Chú ý: ThreadPoolExecutor chỉ tạo thêm thread vượt coreSize (tới maxSize) SAU KHI queue đã đầy!',
      testCases: [
        { name: 'Fits in core and queue', args: [6, 2, 5, 4], expected: { running: 2, queued: 4, rejected: 0 } },
        { name: 'Triggers extra threads and rejects', args: [10, 2, 3, 4], expected: { running: 4, queued: 3, rejected: 3 } },
      ],
      java: {
        starterCode: `public class BoundedExecutorPolicy {
  public int[] simulateThreadPool(int tasksCount, int coreSize, int queueCap, int maxSize) {
    // trả về [running, queued, rejected]
    return new int[]{0, 0, 0};
  }
}`,
        solution: `public class BoundedExecutorPolicy {
  public int[] simulateThreadPool(int tasksCount, int coreSize, int queueCap, int maxSize) {
    int running = 0, queued = 0, rejected = 0;
    for (int i = 0; i < tasksCount; i++) {
      if (running < coreSize) running++;
      else if (queued < queueCap) queued++;
      else if (running < maxSize) running++;
      else rejected++;
    }
    return new int[]{running, queued, rejected};
  }
}`,
        junitTest: `@Test
void testExecutorOrder() {
  var p = new BoundedExecutorPolicy();
  assertArrayEquals(new int[]{4, 3, 3}, p.simulateThreadPool(10, 2, 3, 4));
}`,
        checks: {
          mustContain: [
            { pattern: 'coreSize', label: 'Kiểm tra coreSize trước' },
            { pattern: 'queueCap', label: 'Đẩy vào queue trước khi mở rộng tới maxSize' },
          ],
          mustNotContain: [
            { pattern: 'Thread\\.sleep', label: 'Không dùng Thread.sleep' },
          ],
        },
      },
    },
  ],
  quiz: [
    {
      q: 'Trong ThreadPoolExecutor (core=4, max=10, queueCap=50), khi nào thread thứ 5 được tạo ra?',
      options: [
        'Ngay khi có task thứ 5 gửi vào',
        'Chỉ sau khi 4 core thread đều bận VÀ hàng đợi 50 chỗ đã đầy',
        'Khi CPU usage > 80%',
        'Không bao giờ tạo nếu dùng ArrayBlockingQueue',
      ],
      answer: 1,
      explain: 'ThreadPoolExecutor chỉ tạo extra thread (vượt corePoolSize) khi workQueue đã đầy.',
    },
    {
      q: 'Từ khóa `volatile` trong Java đảm bảo điều gì?',
      options: [
        'Tính nguyên tử (atomicity) cho phép toán count++',
        'Visibility giữa các thread và ngăn instruction reordering (happens-before)',
        'Thay thế hoàn toàn ReentrantLock',
        'Tự động đồng bộ hóa mọi method trong class',
      ],
      answer: 1,
      explain: '`volatile` đảm bảo visibility và ordering, nhưng không đảm bảo atomicity cho các phép toán read-modify-write.',
    },
    {
      q: 'Vì sao nên dùng `LongAdder` thay cho `AtomicLong` khi có hàng chục thread cùng tăng bộ đếm?',
      options: [
        'Vì LongAdder không tốn RAM',
        'LongAdder phân tán cập nhật qua nhiều cell để giảm xung đột CAS trên cùng cache line',
        'AtomicLong chỉ hỗ trợ số 32-bit',
        'LongAdder hỗ trợ transaction SQL',
      ],
      answer: 1,
      explain: 'LongAdder giảm contention bằng cách chia nhỏ thành nhiều cell rồi mới cộng tổng khi gọi sum().',
    },
    {
      q: 'Rủi ro lớn nhất khi gọi `CompletableFuture.supplyAsync(() -> callHttp())` mà không truyền Executor là gì?',
      options: [
        'Bị lỗi biên dịch',
        'Làm cạn kiệt ForkJoinPool.commonPool() dùng chung toàn JVM',
        'Tự động tạo 10.000 OS threads',
        'Không bắt được Exception',
      ],
      answer: 1,
      explain: 'commonPool() có kích thước nhỏ bằng số CPU cores; blocking I/O sẽ làm treo các tác vụ khác dùng chung pool này.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🧵',
      title: 'Bounded Queue + Custom Executor',
      body: 'Luôn giới hạn kích thước queue cho ThreadPoolExecutor và truyền Executor riêng cho mọi CompletableFuture có I/O.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận StampedLock',
      body: 'StampedLock rất nhanh cho Optimistic Read nhưng không hỗ trợ reentrant — không gọi lồng nhau trên cùng 1 thread.',
    },
  ],
}
