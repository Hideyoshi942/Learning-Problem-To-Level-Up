export default {
  slug: 'kafka-deep-dive-spring-kafka',
  order: 56,
  title: 'Apache Kafka Deep Dive & Spring Kafka Production',
  emoji: '⚡',
  description:
    'Kiến trúc KRaft (bỏ ZooKeeper), Zero-Copy sendfile(), Log Compaction, Exactly-Once Semantics (EOS), Hot-Key Salting và @RetryableTopic trong Spring Kafka.',
  project: {
    name: 'High-Throughput Order & Ledger Pipeline',
    desc: 'Thiết kế pipeline Kafka 100k msg/s với KRaft, EOS read_committed, hot-key salting và non-blocking retry topics.',
  },
  problems: [
    'ZooKeeper trở thành điểm nghẽn metadata và làm chậm failover khi cluster có hàng chục nghìn partition.',
    'Một số ít merchant lớn (hot key) chiếm 80% traffic dồn vào 1 partition duy nhất gây nghẽn toàn bộ consumer group.',
    'Retry đồng bộ trong @KafkaListener làm tắc nghẽn toàn bộ partition cho các message hợp lệ phía sau (head-of-line blocking).',
  ],
  concepts: [
    {
      name: 'KRaft (Kafka Raft Metadata Mode)',
      icon: '🧭',
      explain:
        'Từ Kafka 3.3+, KRaft thay thế hoàn toàn ZooKeeper bằng cách lưu metadata (topic, partition, ISR, ACL) trực tiếp vào một internal topic `__cluster_metadata` quản lý bởi cụm Controller dùng giao thức Raft. Thời gian failover controller giảm từ hàng chục giây xuống còn vài trăm mili-giây.',
      tip: 'Trong production mới, luôn triển khai Kafka ở chế độ KRaft với 3 hoặc 5 Controller nodes tách biệt khỏi Broker nodes.',
      example: `process.roles=broker,controller
node.id=1
controller.quorum.voters=1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093`,
    },
    {
      name: 'Zero-Copy (sendfile) & OS Page Cache',
      icon: '🚀',
      explain:
        'Kafka không giữ cache lớn trong JVM Heap (tránh GC pause) mà tận dụng OS Page Cache. Khi consumer đọc dữ liệu, Kafka dùng system call `sendfile()` (Zero-Copy) chuyển byte trực tiếp từ Page Cache sang NIC socket buffer mà không copy qua User Space/JVM.',
      tip: 'Cấp RAM cho máy chủ Kafka lớn hơn nhiều so với `-Xmx` của JVM (ví dụ: RAM 64GB chỉ cấp `-Xmx6g`, phần còn lại để OS làm Page Cache).',
      example: `# Tỷ lệ vàng cho Kafka Broker:
KAFKA_HEAP_OPTS="-Xms6g -Xmx6g"
# 58GB RAM còn lại tự động làm Linux Page Cache cho sendfile()`,
    },
    {
      name: 'Log Compaction & Tombstones',
      icon: '🗜️',
      explain:
        'Với `cleanup.policy=compact`, Kafka giữ lại ít nhất bản ghi mới nhất cho mỗi message key thay vì xóa theo thời gian (`delete`). Để xóa một key khỏi compacted topic, producer gửi một message có `value = null` (gọi là Tombstone).',
      tip: 'Log Compaction cực kỳ hữu ích cho KTable changelog, cache warming hoặc đồng bộ trạng thái user profile.',
      example: `kafka-topics.sh --create --topic user-profiles \\
  --config cleanup.policy=compact \\
  --config min.cleanable.dirty.ratio=0.5`,
    },
    {
      name: 'Exactly-Once Semantics (EOS)',
      icon: '🎯',
      explain:
        'EOS trong Kafka kết hợp 3 lớp: (1) Idempotent Producer (`enable.idempotence=true` dùng PID + Sequence Number chống trùng khi retry), (2) Transactional Producer (`transactional.id` ghi atomic qua nhiều partition + commit offset), và (3) Consumer `isolation.level=read_committed` chỉ đọc message đã commit.',
      tip: 'EOS chỉ đảm bảo trong phạm vi Kafka-to-Kafka (consume -> process -> produce). Nếu ghi ra DB ngoài, vẫn cần Idempotent Consumer hoặc Outbox.',
      example: `spring.kafka.producer.transaction-id-prefix: tx-order-
spring.kafka.consumer.isolation-level: read_committed`,
    },
    {
      name: 'Partitioning & Hot-Key Salting',
      icon: '🧂',
      explain:
        'Kafka băm `key` (Murmur2) để chọn partition, giữ thứ tự theo key. Nếu một key (ví dụ `merchant_vip`) chiếm lưu lượng khổng lồ, partition chứa nó sẽ quá tải. Kỹ thuật Salting gắn thêm hậu tố ngẫu nhiên (`merchant_vip#0..#3`) để rải đều qua nhiều partition.',
      tip: 'Chỉ salt những key không cần global ordering tuyệt đối hoặc chấp nhận gom/sắp xếp lại ở tầng downstream.',
      example: `String routedKey = isHotKey(merchantId)
    ? merchantId + "#" + ThreadLocalRandom.current().nextInt(saltBuckets)
    : merchantId;`,
    },
    {
      name: 'Spring Kafka @RetryableTopic (Non-Blocking Retry)',
      icon: '🔁',
      explain:
        'Thay vì `Thread.sleep()` chặn đứng partition hiện tại, `@RetryableTopic` tự động đẩy message lỗi sang các topic phụ (`orders-retry-0`, `orders-retry-1`...) với độ trễ tăng dần (exponential backoff), rồi cuối cùng vào `orders-dlt` nếu vẫn lỗi.',
      tip: 'Lưu ý: Non-blocking retry đánh đổi thứ tự xử lý giữa message lỗi và message mới đến sau cùng key.',
      example: `@RetryableTopic(attempts = "4", backoff = @Backoff(delay = 2000, multiplier = 2.0))
@KafkaListener(topics = "orders")
public void onOrder(OrderEvent event) { process(event); }`,
    },
  ],
  diagram: {
    title: 'Kafka KRaft, Zero-Copy & Non-Blocking Retry Pipeline',
    caption: 'Từ Producer Idempotent/Salting qua Broker Page Cache tới Consumer & Retry Topics',
    nodes: [
      { id: 'prod', label: 'Producer (EOS + Salt)', desc: 'Idempotent + Hot-Key Salting', layer: 'producer' },
      { id: 'kraft', label: 'KRaft Controllers', desc: 'Raft __cluster_metadata', layer: 'control' },
      { id: 'brk', label: 'Broker + Page Cache', desc: 'Zero-Copy sendfile() O(1)', layer: 'broker' },
      { id: 'con', label: 'Consumer Group', desc: 'read_committed + Manual Ack', layer: 'consumer' },
      { id: 'rty', label: 'Retry Topics & DLT', desc: '@RetryableTopic Non-Blocking', layer: 'retry' },
    ],
    flows: [
      ['prod', 'brk', 'Batch Produce (acks=all)'],
      ['kraft', 'brk', 'Metadata & Leader Election'],
      ['brk', 'con', 'Zero-Copy Fetch'],
      ['con', 'rty', 'Exception -> Retry / DLT'],
    ],
  },
  demos: [
    {
      id: 'kafka-retry-eos-java',
      label: 'Spring Kafka: @RetryableTopic + DLT Handler',
      language: 'java',
      code: `import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.retry.annotation.Backoff;
import org.springframework.stereotype.Component;

@Component
public class OrderKafkaConsumer {

  @RetryableTopic(
      attempts = "4",
      backoff = @Backoff(delay = 1000, multiplier = 2.0),
      dltTopicSuffix = "-dlt"
  )
  @KafkaListener(topics = "orders.created", groupId = "order-workers")
  public void handleOrder(String payload) {
    if (payload.contains("FAIL")) {
      throw new IllegalStateException("Transient downstream error");
    }
  }

  @DltHandler
  public void handleDlt(String payload) {
    System.out.println("Moved to DLT for manual inspection: " + payload);
  }
}`,
    },
    {
      id: 'kafka-salting-js',
      label: 'JS: Mô phỏng Hot-Key Salting phân bố Partition',
      language: 'javascript',
      code: `function hashPartition(key, numPartitions) {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return h % numPartitions;
}

const counts = [0, 0, 0, 0];
for (let i = 0; i < 100; i++) {
  const saltedKey = "vip-merchant#" + (i % 4);
  counts[hashPartition(saltedKey, 4)]++;
}
console.log("Phan bo 100 events qua 4 partitions:", JSON.stringify(counts));`,
    },
  ],
  codingChallenges: [
    {
      id: 'kafka-hot-key-partitioner',
      title: 'Hot-Key Salting Partitioner',
      task: 'Viết hàm selectPartitionWithSalt(key, numPartitions, hotKeys, saltIdx, saltBuckets) trả về partition index (0..numPartitions-1). Nếu key nằm trong hotKeys, dùng effectiveKey = `${key}#${saltIdx % saltBuckets}`, ngược lại giữ nguyên key. Băm bằng `h = (h * 31 + charCode) >>> 0` rồi lấy `h % numPartitions`.',
      fnName: 'selectPartitionWithSalt',
      starterCode: `function selectPartitionWithSalt(key, numPartitions, hotKeys, saltIdx, saltBuckets) {
  // TODO: nếu hotKeys.includes(key), thêm hậu tố "#<saltIdx % saltBuckets>"
  // rồi băm với hệ số 31 (unsigned >>> 0) và chia lấy dư cho numPartitions
  return 0;
}`,
      solution: `function selectPartitionWithSalt(key, numPartitions, hotKeys, saltIdx, saltBuckets) {
  const isHot = Array.isArray(hotKeys) && hotKeys.includes(key);
  const effectiveKey = isHot ? key + "#" + (saltIdx % saltBuckets) : key;
  let h = 0;
  for (let i = 0; i < effectiveKey.length; i++) {
    h = (h * 31 + effectiveKey.charCodeAt(i)) >>> 0;
  }
  return h % numPartitions;
}`,
      hint: 'Chú ý dùng >>> 0 sau mỗi bước nhân để tránh tràn số âm trong JavaScript.',
      testCases: [
        { name: 'Normal key deterministic', args: ['user-101', 6, ['vip-1'], 3, 4], expected: 0 },
        { name: 'Hot key salt bucket 0', args: ['vip-1', 6, ['vip-1'], 0, 4], expected: 4 },
        { name: 'Hot key salt bucket 1', args: ['vip-1', 6, ['vip-1'], 1, 4], expected: 5 },
      ],
      java: {
        starterCode: `import java.util.Set;

public class HotKeyPartitioner {
  public int selectPartitionWithSalt(String key, int numPartitions, Set<String> hotKeys, int saltIdx, int saltBuckets) {
    // TODO: nếu hotKeys.contains(key), gắn "#" + (saltIdx % saltBuckets)
    return 0;
  }
}`,
        solution: `import java.util.Set;

public class HotKeyPartitioner {
  public int selectPartitionWithSalt(String key, int numPartitions, Set<String> hotKeys, int saltIdx, int saltBuckets) {
    String effectiveKey = (hotKeys != null && hotKeys.contains(key))
        ? key + "#" + (saltIdx % saltBuckets)
        : key;
    return Math.floorMod(effectiveKey.hashCode(), numPartitions);
  }
}`,
        junitTest: `@Test
void testHotKeySalting() {
  var p = new HotKeyPartitioner();
  int p0 = p.selectPartitionWithSalt("vip-1", 6, Set.of("vip-1"), 0, 4);
  int p1 = p.selectPartitionWithSalt("vip-1", 6, Set.of("vip-1"), 1, 4);
  assertNotEquals(p0, p1);
}`,
        checks: {
          mustContain: [
            { pattern: 'hotKeys\\.contains|contains\\(', label: 'Kiểm tra key có nằm trong hotKeys' },
            { pattern: 'Math\\.floorMod|%', label: 'Chia lấy dư an toàn không âm cho numPartitions' },
          ],
          mustNotContain: [
            { pattern: 'Thread\\.sleep', label: 'Không dùng Thread.sleep trong partitioner' },
          ],
        },
      },
    },
  ],
  quiz: [
    {
      q: 'Vì sao Kafka khuyến nghị cấp phần lớn RAM cho OS thay vì JVM Heap?',
      options: [
        'Vì JVM không hỗ trợ Heap quá 4GB',
        'Để OS dùng làm Page Cache kết hợp Zero-Copy sendfile() giảm GC pause',
        'Để lưu toàn bộ ZooKeeper snapshot trên RAM',
        'Vì Kafka viết hoàn toàn bằng C++',
      ],
      answer: 1,
      explain: 'Kafka tận dụng OS Page Cache và sendfile() chuyển dữ liệu thẳng ra NIC mà không đi qua JVM Heap.',
    },
    {
      q: 'Trong chế độ KRaft, metadata của cluster được lưu ở đâu?',
      options: [
        'Trong ZooKeeper znodes',
        'Trong PostgreSQL bên ngoài',
        'Trong internal topic __cluster_metadata quản lý bởi Raft Controllers',
        'Trong file JSON trên từng consumer',
      ],
      answer: 2,
      explain: 'KRaft loại bỏ ZooKeeper và dùng Raft quorum trên internal topic __cluster_metadata.',
    },
    {
      q: 'Để xóa một key khỏi Compacted Topic, producer cần làm gì?',
      options: [
        'Gửi message có value = null (Tombstone)',
        'Chạy lệnh TRUNCATE TOPIC',
        'Đặt acks = 0',
        'Giảm số partition về 1',
      ],
      answer: 0,
      explain: 'Tombstone (key hợp lệ, value = null) báo hiệu Log Cleaner xóa key đó sau thời gian delete.retention.ms.',
    },
    {
      q: 'Nhược điểm chính của @RetryableTopic (Non-Blocking Retry) so với retry tại chỗ là gì?',
      options: [
        'Làm tăng JVM Heap gấp 10 lần',
        'Không giữ được thứ tự xử lý (ordering) giữa message lỗi và message mới cùng key',
        'Không hỗ trợ Dead Letter Topic',
        'Chỉ chạy được với RabbitMQ',
      ],
      answer: 1,
      explain: 'Message lỗi bị đẩy sang topic retry riêng nên các message đến sau cùng key sẽ được xử lý trước.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🧭',
      title: 'KRaft & Zero-Copy',
      body: 'Luôn tách Controller nodes riêng trên production lớn và giữ JVM Heap nhỏ (~6GB) để OS Page Cache tối đa hóa sendfile().',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận thứ tự khi dùng @RetryableTopic',
      body: 'Nếu nghiệp vụ bắt buộc thứ tự tuyệt đối theo từng entity (ví dụ trạng thái đơn hàng), không dùng non-blocking retry mà phải xử lý version/sequence.',
    },
  ],
}
