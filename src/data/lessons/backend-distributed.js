export default {
  'backend:caching': {
    mentalModel: {
      summary:
        'Caching lưu bản sao dữ liệu nóng (hot data) trên tầng bộ nhớ tốc độ cao như RAM (Redis, Memcached) để tránh phải truy vấn lại nguồn dữ liệu gốc (database hoặc dịch vụ chậm) ở mỗi request. Hiệu quả của cache đến từ nguyên lý cục bộ (locality of reference): một phần nhỏ dữ liệu (thường 20%) phục vụ phần lớn lưu lượng đọc (80%). Tuy nhiên, cache tạo ra trạng thái phân tán giữa bộ nhớ đệm và database, nên mọi thiết kế caching thực chất là bài toán đánh đổi giữa tốc độ đọc, độ tươi của dữ liệu (freshness) và độ phức tạp khi đồng bộ. Nếu không có chiến lược hết hạn (TTL) và bảo vệ chống sập dây chuyền, cache có thể biến thành điểm nghẽn hoặc làm quá tải ngược lại database.',
      analogyTitle: 'Bàn làm việc và kho lưu trữ hồ sơ',
      analogy:
        'Database giống như kho lưu trữ hồ sơ ở tầng hầm: chứa đầy đủ, chính xác mọi tài liệu nhưng mỗi lần đi lấy mất nhiều thời gian. Cache giống như tập hồ sơ bạn đặt ngay trên bàn làm việc: chỉ giữ những giấy tờ hay dùng nhất để lật xem tức thì. Khi có người sửa bản gốc dưới kho mà chưa báo lên bàn (stale data), bạn có thể đọc nhầm bản cũ; và nếu cả văn phòng cùng ùa xuống kho cùng lúc vì hồ sơ trên bàn vừa bị dọn đi (cache stampede), kho sẽ tắc nghẽn.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Tiếp nhận request đọc và kiểm tra Cache (Cache-Aside)',
        detail:
          'Ứng dụng nhận request, băm khóa định danh (ví dụ user:123) và tra cứu trong Redis. Nếu có dữ liệu (Cache Hit), ứng dụng trả về ngay với độ trễ vài mili-giây mà không chạm tới database.',
      },
      {
        step: 2,
        title: 'Xử lý Cache Miss và nạp dữ liệu từ Database',
        detail:
          'Nếu không tìm thấy trong cache (Cache Miss), ứng dụng truy vấn database gốc, nhận kết quả rồi ghi ngược vào cache kèm thời gian sống (TTL). Để tránh Cache Stampede khi một khóa hot vừa hết hạn, có thể dùng distributed lock (singleflight) để chỉ 1 request đi đọc DB.',
      },
      {
        step: 3,
        title: 'Cập nhật dữ liệu khi ghi (Write-Through vs Write-Behind)',
        detail:
          'Với Write-Through, ứng dụng ghi đồng bộ vào cả cache và DB trước khi trả về, đảm bảo nhất quán cao nhưng tăng độ trễ ghi. Với Write-Behind (Write-Back), ứng dụng ghi vào cache rồi đẩy bất đồng bộ xuống DB theo batch, cho tốc độ ghi cực nhanh nhưng rủi ro mất dữ liệu nếu cache node sập trước khi flush.',
      },
      {
        step: 4,
        title: 'Chống Penetration và Avalanche bằng Negative Cache & Jitter',
        detail:
          'Để chặn Cache Penetration (truy vấn liên tục các ID không tồn tại xuyên qua cache xuống DB), hệ thống lưu giá trị rỗng (null) với TTL ngắn hoặc dùng Bloom Filter. Để tránh Cache Avalanche (hàng loạt khóa hết hạn cùng lúc), mỗi khóa được cộng thêm khoảng ngẫu nhiên (TTL + Jitter) nhằm dàn đều thời điểm tái nạp.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược Caching phổ biến',
      headers: ['Tiêu chí', 'Cache-Aside (Lazy Loading)', 'Write-Through', 'Write-Behind (Write-Back)'],
      rows: [
        [
          'Luồng đọc/ghi',
          'Đọc cache trước, miss mới đọc DB và nạp; ghi thẳng DB rồi xóa/cập nhật cache',
          'Ghi đồng bộ vào cache và DB trong cùng luồng xử lý',
          'Ghi vào cache trước, flush bất đồng bộ xuống DB theo batch',
        ],
        [
          'Độ trễ ghi',
          'Trung bình (chỉ ghi DB + invalidate cache)',
          'Cao hơn (phải chờ cả 2 hệ thống xác nhận)',
          'Rất thấp (chỉ ghi vào RAM)',
        ],
        [
          'Rủi ro dữ liệu',
          'Có thể đọc dữ liệu cũ (stale) trong khoảng thời gian ngắn',
          'Ít stale nhất, dữ liệu giữa cache và DB luôn khớp',
          'Có nguy cơ mất dữ liệu nếu cache crash trước khi flush',
        ],
        [
          'Phù hợp nhất',
          'Hệ thống đọc nhiều, dữ liệu không đồng đều (read-heavy)',
          'Hệ thống cần dữ liệu mới tức thì sau khi ghi',
          'Hệ thống ghi cực lớn như counter, analytics, leaderboard',
        ],
      ],
    },
    whenToUse: [
      'Tỷ lệ đọc cao hơn nhiều so với ghi (ví dụ 90% đọc / 10% ghi) và có tập dữ liệu nóng lặp lại.',
      'Truy vấn gốc tốn kém (JOIN nhiều bảng, aggregate phức tạp, hoặc gọi API bên thứ ba chậm).',
      'Hệ thống chấp nhận được độ trễ đồng bộ ngắn (eventual consistency) trong vài giây đến vài phút.',
      'Cần giảm tải kết nối (connection pool) cho database trong các đợt tăng đột biến lưu lượng.',
    ],
    whenNotToUse: [
      'Dữ liệu yêu cầu tính nhất quán tuyệt đối theo thời gian thực (ví dụ số dư tài khoản ngân hàng khi trừ tiền).',
      'Tập dữ liệu thay đổi liên tục sau mỗi vài mili-giây khiến tỷ lệ Cache Hit quá thấp.',
      'Dữ liệu có tính riêng tư cao hoặc kích thước quá lớn nhưng ít lặp lại (dễ gây tràn RAM và eviction liên tục).',
    ],
    misconceptions: [
      {
        myth: 'Cứ thêm Redis vào trước database là hệ thống tự động nhanh và không bao giờ sập.',
        reality:
          'Nếu cấu hình sai TTL gây Cache Avalanche hoặc để lọt truy vấn ID rác gây Cache Penetration, toàn bộ lưu lượng sẽ dội thẳng vào DB và làm sập hệ thống nhanh hơn.',
      },
      {
        myth: 'Nên đặt TTL thật dài hoặc không đặt TTL để tăng Cache Hit Rate.',
        reality:
          'Không có TTL làm dữ liệu cũ tồn tại vĩnh viễn khi có lỗi invalidate và khiến bộ nhớ đầy nhanh chóng, buộc Redis phải evict ngẫu nhiên cả những khóa quan trọng.',
      },
      {
        myth: 'Write-Behind luôn tốt hơn Write-Through vì ghi nhanh hơn.',
        reality:
          'Write-Behind đánh đổi độ bền dữ liệu (durability) lấy tốc độ; nếu mất điện hoặc OOM kill trên cache node, các bản ghi chưa kịp flush xuống DB sẽ biến mất.',
      },
    ],
  },

  'backend:message-queue': {
    mentalModel: {
      summary:
        'Message Queue là tầng trung gian lưu trữ thông điệp bất đồng bộ giúp tách rời (decoupling) giữa bên gửi (Producer) và bên xử lý (Consumer). Thay vì gọi API đồng bộ và bắt người dùng chờ mọi tác vụ phụ hoàn thành, Producer chỉ cần đẩy sự kiện vào hàng đợi được lưu bền vững trên broker rồi phản hồi ngay. Cơ chế này đóng vai trò bộ giảm chấn (shock absorber) khi lưu lượng tăng vọt, cho phép Consumer tự điều tiết tốc độ xử lý theo năng lực thực tế. Trong môi trường phân tán, mạng luôn có thể đứt giữa chừng, nên hệ thống thường đảm bảo At-Least-Once delivery kết hợp với Idempotency ở phía Consumer để không xử lý trùng lặp.',
      analogyTitle: 'Quầy nhận đơn và bếp nhà hàng',
      analogy:
        'Nếu không có hàng đợi, nhân viên thu ngân phải đứng chờ đầu bếp nấu xong từng món mới được nhận đơn tiếp theo (gọi đồng bộ). Message Queue giống như giá kẹp phiếu order giữa quầy thu ngân và nhà bếp: thu ngân kẹp phiếu vào là xong việc ngay, còn đầu bếp cứ lần lượt lấy từng phiếu ra nấu theo tốc độ của mình. Nếu món nào bị lỗi nguyên liệu, phiếu đó được chuyển sang khay xử lý riêng (Dead Letter Queue) thay vì làm tắc cả dây chuyền.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Producer tạo thông điệp và gửi tới Broker',
        detail:
          'Dịch vụ nguồn đóng gói dữ liệu kèm khóa định danh duy nhất (idempotency_key / message_id) và gửi tới Message Broker. Broker ghi thông điệp xuống đĩa hoặc replicate sang replica trước khi trả ACK cho Producer.',
      },
      {
        step: 2,
        title: 'Broker lưu trữ bền vững và đệm tải',
        detail:
          'Thông điệp nằm an toàn trong hàng đợi ngay cả khi Consumer đang ngoại tuyến hoặc quá tải. Khi có đợt spike traffic, hàng đợi hấp thụ toàn bộ lượng tin nhắn dư thừa mà không làm sập dịch vụ đích.',
      },
      {
        step: 3,
        title: 'Consumer nhận tin, xử lý Idempotent và gửi ACK',
        detail:
          'Consumer kéo (pull) hoặc nhận (push) thông điệp, kiểm tra xem message_id đã được xử lý trước đó chưa (Idempotency) để tránh cộng tiền hay gửi email hai lần nếu tin bị giao lại. Chỉ sau khi xử lý thành công, Consumer mới gửi ACK để Broker xóa tin khỏi hàng đợi.',
      },
      {
        step: 4,
        title: 'Retry có độ trễ và chuyển sang Dead Letter Queue (DLQ)',
        detail:
          'Nếu Consumer lỗi hoặc timeout không ACK, Broker giao lại tin nhắn (At-Least-Once). Khi số lần thử lại vượt ngưỡng cấu hình (ví dụ 5 lần), tin nhắn được đẩy sang DLQ để kỹ sư kiểm tra, sửa lỗi và replay lại sau.',
      },
    ],
    comparison: {
      title: 'So sánh giao tiếp Đồng bộ (HTTP/gRPC) và Bất đồng bộ (Message Queue)',
      headers: ['Tiêu chí', 'Đồng bộ (Sync HTTP/gRPC)', 'Bất đồng bộ (Message Queue)'],
      rows: [
        [
          'Độ phụ thuộc (Coupling)',
          'Chặt: dịch vụ gọi phải biết địa chỉ và dịch vụ đích phải sống cùng lúc',
          'Lỏng: Producer chỉ biết Broker, Consumer có thể bảo trì hoặc scale độc lập',
        ],
        [
          'Phản hồi người dùng',
          'Chờ toàn bộ chuỗi xử lý xong mới trả kết quả',
          'Trả về ngay (202 Accepted), tác vụ nặng chạy nền',
        ],
        [
          'Chịu tải đột biến',
          'Dễ gây hiệu ứng domino làm sập cả chuỗi dịch vụ',
          'Broker hấp thụ spike, Consumer xử lý đều theo tốc độ an toàn',
        ],
        [
          'Độ phức tạp vận hành',
          'Thấp hơn, dễ trace luồng request trực tiếp',
          'Cao hơn: cần quản lý Broker, DLQ, Idempotency và giám sát lag',
        ],
      ],
    },
    whenToUse: [
      'Tác vụ tốn thời gian nhưng người dùng không cần kết quả tức thì (gửi email, xuất báo cáo PDF, nén video).',
      'Cần bảo vệ dịch vụ hạ nguồn (downstream) có giới hạn throughput như cổng thanh toán hoặc legacy DB.',
      'Muốn tách rời nhiều dịch vụ cùng phản ứng với một sự kiện nghiệp vụ (ví dụ tạo đơn hàng -> trừ kho, tích điểm, gửi thông báo).',
      'Cần cơ chế tự động thử lại (retry) an toàn khi mạng hoặc dịch vụ đích chập chờn.',
    ],
    whenNotToUse: [
      'Người dùng cần kết quả ngay lập tức trên giao diện (ví dụ kiểm tra đăng nhập, tìm kiếm sản phẩm).',
      'Luồng nghiệp vụ đơn giản chỉ có 1-2 bước nhanh, thêm Broker chỉ làm tăng độ trễ và chi phí vận hành.',
      'Không thể thiết kế Consumer theo hướng Idempotent hoặc không có chiến lược xử lý DLQ.',
    ],
    misconceptions: [
      {
        myth: 'Dùng Message Queue sẽ đạt được Exactly-Once delivery một cách tự động.',
        reality:
          'Trong hệ thống phân tán, mạng có thể đứt ngay lúc Consumer vừa xử lý xong nhưng chưa kịp gửi ACK. Thực tế phổ biến là At-Least-Once kết hợp Idempotency ở tầng ứng dụng.',
      },
      {
        myth: 'Cứ đẩy vào Queue là không bao giờ mất tin nhắn.',
        reality:
          'Nếu Producer không bật publisher confirms hoặc Broker chỉ lưu trên RAM mà không persist xuống disk/quorum, tin nhắn vẫn mất khi node khởi động lại.',
      },
      {
        myth: 'Dead Letter Queue là nơi chứa rác có thể bỏ qua.',
        reality:
          'DLQ chứa các sự kiện nghiệp vụ bị lỗi thật (như đơn hàng chưa đồng bộ); nếu không có cảnh báo và quy trình replay, dữ liệu giữa các dịch vụ sẽ bị lệch.',
      },
    ],
  },

  'backend:kafka-rabbitmq-production': {
    mentalModel: {
      summary:
        'Dù đều là hệ thống truyền tin bất đồng bộ, Apache Kafka và RabbitMQ đại diện cho hai triết lý kiến trúc khác nhau. Kafka là một Distributed Append-Only Commit Log: tin nhắn được ghi nối tiếp vào các Partition, lưu giữ theo thời gian hoặc dung lượng để nhiều Consumer Group có thể đọc lại độc lập ở các vị trí (offset) khác nhau. Ngược lại, RabbitMQ là một Smart Message Broker định tuyến linh hoạt qua Exchange và Queue, xóa tin nhắn ngay sau khi Consumer xác nhận (ACK). Trong môi trường production, cả hai đều cần kết hợp với Transactional Outbox Pattern để đảm bảo việc ghi database và phát sự kiện xảy ra nguyên tử, không bị mất sự kiện khi hệ thống crash giữa chừng.',
      analogyTitle: 'Băng ghi âm sự kiện vs Bưu điện phân loại thư',
      analogy:
        'Kafka giống như một cuốn băng ghi âm lịch sử: mọi sự kiện được ghi nối tiếp nhau không xóa ngay, ai muốn nghe lại từ phút thứ 10 hay tua lại từ đầu đều tự giữ dấu trang (offset) riêng. RabbitMQ giống như bưu điện trung tâm: nhân viên phân loại (Exchange) đọc địa chỉ trên phong bì để bỏ đúng hòm thư (Queue), và khi người nhận đã ký lấy thư (ACK) thì bưu điện bỏ phong bì đó đi.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kafka: Phân vùng (Partition), Replication và acks=all',
        detail:
          'Mỗi Topic trong Kafka chia thành nhiều Partition để chạy song song. Để không mất dữ liệu khi broker sập, production cấu hình replication.factor >= 3, min.insync.replicas >= 2 và Producer đặt acks=all để chờ các bản sao trong ISR (In-Sync Replicas) ghi nhận xong.',
      },
      {
        step: 2,
        title: 'Kafka: Consumer Group và Offset Management',
        detail:
          'Các instance của cùng một dịch vụ nằm trong một Consumer Group; mỗi Partition chỉ do tối đa 1 Consumer trong nhóm đọc tại một thời điểm để giữ đúng thứ tự trong Partition. Consumer tự lưu offset đã xử lý xong để có thể replay khi cần.',
      },
      {
        step: 3,
        title: 'RabbitMQ: Exchange Routing và Quorum Queues',
        detail:
          'Producer gửi tin vào Exchange (Direct, Topic, Fanout), Exchange dựa vào Routing Key để đẩy vào Queue đích. Trong production, dùng Quorum Queues (dựa trên Raft consensus) thay cho Classic Mirrored Queues để đảm bảo an toàn dữ liệu và failover ổn định.',
      },
      {
        step: 4,
        title: 'Transactional Outbox đảm bảo không mất sự kiện',
        detail:
          'Thay vì ghi DB rồi mới gọi Kafka/RabbitMQ (dễ lệch dữ liệu nếu app sập giữa hai bước), ứng dụng ghi cả dữ liệu nghiệp vụ và bản ghi sự kiện vào bảng outbox trong cùng một Database Transaction. Sau đó, một tiến trình CDC (như Debezium) hoặc Outbox Relay đọc bảng này và đẩy sang Broker.',
      },
    ],
    comparison: {
      title: 'So sánh Apache Kafka và RabbitMQ trong Production',
      headers: ['Tiêu chí', 'Apache Kafka', 'RabbitMQ'],
      rows: [
        [
          'Mô hình lưu trữ',
          'Append-only Commit Log, giữ tin nhắn theo retention (ngày/GB)',
          'Message Queue truyền thống, xóa tin nhắn ngay sau khi ACK',
        ],
        [
          'Thông lượng (Throughput)',
          'Cực cao (hàng trăm nghìn đến hàng triệu msg/giây) nhờ sequential I/O',
          'Trung bình - cao (hàng chục nghìn msg/giây), tối ưu cho độ trễ thấp từng tin',
        ],
        [
          'Định tuyến (Routing)',
          'Đơn giản theo Topic và Partition Key',
          'Rất linh hoạt (Direct, Topic wildcard, Fanout, Headers Exchange)',
        ],
        [
          'Khả năng Replay',
          'Tự nhiên: chỉ cần reset offset của Consumer Group',
          'Không hỗ trợ replay mặc định sau khi tin đã được ACK',
        ],
      ],
    },
    whenToUse: [
      'Chọn Kafka khi cần xử lý luồng sự kiện khối lượng lớn (event streaming, clickstream, log, CDC) hoặc cần nhiều dịch vụ đọc lại cùng một dữ liệu.',
      'Chọn Kafka khi bắt buộc giữ thứ tự sự kiện theo từng thực thể (ví dụ theo user_id hoặc order_id làm Partition Key).',
      'Chọn RabbitMQ khi cần định tuyến phức tạp, ưu tiên độ trễ thấp cho từng tác vụ rời rạc (task queue, RPC, retry/delay queue linh hoạt).',
      'Luôn dùng Transactional Outbox khi không thể chấp nhận việc DB đã lưu nhưng sự kiện không được phát đi.',
    ],
    whenNotToUse: [
      'Không dựng cụm Kafka 3+ node chỉ để gửi vài trăm email mỗi ngày vì chi phí vận hành ZooKeeper/KRaft và bộ nhớ rất lớn.',
      'Không dùng RabbitMQ làm kho lưu trữ lịch sử sự kiện dài hạn hoặc cho bài toán stream analytics cần replay nhiều lần.',
      'Tránh tăng số lượng Partition quá mức cần thiết trên Kafka vì sẽ làm tăng file descriptor và thời gian rebalance.',
    ],
    misconceptions: [
      {
        myth: 'Kafka đảm bảo thứ tự toàn cục cho cả Topic.',
        reality:
          'Kafka chỉ đảm bảo thứ tự trong phạm vi một Partition. Muốn giữ thứ tự cho một đối tượng, bạn phải truyền cùng Partition Key (như order_id).',
      },
      {
        myth: 'RabbitMQ chậm hơn Kafka nên không dùng được cho hệ thống lớn.',
        reality:
          'RabbitMQ xử lý hàng chục nghìn tin mỗi giây rất ổn định và có độ trễ từng tin cực thấp; nó chỉ không được thiết kế cho bài toán log streaming hàng triệu sự kiện/giây như Kafka.',
      },
      {
        myth: 'Chỉ cần bọc lệnh ghi DB và gửi Kafka trong try/catch là đủ an toàn.',
        reality:
          'Nếu DB commit thành công nhưng mạng tới Kafka đứt hoặc pod bị kill ngay trước khi gửi, sự kiện vẫn mất vĩnh viễn nếu không dùng Transactional Outbox.',
      },
    ],
    diagram: {
      title: 'Luồng Kafka Partition Leader, ISR & Consumer Group',
      nodes: [
        { id: 'prod', label: 'Producer (acks=all)', desc: 'Idempotent + Partition Key', layer: 'producer' },
        { id: 'lead', label: 'Partition Leader', desc: 'Append Log & quản lý Offset', layer: 'broker' },
        { id: 'isr', label: 'ISR Followers', desc: 'Đồng bộ bản sao min.insync.replicas', layer: 'broker' },
        { id: 'cg', label: 'Consumer Group', desc: '1 Partition / 1 Consumer', layer: 'consumer' },
        { id: 'dlq', label: 'Dead Letter Queue', desc: 'Cách ly message lỗi sau retry', layer: 'consumer' },
      ],
      flows: [
        ['prod', 'lead', 'Produce Batch'],
        ['lead', 'isr', 'Replicate ISR'],
        ['lead', 'cg', 'Poll & Commit Offset'],
        ['cg', 'dlq', 'Poison Pill'],
      ],
    },
  },

  'backend:monitoring-alerting-opentelemetry': {
    mentalModel: {
      summary:
        'Observability (Khả năng quan sát) giúp kỹ sư hiểu được trạng thái bên trong của hệ thống phân tán chỉ thông qua dữ liệu đầu ra gồm ba trụ cột: Metrics (số liệu tổng hợp theo thời gian), Logs (nhật ký sự kiện rời rạc) và Traces (dấu vết hành trình của một request đi qua nhiều dịch vụ). Prometheus thu thập Metrics theo mô hình Pull định kỳ để Grafana trực quan hóa các chỉ số vàng (Golden Signals), trong khi OpenTelemetry (OTel) chuẩn hóa việc gắn TraceID xuyên suốt qua HTTP/gRPC/Queue headers. Cảnh báo hiệu quả không dựa vào ngưỡng CPU tĩnh mà dựa trên tốc độ đốt ngân sách lỗi (Burn-Rate Alerting) gắn trực tiếp với trải nghiệm người dùng (SLO).',
      analogyTitle: 'Bảng điều khiển máy bay và hộp đen',
      analogy:
        'Metrics giống như đồng hồ đo tốc độ, độ cao và mức nhiên liệu trên buồng lái giúp phi công biết máy bay đang ổn hay không trong nháy mắt. Logs giống như nhật ký chi tiết từng thao tác của phi hành đoàn. Còn Distributed Tracing giống như sợi chỉ đỏ nối từ lúc hành khách check-in đến khi lấy hành lý qua nhiều sân bay trung chuyển, giúp tìm ra chính xác khâu nào làm trễ chuyến.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập Metrics với Prometheus (Pull Model) và PromQL',
        detail:
          'Mỗi service mở endpoint /metrics theo chuẩn Prometheus. Prometheus Server định kỳ kéo (scrape) dữ liệu về lưu dưới dạng time-series và dùng PromQL tính toán tỷ lệ lỗi, độ trễ phân vị (p95, p99) qua các hàm như rate() và histogram_quantile().',
      },
      {
        step: 2,
        title: 'Trực quan hóa Golden Signals trên Grafana',
        detail:
          'Grafana kết nối Prometheus để hiển thị 4 tín hiệu vàng của Google SRE: Latency (độ trễ), Traffic (lưu lượng), Errors (tỷ lệ lỗi) và Saturation (mức độ bão hòa tài nguyên như CPU, RAM, DB connection pool).',
      },
      {
        step: 3,
        title: 'Lan truyền ngữ cảnh với OpenTelemetry (Context Propagation)',
        detail:
          'Khi request vào API Gateway, OTel SDK sinh ra một TraceID duy nhất và đính kèm vào header traceparent (chuẩn W3C). Các dịch vụ phía sau đọc header này, tạo Span con rồi gửi về OTel Collector để ghép thành biểu đồ thác nước (waterfall) hoàn chỉnh.',
      },
      {
        step: 4,
        title: 'Cảnh báo thông minh bằng Burn-Rate Alerting',
        detail:
          'Thay vì báo động giả khi CPU chạm 80% trong 1 phút, hệ thống định nghĩa SLO (ví dụ 99.9% request thành công trong 30 ngày) và chỉ đánh thức kỹ sư trực (on-call) khi tốc độ tiêu thụ Error Budget vượt ngưỡng nguy hiểm (ví dụ đốt hết 2% ngân sách lỗi của cả tháng chỉ trong 1 giờ).',
      },
    ],
    comparison: {
      title: 'So sánh ba trụ cột Observability: Metrics, Logs và Traces',
      headers: ['Tiêu chí', 'Metrics', 'Logs', 'Traces (OpenTelemetry)'],
      rows: [
        [
          'Bản chất dữ liệu',
          'Số liệu định lượng theo chuỗi thời gian (Counter, Gauge, Histogram)',
          'Bản ghi văn bản/JSON có cấu trúc cho từng sự kiện cụ thể',
          'Chuỗi các Span liên kết theo cây thời gian của một request',
        ],
        [
          'Chi phí lưu trữ',
          'Rất thấp (đã tổng hợp sẵn)',
          'Cao (tăng tuyến tính theo lượng request và mức độ chi tiết)',
          'Trung bình - cao (thường phải áp dụng sampling như 1%-10%)',
        ],
        [
          'Câu hỏi trả lời được',
          'Hệ thống có đang chậm hay lỗi tăng không? (Phát hiện triệu chứng)',
          'Chính xác dòng code nào ném exception với payload gì? (Tìm nguyên nhân)',
          'Request bị chậm ở service nào, query nào trong chuỗi gọi? (Khoanh vùng nút thắt)',
        ],
        [
          'Công cụ tiêu biểu',
          'Prometheus, VictoriaMetrics, Grafana',
          'Loki, Elasticsearch, OpenSearch',
          'OpenTelemetry Collector, Jaeger, Tempo',
        ],
      ],
    },
    whenToUse: [
      'Hệ thống có từ 2 service trở lên hoặc có giao tiếp qua database, cache, message queue cần tìm nút thắt cổ chai.',
      'Cần phát hiện sự cố sớm trước khi người dùng báo lỗi bằng dashboard Golden Signals và cảnh báo SLO.',
      'Muốn chuẩn hóa telemetry độc lập với nhà cung cấp (vendor-neutral) bằng OpenTelemetry để dễ đổi backend lưu trữ.',
    ],
    whenNotToUse: [
      'Không đưa các giá trị có số lượng biến thể vô hạn (high cardinality như user_id, request_id) vào label của Prometheus Metrics vì sẽ làm nổ RAM.',
      'Không bật trace sampling 100% cho mọi request trên hệ thống lưu lượng cực lớn nếu chưa có head/tail sampling hợp lý.',
      'Không cài đặt hàng trăm cảnh báo mức CPU/RAM gây nhiễu (alert fatigue) mà không gắn với tác động người dùng.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần log thật nhiều (DEBUG) là đủ để debug mọi lỗi production.',
        reality:
          'Log rời rạc giữa 10 microservice rất khó ghép nối nếu thiếu TraceID, đồng thời ghi log quá nhiều làm tốn chi phí lưu trữ và giảm hiệu năng I/O.',
      },
      {
        myth: 'Đo độ trễ trung bình (Average Latency) là đủ để đánh giá tốc độ hệ thống.',
        reality:
          'Giá trị trung bình che giấu trải nghiệm tệ của nhóm người dùng chậm nhất; luôn phải theo dõi p95 và p99 bằng Histogram.',
      },
      {
        myth: 'OpenTelemetry là một hệ thống lưu trữ và vẽ biểu đồ thay thế Grafana.',
        reality:
          'OpenTelemetry là bộ chuẩn và SDK/Collector để thu thập và xuất dữ liệu; bạn vẫn cần các backend như Prometheus, Tempo, Jaeger và Grafana để lưu trữ và hiển thị.',
      },
    ],
    diagram: {
      title: 'Pipeline Observability với OpenTelemetry (Metrics, Traces, Logs)',
      nodes: [
        { id: 'app', label: 'Microservices + OTel SDK', desc: 'Auto-instrument HTTP/DB/Kafka', layer: 'source' },
        { id: 'col', label: 'OTel Collector', desc: 'Batch, Tail-Sampling & Redact PII', layer: 'pipeline' },
        { id: 'prom', label: 'Prometheus / Mimir', desc: 'Lưu Time-Series Metrics', layer: 'backend' },
        { id: 'tempo', label: 'Tempo / Jaeger', desc: 'Lưu Distributed Traces', layer: 'backend' },
        { id: 'graf', label: 'Grafana & Alertmanager', desc: 'Dashboard SLO & PagerDuty', layer: 'ui' },
      ],
      flows: [
        ['app', 'col', 'OTLP gRPC'],
        ['col', 'prom', 'Metrics'],
        ['col', 'tempo', 'Spans'],
        ['prom', 'graf', 'PromQL / SLO'],
        ['tempo', 'graf', 'Trace Drilldown'],
      ],
    },
  },

  'backend:distributed-transaction': {
    mentalModel: {
      summary:
        'Trong kiến trúc Monolith, một giao dịch đi qua nhiều bảng được bảo vệ gọn gàng bằng ACID Transaction của một database duy nhất. Khi tách thành Microservices, mỗi dịch vụ sở hữu database riêng nên không thể dùng chung một local transaction. Giao thức Two-Phase Commit (2PC) cố gắng giữ tính nguyên tử phân tán bằng cách khóa tài nguyên trên mọi nút ở pha chuẩn bị (Prepare), nhưng lại dễ gây treo toàn hệ thống (blocking) nếu điều phối viên sập và làm giảm mạnh thông lượng. Vì vậy, hệ thống hiện đại dùng Saga Pattern: chia giao dịch lớn thành chuỗi các local transaction nối tiếp nhau, nếu một bước thất bại thì chạy các giao dịch bù trừ (Compensating Transactions) theo chiều ngược lại.',
      analogyTitle: 'Đặt vé máy bay, khách sạn và thuê xe tự lái',
      analogy:
        'Nếu dùng 2PC, bạn bắt hãng bay, khách sạn và công ty thuê xe cùng giữ chỗ cứng không cho ai khác đặt cho đến khi bạn chốt cả 3 (rất dễ kẹt nếu một bên phản hồi chậm). Với Saga, bạn đặt từng thứ một: đặt xong vé máy bay, rồi đặt khách sạn; nếu đến bước thuê xe bị hết xe, bạn chủ động gọi hủy khách sạn và hoàn vé máy bay (Compensating Transaction) để quay về trạng thái ban đầu.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thực thi Local Transaction đầu tiên kèm Outbox',
        detail:
          'Dịch vụ khởi tạo (ví dụ Order Service) lưu đơn hàng ở trạng thái PENDING vào database của mình và ghi sự kiện vào bảng Outbox trong cùng một ACID transaction.',
      },
      {
        step: 2,
        title: 'Điều phối chuỗi bước tiếp theo (Choreography hoặc Orchestration)',
        detail:
          'Với Choreography, mỗi dịch vụ tự lắng nghe sự kiện từ Broker rồi chạy bước của mình và phát sự kiện tiếp theo. Với Orchestration, một Saga Orchestrator trung tâm gửi lệnh (command) tuần tự tới Payment Service, Inventory Service và theo dõi trạng thái.',
      },
      {
        step: 3,
        title: 'Kích hoạt Compensating Transaction khi có lỗi',
        detail:
          'Nếu bước trừ kho thất bại vì hết hàng, Saga chạy ngược lại các giao dịch bù trừ (ví dụ hoàn tiền ở Payment Service và chuyển đơn hàng sang CANCELLED ở Order Service). Lưu ý rằng giao dịch bù trừ phải mang tính Idempotent.',
      },
      {
        step: 4,
        title: 'Xử lý tính nhất quán cuối cùng (Eventual Consistency)',
        detail:
          'Trong lúc Saga đang chạy, dữ liệu giữa các dịch vụ tạm thời chưa khớp (ví dụ tiền đã trừ nhưng đơn chưa xác nhận). Giao diện và các dịch vụ khác cần thiết kế trạng thái trung gian rõ ràng (PENDING, COMPENSATING) thay vì giả định mọi thứ xong tức thì.',
      },
    ],
    comparison: {
      title: 'So sánh 2PC, Saga Choreography và Saga Orchestration',
      headers: ['Tiêu chí', 'Two-Phase Commit (2PC)', 'Saga Choreography', 'Saga Orchestration'],
      rows: [
        [
          'Tính nhất quán',
          'Mạnh (Strong Consistency), khóa tài nguyên cho đến khi commit xong',
          'Cuối cùng (Eventual Consistency), không giữ khóa lâu',
          'Cuối cùng (Eventual Consistency), không giữ khóa lâu',
        ],
        [
          'Khả năng mở rộng',
          'Thấp, dễ nghẽn và treo (blocking) khi có nút lỗi',
          'Cao, các dịch vụ tách rời hoàn toàn',
          'Cao, dễ kiểm soát luồng phức tạp',
        ],
        [
          'Quản lý luồng lỗi',
          'Tự động rollback ở tầng DB/Coordinator',
          'Khó theo dõi khi chuỗi có quá nhiều dịch vụ phát sự kiện chéo nhau',
          'Rất rõ ràng vì Orchestrator giữ toàn bộ state machine và quy trình bù trừ',
        ],
        [
          'Phù hợp nhất',
          'Hệ thống nội bộ ít nút, cần ACID tuyệt đối và chịu được độ trễ cao',
          'Luồng đơn giản 2-3 dịch vụ',
          'Luồng nghiệp vụ phức tạp 4+ bước (đặt hàng, thanh toán, giao vận)',
        ],
      ],
    },
    whenToUse: [
      'Giao dịch nghiệp vụ trải dài qua nhiều Microservices có database độc lập nhau.',
      'Hệ thống cần thông lượng cao và không thể chấp nhận việc khóa bảng (table/row lock) kéo dài qua mạng.',
      'Chọn Orchestration khi quy trình có nhiều nhánh rẽ, điều kiện phức tạp và cần dễ dàng theo dõi trạng thái.',
    ],
    whenNotToUse: [
      'Các bảng dữ liệu nằm trong cùng một database quan hệ (hãy dùng ACID Transaction thông thường cho đơn giản và an toàn).',
      'Nghiệp vụ không thể bù trừ được về mặt vật lý hoặc pháp lý (ví dụ đã bắn tên lửa hoặc đã giải ngân không thể thu hồi tự động) mà không có bước xác nhận thủ công.',
      'Áp dụng Saga cho luồng chỉ đọc hoặc không yêu cầu đồng bộ trạng thái giữa các dịch vụ.',
    ],
    misconceptions: [
      {
        myth: 'Saga Pattern có thể rollback giống hệt như ROLLBACK trong SQL.',
        reality:
          'Saga không có tính Isolation (cô lập); các thay đổi trước đó đã commit thật và người khác có thể nhìn thấy. Compensating Transaction là một giao dịch mới để đảo ngược tác động, không phải xóa dấu vết.',
      },
      {
        myth: 'Choreography luôn tốt hơn Orchestration vì không có điểm tập trung.',
        reality:
          'Khi số lượng dịch vụ tăng lên, Choreography dễ tạo thành mạng nhện sự kiện (cyclic dependencies) rất khó debug và bảo trì.',
      },
      {
        myth: 'Giao dịch bù trừ không cần thiết kế Idempotent.',
        reality:
          'Do mạng có thể gửi lại lệnh bù trừ nhiều lần, nếu Compensating Transaction không Idempotent, bạn có thể hoàn tiền cho khách hàng hai lần.',
      },
    ],
    diagram: {
      title: 'Saga Choreography + Transactional Outbox Pattern',
      nodes: [
        { id: 'ord', label: 'Order Service + DB', desc: 'Lưu Order + Outbox cùng 1 TX', layer: 'service' },
        { id: 'cdc', label: 'Debezium CDC', desc: 'Đọc WAL đẩy sự kiện an toàn', layer: 'broker' },
        { id: 'pay', label: 'Payment Service', desc: 'Trừ tiền (Idempotent Key)', layer: 'saga' },
        { id: 'inv', label: 'Inventory Service', desc: 'Giữ kho hoặc báo hết hàng', layer: 'saga' },
        { id: 'comp', label: 'Compensating TX', desc: 'Hoàn tiền / Hủy đơn khi lỗi', layer: 'rollback' },
      ],
      flows: [
        ['ord', 'cdc', 'Outbox WAL'],
        ['cdc', 'pay', 'OrderCreated'],
        ['pay', 'inv', 'PaymentSucceeded'],
        ['inv', 'comp', 'OutOfStock -> Refund'],
      ],
    },
  },
};
