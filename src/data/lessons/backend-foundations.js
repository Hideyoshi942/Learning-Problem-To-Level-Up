export default {
  'backend:search': {
    mentalModel: {
      summary:
        'Tìm kiếm (Search) trong backend là bài toán thu hẹp không gian dữ liệu lớn thành tập kết quả phù hợp nhất trong thời gian mili-giây. Thay vì quét tuần tự từng bản ghi (full table scan - O(N)), hệ thống tìm kiếm xây dựng trước các cấu trúc dữ liệu chuyên biệt như Inverted Index (chỉ mục đảo) để ánh xạ trực tiếp từ từ khóa sang danh sách ID tài liệu. Ngoài khớp chính xác, tìm kiếm hiện đại còn xử lý ngôn ngữ tự nhiên (tokenization, stemming, loại bỏ stop words) và tính điểm mức độ liên quan (relevance scoring như BM25) hoặc độ tương đồng ngữ nghĩa (vector similarity).',
      analogyTitle: 'Mục lục từ khóa cuối sách giáo khoa',
      analogy:
        'Khi muốn tìm tất cả các trang nói về "Index" trong cuốn sách 500 trang, bạn không đọc lướt từ trang 1 đến trang 500 mà lật ngay ra trang mục lục từ khóa (Index) ở cuối sách. Mục lục liệt kê sẵn từ "Index" nằm ở trang 42, 108, 215 — đó chính là Inverted Index giúp tra cứu tức thì. Nếu bạn gõ sai chính tả nhẹ hoặc tìm từ đồng nghĩa, một thủ thư thông minh (Analyzer & Fuzzy Matching) sẽ gợi ý đúng mục lục cần tra.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tích văn bản (Text Analysis & Tokenization)',
        detail:
          'Khi dữ liệu được nạp vào (indexing), văn bản thô được tách thành các từ đơn vị (tokens), chuyển về chữ thường, loại bỏ dấu câu, stop words (như "và", "là", "của") và chuẩn hóa gốc từ (stemming/lemmatization).',
      },
      {
        step: 2,
        title: 'Xây dựng Inverted Index',
        detail:
          'Hệ thống lưu bảng ánh xạ ngược: mỗi token trỏ tới danh sách các document ID chứa token đó (posting list), kèm tần suất xuất hiện và vị trí trong văn bản để hỗ trợ tìm cụm từ chính xác.',
      },
      {
        step: 3,
        title: 'Xử lý truy vấn & Lọc ứng viên',
        detail:
          'Khi người dùng gửi query, chuỗi tìm kiếm đi qua cùng pipeline phân tích như lúc index. Engine tra cứu posting list của từng token và thực hiện phép giao (AND) hoặc hợp (OR) để lấy tập tài liệu ứng viên.',
      },
      {
        step: 4,
        title: 'Tính điểm liên quan (Scoring & Ranking)',
        detail:
          'Các thuật toán như BM25 chấm điểm từng tài liệu dựa trên tần suất từ khóa (TF), độ hiếm của từ trên toàn tập dữ liệu (IDF) và độ dài tài liệu, sau đó sắp xếp trả về top K kết quả tốt nhất.',
      },
    ],
    comparison: {
      title: 'So sánh các phương pháp tìm kiếm phổ biến',
      headers: ['Tiêu chí', 'SQL LIKE / ILIKE', 'DB Full-Text Search (PostgreSQL)', 'Search Engine (Elasticsearch / Meilisearch)'],
      rows: [
        ['Tốc độ trên dữ liệu lớn', 'Rất chậm (O(N), không dùng được B-Tree index với %prefix%)', 'Nhanh vừa (dùng GIN/GiST index, tốt tới vài triệu dòng)', 'Cực nhanh (Inverted Index phân tán, mili-giây trên hàng tỷ doc)'],
        ['Xếp hạng & Ngôn ngữ', 'Không có ranking, chỉ khớp chuỗi cứng', 'Có tsvector/tsquery, ranking cơ bản', 'Mạnh mẽ: BM25, fuzzy typo, synonym, highlight, faceted search'],
        ['Độ phức tạp vận hành', 'Không cần thêm hạ tầng', 'Thấp, nằm chung trong DB chính', 'Cao: cần đồng bộ dữ liệu (CDC/worker) và quản lý cluster riêng'],
      ],
    },
    whenToUse: [
      'Người dùng cần tìm kiếm mờ (typo tolerance), gợi ý tự động (autocomplete), lọc đa chiều (faceted filtering theo giá, danh mục, thương hiệu).',
      'Bảng dữ liệu vượt quá vài triệu bản ghi khiến truy vấn `LIKE %...%` gây nghẽn CPU database.',
      'Cần sắp xếp kết quả theo mức độ liên quan (relevance) thay vì chỉ sắp xếp theo ngày tạo hay giá.',
    ],
    whenNotToUse: [
      'Tra cứu theo khóa chính, mã đơn hàng chính xác hoặc prefix cố định (`WHERE code = ...` hoặc `LIKE "ORD-%"`) — B-Tree index của SQL đã đủ nhanh.',
      'Hệ thống nhỏ, dữ liệu ít thay đổi và dưới vài trăm nghìn dòng: dùng PostgreSQL Full-Text Search là đủ, tránh gánh nặng đồng bộ hệ thống thứ hai.',
      'Yêu cầu tính nhất quán tức thì tuyệt đối (strong consistency) ngay sau khi ghi mà không chấp nhận độ trễ đồng bộ (eventual consistency) vài trăm mili-giây.',
    ],
    misconceptions: [
      {
        myth: 'Cứ dự án nào có ô tìm kiếm là phải cài Elasticsearch ngay từ đầu.',
        reality:
          'Elasticsearch tốn RAM, phức tạp vận hành và đòi hỏi pipeline đồng bộ dữ liệu. Phần lớn ứng dụng giai đoạn đầu chỉ cần PostgreSQL Full-Text Search hoặc pg_trgm là đã đáp ứng tốt.',
      },
      {
        myth: 'Đánh B-Tree index trên cột VARCHAR sẽ giúp `LIKE "%keyword%"` chạy nhanh.',
        reality:
          'B-Tree chỉ tăng tốc được tìm kiếm tiền tố (`LIKE "keyword%"`). Khi có `%` ở đầu chuỗi, database buộc phải quét toàn bộ index hoặc toàn bảng.',
      },
      {
        myth: 'Có thể dùng Search Engine thay thế hoàn toàn Database chính (Primary DB).',
        reality:
          'Search Engine tối ưu cho đọc và phân tích chỉ mục, không tối ưu cho ACID transaction hay cập nhật từng trường liên tục; luôn cần một Source of Truth riêng như PostgreSQL.',
      },
    ],
  },

  'backend:pagination': {
    mentalModel: {
      summary:
        'Phân trang (Pagination) là kỹ thuật chia nhỏ tập dữ liệu lớn thành từng lát cắt (chunk) để giảm tải cho database, băng thông mạng và bộ nhớ client. Hai chiến lược cốt lõi là Offset-based (đếm bỏ qua N dòng đầu) và Cursor-based / Keyset (đánh dấu vị trí phần tử cuối cùng đã đọc để lấy tiếp). Hiểu rõ sự đánh đổi giữa khả năng nhảy trang tự do và hiệu năng ổn định trên dữ liệu thay đổi liên tục là chìa khóa thiết kế API danh sách.',
      analogyTitle: 'Đọc sách bằng số trang vs. dùng thẻ đánh dấu (Bookmark)',
      analogy:
        'Offset pagination giống như bảo người khác "lật bỏ 1.000 trang đầu rồi đọc 10 trang tiếp theo" — càng về cuối sách, việc đếm từ trang 1 càng lâu và nếu ai đó chèn thêm trang ở đầu, số trang bị lệch. Cursor pagination giống như kẹp một chiếc bookmark ngay dòng cuối bạn vừa đọc: lần sau mở sách ra, bạn tiếp tục đọc ngay từ vị trí bookmark đó trong tích tắc, bất kể phía trước có thêm bớt trang hay không.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Client gửi yêu cầu kèm tham số lát cắt',
        detail:
          'Với Offset, client gửi `page` & `limit` (hoặc `offset` & `limit`). Với Cursor, client gửi `cursor` (thường là ID hoặc timestamp được mã hóa Base64) và `limit`.',
      },
      {
        step: 2,
        title: 'Database truy vấn dữ liệu có sắp xếp cố định',
        detail:
          'Offset chạy `ORDER BY created_at DESC LIMIT 20 OFFSET 10000` (DB vẫn phải đọc và đếm qua 10.020 dòng rồi vứt bỏ 10.000 dòng đầu). Cursor chạy `WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 21` (nhảy thẳng vào vị trí index).',
      },
      {
        step: 3,
        title: 'Xác định còn trang tiếp theo (hasNextPage)',
        detail:
          'Kỹ thuật chuẩn là query `limit + 1` phần tử. Nếu DB trả về đủ `limit + 1` dòng, ta biết chắc còn trang sau mà không cần chạy thêm câu lệnh `SELECT COUNT(*)` đắt đỏ.',
      },
      {
        step: 4,
        title: 'Trả về dữ liệu và con trỏ kế tiếp',
        detail:
          'Server cắt bỏ phần tử thừa thứ `limit + 1`, tạo `nextCursor` từ phần tử cuối cùng và trả về cho client để dùng cho lần gọi tiếp theo.',
      },
    ],
    comparison: {
      title: 'So sánh Offset Pagination và Cursor (Keyset) Pagination',
      headers: ['Tiêu chí', 'Offset-based (page/limit)', 'Cursor-based (keyset)'],
      rows: [
        ['Hiệu năng ở trang sâu', 'Giảm dần tuyến tính O(offset + limit), rất chậm ở trang 10.000', 'Ổn định O(limit) nhờ index seek, nhanh như nhau ở mọi trang'],
        ['Tính nhất quán khi dữ liệu thay đổi', 'Dễ bị trùng lặp hoặc bỏ sót bản ghi nếu có item mới chèn vào đầu', 'Không bị trùng hay sót vì neo theo giá trị bản ghi cụ thể'],
        ['Trải nghiệm UI hỗ trợ', 'Nhảy thẳng tới trang bất kỳ (Trang 1, 2, 3... 50)', 'Chỉ phù hợp Next/Prev hoặc Infinite Scroll (cuộn vô tận)'],
      ],
    },
    whenToUse: [
      'Dùng Cursor pagination cho bảng tin (newsfeed), lịch sử chat, log hệ thống, hoặc danh sách cuộn vô tận có dữ liệu lớn và cập nhật liên tục.',
      'Dùng Offset pagination cho trang quản trị (Admin Dashboard) cần bảng có số trang cụ thể, tổng số bản ghi và nhảy trang tùy ý trên tập dữ liệu vừa phải.',
      'Luôn giới hạn `max_limit` (ví dụ tối đa 100 items/request) ở tầng API để chống client yêu cầu `limit=1000000` làm sập server.',
    ],
    whenNotToUse: [
      'Không dùng Offset pagination cho dữ liệu hàng triệu dòng khi người dùng hoặc crawler có thể duyệt sâu tới các trang cuối.',
      'Không dùng Cursor pagination nếu nghiệp vụ bắt buộc phải hiển thị thanh số trang `[1] [2] ... [99]` cho phép nhảy cóc.',
      'Tránh chạy `SELECT COUNT(*)` trên toàn bảng lớn ở mỗi request phân trang; hãy dùng ước lượng hoặc chỉ đếm khi thực sự cần.',
    ],
    misconceptions: [
      {
        myth: 'Luôn phải trả về `totalItems` và `totalPages` trong mọi API phân trang.',
        reality:
          '`COUNT(*)` trên bảng lớn có điều kiện lọc phức tạp thường chậm hơn cả query lấy dữ liệu. Nhiều hệ thống lớn chỉ trả về `hasNextPage` hoặc số lượng ước lượng.',
      },
      {
        myth: 'Cursor chỉ cần dùng `id > last_id` là đủ cho mọi trường hợp.',
        reality:
          'Nếu sắp xếp theo cột không duy nhất (như `created_at` hoặc `price`), bạn bắt buộc phải dùng cặp tie-breaker `(created_at, id)` để tránh bỏ sót các bản ghi trùng thời gian.',
      },
      {
        myth: 'Offset pagination luôn sai và không bao giờ nên dùng.',
        reality:
          'Với danh sách nhỏ (vài nghìn dòng) hoặc giao diện quản trị cần nhảy trang, Offset đơn giản, dễ hiểu và hoàn toàn hợp lý.',
      },
    ],
  },

  'backend:api-design': {
    mentalModel: {
      summary:
        'Thiết kế API (API Design) là việc định nghĩa hợp đồng giao tiếp (contract) rõ ràng, nhất quán và có khả năng tiến hóa lâu dài giữa server và các client. Một API tốt coi tài nguyên (Resource) là trung tâm, tận dụng đúng ngữ nghĩa của giao thức (HTTP methods, status codes, headers), đảm bảo tính an toàn khi gọi lại (Idempotency) và che giấu chi tiết cài đặt nội bộ để hệ thống phía sau có thể thay đổi mà không làm gãy client.',
      analogyTitle: 'Thực đơn nhà hàng và quy trình gọi món',
      analogy:
        'API giống như thực đơn (menu) của một nhà hàng: khách hàng (client) không cần biết bếp nấu bằng nồi gì hay bố trí ra sao, chỉ cần nhìn thực đơn chuẩn hóa để gọi đúng món với các tùy chọn rõ ràng. Nếu món hết hoặc gọi sai tên, bồi bàn trả lời bằng mã lỗi dễ hiểu (404, 400) thay vì im lặng hoặc đưa ra hóa đơn mơ hồ.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Mô hình hóa tài nguyên (Resource Modeling)',
        detail:
          'Xác định các danh từ cốt lõi của nghiệp vụ (`/orders`, `/users/{id}/addresses`) thay vì đặt tên theo động từ (`/createOrder`), giữ cấu trúc URL phẳng và dễ đoán.',
      },
      {
        step: 2,
        title: 'Ánh xạ HTTP Methods & Status Codes chuẩn',
        detail:
          'Dùng `GET` (đọc), `POST` (tạo mới), `PUT/PATCH` (cập nhật), `DELETE` (xóa). Trả về đúng mã trạng thái: `200/201` khi thành công, `400/422` khi lỗi dữ liệu đầu vào, `401/403` cho xác thực/phân quyền, `409` khi xung đột trạng thái, `5xx` cho lỗi hệ thống.',
      },
      {
        step: 3,
        title: 'Chuẩn hóa Payload, Lỗi & Idempotency',
        detail:
          'Thống nhất định dạng phản hồi lỗi (như RFC 7807 Problem Details gồm `code`, `message`, `details`). Với các thao tác nhạy cảm như thanh toán (`POST`), hỗ trợ `Idempotency-Key` header để client retry an toàn mà không bị trừ tiền hai lần.',
      },
      {
        step: 4,
        title: 'Quản lý phiên bản & Tương thích ngược (Versioning)',
        detail:
          'Ưu tiên thay đổi tương thích ngược (chỉ thêm trường mới, không xóa/đổi kiểu trường cũ). Khi bắt buộc phải thay đổi phá vỡ (breaking change), tách version rõ ràng qua URL (`/v1/`, `/v2/`) hoặc header.',
      },
    ],
    comparison: {
      title: 'So sánh các phong cách thiết kế API phổ biến',
      headers: ['Tiêu chí', 'REST (HTTP/JSON)', 'GraphQL', 'gRPC (Protobuf)'],
      rows: [
        ['Định dạng & Giao thức', 'JSON trên HTTP/1.1 hoặc HTTP/2', 'JSON qua một endpoint HTTP duy nhất', 'Binary (Protocol Buffers) trên HTTP/2'],
        ['Lấy dữ liệu', 'Cố định theo endpoint (dễ over-fetching hoặc under-fetching)', 'Client tự chọn chính xác trường cần lấy', 'Hợp đồng schema chặt chẽ, tối ưu băng thông'],
        ['Trường hợp phù hợp nhất', 'Public API, CRUD nghiệp vụ chuẩn, dễ cache qua HTTP', 'UI phức tạp tổng hợp nhiều nguồn dữ liệu (mobile/web)', 'Giao tiếp nội bộ giữa các microservices tốc độ cao'],
      ],
    },
    whenToUse: [
      'Dùng REST làm mặc định cho hầu hết API hướng ra ngoài (public/partner) và backend web tiêu chuẩn vì dễ debug, hỗ trợ HTTP caching tự nhiên.',
      'Áp dụng `Idempotency-Key` cho mọi endpoint tạo giao dịch tài chính, đặt hàng hoặc gửi thông báo có thể bị client gọi lại do rớt mạng.',
      'Dùng OpenAPI (Swagger) làm tài liệu sống (contract-first) để frontend, mobile và QA có thể làm việc song song.',
    ],
    whenNotToUse: [
      'Không ép mọi thao tác phức tạp thành REST thuần túy nếu nó là một hành động quy trình rõ ràng (ví dụ `/orders/{id}/cancel` hoàn toàn chấp nhận được thay vì cố nhét vào `PATCH`).',
      'Không chọn GraphQL chỉ vì xu hướng nếu team nhỏ và ứng dụng chỉ là CRUD đơn giản — GraphQL đòi hỏi giải quyết bài toán N+1 (DataLoader) và bảo mật độ sâu query.',
      'Không trả về `200 OK` kèm `{ "success": false, "error": "..." }` cho mọi lỗi vì làm hỏng cơ chế xử lý lỗi của HTTP client, monitoring và CDN.',
    ],
    misconceptions: [
      {
        myth: 'RESTful API nghĩa là chỉ được dùng danh từ, tuyệt đối không bao giờ có động từ trong URL.',
        reality:
          'Với các chuyển đổi trạng thái nghiệp vụ (như `/payments/{id}/refund` hay `/auth/logout`), dùng động từ hoặc sub-resource hành động giúp API rõ nghĩa hơn nhiều so với việc ép vào `PATCH`.',
      },
      {
        myth: 'API trả về càng nhiều dữ liệu càng tốt để client đỡ phải gọi nhiều lần.',
        reality:
          'Trả thừa trường dữ liệu (over-fetching) làm tốn băng thông, tăng thời gian serialize JSON và dễ vô tình lộ thông tin nhạy cảm nội bộ.',
      },
      {
        myth: 'Chỉ cần frontend validate dữ liệu là đủ, backend không cần kiểm tra lại.',
        reality:
          'Bất kỳ ai cũng có thể gọi API trực tiếp bằng curl hoặc Postman; backend luôn phải là lớp phòng thủ cuối cùng kiểm tra kiểu dữ liệu, giới hạn và quyền hạn.',
      },
    ],
  },

  'backend:security': {
    mentalModel: {
      summary:
        'Bảo mật Backend (Backend Security) hoạt động theo nguyên tắc Phòng thủ theo chiều sâu (Defense in Depth) và Không tin cậy mặc định (Zero Trust): mọi dữ liệu từ bên ngoài đều có thể bị giả mạo hoặc chứa mã độc. Bảo mật không phải là một tính năng lắp thêm ở cuối dự án, mà là sự kết hợp liên tục giữa xác thực danh tính (Authentication), kiểm tra quyền hạn ở từng tài nguyên (Authorization), làm sạch đầu vào (Input Validation) và bảo vệ dữ liệu nhạy cảm.',
      analogyTitle: 'Hệ thống an ninh sân bay nhiều lớp',
      analogy:
        'Để lên được máy bay, hành khách phải qua nhiều lớp kiểm tra độc lập: soát vé ở cổng (Authentication), kiểm tra hộ chiếu và hạng ghế (Authorization), soi chiếu hành lý tìm vật cấm (Input Validation) và khóa kín khoang lái (Least Privilege). Nếu một lớp vô tình bị lọt, các lớp phía sau vẫn ngăn chặn được sự cố.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác thực & Quản lý phiên (Authentication & Session)',
        detail:
          'Xác minh người dùng là ai qua mật khẩu (băm bằng Argon2id/bcrypt), OAuth2/OIDC hoặc JWT. Lưu token an toàn (ưu tiên `HttpOnly`, `Secure`, `SameSite` cookie thay vì `localStorage` để chống XSS).',
      },
      {
        step: 2,
        title: 'Phân quyền chi tiết (Authorization & Ownership Check)',
        detail:
          'Không chỉ kiểm tra vai trò (RBAC: Admin/User), mà phải kiểm tra quyền sở hữu trên từng bản ghi (`WHERE id = :id AND user_id = :currentUserId`) để chặn lỗ hổng IDOR (Insecure Direct Object Reference).',
      },
      {
        step: 3,
        title: 'Kiểm soát đầu vào & Chống tiêm nhiễm (Injection Prevention)',
        detail:
          'Validate schema đầu vào chặt chẽ. Luôn dùng Parameterized Queries / Prepared Statements khi truy vấn DB để loại bỏ hoàn toàn SQL Injection; encode đầu ra khi render để chống XSS.',
      },
      {
        step: 4,
        title: 'Giới hạn lưu lượng & Bảo vệ bí mật (Rate Limiting & Secrets)',
        detail:
          'Áp dụng Rate Limiting cho các endpoint nhạy cảm (đăng nhập, OTP, quên mật khẩu) để chống brute-force. Quản lý API key, DB password qua biến môi trường hoặc Secrets Manager, tuyệt đối không commit lên Git.',
      },
    ],
    comparison: {
      title: 'So sánh cơ chế xác thực Session Cookie và JWT',
      headers: ['Tiêu chí', 'Stateful Session (Cookie + Redis)', 'Stateless JWT (Bearer Token)'],
      rows: [
        ['Thu hồi quyền (Revocation)', 'Tức thì: chỉ cần xóa session ID trong Redis', 'Khó: token vẫn hợp lệ cho đến khi hết hạn (trừ khi dùng blacklist)'],
        ['Khả năng mở rộng', 'Cần kho lưu trữ chung (Redis) cho các server', 'Không cần tra cứu DB/Redis mỗi request, dễ scale ngang'],
        ['Rủi ro bảo mật chính', 'Dễ bị CSRF nếu không cấu hình SameSite / CSRF token', 'Dễ bị đánh cắp nếu lưu ở localStorage và lộ payload nếu không mã hóa'],
      ],
    },
    whenToUse: [
      'Luôn áp dụng HTTPS (TLS) bắt buộc, Parameterized Queries, kiểm tra quyền sở hữu (IDOR check) và Rate Limiting cho mọi ứng dụng đưa lên production.',
      'Dùng Stateful Session (HttpOnly Cookie + Redis) cho ứng dụng web truyền thống cần khả năng đăng xuất từ xa hoặc khóa tài khoản tức thì.',
      'Dùng JWT thời hạn ngắn (5-15 phút) kết hợp Refresh Token xoay vòng (rotation) cho kiến trúc microservices hoặc mobile app.',
    ],
    whenNotToUse: [
      'Không tự viết thuật toán mã hóa hay hàm băm mật khẩu riêng — luôn dùng thư viện chuẩn đã được kiểm chứng (Argon2, bcrypt, jose).',
      'Không lưu thông tin nhạy cảm (số CMND, mật khẩu, quyền hạn nội bộ) vào phần payload của JWT vì JWT mặc định chỉ được ký (signed), ai cũng giải mã Base64 đọc được.',
      'Không tắt CORS bằng `Access-Control-Allow-Origin: *` kèm `Allow-Credentials: true` trên các API có xác thực.',
    ],
    misconceptions: [
      {
        myth: 'Dùng JWT nghĩa là hệ thống đã bảo mật tuyệt đối.',
        reality:
          'JWT chỉ là định dạng truyền tải thông tin có chữ ký. Nếu lộ secret key, dùng thuật toán `none`, hoặc lưu ở nơi dễ bị XSS đọc trộm, JWT vẫn bị tấn công như thường.',
      },
      {
        myth: 'Ẩn nút "Xóa" trên giao diện frontend là người dùng thường sẽ không xóa được.',
        reality:
          'Kẻ tấn công không dùng giao diện của bạn; họ gọi thẳng API `DELETE /api/posts/123`. Mọi kiểm tra quyền hạn bắt buộc phải thực thi ở backend.',
      },
      {
        myth: 'Mã hóa (Encryption) và Băm (Hashing) là giống nhau.',
        reality:
          'Mã hóa là hai chiều (có thể giải mã lại bằng key), dùng cho dữ liệu cần đọc lại. Băm là một chiều (không thể dịch ngược), bắt buộc dùng để lưu mật khẩu.',
      },
    ],
  },

  'backend:observability': {
    mentalModel: {
      summary:
        'Khả năng quan sát (Observability) là mức độ mà bạn có thể hiểu được trạng thái bên trong của hệ thống chỉ bằng cách nhìn vào các tín hiệu đầu ra của nó. Nó đứng trên 3 trụ cột: Logs (nhật ký sự kiện rời rạc), Metrics (chỉ số đo lường tổng hợp theo thời gian) và Traces (dấu vết hành trình của một request đi qua nhiều dịch vụ). Mục tiêu không chỉ là biết "hệ thống đang chết" mà là tìm ra "tại sao nó chậm ở bước nào" trong vài phút.',
      analogyTitle: 'Hộp đen máy bay và bảng đồng hồ buồng lái',
      analogy:
        'Metrics giống như đồng hồ tốc độ và mức nhiên liệu trên buồng lái: giúp bạn thấy ngay tổng quan máy bay đang bay ổn hay quá nhiệt. Logs giống như băng ghi âm buồng lái ghi lại từng sự kiện cụ thể tại một thời điểm. Traces giống như lộ trình GPS xuyên suốt chuyến bay, cho biết hành lý bị kẹt ở sân bay trung chuyển nào.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Ghi Structured Logs kèm Correlation ID',
        detail:
          'Thay vì in chuỗi text tự do (`console.log("Error")`), hệ thống ghi log dạng JSON có cấu trúc (`timestamp`, `level`, `userId`, `requestId`). Mọi log của cùng một request đều gắn chung `requestId` (Correlation ID) để dễ lọc.',
      },
      {
        step: 2,
        title: 'Thu thập Metrics theo chuẩn RED / USE',
        detail:
          'Đo đạc liên tục các chỉ số cốt lõi: Rate (số request/giây), Errors (tỷ lệ lỗi 5xx), Duration (độ trễ P50, P95, P99) cho dịch vụ; và Utilization, Saturation, Errors cho tài nguyên (CPU, RAM, DB connections).',
      },
      {
        step: 3,
        title: 'Theo dõi phân tán (Distributed Tracing)',
        detail:
          'Sử dụng chuẩn OpenTelemetry để tạo một `TraceID` ở API Gateway và truyền qua HTTP header sang các service con, DB, Redis. Mỗi bước tạo thành một `Span` đo thời gian thực thi chính xác.',
      },
      {
        step: 4,
        title: 'Cảnh báo thông minh (Alerting)',
        detail:
          'Thiết lập ngưỡng cảnh báo dựa trên triệu chứng ảnh hưởng người dùng (ví dụ: tỷ lệ lỗi > 1% trong 5 phút hoặc P99 latency > 2s) thay vì cảnh báo mọi thứ gây nhiễu (alert fatigue).',
      },
    ],
    comparison: {
      title: 'So sánh 3 trụ cột của Observability',
      headers: ['Tiêu chí', 'Logs (Nhật ký)', 'Metrics (Chỉ số)', 'Traces (Dấu vết)'],
      rows: [
        ['Bản chất dữ liệu', 'Sự kiện rời rạc chi tiết (JSON)', 'Số liệu tổng hợp theo thời gian (Counter, Gauge, Histogram)', 'Chuỗi các Span liên kết theo một Request ID'],
        ['Câu hỏi trả lời được', '"Chuyện gì đã xảy ra ở dòng code này?"', '"Hệ thống có đang chậm hay lỗi nhiều bất thường không?"', '"Request này tốn thời gian nhất ở service hay câu SQL nào?"'],
        ['Chi phí lưu trữ', 'Cao (tốn dung lượng đĩa nếu log quá nhiều)', 'Rất thấp (chỉ lưu số học đã nén)', 'Trung bình (thường dùng sampling 1-10% ở production)'],
      ],
    },
    whenToUse: [
      'Structured Logging với `requestId` là bắt buộc ngay từ ngày đầu cho mọi dự án backend.',
      'Metrics (Prometheus/Grafana hoặc CloudWatch) cần thiết ngay khi hệ thống có người dùng thật để theo dõi sức khỏe và lập kế hoạch mở rộng.',
      'Distributed Tracing (OpenTelemetry + Jaeger/Tempo) cực kỳ giá trị khi hệ thống có từ 2-3 service trở lên hoặc gọi nhiều API bên thứ ba.',
    ],
    whenNotToUse: [
      'Không ghi toàn bộ request/response body chứa mật khẩu, thẻ tín dụng hay token vào log — đây là lỗ hổng bảo mật nghiêm trọng.',
      'Không đo độ trễ chỉ bằng giá trị trung bình (Average) vì nó che giấu trải nghiệm tệ của 5% người dùng chậm nhất (hãy dùng P95, P99).',
      'Không đặt cảnh báo (alert) đánh thức kỹ sư lúc nửa đêm cho những vấn đề không cần hành động ngay (như CPU nhích lên 70% trong 10 giây).',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần `console.log` thật nhiều là có Observability.',
        reality:
          'Log không có cấu trúc và thiếu `requestId` sẽ trở thành bãi rác chữ không thể tìm kiếm khi có hàng triệu dòng log mỗi ngày.',
      },
      {
        myth: 'Average Latency là 100ms nghĩa là mọi người dùng đều thấy nhanh.',
        reality:
          'Nếu 99 người mất 10ms và 1 người mất 9 giây, trung bình vẫn là ~100ms, nhưng trải nghiệm thực tế đang có vấn đề nghiêm trọng ở P99.',
      },
      {
        myth: 'Monitoring và Observability là một.',
        reality:
          'Monitoring giúp bạn theo dõi các lỗi đã biết trước (known unknowns), còn Observability giúp bạn tự do truy vấn để tìm ra nguyên nhân của những lỗi chưa từng gặp (unknown unknowns).',
      },
    ],
  },

  'backend:testing': {
    mentalModel: {
      summary:
        'Kiểm thử Backend (Backend Testing) là mạng lưới an toàn cho phép bạn sửa code, nâng cấp thư viện và triển khai liên tục mà không sợ làm hỏng tính năng cũ. Chiến lược hiệu quả tuân theo Kim tự tháp kiểm thử (Testing Pyramid) hoặc Testing Trophy: nhiều Unit Test nhanh cho logic thuần túy, lượng Integration Test vững chắc với database thật (như Testcontainers) để kiểm tra hợp đồng API và SQL, và một số ít End-to-End (E2E) test cho các luồng sống còn.',
      analogyTitle: 'Kiểm tra từng linh kiện vs. chạy thử xe trên đường thật',
      analogy:
        'Unit Test giống như kiểm tra riêng lẻ từng chiếc bugi hay má phanh trên bàn kỹ thuật — rất nhanh và biết ngay lỗi ở đâu. Integration Test giống như lắp động cơ vào khung xe và nổ máy kiểm tra hệ thống truyền động phối hợp có khớp không. E2E Test giống như lái chiếc xe hoàn chỉnh ra đường cao tốc chạy thử.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Unit Test cho Business Logic thuần túy',
        detail:
          'Cô lập các hàm tính toán, quy tắc giảm giá, chuyển đổi dữ liệu; dùng Mock/Stub cho các phụ thuộc bên ngoài (như cổng thanh toán, đồng hồ hệ thống) để chạy hàng nghìn test trong vài giây.',
      },
      {
        step: 2,
        title: 'Integration Test với Hạ tầng thật',
        detail:
          'Khởi tạo database thật (qua Docker/Testcontainers) trong môi trường test, chạy migration và gọi thẳng vào HTTP endpoint để kiểm tra từ validation, câu lệnh SQL đến transaction.',
      },
      {
        step: 3,
        title: 'Contract & End-to-End (E2E) Test',
        detail:
          'Xác minh các luồng nghiệp vụ quan trọng nhất (như Đăng ký -> Đặt hàng -> Thanh toán) hoạt động trơn tru giữa các service mà không bị lệch schema.',
      },
      {
        step: 4,
        title: 'Tự động hóa trong CI/CD',
        detail:
          'Mọi Pull Request đều phải chạy tự động bộ test. Nếu có bất kỳ test nào thất bại hoặc không ổn định (flaky test), quá trình merge/deploy sẽ bị chặn lại.',
      },
    ],
    comparison: {
      title: 'So sánh các cấp độ kiểm thử Backend',
      headers: ['Tiêu chí', 'Unit Test', 'Integration Test', 'End-to-End (E2E) Test'],
      rows: [
        ['Phạm vi kiểm tra', 'Một hàm hoặc một class độc lập', 'Nhiều thành phần phối hợp (API + DB thật + Cache)', 'Toàn bộ hệ thống từ đầu đến cuối'],
        ['Tốc độ chạy', 'Cực nhanh (mili-giây)', 'Trung bình (vài trăm mili-giây đến vài giây)', 'Chậm (vài giây đến vài phút)'],
        ['Độ tin cậy thực tế', 'Thấp với lỗi kết nối/SQL (vì hay dùng mock)', 'Rất cao: bắt được lỗi SQL, migration, serialization', 'Cao nhất, nhưng dễ lỗi vặt (flaky) do mạng/môi trường'],
      ],
    },
    whenToUse: [
      'Viết Unit Test cho các thuật toán phức tạp, logic tính tiền, phân quyền hoặc xử lý chuỗi/ngày tháng có nhiều trường hợp biên (edge cases).',
      'Ưu tiên Integration Test cho các CRUD API và truy vấn database vì phần lớn lỗi backend thực tế nằm ở tầng giao tiếp với DB hoặc cấu hình.',
      'Dùng E2E Test cho 3-5 luồng nghiệp vụ kiếm tiền cốt lõi nhất của hệ thống.',
    ],
    whenNotToUse: [
      'Không viết Unit Test chỉ để kiểm tra xem thư viện bên thứ ba hay getter/setter đơn giản có hoạt động không.',
      'Không dùng SQLite in-memory để test thay cho PostgreSQL/MySQL thật nếu code có dùng cú pháp đặc thù (JSONB, CTE, lock) — dễ dẫn đến "test xanh nhưng production lỗi".',
      'Không chạy theo chỉ số 100% Code Coverage một cách mù quáng vì coverage cao không đồng nghĩa với việc các trường hợp biên đã được kiểm tra đúng.',
    ],
    misconceptions: [
      {
        myth: 'Mock hết mọi thứ (kể cả Database) trong Unit Test là chuẩn mực tốt nhất.',
        reality:
          'Mock database khiến bạn không phát hiện được lỗi cú pháp SQL, thiếu index hay sai ràng buộc khóa ngoại. Integration Test với DB thật qua Docker mới mang lại sự tự tin cao nhất.',
      },
      {
        myth: 'Viết test làm chậm tiến độ phát triển sản phẩm.',
        reality:
          'Test có thể tốn thêm 20% thời gian ban đầu, nhưng giúp tiết kiệm gấp nhiều lần thời gian debug thủ công và sửa lỗi dây chuyền trên production sau này.',
      },
      {
        myth: 'Đã có QA test tay rồi thì lập trình viên không cần viết automated test.',
        reality:
          'QA không thể kiểm tra lại hàng trăm API và trường hợp biên mỗi lần bạn refactor code; chỉ automated test trong CI mới làm được việc đó trong vài phút.',
      },
    ],
  },
};
