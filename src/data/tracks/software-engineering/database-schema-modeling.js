export default {
  slug: 'database-schema-modeling',
  order: 12,
  emoji: '📐',
  title: 'Database Schema Modeling & Migrations',
  subtitle: '1NF–3NF vs Denormalization, UUIDv7 vs BigSerial, Soft Delete, Expand-and-Contract & JSONB',
  overview:
    'Thiết kế schema sai từ đầu khiến hệ thống trả giá đắt khi dữ liệu phình to: B-Tree index bị phân mảnh vì UUIDv4 ngẫu nhiên, query chậm vì JOIN quá sâu hoặc mất toàn vẹn dữ liệu vì thiếu ràng buộc. Chủ đề này trang bị tư duy mô hình hóa dữ liệu và migration zero-downtime.',
  concepts: [
    {
      title: '1. Chuẩn hóa (1NF–3NF) vs Phi chuẩn hóa (Denormalization)',
      summary:
        '3NF loại bỏ dữ liệu trùng lặp và bất thường khi cập nhật (update anomaly), trong khi Denormalization chấp nhận lưu trùng dữ liệu để tăng tốc độ đọc.',
      keyPoints: [
        '1NF: Mỗi cột chứa giá trị nguyên tử (không lưu mảng CSV `"tag1,tag2"` trong 1 cột VARCHAR).',
        '2NF & 3NF: Mọi cột không phải khóa chỉ phụ thuộc vào toàn bộ khóa chính, không phụ thuộc bắc cầu.',
        'Denormalization có chủ đích: lưu `order_total` hoặc `user_name_snapshot` trên bảng `orders` để tránh JOIN và giữ lịch sử bất biến.'
      ],
      tradeoff: 'Normalize tối ưu cho ghi (Write) và tính nhất quán; Denormalize tối ưu cho đọc (Read) nhưng phải đồng bộ dữ liệu khi nguồn thay đổi.'
    },
    {
      title: '2. Primary Key: UUIDv7 vs BigSerial (Auto-Increment)',
      summary:
        'BigSerial (64-bit) nhỏ gọn, tuần tự, cực nhanh cho B-Tree index nhưng dễ đoán ID qua API. UUIDv4 ngẫu nhiên gây phân mảnh B-Tree. UUIDv7 giải quyết cả hai.',
      keyPoints: [
        'BigSerial: 8 bytes, tăng tuần tự -> append-only vào cuối B-Tree index, cache hit rate cao.',
        'UUIDv4: 16 bytes ngẫu nhiên -> chèn vào giữa B-Tree liên tục, gây page split và tăng I/O.',
        'UUIDv7: 16 bytes nhưng 48 bit đầu là timestamp tăng dần -> giữ được tính tuần tự cho B-Tree mà vẫn tạo được ở client/distributed.'
      ],
      tradeoff: 'UUIDv7 tốn gấp đôi dung lượng so với BigSerial (16B vs 8B) trên mọi bảng và mọi Foreign Key.'
    },
    {
      title: '3. Soft Delete vs Audit / Archive Table',
      summary:
        'Thêm cột `deleted_at` (Soft Delete) tiện cho việc khôi phục, nhưng làm phức tạp mọi câu query và phá vỡ `UNIQUE` constraint.',
      keyPoints: [
        'Mọi query đều phải nhớ `WHERE deleted_at IS NULL`; chỉ cần quên 1 chỗ là lộ dữ liệu đã xóa.',
        'Unique index phải dùng Partial Index: `CREATE UNIQUE INDEX uq_email ON users(email) WHERE deleted_at IS NULL`.',
        'Thay thế sạch hơn: xóa cứng (Hard Delete) khỏi bảng chính và đẩy bản ghi cũ vào bảng `*_archive` hoặc `audit_log`.'
      ],
      tradeoff: 'Soft Delete dễ implement ban đầu nhưng tạo nợ kỹ thuật (technical debt) lâu dài cho toàn bộ ORM/SQL queries.'
    },
    {
      title: '4. Expand-and-Contract (Zero-Downtime Flyway Migrations)',
      summary:
        'Không bao giờ đổi tên cột hoặc xóa cột trực tiếp khi app đang chạy rolling update, vì phiên bản code cũ vẫn đang query cột cũ.',
      keyPoints: [
        'Bước 1 (Expand): Thêm cột mới (nullable), giữ nguyên cột cũ.',
        'Bước 2 (Dual-write & Backfill): App mới ghi cả 2 cột, chạy job backfill dữ liệu cũ.',
        'Bước 3 (Switch Read): App mới đọc từ cột mới.',
        'Bước 4 (Contract): Sau khi mọi instance cũ đã tắt, xóa cột cũ ở migration sau.'
      ],
      tradeoff: 'Phải tách thành nhiều lần deploy nhỏ thay vì 1 lần, nhưng đảm bảo 0% downtime khi nâng cấp schema.'
    },
    {
      title: '5. JSONB Tradeoffs trong PostgreSQL',
      summary:
        'JSONB rất mạnh cho dữ liệu bán cấu trúc (metadata, user preferences, webhook payload), nhưng không nên dùng để thay thế hoàn toàn bảng quan hệ.',
      keyPoints: [
        'Hỗ trợ GIN index (`CREATE INDEX idx_meta ON events USING GIN (payload)`) để tìm kiếm key/value nhanh.',
        'Không có Foreign Key constraint bên trong JSONB và tốn nhiều dung lượng hơn cột có kiểu dữ liệu rõ ràng.',
        'Quy tắc: Cột nào dùng để JOIN, GROUP BY, hoặc ràng buộc nghiệp vụ cốt lõi -> tách thành cột SQL; thuộc tính động -> JSONB.'
      ],
      tradeoff: 'GIN index trên JSONB rất lớn và làm chậm tốc độ INSERT/UPDATE nếu cập nhật thường xuyên.'
    }
  ],
  diagram: {
    title: 'Expand-and-Contract Zero-Downtime Migration Flow',
    nodes: [
      { id: 'v1', label: '1. Expand', desc: 'ADD COLUMN full_name (nullable)' },
      { id: 'v2', label: '2. Dual-Write + Backfill', desc: 'Code ghi cả name & full_name' },
      { id: 'v3', label: '3. Switch Read', desc: 'Code đọc từ full_name' },
      { id: 'v4', label: '4. Contract', desc: 'DROP COLUMN name' }
    ],
    flows: [
      'v1 -> v2 (Safe for old & new app)',
      'v2 -> v3 (All rows backfilled)',
      'v3 -> v4 (Old app instances drained)'
    ]
  },
  demos: [
    {
      title: 'Partial Unique Index cho Soft Delete trong PostgreSQL',
      language: 'sql',
      code: `-- ❌ Sai: Nếu user xóa tài khoản rồi đăng ký lại cùng email sẽ lỗi Duplicate Key
ALTER TABLE users ADD CONSTRAINT uq_users_email UNIQUE (email);

-- ✅ Đúng: Chỉ enforce unique trên các bản ghi chưa bị xóa
CREATE UNIQUE INDEX uq_users_active_email
ON users (email)
WHERE deleted_at IS NULL;`
    },
    {
      title: 'So sánh B-Tree Page Locality: UUIDv4 vs UUIDv7 (JS Simulation)',
      language: 'javascript',
      code: `function simulateInsertLocality(ids) {
  let outOfOrderCount = 0;
  for (let i = 1; i < ids.length; i++) {
    if (ids[i] < ids[i - 1]) outOfOrderCount++;
  }
  return {
    total: ids.length,
    outOfOrderInserts: outOfOrderCount,
    locality: outOfOrderCount === 0 ? 'Append-only (Optimal B-Tree)' : 'Random Page Splits'
  };
}

const uuidv7Batch = ['018f-0001', '018f-0002', '018f-0003', '018f-0004'];
const uuidv4Batch = ['9a1b-0001', '2c4d-0002', 'f10e-0003', '4b2a-0004'];

console.log('UUIDv7:', simulateInsertLocality(uuidv7Batch));
console.log('UUIDv4:', simulateInsertLocality(uuidv4Batch));`
    }
  ],
  caseStudy: {
    title: 'Đổi tên cột `user_phone` sang `phone_e164` trên bảng 50 triệu dòng không Downtime',
    context: 'Bảng `customers` có 50 triệu dòng, đang phục vụ 2,000 req/s. Nếu chạy `ALTER TABLE customers RENAME COLUMN user_phone TO phone_e164` trực tiếp, code cũ đang chạy sẽ văng lỗi SQL ngay lập tức.',
    steps: [
      'Migration V10: `ALTER TABLE customers ADD COLUMN phone_e164 VARCHAR(20);` (metadata-only lock, chạy trong vài ms).',
      'Deploy App v2: Ghi đồng thời vào cả `user_phone` và `phone_e164`; đọc ưu tiên `phone_e164` (fallback `user_phone`).',
      'Chạy batch job (10,000 rows/lần, sleep 50ms) để backfill `phone_e164` cho các dòng cũ.',
      'Deploy App v3: Chỉ đọc/ghi `phone_e164`.',
      'Migration V11: `ALTER TABLE customers DROP COLUMN user_phone;`.'
    ]
  },
  quiz: [
    {
      q: 'Vì sao UUIDv7 tốt hơn UUIDv4 khi làm Primary Key trong PostgreSQL/MySQL?',
      options: [
        'UUIDv7 chỉ tốn 4 bytes thay vì 16 bytes',
        'UUIDv7 có tiền tố timestamp tăng dần giúp B-Tree index chèn tuần tự, giảm page split',
        'UUIDv7 tự động mã hóa dữ liệu trong bảng',
        'UUIDv4 không thể dùng làm Foreign Key'
      ],
      answer: 1,
      explain: '48 bit đầu của UUIDv7 là Unix timestamp tăng dần, giúp các bản ghi mới luôn được chèn vào cuối B-Tree tương tự BigSerial.'
    },
    {
      q: 'Khi dùng Soft Delete (`deleted_at`), cách nào tạo ràng buộc email duy nhất cho user đang hoạt động?',
      options: [
        'UNIQUE(email)',
        'UNIQUE(email, deleted_at)',
        'Partial Unique Index: CREATE UNIQUE INDEX ... ON users(email) WHERE deleted_at IS NULL',
        'Kiểm tra ở tầng Frontend'
      ],
      answer: 2,
      explain: 'Partial Unique Index chỉ áp dụng tính duy nhất cho các dòng có `deleted_at IS NULL`, cho phép user xóa tài khoản và đăng ký lại.'
    },
    {
      q: 'Trong chiến lược Expand-and-Contract, bước nào được thực hiện CUỐI CÙNG?',
      options: [
        'Thêm cột mới (nullable)',
        'Backfill dữ liệu từ cột cũ sang cột mới',
        'Xóa cột cũ (DROP COLUMN) sau khi mọi instance code cũ đã tắt',
        'Bật Dual-write'
      ],
      answer: 2,
      explain: 'Chỉ xóa cột cũ ở bước Contract cuối cùng khi chắc chắn không còn phiên bản app nào đọc/ghi cột đó.'
    },
    {
      q: 'Khi nào KHÔNG nên lưu dữ liệu vào cột JSONB?',
      options: [
        'Lưu webhook payload từ bên thứ 3',
        'Lưu cấu hình giao diện (theme, language) của user',
        'Lưu dữ liệu cần JOIN thường xuyên, Foreign Key hoặc ràng buộc toàn vẹn chặt chẽ',
        'Lưu metadata mở rộng ít khi query'
      ],
      answer: 2,
      explain: 'JSONB không hỗ trợ Foreign Key constraint bên trong và tốn kém hơn cột quan hệ thông thường khi JOIN/GROUP BY.'
    }
  ]
};
