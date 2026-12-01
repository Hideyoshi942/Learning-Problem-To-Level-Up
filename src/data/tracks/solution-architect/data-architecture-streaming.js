export default {
  slug: 'data-architecture-streaming',
  order: 6,
  emoji: '🌊',
  title: 'Data Architecture & Streaming Pipelines',
  description: 'Thiết kế kiến trúc dữ liệu hiện đại: phân tách OLTP vs OLAP, Change Data Capture (Debezium + Kafka), Kappa vs Lambda, Data Lakehouse (Iceberg/Delta) và Schema Registry.',
  project: 'Xây dựng Real-time E-commerce Analytics & Fraud Pipeline: đồng bộ đơn hàng từ PostgreSQL (OLTP) qua Debezium CDC + Kafka vào Apache Iceberg Lakehouse và luồng cảnh báo gian lận thời gian thực.',
  problems: [
    'Chạy query báo cáo nặng (GROUP BY, JOIN hàng triệu dòng) trực tiếp trên DB OLTP gây lock bảng và làm sập luồng thanh toán.',
    'Batch ETL chạy lúc nửa đêm khiến dashboard kinh doanh bị trễ 24 giờ, không phát hiện kịp gian lận hoặc hết hàng.',
    'Producer thay đổi cấu trúc JSON/Avro làm gãy toàn bộ downstream consumers trong data pipeline.'
  ],
  concepts: [
    {
      name: 'OLTP vs OLAP Workload Isolation',
      icon: '⚖️',
      explain: 'OLTP (PostgreSQL, MySQL) tối ưu cho giao dịch ngắn, đọc/ghi theo dòng (row-oriented), ACID. OLAP (ClickHouse, BigQuery, Snowflake) tối ưu cho phân tích tổng hợp, đọc theo cột (column-oriented), quét hàng tỷ dòng.',
      tip: 'Tuyệt đối không chạy analytical queries trực tiếp trên Primary OLTP DB; tối thiểu phải tách Read Replica hoặc đẩy sang OLAP.',
      example: 'Row-store đọc cả row 20 cột chỉ để SUM(amount); Column-store chỉ đọc đúng cột amount và nén cực tốt.'
    },
    {
      name: 'Change Data Capture (CDC) với Debezium + Kafka',
      icon: '🔄',
      explain: 'CDC đọc trực tiếp Write-Ahead Log (WAL) của database để phát sự kiện INSERT/UPDATE/DELETE vào Kafka theo thời gian thực mà không cần polling SELECT * WHERE updated_at > ...',
      tip: 'Kết hợp Transactional Outbox Pattern với Debezium để đảm bảo Dual-Write an toàn giữa DB và Kafka.',
      example: 'PostgreSQL WAL -> Debezium Connector -> Kafka Topic (dbserver1.public.orders) -> Sink vào Elasticsearch & Iceberg.'
    },
    {
      name: 'Lambda vs Kappa Architecture',
      icon: '🔀',
      explain: 'Lambda duy trì 2 luồng song song: Batch Layer (chính xác, chậm) và Speed Layer (nhanh, gần đúng) rồi gộp ở Serving Layer. Kappa chỉ dùng 1 luồng Streaming duy nhất (Kafka + Flink) và replay log khi cần tính lại.',
      tip: 'Chọn Kappa khi logic xử lý có thể biểu diễn bằng stream processing (Flink/Spark Structured Streaming) để tránh maintain 2 codebase.',
      example: 'Kappa: giữ retention Kafka 30 ngày hoặc tier sang S3, khi đổi công thức tính KPI chỉ cần reset consumer offset về đầu.'
    },
    {
      name: 'Data Lakehouse (Apache Iceberg / Delta Lake)',
      icon: '🏔️',
      explain: 'Mang tính năng ACID transactions, time-travel, schema evolution và partition evolution lên trên Object Storage giá rẻ (S3/GCS) với định dạng Parquet.',
      tip: 'Dùng Iceberg hidden partitioning và compaction định kỳ để tránh bài toán "small files problem" làm chậm query.',
      example: 'SELECT * FROM orders FOR SYSTEM_TIME AS OF \'2026-11-01 00:00:00\' giúp debug hoặc rollback dữ liệu lỗi tức thì.'
    },
    {
      name: 'Schema Registry & Compatibility Rules',
      icon: '📜',
      explain: 'Lưu trữ và kiểm soát phiên bản schema (Avro, Protobuf, JSON Schema) tập trung, chặn producer gửi message sai format hoặc phá vỡ tương thích.',
      tip: 'Luôn cấu hình BACKWARD hoặc FULL compatibility trong production để consumer cũ vẫn đọc được message mới.',
      example: 'Thêm field mới phải có giá trị default (optional); không được xóa hoặc đổi kiểu dữ liệu field đang có.'
    }
  ],
  diagram: {
    title: 'Real-time CDC & Data Lakehouse Pipeline (Kappa)',
    nodes: [
      { id: 'oltp', label: 'PostgreSQL (OLTP)', desc: 'Orders & Payments WAL', layer: 'data' },
      { id: 'debezium', label: 'Debezium CDC', desc: 'Đọc WAL không lock bảng', layer: 'async' },
      { id: 'kafka', label: 'Apache Kafka + Schema Registry', desc: 'Event Backbone (Avro)', layer: 'async' },
      { id: 'flink', label: 'Apache Flink', desc: 'Stateful Stream & Fraud Alert', layer: 'app' },
      { id: 'iceberg', label: 'S3 + Apache Iceberg', desc: 'ACID Data Lakehouse', layer: 'data' },
      { id: 'olap', label: 'ClickHouse / Trino', desc: 'BI Dashboard & Ad-hoc SQL', layer: 'edge' }
    ],
    flows: [
      ['oltp', 'debezium', 'Stream WAL Changes'],
      ['debezium', 'kafka', 'Produce Avro Events'],
      ['kafka', 'flink', 'Consume & Windowing'],
      ['flink', 'iceberg', 'Upsert / Append Parquet'],
      ['iceberg', 'olap', 'Query Lakehouse Tables']
    ]
  },
  demos: [
    {
      title: 'CDC Event Router & Idempotent Upsert',
      lang: 'javascript',
      code: `// Mô phỏng xử lý sự kiện CDC từ Debezium (c=create, u=update, d=delete)
function applyCdcEvent(store, event) {
  const { op, ts_ms, after, before } = event;
  const id = (after || before).orderId;
  const existing = store.get(id);

  // Idempotency & Out-of-order guard: bỏ qua event cũ hơn state hiện tại
  if (existing && existing._ts >= ts_ms) {
    return { status: 'skipped_stale', id };
  }

  if (op === 'd') {
    store.delete(id);
    return { status: 'deleted', id };
  }

  store.set(id, { ...after, _ts: ts_ms });
  return { status: op === 'c' ? 'inserted' : 'updated', id };
}

const lakehouse = new Map();
console.log(applyCdcEvent(lakehouse, { op: 'c', ts_ms: 100, after: { orderId: 'ORD-1', total: 500 } }));
console.log(applyCdcEvent(lakehouse, { op: 'u', ts_ms: 200, after: { orderId: 'ORD-1', total: 750 } }));
console.log(applyCdcEvent(lakehouse, { op: 'u', ts_ms: 150, after: { orderId: 'ORD-1', total: 600 } })); // stale`
    },
    {
      title: 'Schema Compatibility Validator (BACKWARD)',
      lang: 'javascript',
      code: `// Kiểm tra tương thích BACKWARD: reader mới phải đọc được data của schema cũ
function checkBackwardCompatibility(oldSchema, newSchema) {
  const errors = [];
  for (const [field, def] of Object.entries(newSchema.fields)) {
    if (!oldSchema.fields[field] && def.required && def.default === undefined) {
      errors.push(\`Field mới '\${field}' là required nhưng thiếu default value\`);
    }
    if (oldSchema.fields[field] && oldSchema.fields[field].type !== def.type) {
      errors.push(\`Field '\${field}' đổi kiểu từ \${oldSchema.fields[field].type} sang \${def.type}\`);
    }
  }
  return { compatible: errors.length === 0, errors };
}

const v1 = { fields: { orderId: { type: 'string', required: true }, amount: { type: 'number', required: true } } };
const v2Bad = { fields: { orderId: { type: 'string', required: true }, amount: { type: 'string', required: true }, currency: { type: 'string', required: true } } };
const v2Good = { fields: { orderId: { type: 'string', required: true }, amount: { type: 'number', required: true }, currency: { type: 'string', required: true, default: 'VND' } } };

console.log('v2Bad:', checkBackwardCompatibility(v1, v2Bad));
console.log('v2Good:', checkBackwardCompatibility(v1, v2Good));`
    }
  ],
  caseStudy: {
    title: 'Thiết kế lại Pipeline báo cáo tài chính bị trễ 18 giờ',
    scenario: 'Một sàn TMĐT đang chạy cronjob Python lúc 2h sáng để `SELECT * FROM orders` từ PostgreSQL replica đẩy lên BigQuery. Khi đơn hàng tăng gấp 5 lần, job chạy mất 6 tiếng, thường xuyên timeout và làm replica lag 40 phút.',
    questions: [
      'Tại sao nên thay batch polling bằng Debezium CDC + Kafka?',
      'Làm thế nào để xử lý việc user hủy đơn hoặc cập nhật trạng thái đơn hàng trong Data Lakehouse (Iceberg)?',
      'Nếu cần tính lại doanh thu toàn bộ năm trước do đổi công thức thuế, kiến trúc Kappa xử lý ra sao?'
    ],
    answer: '1. Debezium đọc WAL liên tục với overhead cực thấp, loại bỏ query quét bảng và giảm replica lag về < 1 giây. 2. Dùng Apache Iceberg Merge-on-Read (MoR) hoặc Copy-on-Write (CoW) để hỗ trợ UPSERT/DELETE theo `order_id`. 3. Với Kappa, lưu raw events trên S3/Iceberg Bronze layer hoặc Kafka tiered storage, chạy lại Flink/Spark job trên dữ liệu lịch sử để ghi đè Gold layer.'
  },
  quiz: [
    {
      q: 'Vì sao không nên chạy các câu query OLAP phức tạp trực tiếp trên Primary OLTP Database?',
      options: [
        'OLTP database không hỗ trợ câu lệnh GROUP BY',
        'Gây tranh chấp I/O, CPU, memory buffer pool và lock bảng, ảnh hưởng trực tiếp đến latency giao dịch của user',
        'OLTP database không thể lưu trữ dữ liệu quá 1 triệu dòng',
        'OLAP query luôn trả về sai kết quả trên OLTP'
      ],
      answer: 1,
      explain: 'Query phân tích quét lượng lớn dữ liệu sẽ làm ô nhiễm buffer pool, chiếm dụng CPU/Disk I/O và gây lock contention cho các transaction ngắn của OLTP.'
    },
    {
      q: 'Ưu điểm lớn nhất của CDC (Change Data Capture) dựa trên WAL so với polling bằng `updated_at` là gì?',
      options: [
        'Không cần sử dụng Kafka hoặc Message Broker',
        'Bắt được cả thao tác DELETE, không bỏ sót thay đổi giữa các lần poll và không tạo tải query lên DB',
        'Tự động nén dữ liệu thành file Parquet',
        'Thay thế hoàn toàn nhu cầu dùng Schema Registry'
      ],
      answer: 1,
      explain: 'Đọc WAL (như Debezium) ghi nhận mọi INSERT/UPDATE/DELETE theo đúng thứ tự commit mà không cần chạy câu lệnh SELECT định kỳ lên bảng.'
    },
    {
      q: 'Trong Schema Registry, chế độ tương thích BACKWARD đảm bảo điều gì?',
      options: [
        'Consumer dùng schema mới có thể đọc được dữ liệu được ghi bởi producer dùng schema cũ',
        'Producer mới có thể ghi dữ liệu mà không cần schema',
        'Consumer cũ tự động nâng cấp code',
        'Database tự động migrate cột mới'
      ],
      answer: 0,
      explain: 'BACKWARD compatibility nghĩa là dữ liệu cũ vẫn đọc được bằng schema mới (ví dụ: thêm field mới phải có default value).'
    },
    {
      q: 'Apache Iceberg giải quyết vấn đề gì khi xây dựng Data Lakehouse trên S3?',
      options: [
        'Biến S3 thành in-memory cache thay thế Redis',
        'Cung cấp ACID transactions, time-travel, schema evolution và quản lý metadata file Parquet hiệu quả',
        'Tự động thay thế hoàn toàn Apache Kafka',
        'Chỉ dùng để lưu trữ log text thô'
      ],
      answer: 1,
      explain: 'Iceberg là open table format giúp Object Storage có khả năng ACID, snapshot isolation (time-travel) và tránh phải list toàn bộ thư mục S3.'
    }
  ]
};
