export default {
  slug: 'rabbitmq-deep-dive-amqp',
  order: 57,
  title: 'RabbitMQ Deep Dive & AMQP Topologies',
  emoji: '🐇',
  description:
    'Làm chủ 4 loại AMQP Exchange, Publisher Confirms, Delayed Retry bằng TTL + DLX, Quorum Queues vs RabbitMQ Streams và Prefetch QoS.',
  project: {
    name: 'Resilient Order & Webhook Dispatcher',
    desc: 'Thiết kế topology RabbitMQ với Topic Exchange, Publisher Confirms, Exponential Backoff Retry (TTL + DLX) và Quorum Queues.',
  },
  problems: [
    'Producer gửi message đi nhưng bị mất âm thầm vì không bật Publisher Confirms hoặc routing key không khớp queue nào.',
    'Consumer nhận 10.000 message cùng lúc do không đặt Prefetch QoS, dẫn tới OOM crash và redeliver liên hoàn.',
    'Retry ngay lập tức khi service đối tác đang sập gây bão request; cần cơ chế delay retry tăng dần.',
  ],
  concepts: [
    {
      name: '4 Loại AMQP Exchanges (Direct, Topic, Fanout, Headers)',
      icon: '🔀',
      explain:
        'Producer trong RabbitMQ không gửi thẳng vào Queue mà gửi vào Exchange. Direct khớp chính xác routing key; Topic khớp wildcard (`*` = đúng 1 từ, `#` = 0 hoặc nhiều từ); Fanout phát tán tới mọi queue đã bind; Headers định tuyến dựa trên message headers.',
      tip: 'Topic Exchange (`order.created.vn`, `order.*.vn`, `order.#`) là lựa chọn linh hoạt nhất cho microservices.',
      example: `Binding: "order.*.vn"
Khớp:    "order.created.vn", "order.paid.vn"
Không:   "order.created.us", "order.v1.created.vn"`,
    },
    {
      name: 'Publisher Confirms & Mandatory Returns',
      icon: '✅',
      explain:
        'Bật `publisher-confirm-type: correlated` để broker gửi ACK/NACK bất đồng bộ xác nhận message đã được ghi an toàn vào Quorum Queue. Bật `mandatory: true` + `ReturnsCallback` để bắt các message không có queue nào nhận thay vì bị drop âm thầm.',
      tip: 'Không dùng AMQP Transactions (`txSelect`) vì chậm hơn Publisher Confirms tới 100 lần.',
      example: `spring.rabbitmq.publisher-confirm-type: correlated
spring.rabbitmq.publisher-returns: true
spring.rabbitmq.template.mandatory: true`,
    },
    {
      name: 'Delayed Retry Exponential Backoff (TTL + DLX)',
      icon: '⏳',
      explain:
        'RabbitMQ không có delay queue gốc, nhưng có thể ghép `x-message-ttl` + `x-dead-letter-exchange`: khi consumer NACK, đẩy sang `retry.5s.q` (TTL 5s, không có consumer). Hết 5s, message tự hết hạn và được DLX đẩy ngược về `main.q`.',
      tip: 'Luôn set TTL ở cấp Queue (tạo `retry.5s.q`, `retry.30s.q`, `retry.5m.q`) thay vì per-message TTL để tránh lỗi head-of-line blocking.',
      example: `QueueBuilder.durable("orders.retry.30s")
    .ttl(30_000)
    .deadLetterExchange("orders.main.ex")
    .build();`,
    },
    {
      name: 'Quorum Queues vs Classic vs RabbitMQ Streams',
      icon: '🏛️',
      explain:
        'Quorum Queues dùng Raft consensus, an toàn dữ liệu cao và thay thế Classic Mirrored Queues. RabbitMQ Streams (từ 3.9+) là append-only log giống Kafka: message không bị xóa sau khi đọc, hỗ trợ replay theo offset và throughput hàng triệu msg/s.',
      tip: 'Dùng Quorum Queue cho task queue/RPC cần xóa sau khi xử lý; dùng Stream khi cần fan-out tốc độ cao và replay.',
      example: `QueueBuilder.durable("payments.q").quorum().build();
// Hoặc Stream:
QueueBuilder.durable("events.stream").stream().build();`,
    },
    {
      name: 'Prefetch QoS & Memory/Disk Flow Control',
      icon: '🎚️',
      explain:
        '`basic.qos(prefetchCount)` giới hạn số message unacked tối đa mà 1 consumer được giữ. Khi RAM hoặc Disk của RabbitMQ vượt ngưỡng (`vm_memory_high_watermark`, mặc định 40%), broker kích hoạt Flow Control chặn toàn bộ Publisher để tự bảo vệ.',
      tip: 'Đặt `prefetch: 10..50` cho consumer bình thường; `prefetch: 1` nếu mỗi message xử lý rất nặng và cần chia đều tuyệt đối.',
      example: `spring.rabbitmq.listener.simple.prefetch: 20
spring.rabbitmq.listener.simple.acknowledge-mode: manual`,
    },
    {
      name: 'Federation & Shovel (Multi-Region / Migration)',
      icon: '🌉',
      explain:
        'Shovel là plugin di chuyển message liên tục từ queue nguồn sang exchange/queue đích (rất tốt khi migrate cluster hoặc nối WAN). Federation cho phép các broker ở nhiều region liên kết loosely-coupled mà không cần cluster Raft xuyên WAN.',
      tip: 'Không kéo dài 1 RabbitMQ cluster qua nhiều region WAN vì Raft/Erlang distribution rất nhạy cảm với network latency.',
      example: `rabbitmqctl set_parameter shovel my-shovel \\
  '{"src-uri": "amqp://src", "src-queue": "q1", "dest-uri": "amqp://dst"}'`,
    },
  ],
  diagram: {
    title: 'RabbitMQ Topic Exchange + Delayed Retry (TTL + DLX)',
    caption: 'Luồng Publisher Confirms, Main Quorum Queue, Retry TTL Queue và DLQ',
    nodes: [
      { id: 'pub', label: 'Publisher (Confirms)', desc: 'Confirm + Mandatory Return', layer: 'producer' },
      { id: 'ex', label: 'Topic Exchange', desc: 'Định tuyến order.*.vn', layer: 'exchange' },
      { id: 'main', label: 'Main Quorum Queue', desc: 'Prefetch QoS = 20', layer: 'queue' },
      { id: 'rty', label: 'Retry Queue (TTL 30s)', desc: 'Hết hạn -> DLX về Main', layer: 'retry' },
      { id: 'dlq', label: 'Dead Letter Queue', desc: 'Vượt max retries -> Alert', layer: 'dlq' },
    ],
    flows: [
      ['pub', 'ex', 'Publish + Confirm'],
      ['ex', 'main', 'Route Key Match'],
      ['main', 'rty', 'NACK (Retry < 3)'],
      ['rty', 'main', 'TTL Expired -> DLX'],
      ['main', 'dlq', 'Retry >= 3'],
    ],
  },
  demos: [
    {
      id: 'rabbitmq-dlx-java',
      label: 'Spring AMQP: Quorum Queue + Retry TTL + DLX',
      language: 'java',
      code: `import org.springframework.amqp.core.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitTopologyConfig {
  @Bean
  public TopicExchange ordersExchange() {
    return new TopicExchange("orders.ex");
  }

  @Bean
  public Queue mainQueue() {
    return QueueBuilder.durable("orders.main.q")
        .quorum()
        .deadLetterExchange("orders.retry.ex")
        .build();
  }

  @Bean
  public Queue retry30sQueue() {
    return QueueBuilder.durable("orders.retry.30s.q")
        .ttl(30_000)
        .deadLetterExchange("orders.ex")
        .build();
  }
}`,
    },
    {
      id: 'amqp-topic-matcher-js',
      label: 'JS: Kiểm tra khớp AMQP Topic Routing Key (* và #)',
      language: 'javascript',
      code: `function matchTopic(pattern, routingKey) {
  const p = pattern.split(".");
  const k = routingKey.split(".");
  function dfs(i, j) {
    if (i === p.length && j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === "#") {
      if (i === p.length - 1) return true;
      for (let skip = j; skip <= k.length; skip++) {
        if (dfs(i + 1, skip)) return true;
      }
      return false;
    }
    if (j === k.length) return false;
    if (p[i] === "*" || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  }
  return dfs(0, 0);
}

console.log("order.*.vn vs order.paid.vn:", matchTopic("order.*.vn", "order.paid.vn"));
console.log("order.# vs order.v2.paid.vn:", matchTopic("order.#", "order.v2.paid.vn"));`,
    },
  ],
  codingChallenges: [
    {
      id: 'amqp-topic-matcher',
      title: 'AMQP Topic Exchange Matcher',
      task: 'Viết hàm matchTopicRoutingKey(pattern, routingKey) trả về true/false theo chuẩn AMQP Topic Exchange: các từ phân tách bởi dấu `.`, `*` khớp đúng 1 từ, `#` khớp 0 hoặc nhiều từ.',
      fnName: 'matchTopicRoutingKey',
      starterCode: `function matchTopicRoutingKey(pattern, routingKey) {
  // TODO: tách theo "." và xử lý wildcard "*" (1 từ) và "#" (0..n từ)
  return false;
}`,
      solution: `function matchTopicRoutingKey(pattern, routingKey) {
  const p = String(pattern).split('.');
  const k = String(routingKey).split('.');
  function dfs(i, j) {
    if (i === p.length && j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === '#') {
      if (i === p.length - 1) return true;
      for (let skip = j; skip <= k.length; skip++) {
        if (dfs(i + 1, skip)) return true;
      }
      return false;
    }
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  }
  return dfs(0, 0);
}`,
      hint: 'Dùng đệ quy (i trên pattern, j trên routingKey); khi gặp "#", thử khớp 0, 1, 2... từ còn lại.',
      testCases: [
        { name: 'Star matches 1 word', args: ['order.*.vn', 'order.paid.vn'], expected: true },
        { name: 'Star does not match 2 words', args: ['order.*.vn', 'order.v2.paid.vn'], expected: false },
        { name: 'Hash matches multiple words', args: ['order.#.vn', 'order.v2.paid.vn'], expected: true },
        { name: 'Hash matches zero words', args: ['order.#.vn', 'order.vn'], expected: true },
      ],
      java: {
        starterCode: `public class AmqpTopicMatcher {
  public boolean matchTopicRoutingKey(String pattern, String routingKey) {
    // TODO: tách theo "\\\\." và khớp "*" (1 từ), "#" (0..n từ)
    return false;
  }
}`,
        solution: `public class AmqpTopicMatcher {
  public boolean matchTopicRoutingKey(String pattern, String routingKey) {
    String[] p = pattern.split("\\\\.");
    String[] k = routingKey.split("\\\\.");
    return dfs(p, k, 0, 0);
  }

  private boolean dfs(String[] p, String[] k, int i, int j) {
    if (i == p.length && j == k.length) return true;
    if (i == p.length) return false;
    if ("#".equals(p[i])) {
      if (i == p.length - 1) return true;
      for (int skip = j; skip <= k.length; skip++) {
        if (dfs(p, k, i + 1, skip)) return true;
      }
      return false;
    }
    if (j == k.length) return false;
    if ("*".equals(p[i]) || p[i].equals(k[j])) return dfs(p, k, i + 1, j + 1);
    return false;
  }
}`,
        junitTest: `@Test
void testAmqpTopicMatcher() {
  var m = new AmqpTopicMatcher();
  assertTrue(m.matchTopicRoutingKey("order.*.vn", "order.paid.vn"));
  assertTrue(m.matchTopicRoutingKey("order.#.vn", "order.vn"));
  assertFalse(m.matchTopicRoutingKey("order.*.vn", "order.v2.paid.vn"));
}`,
        checks: {
          mustContain: [
            { pattern: 'split\\(', label: 'Tách chuỗi theo dấu chấm' },
            { pattern: '"#"|"\\*"', label: 'Xử lý wildcard * và #' },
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
      q: 'Trong AMQP Topic Exchange, pattern "log.*.error" khớp với routing key nào?',
      options: ['log.error', 'log.auth.error', 'log.auth.jwt.error', 'auth.log.error'],
      answer: 1,
      explain: 'Ký tự * khớp đúng 1 từ, nên "log.*.error" khớp "log.auth.error".',
    },
    {
      q: 'Vì sao nên đặt TTL ở cấp Retry Queue thay vì đặt TTL từng message trong 1 queue chung?',
      options: [
        'RabbitMQ không hỗ trợ TTL theo message',
        'Tránh head-of-line blocking khi message TTL ngắn nằm sau message TTL dài',
        'Để tiết kiệm dung lượng ổ cứng',
        'Để bỏ qua Dead Letter Exchange',
      ],
      answer: 1,
      explain: 'RabbitMQ chỉ kiểm tra hết hạn ở đầu queue; nếu message đầu có TTL 10 phút, message TTL 5 giây phía sau sẽ bị kẹt.',
    },
    {
      q: 'Loại queue nào trong RabbitMQ dùng Raft consensus và được khuyến nghị cho production?',
      options: ['Classic Transient Queue', 'Quorum Queue', 'Priority Queue', 'Exclusive Queue'],
      answer: 1,
      explain: 'Quorum Queue sử dụng Raft consensus để đảm bảo an toàn dữ liệu và failover nhanh.',
    },
    {
      q: 'Prefetch Count (basic.qos) bằng 0 có ý nghĩa gì?',
      options: [
        'Consumer không nhận message nào',
        'Không giới hạn số message unacked đẩy về consumer (dễ gây OOM)',
        'Mỗi lần chỉ nhận 1 message',
        'Tự động ACK ngay lập tức',
      ],
      answer: 1,
      explain: 'Prefetch = 0 nghĩa là unlimited, có thể làm tràn RAM của consumer khi queue tồn đọng lớn.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🐇',
      title: 'Chọn đúng loại Queue',
      body: 'Dùng Quorum Queue cho work queue truyền thống cần xóa sau khi xử lý; dùng RabbitMQ Streams khi cần tốc độ cực cao và replay.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Luôn bật Publisher Confirms + Prefetch QoS',
      body: 'Thiếu Publisher Confirms có thể mất message âm thầm; thiếu Prefetch QoS có thể làm OOM consumer khi spike traffic.',
    },
  ],
}
