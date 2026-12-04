export default {
  slug: 'spring-reactive-webflux',
  order: 10,
  title: 'Spring Reactive Stack: Project Reactor, Backpressure, WebFlux, R2DBC & Virtual Threads',
  emoji: '⚡',
  description:
    'Hiểu Reactive Streams & Backpressure, Mono/Flux và 3 thời điểm (Assembly, Subscription, Execution), các operator (map, flatMap, concatMap, zip), Netty Event Loop, R2DBC, BlockHound và quyết định chọn WebFlux hay Virtual Threads.',
  project: {
    name: 'Non-Blocking Streaming Aggregator',
    desc: 'Xây dựng endpoint WebFlux gộp dữ liệu song song từ nhiều downstream bằng Mono.zip & WebClient mà không block Netty event loop.',
  },
  problems: [
    {
      icon: '🧱',
      title: 'Gọi JDBC hoặc Thread.sleep() bên trong WebFlux làm đóng băng toàn bộ Event Loop',
      desc: 'Netty chỉ có số lượng nhỏ Event Loop threads (= CPU cores). Một lệnh blocking I/O làm nghẽn hàng nghìn request khác đang chờ trên cùng thread.',
    },
    {
      icon: '👻',
      title: 'Quên `.subscribe()` hoặc không trả về Mono/Flux khiến logic không bao giờ chạy',
      desc: 'Gọi `webClient.post()...retrieve().bodyToMono(Void.class)` nhưng không chain vào pipeline trả về của Controller.',
    },
    {
      icon: '🔀',
      title: 'Nhầm lẫn `flatMap` (chạy song song, không giữ thứ tự) với `concatMap`',
      desc: 'Dùng `flatMap` cho chuỗi event cần đúng thứ tự thời gian khiến event sau ghi đè event trước.',
    },
  ],
  concepts: [
    {
      name: 'Reactive Streams & Backpressure',
      icon: '🌊',
      explain:
        'Reactive Streams chuẩn hóa luồng bất đồng bộ non-blocking với 4 interface (`Publisher`, `Subscriber`, `Subscription`, `Processor`). Backpressure cho phép Consumer yêu cầu (`request(n)`) số lượng phần tử vừa sức xử lý thay vì bị Producer đẩy ồ ạt gây OOM.',
      tip: 'Reactive không làm 1 request chạy nhanh hơn; nó giúp phục vụ nhiều concurrent I/O hơn với ít thread.',
      example: `Flux.range(1, 1000).limitRate(50) // Kéo từng batch 50 phần tử`,
    },
    {
      name: 'Mono, Flux & Ba thời điểm (Assembly, Subscription, Execution)',
      icon: '⏳',
      explain:
        'Trong Project Reactor, "Nothing happens until you subscribe()". Lúc viết chain là Assembly time; khi WebFlux/caller gọi `subscribe()` là Subscription time; khi dữ liệu chảy qua operator là Execution time.',
      tip: 'Dùng `Mono.defer(() -> ...)` nếu cần đánh giá lại giá trị/thời gian ở mỗi lần subscribe.',
      example: `Mono<String> m = Mono.fromSupplier(() -> "lazy"); // Chưa chạy cho tới khi subscribe`,
    },
    {
      name: 'Operators: map, flatMap, concatMap, zip',
      icon: '🔧',
      explain:
        '`map` biến đổi đồng bộ 1-1. `flatMap` biến đổi bất đồng bộ sang Publisher và chạy song song (không đảm bảo thứ tự). `concatMap` chạy tuần tự giữ nguyên thứ tự. `Mono.zip` chạy song song nhiều Mono độc lập và gộp kết quả.',
      tip: 'Dùng `Mono.zip(userMono, orderMono)` để giảm tổng latency từ tổng xuống max.',
      example: `Mono.zip(fetchUser(id), fetchOrders(id))
    .map(t -> new Profile(t.getT1(), t.getT2()));`,
    },
    {
      name: 'Netty Event Loop, R2DBC & BlockHound',
      icon: '🚨',
      explain:
        'WebFlux chạy trên Netty Event Loop. Mọi thư viện I/O phải non-blocking (WebClient, R2DBC, Reactive Redis). Nếu buộc phải gọi thư viện blocking cũ, đẩy sang `Schedulers.boundedElastic()`. Dùng **BlockHound** trong test để phát hiện mọi blocking call trên non-blocking thread.',
      tip: 'Chạy BlockHound trong CI cho mọi dự án WebFlux.',
      example: `Mono.fromCallable(() -> legacyBlockingCall())
    .subscribeOn(Schedulers.boundedElastic());`,
    },
    {
      name: 'WebFlux vs Java 21 Virtual Threads',
      icon: '⚖️',
      explain:
        'Với CRUD/REST I/O-bound thông thường, **Spring MVC + Java 21 Virtual Threads** dễ viết, dễ debug stacktrace và dùng được toàn bộ hệ sinh thái JDBC/JPA. Chỉ chọn **WebFlux** khi cần streaming/SSE quy mô lớn, backpressure thực sự, hoặc API Gateway (Spring Cloud Gateway).',
      tip: 'Đừng chọn WebFlux chỉ vì muốn "scale" nếu team chưa quen reactive debugging.',
      example: `spring.threads.virtual.enabled: true // Lựa chọn mặc định gọn nhẹ hơn WebFlux`,
    },
    {
      name: 'Schedulers: publishOn vs subscribeOn',
      icon: '🔀',
      explain:
        '`subscribeOn(scheduler)` quyết định thread chạy từ nguồn (Publisher) đi xuống (vị trí đặt không quan trọng, chỉ cái đầu tiên có hiệu lực). `publishOn(scheduler)` chuyển đổi thread cho các operator nằm phía sau nó.',
      tip: 'Dùng `subscribeOn(Schedulers.boundedElastic())` khi bọc hàm blocking cũ như `Mono.fromCallable(...)`.',
      example: `Mono.fromCallable(() -> legacyIo()).subscribeOn(Schedulers.boundedElastic());`,
    },
    {
      name: 'Error Handling & Reactive Context',
      icon: '🛡️',
      explain:
        'Dùng `onErrorResume` để fallback sang Mono khác, `onErrorReturn` để trả giá trị mặc định, và `retryWhen(Retry.backoff(3, Duration.ofMillis(200)))` cho lỗi mạng. Truyền `traceId` qua Reactor `Context` thay cho `ThreadLocal`.',
      tip: 'Bật `Hooks.enableAutomaticContextPropagation()` để Micrometer tự đồng bộ Context và MDC.',
      example: `webClient.get().retrieve().bodyToMono(String.class)
  .retryWhen(Retry.backoff(2, Duration.ofMillis(100)))
  .onErrorReturn("FALLBACK");`,
    },
  ],
  diagram: {
    title: 'WebFlux Non-Blocking Event Loop & Backpressure',
    caption: 'Netty Event Loop xử lý nhiều connection không block thread',
    nodes: [
      { id: 'netty', label: 'Netty Event Loop', desc: 'Số thread ~ CPU cores', layer: 'edge' },
      { id: 'mono', label: 'Reactive Pipeline (Mono/Flux)', desc: 'Assembly -> Subscribe -> Execute', layer: 'app' },
      { id: 'io', label: 'WebClient / R2DBC', desc: 'Non-blocking I/O', layer: 'io' },
      { id: 'bh', label: 'BlockHound', desc: 'Bắt blocking call lúc test', layer: 'test' },
    ],
    flows: [
      ['netty', 'mono', 'Subscribe'],
      ['mono', 'io', 'Async I/O + Backpressure'],
      ['mono', 'bh', 'Verify non-blocking'],
    ],
  },
  demos: [
    {
      id: 'spring-webflux-zip-demo',
      label: 'Java: Mono.zip song song & xử lý lỗi fallback',
      language: 'java',
      code: `import reactor.core.publisher.Mono;
import java.time.Duration;

public class ProfileAggregator {
    public Mono<String> loadProfile(Mono<String> userMono, Mono<String> scoreMono) {
        return Mono.zip(
            userMono.timeout(Duration.ofSeconds(2)),
            scoreMono.onErrorReturn("score:N/A")
        ).map(t -> t.getT1() + " | " + t.getT2());
    }
}`,
    },
    {
      id: 'js-backpressure-sim',
      label: 'JS: Mô phỏng Reactive Backpressure (request(n))',
      language: 'javascript',
      code: `function consumeWithBackpressure(items, demandSize) {
  const batches = [];
  for (let i = 0; i < items.length; i += demandSize) {
    batches.push(items.slice(i, i + demandSize));
  }
  return batches;
}
console.log(JSON.stringify(consumeWithBackpressure([1, 2, 3, 4, 5], 2)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'reactive-backpressure-buffer',
      title: 'Reactive Backpressure Demand Batcher',
      task: 'Viết hàm processDemand(queue, demand) lấy tối đa `demand` phần tử đầu tiên từ `queue` (mutating hoặc slice) và trả về `{ taken, remainingCount }`. Nếu `demand <= 0` trả về `taken: []`.',
      fnName: 'processDemand',
      starterCode: `function processDemand(queue, demand) {
  // TODO: mô phỏng request(demand) của Subscriber
  return { taken: [], remainingCount: queue.length };
}`,
      solution: `function processDemand(queue, demand) {
  if (demand <= 0) return { taken: [], remainingCount: queue.length };
  const taken = queue.slice(0, demand);
  const remainingCount = Math.max(0, queue.length - taken.length);
  return { taken, remainingCount };
}`,
      hint: 'Dùng `slice(0, demand)` và tính `remainingCount`.',
      testCases: [
        { name: 'Takes up to demand', args: [['a', 'b', 'c', 'd'], 2], expected: { taken: ['a', 'b'], remainingCount: 2 } },
        { name: 'Zero demand', args: [['a', 'b'], 0], expected: { taken: [], remainingCount: 2 } },
      ],
      java: {
        starterCode: `import java.util.*;

public class BackpressureBatcher {
    public record BatchResult(List<String> taken, int remainingCount) {}

    public BatchResult processDemand(List<String> queue, int demand) {
        return new BatchResult(List.of(), queue.size());
    }
}`,
        solution: `import java.util.*;

public class BackpressureBatcher {
    public record BatchResult(List<String> taken, int remainingCount) {}

    public BatchResult processDemand(List<String> queue, int demand) {
        if (demand <= 0) return new BatchResult(List.of(), queue.size());
        int n = Math.min(demand, queue.size());
        return new BatchResult(queue.subList(0, n), queue.size() - n);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Math\\.min', label: 'Giới hạn số phần tử lấy theo demand và kích thước queue' },
            { pattern: 'subList', label: 'Cắt đúng số phần tử từ queue' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldTakeOnlyRequestedDemand() {
    var res = new BackpressureBatcher().processDemand(List.of("a", "b", "c"), 2);
    assertEquals(List.of("a", "b"), res.taken());
    assertEquals(1, res.remainingCount());
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🧱',
      title: 'Tuyệt đối không block Netty Event Loop',
      body: 'Không gọi JDBC/JPA hoặc Thread.sleep() trên Event Loop. Luôn chạy BlockHound trong test suite của dự án WebFlux.',
    },
    {
      type: 'info',
      icon: '⚖️',
      title: 'WebFlux vs Virtual Threads',
      body: 'Chọn Spring MVC + Java 21 Virtual Threads cho REST/CRUD thông thường; chọn WebFlux cho streaming/Gateway.',
    },
  ],
  quiz: [
    {
      q: 'Điều gì xảy ra nếu bạn tạo một `Mono` trong WebFlux nhưng không gọi `subscribe()` và cũng không trả nó về từ Controller?',
      options: [
        'Mono vẫn chạy ngầm ở background',
        'Không có gì xảy ra cả vì Project Reactor là lazy cho đến khi có subscription',
        'Spring ném lỗi ngay lúc compile',
        'Netty tự động chạy sau 5 giây',
      ],
      answer: 1,
      explain:
        'Reactive pipeline chỉ thực thi khi được `subscribe()`.',
    },
    {
      q: 'Khi cần giữ đúng thứ tự xử lý của các phần tử qua thao tác bất đồng bộ, nên dùng operator nào?',
      options: [
        'flatMap',
        'concatMap',
        'merge',
        'parallel',
      ],
      answer: 1,
      explain:
        '`concatMap` chờ phần tử trước hoàn tất rồi mới subscribe phần tử tiếp theo, giữ nguyên thứ tự; `flatMap` chạy song song.',
    },
    {
      q: 'Công cụ nào giúp phát hiện tự động các lời gọi blocking (như `Thread.sleep`, JDBC) trên Netty Event Loop?',
      options: [
        'Flyway',
        'BlockHound',
        'ShedLock',
        'MapStruct',
      ],
      answer: 1,
      explain:
        'BlockHound gắn agent vào JVM để ném lỗi ngay khi phát hiện blocking call trên thread được đánh dấu non-blocking.',
    },
    {
      q: 'Khi nào nên ưu tiên Spring MVC + Java 21 Virtual Threads thay vì WebFlux?',
      options: [
        'Khi xây dựng CRUD/REST service thông thường muốn code dễ đọc, dễ debug và dùng JPA/JDBC',
        'Khi cần backpressure phức tạp cho streaming',
        'Khi xây dựng Spring Cloud Gateway',
        'Khi chạy trên Java 8',
      ],
      answer: 0,
      explain:
        'Virtual Threads cho khả năng mở rộng I/O cao tương đương mà vẫn giữ mô hình lập trình imperative quen thuộc.',
    },
    {
      q: 'Trong Project Reactor, sự khác biệt giữa `subscribeOn` và `publishOn` là gì?',
      options: [
        '`subscribeOn` ảnh hưởng từ nguồn Publisher đi xuống; `publishOn` chuyển thread cho các operator phía sau nó',
        'Cả hai giống hệt nhau',
        '`publishOn` chỉ chạy với Flux, `subscribeOn` chỉ chạy với Mono',
        'Cả hai đều là blocking',
      ],
      answer: 0,
      explain:
        '`subscribeOn` xác định thread bắt đầu subscription từ nguồn, còn `publishOn` đổi thread từ điểm đặt trở xuống.',
    },
  ],
};
