export default {
  slug: 'spring-senior-capstone',
  order: 15,
  title: 'Senior Spring Boot Capstone: Flash-Sale Order Platform (5,000 RPS & 10 NFR)',
  emoji: '🏆',
  description:
    'Dự án tổng hợp cấp Senior: thiết kế Flash-Sale Order Platform (500 sản phẩm, 5.000 RPS) với Spring Modulith, Atomic Inventory Reservation, Idempotency-Key, Outbox, Circuit Breaker, HikariCP Little’s Law, OTel & Pre-Mortem.',
  project: {
    name: 'Flash-Sale Order Platform (Modular Monolith)',
    desc: 'Xây dựng 4 module (catalog, inventory, orders, payments) trên Spring Boot + Postgres + Kafka, chứng minh 10 NFR bằng test đồng thời, k6 load test và ADR.',
  },
  problems: [
    {
      icon: '📉',
      title: 'Oversell tồn kho: 500 chiếc nhưng bán thành 518 đơn lúc 20:00',
      desc: 'Đọc stock rồi trừ ở tầng Java (`READ_COMMITTED`) khiến nhiều thread cùng thấy `stock = 1` và tạo đơn thành công.',
    },
    {
      icon: '⏳',
      title: 'Payment Gateway chậm 30s làm sập luôn API đặt hàng POST /orders',
      desc: 'Gọi thanh toán đồng bộ bên trong `@Transactional` khiến HikariCP connection pool cạn sạch trong 2 giây đầu flash-sale.',
    },
    {
      icon: '👻',
      title: 'Mất sự kiện OrderPaid khi app crash giữa DB commit và Kafka publish',
      desc: 'Đơn hàng đã thu tiền nhưng hệ thống giao hàng không bao giờ nhận được event `OrderPaid`.',
    },
  ],
  concepts: [
    {
      name: 'Modular Monolith 4 Modules (Spring Modulith)',
      icon: '🧱',
      explain:
        'Chia hệ thống thành 4 module `catalog`, `inventory`, `orders`, `payments` với `internal/` đóng gói chặt chẽ. Khóa ranh giới bằng `ApplicationModules.verify()` và ArchUnit trong CI.',
      tip: 'Domain package không được import Spring/JPA; giao tiếp liên module qua Domain Events.',
      example: `ApplicationModules.of(FlashSaleApp.class).verify();`,
    },
    {
      name: 'Zero-Oversell Inventory Concurrency',
      icon: '🔒',
      explain:
        'Bảo toàn bất biến `sold + available = 500` dưới tải 200+ concurrent threads bằng Atomic SQL UPDATE (`WHERE available >= :qty`) hoặc `@Version` Optimistic Lock kết hợp retry.',
      tip: 'Atomic SQL UPDATE `UPDATE inventory SET available = available - :qty WHERE sku = :sku AND available >= :qty` cho throughput cao nhất ở flash-sale.',
      example: `int updated = inventoryRepo.reserveAtomic(sku, qty);
if (updated == 0) throw new OutOfStockException(sku);`,
    },
    {
      name: 'Idempotency-Key & Cursor Pagination',
      icon: '🔑',
      explain:
        '`POST /orders` bắt buộc nhận `Idempotency-Key`: lưu bảng `idempotency_records` (unique constraint) trong cùng DB transaction để trả về cùng 1 đơn hàng khi client double-submit. `GET /orders?cursor=...` dùng Keyset Pagination thay cho `OFFSET`.',
      tip: 'Không dùng Redis đơn lẻ cho Idempotency-Key thanh toán; phải gắn với DB transaction.',
      example: `WHERE (created_at, id) < (:cursorTs, :cursorId) ORDER BY created_at DESC, id DESC LIMIT 20`,
    },
    {
      name: 'Async Payment, Outbox & Circuit Breaker',
      icon: '📤',
      explain:
        'Tách thanh toán khỏi `POST /orders` (giữ hàng TTL 10 phút, hết hạn tự nhả). Khi thanh toán thành công, ghi `OrderPaid` vào bảng Outbox trong cùng transaction; Relay/CDC phát lên Kafka kèm Resilience4j Circuit Breaker + Timeout cho upstream.',
      tip: 'Luôn test kịch bản "kill app giữa DB commit và Kafka publish" để chứng minh không mất event.',
      example: `// Outbox + Idempotent Consumer đảm bảo không mất và không nhân đôi OrderPaid`,
    },
    {
      name: 'Little’s Law HikariCP & RED/OTel Observability',
      icon: '📊',
      explain:
        'Tính kích thước HikariCP theo Little’s Law (`L = λ × W`) thay vì đoán mò. Xuất RED metrics (Rate, Errors, Duration histogram p95/p99), traceId xuyên suốt HTTP -> Kafka -> Consumer và structured JSON logs.',
      tip: 'Theo dõi `hikaricp.connections.pending` trong load test để phát hiện sớm nghẽn pool.',
      example: `// 5000 RPS * 5ms DB time = 25 active connections trung bình`,
    },
    {
      name: 'ADR, k6 Load Testing & Pre-Mortem',
      icon: '📝',
      explain:
        'Mọi quyết định kiến trúc lớn (chọn Atomic SQL vs Pessimistic Lock, Polling vs CDC Outbox, Async Payment) đều phải viết ADR <= 1 trang, kèm kịch bản k6 load test và Pre-mortem 5 cách hệ thống có thể sập lúc 20:01.',
      tip: 'Dự đoán bottleneck trước khi chạy k6 và đối chiếu với số đo thực tế.',
      example: `// Pre-mortem: 1. Oversell, 2. Pool exhaustion, 3. Retry storm, 4. Kafka lag, 5. OOM`,
    },
  ],
  diagram: {
    title: 'Flash-Sale Order Platform Architecture',
    caption: 'Gateway -> Orders (Idempotent) -> Inventory (Atomic) -> Outbox -> Kafka/Payments',
    nodes: [
      { id: 'gw', label: 'API Gateway / RateLimit', desc: '5,000 RPS Edge Protection', layer: 'edge' },
      { id: 'ord', label: 'Orders Module', desc: 'Idempotency-Key + Cursor API', layer: 'm1' },
      { id: 'inv', label: 'Inventory Module', desc: 'Atomic Reserve (500 stock)', layer: 'm2' },
      { id: 'outbox', label: 'Outbox + Kafka', desc: 'OrderPaid Event Relay', layer: 'mq' },
      { id: 'pay', label: 'Payments Module', desc: 'Async + CircuitBreaker', layer: 'm3' },
    ],
    flows: [
      ['gw', 'ord', 'POST /orders'],
      ['ord', 'inv', 'Atomic Reserve'],
      ['ord', 'outbox', 'Same DB TX'],
      ['outbox', 'pay', 'Async Payment'],
    ],
  },
  demos: [
    {
      id: 'spring-capstone-atomic-demo',
      label: 'Java: Idempotent Flash-Sale Reservation + Outbox',
      language: 'java',
      code: `@Service
public class FlashSaleOrderService {
    @Transactional
    public OrderResult placeOrder(String idempotencyKey, String sku, int qty) {
        var existing = idempotencyRepo.findByKey(idempotencyKey);
        if (existing.isPresent()) return existing.get().toResult();

        int updated = inventoryRepo.reserveAtomic(sku, qty);
        if (updated == 0) throw new IllegalStateException("OUT_OF_STOCK");

        Order order = orderRepo.save(Order.pending(sku, qty));
        idempotencyRepo.save(idempotencyKey, order.getId());
        outboxRepo.save("OrderCreated", order.getId());
        return OrderResult.created(order.getId());
    }
}`,
    },
    {
      id: 'js-flash-sale-sim',
      label: 'JS: Mô phỏng Flash-Sale Zero-Oversell + Idempotency',
      language: 'javascript',
      code: `function runFlashSale(requests, initialStock) {
  let stock = initialStock;
  const idem = new Map();
  let created = 0, deduped = 0, oos = 0;

  for (const r of requests) {
    if (idem.has(r.key)) { deduped++; continue; }
    if (stock >= r.qty) {
      stock -= r.qty;
      idem.set(r.key, 'ORDER-' + (created + 1));
      created++;
    } else {
      oos++;
    }
  }
  return { remainingStock: stock, created, deduped, outOfStock: oos };
}

console.log(JSON.stringify(runFlashSale([
  { key: 'k1', qty: 1 }, { key: 'k1', qty: 1 }, { key: 'k2', qty: 2 }, { key: 'k3', qty: 1 }
], 2)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'flash-sale-idempotent-reserve',
      title: 'Flash-Sale Idempotent Inventory Reserve',
      task: 'Viết hàm reserveFlashSale(requests, initialStock) xử lý tuần tự mảng `{ key, qty }`: nếu `key` đã có trong map idempotency thì trả về kết quả cũ (không trừ kho lại); nếu `stock >= qty` thì trừ kho và ghi nhận `"RESERVED"`; ngược lại ghi nhận `"OUT_OF_STOCK"`. Trả về `{ remainingStock, results }`.',
      fnName: 'reserveFlashSale',
      starterCode: `function reserveFlashSale(requests, initialStock) {
  // TODO: xử lý idempotencyKey và chống oversell
  return { remainingStock: initialStock, results: [] };
}`,
      solution: `function reserveFlashSale(requests, initialStock) {
  let stock = initialStock;
  const seen = new Map();
  const results = [];
  for (const r of requests) {
    if (seen.has(r.key)) {
      results.push(seen.get(r.key));
      continue;
    }
    if (stock >= r.qty) {
      stock -= r.qty;
      seen.set(r.key, 'RESERVED');
      results.push('RESERVED');
    } else {
      results.push('OUT_OF_STOCK');
    }
  }
  return { remainingStock: stock, results };
}`,
      hint: 'Lưu kết quả theo `r.key` vào `Map`; nếu gặp lại `r.key` thì trả về kết quả đã lưu mà không trừ `stock`.',
      testCases: [
        {
          name: 'Reserves stock normally',
          args: [[{ key: 'k1', qty: 2 }, { key: 'k2', qty: 1 }], 5],
          expected: { remainingStock: 2, results: ['RESERVED', 'RESERVED'] },
        },
        {
          name: 'Deduplicates repeated idempotency key',
          args: [[{ key: 'k1', qty: 2 }, { key: 'k1', qty: 2 }], 3],
          expected: { remainingStock: 1, results: ['RESERVED', 'RESERVED'] },
        },
        {
          name: 'Rejects when out of stock',
          args: [[{ key: 'k1', qty: 2 }, { key: 'k2', qty: 2 }], 3],
          expected: { remainingStock: 1, results: ['RESERVED', 'OUT_OF_STOCK'] },
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class FlashSaleReserver {
    public record Req(String key, int qty) {}
    public record Summary(int remainingStock, List<String> results) {}

    public Summary reserve(List<Req> requests, int initialStock) {
        return new Summary(initialStock, List.of());
    }
}`,
        solution: `import java.util.*;

public class FlashSaleReserver {
    public record Req(String key, int qty) {}
    public record Summary(int remainingStock, List<String> results) {}

    public Summary reserve(List<Req> requests, int initialStock) {
        int stock = initialStock;
        Map<String, String> seen = new HashMap<>();
        List<String> results = new ArrayList<>();
        for (Req r : requests) {
            if (seen.containsKey(r.key())) {
                results.add(seen.get(r.key()));
                continue;
            }
            if (stock >= r.qty()) {
                stock -= r.qty();
                seen.put(r.key(), "RESERVED");
                results.add("RESERVED");
            } else {
                results.add("OUT_OF_STOCK");
            }
        }
        return new Summary(stock, results);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'seen\\.containsKey', label: 'Kiểm tra Idempotency-Key trước khi trừ kho' },
            { pattern: 'OUT_OF_STOCK', label: 'Trả về OUT_OF_STOCK khi hết hàng' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldBeIdempotentAndPreventOversell() {
    var r = new FlashSaleReserver().reserve(
        List.of(new FlashSaleReserver.Req("k1", 2), new FlashSaleReserver.Req("k1", 2)), 3);
    assertEquals(1, r.remainingStock());
}`,
      },
    },
  ],
  caseStudy: {
    id: 'case-flash-sale-premortem',
    title: 'Pre-Mortem 20:01: 5 cách Flash-Sale có thể sập',
    scenario: 'Hệ thống mở bán 500 điện thoại lúc 20:00 với 5.000 RPS. Bạn cần dự đoán 5 điểm sập tiềm tàng vào 20:01 và chứng minh thiết kế đã chặn từng điểm.',
    context: ['5,000 RPS burst trong 2 phút đầu', 'Payment gateway thỉnh thoảng chậm 30s hoặc trả 503'],
    steps: [
      { title: 'Dự đoán Bottleneck đầu tiên', prompt: 'Thành phần nào bão hòa trước tiên ở 5.000 RPS?', hint: 'DB connection pool / hot row contention.' },
      { title: 'Xử lý khi Payment chết 5 phút', prompt: 'Hàng đang giữ đi đâu và hệ thống tự hồi phục thế nào?', hint: 'Reservation TTL 10 phút + Circuit Breaker.' },
    ],
    expertAnalysis: '1) Oversell -> Atomic SQL UPDATE. 2) Pool exhaustion -> Tách Payment async + Little’s Law sizing. 3) Retry Storm -> Chỉ retry idempotent có jitter + Circuit Breaker. 4) Mất OrderPaid -> Transactional Outbox. 5) IDOR/Double-submit -> @PreAuthorize + Idempotency-Key.',
    rubric: ['Nhận diện hot-row & HikariCP bottleneck', 'Cô lập lỗi Payment bằng Async + Circuit Breaker', 'Có cơ chế nhả hàng TTL & Outbox'],
  },
  challenge: {
    title: 'Thiết kế Flash-Sale Order Platform đạt 10 NFR',
    brief: 'Thiết kế kiến trúc Modular Monolith 4 module (catalog, inventory, orders, payments) đạt 5.000 RPS.',
    scale: ['5,000 RPS', '500 items flash-sale', 'p99 < 150ms cho POST /orders'],
    requirements: ['Zero oversell', 'Idempotency-Key', 'Outbox OrderPaid', 'IDOR-free', 'Zero-downtime Flyway'],
    steps: [
      { title: 'Viết 3 ADR cốt lõi', prompt: 'Chọn Atomic SQL vs Pessimistic, Polling vs CDC Outbox, Async Payment.' },
      { title: 'Định nghĩa bằng chứng đo được', prompt: 'Gắn mỗi NFR với test/metric k6 & Prometheus cụ thể.' },
    ],
    rubric: ['Đủ 4 module ranh giới sạch', 'Có bằng chứng test đồng thời >= 200 threads', 'Có tính toán HikariCP theo Little’s Law'],
  },
  templates: [
    {
      id: 'spring-capstone-10nfr-scorecard',
      title: 'Template: Senior Capstone 10-NFR Scorecard & ADR Checklist',
      filename: 'spring-capstone-scorecard.md',
      content: `# Flash-Sale Capstone — 10 NFR Verification Scorecard
1. Zero Oversell: Test >= 200 concurrent threads -> sold + available == 500.
2. Idempotency: Parallel POST /orders với cùng Idempotency-Key -> trả cùng 1 orderId.
3. Outbox Reliability: Kill app giữa DB commit và Kafka publish -> không mất OrderPaid.
4. Upstream Fault Isolation: Payment chậm 30s -> p99 POST /orders không đổi.
5. HikariCP Sizing: Tính theo Little's Law, theo dõi hikaricp.connections.pending == 0.
6. Security: @PreAuthorize chống IDOR + JWT iss/aud/exp verified.
7. Observability: RED metrics + traceId xuyên HTTP -> Kafka -> Consumer.
8. Zero-Downtime Migration: Flyway Expand-Contract chạy song song v1/v2.
9. Module Boundaries: ApplicationModules.verify() + ArchUnit PASS trong CI.
10. Graceful Shutdown: Rolling restart dưới tải k6 -> 0 lỗi 5xx.`,
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '🏆',
      title: 'Tư duy cấp Senior',
      body: 'Chạy được thôi là chưa đủ: phải đoán trước failure mode, chọn trade-off có ADR và chứng minh bằng test đồng thời + số đo k6/Prometheus.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Không tin vào tuyên bố suông',
      body: 'Mỗi NFR (zero-oversell, idempotency, graceful shutdown, outbox) phải có test tự động hoặc biểu đồ load test chứng minh.',
    },
  ],
  quiz: [
    {
      q: 'Trong Flash-Sale 500 sản phẩm dưới tải 5.000 RPS, cách nào chống oversell hiệu quả và ít contention nhất?',
      options: [
        'Đọc `stock` lên Java rồi `if (stock > 0)` trừ bằng tay',
        'Atomic SQL `UPDATE inventory SET available = available - :qty WHERE sku = :sku AND available >= :qty`',
        'Dùng `synchronized` trên Controller',
        'Đặt `open-in-view=true`',
      ],
      answer: 1,
      explain:
        'Atomic SQL UPDATE thực hiện kiểm tra và trừ tồn kho trong 1 câu lệnh nguyên tử ở DB, tránh race condition và giảm thời gian giữ lock.',
    },
    {
      q: 'Vì sao phải tách lời gọi Payment Gateway chậm 10–30s ra khỏi `POST /orders`?',
      options: [
        'Để không giữ HikariCP connection và Tomcat thread suốt 30s làm sập toàn bộ API đặt hàng',
        'Vì Spring không cho gọi HTTP trong Controller',
        'Vì Kafka yêu cầu',
        'Để tắt `@Transactional`',
      ],
      answer: 0,
      explain:
        'Giữ DB connection và HTTP thread chờ 30s sẽ làm cạn pool trong vài giây khi có spike traffic.',
    },
    {
      q: 'Để chứng minh không mất `OrderPaid` khi app crash giữa DB commit và Kafka publish, cần kết hợp cặp cơ chế nào?',
      options: [
        'H2 + `@Scheduled`',
        'Transactional Outbox + Idempotent Consumer',
        'OSIV + L2 Cache',
        'CORS + CSRF',
      ],
      answer: 1,
      explain:
        'Outbox đảm bảo không mất event khi commit DB; Idempotent Consumer đảm bảo không xử lý trùng khi relay gửi lại.',
    },
    {
      q: 'Định luật Little (Little’s Law: `L = λ × W`) giúp tính toán điều gì trong Capstone?',
      options: [
        'Số lượng `@RestController` cần viết',
        'Số lượng DB connection hoạt động đồng thời (`L`) dựa trên RPS (`λ`) và thời gian query (`W`)',
        'Kích thước file JAR',
        'Số lượng JWT claims',
      ],
      answer: 1,
      explain:
        'Little’s Law giúp định cỡ HikariCP pool dựa trên tải và độ trễ DB thực tế thay vì đoán mò.',
    },
    {
      q: 'Trong phân trang `GET /orders?cursor=...` khi đơn mới liên tục được chèn vào, vì sao Cursor Pagination tốt hơn `OFFSET`?',
      options: [
        'Vì không bị lệch/trùng bản ghi khi có dòng mới chèn vào và giữ hiệu năng O(log N) nhờ index',
        'Vì `OFFSET` không chạy trên PostgreSQL',
        'Vì Cursor không cần `ORDER BY`',
        'Vì Cursor tự động cache trên Redis',
      ],
      answer: 0,
      explain:
        'Keyset/Cursor pagination dùng `WHERE (created_at, id) < (...)` nên ổn định tuyệt đối khi dữ liệu thay đổi.',
    },
  ],
};
