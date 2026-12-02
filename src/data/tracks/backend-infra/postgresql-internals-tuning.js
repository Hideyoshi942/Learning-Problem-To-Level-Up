export default {
  slug: 'postgresql-internals-tuning',
  order: 46,
  title: 'PostgreSQL Internals & Tuning',
  emoji: '🐘',
  description: 'Nắm vững cơ chế MVCC (xmin/xmax), Autovacuum & Table Bloat, Write-Ahead Log (WAL), các loại Index nâng cao (B-Tree, GIN, GiST, BRIN, Partial, Covering INCLUDE), đọc hiểu EXPLAIN (ANALYZE, BUFFERS), Connection Pooling (HikariCP + PgBouncer) và Zero-Downtime Flyway Migrations.',
  project: 'Tối ưu hóa truy vấn PostgreSQL chậm, cấu hình Connection Pool chuẩn và thiết kế Flyway migration không downtime (Expand-Contract)',
  problems: [
    'Tại sao UPDATE/DELETE trong PostgreSQL làm bảng phình to (Table Bloat) dù số dòng không tăng?',
    'Khi nào nên chọn B-Tree, GIN (JSONB/Full-text), GiST (Geo) hay BRIN (Time-series)?',
    'Đọc EXPLAIN (ANALYZE, BUFFERS) như thế nào để biết query đang tốn I/O hay CPU?',
    'Tại sao mở quá nhiều connection từ Spring Boot lại làm PostgreSQL chậm đi, và PgBouncer giải quyết thế nào?'
  ],
  concepts: [
    {
      name: 'MVCC (xmin / xmax Tuple Visibility)',
      icon: '📸',
      explain: 'PostgreSQL sử dụng Multi-Version Concurrency Control (MVCC): người đọc không block người ghi và ngược lại. Mỗi row (tuple) có 2 system column ẩn là xmin (Transaction ID tạo ra tuple) và xmax (Transaction ID xóa/cập nhật tuple). Khi UPDATE, Postgres không ghi đè tại chỗ mà đánh dấu xmax ở bản cũ và chèn bản mới.',
      tip: 'Có thể kiểm tra trực tiếp bằng lệnh SELECT xmin, xmax, * FROM users LIMIT 5; khi debug.',
      example: 'SELECT xmin, xmax, id, email FROM orders WHERE id = 100;'
    },
    {
      name: 'Autovacuum, Dead Tuples & XID Wraparound',
      icon: '🧹',
      explain: 'Các bản ghi cũ sau UPDATE/DELETE trở thành Dead Tuples. Autovacuum dọn dẹp dead tuples để tái sử dụng không gian (tránh Table Bloat), cập nhật statistics cho Planner và đóng băng (freeze) XID cũ để tránh thảm họa XID Wraparound (khi Transaction ID 32-bit quay vòng).',
      tip: 'Với bảng ghi/xóa liên tục, hãy tune autovacuum_vacuum_scale_factor xuống 0.01 - 0.05 thay vì mặc định 0.2 (20%).',
      example: 'ALTER TABLE events SET (autovacuum_vacuum_scale_factor = 0.02);'
    },
    {
      name: 'WAL (Write-Ahead Log) & Checkpoints',
      icon: '📜',
      explain: 'Mọi thay đổi dữ liệu đều phải ghi tuần tự vào WAL (Write-Ahead Log) trước khi commit thành công, giúp đảm bảo Durability (ACID) và hỗ trợ Streaming Replication. Checkpoint là quá trình flush các dirty pages từ Shared Buffers xuống đĩa cứng theo chu kỳ để rút ngắn thời gian crash recovery.',
      tip: 'Tăng max_wal_size và checkpoint_completion_target = 0.9 giúp trải đều I/O ghi đĩa, tránh spike latency.',
      example: 'max_wal_size = 4GB\ncheckpoint_timeout = 15min\ncheckpoint_completion_target = 0.9'
    },
    {
      name: 'Advanced Indexes: B-Tree, GIN, GiST, BRIN, Partial & INCLUDE',
      icon: '🗂️',
      explain: 'B-Tree là mặc định cho =, <, >, BETWEEN, ORDER BY. GIN (Generalized Inverted Index) tối ưu cho JSONB, Array, Full-Text Search. GiST dùng cho dữ liệu không gian (PostGIS) và Range types. BRIN (Block Range Index) siêu nhỏ, lý tưởng cho bảng log/time-series khổng lồ tăng dần theo thời gian. Partial Index (WHERE) giảm kích thước index; Covering Index (INCLUDE) giúp đạt Index-Only Scan.',
      tip: 'Luôn dùng CREATE INDEX CONCURRENTLY trên production để không khóa ghi (lock table) trong lúc tạo index.',
      example: 'CREATE INDEX CONCURRENTLY idx_orders_pending ON orders (user_id) INCLUDE (total_amount) WHERE status = \'PENDING\';'
    },
    {
      name: 'Reading EXPLAIN (ANALYZE, BUFFERS)',
      icon: '🔍',
      explain: 'EXPLAIN chỉ ước lượng plan; EXPLAIN (ANALYZE, BUFFERS) thực thi thật và in ra thời gian thực tế, số dòng ước lượng vs thực tế (nếu lệch nhiều cần ANALYZE bảng), và số lượng shared hit (đọc từ RAM) vs read (đọc từ đĩa).',
      tip: 'Cẩn thận khi chạy EXPLAIN ANALYZE với INSERT/UPDATE/DELETE vì nó thực sự thay đổi dữ liệu — hãy bọc trong BEGIN; ... ROLLBACK;.',
      example: 'EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE user_id = 42;'
    },
    {
      name: 'Connection Pooling (HikariCP + PgBouncer) & Partitioning',
      icon: '🔌',
      explain: 'Mỗi connection tới PostgreSQL tốn ~5-10MB RAM và một OS process riêng, nên quá nhiều connection gây context-switch nặng. HikariCP quản lý pool ở tầng App, còn PgBouncer (chế độ Transaction Pooling) đứng giữa hàng chục microservice và Postgres để tái sử dụng connection. Declarative Partitioning (RANGE/LIST/HASH) chia bảng lớn thành các bảng con để query nhanh và DROP partition cũ tức thì.',
      tip: 'Công thức vàng cho pool size: connections = (core_count * 2) + effective_spindle_count.',
      example: 'CREATE TABLE logs (...) PARTITION BY RANGE (created_at);'
    },
    {
      name: 'Zero-Downtime Flyway Migrations (Expand-Contract)',
      icon: '🛠️',
      explain: 'Không bao giờ chạy ALTER TABLE ADD COLUMN NOT NULL DEFAULT ... (trên Postgres cũ) hay DROP COLUMN trực tiếp khi app đang chạy song song 2 phiên bản. Dùng pattern Expand-Contract: (1) Expand: thêm cột mới nullable hoặc tạo bảng mới, (2) Backfill dữ liệu theo batch, (3) Deploy code mới đọc/ghi cả 2, (4) Contract: xóa cột cũ sau khi code cũ đã tắt hoàn toàn.',
      tip: 'Luôn đặt lock_timeout = \'2s\' và statement_timeout trong migration để tránh kẹt hàng đợi lock làm sập toàn bộ API.',
      example: 'SET lock_timeout = \'2s\';\nCREATE INDEX CONCURRENTLY idx_users_phone ON users(phone);'
    }
  ],
  demos: [
    {
      title: 'HikariCP Config & Flyway Zero-Downtime Migration',
      language: 'java',
      code: `import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

public class PostgresPoolConfig {
    public static HikariDataSource createDataSource(String jdbcUrl, String user, String pass) {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl);
        config.setUsername(user);
        config.setPassword(pass);
        config.setMaximumPoolSize(10);
        config.setMinimumIdle(5);
        config.setConnectionTimeout(3000);
        config.setLeakDetectionThreshold(10000);
        config.addDataSourceProperty("prepareThreshold", "0"); // Bắt buộc nếu dùng PgBouncer Transaction mode
        return new HikariDataSource(config);
    }
}
/* Flyway V2__add_user_phone_idx.sql (-- flyway:executeInTransaction=false)
SET lock_timeout = '2s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_phone ON users (phone);
*/`
    },
    {
      title: 'Mô phỏng MVCC Tuple Visibility (xmin / xmax)',
      language: 'javascript',
      code: `function isTupleVisible(tuple, snapshot) {
  const { xmin, xmax } = tuple;
  const { currentXid, activeXids, committedXids } = snapshot;

  const isCreated =
    xmin === currentXid ||
    (xmin < currentXid && !activeXids.has(xmin) && committedXids.has(xmin));
  if (!isCreated) return false;

  if (xmax === null) return true;
  const isDeleted =
    xmax === currentXid ||
    (xmax < currentXid && !activeXids.has(xmax) && committedXids.has(xmax));
  return !isDeleted;
}

const snapshot = {
  currentXid: 105,
  activeXids: new Set([103]),
  committedXids: new Set([100, 101, 102])
};

const rows = [
  { id: 1, name: "v1", xmin: 100, xmax: 102 },
  { id: 1, name: "v2", xmin: 102, xmax: null },
  { id: 2, name: "uncommitted", xmin: 103, xmax: null }
];

console.log("Visible rows:", rows.filter(r => isTupleVisible(r, snapshot)));`
    }
  ],
  codingChallenges: [
    {
      id: 'pg-pool-sizing',
      title: 'Tính toán PostgreSQL Connection Pool Size & Queue',
      task: 'Viết hàm calculatePgPool(cpuCores, serviceInstances, maxDbConnections) trả về object { perInstancePool, totalConnections, withinLimit }. Công thức tối ưu: idealTotal = cpuCores * 2 + 1. perInstancePool = Math.max(1, Math.floor(Math.min(idealTotal, maxDbConnections) / serviceInstances)). totalConnections = perInstancePool * serviceInstances. withinLimit = totalConnections <= maxDbConnections.',
      fnName: 'calculatePgPool',
      starterCode: `function calculatePgPool(cpuCores, serviceInstances, maxDbConnections) {
  // TODO: Calculate optimal per-instance HikariCP pool size
  return { perInstancePool: 0, totalConnections: 0, withinLimit: false };
}`,
      solution: `function calculatePgPool(cpuCores, serviceInstances, maxDbConnections) {
  const idealTotal = cpuCores * 2 + 1;
  const budget = Math.min(idealTotal, maxDbConnections);
  const perInstancePool = Math.max(1, Math.floor(budget / serviceInstances));
  const totalConnections = perInstancePool * serviceInstances;
  const withinLimit = totalConnections <= maxDbConnections;
  return { perInstancePool, totalConnections, withinLimit };
}`,
      hint: 'Tính idealTotal = cpuCores * 2 + 1, lấy min với maxDbConnections rồi chia đều cho serviceInstances (làm tròn xuống, tối thiểu 1).',
      testCases: [
        {
          name: '8 cores, 4 instances, max 100 connections',
          args: [8, 4, 100],
          expected: { perInstancePool: 4, totalConnections: 16, withinLimit: true }
        },
        {
          name: '16 cores, 2 instances, max 20 connections',
          args: [16, 2, 20],
          expected: { perInstancePool: 10, totalConnections: 20, withinLimit: true }
        },
        {
          name: '2 cores, 10 instances, max 5 connections (over limit)',
          args: [2, 10, 5],
          expected: { perInstancePool: 1, totalConnections: 10, withinLimit: false }
        }
      ],
      java: {
        starterCode: `public class PgPoolCalculator {
    public static int calculatePerInstancePool(int cpuCores, int serviceInstances, int maxDbConnections) {
        // TODO: Return optimal pool size per instance (minimum 1)
        return 0;
    }
}`,
        solution: `public class PgPoolCalculator {
    public static int calculatePerInstancePool(int cpuCores, int serviceInstances, int maxDbConnections) {
        int idealTotal = cpuCores * 2 + 1;
        int budget = Math.min(idealTotal, maxDbConnections);
        return Math.max(1, budget / serviceInstances);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'idealTotal', label: 'Tính idealTotal theo công thức cpuCores * 2 + 1' },
            { pattern: 'Math', label: 'Dùng Math.min và Math.max' },
            { pattern: 'serviceInstances', label: 'Chia đều cho số lượng serviceInstances' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PgPoolCalculatorTest {
    @Test
    void testPoolSizing() {
        assertEquals(4, PgPoolCalculator.calculatePerInstancePool(8, 4, 100));
        assertEquals(10, PgPoolCalculator.calculatePerInstancePool(16, 2, 20));
        assertEquals(1, PgPoolCalculator.calculatePerInstancePool(2, 10, 5));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Tuyệt đối không chạy CREATE INDEX thường trên bảng lớn',
      body: 'CREATE INDEX mặc định giữ SHARE lock, chặn toàn bộ INSERT/UPDATE/DELETE trên bảng cho đến khi tạo xong. Luôn dùng CREATE INDEX CONCURRENTLY và nhớ tắt transaction trong Flyway (-- flyway:executeInTransaction=false).'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'PgBouncer Transaction Pooling & Prepared Statements',
      body: 'Khi dùng PgBouncer ở chế độ Transaction Pooling, kết nối có thể bị tráo giữa các transaction. Nếu dùng JDBC (HikariCP), hãy đặt prepareThreshold=0 để tắt server-side prepared statements.'
    }
  ],
  quiz: [
    {
      q: 'Trong PostgreSQL MVCC, hệ thống dùng 2 cột ẩn nào trên mỗi tuple để xác định khả năng hiển thị (visibility)?',
      options: [
        'created_at và deleted_at',
        'xmin và xmax',
        'lsn_start và lsn_end',
        'row_id và version_id'
      ],
      answer: 1,
      explain: 'xmin lưu Transaction ID đã tạo ra tuple, còn xmax lưu Transaction ID đã xóa hoặc cập nhật tuple đó.'
    },
    {
      q: 'Loại Index nào của PostgreSQL phù hợp nhất để tìm kiếm bên trong cột JSONB hoặc mảng (Array)?',
      options: [
        'BRIN',
        'Hash',
        'GIN',
        'B-Tree'
      ],
      answer: 2,
      explain: 'GIN (Generalized Inverted Index) được thiết kế chuyên biệt cho các kiểu dữ liệu chứa nhiều giá trị như JSONB, Array và Full-Text Search.'
    },
    {
      q: 'Trong kết quả EXPLAIN (ANALYZE, BUFFERS), thông số nào cho biết dữ liệu được đọc từ RAM (Shared Buffers) thay vì đĩa cứng?',
      options: [
        'shared hit',
        'shared read',
        'temp written',
        'cost=0.00'
      ],
      answer: 0,
      explain: 'shared hit là số block đọc được trực tiếp từ Shared Buffers trong RAM; shared read là số block phải đọc từ OS cache hoặc đĩa cứng.'
    },
    {
      q: 'Tại sao cần Autovacuum trong PostgreSQL?',
      options: [
        'Để nén dữ liệu WAL thành file ZIP',
        'Để dọn dẹp dead tuples (tránh Table Bloat) và ngăn XID Wraparound',
        'Để tự động chia bảng thành các partition',
        'Để đồng bộ dữ liệu sang Redis'
      ],
      answer: 1,
      explain: 'Autovacuum thu hồi không gian từ dead tuples do MVCC tạo ra và đóng băng (freeze) các XID cũ để tránh XID Wraparound.'
    },
    {
      q: 'Mục đích chính của pattern Expand-Contract trong Flyway migration là gì?',
      options: [
        'Tăng tốc độ chạy unit test',
        'Đảm bảo Zero-Downtime khi app cũ và app mới chạy song song trong lúc rolling deploy',
        'Tự động rollback nếu CPU vượt 80%',
        'Giảm kích thước file JAR'
      ],
      answer: 1,
      explain: 'Expand-Contract tách migration thành các bước tương thích ngược (thêm cột nullable, backfill, chuyển code, rồi mới xóa cột cũ) để tránh lỗi khi rolling deployment.'
    }
  ]
};
