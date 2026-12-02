export default {
  slug: 'stream-processing-flink-kafka-streams',
  order: 58,
  title: 'Stream Processing (Kafka Streams / Flink) & Messaging Matrix',
  emoji: '🌊',
  description:
    'Xử lý luồng thời gian thực với Event Time, Tumbling/Hopping/Session Windows, Watermarks, Stateful RocksDB và ma trận chọn Kafka vs RabbitMQ vs Redis Streams vs NATS vs SQS.',
  project: {
    name: 'Realtime Fraud & Revenue Window Engine',
    desc: 'Tính tổng doanh thu và phát hiện gian lận theo cửa sổ thời gian 5 phút bằng Event Time + Watermarks.',
  },
  problems: [
    'Dữ liệu từ app mobile bị mất mạng 2 phút rồi gửi bù (late-arriving events) làm sai lệch báo cáo theo phút.',
    'Hệ thống dùng Processing Time nên khi replay lại dữ liệu lịch sử, kết quả window bị dồn hết vào thời điểm hiện tại.',
    'Team chọn nhầm Kafka cho bài toán task queue đơn giản hoặc chọn RabbitMQ cho bài toán cần replay stream hàng tuần.',
  ],
  concepts: [
    {
      name: 'Event Time vs Processing Time',
      icon: '⏰',
      explain:
        'Event Time là thời điểm sự kiện thực sự xảy ra ở thiết bị/nguồn phát (nằm trong payload). Processing Time là thời điểm máy chủ stream đọc được sự kiện. Luôn dùng Event Time cho các phép tổng hợp nghiệp vụ để kết quả không đổi khi replay hoặc khi mạng trễ.',
      tip: 'Ingestion Time là thời điểm broker nhận message — có thể dùng làm phương án dự phòng nếu thiết bị client không đồng bộ đồng hồ.',
      example: `// Event Time nằm trong payload:
{ "orderId": "O1", "amount": 500, "eventTime": 1733140800000 }`,
    },
    {
      name: 'Windowing (Tumbling, Hopping, Session)',
      icon: '🪟',
      explain:
        'Tumbling Window chia thời gian thành các khung cố định không chồng lấn (ví dụ mỗi 5 phút). Hopping/Sliding Window có kích thước lớn hơn bước nhảy (ví dụ khung 5 phút trượt mỗi 1 phút). Session Window gom các sự kiện theo khoảng nghỉ (inactivity gap).',
      tip: 'Tumbling Window ít tốn RAM/state nhất; Session Window cực tốt để phân tích phiên người dùng trên web/app.',
      example: `// Kafka Streams Tumbling Window 5 phút:
TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofSeconds(30))`,
    },
    {
      name: 'Watermarks & Late-Arriving Data',
      icon: '💧',
      explain:
        'Watermark là mốc thời gian logic $W(t)$ báo hiệu "không còn sự kiện nào có Event Time < W(t) nữa" để engine chốt và đóng window. Sự kiện đến sau khi watermark đã vượt qua bị coi là Late Event (có thể bỏ qua hoặc đẩy vào Side Output / Allowed Lateness).',
      tip: 'Watermark = maxEventTimeSeen - maxOutOfOrderness. Đặt maxOutOfOrderness quá nhỏ sẽ rớt nhiều late data; quá lớn sẽ tăng độ trễ đóng window.',
      example: `WatermarkStrategy.<OrderEvent>forBoundedOutOfOrderness(Duration.ofSeconds(15))
    .withTimestampAssigner((e, ts) => e.eventTime());`,
    },
    {
      name: 'Stateful Operators & RocksDB Changelog',
      icon: '🪨',
      explain:
        'Để đếm hoặc join qua nhiều phút, engine phải lưu state cục bộ (thường dùng RocksDB nhúng trên SSD). Kafka Streams sao lưu mọi thay đổi state vào một compacted changelog topic trên Kafka; Apache Flink chụp snapshot bất đồng bộ (Chandy-Lamport Checkpoints) lên S3/HDFS.',
      tip: 'Khi pod restart, state được khôi phục từ changelog/checkpoint mà không mất dữ liệu đang tính dở.',
      example: `// State Store trên RocksDB tự động backup vào Kafka changelog topic
Materialized.<String, Long, WindowStore<Bytes, byte[]>>as("revenue-5m-store")`,
    },
    {
      name: 'KStream-KTable Joins & Enrichment',
      icon: '🔗',
      explain:
        'KStream là dòng sự kiện bất biến (click, payment). KTable là bảng trạng thái mới nhất theo key (user profile, product price). Join KStream với KTable giúp làm giàu sự kiện (enrichment) ngay trong luồng mà không cần gọi REST API sang service khác.',
      tip: 'Cả 2 topic join nhau phải có cùng số partition và cùng partitioning key (co-partitioned), nếu không phải dùng GlobalKTable.',
      example: `KStream<String, Order> enriched = ordersStream.join(usersTable,
    (order, user) -> new EnrichedOrder(order, user.tier()));`,
    },
    {
      name: 'Ma trận chọn Messaging: Kafka vs RabbitMQ vs Redis Streams vs NATS vs SQS',
      icon: '📊',
      explain:
        'Kafka: high-throughput log, replay dài ngày, stream processing. RabbitMQ: routing phức tạp (Topic/Headers), RPC, delayed retry. Redis Streams: siêu nhẹ/nhanh khi đã có Redis. NATS JetStream: edge/IoT latency cực thấp. AWS SQS/SNS: serverless managed, không cần vận hành.',
      tip: 'Đừng dựng Kafka chỉ để gửi 50 email/phút — hãy chọn SQS hoặc RabbitMQ cho đơn giản.',
      example: `Log & Replay & Analytics -> Kafka / Flink
Complex Routing & Task   -> RabbitMQ Quorum
Serverless Zero-Ops      -> AWS SQS + SNS`,
    },
  ],
  diagram: {
    title: 'Event-Time Stream Processing với Watermarks & State Store',
    caption: 'Sự kiện đi qua Timestamp Assigner, Watermark Generator, Window State và Sink',
    nodes: [
      { id: 'src', label: 'Kafka Source Topic', desc: 'Sự kiện có eventTime', layer: 'source' },
      { id: 'wm', label: 'Watermark Generator', desc: 'maxEventTime - bound', layer: 'time' },
      { id: 'win', label: 'Window + RocksDB State', desc: 'Tumbling / Session Store', layer: 'compute' },
      { id: 'late', label: 'Side Output (Late)', desc: 'Sự kiện trễ quá watermark', layer: 'late' },
      { id: 'sink', label: 'Sink (ClickHouse/Kafka)', desc: 'Kết quả đã chốt window', layer: 'sink' },
    ],
    flows: [
      ['src', 'wm', 'Extract eventTime'],
      ['wm', 'win', 'On-Time Events'],
      ['wm', 'late', 'eventTime < Watermark'],
      ['win', 'sink', 'Emit Closed Window'],
    ],
  },
  demos: [
    {
      id: 'kafka-streams-window-java',
      label: 'Kafka Streams: Tumbling Window 5 phút',
      language: 'java',
      code: `import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.kstream.TimeWindows;
import java.time.Duration;

public class RevenueTopology {
  public void build(StreamsBuilder builder) {
    builder.<String, Long>stream("orders.paid")
        .groupByKey()
        .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofSeconds(30)))
        .reduce(Long::sum)
        .toStream()
        .to("revenue.5m");
  }
}`,
    },
    {
      id: 'event-time-window-js',
      label: 'JS: Gom Tumbling Window & Lọc Late Event theo Watermark',
      language: 'javascript',
      code: `function aggregateWindows(events, windowSizeMs, watermarkMs) {
  const buckets = {};
  let droppedLate = 0;
  for (const e of events) {
    if (e.eventTime < watermarkMs) {
      droppedLate++;
      continue;
    }
    const winStart = Math.floor(e.eventTime / windowSizeMs) * windowSizeMs;
    buckets[winStart] = (buckets[winStart] || 0) + e.amount;
  }
  return { buckets, droppedLate };
}

const sample = [
  { eventTime: 1000, amount: 50 },
  { eventTime: 1200, amount: 30 },
  { eventTime: 6500, amount: 100 },
  { eventTime: 400, amount: 20 },
];
console.log(JSON.stringify(aggregateWindows(sample, 5000, 900)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'event-time-tumbling-window',
      title: 'Event-Time Tumbling Window Aggregator',
      task: 'Viết hàm aggregateTumblingWindows(events, windowSizeMs, watermarkMs) nhận mảng `{ eventTime, amount }`, bỏ qua các sự kiện có `eventTime < watermarkMs`, gom tổng `amount` theo `winStart = Math.floor(eventTime / windowSizeMs) * windowSizeMs`, trả về object `{ [winStart]: totalAmount }`.',
      fnName: 'aggregateTumblingWindows',
      starterCode: `function aggregateTumblingWindows(events, windowSizeMs, watermarkMs) {
  // TODO: lọc eventTime < watermarkMs và cộng dồn amount theo winStart
  return {};
}`,
      solution: `function aggregateTumblingWindows(events, windowSizeMs, watermarkMs) {
  const out = {};
  for (const e of events) {
    if (e.eventTime < watermarkMs) continue;
    const winStart = Math.floor(e.eventTime / windowSizeMs) * windowSizeMs;
    out[winStart] = (out[winStart] || 0) + e.amount;
  }
  return out;
}`,
      hint: 'Dùng Math.floor(e.eventTime / windowSizeMs) * windowSizeMs để xác định mốc bắt đầu của từng tumbling window.',
      testCases: [
        {
          name: 'Filters late event and sums windows',
          args: [[{ eventTime: 1000, amount: 50 }, { eventTime: 1200, amount: 30 }, { eventTime: 6000, amount: 100 }, { eventTime: 500, amount: 99 }], 5000, 900],
          expected: { 0: 80, 5000: 100 },
        },
        {
          name: 'All events late returns empty',
          args: [[{ eventTime: 100, amount: 10 }], 1000, 500],
          expected: {},
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class EventTimeWindowAggregator {
  public Map<Long, Long> aggregateTumblingWindows(List<long[]> events, long windowSizeMs, long watermarkMs) {
    // events: mỗi phần tử [eventTime, amount]
    return new HashMap<>();
  }
}`,
        solution: `import java.util.*;

public class EventTimeWindowAggregator {
  public Map<Long, Long> aggregateTumblingWindows(List<long[]> events, long windowSizeMs, long watermarkMs) {
    Map<Long, Long> out = new HashMap<>();
    for (long[] e : events) {
      long eventTime = e[0];
      long amount = e[1];
      if (eventTime < watermarkMs) continue;
      long winStart = (eventTime / windowSizeMs) * windowSizeMs;
      out.merge(winStart, amount, Long::sum);
    }
    return out;
  }
}`,
        junitTest: `@Test
void testTumblingWindow() {
  var agg = new EventTimeWindowAggregator();
  var res = agg.aggregateTumblingWindows(List.of(new long[]{1000, 50}, new long[]{500, 99}), 5000, 900);
  assertEquals(50L, res.get(0L));
}`,
        checks: {
          mustContain: [
            { pattern: 'watermarkMs', label: 'Kiểm tra loại bỏ late event dưới watermarkMs' },
            { pattern: 'windowSizeMs', label: 'Tính mốc windowStart theo windowSizeMs' },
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
      q: 'Vì sao các bài toán tổng hợp thời gian thực nên dùng Event Time thay vì Processing Time?',
      options: [
        'Processing Time không hỗ trợ Java',
        'Event Time đảm bảo kết quả nhất quán kể cả khi mạng trễ hoặc replay dữ liệu lịch sử',
        'Event Time không cần Watermark',
        'Processing Time tốn nhiều RAM hơn gấp đôi',
      ],
      answer: 1,
      explain: 'Event Time gắn liền với thời điểm sự kiện phát sinh, giúp tính toán deterministic khi replay.',
    },
    {
      q: 'Watermark trong Apache Flink / Kafka Streams dùng để làm gì?',
      options: [
        'Mã hóa payload trước khi gửi',
        'Xác định khi nào có thể đóng và xuất kết quả của một window dù có thể còn sự kiện đến trễ',
        'Cân bằng tải giữa các broker',
        'Xóa topic cũ trên Kafka',
      ],
      answer: 1,
      explain: 'Watermark đánh dấu tiến trình Event Time để engine biết thời điểm chốt window.',
    },
    {
      q: 'Khi nào nên chọn AWS SQS + SNS thay vì tự dựng cụm Apache Kafka?',
      options: [
        'Khi cần replay sự kiện trong 30 ngày',
        'Khi cần serverless managed, ít vận hành cho tác vụ async/fan-out vừa phải',
        'Khi cần chạy stateful Flink join',
        'Khi cần zero-copy sendfile()',
      ],
      answer: 1,
      explain: 'SQS + SNS loại bỏ hoàn toàn gánh nặng vận hành cluster cho các bài toán queue/pub-sub tiêu chuẩn.',
    },
    {
      q: 'Loại Window nào gom các sự kiện dựa trên khoảng thời gian im lặng (inactivity gap) của người dùng?',
      options: ['Tumbling Window', 'Hopping Window', 'Session Window', 'Global Window'],
      answer: 2,
      explain: 'Session Window tự động mở rộng khi còn hoạt động và đóng lại sau khoảng gap không có sự kiện.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🌊',
      title: 'Event Time + Watermark là trái tim của Streaming',
      body: 'Luôn thiết kế thêm Side Output hoặc Allowed Lateness cho các sự kiện đến trễ hơn watermark nếu nghiệp vụ tài chính yêu cầu độ chính xác cao.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh Over-Engineering Messaging',
      body: 'Chỉ dùng Kafka/Flink khi thực sự cần throughput cao, event log replay hoặc stateful stream processing.',
    },
  ],
}
