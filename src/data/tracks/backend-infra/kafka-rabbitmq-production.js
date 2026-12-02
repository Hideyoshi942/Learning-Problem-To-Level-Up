export default {
  slug: 'kafka-rabbitmq-production',
  order: 43,
  title: 'Kafka & RabbitMQ Production',
  emoji: '📨',
  description:
    'Làm chủ Event-Driven Architecture ở quy mô production: Kafka Log Segments, ISR & acks=all, CooperativeStickyAssignor, Consumer Lag & Backpressure, Transactional Outbox + Debezium CDC, Schema Registry và RabbitMQ Quorum Queues.',
  project: {
    name: 'Order & Payment Event Backbone',
    desc: 'Thiết kế hệ thống xử lý đơn hàng chịu tải cao với Kafka (acks=all, min.insync.replicas, DLT, Debezium Outbox) và RabbitMQ Quorum Queues cho tác vụ RPC/Delayed Retry.',
  },
  problems: [
    'Mất message khi broker leader crash dù đã cấu hình replication factor = 3.',
    'Consumer Group bị "Stop-the-World" rebalance liên tục khi 1 pod Kubernetes restart hoặc scale.',
    'Dual-write bug: lưu DB thành công nhưng publish Kafka thất bại (hoặc ngược lại) gây lệch dữ liệu.',
    'Producer gửi schema mới làm crash toàn bộ downstream consumers.',
  ],
  concepts: [
    {
      name: 'Kafka Log Segments, ISR & acks=all',
      icon: '🧱',
      explain:
        'Mỗi Partition trong Kafka là một append-only commit log được chia thành các Log Segments (.log, .index, .timeindex). Replication hoạt động qua In-Sync Replicas (ISR). Để chống mất dữ liệu tuyệt đối (zero data loss), phải kết hợp acks=all trên Producer, min.insync.replicas=2 và replication.factor=3 trên Topic/Broker.',
      tip: 'Nếu chỉ đặt acks=all mà min.insync.replicas=1 thì khi chỉ còn 1 leader sống, producer vẫn ghi thành công và mất dữ liệu nếu leader đó chết ngay sau đó.',
      example: `# application.yml (Spring Kafka Producer)
spring:
  kafka:
    producer:
      acks: all
      retries: 2147483647
      properties:
        enable.idempotence: true
        max.in.flight.requests.per.connection: 5
        delivery.timeout.ms: 120000`,
    },
    {
      name: 'Consumer Group Rebalancing (CooperativeStickyAssignor)',
      icon: '🔄',
      explain:
        'Eager rebalancing (Range/RoundRobin) thu hồi toàn bộ partition của mọi consumer rồi chia lại, gây gián đoạn xử lý (stop-the-world). CooperativeStickyAssignor chỉ thu hồi và chuyển giao những partition thực sự cần di chuyển, giữ nguyên các partition còn lại.',
      tip: 'Kết hợp CooperativeStickyAssignor với group.instance.id (Static Membership) để tránh rebalance khi pod restart nhanh trong Kubernetes.',
      example: `spring:
  kafka:
    consumer:
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        session.timeout.ms: 45000
        heartbeat.interval.ms: 3000`,
    },
    {
      name: 'Consumer Lag & Backpressure',
      icon: '📉',
      explain:
        'Consumer Lag = Log-End-Offset (LEO) - Current-Offset. Khi lag tăng liên tục, consumer không theo kịp tốc độ producer. Cần kiểm soát max.poll.records, max.poll.interval.ms, tách xử lý nặng sang worker pool hoặc dùng pause()/resume() để tạo backpressure thay vì để consumer bị kick khỏi group.',
      tip: 'Nếu xử lý 1 batch mất > max.poll.interval.ms (mặc định 5 phút), broker coi consumer đã chết và kích hoạt rebalance liên hoàn.',
      example: `// Giảm max.poll.records để tránh timeout khi mỗi record xử lý lâu
@Bean
public ConcurrentKafkaListenerContainerFactory<String, OrderEvent> kafkaListenerContainerFactory(
        ConsumerFactory<String, OrderEvent> cf) {
  var factory = new ConcurrentKafkaListenerContainerFactory<String, OrderEvent>();
  factory.setConsumerFactory(cf);
  factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE);
  return factory;
}`,
    },
    {
      name: 'Transactional Outbox + Debezium CDC',
      icon: '📤',
      explain:
        'Không bao giờ thực hiện dual-write (ghi DB rồi gọi kafkaTemplate.send()). Thay vào đó, ghi business entity và bảng outbox_events trong cùng 1 ACID transaction của PostgreSQL/MySQL. Debezium đọc WAL/binlog (CDC) và đẩy event lên Kafka với độ trễ thấp và đảm bảo at-least-once.',
      tip: 'Consumer phải thiết kế Idempotent (dùng event_id làm khóa chống trùng) vì CDC đảm bảo at-least-once delivery.',
      example: `@Transactional
public Order placeOrder(CreateOrderCmd cmd) {
  Order saved = orderRepo.save(Order.from(cmd));
  outboxRepo.save(OutboxEvent.of("Order", saved.getId(), "OrderCreated", toJson(saved)));
  return saved; // Commit 1 transaction duy nhất!
}`,
    },
    {
      name: 'Schema Registry (Avro / Protobuf)',
      icon: '📜',
      explain:
        'Confluent Schema Registry lưu trữ và quản lý phiên bản schema tách biệt khỏi payload. Producer chỉ gửi schema ID (5 bytes header) + binary payload, giúp giảm băng thông và kiểm soát Compatibility (BACKWARD, FORWARD, FULL) trước khi deploy.',
      tip: 'Luôn chọn BACKWARD hoặc FULL compatibility trong production để consumer mới đọc được dữ liệu cũ và không làm gãy consumer cũ.',
      example: `spring:
  kafka:
    properties:
      schema.registry.url: http://schema-registry:8081
      specific.avro.reader: true
      value.subject.name.strategy: io.confluent.kafka.serializers.subject.TopicRecordNameStrategy`,
    },
    {
      name: 'RabbitMQ Quorum Queues, Prefetch QoS & DLX',
      icon: '🐇',
      explain:
        'Trong RabbitMQ production, Quorum Queues (dựa trên Raft consensus) thay thế Classic Mirrored Queues để đảm bảo an toàn dữ liệu. Luôn cấu hình Prefetch Count (basicQos) để tránh 1 consumer ôm hết message gây OOM, và gắn Dead Letter Exchange (DLX) để hứng message lỗi.',
      tip: 'Đặt prefetch_count = 10..50 cho tác vụ IO-bound; tránh để 0 (unlimited) vì RabbitMQ sẽ đẩy toàn bộ queue vào RAM của consumer đầu tiên.',
      example: `@Bean
public Queue orderQueue() {
  return QueueBuilder.durable("orders.process.q")
      .quorum()
      .deadLetterExchange("orders.dlx")
      .deadLetterRoutingKey("orders.dlq")
      .build();
}`,
    },
  ],
  demos: [
    {
      title: 'Spring Kafka @KafkaListener + Manual Ack + Dead Letter Topic (DLT)',
      language: 'java',
      code: `import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.retry.annotation.Backoff;
import org.springframework.stereotype.Component;

@Component
public class OrderEventConsumer {

    @RetryableTopic(
        attempts = "3",
        backoff = @Backoff(delay = 1000, multiplier = 2.0),
        dltTopicSuffix = ".dlt"
    )
    @KafkaListener(topics = "orders.created", groupId = "payment-service")
    public void onOrderCreated(ConsumerRecord<String, String> record, Acknowledgment ack) {
        String eventId = record.key();
        String payload = record.value();

        // 1. Idempotency check (Redis / DB unique constraint)
        if (alreadyProcessed(eventId)) {
            ack.acknowledge();
            return;
        }

        // 2. Xử lý nghiệp vụ
        processPayment(payload);

        // 3. Commit offset thủ công sau khi xử lý thành công
        ack.acknowledge();
    }

    @DltHandler
    public void handleDlt(ConsumerRecord<String, String> record) {
        System.err.println("Moved to DLT: key=" + record.key() + ", partition=" + record.partition());
    }

    private boolean alreadyProcessed(String eventId) { return false; }
    private void processPayment(String payload) { /* business logic */ }
}`,
    },
    {
      title: 'Tính toán Partition Assignment & Consumer Lag theo thời gian thực',
      language: 'javascript',
      code: `function analyzeConsumerLag(partitions, consumers) {
  const sortedConsumers = [...consumers].sort();
  const assignments = {};
  sortedConsumers.forEach((c) => (assignments[c] = []));

  let totalLag = 0;
  let maxLag = 0;

  partitions.forEach((p, idx) => {
    const owner = sortedConsumers[idx % sortedConsumers.length];
    const lag = Math.max(0, p.leo - p.currentOffset);
    totalLag += lag;
    if (lag > maxLag) maxLag = lag;
    assignments[owner].push({ partition: p.id, lag });
  });

  return { assignments, totalLag, maxLag };
}

const partitions = [
  { id: 0, leo: 10500, currentOffset: 10420 },
  { id: 1, leo: 9800, currentOffset: 8200 },
  { id: 2, leo: 11200, currentOffset: 11200 },
  { id: 3, leo: 7600, currentOffset: 7100 },
];

const report = analyzeConsumerLag(partitions, ['pod-b', 'pod-a']);
console.log('Total Lag:', report.totalLag);
console.log('Max Partition Lag:', report.maxLag);
console.log('Assignments:', JSON.stringify(report.assignments));`,
    },
  ],
  codingChallenges: [
    {
      id: 'kafka-partition-lag',
      title: 'Tính tổng Consumer Lag & phát hiện Partition nghẽn',
      task: 'Viết hàm computeLagSummary(partitions, lagThreshold) nhận mảng partitions [{ id, leo, currentOffset }] và ngưỡng lagThreshold. Trả về { totalLag, laggingPartitions } trong đó totalLag là tổng lag (không âm) của mọi partition, và laggingPartitions là mảng id các partition có lag > lagThreshold (giữ nguyên thứ tự).',
      fnName: 'computeLagSummary',
      starterCode: `function computeLagSummary(partitions, lagThreshold) {
  // TODO: Tính totalLag và lọc các partition có lag > lagThreshold
  return { totalLag: 0, laggingPartitions: [] };
}`,
      solution: `function computeLagSummary(partitions, lagThreshold) {
  let totalLag = 0;
  const laggingPartitions = [];
  for (const p of partitions) {
    const lag = Math.max(0, p.leo - p.currentOffset);
    totalLag += lag;
    if (lag > lagThreshold) {
      laggingPartitions.push(p.id);
    }
  }
  return { totalLag, laggingPartitions };
}`,
      hint: 'Với mỗi partition, lag = Math.max(0, p.leo - p.currentOffset). Cộng dồn vào totalLag và push p.id nếu lag > lagThreshold.',
      testCases: [
        {
          name: 'Phát hiện 2 partition vượt ngưỡng',
          args: [
            [
              { id: 0, leo: 1000, currentOffset: 950 },
              { id: 1, leo: 2000, currentOffset: 1200 },
              { id: 2, leo: 500, currentOffset: 100 },
            ],
            300,
          ],
          expected: { totalLag: 1250, laggingPartitions: [1, 2] },
        },
        {
          name: 'Không có partition nào vượt ngưỡng',
          args: [
            [
              { id: 0, leo: 100, currentOffset: 100 },
              { id: 1, leo: 250, currentOffset: 200 },
            ],
            100,
          ],
          expected: { totalLag: 50, laggingPartitions: [] },
        },
        {
          name: 'Xử lý offset lớn hơn leo (lag âm -> 0)',
          args: [[{ id: 0, leo: 100, currentOffset: 120 }], 0],
          expected: { totalLag: 0, laggingPartitions: [] },
        },
      ],
      java: {
        starterCode: `public class OrderOutboxService {
    public void publishOrder(String orderId, String payload) {
        // TODO: Lưu order và outbox event trong cùng 1 @Transactional
    }
}`,
        solution: `import org.springframework.transaction.annotation.Transactional;

public class OrderOutboxService {
    @Transactional
    public void publishOrder(String orderId, String payload) {
        saveOrder(orderId, payload);
        saveOutboxEvent(orderId, payload);
    }

    private void saveOrder(String orderId, String payload) {}
    private void saveOutboxEvent(String orderId, String payload) {}
}`,
        checks: {
          mustContain: [
            { pattern: '@Transactional', label: 'Dùng @Transactional để đảm bảo atomic DB + Outbox' },
            { pattern: 'saveOutboxEvent', label: 'Ghi sự kiện vào bảng Outbox' },
          ],
        },
        junitTest: `@Test
void shouldSaveOrderAndOutboxAtomically() {
    OrderOutboxService svc = new OrderOutboxService();
    svc.publishOrder("ORD-1", "{}");
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh Dual-Write Anti-Pattern',
      body: 'Gọi DB.save() rồi kafkaTemplate.send() trong cùng method không đảm bảo atomicity. Nếu Kafka timeout hoặc app crash sau khi DB commit, event sẽ mất vĩnh viễn. Hãy dùng Transactional Outbox + Debezium CDC.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Khi nào chọn Kafka vs RabbitMQ?',
      body: 'Chọn Kafka cho event streaming, audit log, replay dữ liệu, throughput cực lớn. Chọn RabbitMQ Quorum Queues cho task queue phức tạp, routing linh hoạt (topic/headers exchange), per-message TTL và RPC.',
    },
  ],
  quiz: [
    {
      q: 'Cấu hình nào trên Kafka Producer + Topic đảm bảo không mất dữ liệu khi 1 broker trong cụm 3 broker bị crash?',
      options: [
        'acks=1, replication.factor=3, min.insync.replicas=1',
        'acks=all, replication.factor=3, min.insync.replicas=2',
        'acks=0, replication.factor=2, min.insync.replicas=2',
        'acks=all, replication.factor=1, min.insync.replicas=1',
      ],
      answer: 1,
      explain:
        'acks=all yêu cầu tất cả ISR xác nhận; min.insync.replicas=2 với replication.factor=3 đảm bảo ít nhất 2 bản sao ghi thành công và vẫn chịu được 1 broker chết.',
    },
    {
      q: 'Ưu điểm chính của CooperativeStickyAssignor so với RangeAssignor là gì?',
      options: [
        'Tự động nén message bằng Zstd',
        'Chỉ thu hồi và gán lại các partition cần thiết thay vì stop-the-world toàn bộ consumer group',
        'Tăng số lượng partition tự động khi lag tăng',
        'Cho phép 2 consumer trong cùng group đọc cùng 1 partition song song',
      ],
      answer: 1,
      explain:
        'CooperativeStickyAssignor thực hiện incremental cooperative rebalancing, không dừng toàn bộ consumer group.',
    },
    {
      q: 'Mục đích của Transactional Outbox kết hợp Debezium CDC là gì?',
      options: [
        'Thay thế hoàn toàn Schema Registry',
        'Loại bỏ dual-write bug bằng cách ghi DB và event trong cùng 1 ACID transaction rồi stream qua WAL/binlog',
        'Giảm số lượng broker Kafka xuống còn 1',
        'Tự động xóa dữ liệu cũ trong PostgreSQL',
      ],
      answer: 1,
      explain:
        'Outbox + CDC đảm bảo business state và event luôn nhất quán nhờ cùng nằm trong 1 database transaction.',
    },
    {
      q: 'Trong RabbitMQ production, tại sao nên dùng Quorum Queues thay vì Classic Queues?',
      options: [
        'Quorum Queues dùng Raft consensus cho replication an toàn và tự động failover tốt hơn',
        'Quorum Queues không cần RAM',
        'Quorum Queues hỗ trợ SQL query trực tiếp',
        'Quorum Queues tự động chuyển đổi sang Kafka protocol',
      ],
      answer: 0,
      explain:
        'Quorum Queues sử dụng thuật toán Raft để replicate dữ liệu an toàn giữa các node RabbitMQ.',
    },
    {
      q: 'Điều gì xảy ra nếu RabbitMQ Consumer đặt prefetch_count = 0 (unlimited)?',
      options: [
        'Consumer không nhận được message nào',
        'Broker đẩy toàn bộ message vào consumer đầu tiên, dễ gây OOM và mất cân bằng tải',
        'RabbitMQ tự động bật ack=all',
        'Message tự động chuyển sang Dead Letter Exchange',
      ],
      answer: 1,
      explain:
        'prefetch_count = 0 nghĩa là không giới hạn số unacked messages, khiến 1 consumer có thể ôm hết queue và tràn bộ nhớ.',
    },
  ],
};
