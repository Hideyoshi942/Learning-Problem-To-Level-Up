export default {
  slug: 'nosql-olap-databases',
  order: 51,
  title: 'NoSQL & OLAP Databases',
  emoji: '🗄️',
  description:
    'MongoDB Document Modeling (Embed vs Reference), DynamoDB/Cassandra Single-Table & PK/SK/GSI, LSM-Tree vs B-Tree, ClickHouse/TimescaleDB OLAP/Time-Series, Polyglot Persistence, CDC OLTP->OLAP.',
  project: 'Xây dựng hệ thống lưu trữ đa mô hình (Polyglot Persistence) cho sàn TMĐT & Analytics',
  problems: [
    'JOIN nhiều bảng trên RDBMS chậm khi dữ liệu đơn hàng/log phình to hàng trăm triệu dòng.',
    'Hot Partition Key trên DynamoDB/Cassandra gây throttling dù tổng throughput vẫn thấp.',
    'Chạy query báo cáo OLAP trực tiếp trên PostgreSQL OLTP làm nghẽn CPU và lock bảng giao dịch.'
  ],
  concepts: [
    {
      name: 'MongoDB Document Modeling: Embed vs Reference',
      icon: '📄',
      explain:
        'Trong MongoDB, dữ liệu đọc cùng nhau nên được lưu cùng nhau (Embed) để tránh $lookup tốn kém. Chỉ dùng Reference khi quan hệ 1-N quá lớn (unbounded array vượt giới hạn 16MB document) hoặc dữ liệu con được cập nhật độc lập với tần suất cao.',
      tip: 'Áp dụng quy tắc: Embed cho quan hệ 1-1 và 1-Few (ví dụ: Order + OrderItems); Reference cho 1-Many/Many-Many (ví dụ: User + ActivityLogs).',
      example: `// Embed OrderItems vào Order (1-Few, đọc 1 lần ra cả đơn)
{
  "_id": "ord_9012",
  "userId": "usr_101",
  "status": "PAID",
  "items": [
    { "sku": "IP15-BLK", "qty": 1, "price": 24990000 }
  ],
  "total": 24990000
}`
    },
    {
      name: 'DynamoDB / Cassandra: Partition Key, Sort Key & GSI',
      icon: '🔑',
      explain:
        'DynamoDB và Cassandra phân tán dữ liệu dựa trên hash của Partition Key (PK). Sort Key (SK) giúp sắp xếp dữ liệu trong cùng partition để query range hiệu quả. Single-Table Design gộp nhiều entity vào 1 bảng dùng PK/SK tổng quát và Global Secondary Index (GSI) cho các access pattern phụ.',
      tip: 'Tránh dùng thuộc tính ít giá trị (như status = "ACTIVE" hoặc date = "2026-12-01") làm PK vì sẽ tạo Hot Partition.',
      example: `// Single-Table Design cho User & Order
PK               | SK                  | GSI1PK          | Data
USER#u101        | PROFILE             | EMAIL#a@b.com   | { name: "An" }
USER#u101        | ORDER#2026-12-01#o1 | STATUS#PAID     | { total: 500 }`
    },
    {
      name: 'LSM-Tree vs B-Tree Storage Engine',
      icon: '🌲',
      explain:
        'B-Tree (PostgreSQL, MySQL InnoDB) cập nhật tại chỗ (in-place update) trên các trang 4KB-16KB, tối ưu cho đọc ngẫu nhiên nhưng ghi ngẫu nhiên tốn random I/O. LSM-Tree (Cassandra, RocksDB, ClickHouse) ghi tuần tự vào MemTable + WAL rồi flush thành SSTable bất biến, tối ưu cực cao cho write-heavy nhưng cần Compaction nền.',
      tip: 'LSM-Tree chịu tải ghi (write throughput) gấp nhiều lần B-Tree, nhưng có thể gặp read amplification nếu chưa compact hoặc thiếu Bloom Filter.',
      example: `// Luồng ghi LSM-Tree:
// 1. Append vào WAL (Write-Ahead Log) -> Sequential I/O
// 2. Insert vào MemTable (in-memory skip list / tree)
// 3. Khi MemTable đầy -> Flush thành SSTable (immutable)
// 4. Background Compaction gộp các SSTable và xóa tombstone`
    },
    {
      name: 'OLAP & Time-Series: ClickHouse & TimescaleDB',
      icon: '📊',
      explain:
        'OLTP (Row-oriented) lưu cả dòng liên tiếp, tối ưu cho INSERT/UPDATE 1 bản ghi. OLAP (Columnar như ClickHouse) lưu từng cột liên tiếp, nén dữ liệu cực tốt và chỉ đọc đúng cột cần thiết khi tính SUM/AVG/COUNT trên hàng tỷ dòng. TimescaleDB mở rộng PostgreSQL với Hypertable tự động chia chunk theo thời gian.',
      tip: 'Không dùng SELECT * trên ClickHouse vì sẽ mất lợi thế đọc theo cột (columnar scan).',
      example: `-- ClickHouse MergeTree tối ưu cho analytics theo ngày & tenant
CREATE TABLE events (
  tenant_id UInt32,
  event_time DateTime,
  event_type LowCardinality(String),
  revenue Decimal(12, 2)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_time)
ORDER BY (tenant_id, event_time);`
    },
    {
      name: 'Polyglot Persistence',
      icon: '🧩',
      explain:
        'Không có một database nào tối ưu cho mọi bài toán. Polyglot Persistence kết hợp nhiều loại DB trong cùng hệ thống: PostgreSQL cho giao dịch tài chính (ACID), Redis cho session/rate-limit, Elasticsearch cho full-text search, và ClickHouse cho analytics.',
      tip: 'Chỉ thêm loại DB mới khi DB hiện tại thực sự chạm ngưỡng hoặc sai mô hình dữ liệu, tránh over-engineering gây phức tạp vận hành.',
      example: `// Spring Boot Service phối hợp Polyglot Persistence
// 1. OrderRepository (JPA/Postgres) -> Lưu đơn hàng ACID
// 2. CartRedisTemplate (Redis) -> Lưu giỏ hàng tạm
// 3. AnalyticsClient (ClickHouse) -> Đẩy event thống kê`
    },
    {
      name: 'CDC (Change Data Capture) từ OLTP sang OLAP',
      icon: '🔄',
      explain:
        'Thay vì dual-write từ ứng dụng (dễ mất đồng bộ khi 1 DB lỗi), CDC đọc trực tiếp transaction log (PostgreSQL WAL, MySQL Binlog) qua Debezium đẩy vào Kafka, sau đó sink sang ClickHouse hoặc Data Warehouse theo thời gian thực (near real-time).',
      tip: 'CDC đảm bảo OLTP không bị chậm bởi các query báo cáo nặng và không cần sửa code nghiệp vụ để bắn event thủ công.',
      example: `# Debezium PostgreSQL Connector config (rút gọn)
connector.class: io.debezium.connector.postgresql.PostgresConnector
plugin.name: pgoutput
slot.name: debezium_orders_slot
table.include.list: public.orders,public.order_items
topic.prefix: oltp`
    }
  ],
  demos: [
    {
      title: 'Java: Kiểm tra thiết kế Partition Key & định tuyến Polyglot',
      language: 'java',
      code: `import java.util.*;

public class PolyglotRouterDemo {
    enum Workload { OLTP_ACID, HIGH_WRITE_IOT, OLAP_ANALYTICS }

    static String routeDatabase(Workload workload) {
        return switch (workload) {
            case OLTP_ACID -> "PostgreSQL (B-Tree, ACID)";
            case HIGH_WRITE_IOT -> "Cassandra / ScyllaDB (LSM-Tree)";
            case OLAP_ANALYTICS -> "ClickHouse (Columnar MergeTree)";
        };
    }

    static boolean isHighCardinalityKey(int distinctValues, int totalRows) {
        return totalRows > 0 && ((double) distinctValues / totalRows) >= 0.05;
    }

    public static void main(String[] args) {
        System.out.println("OLTP -> " + routeDatabase(Workload.OLTP_ACID));
        System.out.println("IoT  -> " + routeDatabase(Workload.HIGH_WRITE_IOT));
        System.out.println("OLAP -> " + routeDatabase(Workload.OLAP_ANALYTICS));
        System.out.println("user_id cardinality OK? " + isHighCardinalityKey(50000, 100000));
        System.out.println("status cardinality OK?  " + isHighCardinalityKey(3, 100000));
    }
}`
    },
    {
      title: 'JavaScript: Mô phỏng phân bổ Partition Key & phát hiện Hot Key',
      language: 'javascript',
      code: `function simulatePartitionDistribution(records, keyField, numPartitions) {
  const counts = new Array(numPartitions).fill(0);
  for (const rec of records) {
    const val = String(rec[keyField] ?? '');
    let hash = 0;
    for (let i = 0; i < val.length; i++) {
      hash = (hash * 31 + val.charCodeAt(i)) >>> 0;
    }
    counts[hash % numPartitions]++;
  }
  const max = Math.max(...counts);
  const avg = records.length / numPartitions;
  console.log('Key:', keyField, 'Partitions:', counts, 'Skew ratio:', (max / avg).toFixed(2));
}

const sample = Array.from({ length: 100 }, (_, i) => ({
  orderId: 'ord_' + i,
  status: i < 90 ? 'PAID' : 'CANCELLED'
}));

simulatePartitionDistribution(sample, 'orderId', 4);
simulatePartitionDistribution(sample, 'status', 4);`
    }
  ],
  codingChallenges: [
    {
      id: 'nosql-partition-key-audit',
      title: 'Kiểm toán Partition Key chống Hot Partition',
      task:
        'Viết hàm auditPartitionKey(records, keyField, numPartitions) nhận danh sách bản ghi, tên trường làm Partition Key và số lượng partition. Tính độ lệch (skewRatio = maxCount / avgCount) bằng hash đơn giản (dùng tổng charCode % numPartitions hoặc FNV-1a), trả về { healthy: boolean, maxPartitionCount: number, skewRatio: number } với healthy = true nếu skewRatio <= 2.0 và số giá trị distinct >= numPartitions.',
      fnName: 'auditPartitionKey',
      starterCode: `function auditPartitionKey(records, keyField, numPartitions) {
  // TODO: Đếm số bản ghi rơi vào mỗi partition và kiểm tra hot partition
  return { healthy: false, maxPartitionCount: 0, skewRatio: 0 };
}`,
      solution: `function auditPartitionKey(records, keyField, numPartitions) {
  if (!records || records.length === 0 || numPartitions <= 0) {
    return { healthy: false, maxPartitionCount: 0, skewRatio: 0 };
  }
  const counts = new Array(numPartitions).fill(0);
  const distinct = new Set();

  for (const rec of records) {
    const val = String(rec[keyField] ?? '');
    distinct.add(val);
    let hash = 2166136261;
    for (let i = 0; i < val.length; i++) {
      hash ^= val.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    counts[hash % numPartitions]++;
  }

  const maxPartitionCount = Math.max(...counts);
  const avg = records.length / numPartitions;
  const skewRatio = Number((maxPartitionCount / avg).toFixed(2));
  const healthy = skewRatio <= 2.0 && distinct.size >= numPartitions;

  return { healthy, maxPartitionCount, skewRatio };
}`,
      hint: 'Dùng hash FNV-1a hoặc polynomial hash % numPartitions để phân bổ đều, đồng thời dùng Set đếm số lượng giá trị distinct của keyField.',
      testCases: [
        {
          name: 'High cardinality orderId phân bổ đều',
          args: [
            Array.from({ length: 40 }, (_, i) => ({ orderId: `ord_${i}` })),
            'orderId',
            4
          ],
          expected: { healthy: true, maxPartitionCount: 11, skewRatio: 1.1 }
        },
        {
          name: 'Low cardinality status gây Hot Partition',
          args: [
            Array.from({ length: 40 }, (_, i) => ({ status: i < 36 ? 'PAID' : 'NEW' })),
            'status',
            4
          ],
          expected: { healthy: false, maxPartitionCount: 36, skewRatio: 3.6 }
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class PartitionKeyAuditor {
    public static Map<String, Object> audit(List<String> keys, int numPartitions) {
        // TODO: Implement partition key audit
        return Map.of("healthy", false, "maxPartitionCount", 0);
    }
}`,
        solution: `import java.util.*;

public class PartitionKeyAuditor {
    public static Map<String, Object> audit(List<String> keys, int numPartitions) {
        if (keys == null || keys.isEmpty() || numPartitions <= 0) {
            return Map.of("healthy", false, "maxPartitionCount", 0, "skewRatio", 0.0);
        }
        int[] counts = new int[numPartitions];
        Set<String> distinct = new HashSet<>();
        for (String key : keys) {
            String val = key == null ? "" : key;
            distinct.add(val);
            int hash = Math.abs(val.hashCode());
            counts[hash % numPartitions]++;
        }
        int maxCount = 0;
        for (int c : counts) {
            if (c > maxCount) maxCount = c;
        }
        double avg = (double) keys.size() / numPartitions;
        double skewRatio = maxCount / avg;
        boolean healthy = skewRatio <= 2.0 && distinct.size() >= numPartitions;
        return Map.of("healthy", healthy, "maxPartitionCount", maxCount, "skewRatio", skewRatio);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'HashSet', label: 'Dùng HashSet đếm distinct key' },
            { pattern: 'hashCode', label: 'Tính hash để phân bổ partition' },
            { pattern: 'skewRatio', label: 'Tính skewRatio để phát hiện Hot Partition' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class PartitionKeyAuditorTest {
    @Test
    void detectsHotPartition() {
        List<String> keys = Collections.nCopies(20, "ACTIVE");
        Map<String, Object> res = PartitionKeyAuditor.audit(keys, 4);
        assertEquals(false, res.get("healthy"));
        assertEquals(20, res.get("maxPartitionCount"));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cạm bẫy Dual-Write khi đồng bộ OLTP -> OLAP',
      body: 'Tuyệt đối tránh pattern ghi PostgreSQL xong rồi gọi HTTP ghi ClickHouse trong cùng request. Nếu ClickHouse timeout hoặc app crash giữa chừng, dữ liệu báo cáo sẽ lệch vĩnh viễn. Hãy dùng CDC (Debezium + Kafka) hoặc Outbox Pattern.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Khi nào chọn TimescaleDB thay vì ClickHouse?',
      body: 'Nếu team đã quen PostgreSQL, cần JOIN dữ liệu time-series với bảng nghiệp vụ (users, devices) và dung lượng ở mức vài TB, TimescaleDB giúp giảm chi phí vận hành đáng kể so với việc dựng thêm cụm ClickHouse.'
    }
  ],
  quiz: [
    {
      q: 'Trong MongoDB, khi nào nên dùng Reference thay vì Embed?',
      options: [
        'Khi mảng dữ liệu con có thể tăng trưởng không giới hạn (unbounded)',
        'Khi dữ liệu con luôn được đọc cùng document cha',
        'Khi quan hệ là 1-1 và kích thước nhỏ',
        'Khi muốn giảm số lượng round-trip query'
      ],
      answer: 0,
      explain:
        'Document MongoDB có giới hạn tối đa 16MB. Mảng tăng trưởng vô hạn (như logs, comments hàng triệu dòng) sẽ làm phình document và vượt ngưỡng.'
    },
    {
      q: 'Ưu điểm lớn nhất của LSM-Tree (Cassandra, RocksDB) so với B-Tree là gì?',
      options: [
        'Tối ưu cho write throughput cao nhờ ghi tuần tự vào WAL và MemTable',
        'Không bao giờ cần compaction',
        'Đọc ngẫu nhiên luôn nhanh hơn B-Tree trong mọi trường hợp',
        'Hỗ trợ multi-table JOIN tốt hơn'
      ],
      answer: 0,
      explain:
        'LSM-Tree biến random write thành sequential write (WAL + flush SSTable), giúp đạt thông lượng ghi rất cao.'
    },
    {
      q: 'Vì sao không nên chọn cột `status` (chỉ có 3 giá trị) làm Partition Key trong DynamoDB?',
      options: [
        'Gây Hot Partition vì toàn bộ traffic dồn vào tối đa 3 partition',
        'DynamoDB không cho phép kiểu String làm Partition Key',
        'Làm tăng chi phí lưu trữ gấp 10 lần',
        'Không thể tạo GSI trên bảng đó'
      ],
      answer: 0,
      explain:
        'Partition Key có cardinality thấp khiến dữ liệu và traffic tập trung vào vài partition, gây throttling dù tổng RCU/WCU của bảng vẫn dư.'
    },
    {
      q: 'Vì sao ClickHouse xử lý các câu lệnh SUM/COUNT trên hàng tỷ dòng nhanh hơn PostgreSQL?',
      options: [
        'Lưu trữ dạng cột (Columnar), chỉ đọc đúng cột cần thiết và nén dữ liệu hiệu quả',
        'Lưu toàn bộ dữ liệu trên RAM',
        'Không hỗ trợ kiểu dữ liệu số thực',
        'Tự động bỏ qua các dòng cũ hơn 7 ngày'
      ],
      answer: 0,
      explain:
        'Columnar storage giúp giảm I/O đáng kể vì chỉ đọc các cột xuất hiện trong câu query và tận dụng vectorization/compression.'
    },
    {
      q: 'Giải pháp nào an toàn nhất để đồng bộ dữ liệu từ PostgreSQL OLTP sang ClickHouse OLAP?',
      options: [
        'CDC (Change Data Capture) đọc WAL qua Debezium + Kafka',
        'Dual-write trực tiếp trong controller',
        'Chạy SELECT * mỗi 5 giây bằng cronjob',
        'Dùng chung một file database trên NFS'
      ],
      answer: 0,
      explain:
        'CDC đọc trực tiếp transaction log (WAL) nên không ảnh hưởng transaction OLTP và đảm bảo không mất sự kiện khi hệ thống đích tạm thời gián đoạn.'
    }
  ]
};
