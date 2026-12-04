export default {
  slug: 'spring-async-messaging-caching',
  order: 8,
  title: 'Spring Async, Scheduling (ShedLock), Events, Caching, Kafka/RabbitMQ & Outbox',
  emoji: '⚡',
  description:
    'Xử lý bất đồng bộ với @Async & custom Executor, @Scheduled + ShedLock cho multi-instance, @TransactionalEventListener, @Cacheable & bẫy self-invocation/stampede, Spring Kafka/AMQP và Transactional Outbox Pattern.',
  project: {
    name: 'Reliable Event-Driven Order Pipeline',
    desc: 'Xây dựng luồng đặt hàng ghi DB + Outbox table trong cùng transaction, ShedLock chống chạy trùng cronjob và @Cacheable có TTL.',
  },
  problems: [
    {
      icon: '🔁',
      title: 'Cronjob `@Scheduled` chạy trùng N lần khi scale ra N pods',
      desc: 'Deploy 3 instance Spring Boot lên Kubernetes khiến `@Scheduled` gửi 3 email nhắc thanh toán giống hệt nhau cho cùng 1 khách hàng.',
    },
    {
      icon: '💥',
      title: 'Ghi DB thành công nhưng gửi Kafka thất bại gây lệch dữ liệu',
      desc: 'Gọi `kafkaTemplate.send()` ngay sau `orderRepo.save()`: nếu Kafka broker timeout hoặc app crash giữa chừng, đơn hàng đã lưu nhưng kho không bao giờ nhận được event.',
    },
    {
      icon: '🌊',
      title: '@Async dùng SimpleAsyncTaskExecutor mặc định tạo vô hạn thread',
      desc: 'Không khai báo `ThreadPoolTaskExecutor` (hoặc VirtualThreadTaskExecutor) khiến mỗi lời gọi `@Async` tạo một thread mới không giới hạn, gây OOM.',
    },
  ],
  concepts: [
    {
      name: '@Async & Custom Executor',
      icon: '🧵',
      explain:
        'Bật `@EnableAsync` và luôn khai báo bean `TaskExecutor` (hoặc bật `spring.threads.virtual.enabled=true`). Dùng `AsyncUncaughtExceptionHandler` để bắt lỗi của method trả về `void`.',
      tip: 'Cẩn thận bẫy self-invocation: gọi `this.sendEmailAsync()` trong cùng class sẽ chạy đồng bộ.',
      example: `@Async("ioExecutor")
public CompletableFuture<Void> sendReceipt(String orderId) { ... }`,
    },
    {
      name: '@Scheduled & ShedLock',
      icon: '⏰',
      explain:
        '`@Scheduled` chỉ chạy trên từng JVM độc lập. Khi chạy nhiều replica, dùng **ShedLock** (`@SchedulerLock(name = "...", lockAtMostFor = "5m")`) để khóa phân tán qua DB/Redis, đảm bảo chỉ 1 pod thực thi.',
      tip: 'Luôn đặt `lockAtMostFor` lớn hơn thời gian chạy tối đa dự kiến để tránh 2 pod chạy đè nhau.',
      example: `@Scheduled(cron = "0 */5 * * * *")
@SchedulerLock(name = "reconcilePayments", lockAtLeastFor = "30s", lockAtMostFor = "4m")
public void reconcile() { ... }`,
    },
    {
      name: 'Spring Cache (@Cacheable, @CacheEvict)',
      icon: '💾',
      explain:
        '`@Cacheable` chặn qua AOP Proxy: nếu có key trong Redis/Caffeine thì trả về luôn không chạy method. Dùng `@CacheEvict` hoặc `@CachePut` khi cập nhật dữ liệu. Lưu ý cấu hình TTL và `sync = true` để chống cache stampede.',
      tip: 'Dùng `sync = true` trên `@Cacheable` để chỉ 1 thread đi query DB khi cache vừa hết hạn.',
      example: `@Cacheable(value = "products", key = "#id", sync = true)
public ProductDto getProduct(Long id) { ... }`,
    },
    {
      name: 'Transactional Outbox Pattern',
      icon: '📤',
      explain:
        'Thay vì gọi Kafka trực tiếp trong `@Transactional`, hãy lưu bản ghi `OutboxEvent` vào cùng database transaction với nghiệp vụ chính. Một relay worker (polling hoặc Debezium CDC) sẽ đọc bảng outbox và phát lên Kafka với cơ chế at-least-once.',
      tip: 'Kết hợp Outbox ở producer với Idempotent Consumer (lưu `event_id` đã xử lý) ở phía nhận.',
      example: `orderRepo.save(order);
outboxRepo.save(new OutboxEvent("OrderCreated", payload)); // Cùng 1 DB TX`,
    },
    {
      name: 'Spring Kafka & Spring AMQP (RabbitMQ)',
      icon: '📨',
      explain:
        'Spring Kafka (`KafkaTemplate`, `@KafkaListener`) phù hợp event streaming throughput cao, replay theo offset; cấu hình `AckMode.MANUAL_IMMEDIATE` và Dead Letter Topic (`@RetryableTopic`). Spring AMQP (`RabbitTemplate`, `@RabbitListener`) mạnh về routing linh hoạt (Exchange/Queue) và DLQ.',
      tip: 'Luôn cấu hình Dead Letter Topic/Queue (DLT/DLQ) để không làm kẹt consumer khi gặp poison pill message.',
      example: `@RetryableTopic(attempts = "3", backoff = @Backoff(delay = 1000, multiplier = 2))
@KafkaListener(topics = "orders")
public void onOrder(OrderEvent evt) { ... }`,
    },
    {
      name: 'Context Propagation (MDC & Virtual Threads)',
      icon: '🧵',
      explain:
        'Khi chuyển từ HTTP thread sang `@Async` hoặc Executor khác, `MDC` (traceId) và `SecurityContext` trong `ThreadLocal` bị mất. Dùng Micrometer `ContextPropagatingTaskDecorator` (Spring 6+) để tự động truyền context sang worker thread.',
      tip: 'Đăng ký bean `ContextPropagatingTaskDecorator` để mọi `@Async` tự giữ nguyên `traceId`.',
      example: `@Bean TaskDecorator contextPropagatingTaskDecorator() {
  return new ContextPropagatingTaskDecorator();
}`,
    },
    {
      name: 'Spring Data Redis: Serializer & Lua Script',
      icon: '🟥',
      explain:
        '`RedisTemplate` mặc định dùng `JdkSerializationRedisSerializer` tạo key/value nhị phân khó đọc và dễ lỗi khi đổi class. Hãy dùng `StringRedisTemplate` hoặc `GenericJackson2JsonRedisSerializer`. Dùng `DefaultRedisScript` chạy Lua Script atomic cho Rate Limit/Lock.',
      tip: 'Spring Boot dùng **Lettuce** (non-blocking Netty) mặc định; chỉ cần 1 kết nối chia sẻ cho nhiều thread.',
      example: `Long ok = redis.execute(rateLimitScript, List.of("rl:" + userId), "10", "60");`,
    },
    {
      name: 'Spring Session (Redis Clustered Sessions)',
      icon: '🍪',
      explain:
        '`spring-session-data-redis` tự động thay thế `HttpSession` trong RAM Tomcat bằng session lưu trên Redis, giúp scale ngang nhiều pod mà không cần Sticky Session ở Load Balancer.',
      tip: 'Cấu hình `spring.session.timeout` và `redis.flush-mode=on-save` để tối ưu số lần ghi Redis.',
      example: `// Chỉ cần thêm spring-session-data-redis -> HttpSession tự động lưu vào Redis`,
    },
  ],
  diagram: {
    title: 'Transactional Outbox & ShedLock Architecture',
    caption: 'Atomic DB + Outbox -> Relay Worker -> Kafka -> Idempotent Consumer',
    nodes: [
      { id: 'svc', label: 'OrderService @Transactional', desc: 'Lưu Order + OutboxEvent cùng TX', layer: 'app' },
      { id: 'db', label: 'PostgreSQL', desc: 'orders + outbox_events', layer: 'db' },
      { id: 'relay', label: 'Outbox Relay / CDC', desc: 'Đọc chưa gửi & publish Kafka', layer: 'relay' },
      { id: 'kafka', label: 'Kafka Topic', desc: 'At-least-once delivery', layer: 'mq' },
    ],
    flows: [
      ['svc', 'db', 'Atomic Commit'],
      ['db', 'relay', 'Poll / Debezium'],
      ['relay', 'kafka', 'Publish Event'],
    ],
  },
  demos: [
    {
      id: 'spring-outbox-demo',
      label: 'Java: @TransactionalEventListener & Outbox',
      language: 'java',
      code: `import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CheckoutService {
    @Transactional
    public void completeOrder(String orderId) {
        // 1. Lưu nghiệp vụ chính
        // orderRepo.markPaid(orderId);
        // 2. Lưu Outbox trong cùng DB transaction -> không bao giờ mất event
        // outboxRepo.save(OutboxEvent.of("ORDER_PAID", orderId));
    }
}`,
    },
    {
      id: 'js-shedlock-sim',
      label: 'JS: Mô phỏng ShedLock Distributed Cron Lock',
      language: 'javascript',
      code: `const lockTable = new Map();

function tryAcquireLock(name, now, lockAtMostMs, owner) {
  const existing = lockTable.get(name);
  if (existing && existing.lockedUntil > now) {
    return false;
  }
  lockTable.set(name, { lockedUntil: now + lockAtMostMs, owner });
  return true;
}

console.log('Pod-1:', tryAcquireLock('billingJob', 1000, 60000, 'pod-1'));
console.log('Pod-2:', tryAcquireLock('billingJob', 1005, 60000, 'pod-2'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'outbox-relay-dispatcher',
      title: 'Outbox Relay Dispatcher với Idempotency',
      task: 'Viết hàm dispatchOutbox(events, sentIds) lọc các event có `status === "PENDING"` và `id` chưa nằm trong `sentIds`, đánh dấu chúng thành `"SENT"`, thêm `id` vào `sentIds`, và trả về số lượng event vừa gửi.',
      fnName: 'dispatchOutbox',
      starterCode: `function dispatchOutbox(events, sentIds) {
  // TODO: gửi các event PENDING chưa từng gửi
  return 0;
}`,
      solution: `function dispatchOutbox(events, sentIds) {
  let count = 0;
  for (const evt of events) {
    if (evt.status === 'PENDING' && !sentIds.has(evt.id)) {
      evt.status = 'SENT';
      sentIds.add(evt.id);
      count++;
    }
  }
  return count;
}`,
      hint: 'Duyệt mảng `events`, kiểm tra `evt.status === "PENDING"` và `!sentIds.has(evt.id)`.',
      testCases: [
        {
          name: 'Dispatches only pending and unseen events',
          run: `(() => { const s = new Set(['e1']); const ev = [{id:'e1',status:'PENDING'},{id:'e2',status:'PENDING'},{id:'e3',status:'SENT'}]; return dispatchOutbox(ev, s); })()`,
          expected: 1,
        },
        {
          name: 'All events already sent',
          run: `(() => { const s = new Set(['e1', 'e2']); const ev = [{id:'e1',status:'PENDING'},{id:'e2',status:'SENT'}]; return dispatchOutbox(ev, s); })()`,
          expected: 0,
        },
        {
          name: 'Dispatches multiple new pending events',
          run: `(() => { const s = new Set(); const ev = [{id:'e1',status:'PENDING'},{id:'e2',status:'PENDING'}]; return dispatchOutbox(ev, s); })()`,
          expected: 2,
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class OutboxRelay {
    public static class Event {
        public String id;
        public String status;
        public Event(String id, String status) { this.id = id; this.status = status; }
    }
    public int dispatch(List<Event> events, Set<String> sentIds) {
        return 0;
    }
}`,
        solution: `import java.util.*;

public class OutboxRelay {
    public static class Event {
        public String id;
        public String status;
        public Event(String id, String status) { this.id = id; this.status = status; }
    }
    public int dispatch(List<Event> events, Set<String> sentIds) {
        int count = 0;
        for (Event e : events) {
            if ("PENDING".equals(e.status) && sentIds.add(e.id)) {
                e.status = "SENT";
                count++;
            }
        }
        return count;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'sentIds\\.add', label: 'Kiểm tra và đánh dấu id đã gửi bằng Set' },
            { pattern: '"SENT"', label: 'Cập nhật trạng thái thành SENT' },
          ],
          mustNotContain: [
            { pattern: 'return 0;', label: 'Không trả về 0 cố định' },
          ],
        },
        junitTest: `@Test
void shouldDispatchPendingOnce() {
    var relay = new OutboxRelay();
    var sent = new HashSet<>(Set.of("e1"));
    var list = List.of(new OutboxRelay.Event("e1", "PENDING"), new OutboxRelay.Event("e2", "PENDING"));
    assertEquals(1, relay.dispatch(list, sent));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '📤',
      title: 'Outbox + Idempotent Consumer',
      body: 'Kết hợp Transactional Outbox ở phía gửi và bảng/Redis dedup event_id ở phía nhận để không bao giờ mất hoặc xử lý trùng sự kiện.',
    },
    {
      type: 'warning',
      icon: '⏰',
      title: 'ShedLock cho Multi-Pod',
      body: 'Mọi @Scheduled job khi chạy >= 2 pods đều phải gắn @SchedulerLock.',
    },
  ],
  quiz: [
    {
      q: 'ShedLock giải quyết vấn đề gì trong hệ thống Spring Boot chạy nhiều replica?',
      options: [
        'Tăng tốc độ query JPA',
        'Đảm bảo @Scheduled job chỉ chạy trên duy nhất 1 instance tại một thời điểm',
        'Mã hóa message Kafka',
        'Thay thế HikariCP',
      ],
      answer: 1,
      explain:
        'ShedLock dùng khóa phân tán (DB/Redis) để ngăn nhiều pod chạy trùng cùng một cronjob.',
    },
    {
      q: 'Transactional Outbox Pattern đảm bảo điều gì?',
      options: [
        'Ghi DB và ghi event vào bảng outbox diễn ra atomically trong cùng 1 local transaction',
        'Kafka không bao giờ bị down',
        'Không cần database',
        'Tự động rollback message đã gửi lên Kafka',
      ],
      answer: 0,
      explain:
        'Vì cùng nằm trong 1 DB transaction, hoặc cả nghiệp vụ và outbox đều commit, hoặc cả hai cùng rollback.',
    },
    {
      q: 'Thuộc tính `sync = true` trên `@Cacheable` có tác dụng gì?',
      options: [
        'Đồng bộ cache giữa nhiều trình duyệt',
        'Chỉ cho phép 1 thread tính toán/query DB khi cache miss (chống cache stampede)',
        'Xóa cache mỗi giây',
        'Tắt Redis',
      ],
      answer: 1,
      explain:
        '`sync = true` khóa theo cache key để các thread đồng thời chờ kết quả từ 1 thread duy nhất thay vì cùng đánh sập DB.',
    },
    {
      q: 'Phase nào của `@TransactionalEventListener` nên dùng để gửi email/event sau khi lưu đơn hàng?',
      options: [
        'BEFORE_COMMIT',
        'AFTER_COMMIT',
        'AFTER_ROLLBACK',
        'BEFORE_ROLLBACK',
      ],
      answer: 1,
      explain:
        '`AFTER_COMMIT` đảm bảo dữ liệu đã thực sự được commit vào DB trước khi phát side-effect ra ngoài.',
    },
    {
      q: 'Trong Spring Kafka, `@RetryableTopic` giúp giải quyết vấn đề gì?',
      options: [
        'Tự động tăng số partition',
        'Retry bất đồng bộ qua các topic trung gian và đẩy sang Dead Letter Topic (DLT) khi hết lượt',
        'Mã hóa message bằng AES',
        'Thay thế ZooKeeper',
      ],
      answer: 1,
      explain:
        '`@RetryableTopic` giúp không block partition chính khi retry và tự động chuyển poison-pill message sang DLT.',
    },
    {
      q: 'Vì sao nên tránh `JdkSerializationRedisSerializer` mặc định của `RedisTemplate` trên production?',
      options: [
        'Vì nó không hỗ trợ TTL',
        'Vì nó lưu dữ liệu nhị phân khó debug, phụ thuộc `serialVersionUID` và dễ gãy khi refactor class',
        'Vì nó chỉ chạy trên Jedis',
        'Vì nó không lưu được số nguyên',
      ],
      answer: 1,
      explain:
        'Nên dùng `StringRedisTemplate` hoặc JSON serializer (`GenericJackson2JsonRedisSerializer`).',
    },
  ],
};
