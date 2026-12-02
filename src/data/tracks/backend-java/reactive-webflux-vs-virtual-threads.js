export default {
  slug: 'reactive-webflux-vs-virtual-threads',
  order: 55,
  title: 'Reactive WebFlux vs Java 21 Virtual Threads',
  emoji: '⚡',
  description:
    'So sánh kiến trúc Servlet Blocking vs Netty Event Loop (Mono/Flux), Backpressure, thảm họa Blocking-on-Event-Loop, Java 21 Virtual Threads (Project Loom), Pinning và ma trận quyết định chọn stack.',
  project: {
    name: 'High-Concurrency Gateway Benchmark',
    goal: 'Phân tích và chọn đúng mô hình concurrency cho API Gateway xử lý 20.000 concurrent connections gọi nhiều downstream I/O.',
    milestones: [
      'Hiểu sự khác biệt giữa Platform Thread (1:1 OS thread) và Netty Event Loop',
      'Xử lý Backpressure trong Reactive Streams (Mono/Flux)',
      'Tránh lỗi chặn Event Loop (BlockHound) khi dùng WebFlux',
      'Áp dụng Java 21 Virtual Threads và xử lý Pinning (synchronized -> ReentrantLock)'
    ]
  },
  problems: [
    'Tomcat mặc định 200 threads bị nghẽn cổ chai khi downstream API phản hồi chậm 2 giây',
    'Dev gọi JDBC blocking hoặc Thread.sleep() bên trong WebFlux làm treo toàn bộ Netty Event Loop',
    'Codebase Reactive với flatMap lồng nhau khó debug stacktrace và khó onboard thành viên mới',
    'Dùng Virtual Threads nhưng vẫn bị nghẽn vì synchronized block gây pinning carrier thread'
  ],
  concepts: [
    {
      name: 'Servlet Blocking vs Netty Event Loop',
      icon: '🔄',
      explain:
        'Spring MVC (Tomcat) dùng mô hình thread-per-request: mỗi request giữ 1 OS thread cho tới khi xong. Spring WebFlux (Netty) dùng số ít Event Loop threads (thường bằng số CPU cores) xử lý non-blocking I/O dựa trên callback/event.',
      tip: '1 OS thread tốn ~1MB stack memory; Event Loop chỉ cần vài thread nhưng đòi hỏi toàn bộ chuỗi I/O phải non-blocking.',
      example: `// WebFlux non-blocking composition
Mono<OrderView> view = webClient.get().uri("/orders/{id}", id)
  .retrieve().bodyToMono(OrderView.class);`
    },
    {
      name: 'Backpressure trong Reactive Streams',
      icon: '🚰',
      explain:
        'Backpressure là cơ chế Consumer báo cho Producer biết mình chỉ nhận được tối đa N phần tử (request(n)), tránh tình trạng Producer bắn dữ liệu quá nhanh gây tràn bộ nhớ (OOM).',
      tip: 'Dùng limitRate(n) hoặc onBackpressureBuffer/Drop khi xử lý Flux stream tốc độ cao.',
      example: `Flux.range(1, 10000)
  .limitRate(50)
  .subscribe(item -> process(item));`
    },
    {
      name: 'Blocking-on-Event-Loop Disaster',
      icon: '💥',
      explain:
        'Netty chỉ có ~4-16 Event Loop threads. Nếu bạn gọi JDBC, RestTemplate, hoặc Thread.sleep() trực tiếp trên Event Loop thread, thread đó bị block và hàng nghìn request khác bị đóng băng.',
      tip: 'Cài BlockHound trong môi trường test để tự động ném lỗi nếu phát hiện blocking call trên non-blocking thread.',
      example: `// Nếu bắt buộc gọi blocking I/O trong WebFlux:
Mono.fromCallable(() -> blockingRepo.findAll())
  .subscribeOn(Schedulers.boundedElastic());`
    },
    {
      name: 'Java 21 Virtual Threads (Project Loom)',
      icon: '🪶',
      explain:
        'Virtual Threads là user-mode threads siêu nhẹ do JVM quản lý, có thể tạo hàng triệu thread với chi phí RAM cực nhỏ. Khi Virtual Thread gặp blocking I/O (HTTP, JDBC), JVM tự động unmount nó khỏi Carrier OS thread để chạy Virtual Thread khác.',
      tip: 'Bật trong Spring Boot 3.2+ chỉ với 1 dòng: spring.threads.virtual.enabled=true, vẫn giữ code imperative dễ đọc.',
      example: `// Spring Boot 3.2+ application.properties
spring.threads.virtual.enabled=true`
    },
    {
      name: 'Thread Pinning & ReentrantLock',
      icon: '📌',
      explain:
        'Trên Java 21, nếu Virtual Thread thực hiện blocking I/O bên trong khối synchronized (hoặc JNI), nó bị "ghim" (pinned) vào Carrier OS thread và không thể unmount, làm mất lợi thế concurrency. Giải pháp là thay synchronized bằng ReentrantLock.',
      tip: 'Dùng JVM flag -Djdk.tracePinnedThreads=full để phát hiện chỗ bị pinning khi load test.',
      example: `private final ReentrantLock lock = new ReentrantLock();
public void safeCall() {
  lock.lock();
  try { externalClient.call(); } finally { lock.unlock(); }
}`
    },
    {
      name: 'Decision Matrix: WebFlux vs MVC + Virtual Threads',
      icon: '🧭',
      explain:
        'Chọn MVC + Virtual Threads cho đa số microservice CRUD, gọi JDBC/REST truyền thống vì code dễ viết, dễ debug, tương thích thư viện cũ. Chọn WebFlux khi cần streaming (SSE/WebSocket), backpressure phức tạp, hoặc API Gateway thuần reactive.',
      tip: 'Đừng migrate sang WebFlux chỉ vì "nghe nói nhanh hơn" — Virtual Threads giải quyết phần lớn bài toán I/O concurrency.',
      example: `// MVC + Virtual Threads: Imperative & Scalable
@GetMapping("/users/{id}")
public UserDto getUser(@PathVariable String id) {
  return userService.findBlocking(id); // JVM tự unmount khi chờ I/O
}`
    }
  ],
  demos: [
    {
      title: 'Java 21 Virtual Threads vs ReentrantLock (No Pinning)',
      language: 'java',
      code: `import java.util.concurrent.Executors;
import java.util.concurrent.locks.ReentrantLock;

public class VirtualThreadDemo {
  private static final ReentrantLock lock = new ReentrantLock();

  public static void main(String[] args) throws Exception {
    try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
      for (int i = 0; i < 1000; i++) {
        final int taskId = i;
        executor.submit(() -> {
          lock.lock();
          try {
            // I/O simulation without pinning carrier thread
            Thread.sleep(10);
          } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
          } finally {
            lock.unlock();
          }
          if (taskId == 999) {
            System.out.println("Completed 1000 virtual tasks!");
          }
        });
      }
    }
  }
}`
    },
    {
      title: 'Backpressure Demand Buffer Simulation (Pure JS)',
      language: 'javascript',
      code: `function processWithBackpressure(events, batchSize, maxBuffer) {
  const buffer = [];
  const processed = [];
  let dropped = 0;

  for (const ev of events) {
    if (buffer.length >= maxBuffer) {
      dropped++;
      continue;
    }
    buffer.push(ev);
    if (buffer.length >= batchSize) {
      while (buffer.length > 0) {
        processed.push(buffer.shift());
      }
    }
  }
  while (buffer.length > 0) {
    processed.push(buffer.shift());
  }
  return { processedCount: processed.length, dropped };
}

console.log(processWithBackpressure([1, 2, 3, 4, 5, 6, 7], 3, 4));`
    }
  ],
  codingChallenges: [
    {
      id: 'backpressure-demand-buffer',
      title: 'Backpressure Demand Buffer',
      difficulty: 'Medium',
      description:
        'Mô phỏng cơ chế Backpressure: nhận danh sách events từ Producer, chỉ giữ tối đa maxBuffer phần tử trong hàng đợi; khi đủ demand (batchSize) hoặc kết thúc stream thì đẩy sang processed. Trả về số lượng đã xử lý và số lượng bị drop.',
      js: {
        starterCode: `function simulateBackpressure(events, demand, maxBuffer) {
  // Trả về { processed: number[], dropped: number }
}`,
        solution: `function simulateBackpressure(events, demand, maxBuffer) {
  const buffer = [];
  const processed = [];
  let dropped = 0;

  for (const item of events) {
    if (buffer.length >= maxBuffer) {
      dropped++;
      continue;
    }
    buffer.push(item);
    if (buffer.length >= demand) {
      while (buffer.length > 0) {
        processed.push(buffer.shift());
      }
    }
  }
  while (buffer.length > 0) {
    processed.push(buffer.shift());
  }
  return { processed, dropped };
}`,
        testCases: [
          {
            input: [[1, 2, 3, 4, 5], 2, 3],
            expected: { processed: [1, 2, 3, 4, 5], dropped: 0 }
          },
          {
            input: [[10, 20, 30, 40, 50], 5, 2],
            expected: { processed: [10, 20], dropped: 3 }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class BackpressureBuffer {
  public static int countDropped(List<Integer> events, int demand, int maxBuffer) {
    // Trả về số phần tử bị drop khi buffer đầy
    return 0;
  }
}`,
        solution: `import java.util.*;

public class BackpressureBuffer {
  public static int countDropped(List<Integer> events, int demand, int maxBuffer) {
    Deque<Integer> buffer = new ArrayDeque<>();
    int dropped = 0;
    for (int ev : events) {
      if (buffer.size() >= maxBuffer) {
        dropped++;
        continue;
      }
      buffer.addLast(ev);
      if (buffer.size() >= demand) {
        buffer.clear();
      }
    }
    return dropped;
  }
}`,
        checks: {
          mustContain: [
            { pattern: 'BackpressureBuffer', label: 'Khai báo class BackpressureBuffer' },
            { pattern: 'maxBuffer', label: 'Kiểm tra giới hạn maxBuffer' },
            { pattern: 'dropped', label: 'Đếm số phần tử bị drop' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

class BackpressureBufferTest {
  @Test
  void shouldDropWhenBufferExceedsMax() {
    assertEquals(3, BackpressureBuffer.countDropped(List.of(1, 2, 3, 4, 5), 5, 2));
  }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '🚨',
      title: 'Không gọi JDBC hoặc Thread.sleep() trên Netty Event Loop',
      body: 'Một lệnh blocking trên Event Loop thread sẽ chặn toàn bộ các request khác đang dùng chung thread đó. Luôn dùng R2DBC hoặc bọc trong Schedulers.boundedElastic() nếu bất khả kháng.'
    },
    {
      type: 'tip',
      icon: '🪶',
      title: 'Java 21 Virtual Threads không phải "nhanh hơn CPU"',
      body: 'Virtual Threads chỉ tối ưu cho tác vụ I/O-bound (chờ DB, HTTP). Với tác vụ CPU-bound nặng (mã hóa, xử lý ảnh), Platform Thread pool bằng số CPU cores vẫn là lựa chọn đúng.'
    }
  ],
  quiz: [
    {
      q: 'Điều gì xảy ra nếu bạn gọi một hàm JDBC blocking trực tiếp trên Netty Event Loop thread trong WebFlux?',
      options: [
        'JVM tự động chuyển sang Virtual Thread',
        'Event Loop thread bị chặn, làm treo hàng loạt request khác dùng chung thread đó',
        'Spring tự động bọc vào Schedulers.boundedElastic()',
        'Netty tự động tăng số lượng Event Loop lên 1000'
      ],
      answer: 1,
      explain: 'Netty Event Loop có rất ít thread; block 1 thread sẽ làm nghẽn toàn bộ request trên thread đó.'
    },
    {
      q: 'Trong Java 21, nguyên nhân phổ biến gây "Pinning" Virtual Thread là gì?',
      options: [
        'Dùng ReentrantLock',
        'Thực hiện blocking I/O bên trong khối synchronized',
        'Gọi System.out.println()',
        'Tạo quá 100 Virtual Threads'
      ],
      answer: 1,
      explain: 'synchronized ghim Virtual Thread vào Carrier OS thread khi gặp blocking I/O; nên thay bằng ReentrantLock.'
    },
    {
      q: 'Backpressure trong Reactive Streams giải quyết vấn đề gì?',
      options: [
        'Mã hóa dữ liệu trên đường truyền',
        'Ngăn Producer gửi dữ liệu quá nhanh làm tràn bộ nhớ Consumer',
        'Tự động retry khi mất kết nối DB',
        'Giảm kích thước Docker image'
      ],
      answer: 1,
      explain: 'Backpressure cho phép Consumer yêu cầu số lượng phần tử vừa sức xử lý.'
    },
    {
      q: 'Cấu hình nào bật Virtual Threads cho Tomcat/Spring MVC trên Spring Boot 3.2+?',
      options: [
        'spring.webflux.virtual=true',
        'spring.threads.virtual.enabled=true',
        'server.tomcat.loom=true',
        'java.lang.virtual=enabled'
      ],
      answer: 1,
      explain: 'spring.threads.virtual.enabled=true kích hoạt VirtualThreadTaskExecutor cho Spring Boot 3.2+.'
    },
    {
      q: 'Khi nào nên ưu tiên Spring WebFlux thay vì Spring MVC + Virtual Threads?',
      options: [
        'Khi làm app CRUD đơn giản với JPA/JDBC',
        'Khi cần streaming dữ liệu (SSE/WebSocket) với backpressure hoặc API Gateway thuần reactive',
        'Khi team mới học Java',
        'Khi ứng dụng chỉ chạy tác vụ tính toán CPU nặng'
      ],
      answer: 1,
      explain: 'WebFlux mạnh nhất ở streaming, backpressure và reactive gateway; còn CRUD I/O thông thường MVC + Virtual Threads đơn giản hơn nhiều.'
    }
  ]
};
