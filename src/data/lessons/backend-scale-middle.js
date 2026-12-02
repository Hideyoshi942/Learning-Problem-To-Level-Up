export default {
  'backend:cicd-deploy': {
    mentalModel: {
      summary:
        'CI/CD (Continuous Integration / Continuous Deployment) là dây chuyền tự động hóa biến mỗi lần commit code thành một bản phát hành an toàn, có thể lặp lại và dễ dàng quay lui. Thay vì triển khai thủ công dễ sai sót ("chạy được trên máy tôi"), mọi thay đổi đều đi qua các cổng kiểm tra tự động: build, unit test, integration test, security scan và đóng gói artifact bất biến. Ở tầng triển khai (CD), các chiến lược như Blue-Green hoặc Canary giúp đưa phiên bản mới ra production mà không làm gián đoạn người dùng (zero-downtime). Nếu chỉ số lỗi tăng vọt, hệ thống tự động rollback về phiên bản ổn định trước đó.',
      analogyTitle: 'Dây chuyền kiểm định và lắp ráp ô tô tự động',
      analogy:
        'Hãy tưởng tượng một nhà máy sản xuất ô tô hiện đại: mỗi linh kiện mới (commit code) đưa vào băng chuyền đều phải qua robot hàn, kiểm tra độ bền và chạy thử trên đường đua mô phỏng (CI pipeline). Xe đạt chuẩn được đóng dấu xuất xưởng thành một chiếc hoàn chỉnh không thể sửa đổi (immutable artifact). Khi đưa ra thị trường, hãng cho chạy thử ở một vài đại lý trước (Canary) hoặc chuẩn bị sẵn lô xe mới song song rồi đổi biển (Blue-Green) để khách hàng không bị gián đoạn.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Trigger & Checkout (Kích hoạt đường ống)',
        detail:
          'Developer đẩy code lên Git (push hoặc mở Pull Request). Webhook kích hoạt CI runner kéo mã nguồn mới nhất về môi trường sạch, tách biệt hoàn toàn với máy cá nhân.',
      },
      {
        step: 2,
        title: 'Build & Automated Testing (Biên dịch và kiểm thử)',
        detail:
          'Pipeline cài đặt dependencies, chạy linter, typecheck, unit test và integration test. Bất kỳ bước nào thất bại sẽ chặn ngay lập tức (fail-fast) để không lọt lỗi vào nhánh chính.',
      },
      {
        step: 3,
        title: 'Package Immutable Artifact (Đóng gói bất biến)',
        detail:
          'Code đạt chuẩn được đóng gói thành Docker image hoặc bundle gắn thẻ phiên bản duy nhất (ví dụ: git SHA). Cùng một artifact này sẽ được dùng cho cả staging và production để đảm bảo tính đồng nhất.',
      },
      {
        step: 4,
        title: 'Progressive Rollout (Triển khai tăng dần)',
        detail:
          'CD triển khai artifact lên production bằng Rolling Update, Blue-Green hoặc Canary (chuyển 5% -> 25% -> 100% traffic). Health check liên tục xác minh service mới phản hồi bình thường.',
      },
      {
        step: 5,
        title: 'Monitor & Auto-Rollback (Giám sát và quay lui)',
        detail:
          'Hệ thống theo dõi error rate, latency và CPU/RAM sau deploy. Nếu vượt ngưỡng cảnh báo, traffic tự động chuyển về phiên bản cũ trong vài giây.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược Deploy phổ biến',
      headers: ['Tiêu chí', 'Rolling Update', 'Blue-Green', 'Canary Release'],
      rows: [
        [
          'Cách hoạt động',
          'Thay thế từng pod/instance cũ bằng bản mới theo lô',
          'Chạy song song 2 môi trường, đổi router từ Blue sang Green',
          'Chia một phần nhỏ traffic (5-10%) sang bản mới trước',
        ],
        [
          'Downtime',
          'Không có (nếu health check chuẩn)',
          'Không có (chuyển đổi tức thì)',
          'Không có',
        ],
        [
          'Tốc độ Rollback',
          'Trung bình (phải roll ngược từng pod)',
          'Cực nhanh (đổi router về lại Blue)',
          'Cực nhanh (kéo traffic bản mới về 0%)',
        ],
        [
          'Chi phí hạ tầng',
          'Thấp (chỉ dư một vài instance)',
          'Cao (cần gấp đôi tài nguyên lúc deploy)',
          'Thấp đến trung bình',
        ],
      ],
    },
    whenToUse: [
      'Mọi dự án từ MVP đến Enterprise cần triển khai thường xuyên, giảm lỗi thao tác tay.',
      'Dùng Blue-Green khi cần chuyển đổi tức thì và rollback trong vài giây với hệ thống quan trọng.',
      'Dùng Canary khi muốn kiểm chứng tính năng mới trên tập người dùng thật nhỏ trước khi mở rộng.',
      'Khi có nhiều developer cùng đóng góp code, cần cổng kiểm soát chất lượng tự động.',
    ],
    whenNotToUse: [
      'Không nên dùng Continuous Deployment (tự động đẩy thẳng lên prod) nếu hệ thống chưa có bộ test tự động đáng tin cậy.',
      'Tránh Blue-Green nếu database migration có thay đổi phá vỡ tương thích ngược (breaking schema change) mà không tách pha.',
      'Không cần pipeline quá phức tạp (multi-region Canary) cho script nội bộ chạy một lần hoặc dự án cá nhân nhỏ.',
    ],
    misconceptions: [
      {
        myth: 'CI/CD chỉ là viết một file YAML để tự động copy code lên server.',
        reality:
          'CI/CD là một quy trình kỹ thuật hoàn chỉnh bao gồm kiểm thử tự động, quản lý artifact bất biến, bảo mật bí mật (secrets) và chiến lược phát hành an toàn.',
      },
      {
        myth: 'Zero-downtime deploy đồng nghĩa với việc không bao giờ có lỗi khi deploy.',
        reality:
          'Nếu code mới không tương thích với schema database hiện tại hoặc thiếu graceful shutdown, request đang xử lý vẫn có thể lỗi 500.',
      },
      {
        myth: 'Có CI/CD rồi thì không cần môi trường Staging nữa.',
        reality:
          'Staging vẫn rất cần thiết để kiểm thử tích hợp với các dịch vụ bên thứ ba và mô phỏng dữ liệu giống production trước khi phát hành.',
      },
    ],
  },

  'backend:rate-limiting': {
    mentalModel: {
      summary:
        'Rate Limiting là cơ chế kiểm soát lưu lượng, giới hạn số lượng request mà một client (theo IP, User ID hoặc API Key) được phép gửi tới hệ thống trong một khoảng thời gian nhất định. Mục tiêu cốt lõi là bảo vệ tài nguyên hữu hạn (CPU, database connection, băng thông) khỏi bị quá tải bởi tấn công DDoS, bot cào dữ liệu, hoặc lỗi vòng lặp vô hạn từ phía client. Thay vì để cả hệ thống sập dây chuyền, Rate Limiter từ chối sớm các request vượt ngưỡng bằng mã HTTP 429 (Too Many Requests). Nhờ đó, hệ thống duy trì được tính sẵn sàng (availability) và sự công bằng (fairness) cho tất cả người dùng hợp lệ.',
      analogyTitle: 'Trạm thu phí và làn xe vào cao tốc',
      analogy:
        'Hãy hình dung đường cao tốc là hệ thống backend và các trạm thu phí đầu vào là Rate Limiter. Nếu tất cả xe ùn ùn lao vào cùng lúc, cả tuyến đường sẽ kẹt cứng không ai đi được. Trạm thu phí chỉ cho phép tối đa một số lượng xe nhất định qua mỗi phút; xe nào đến vượt quá hạn mức sẽ phải dừng chờ bên ngoài (429) để đảm bảo các xe bên trong vẫn lưu thông mượt mà.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Identify Client (Định danh người gửi)',
        detail:
          'API Gateway hoặc middleware trích xuất định danh từ request: địa chỉ IP, User ID từ JWT, hoặc API Key trong header.',
      },
      {
        step: 2,
        title: 'Fetch Counter (Truy vấn bộ đếm tập trung)',
        detail:
          'Hệ thống kiểm tra trạng thái hạn mức hiện tại của client đó trong kho lưu trữ tốc độ cao (thường là Redis dùng thao tác atomic như INCR hoặc Lua script).',
      },
      {
        step: 3,
        title: 'Evaluate Algorithm (Đánh giá theo thuật toán)',
        detail:
          'Thuật toán (Token Bucket, Sliding Window, Fixed Window...) tính toán xem request hiện tại có còn nằm trong hạn mức cho phép hay không.',
      },
      {
        step: 4,
        title: 'Allow or Reject (Cho qua hoặc từ chối)',
        detail:
          'Nếu hợp lệ, bộ đếm được cập nhật và request đi tiếp vào backend. Nếu vượt ngưỡng, trả về ngay HTTP 429 kèm header Retry-After để client biết khi nào nên thử lại.',
      },
    ],
    comparison: {
      title: 'So sánh các thuật toán Rate Limiting',
      headers: ['Tiêu chí', 'Fixed Window Counter', 'Sliding Window Log/Counter', 'Token Bucket'],
      rows: [
        [
          'Xử lý lưu lượng đột biến (Burst)',
          'Kém (có thể gấp đôi ngưỡng ở ranh giới 2 khung giờ)',
          'Tốt (làm mượt theo cửa sổ trượt)',
          'Rất tốt (cho phép burst ngắn nhờ token tích lũy)',
        ],
        [
          'Bộ nhớ tiêu thụ',
          'Rất thấp (chỉ 1 biến đếm / user)',
          'Trung bình đến cao (lưu timestamp hoặc 2 cửa sổ)',
          'Thấp (lưu số token + timestamp cuối)',
        ],
        [
          'Độ chính xác',
          'Trung bình',
          'Rất cao',
          'Cao',
        ],
        [
          'Ứng dụng thực tế',
          'Giới hạn đơn giản, ít nhạy cảm',
          'API tài chính, chống brute-force đăng nhập',
          'API công cộng (AWS, Stripe) cho phép burst tự nhiên',
        ],
      ],
    },
    whenToUse: [
      'Bảo vệ các endpoint tốn tài nguyên như đăng nhập, gửi OTP/SMS, thanh toán hoặc gọi AI/LLM.',
      'Ngăn chặn bot cào dữ liệu (scraping) và giảm thiểu tác động của tấn công DDoS tầng ứng dụng.',
      'Phân tầng gói dịch vụ (ví dụ: Free tier 60 req/phút, Pro tier 600 req/phút).',
      'Tránh lỗi "thundering herd" khi client tự động retry liên tục không có backoff.',
    ],
    whenNotToUse: [
      'Không đặt ngưỡng quá chặt cho các webhook nội bộ hoặc health check từ load balancer.',
      'Không dùng Rate Limiting lưu trong RAM (in-memory) nếu hệ thống chạy nhiều instance sau load balancer (vì mỗi server đếm riêng, dễ bị lách).',
      'Không thay thế hoàn toàn cho WAF/CDN khi đối mặt với tấn công DDoS băng thông lớn tầng mạng.',
    ],
    misconceptions: [
      {
        myth: 'Rate Limiting chỉ cần dùng một Map trong bộ nhớ của Node.js/Go là đủ.',
        reality:
          'Khi scale lên nhiều server, in-memory counter không đồng bộ giữa các node; cần dùng Redis tập trung với Lua script để đảm bảo tính nguyên tử.',
      },
      {
        myth: 'Giới hạn theo IP luôn là cách tốt nhất.',
        reality:
          'Nhiều người dùng chung một mạng công ty hoặc 4G (NAT) sẽ có cùng IP; giới hạn theo IP dễ chặn nhầm người dùng thật.',
      },
      {
        myth: 'Cứ trả về lỗi 429 là xong, không cần thông tin thêm.',
        reality:
          'API chuẩn nên trả kèm các header như X-RateLimit-Remaining và Retry-After để client biết cách điều chỉnh tốc độ gửi.',
      },
    ],
  },

  'backend:idempotency': {
    mentalModel: {
      summary:
        'Idempotency (Tính lũy đẳng) đảm bảo rằng việc thực hiện cùng một thao tác một lần hay nhiều lần liên tiếp đều cho ra kết quả trạng thái cuối cùng giống hệt nhau, không gây tác dụng phụ trùng lặp. Trong hệ thống phân tán, mạng luôn có thể chập chờn: client gửi request thanh toán, server đã trừ tiền nhưng response bị rớt trên đường về, khiến client tưởng lỗi và gửi lại (retry). Nếu API không có Idempotency, khách hàng sẽ bị trừ tiền hai lần. Giải pháp là gắn cho mỗi nghiệp vụ một khóa duy nhất (Idempotency-Key) để server nhận biết và trả về kết quả cũ thay vì thực thi lại.',
      analogyTitle: 'Nút gọi thang máy',
      analogy:
        'Khi bạn đứng chờ thang máy và bấm nút đi lên, đèn nút sáng lên. Dù bạn có sốt ruột bấm thêm 5 lần nữa vào nút đó, thang máy vẫn chỉ ghi nhận một yêu cầu gọi tầng duy nhất và không gửi 5 chiếc thang máy đến đón bạn. Thao tác bấm nút gọi thang máy chính là một hành động có tính idempotent.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Generate Idempotency Key (Tạo khóa duy nhất)',
        detail:
          'Trước khi gửi request thay đổi dữ liệu (như POST /payments), client tạo một UUID duy nhất cho giao dịch đó và gửi kèm trong header Idempotency-Key.',
      },
      {
        step: 2,
        title: 'Check & Lock Key (Kiểm tra và khóa)',
        detail:
          'Server kiểm tra xem Idempotency-Key này đã tồn tại trong Redis/Database chưa. Nếu chưa, server đánh dấu khóa đang ở trạng thái "processing" bằng thao tác atomic (ví dụ: INSERT ... ON CONFLICT hoặc Redis SET NX).',
      },
      {
        step: 3,
        title: 'Execute Business Logic (Thực thi nghiệp vụ)',
        detail:
          'Nếu đây là lần đầu tiên, server thực hiện trừ tiền, tạo đơn hàng trong database transaction và lưu lại response (status code + body) gắn với Idempotency-Key đó.',
      },
      {
        step: 4,
        title: 'Replay Cached Response (Trả lại kết quả cũ)',
        detail:
          'Nếu request trùng lặp gửi tới sau đó với cùng Idempotency-Key, server bỏ qua bước thực thi nghiệp vụ và trả về ngay response đã lưu trước đó.',
      },
    ],
    comparison: {
      title: 'So sánh các phương pháp đảm bảo Idempotency',
      headers: ['Tiêu chí', 'Idempotency-Key (Redis/DB)', 'Database Unique Constraint', 'Natural Idempotent Design'],
      rows: [
        [
          'Cách hoạt động',
          'Lưu khóa + response của request đầu tiên để trả lại khi retry',
          'Chặn bản ghi trùng ở tầng DB bằng UNIQUE index (vd: order_id)',
          'Thiết kế phép toán tự nhiên không đổi khi lặp (vd: SET balance = 100)',
        ],
        [
          'Độ linh hoạt',
          'Rất cao (áp dụng được cho mọi API POST, thanh toán, gửi email)',
          'Trung bình (chỉ chặn tạo dòng trùng)',
          'Thấp (không áp dụng được cho cộng/trừ tương đối)',
        ],
        [
          'Xử lý Race Condition',
          'Cần khóa trạng thái "processing" khi 2 request đến cùng mili-giây',
          'DB tự đảm bảo nhờ cơ chế khóa unique index',
          'Tự nhiên an toàn nếu update atomic',
        ],
      ],
    },
    whenToUse: [
      'Mọi API thanh toán, chuyển khoản, tạo đơn hàng hoặc trừ tồn kho.',
      'Các webhook consumer nhận sự kiện từ bên thứ ba (Stripe, Momo) vốn thường gửi lặp lại.',
      'Các worker xử lý message từ hàng đợi (at-least-once delivery) có khả năng nhận cùng một message nhiều lần.',
    ],
    whenNotToUse: [
      'Các API chỉ đọc dữ liệu (GET, HEAD) vốn đã mặc định có tính idempotent.',
      'Các thao tác mà người dùng thực sự muốn tạo mới mỗi lần bấm (ví dụ: gửi tin nhắn chat mới, mỗi lần bấm là một UUID khác nhau từ client).',
      'Không lưu Idempotency-Key vĩnh viễn mà không có TTL (thời gian hết hạn), tránh phình to database không cần thiết.',
    ],
    misconceptions: [
      {
        myth: 'HTTP POST không thể làm thành idempotent được.',
        reality:
          'Dù chuẩn HTTP không quy định POST là idempotent, ta hoàn toàn có thể đạt được điều này ở tầng ứng dụng bằng Idempotency-Key.',
      },
      {
        myth: 'Chỉ cần check `if (exists)` trong code rồi mới `insert` là đủ.',
        reality:
          'Hai request gửi song song cùng lúc sẽ cùng vượt qua bước `if (exists)` (race condition). Phải dùng atomic lock hoặc unique constraint của DB.',
      },
      {
        myth: 'Idempotency-Key có thể dùng chung cho nhiều payload khác nhau.',
        reality:
          'Nếu client gửi cùng một Idempotency-Key nhưng body khác nhau, server nên từ chối bằng lỗi 422/409 để tránh nhầm lẫn dữ liệu.',
      },
    ],
  },

  'backend:distributed-lock': {
    mentalModel: {
      summary:
        'Distributed Lock (Khóa phân tán) là cơ chế đồng bộ hóa giúp đảm bảo tại một thời điểm chỉ có duy nhất một tiến trình (trên một server bất kỳ trong cụm) được quyền truy cập vào tài nguyên dùng chung hoặc thực thi một đoạn mã quan trọng. Khi ứng dụng chạy nhiều instance song song, các khóa cục bộ như `mutex` hay `synchronized` của ngôn ngữ lập trình trở nên vô tác dụng vì mỗi server có bộ nhớ riêng. Distributed Lock đặt ổ khóa ở một hệ thống trung gian dùng chung (như Redis, etcd, ZooKeeper) kèm theo thời gian tự hủy (TTL) để tránh khóa chết khi server giữ khóa bị sập đột ngột.',
      analogyTitle: 'Chìa khóa phòng vệ sinh công cộng',
      analogy:
        'Trong một văn phòng có nhiều nhân viên (các server), mọi người dùng chung một phòng (tài nguyên). Người nào vào phòng sẽ cầm chiếc chìa khóa duy nhất và chốt cửa lại; người đến sau thấy không có chìa khóa phải đứng đợi hoặc quay lại sau. Để phòng trường hợp người cầm chìa khóa bị ngất xỉu bên trong, cửa có cơ chế tự mở sau 5 phút (TTL) để văn phòng không bị tê liệt.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Acquire Lock (Xin cấp khóa)',
        detail:
          'Instance gửi lệnh tạo khóa kèm giá trị định danh ngẫu nhiên (owner token) và TTL: `SET lock_key <token> NX PX 30000`. Chỉ 1 instance nhận được kết quả thành công.',
      },
      {
        step: 2,
        title: 'Execute Critical Section (Thực thi tác vụ)',
        detail:
          'Instance giữ được khóa tiến hành xử lý nghiệp vụ (ví dụ: chạy cronjob tổng kết cuối ngày hoặc trừ kho). Các instance khác không lấy được khóa sẽ bỏ qua hoặc chờ.',
      },
      {
        step: 3,
        title: 'Renew Lease / Watchdog (Gia hạn nếu cần)',
        detail:
          'Nếu tác vụ chạy lâu hơn dự kiến, một luồng nền (watchdog) có thể gia hạn TTL định kỳ để tránh khóa bị hết hạn giữa chừng.',
      },
      {
        step: 4,
        title: 'Release Lock Safely (Giải phóng khóa an toàn)',
        detail:
          'Khi xong việc, instance dùng Lua script kiểm tra đúng `token` của mình mới xóa khóa (`DEL`), tránh trường hợp xóa nhầm khóa của instance khác nếu TTL đã lỡ hết hạn.',
      },
    ],
    comparison: {
      title: 'So sánh các công cụ triển khai Distributed Lock',
      headers: ['Tiêu chí', 'Redis (Single / Redlock)', 'etcd / ZooKeeper', 'Database Row Lock (SELECT FOR UPDATE)'],
      rows: [
        [
          'Tốc độ',
          'Rất nhanh (in-memory)',
          'Trung bình (cần đồng thuận Raft/Zab)',
          'Chậm hơn (I/O đĩa và transaction)',
        ],
        [
          'Độ tin cậy (Consistency)',
          'Cao (nhưng có rủi ro nhỏ khi failover bất đồng bộ)',
          'Tuyệt đối (CP system, có fencing token)',
          'Cao (ACID trong phạm vi 1 DB)',
        ],
        [
          'Độ phức tạp vận hành',
          'Thấp (thường đã có sẵn Redis)',
          'Cao (cần vận hành cụm riêng)',
          'Rất thấp (dùng ngay DB hiện tại)',
        ],
      ],
    },
    whenToUse: [
      'Đảm bảo cronjob chỉ chạy trên duy nhất 1 instance trong cụm nhiều server.',
      'Tránh xử lý trùng lặp các tác vụ tốn kém (như tạo báo cáo lớn, đồng bộ dữ liệu) khi có nhiều trigger cùng lúc.',
      'Bảo vệ tài nguyên bên ngoài không hỗ trợ transaction (như gọi API đối tác không có cơ chế khóa).',
    ],
    whenNotToUse: [
      'Không dùng Distributed Lock nếu có thể giải quyết gọn hơn bằng Database Transaction (`SELECT FOR UPDATE`) hoặc Optimistic Locking (cột `version`).',
      'Tránh dùng nếu không chấp nhận được rủi ro nhỏ về clock drift hoặc GC pause làm hết hạn khóa (trừ khi dùng Fencing Token ở tầng lưu trữ).',
      'Không dùng khóa phạm vi quá rộng (coarse-grained lock) làm toàn bộ hệ thống chạy tuần tự, mất khả năng scale.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần `SETNX` rồi `EXPIRE` là đủ an toàn.',
        reality:
          'Nếu server crash giữa 2 lệnh `SETNX` và `EXPIRE`, khóa sẽ tồn tại vĩnh viễn (deadlock). Phải dùng lệnh gộp atomic `SET key val NX PX ttl`.',
      },
      {
        myth: 'Distributed Lock đảm bảo 100% không bao giờ có 2 server chạy cùng lúc.',
        reality:
          'Nếu server A bị pause (ví dụ Garbage Collection lâu) vượt quá TTL, khóa tự mở và server B lấy được khóa. Cần thêm Fencing Token ở DB để chặn server A ghi đè.',
      },
      {
        myth: 'Xong việc chỉ cần gọi `DEL lock_key` là được.',
        reality:
          'Nếu server A chạy quá TTL rồi mới gọi `DEL`, nó sẽ xóa nhầm khóa mà server B đang giữ. Luôn phải kiểm tra owner token bằng Lua script trước khi xóa.',
      },
    ],
  },

  'backend:event-driven': {
    mentalModel: {
      summary:
        'Event-Driven Architecture (Kiến trúc hướng sự kiện) là mô hình giao tiếp bất đồng bộ trong đó các service không gọi trực tiếp nhau (request-response) mà giao tiếp thông qua việc phát (publish) và lắng nghe (subscribe) các sự kiện (Event). Khi một hành động xảy ra (ví dụ: `OrderCreated`), service tạo đơn hàng chỉ cần bắn sự kiện lên Message Broker (Kafka, RabbitMQ) rồi trả kết quả ngay cho người dùng. Các service khác như Gửi Email, Tích Điểm, Kho Hàng tự động nhận sự kiện và xử lý độc lập theo tốc độ riêng của chúng. Nhờ vậy, hệ thống được tách rời (decoupled), chịu tải đột biến tốt và dễ mở rộng.',
      analogyTitle: 'Bản tin phát thanh và người nghe',
      analogy:
        'Thay vì nhân viên thu ngân phải chạy đến từng bộ phận kho, kế toán, giao hàng để báo cáo trực tiếp từng đơn (gọi đồng bộ), họ chỉ cần đọc thông báo qua loa phát thanh nội bộ (Message Broker). Bộ phận nào quan tâm đến đơn hàng mới sẽ tự nghe và làm phần việc của mình; ngay cả khi bộ phận giao hàng đang bận (tạm nghỉ), thông báo vẫn được ghi lại để họ xử lý sau.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Produce Event (Phát sự kiện)',
        detail:
          'Service nguồn (Producer) hoàn tất nghiệp vụ chính và đóng gói thông tin thành một Event (vd: `UserRegistered`) gửi tới Message Broker.',
      },
      {
        step: 2,
        title: 'Persist & Route (Lưu trữ và định tuyến)',
        detail:
          'Message Broker (Kafka, RabbitMQ, SQS) lưu trữ sự kiện an toàn trên đĩa và định tuyến tới các hàng đợi (queue) hoặc topic tương ứng.',
      },
      {
        step: 3,
        title: 'Consume Independently (Xử lý độc lập)',
        detail:
          'Các Consumer service đăng ký lắng nghe topic sẽ kéo (pull) hoặc nhận (push) sự kiện về xử lý song song theo năng lực của riêng mình.',
      },
      {
        step: 4,
        title: 'Ack & Retry / DLQ (Xác nhận và xử lý lỗi)',
        detail:
          'Xử lý xong, Consumer gửi xác nhận (ACK). Nếu lỗi, message được thử lại (retry) với backoff; nếu vẫn thất bại sau nhiều lần, nó được đẩy vào Dead Letter Queue (DLQ) để kiểm tra.',
      },
    ],
    comparison: {
      title: 'So sánh Giao tiếp Đồng bộ (REST/gRPC) và Hướng sự kiện (Event-Driven)',
      headers: ['Tiêu chí', 'Đồng bộ (REST / gRPC)', 'Hướng sự kiện (Event-Driven)'],
      rows: [
        [
          'Độ phụ thuộc (Coupling)',
          'Cao (Service A phải biết địa chỉ và chờ Service B)',
          'Thấp (Producer không cần biết ai đang lắng nghe)',
        ],
        [
          'Độ trễ phản hồi người dùng',
          'Tăng lên theo tổng thời gian các service con',
          'Rất thấp (chỉ chờ nghiệp vụ chính + gửi event)',
        ],
        [
          'Khả năng chịu lỗi (Resilience)',
          'Service B sập có thể làm sập dây chuyền Service A',
          'Service B sập thì event vẫn nằm trong Broker chờ xử lý sau',
        ],
        [
          'Độ phức tạp gỡ lỗi',
          'Đơn giản (dễ trace theo 1 request)',
          'Cao hơn (cần Distributed Tracing và theo dõi eventual consistency)',
        ],
      ],
    },
    whenToUse: [
      'Các tác vụ hậu kỳ không cần trả kết quả ngay cho user: gửi email, thông báo đẩy, xuất hóa đơn, cập nhật tìm kiếm.',
      'Hệ thống có lưu lượng đột biến cao (flash sale), cần hàng đợi làm bộ đệm (load leveling) bảo vệ database.',
      'Khi một hành động cần kích hoạt nhiều hệ thống con độc lập mà không muốn code gốc bị phình to.',
    ],
    whenNotToUse: [
      'Khi người dùng cần kết quả ngay lập tức trong cùng một màn hình (ví dụ: kiểm tra đăng nhập, xem số dư hiện tại).',
      'Ứng dụng nhỏ, đội ngũ ít người chưa cần thiết phải gánh thêm chi phí vận hành Kafka/RabbitMQ.',
      'Các nghiệp vụ đòi hỏi tính nhất quán tức thời (strong consistency) chặt chẽ giữa các bước.',
    ],
    misconceptions: [
      {
        myth: 'Dùng Event-Driven thì mọi thứ sẽ luôn chạy đúng thứ tự tuyệt đối.',
        reality:
          'Trong hệ thống phân tán, message có thể đến sai thứ tự hoặc bị gửi lặp (at-least-once). Consumer phải thiết kế idempotent và xử lý được thứ tự.',
      },
      {
        myth: 'Chuyển sang Event-Driven là giải quyết được mọi vấn đề hiệu năng.',
        reality:
          'Nó chỉ giải quyết độ trễ phía người dùng và tách rời hệ thống; nếu Consumer xử lý quá chậm, hàng đợi vẫn sẽ bị ùn ứ (lag).',
      },
      {
        myth: 'Chỉ cần lưu DB xong rồi gọi `kafka.publish()` là an toàn.',
        reality:
          'Nếu lưu DB thành công nhưng server sập trước khi `publish()`, sự kiện bị mất. Cần dùng Outbox Pattern để đảm bảo tính nguyên tử.',
      },
    ],
  },

  'backend:event-sourcing': {
    mentalModel: {
      summary:
        'Event Sourcing là mẫu thiết kế lưu trữ trạng thái hệ thống dưới dạng một chuỗi các sự kiện bất biến (append-only log) thay vì chỉ ghi đè trạng thái hiện tại vào database. Thay vì bảng `Accounts` chỉ lưu `balance = 700`, Event Sourcing lưu toàn bộ lịch sử: `AccountOpened(1000)` -> `MoneyWithdrawn(300)`. Trạng thái hiện tại được tính bằng cách phát lại (replay) các sự kiện từ đầu, hoặc đọc từ các bản chiếu (Projection/Read Model) được cập nhật sẵn. Nhờ vậy, hệ thống có nhật ký kiểm toán (audit log) hoàn hảo và khả năng "du hành thời gian" về bất kỳ thời điểm nào trong quá khứ.',
      analogyTitle: 'Sổ cái kế toán ngân hàng',
      analogy:
        'Ngân hàng không bao giờ dùng bút xóa để sửa trực tiếp con số số dư trên một tờ giấy; nếu có sai sót hay giao dịch mới, họ ghi thêm một dòng bút toán mới vào sổ cái (Event Store). Nhờ cuốn sổ cái không bao giờ bị xóa sửa đó, bất kỳ lúc nào kiểm toán viên cũng có thể tính lại chính xác số dư của bạn ở ngày bất kỳ trong quá khứ.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Validate Command (Kiểm tra lệnh)',
        detail:
          'Hệ thống nhận một yêu cầu thay đổi (Command, vd: `WithdrawMoney`), tải trạng thái hiện tại của đối tượng (Aggregate) để kiểm tra quy tắc nghiệp vụ (đủ số dư không).',
      },
      {
        step: 2,
        title: 'Append Event (Ghi nối tiếp sự kiện)',
        detail:
          'Thay vì `UPDATE`, hệ thống ghi một sự kiện mới (`MoneyWithdrawn`) vào Event Store kèm số phiên bản tăng dần để chống xung đột ghi đồng thời (optimistic concurrency).',
      },
      {
        step: 3,
        title: 'Update Projections (Cập nhật Read Model)',
        detail:
          'Các tiến trình lắng nghe Event Store cập nhật các bảng đọc tối ưu (CQRS Read Model) để phục vụ truy vấn nhanh cho giao diện người dùng.',
      },
      {
        step: 4,
        title: 'Snapshot Optimization (Tối ưu bằng ảnh chụp)',
        detail:
          'Khi chuỗi sự kiện quá dài (hàng nghìn sự kiện), hệ thống định kỳ lưu một bản Snapshot trạng thái để lần sau chỉ cần tải từ Snapshot cộng thêm các sự kiện mới nhất.',
      },
    ],
    comparison: {
      title: 'So sánh CRUD truyền thống và Event Sourcing',
      headers: ['Tiêu chí', 'CRUD Truyền thống', 'Event Sourcing'],
      rows: [
        [
          'Dữ liệu lưu trữ',
          'Chỉ lưu trạng thái mới nhất (ghi đè bằng UPDATE)',
          'Lưu toàn bộ lịch sử sự kiện bất biến (chỉ INSERT)',
        ],
        [
          'Audit Log & Truy vết',
          'Phải tự code thêm bảng log riêng, dễ thiếu sót',
          'Có sẵn mặc định 100%, chính xác tuyệt đối',
        ],
        [
          'Hiệu năng đọc (Query)',
          'Nhanh, truy vấn trực tiếp bảng hiện tại',
          'Phức tạp hơn (thường phải kết hợp CQRS tạo Read Model)',
        ],
        [
          'Độ phức tạp bảo trì',
          'Thấp, quen thuộc với mọi lập trình viên',
          'Cao (khó thay đổi cấu trúc event cũ - schema evolution)',
        ],
      ],
    },
    whenToUse: [
      'Hệ thống tài chính, kế toán, ví điện tử đòi hỏi kiểm toán (audit) nghiêm ngặt không được phép mất dấu.',
      'Các ứng dụng cần tính năng Undo/Redo, xem lại lịch sử thay đổi hoặc phân tích hành vi theo thời gian.',
      'Hệ thống kết hợp CQRS nơi mô hình ghi và mô hình đọc có cấu trúc hoàn toàn khác nhau.',
    ],
    whenNotToUse: [
      'Ứng dụng CRUD thông thường (quản lý bài viết, danh mục sản phẩm, cài đặt người dùng) — sẽ gây phức tạp thừa thãi.',
      'Hệ thống cần xóa vĩnh viễn dữ liệu người dùng dễ dàng (GDPR) mà không muốn xử lý kỹ thuật mã hóa/xóa khóa (crypto-shredding) trong log bất biến.',
      'Đội ngũ chưa có kinh nghiệm về hệ thống phân tán và eventual consistency.',
    ],
    misconceptions: [
      {
        myth: 'Event Sourcing và Event-Driven Architecture là một.',
        reality:
          'Event-Driven là cách các service giao tiếp với nhau qua message; còn Event Sourcing là cách một service lưu trữ trạng thái nội bộ của nó dưới dạng chuỗi sự kiện.',
      },
      {
        myth: 'Dùng Event Sourcing thì phải replay lại hàng triệu sự kiện mỗi lần đọc dữ liệu.',
        reality:
          'Thực tế luôn kết hợp với Snapshot và CQRS Read Model (Projection) để đọc dữ liệu tức thì như database bình thường.',
      },
      {
        myth: 'Có thể sửa lại sự kiện cũ trong Event Store nếu lỡ có bug.',
        reality:
          'Event Store là bất biến (immutable); nếu có sai sót, bạn phải phát ra một sự kiện bù trừ (compensating event) chứ không sửa quá khứ.',
      },
    ],
  },
};
