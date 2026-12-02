export default {
  'backend:payment-gateway': {
    mentalModel: {
      summary:
        'Payment Gateway là lớp điều phối giao dịch tài chính giữa ứng dụng của bạn, ngân hàng phát hành thẻ (Issuer) và tổ chức chuyển mạch thẻ (Visa/Mastercard). Nguyên lý cốt lõi của hệ thống thanh toán không nằm ở tốc độ mà ở tính bất biến (immutability), tính lũy đẳng (idempotency) và sổ cái kế toán kép (double-entry bookkeeping): mọi đồng tiền di chuyển đều phải có bản ghi Nợ/Có cân bằng tuyệt đối. Vì mạng lưới bên ngoài luôn có thể rớt gói tin hoặc timeout sau khi đã trừ tiền, hệ thống phải đảm bảo việc gửi lại cùng một yêu cầu không bao giờ tạo ra hai giao dịch.',
      analogyTitle: 'Quầy giao dịch ngân hàng có biên nhận đánh số seri',
      analogy:
        'Hãy hình dung bạn đến quầy ngân hàng chuyển tiền kèm theo một mã phiếu giao dịch duy nhất ghi sẵn trên giấy (idempotency key). Nếu mất điện giữa chừng và bạn quay lại đưa đúng tờ phiếu đó, giao dịch viên sẽ kiểm tra sổ cái (ledger) xem mã phiếu đã được xử lý chưa thay vì trừ tiền thêm lần nữa. Mỗi giao dịch thành công đều được ghi thành hai dòng đối ứng: trừ tài khoản nguồn và cộng tài khoản đích, không bao giờ tẩy xóa mà chỉ ghi thêm bút toán hoàn tiền nếu cần điều chỉnh.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Khởi tạo Payment Intent & Idempotency Key',
        detail:
          'Client gửi yêu cầu thanh toán kèm `idempotency_key` duy nhất (thường là UUID sinh ở phía client hoặc order ID). Server lưu trạng thái `PENDING` vào database trước khi gọi bất kỳ API bên ngoài nào để khóa trùng lặp.',
      },
      {
        step: 2,
        title: 'Tokenization & Bảo mật PCI-DSS',
        detail:
          'Thông tin thẻ nhạy cảm không đi qua backend của bạn mà được SDK phía client gửi thẳng tới vault của PSP (Stripe/VNPay) để đổi lấy một token dùng một lần, giúp hệ thống tránh phạm vi kiểm toán PCI-DSS nặng nề.',
      },
      {
        step: 3,
        title: 'Ủy quyền (Authorization) & Ghi sổ cái kép',
        detail:
          'Payment Service gọi PSP để giữ tiền (hold) trên thẻ người dùng. Khi có kết quả, hệ thống ghi nhận bút toán kép vào Ledger (Nợ tài khoản khách, Có tài khoản tạm giữ) trong một ACID transaction.',
      },
      {
        step: 4,
        title: 'Đối soát bất đồng bộ qua Webhook & Reconciliation',
        detail:
          'Vì kết nối đồng bộ có thể timeout, PSP sẽ gửi Webhook xác nhận trạng thái cuối cùng. Cuối ngày, hệ thống chạy batch job đối soát file sao kê từ ngân hàng với Ledger nội bộ để phát hiện sai lệch (discrepancy).',
      },
      {
        step: 5,
        title: 'Hoàn tất (Settlement) & Xử lý hoàn tiền (Refund)',
        detail:
          'Tiền được chuyển thực sự từ ngân hàng phát hành sang tài khoản merchant sau T+1 đến T+3 ngày. Mọi yêu cầu hoàn tiền không xóa bản ghi cũ mà tạo một giao dịch đảo ngược (reversal entry) mới.',
      },
    ],
    comparison: {
      title: 'So sánh các mô hình xử lý thanh toán',
      headers: ['Tiêu chí', 'Direct PSP Integration', 'Payment Orchestrator (Multi-PSP)', 'Internal Ledger + Wallet'],
      rows: [
        ['Độ phức tạp triển khai', 'Thấp, dùng SDK có sẵn của một nhà cung cấp', 'Cao, cần lớp trừu tượng hóa nhiều cổng', 'Rất cao, đòi hỏi ACID ledger & đối soát nghiêm ngặt'],
        ['Khả năng chịu lỗi (Failover)', 'Phụ thuộc hoàn toàn vào uptime của 1 PSP', 'Tự động định tuyến sang PSP dự phòng khi lỗi', 'Nội bộ tự chủ, chỉ phụ thuộc lúc nạp/rút'],
        ['Chi phí giao dịch', 'Cố định theo biểu phí của 1 PSP', 'Tối ưu phí bằng smart routing theo từng loại thẻ', 'Gần như bằng 0 cho giao dịch nội bộ ví'],
        ['Tuân thủ pháp lý', 'Thấp nhất (PSP lo phần lớn PCI-DSS)', 'Trung bình (cần quản lý token đa cổng)', 'Cao (có thể cần giấy phép trung gian thanh toán)'],
      ],
    },
    whenToUse: [
      'Xây dựng hệ thống thương mại điện tử, SaaS thu phí định kỳ hoặc sàn giao dịch (marketplace) có dòng tiền phức tạp.',
      'Cần đảm bảo tuyệt đối không trừ tiền hai lần (double-charging) khi mạng không ổn định.',
      'Hệ thống yêu cầu lịch sử tài chính minh bạch, có thể kiểm toán (audit trail) đến từng xu.',
      'Cần tích hợp nhiều cổng thanh toán (VNPay, MoMo, Stripe) để tăng tỷ lệ thành công.',
    ],
    whenNotToUse: [
      'Ứng dụng chỉ cần một nút mua hàng đơn giản: hãy dùng hosted checkout page (Stripe Checkout) thay vì tự xây flow.',
      'Giao dịch ảo trong game không quy đổi ra tiền thật và không cần đối soát ngân hàng.',
      'Đội ngũ chưa có kinh nghiệm về ACID transaction và bảo mật nhưng muốn tự lưu số thẻ thô (PAN) trong DB.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng `UPDATE balance = balance - amount` là đủ cho hệ thống ví/thanh toán.',
        reality: 'Cập nhật trực tiếp rất dễ gây race condition và mất dấu vết kiểm toán. Hệ thống chuẩn phải dùng sổ cái append-only (double-entry ledger) và tính số dư từ tổng các bút toán hoặc khóa bi quan (pessimistic lock).',
      },
      {
        myth: 'API thanh toán trả về timeout nghĩa là giao dịch đã thất bại.',
        reality: 'Timeout chỉ có nghĩa là bạn không nhận được phản hồi; tiền có thể đã bị trừ ở phía ngân hàng. Luôn phải truy vấn lại trạng thái (polling) hoặc đợi Webhook trước khi kết luận.',
      },
      {
        myth: 'Lưu trạng thái đơn hàng và trạng thái thanh toán chung một cột là tiện nhất.',
        reality: 'Một đơn hàng có thể có nhiều lần thử thanh toán (thất bại rồi thử lại, hoặc thanh toán một phần, hoàn tiền một phần). Cần tách bảng `orders` và `payment_transactions` độc lập.',
      },
    ],
    diagram: {
      title: 'Payment Gateway: Idempotency, Double-Entry Ledger & Webhook',
      nodes: [
        { id: 'cli', label: 'Client + PSP SDK', desc: 'Tokenize thẻ (PCI-DSS scope)', layer: 'client' },
        { id: 'pay', label: 'Payment Service', desc: 'Kiểm tra Idempotency Key', layer: 'core' },
        { id: 'psp', label: 'PSP (Stripe / VNPay)', desc: 'Authorize & Capture', layer: 'external' },
        { id: 'led', label: 'Double-Entry Ledger', desc: 'Ghi Nợ / Có bất biến', layer: 'data' },
        { id: 'rec', label: 'Webhook & Reconciliation', desc: 'Đối soát T+1 với ngân hàng', layer: 'async' },
      ],
      flows: [
        ['cli', 'pay', 'Pay + Idempotency Key'],
        ['pay', 'psp', 'Charge Token'],
        ['psp', 'rec', 'Async Webhook'],
        ['pay', 'led', 'ACID Debit/Credit'],
      ],
    },
  },

  'backend:ticket-booking': {
    mentalModel: {
      summary:
        'Hệ thống đặt vé (như vé máy bay, vé concert) là bài toán điển hình về tranh chấp tài nguyên cực đoan (extreme contention) trên một tập dữ liệu hữu hạn: hàng triệu người cùng nhắm vào vài nghìn ghế ngồi trong cùng một giây. Nguyên lý cốt lõi là tách biệt luồng đọc (hiển thị sơ đồ ghế có thể chấp nhận trễ nhẹ) khỏi luồng ghi (giữ ghế phải nhất quán tuyệt đối) và sử dụng cơ chế giữ chỗ tạm thời (temporary hold/lease) có thời hạn (TTL). Nếu không có bước giữ chỗ này, người dùng sẽ liên tục gặp tình trạng chọn ghế xong, nhập thẻ xong mới báo hết vé.',
      analogyTitle: 'Phòng thử đồ có đồng hồ đếm ngược',
      analogy:
        'Hãy tưởng tượng một cửa hàng chỉ còn 10 chiếc áo giới hạn nhưng có 1.000 người đứng ngoài cửa. Thay vì để cả 1.000 người lao vào giằng co tại quầy thu ngân, bảo vệ phát cho 10 người đầu tiên mỗi người một chiếc thẻ giữ đồ có hiệu lực 10 phút. Trong 10 phút đó, chiếc áo tạm thời biến mất khỏi kệ; nếu hết giờ mà chưa thanh toán, áo tự động được trả lại kệ cho người tiếp theo.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phòng chờ ảo (Virtual Waiting Room) chống sập nguồn',
        detail:
          'Khi lượng truy cập tăng đột biến lúc mở bán, hệ thống đặt người dùng vào hàng đợi (queue) ở lớp edge/CDN hoặc Redis để điều tiết lưu lượng đi vào backend theo tốc độ xử lý ổn định.',
      },
      {
        step: 2,
        title: 'Đọc sơ đồ ghế từ Cache',
        detail:
          'Danh sách ghế trống được phục vụ từ Redis hoặc CDN cache với độ trễ cực thấp. Dữ liệu này chấp nhận trễ vài trăm mili-giây để giảm tải cho database chính.',
      },
      {
        step: 3,
        title: 'Giữ ghế nguyên tử (Atomic Seat Lock) với TTL',
        detail:
          'Khi người dùng chọn ghế, backend thực hiện khóa phân tán trên Redis (hoặc `SELECT ... FOR UPDATE` trong DB) và tạo bản ghi giữ chỗ hết hạn sau 10 phút.',
      },
      {
        step: 4,
        title: 'Thanh toán & Xác nhận sở hữu',
        detail:
          'Người dùng tiến hành thanh toán trong thời gian giữ chỗ. Khi Payment Gateway báo thành công, trạng thái ghế chuyển từ `RESERVED` sang `BOOKED` vĩnh viễn.',
      },
      {
        step: 5,
        title: 'Giải phóng ghế hết hạn (Expiration Sweeper)',
        detail:
          'Nếu người dùng bỏ dở hoặc thanh toán quá hạn, một background worker (hoặc Redis keyspace notification) sẽ thu hồi quyền giữ chỗ và trả ghế về trạng thái `AVAILABLE`.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược khóa ghế (Concurrency Control)',
      headers: ['Tiêu chí', 'Pessimistic Locking (DB)', 'Optimistic Locking (Version)', 'Redis Distributed Lock / Lua'],
      rows: [
        ['Cơ chế hoạt động', 'Khóa dòng dữ liệu bằng `FOR UPDATE`', 'Kiểm tra cột `version` lúc `UPDATE`', 'Thực thi script Lua nguyên tử trong RAM'],
        ['Hiệu năng khi tranh chấp cao', 'Kém, các transaction xếp hàng chờ gây nghẽn connection pool', 'Rất kém, tỷ lệ retry thất bại cao (thrashing)', 'Cực cao, xử lý hàng chục nghìn req/s'],
        ['Độ tin cậy dữ liệu', 'Tuyệt đối (ACID của RDBMS)', 'Tuyệt đối (ACID của RDBMS)', 'Cao, nhưng cần đồng bộ lại với DB làm source of truth'],
        ['Phù hợp nhất cho', 'Hệ thống nhỏ/vừa, ít tranh chấp', 'Chỉnh sửa dữ liệu ít đụng độ', 'Flash sale, mở bán vé concert quy mô lớn'],
      ],
    },
    whenToUse: [
      'Bán vé sự kiện, đặt chỗ máy bay, đặt phòng khách sạn hoặc chọn chỗ ngồi rạp chiếu phim.',
      'Các chiến dịch Flash Sale nơi hàng nghìn người cùng tranh giành một số lượng hàng tồn kho cực nhỏ.',
      'Bất kỳ hệ thống nào cần đảm bảo tính toàn vẹn số lượng (zero overselling) dưới tải cao.',
    ],
    whenNotToUse: [
      'Sản phẩm số không giới hạn số lượng (ebook, khóa học online): không cần cơ chế giữ chỗ phức tạp.',
      'Hệ thống có lưu lượng thấp và chấp nhận đặt trước rồi xác nhận thủ công sau.',
      'Các bài toán chỉ cần đếm lượt xem/like có thể dùng eventual consistency mà không cần khóa.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần kiểm tra `if (seat.status === "AVAILABLE")` trong code rồi mới `UPDATE` là an toàn.',
        reality: 'Đây là lỗi kinh điển (Check-Then-Act race condition). Hai request đến cùng một mili-giây sẽ cùng thấy ghế trống và cùng ghi đè lên nhau, dẫn đến bán trùng vé.',
      },
      {
        myth: 'Dùng Redis Lock là đủ, không cần ràng buộc ở Database nữa.',
        reality: 'Redis có thể mất dữ liệu nếu node chính sập trước khi replicate. Database vẫn phải có ràng buộc `UNIQUE` hoặc kiểm tra trạng thái cuối cùng để làm chốt chặn an toàn.',
      },
      {
        myth: 'Cứ tăng số lượng replica của Database là chịu tải được lúc mở bán vé.',
        reality: 'Read replica chỉ giúp đọc, còn mọi lệnh giữ ghế đều là lệnh ghi (write) đổ dồn về một Primary DB và khóa trên cùng một vài dòng dữ liệu.',
      },
    ],
    diagram: {
      title: 'Ticket Booking: Virtual Queue + Redis Seat Lock',
      nodes: [
        { id: 'vq', label: 'Virtual Waiting Room', desc: 'Điều tiết spike traffic lúc mở bán', layer: 'edge' },
        { id: 'api', label: 'Booking API', desc: 'Nhận yêu cầu chọn ghế', layer: 'app' },
        { id: 'lock', label: 'Redis Seat Lock (TTL 10m)', desc: 'SETNX giữ ghế tạm thời', layer: 'cache' },
        { id: 'db', label: 'Primary DB (Optimistic Lock)', desc: 'Chốt vé + Payment thành công', layer: 'data' },
      ],
      flows: [
        ['vq', 'api', 'Rate-Limited Token'],
        ['api', 'lock', 'Hold Seat 10m'],
        ['lock', 'db', 'Confirm & Issue Ticket'],
      ],
    },
  },

  'backend:search-engine': {
    mentalModel: {
      summary:
        'Search Engine (như Elasticsearch, Meilisearch) giải quyết bài toán tìm kiếm toàn văn (full-text search) mà database quan hệ truyền thống với câu lệnh `LIKE "%keyword%"` không thể làm nhanh được ở quy mô lớn. Nguyên lý cốt lõi là đảo ngược cấu trúc dữ liệu từ "Tài liệu chứa các từ nào" sang "Mỗi từ xuất hiện ở những tài liệu nào" thông qua Inverted Index (Chỉ mục đảo). Kết hợp với bộ phân tích ngôn ngữ (Analyzer) để chuẩn hóa từ vựng và thuật toán xếp hạng BM25, hệ thống có thể tìm và sắp xếp độ liên quan trong vài mili-giây.',
      analogyTitle: 'Bảng tra cứu từ khóa ở cuối sách giáo khoa',
      analogy:
        'Nếu muốn tìm chữ "Distributed" trong một cuốn sách dày 1.000 trang bằng cách lật từng trang từ đầu đến cuối, đó chính là cách `SELECT ... LIKE` quét toàn bộ bảng (Full Table Scan). Thay vào đó, bảng tra cứu ở cuối sách (Inverted Index) liệt kê sẵn chữ cái theo thứ tự A-Z và ghi rõ từ "Distributed" nằm ở các trang 12, 45, 308. Bạn chỉ cần tra mục lục một lần là biết ngay vị trí chính xác.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tích văn bản (Text Analysis & Tokenization)',
        detail:
          'Văn bản đầu vào được đưa qua Analyzer: chuyển thành chữ thường, bỏ dấu câu, loại bỏ từ dừng (stop words như "và", "của") và tách thành các token (hoặc tách từ tiếng Việt bằng thư viện chuyên dụng).',
      },
      {
        step: 2,
        title: 'Xây dựng Inverted Index',
        detail:
          'Hệ thống lưu ánh xạ từ mỗi token tới danh sách Document ID chứa nó (Posting List), kèm theo tần suất xuất hiện và vị trí từ để phục vụ tìm kiếm cụm từ chính xác.',
      },
      {
        step: 3,
        title: 'Tìm kiếm & Lọc kết quả (Query Execution)',
        detail:
          'Câu truy vấn của người dùng cũng đi qua đúng bộ Analyzer đó để ra các token, sau đó hệ thống giao (intersect) hoặc hợp (union) các Posting List tương ứng cực nhanh.',
      },
      {
        step: 4,
        title: 'Tính điểm xếp hạng (Scoring với BM25)',
        detail:
          'Các tài liệu khớp được chấm điểm dựa trên tần suất từ khóa (TF), độ hiếm của từ trên toàn bộ dữ liệu (IDF) và độ dài tài liệu để đưa kết quả liên quan nhất lên đầu.',
      },
      {
        step: 5,
        title: 'Đồng bộ dữ liệu từ Database chính (CDC)',
        detail:
          'Vì Search Engine không phải là nơi lưu trữ gốc (source of truth), dữ liệu thay đổi từ Postgres/MySQL được đẩy sang thông qua Change Data Capture (Debezium/Kafka) hoặc event queue.',
      },
    ],
    comparison: {
      title: 'So sánh các giải pháp tìm kiếm phổ biến',
      headers: ['Tiêu chí', 'PostgreSQL Full-Text Search', 'Elasticsearch / OpenSearch', 'Meilisearch / Typesense'],
      rows: [
        ['Quy mô dữ liệu phù hợp', 'Nhỏ đến trung bình (< vài triệu dòng)', 'Rất lớn (hàng tỷ tài liệu, phân tán nhiều node)', 'Nhỏ đến lớn (tối ưu cho tìm kiếm sản phẩm/app)'],
        ['Tốc độ & Trải nghiệm gõ (Instant Search)', 'Trung bình, cần tối ưu GIN index kỹ', 'Nhanh, nhưng cần cấu hình nhiều', 'Cực nhanh (< 50ms), hỗ trợ typo-tolerance sẵn'],
        ['Vận hành & Chi phí', 'Không tốn thêm hạ tầng vì dùng chung DB', 'Tốn RAM/CPU cao, vận hành cluster phức tạp', 'Nhẹ, dễ cài đặt và bảo trì'],
        ['Tính năng phân tích (Aggregation)', 'Hạn chế', 'Cực mạnh (vừa tìm kiếm vừa thống kê log)', 'Tập trung vào facet filtering cơ bản'],
      ],
    },
    whenToUse: [
      'Tìm kiếm sản phẩm thương mại điện tử có lọc theo nhiều thuộc tính (giá, màu sắc, thương hiệu) và sửa lỗi chính tả.',
      'Tìm kiếm bài viết, tài liệu, hồ sơ người dùng với yêu cầu xếp hạng theo độ liên quan.',
      'Cần tính năng gợi ý từ khóa khi đang gõ (autocomplete / typeahead) với độ trễ dưới 50ms.',
    ],
    whenNotToUse: [
      'Chỉ cần tìm kiếm chính xác theo ID, email hoặc mã đơn hàng: dùng B-Tree index của SQL là nhanh và chuẩn nhất.',
      'Dữ liệu nhỏ (vài nghìn dòng) và không cần xếp hạng phức tạp: dùng sẵn Full-Text Search của Postgres để tránh phải đồng bộ 2 hệ thống.',
      'Cần đảm bảo tính nhất quán tức thì (strong consistency) ngay sau khi ghi vì Search Engine thường có độ trễ đồng bộ (near real-time).',
    ],
    misconceptions: [
      {
        myth: 'Có thể dùng Elasticsearch thay thế hoàn toàn cho Database chính (PostgreSQL/MySQL).',
        reality: 'Elasticsearch không hỗ trợ ACID transaction đầy đủ và có thể mất dữ liệu khi split-brain. Luôn giữ dữ liệu gốc ở RDBMS và coi Search Engine là bản sao chỉ đọc.',
      },
      {
        myth: 'Cài Elasticsearch mặc định là tìm kiếm tiếng Việt sẽ chính xác ngay.',
        reality: 'Bộ tách từ mặc định tách theo khoảng trắng, khiến từ ghép tiếng Việt (như "máy tính") bị tách rời. Cần plugin tách từ tiếng Việt hoặc cấu hình ngram phù hợp.',
      },
      {
        myth: 'Phân trang sâu (`from: 10000, size: 20`) trên Search Engine cũng nhanh như trang đầu.',
        reality: 'Phân trang sâu buộc các shard phải gom và sắp xếp hàng chục nghìn bản ghi gây tốn RAM cực lớn. Phải dùng `search_after` hoặc cursor pagination.',
      },
    ],
  },

  'backend:distributed-fs': {
    mentalModel: {
      summary:
        'Distributed File System (như HDFS, Google File System, hoặc nền tảng lưu trữ của S3/MinIO) ra đời để giải quyết giới hạn dung lượng và băng thông của một ổ cứng đơn lẻ. Nguyên lý cốt lõi là chia nhỏ các tệp tin lớn thành các khối cố định (chunks/blocks, thường 64MB–128MB) rồi phân tán chúng ra hàng trăm máy chủ giá rẻ, đồng thời nhân bản mỗi khối lên nhiều máy khác nhau (replication) để khi một ổ cứng hay cả một máy chủ bị hỏng, dữ liệu vẫn nguyên vẹn. Điểm quan trọng nhất là tách biệt hoàn toàn luồng điều phối Metadata (NameNode) khỏi luồng truyền tải dữ liệu thực tế (DataNode).',
      analogyTitle: 'Thủ thư chỉ vị trí các kệ sách phân tán',
      analogy:
        'Khi bạn muốn đọc một bộ bách khoa toàn thư khổng lồ, thay vì in thành một cuốn nặng cả tấn, thư viện chia bộ sách thành 100 tập mỏng (chunks) và đặt rải rác ở nhiều phòng khác nhau, mỗi tập đều có 3 bản sao đề phòng thất lạc. Người thủ thư (Metadata Server) chỉ giữ một cuốn sổ ghi chú tập nào nằm ở phòng nào; bạn hỏi thủ thư xong sẽ đi thẳng đến từng phòng để lấy sách mà không làm tắc nghẽn quầy thủ thư.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chia nhỏ tệp tin (Chunking)',
        detail:
          'Client hoặc lớp gateway chia tệp tin lớn thành các khối (blocks) có kích thước cố định (ví dụ 64MB) để dễ dàng phân bổ đều lên các ổ đĩa khác nhau.',
      },
      {
        step: 2,
        title: 'Hỏi vị trí từ Metadata Server (NameNode)',
        detail:
          'Client gửi yêu cầu đọc/ghi tới Metadata Server. Server này lưu toàn bộ cấu trúc thư mục và bản đồ ánh xạ `File -> Danh sách Block -> Địa chỉ DataNode` trong RAM để phản hồi cực nhanh.',
      },
      {
        step: 3,
        title: 'Truyền dữ liệu trực tiếp với DataNode',
        detail:
          'Client kết nối thẳng tới các DataNode để tải hoặc đẩy dữ liệu nhị phân, giúp Metadata Server không bao giờ bị nghẽn cổ chai băng thông.',
      },
      {
        step: 4,
        title: 'Nhân bản (Replication) & Rack Awareness',
        detail:
          'Mỗi block được ghi thành 3 bản sao: bản thứ nhất ở node gần nhất, bản thứ hai ở một rack (tủ máy) khác để chống mất điện cục bộ, và bản thứ ba ở một node khác trên rack đó.',
      },
      {
        step: 5,
        title: 'Kiểm tra sức khỏe (Heartbeat) & Tự phục hồi',
        detail:
          'Các DataNode gửi tín hiệu Heartbeat định kỳ về Metadata Server. Nếu một node ngừng phản hồi, hệ thống tự động sao chép các block bị thiếu sang những node khỏe mạnh khác.',
      },
    ],
    comparison: {
      title: 'So sánh các mô hình lưu trữ tệp tin',
      headers: ['Tiêu chí', 'Local / NFS', 'Distributed FS (HDFS / CephFS)', 'Object Storage (S3 / MinIO)'],
      rows: [
        ['Khả năng mở rộng', 'Giới hạn bởi phần cứng 1 máy chủ', 'Mở rộng ngang (scale-out) lên hàng Petabyte', 'Gần như vô hạn'],
        ['Giao thức truy cập', 'POSIX (mở, sửa từng byte trong file)', 'POSIX hoặc API chuyên dụng (tối ưu đọc tuần tự)', 'HTTP REST API (PUT/GET nguyên cả object)'],
        ['Khả năng chịu lỗi', 'Thấp (dễ thành Single Point of Failure)', 'Cao (tự động nhân bản block)', 'Rất cao (11 số 9 độ bền với Erasure Coding)'],
        ['Trường hợp sử dụng', 'File cấu hình, ứng dụng legacy cần mount ổ đĩa', 'Xử lý Big Data (Spark, Hadoop), AI training', 'Lưu ảnh, video, backup, static assets cho web'],
      ],
    },
    whenToUse: [
      'Lưu trữ và xử lý tập dữ liệu khổng lồ (hàng trăm TB đến Petabyte) vượt quá sức chứa của một máy chủ đơn lẻ.',
      'Các bài toán Big Data, phân tích log hoặc huấn luyện mô hình AI cần đọc tuần tự dữ liệu lớn với thông lượng (throughput) cao.',
      'Cần độ sẵn sàng và độ bền dữ liệu cao trên hạ tầng phần cứng phổ thông.',
    ],
    whenNotToUse: [
      'Lưu trữ dữ liệu có cấu trúc cần truy vấn phức tạp, join bảng hoặc cập nhật từng dòng nhỏ: hãy dùng Database.',
      'Ứng dụng web thông thường chỉ cần lưu ảnh đại diện, file PDF: dùng thẳng Object Storage (S3/R2) thay vì tự vận hành HDFS.',
      'Bài toán yêu cầu độ trễ ngẫu nhiên cực thấp ở mức micro-giây cho hàng triệu file nhỏ li ti.',
    ],
    misconceptions: [
      {
        myth: 'Distributed File System phù hợp để lưu hàng tỷ file kích thước vài KB.',
        reality: 'Đây là "Small File Problem". Mỗi file đều tốn một lượng RAM nhất định trên Metadata Server; hàng tỷ file nhỏ sẽ làm tràn RAM của NameNode và làm chậm toàn hệ thống.',
      },
      {
        myth: 'Lưu file trên Distributed FS thì có thể sửa một dòng ở giữa file dễ dàng như trên máy tính cá nhân.',
        reality: 'Phần lớn hệ thống phân tán (như HDFS, S3) được thiết kế theo nguyên lý Write-Once-Read-Many (ghi một lần, đọc nhiều lần) hoặc chỉ cho phép ghi nối thêm (append), không tối ưu cho sửa ngẫu nhiên.',
      },
      {
        myth: 'Nhân bản 3 lần luôn là cách tiết kiệm và tốt nhất để chống mất dữ liệu.',
        reality: 'Nhân bản 3x tốn gấp 3 lần dung lượng ổ cứng. Với dữ liệu ít truy cập (cold data), các hệ thống hiện đại dùng Erasure Coding (mã hóa xóa) để đạt độ an toàn tương đương nhưng chỉ tốn ~1.3x–1.5x dung lượng.',
      },
    ],
  },

  'backend:recommendation': {
    mentalModel: {
      summary:
        'Hệ thống gợi ý (Recommendation System) giải quyết bài toán quá tải thông tin bằng cách dự đoán những nội dung hoặc sản phẩm mà người dùng có khả năng tương tác cao nhất. Vì không thể chạy các mô hình AI phức tạp trên hàng triệu sản phẩm trong thời gian thực cho mỗi lần tải trang, hệ thống thực tế luôn chia làm hai pha (phễu lọc): Pha 1 (Candidate Generation / Retrieval) lọc nhanh từ hàng triệu xuống vài trăm ứng viên tiềm năng, và Pha 2 (Ranking) dùng mô hình học máy sâu hơn để chấm điểm chính xác từng ứng viên và sắp xếp thứ tự hiển thị.',
      analogyTitle: 'Nhà tuyển dụng lọc hồ sơ qua hai vòng',
      analogy:
        'Một công ty nhận được 100.000 hồ sơ xin việc (toàn bộ kho sản phẩm) không thể phỏng vấn trực tiếp từng người. Vòng 1 (Candidate Generation), bộ phận nhân sự dùng bộ lọc từ khóa nhanh để chọn ra 200 hồ sơ đạt tiêu chuẩn cơ bản. Vòng 2 (Ranking), hội đồng chuyên môn mới đọc kỹ từng hồ sơ trong 200 người đó, chấm điểm chi tiết theo kinh nghiệm và sắp xếp từ cao xuống thấp để chọn ra 10 người phù hợp nhất.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập tín hiệu hành vi (Event Tracking)',
        detail:
          'Hệ thống ghi nhận các tương tác như lượt xem, click, thời gian dừng lại (dwell time), thêm vào giỏ hàng hoặc mua hàng qua Kafka để làm nguyên liệu huấn luyện.',
      },
      {
        step: 2,
        title: 'Tạo ứng viên (Candidate Generation / Retrieval)',
        detail:
          'Sử dụng Collaborative Filtering (người giống bạn cũng thích) hoặc Vector Search (ANN như FAISS/Milvus) để rút gọn từ hàng triệu item xuống ~200–500 ứng viên trong vài mili-giây.',
      },
      {
        step: 3,
        title: 'Làm giàu đặc trưng (Feature Store Lookup)',
        detail:
          'Hệ thống lấy thêm ngữ cảnh thời gian thực từ Feature Store (ví dụ: thiết bị đang dùng, vị trí, lịch sử 5 lần click gần nhất) ghép vào từng ứng viên.',
      },
      {
        step: 4,
        title: 'Xếp hạng chính xác (Ranking Model)',
        detail:
          'Mô hình ML/Deep Learning dự đoán xác suất người dùng sẽ click (CTR) hoặc mua hàng (CVR) cho từng ứng viên và sắp xếp lại danh sách.',
      },
      {
        step: 5,
        title: 'Lọc nghiệp vụ & Đa dạng hóa (Re-ranking)',
        detail:
          'Áp dụng các quy tắc kinh doanh cuối cùng: loại bỏ sản phẩm đã mua, tránh hiển thị 10 món giống hệt nhau liên tiếp và chèn thêm sản phẩm mới để khám phá sở thích.',
      },
    ],
    comparison: {
      title: 'So sánh các phương pháp gợi ý cốt lõi',
      headers: ['Tiêu chí', 'Collaborative Filtering', 'Content-Based Filtering', 'Hybrid + Two-Tower Deep Learning'],
      rows: [
        ['Nguyên lý', 'Dựa trên hành vi tương đồng giữa các user/item', 'Dựa trên thuộc tính mô tả của sản phẩm (thể loại, từ khóa)', 'Kết hợp cả hành vi, thuộc tính và ngữ cảnh thời gian thực'],
        ['Vấn đề Cold Start (User/Item mới)', 'Kém, không gợi ý được item chưa có ai tương tác', 'Tốt, chỉ cần mô tả sản phẩm là gợi ý được', 'Tốt, xử lý được cả hai nhờ vector embedding'],
        ['Khả năng khám phá sở thích mới', 'Cao (gợi ý được thứ bất ngờ ngoài khuôn khổ)', 'Thấp (dễ tạo hiệu ứng buồng vang lặp lại)', 'Rất cao nếu kết hợp cơ chế Explore/Exploit'],
        ['Chi phí tính toán', 'Trung bình (tính toán offline theo batch)', 'Thấp', 'Cao, cần hạ tầng Vector DB và GPU serving'],
      ],
    },
    whenToUse: [
      'Nền tảng thương mại điện tử, mạng xã hội, xem phim/nghe nhạc có kho nội dung lớn hơn khả năng tự tìm kiếm của người dùng.',
      'Muốn tăng tỷ lệ chuyển đổi (conversion rate) hoặc thời gian người dùng ở lại ứng dụng.',
      'Đã có đủ dữ liệu hành vi người dùng (click, view, purchase) để mô hình học được quy luật.',
    ],
    whenNotToUse: [
      'Sản phẩm mới ra mắt có ít hơn vài chục mặt hàng: sắp xếp theo độ phổ biến (Trending/Best-seller) hiệu quả và rẻ hơn nhiều.',
      'Dữ liệu người dùng quá ít hoặc chưa có hệ thống tracking sạch sẽ (rác đầu vào sẽ cho ra gợi ý rác).',
      'Các trang chức năng thuần túy (như trang cài đặt, hóa đơn) nơi người dùng cần sự ổn định vị trí chứ không cần cá nhân hóa.',
    ],
    misconceptions: [
      {
        myth: 'Phải dùng Deep Learning ngay từ đầu mới làm được hệ thống gợi ý.',
        reality: 'Một công thức đơn giản kết hợp độ phổ biến (popularity) và lọc theo danh mục (co-occurrence) thường giải quyết được 80% giá trị ban đầu với chi phí vận hành cực thấp.',
      },
      {
        myth: 'Chỉ cần tối ưu độ chính xác dự đoán (accuracy) là hệ thống gợi ý đã thành công.',
        reality: 'Nếu chỉ gợi ý thứ người dùng chắc chắn thích, danh sách sẽ cực kỳ nhàm chán và lặp lại. Hệ thống tốt cần cân bằng giữa độ chính xác, sự đa dạng (diversity) và tính mới mẻ (novelty).',
      },
      {
        myth: 'Huấn luyện mô hình xong một lần là có thể chạy mãi.',
        reality: 'Sở thích người dùng và xu hướng thay đổi liên tục (concept drift). Hệ thống cần được huấn luyện lại định kỳ và theo dõi chỉ số kinh doanh thực tế qua A/B testing.',
      },
    ],
  },
};
