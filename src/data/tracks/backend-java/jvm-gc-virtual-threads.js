export default {
  slug: 'jvm-gc-virtual-threads',
  order: 39,
  title: 'JVM, Garbage Collection & Java 21 Virtual Threads',
  emoji: '☕',
  description:
    'Làm chủ bộ nhớ JVM (Heap vs Metaspace), tinh chỉnh G1GC/ZGC giảm p99 latency, và khai thác Java 21 Virtual Threads tránh lỗi synchronized pinning.',
  project:
    'Xây dựng High-Throughput Payment Gateway xử lý 10.000+ req/s trên Java 21 với p99 latency < 30ms.',
  problems: [
    {
      icon: '🔥',
      title: 'Stop-The-World (STW) GC Pause làm rớt SLA p99',
      desc: 'Dịch vụ dùng Parallel/G1GC mặc định với Heap 16GB bị đứng hình 400ms mỗi khi Full GC hoặc Mixed GC chạy, gây timeout hàng loạt ở API Gateway.'
    },
    {
      icon: '📌',
      title: 'Virtual Thread Pinning làm cạn Carrier Thread Pool',
      desc: 'Nâng cấp lên Java 21 Virtual Threads nhưng vẫn dùng synchronized bọc quanh lời gọi DB/HTTP, khiến Virtual Thread ghim chặt OS Carrier Thread và gây nghẽn cổ chai.'
    },
    {
      icon: '💥',
      title: 'OutOfMemoryError: Metaspace hoặc Direct Buffer Memory',
      desc: 'Dynamic proxy (CGLIB/ByteBuddy) hoặc Netty DirectByteBuffer phình to không kiểm soát khiến pod Kubernetes bị OOMKilled dù Heap vẫn còn trống.'
    }
  ],
  concepts: [
    {
      name: 'JVM Heap vs Metaspace & Off-Heap',
      icon: '🧠',
      explain:
        'Heap lưu Object instances (chia thành Young Gen: Eden + Survivor S0/S1, và Old Gen). Metaspace nằm ở Native Memory (Off-Heap) lưu class metadata, bytecode và reflection info. Direct Memory dùng cho NIO/Netty zero-copy I/O.',
      tip: 'Luôn set -XX:MaxMetaspaceSize và -XX:MaxDirectMemorySize trong container để tránh OS OOMKiller giết pod bất ngờ.',
      example:
        'java -Xms2g -Xmx2g -XX:MaxMetaspaceSize=512m -XX:MaxDirectMemorySize=512m -jar app.jar'
    },
    {
      name: 'G1GC vs ZGC (Generational)',
      icon: '🧹',
      explain:
        'G1GC chia Heap thành các Region, cân bằng giữa throughput và pause time (mục tiêu mặc định 200ms). ZGC (đặc biệt Generational ZGC từ Java 21: -XX:+UseZGC -XX:+ZGenerational) thực hiện concurrent marking/relocation với pause time < 1ms bất kể kích thước Heap.',
      tip: 'Chọn G1GC khi ưu tiên throughput + RAM hạn chế; chọn Generational ZGC khi cần p99 latency cực thấp (< 5ms) và Heap lớn.',
      example: 'java -XX:+UseZGC -XX:+ZGenerational -Xmx8g -jar payment-gateway.jar'
    },
    {
      name: 'Java 21 Virtual Threads (Project Loom)',
      icon: '🧵',
      explain:
        'Platform Thread ánh xạ 1:1 với OS Thread (~1MB stack). Virtual Thread là lightweight thread do JVM quản lý, chạy trên ForkJoinPool (Carrier Threads = số CPU cores). Khi gặp blocking I/O, Virtual Thread tự unmount khỏi Carrier Thread để nhường CPU.',
      tip: 'KHÔNG BAO GIỜ pool Virtual Threads (Executors.newFixedThreadPool). Hãy tạo mới cho mỗi task với Executors.newVirtualThreadPerTaskExecutor().',
      example:
        'try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n  executor.submit(() -> callExternalPaymentApi());\n}'
    },
    {
      name: 'synchronized Pinning vs ReentrantLock',
      icon: '🔒',
      explain:
        'Trong Java 21, nếu Virtual Thread thực hiện blocking I/O bên trong khối synchronized, nó bị "pinned" vào Carrier Thread và không thể unmount, làm giảm concurrency nghiêm trọng. Thay thế bằng ReentrantLock cho phép JVM unmount Virtual Thread bình thường.',
      tip: 'Bật -Djdk.tracePinnedThreads=full khi test để phát hiện mọi điểm pinning trong thư viện hoặc code của bạn.',
      example:
        'private final ReentrantLock lock = new ReentrantLock();\nlock.lock();\ntry { callBlockingDb(); } finally { lock.unlock(); }'
    },
    {
      name: 'Structured Concurrency (Java 21 Preview)',
      icon: '🏗️',
      explain:
        'StructuredTaskScope coi một nhóm các subtask chạy song song như một đơn vị công việc (unit of work). Nếu một subtask thất bại (ShutdownOnFailure), các subtask còn lại tự động bị cancel, tránh thread leak và orphan tasks.',
      tip: 'Dùng StructuredTaskScope.ShutdownOnFailure khi cần gọi song song nhiều microservice (ví dụ: User + Balance + FraudCheck) và fail-fast.',
      example:
        'try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {\n  var user = scope.fork(() -> fetchUser(id));\n  var risk = scope.fork(() -> checkFraud(id));\n  scope.join().throwIfFailed();\n}'
    }
  ],
  demos: [
    {
      id: 'java-virtual-lock-demo',
      label: 'Java 21: ReentrantLock tránh Pinning trên Virtual Threads',
      language: 'java',
      code: `import java.util.concurrent.Executors;
import java.util.concurrent.locks.ReentrantLock;

public class VirtualThreadLockDemo {
    private final ReentrantLock lock = new ReentrantLock();
    private int processedCount = 0;

    public void processPayment(String txId) {
        lock.lock();
        try {
            // Virtual thread có thể unmount nếu có I/O ở đây
            processedCount++;
        } finally {
            lock.unlock();
        }
    }

    public static void main(String[] args) {
        var demo = new VirtualThreadLockDemo();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 1000; i++) {
                final int id = i;
                executor.submit(() -> demo.processPayment("TX-" + id));
            }
        }
        System.out.println("Processed: " + demo.processedCount);
    }
}`
    },
    {
      id: 'js-carrier-pinning-sim',
      label: 'JS Simulation: Carrier Thread Pool & Pinning Impact',
      language: 'javascript',
      code: `function simulateVirtualThreads(tasks, useReentrantLock) {
  const carrierCount = 2;
  let activeCarriers = 0;
  let maxPinned = 0;
  let completed = 0;

  for (const task of tasks) {
    if (task.hasBlockingIO && !useReentrantLock) {
      // synchronized pinning: giữ chặt carrier thread
      activeCarriers++;
      if (activeCarriers > maxPinned) maxPinned = activeCarriers;
      if (activeCarriers > carrierCount) {
        return { completed, stalled: true, maxPinned };
      }
      activeCarriers--;
    }
    completed++;
  }
  return { completed, stalled: false, maxPinned };
}

const workload = [
  { id: 1, hasBlockingIO: true },
  { id: 2, hasBlockingIO: true },
  { id: 3, hasBlockingIO: true }
];
console.log('With ReentrantLock:', simulateVirtualThreads(workload, true));`
    }
  ],
  codingChallenges: [
    {
      id: 'java-virtual-lock',
      title: 'Thực thi an toàn với ReentrantLock (Chống Pinning)',
      difficulty: 'Medium',
      description:
        'Viết hàm `executeSafely(tasks, useReentrantLock)` mô phỏng việc thực thi danh sách tác vụ trên Virtual Threads với 2 Carrier Threads. Mỗi task có dạng `{ id, hasBlockingIO, failed }`. Nếu `!useReentrantLock` và `hasBlockingIO === true`, task sẽ gây pinning (tăng `pinnedCount`). Nếu `failed === true`, bỏ qua task đó và tăng `failedCount`; ngược lại tăng `succeededCount`. Trả về `{ succeededCount, failedCount, pinnedCount }`.',
      fnName: 'executeSafely',
      starterCode: `function executeSafely(tasks, useReentrantLock) {
  // TODO: Đếm succeededCount, failedCount, pinnedCount
  return { succeededCount: 0, failedCount: 0, pinnedCount: 0 };
}`,
      solution: `function executeSafely(tasks, useReentrantLock) {
  let succeededCount = 0;
  let failedCount = 0;
  let pinnedCount = 0;

  for (const task of tasks) {
    if (task.hasBlockingIO && !useReentrantLock) {
      pinnedCount++;
    }
    if (task.failed) {
      failedCount++;
    } else {
      succeededCount++;
    }
  }

  return { succeededCount, failedCount, pinnedCount };
}`,
      testCases: [
        {
          name: 'Dùng ReentrantLock không bị pinning',
          args: [
            [
              { id: 1, hasBlockingIO: true, failed: false },
              { id: 2, hasBlockingIO: true, failed: true },
              { id: 3, hasBlockingIO: false, failed: false }
            ],
            true
          ],
          expected: { succeededCount: 2, failedCount: 1, pinnedCount: 0 }
        },
        {
          name: 'Không dùng ReentrantLock bị pinning trên blocking I/O',
          args: [
            [
              { id: 1, hasBlockingIO: true, failed: false },
              { id: 2, hasBlockingIO: true, failed: false },
              { id: 3, hasBlockingIO: false, failed: true }
            ],
            false
          ],
          expected: { succeededCount: 2, failedCount: 1, pinnedCount: 2 }
        }
      ],
      java: {
        starterCode: `import java.util.concurrent.locks.ReentrantLock;

public class SafeExecutor {
    // TODO: Thay synchronized bằng ReentrantLock để tránh pinning trên Virtual Thread
    public synchronized String executeSafely(String taskId) {
        return "executed:" + taskId;
    }
}`,
        solution: `import java.util.concurrent.locks.ReentrantLock;

public class SafeExecutor {
    private final ReentrantLock lock = new ReentrantLock();

    public String executeSafely(String taskId) {
        lock.lock();
        try {
            return "executed:" + taskId;
        } finally {
            lock.unlock();
        }
    }
}`,
        checks: {
          mustContain: ['ReentrantLock', 'lock.lock()', 'lock.unlock()', 'finally'],
          mustNotContain: ['synchronized']
        },
        junitTest: `@Test
void shouldUseReentrantLockWithoutPinning() {
    SafeExecutor executor = new SafeExecutor();
    assertEquals("executed:tx-1", executor.executeSafely("tx-1"));
}`
      }
    }
  ],
  quiz: [
    {
      q: 'Tại sao dùng synchronized bọc quanh lời gọi DB/HTTP trong Java 21 Virtual Threads lại gây giảm hiệu năng nghiêm trọng?',
      options: [
        'Vì synchronized không hoạt động trên Virtual Threads và ném IllegalStateException',
        'Vì Virtual Thread bị pinned vào Carrier Thread, không thể unmount khi chờ I/O',
        'Vì synchronized tự động tắt JIT compiler',
        'Vì Virtual Thread không hỗ trợ monitor lock'
      ],
      answer: 1,
      explain:
        'Trong Java 21, blocking I/O bên trong khối synchronized khiến Virtual Thread bị ghim (pinned) vào OS Carrier Thread, làm cạn kiệt pool.'
    },
    {
      q: 'Cách khởi tạo Executor nào đúng chuẩn cho Java 21 Virtual Threads?',
      options: [
        'Executors.newFixedThreadPool(200)',
        'Executors.newCachedThreadPool()',
        'Executors.newVirtualThreadPerTaskExecutor()',
        'new ForkJoinPool(64)'
      ],
      answer: 2,
      explain:
        'Virtual Threads rất nhẹ nên không cần pool; mỗi task nên được cấp một Virtual Thread mới qua newVirtualThreadPerTaskExecutor().'
    },
    {
      q: 'Khi nào nên ưu tiên Generational ZGC (-XX:+UseZGC -XX:+ZGenerational) thay vì G1GC?',
      options: [
        'Khi ứng dụng chạy trên máy có 512MB RAM và ưu tiên throughput tối đa',
        'Khi ứng dụng cần p99 latency cực thấp (< 1-5ms pause) với Heap lớn',
        'Khi ứng dụng chỉ chạy batch job ban đêm',
        'Khi ứng dụng dùng Java 8'
      ],
      answer: 1,
      explain:
        'Generational ZGC thực hiện thu gom rác đồng thời với pause time dưới 1ms, lý tưởng cho hệ thống nhạy cảm với tail latency.'
    },
    {
      q: 'Metaspace trong JVM nằm ở đâu và lỗi OutOfMemoryError: Metaspace thường do đâu?',
      options: [
        'Nằm trong Young Gen; do tạo quá nhiều String',
        'Nằm trong Native Memory (Off-Heap); do load quá nhiều class/dynamic proxy không được unload',
        'Nằm trong Old Gen; do memory leak trong HashMap',
        'Nằm trong Stack; do đệ quy vô hạn'
      ],
      answer: 1,
      explain:
        'Metaspace nằm ở Native Memory để lưu metadata của các class. Nếu tạo quá nhiều dynamic proxy hoặc classloader leak, Metaspace sẽ tràn.'
    }
  ]
};
