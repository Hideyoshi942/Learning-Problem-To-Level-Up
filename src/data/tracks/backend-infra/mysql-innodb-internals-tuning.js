export default {
  slug: 'mysql-innodb-internals-tuning',
  order: 60,
  title: 'MySQL / InnoDB Internals & Tuning',
  emoji: '🐬',
  description:
    'Clustered Index vs Secondary Index Double-Lookup, Redo/Undo/Binlog Two-Phase Commit, Gap Lock & Next-Key Lock Deadlock, Buffer Pool và Online DDL (gh-ost).',
  project: {
    name: 'High-Concurrency E-Commerce MySQL Engine',
    desc: 'Chẩn đoán và xử lý deadlock Next-Key Lock, tối ưu Covering Index tránh double-lookup và thực hiện ALTER TABLE zero-downtime.',
  },
  problems: [
    'Truy vấn qua Secondary Index nhưng vẫn chậm vì phải nhảy thêm 1 lần vào Clustered Index (Double-Lookup) lấy các cột còn lại.',
    'Hai transaction `INSERT` vào các ID chưa tồn tại cùng lúc bị Deadlock do Gap Lock / Next-Key Lock trong `REPEATABLE READ`.',
    'Chạy `ALTER TABLE ADD COLUMN` trên bảng 50 triệu dòng làm khóa bảng (metadata lock) và treo toàn bộ API.',
  ],
  concepts: [
    {
      name: 'Clustered Index (B+Tree) vs Secondary Index Double-Lookup',
      icon: '🌳',
      explain:
        'Trong InnoDB, bảng dữ liệu ĐƯỢC LƯU TRỰC TIẾP tại Leaf Page của Clustered Index (sắp xếp theo Primary Key). Mọi Secondary Index chỉ lưu `(indexed_col, primary_key)`. Vì vậy khi query qua Secondary Index mà cần cột khác, InnoDB phải tra thêm 1 lần nữa vào Clustered Index (Double-Lookup).',
      tip: 'Luôn dùng Primary Key nhỏ gọn và tăng dần (BIGINT AUTO_INCREMENT hoặc ULID/UUIDv7) để tránh page split và giảm kích thước mọi Secondary Index.',
      example: `-- Covering Index tránh Double-Lookup:
CREATE INDEX idx_orders_user_status ON orders(user_id, status, total_amount);`,
    },
    {
      name: 'Redo Log, Undo Log & Binlog (Two-Phase Commit)',
      icon: '📒',
      explain:
        'Undo Log lưu phiên bản cũ phục vụ Rollback và MVCC. Redo Log (WAL của InnoDB) ghi tuần tự đảm bảo Crash Recovery (Durability). Binlog ở tầng MySQL Server dùng cho Replication. Khi commit, MySQL dùng Two-Phase Commit (2PC) nội bộ để Redo Log và Binlog luôn đồng bộ.',
      tip: 'Đặt `innodb_flush_log_at_trx_commit = 1` và `sync_binlog = 1` cho hệ thống tài chính cần zero data loss.',
      example: `SHOW VARIABLES LIKE 'innodb_flush_log_at_trx_commit'; -- 1 = fsync mỗi commit`,
    },
    {
      name: 'Record Lock, Gap Lock & Next-Key Lock',
      icon: '🔒',
      explain:
        'Mức cô lập mặc định của MySQL là `REPEATABLE READ`. Để chống Phantom Read, InnoDB dùng Next-Key Lock (= Record Lock + Gap Lock khóa khoảng trống giữa các key). Hai transaction cùng `SELECT ... FOR UPDATE` trên khoảng trống rồi `INSERT` vào khoảng đó rất dễ gây Deadlock.',
      tip: 'Nếu ứng dụng chấp nhận `READ COMMITTED`, Gap Lock sẽ bị tắt (chỉ còn Record Lock), giảm đáng kể deadlock khi insert đồng thời.',
      example: `-- Kiểm tra deadlock gần nhất:
SHOW ENGINE INNODB STATUS\\G`,
    },
    {
      name: 'InnoDB Buffer Pool & Change Buffer',
      icon: '💾',
      explain:
        'Buffer Pool là vùng RAM quan trọng nhất của InnoDB chứa cả Data Pages và Index Pages (thường cấp 70–80% RAM server). Change Buffer hoãn việc ghi ngẫu nhiên vào Secondary Index (non-unique) chưa nằm trong RAM và gộp lại ghi một lần sau.',
      tip: 'Theo dõi `Innodb_buffer_pool_reads` vs `Innodb_buffer_pool_read_requests`: tỷ lệ cache hit nên đạt > 99%.',
      example: `innodb_buffer_pool_size = 24G -- trên server 32GB RAM`,
    },
    {
      name: 'Online DDL (INSTANT/INPLACE) & gh-ost',
      icon: '🛠️',
      explain:
        'MySQL 8.0 hỗ trợ `ALGORITHM=INSTANT` cho việc thêm cột cuối bảng (chỉ sửa metadata < 1 giây). Với thay đổi nặng (đổi kiểu cột, thêm index lớn) trên bảng hàng chục triệu dòng, dùng `gh-ost` tạo bảng shadow, copy ngầm và đồng bộ binlog rồi swap bảng atomic.',
      tip: 'Luôn chỉ định `ALGORITHM=INSTANT, LOCK=NONE` khi viết migration để MySQL báo lỗi ngay nếu thao tác đó bắt buộc phải lock bảng.',
      example: `ALTER TABLE orders ADD COLUMN note VARCHAR(255) NULL, ALGORITHM=INSTANT;`,
    },
    {
      name: 'Đọc EXPLAIN FORMAT=TREE & Slow Query Log',
      icon: '🔍',
      explain:
        'Bật `slow_query_log` với `long_query_time = 0.2` và `log_queries_not_using_indexes`. Dùng `EXPLAIN ANALYZE` (MySQL 8.0.18+) hoặc `EXPLAIN FORMAT=TREE` để xem chi phí thực tế, số dòng ước lượng vs thực tế và phát hiện `Using filesort` / `Using temporary`.',
      tip: 'Chú ý `type: ALL` (Full Table Scan) hoặc `rows` quét quá lớn so với số dòng trả về.',
      example: `EXPLAIN ANALYZE SELECT id, total FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;`,
    },
  ],
  diagram: {
    title: 'InnoDB Storage Engine: Buffer Pool, Double-Lookup & 2PC Logs',
    caption: 'Từ Secondary Index tra về Clustered Index, ghi Buffer Pool và đồng bộ Redo/Binlog',
    nodes: [
      { id: 'sec', label: 'Secondary Index B+Tree', desc: 'Lưu (col, PK) -> Double-Lookup', layer: 'index' },
      { id: 'clu', label: 'Clustered Index (PK)', desc: 'Chứa toàn bộ Row Data', layer: 'index' },
      { id: 'bp', label: 'InnoDB Buffer Pool', desc: '70-80% RAM + Change Buffer', layer: 'memory' },
      { id: 'redo', label: 'Redo Log (2PC Prepare)', desc: 'Crash Recovery WAL', layer: 'log' },
      { id: 'bin', label: 'Binlog (2PC Commit)', desc: 'Replication tới Read Replicas', layer: 'log' },
    ],
    flows: [
      ['sec', 'clu', 'PK Lookup'],
      ['clu', 'bp', 'Read/Write 16KB Page'],
      ['bp', 'redo', '1. Prepare Redo'],
      ['redo', 'bin', '2. Write & Commit Binlog'],
    ],
  },
  demos: [
    {
      id: 'mysql-instant-ddl',
      label: 'SQL: Online DDL & Covering Index trong MySQL 8',
      language: 'java',
      code: `// Migration an toàn trên MySQL 8.0+:
// 1. Thêm cột không lock bảng với ALGORITHM=INSTANT
String ddl1 = "ALTER TABLE orders ADD COLUMN coupon_code VARCHAR(32) NULL, ALGORITHM=INSTANT";

// 2. Tạo Covering Index tránh Double-Lookup cho query hay chạy
String ddl2 = "CREATE INDEX idx_user_status_amt ON orders(user_id, status, amount) ALGORITHM=INPLACE, LOCK=NONE";`,
    },
    {
      id: 'innodb-gap-lock-js',
      label: 'JS: Mô phỏng kiểm tra xung đột Gap / Next-Key Lock',
      language: 'javascript',
      code: `function hasNextKeyConflict(heldLocks, insertKey) {
  for (const [low, high] of heldLocks) {
    // Next-Key Lock khóa khoảng mở-đóng (low, high]
    if (insertKey > low && insertKey <= high) return true;
  }
  return false;
}

console.log("Insert 15 into (10, 20]:", hasNextKeyConflict([[10, 20]], 15));
console.log("Insert 25 into (10, 20]:", hasNextKeyConflict([[10, 20]], 25));`,
    },
  ],
  codingChallenges: [
    {
      id: 'innodb-next-key-conflict',
      title: 'InnoDB Next-Key Lock Conflict Detector',
      task: 'Viết hàm hasNextKeyConflict(heldLocks, insertKey) kiểm tra xem `insertKey` có rơi vào bất kỳ khoảng Next-Key Lock `(low, high]` nào trong mảng `heldLocks` (mỗi phần tử `[low, high]`, tức `insertKey > low && insertKey <= high`) hay không.',
      fnName: 'hasNextKeyConflict',
      starterCode: `function hasNextKeyConflict(heldLocks, insertKey) {
  // TODO: trả về true nếu tồn tại [low, high] sao cho low < insertKey <= high
  return false;
}`,
      solution: `function hasNextKeyConflict(heldLocks, insertKey) {
  for (const [low, high] of heldLocks) {
    if (insertKey > low && insertKey <= high) return true;
  }
  return false;
}`,
      hint: 'Next-Key Lock là khoảng nửa mở bên trái, đóng bên phải: (low, high].',
      testCases: [
        { name: 'Inside gap returns true', args: [[[10, 20], [30, 40]], 15], expected: true },
        { name: 'Exact upper bound returns true', args: [[[10, 20]], 20], expected: true },
        { name: 'Exact lower bound returns false', args: [[[10, 20]], 10], expected: false },
      ],
      java: {
        starterCode: `import java.util.List;

public class InnoDbLockAnalyzer {
  public boolean hasNextKeyConflict(List<int[]> heldLocks, int insertKey) {
    // TODO: kiểm tra insertKey > low && insertKey <= high
    return false;
  }
}`,
        solution: `import java.util.List;

public class InnoDbLockAnalyzer {
  public boolean hasNextKeyConflict(List<int[]> heldLocks, int insertKey) {
    for (int[] range : heldLocks) {
      if (insertKey > range[0] && insertKey <= range[1]) return true;
    }
    return false;
  }
}`,
        junitTest: `@Test
void testNextKeyLock() {
  var a = new InnoDbLockAnalyzer();
  assertTrue(a.hasNextKeyConflict(List.of(new int[]{10, 20}), 15));
  assertFalse(a.hasNextKeyConflict(List.of(new int[]{10, 20}), 10));
}`,
        checks: {
          mustContain: [
            { pattern: 'range\\[0\\]|low', label: 'Kiểm tra cận dưới low' },
            { pattern: 'range\\[1\\]|high', label: 'Kiểm tra cận trên high' },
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
      q: 'Trong InnoDB, dữ liệu toàn bộ dòng (row data) được lưu ở đâu?',
      options: [
        'Trong một file Heap tách rời hoàn toàn như PostgreSQL',
        'Tại các Leaf Page của Clustered Index (sắp xếp theo Primary Key)',
        'Trong Binlog',
        'Trong Undo Log',
      ],
      answer: 1,
      explain: 'InnoDB tổ chức bảng dưới dạng Clustered Index theo Primary Key.',
    },
    {
      q: 'Vì sao dùng UUIDv4 ngẫu nhiên làm Primary Key trong MySQL InnoDB lại làm chậm ghi?',
      options: [
        'Vì InnoDB không hỗ trợ chuỗi',
        'Gây chèn ngẫu nhiên làm B+Tree Page Split liên tục và phân mảnh Buffer Pool',
        'Vì UUIDv4 làm tắt Binlog',
        'Vì UUIDv4 tự động bật Gap Lock',
      ],
      answer: 1,
      explain: 'PK ngẫu nhiên buộc InnoDB chèn vào giữa các page cũ gây page split; nên dùng AUTO_INCREMENT hoặc UUIDv7/ULID.',
    },
    {
      q: 'Làm thế nào để tắt Gap Lock trong MySQL InnoDB nhằm giảm deadlock khi insert đồng thời?',
      options: [
        'Chuyển mức cô lập sang READ COMMITTED (nếu nghiệp vụ cho phép)',
        'Xóa toàn bộ Primary Key',
        'Tắt Buffer Pool',
        'Đặt innodb_flush_log_at_trx_commit = 0',
      ],
      answer: 0,
      explain: 'Ở mức READ COMMITTED, InnoDB bỏ Gap Lock cho phần lớn truy vấn tìm kiếm/cập nhật.',
    },
    {
      q: 'Công cụ nào giúp thực hiện ALTER TABLE trên bảng MySQL hàng chục triệu dòng mà không khóa bảng?',
      options: ['pg_repack', 'gh-ost hoặc pt-online-schema-change', 'mysqldump', 'mysqlcheck'],
      answer: 1,
      explain: 'gh-ost dùng shadow table + đọc binlog để migrate online không gây lock lâu.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🐬',
      title: 'Primary Key ngắn & tăng dần',
      body: 'Mọi Secondary Index đều gắn kèm PK ở leaf node — giữ PK gọn (BIGINT/UUIDv7) giúp tiết kiệm RAM Buffer Pool đáng kể.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Luôn kiểm tra ALGORITHM=INSTANT',
      body: 'Khi viết Flyway/Liquibase DDL cho MySQL, hãy test thử trên staging với dữ liệu lớn để tránh metadata lock làm treo production.',
    },
  ],
}
