export default {
  'backend:url-shortener': {
    mentalModel: {
      summary:
        'URL Shortener về bản chất là một bảng ánh xạ phân tán (distributed key-value map) biến đổi một chuỗi URL dài thành một mã định danh ngắn (short code) duy nhất và thực hiện chuyển hướng HTTP cực nhanh. Hệ thống có tỷ lệ đọc/ghi (read-to-write ratio) rất lệch, thường từ 100:1 đến 1000:1, nên tối ưu độ trễ đọc qua cache là ưu tiên hàng đầu. Thách thức cốt lõi không nằm ở việc rút gọn chuỗi, mà ở khả năng sinh mã không trùng lặp ở quy mô hàng tỷ bản ghi và chịu tải hàng trăm nghìn request chuyển hướng mỗi giây. Việc chọn giữa 301 (Permanent) và 302 (Temporary) quyết định trực tiếp khả năng thu thập dữ liệu phân tích (analytics) và tải lên server gốc.',
      analogyTitle: 'Bàn tiếp tân đánh số tủ gửi đồ siêu thị',
      analogy:
        'Hãy tưởng tượng bạn gửi một chiếc balo lớn (URL dài) tại quầy giữ đồ và nhận lại một chiếc thẻ nhựa nhỏ có số "A42" (short code). Khi quay lại lấy đồ, nhân viên chỉ cần nhìn số A42 để tra nhanh vị trí tủ chứa balo mà không cần nhớ kích thước hay màu sắc balo. Bảng ghi sổ tại quầy là Database, còn bảng nhớ nhanh các số hay lấy nhất đặt ngay trước mặt nhân viên chính là Redis Cache.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Sinh mã định danh duy nhất (ID Generation)',
        detail:
          'Khi nhận yêu cầu tạo link mới, hệ thống cần một ID số nguyên 64-bit duy nhất (qua Snowflake, Auto-increment DB shard, hoặc Key Generation Service - KGS cấp phát trước). Không nên chỉ băm MD5/SHA-256 rồi cắt ngắn vì sẽ phát sinh xung đột (collision) và phải truy vấn DB để kiểm tra lặp.'
      },
      {
        step: 2,
        title: 'Mã hóa Base62 để rút gọn độ dài',
        detail:
          'Số nguyên ID được chuyển sang hệ cơ số 62 (gồm a-z, A-Z, 0-9). Với 7 ký tự Base62, hệ thống có 62^7 ≈ 3.5 nghìn tỷ tổ hợp, đủ dùng cho hàng chục năm với lưu lượng khổng lồ mà vẫn giữ URL ngắn gọn, thân thiện với người dùng.'
      },
      {
        step: 3,
        title: 'Lưu trữ bền vững và đẩy vào Cache',
        detail:
          'Cặp (short_code, long_url, user_id, expires_at) được ghi vào cơ sở dữ liệu (NoSQL như DynamoDB/Cassandra hoặc SQL sharded theo short_code). Đồng thời, các link mới hoặc link hot được ghi vào Redis/Memcached với chính sách LRU để phục vụ đọc nhanh.'
      },
      {
        step: 4,
        title: 'Xử lý chuyển hướng (Redirect) và đếm lượt click',
        detail:
          'Khi người dùng truy cập short_code, API tìm trong Redis trước; nếu cache miss mới đọc DB và nạp lại cache. Server trả về HTTP 301 (browser tự cache, giảm tải server nhưng mất thống kê) hoặc 302 (browser luôn hỏi lại server, tiện theo dõi analytics). Sự kiện click được đẩy bất đồng bộ vào Kafka để xử lý thống kê sau, tránh làm chậm luồng redirect.'
      }
    ],
    comparison: {
      title: 'So sánh chiến lược sinh Short Code',
      headers: ['Tiêu chí', 'Base62 từ ID tăng dần / Snowflake', 'Hash (MD5/SHA256) + Cắt chuỗi', 'Key Generation Service (KGS)'],
      rows: [
        ['Xung đột (Collision)', 'Không bao giờ xảy ra nếu ID duy nhất', 'Có thể xảy ra, phải kiểm tra DB', 'Không xảy ra (key được phát độc quyền)'],
        ['Độ trễ khi ghi', 'Rất thấp (chỉ tính toán CPU)', 'Trung bình (tốn thêm round-trip check DB)', 'Rất thấp (lấy key sẵn từ bộ nhớ)'],
        ['Tính bảo mật / Dự đoán', 'Dễ đoán thứ tự nếu dùng ID tăng dần', 'Khó đoán hơn nhờ tính ngẫu nhiên của hash', 'Khó đoán nếu xáo trộn danh sách key trước'],
        ['Độ phức tạp vận hành', 'Thấp đến trung bình', 'Thấp', 'Cao (cần đồng bộ giữa các KGS node)']
      ]
    },
    whenToUse: [
      'Cần chia sẻ liên kết trên nền tảng giới hạn ký tự (SMS, mạng xã hội) hoặc in ấn trên QR code.',
      'Cần theo dõi, đo lường lưu lượng truy cập (analytics), nguồn giới thiệu (referrer) và vị trí địa lý người click.',
      'Cần khả năng thay đổi URL đích phía sau mà không làm hỏng đường dẫn ngắn đã phát hành (dynamic links).'
    ],
    whenNotToUse: [
      'Hệ thống nội bộ không yêu cầu che giấu hoặc rút gọn đường dẫn vì sẽ thêm một hop mạng và điểm lỗi (Single Point of Failure nếu thiết kế kém).',
      'Khi SEO yêu cầu từ khóa mô tả rõ ràng ngay trên URL gốc để tăng độ tin cậy với người dùng.',
      'Các API backend-to-backend giao tiếp trực tiếp, nơi độ dài URL không quan trọng bằng tính minh bạch và không cần redirect.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng hàm băm MD5 rồi lấy 7 ký tự đầu là đủ.',
        reality:
          'Cắt ngắn hash làm tăng mạnh xác suất đụng độ (Birthday Paradox). Bạn vẫn phải query DB kiểm tra trùng và thêm salt để thử lại, gây tốn I/O không cần thiết.'
      },
      {
        myth: 'Luôn dùng HTTP 301 để tiết kiệm băng thông server.',
        reality:
          'HTTP 301 khiến trình duyệt cache vĩnh viễn kết quả redirect; bạn sẽ mất toàn bộ dữ liệu thống kê lượt click và không thể sửa URL đích nếu nhập sai.'
      },
      {
        myth: 'Cần dùng SQL có JOIN phức tạp để quản lý URL Shortener.',
        reality:
          'Dữ liệu ánh xạ key-value gần như không cần JOIN. NoSQL hoặc SQL sharded đơn giản theo khóa short_code sẽ cho khả năng mở rộng ngang tốt hơn nhiều.'
      }
    ],
    diagram: {
      title: 'Kiến trúc URL Shortener (1000:1 Read-Heavy)',
      nodes: [
        { id: 'cli', label: 'Client / Browser', desc: 'GET /:code hoặc POST /shorten', layer: 'client' },
        { id: 'api', label: 'Redirect API + KGS', desc: 'Sinh ID Base62 & trả 302', layer: 'app' },
        { id: 'redis', label: 'Redis Cache (LRU)', desc: 'Hit >95% link hot', layer: 'cache' },
        { id: 'db', label: 'NoSQL / Sharded DB', desc: 'Lưu (short_code, long_url)', layer: 'data' },
        { id: 'kafka', label: 'Kafka Analytics', desc: 'Đếm click bất đồng bộ', layer: 'async' },
      ],
      flows: [
        ['cli', 'api', 'GET /aB3x'],
        ['api', 'redis', 'Cache Lookup'],
        ['redis', 'db', 'Cache Miss'],
        ['api', 'kafka', 'Async Click Event'],
      ],
    },
  },

  'backend:chat-system': {
    mentalModel: {
      summary:
        'Hệ thống Chat thời gian thực là một đường ống truyền thông điệp hai chiều (bi-directional messaging pipeline) có độ trễ thấp, kết hợp giữa kết nối duy trì liên tục (WebSocket) và hàng đợi tin nhắn bền vững. Khác với HTTP truyền thống theo mô hình Request-Response, Chat server phải chủ động đẩy (push) dữ liệu tới thiết bị nhận ngay khi có tin nhắn mới. Thách thức lớn nhất nằm ở việc quản lý hàng triệu kết nối TCP đồng thời, đồng bộ trạng thái đọc/nhận (delivery receipts) trên nhiều thiết bị của cùng một người dùng, và xử lý tin nhắn nhóm (group fan-out) mà không làm nghẽn hệ thống.',
      analogyTitle: 'Tổng đài bưu điện có ống chuyển thư trực tiếp tới từng bàn',
      analogy:
        'Thay vì bạn phải liên tục chạy ra hòm thư hỏi "có thư mới không" (HTTP Polling), mỗi người dùng lắp một đường ống khí nén nối thẳng tới tổng đài (WebSocket). Khi A gửi thư cho B, nhân viên tổng đài (Chat Server) tra sổ xem B đang nối vào ống nào (Service Discovery / Redis Session) để thổi thư sang ngay lập tức. Nếu B đang tắt máy, thư được cất vào kho lưu trữ (Database) và báo đẩy qua chuông điện thoại (Push Notification).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thiết lập kết nối liên tục (Persistent Connection)',
        detail:
          'Client mở kết nối WebSocket tới một Chat Server thông qua Load Balancer (hỗ trợ sticky session hoặc Layer 4). Server lưu ánh xạ (user_id -> server_id, socket_id) vào Redis để các service khác biết người dùng đang trực tuyến ở đâu.'
      },
      {
        step: 2,
        title: 'Gửi tin nhắn và cấp phát thứ tự (Sequencing)',
        detail:
          'Người gửi đẩy tin nhắn qua WebSocket kèm client_msg_id (để chống gửi trùng - idempotency). Server gán một message_id tăng dần theo thời gian (Snowflake ID) để đảm bảo thứ tự hiển thị nhất quán trên mọi thiết bị.'
      },
      {
        step: 3,
        title: 'Lưu trữ bền vững và định tuyến (Routing)',
        detail:
          'Tin nhắn được ghi vào cơ sở dữ liệu tối ưu cho ghi nhanh và đọc theo dải thời gian (như Cassandra hoặc HBase) đồng thời đẩy vào Message Queue (Kafka). Worker đọc từ Kafka để tìm Chat Server đang giữ kết nối của người nhận và chuyển tiếp tin nhắn.'
      },
      {
        step: 4,
        title: 'Xử lý ngoại tuyến và đồng bộ đa thiết bị',
        detail:
          'Nếu người nhận offline, hệ thống chuyển sang Push Notification (APNs/FCM). Khi người dùng mở lại app, client gửi last_synced_message_id để kéo toàn bộ tin nhắn bị lỡ về và đồng bộ trạng thái "Đã nhận / Đã xem".'
      }
    ],
    comparison: {
      title: 'So sánh các giao thức truyền tin thời gian thực',
      headers: ['Tiêu chí', 'Short Polling', 'Long Polling', 'WebSocket'],
      rows: [
        ['Hướng giao tiếp', 'Một chiều (Client hỏi liên tục)', 'Một chiều (Server giữ kết nối chờ)', 'Hai chiều toàn phần (Full-duplex)'],
        ['Độ trễ tin nhắn', 'Cao (phụ thuộc chu kỳ poll)', 'Thấp', 'Cực thấp (gần như tức thì)'],
        ['Tiêu tốn tài nguyên', 'Rất cao (nhiều HTTP header thừa)', 'Trung bình (phải tạo lại kết nối)', 'Thấp trên mỗi tin nhắn (chỉ tốn RAM giữ socket)'],
        ['Phù hợp cho Chat', 'Không', 'Chỉ dùng làm fallback', 'Tiêu chuẩn bắt buộc']
      ]
    },
    whenToUse: [
      'Ứng dụng nhắn tin 1-1, chat nhóm, hỗ trợ khách hàng trực tuyến (Live Chat) cần phản hồi dưới 100ms.',
      'Các tính năng cộng tác thời gian thực như hiển thị trạng thái đang gõ (typing indicator), trạng thái online/offline.',
      'Hệ thống cần đồng bộ lịch sử hội thoại xuyên suốt nhiều thiết bị (điện thoại, web, desktop).'
    ],
    whenNotToUse: [
      'Hệ thống gửi thông báo một chiều từ server xuống client mà không cần client phản hồi qua cùng kênh (nên dùng SSE - Server-Sent Events cho nhẹ).',
      'Các tác vụ bất đồng bộ không đòi hỏi phản hồi tức thì như gửi email, xuất báo cáo định kỳ.',
      'Ứng dụng có lưu lượng cực thấp hoặc chỉ cần cập nhật dữ liệu mỗi vài phút một lần.'
    ],
    misconceptions: [
      {
        myth: 'Lưu toàn bộ tin nhắn chat vào một bảng SQL truyền thống là đủ.',
        reality:
          'Bảng tin nhắn tăng trưởng cực nhanh theo thời gian. Ở quy mô lớn, cần phân mảnh (sharding) theo conversation_id hoặc dùng NoSQL wide-column (Cassandra) để tối ưu truy vấn theo dải thời gian.'
      },
      {
        myth: 'Dùng thời gian hệ thống (timestamp) của client để sắp xếp thứ tự tin nhắn.',
        reality:
          'Đồng hồ trên thiết bị người dùng thường bị lệch hoặc cố tình chỉnh sai. Thứ tự tin nhắn phải do server quyết định bằng ID tăng dần hoặc sequence number.'
      },
      {
        myth: 'Trạng thái Online/Offline chỉ cần cập nhật mỗi khi user mở hoặc đóng app.',
        reality:
          'Mạng di động rất dễ rớt đột ngột mà không kịp gửi gói tin đóng kết nối. Hệ thống phải dùng cơ chế Heartbeat (ping/pong định kỳ) để phát hiện user thực sự mất kết nối.'
      }
    ],
    diagram: {
      title: 'Kiến trúc Chat Realtime (WebSocket + Presence)',
      nodes: [
        { id: 'ua', label: 'User A (WebSocket)', desc: 'Kết nối persistent TCP', layer: 'client' },
        { id: 'gw', label: 'Chat Gateway', desc: 'Giữ hàng trăm nghìn WS', layer: 'edge' },
        { id: 'svc', label: 'Message Router + Redis', desc: 'Pub/Sub & Presence Heartbeat', layer: 'core' },
        { id: 'db', label: 'Cassandra / ScyllaDB', desc: 'Lưu lịch sử theo (chat_id, msg_id)', layer: 'data' },
        { id: 'push', label: 'Push Worker (APNs/FCM)', desc: 'Gửi khi User B offline', layer: 'async' },
      ],
      flows: [
        ['ua', 'gw', 'Send Message'],
        ['gw', 'svc', 'Route & Check Online'],
        ['svc', 'db', 'Persist Message'],
        ['svc', 'push', 'If Offline'],
      ],
    },
  },

  'backend:news-feed': {
    mentalModel: {
      summary:
        'Hệ thống News Feed (như Facebook, X/Twitter) giải quyết bài toán tổng hợp và xếp hạng hàng triệu bài đăng mới từ những người bạn theo dõi thành một dòng thời gian cá nhân hóa. Kiến trúc cốt lõi xoay quanh sự đánh đổi giữa "Fan-out on Write" (đẩy sẵn bài viết vào hộp thư của từng người theo dõi ngay khi đăng) và "Fan-out on Read" (lúc người dùng mở app mới đi gom bài viết từ những người họ theo dõi). Để đạt độ trễ tải trang dưới 200ms, các hệ thống lớn thường kết hợp cả hai cách (Hybrid Fan-out) cùng với tầng Cache lưu sẵn danh sách ID bài viết.',
      analogyTitle: 'Báo giao tận nhà vs. Tự đi sạp báo nhặt tin',
      analogy:
        'Fan-out on Write giống như việc tòa soạn in báo và giao sẵn vào hòm thư từng hộ gia đình ngay trong đêm; sáng ra bạn chỉ việc mở hòm thư là đọc ngay (đọc cực nhanh, nhưng người nổi tiếng có hàng triệu độc giả sẽ làm tòa soạn quá tải khi phát báo). Fan-out on Read giống như bạn tự ra sạp báo nhặt từng tờ báo mình thích lúc rảnh (người viết không tốn công phát, nhưng bạn phải chờ gom báo hơi lâu).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đăng bài và lưu trữ gốc (Post Creation)',
        detail:
          'Người dùng đăng bài viết (text, ảnh/video lưu trên Object Storage + CDN). Post Service lưu nội dung vào Post DB và phát sự kiện "PostCreated" vào Message Queue (Kafka).'
      },
      {
        step: 2,
        title: 'Phân phối bài viết (Fan-out Service)',
        detail:
          'Fan-out Worker nhận sự kiện, truy vấn Social Graph Service để lấy danh sách follower. Với người dùng thường, worker đẩy post_id vào Feed Cache (Redis Sorted Set) của từng follower (Fan-out on Write). Với người nổi tiếng (celebrity có hàng triệu follower), hệ thống bỏ qua bước đẩy này để tránh nghẽn.'
      },
      {
        step: 3,
        title: 'Truy vấn và trộn Feed (Feed Generation)',
        detail:
          'Khi người dùng mở app, Feed Service đọc danh sách post_id đã dựng sẵn trong Redis của họ, đồng thời lấy thêm bài mới từ danh sách các celebrity mà họ đang theo dõi (Fan-out on Read) rồi trộn lại.'
      },
      {
        step: 4,
        title: 'Hydration và Xếp hạng (Ranking)',
        detail:
          'Từ danh sách post_id, hệ thống gọi batch tới Post Cache và User Cache để lấy đầy đủ nội dung, tên tác giả, số lượt thích (Hydration). Cuối cùng, mô hình Machine Learning chấm điểm và sắp xếp các bài viết hấp dẫn nhất lên đầu.'
      }
    ],
    comparison: {
      title: 'So sánh Fan-out on Write và Fan-out on Read',
      headers: ['Tiêu chí', 'Fan-out on Write (Push)', 'Fan-out on Read (Pull)', 'Hybrid (Kết hợp)'],
      rows: [
        ['Tốc độ đọc Feed', 'Cực nhanh (O(1) đọc từ Redis)', 'Chậm (phải query nhiều nguồn và merge)', 'Nhanh (tối ưu cho đa số user)'],
        ['Chi phí lúc đăng bài', 'Cao nếu tác giả có nhiều follower', 'Thấp (chỉ ghi 1 bản ghi)', 'Cân bằng (bỏ qua push cho celebrity)'],
        ['Lãng phí tài nguyên', 'Cao (đẩy cho cả user không bao giờ online)', 'Thấp (chỉ tính khi user thực sự đọc)', 'Trung bình (có thể lọc user inactive)'],
        ['Độ phức tạp triển khai', 'Trung bình', 'Thấp', 'Cao']
      ]
    },
    whenToUse: [
      'Mạng xã hội, diễn đàn, nền tảng chia sẻ nội dung nơi người dùng theo dõi lẫn nhau và cần tải bảng tin tức thì.',
      'Hệ thống có tỷ lệ đọc cao hơn rất nhiều so với tỷ lệ đăng bài mới.',
      'Cần tích hợp thuật toán gợi ý và xếp hạng cá nhân hóa dựa trên hành vi người dùng.'
    ],
    whenNotToUse: [
      'Trang tin tức tĩnh hoặc blog cá nhân mà mọi người dùng đều thấy cùng một danh sách bài viết giống nhau (chỉ cần CDN/Page Cache).',
      'Hệ thống chỉ có vài nghìn người dùng với lượng bài đăng ít (một câu query SQL có index là đủ, không cần Fan-out phức tạp).',
      'Ứng dụng tìm kiếm thuần túy theo từ khóa (nên dùng Search Engine như Elasticsearch).'
    ],
    misconceptions: [
      {
        myth: 'Lưu toàn bộ nội dung bài viết (text, ảnh) vào Feed Cache của từng follower.',
        reality:
          'Làm vậy sẽ tốn bộ nhớ RAM khổng lồ và khó cập nhật khi tác giả sửa bài. Feed Cache chỉ nên lưu danh sách post_id (và timestamp), nội dung chi tiết sẽ được hydrate sau.'
      },
      {
        myth: 'Fan-out on Write luôn tốt hơn Fan-out on Read.',
        reality:
          'Nếu một ngôi sao có 50 triệu follower đăng bài, Fan-out on Write sẽ tạo ra 50 triệu lượt ghi Redis cùng lúc (Hotkey/Thundering Herd problem), làm sập hệ thống.'
      },
      {
        myth: 'News Feed chỉ đơn giản là sắp xếp theo thời gian mới nhất (chronological).',
        reality:
          'Sắp xếp thuần theo thời gian dễ khiến user bỏ lỡ nội dung hay khi theo dõi quá nhiều người; các hệ thống hiện đại đều dùng tầng Ranking để chấm điểm tương tác.'
      }
    ],
    diagram: {
      title: 'Hybrid Fan-out News Feed (Push + Pull)',
      nodes: [
        { id: 'post', label: 'Post Service', desc: 'Tạo bài viết mới', layer: 'write' },
        { id: 'fan', label: 'Fan-out Worker', desc: 'Push cho user thường', layer: 'async' },
        { id: 'cache', label: 'Redis Feed Cache', desc: 'Danh sách post_id của follower', layer: 'cache' },
        { id: 'celeb', label: 'Celebrity Store', desc: 'Pull lúc đọc cho >100K followers', layer: 'cache' },
        { id: 'rank', label: 'Feed Aggregator & Rank', desc: 'Gộp Push + Pull & Hydrate', layer: 'read' },
      ],
      flows: [
        ['post', 'fan', 'Publish Post'],
        ['fan', 'cache', 'Push <100K Followers'],
        ['post', 'celeb', 'Celebrity Post'],
        ['cache', 'rank', 'Merge Feeds'],
        ['celeb', 'rank', 'Pull On Read'],
      ],
    },
  },

  'backend:video-streaming': {
    mentalModel: {
      summary:
        'Hệ thống Video Streaming (như YouTube, Netflix) không truyền tải một file video khổng lồ nguyên khối mà băm nhỏ video thành hàng nghìn đoạn ngắn (segments, thường dài 2-10 giây) ở nhiều độ phân giải khác nhau. Nhờ công nghệ Adaptive Bitrate Streaming (HLS/DASH), trình phát video tự động đo tốc độ mạng của người xem theo từng giây để chọn tải đoạn video có chất lượng phù hợp nhất, giúp phát mượt mà không bị giật lag. Gánh nặng băng thông được đẩy hoàn toàn ra mạng lưới phân phối nội dung (CDN) đặt gần người dùng thay vì đi qua server gốc.',
      analogyTitle: 'Băng chuyền sushi nhiều kích cỡ đĩa',
      analogy:
        'Thay vì bê nguyên một con cá ngừ khổng lồ ra bàn (tải cả file MP4 4GB mới xem được), đầu bếp cắt sẵn thành từng miếng nhỏ (video segments) với nhiều mức giá/kích cỡ (360p, 720p, 4K). Nếu bạn ăn nhanh và đường truyền rộng (mạng Wi-Fi mạnh), băng chuyền đưa đĩa lớn 4K; nếu mạng bỗng nhiên chậm lại, băng chuyền lập tức đổi sang đĩa nhỏ 480p để bạn không bị ngắt quãng bữa ăn.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Tải lên phân mảnh (Chunked Upload)',
        detail:
          'Video gốc có dung lượng lớn được chia thành nhiều phần nhỏ để upload song song lên Object Storage (như AWS S3). Nếu rớt mạng giữa chừng, client chỉ cần upload lại phần bị lỗi thay vì gửi lại từ đầu.'
      },
      {
        step: 2,
        title: 'Chuyển mã bất đồng bộ (Transcoding Pipeline)',
        detail:
          'Upload hoàn tất kích hoạt hàng đợi chuyển mã. Các worker (dùng FFmpeg) tách video thành nhiều đoạn 2-6 giây và nén sang nhiều độ phân giải (360p, 720p, 1080p, 4K) cùng các codec tối ưu (H.264, VP9, AV1).'
      },
      {
        step: 3,
        title: 'Tạo file chỉ mục (Manifest File)',
        detail:
          'Hệ thống sinh ra file manifest (.m3u8 cho HLS hoặc .mpd cho DASH) đóng vai trò như bản đồ, liệt kê đường dẫn của tất cả các đoạn video theo từng mức chất lượng và thứ tự thời gian.'
      },
      {
        step: 4,
        title: 'Phân phối qua CDN và Adaptive Bitrate',
        detail:
          'Các đoạn video được đẩy ra CDN Edge Servers gần người dùng. Khi xem, trình phát tải file manifest trước, sau đó tự động đánh giá băng thông để chuyển đổi linh hoạt giữa các mức chất lượng ở mỗi đoạn tiếp theo.'
      }
    ],
    comparison: {
      title: 'So sánh các giao thức truyền tải Video',
      headers: ['Tiêu chí', 'Progressive Download (MP4)', 'HLS (HTTP Live Streaming)', 'MPEG-DASH'],
      rows: [
        ['Chuyển đổi chất lượng (ABR)', 'Không (chỉ có 1 chất lượng cố định)', 'Có (tự động theo băng thông)', 'Có (tự động theo băng thông)'],
        ['Hỗ trợ trình duyệt/thiết bị', 'Mọi nơi', 'Rất rộng (chuẩn mặc định trên iOS/Safari)', 'Rộng trên Android/Web (trừ Safari gốc)'],
        ['Độ trễ', 'Phải tải nhiều mới tua được', 'Trung bình (6-15s cho live, có Low-Latency HLS)', 'Trung bình (tương đương HLS)'],
        ['Đi qua tường lửa/CDN', 'Dễ (dùng HTTP thường)', 'Rất dễ (dùng HTTP thường)', 'Rất dễ (dùng HTTP thường)']
      ]
    },
    whenToUse: [
      'Nền tảng xem phim, học trực tuyến (e-learning), mạng xã hội video có người dùng với tốc độ mạng đa dạng.',
      'Cần bảo vệ bản quyền nội dung (DRM) và kiểm soát chi phí băng thông bằng cách không tải trước toàn bộ video nếu người dùng tắt sớm.',
      'Phát trực tiếp (Live Streaming) tới hàng trăm nghìn người xem đồng thời qua CDN.'
    ],
    whenNotToUse: [
      'Video ngắn vài giây hoặc ảnh động (GIF/WebM) dùng làm nền trang web (chỉ cần file MP4/WebM nén nhẹ qua CDN).',
      'Ứng dụng gọi video 1-1 hoặc họp trực tuyến cần độ trễ cực thấp dưới 300ms (phải dùng WebRTC thay vì HLS/DASH).',
      'Hệ thống lưu trữ file nội bộ chỉ cho phép tải về máy chứ không xem trực tuyến.'
    ],
    misconceptions: [
      {
        myth: 'Backend API server sẽ đọc file video từ ổ cứng rồi stream trực tiếp cho người dùng.',
        reality:
          'Làm vậy sẽ làm nghẽn cổ chai băng thông của API server ngay lập tức. Toàn bộ luồng byte video phải đi trực tiếp từ CDN Edge Server tới thiết bị người dùng.'
      },
      {
        myth: 'Chỉ cần chuyển mã video sang một chuẩn 1080p là đủ cho mọi người.',
        reality:
          'Người dùng 3G/4G yếu sẽ bị đứng hình liên tục nếu ép xem 1080p. Bắt buộc phải có nhiều mức bitrate (ABR) để giữ trải nghiệm mượt mà.'
      },
      {
        myth: 'Chuyển mã video có thể làm đồng bộ ngay trong lúc người dùng đang chờ HTTP response.',
        reality:
          'Transcoding rất tốn CPU và mất nhiều phút đến hàng giờ với video dài. Quá trình này bắt buộc phải chạy bất đồng bộ qua hàng đợi công việc (Job Queue).'
      }
    ],
    diagram: {
      title: 'Pipeline Upload, Transcode & HLS/DASH Streaming',
      nodes: [
        { id: 'up', label: 'Creator Upload (S3)', desc: 'Multipart Upload trực tiếp', layer: 'ingest' },
        { id: 'dag', label: 'Transcode Workers', desc: 'Tách chunk 4K/1080p/720p/360p', layer: 'process' },
        { id: 'cdn', label: 'Edge CDN', desc: 'Cache các segment .ts/.m4s', layer: 'delivery' },
        { id: 'ply', label: 'ABR Video Player', desc: 'Tự đổi bitrate theo băng thông', layer: 'client' },
      ],
      flows: [
        ['up', 'dag', 'S3 Event -> Queue'],
        ['dag', 'cdn', 'HLS Manifest + Segments'],
        ['cdn', 'ply', 'Adaptive Bitrate'],
      ],
    },
  },

  'backend:ride-hailing': {
    mentalModel: {
      summary:
        'Hệ thống Gọi xe công nghệ (như Grab, Uber) là một hệ thống quản lý trạng thái không gian-thời gian (spatio-temporal) thời gian thực. Cốt lõi của nó là khả năng lập chỉ mục vị trí địa lý (Geospatial Indexing) để tìm kiếm tài xế gần nhất trong bán kính vài km trong tích tắc, kết hợp với máy trạng thái (State Machine) chặt chẽ để điều phối cuốc xe. Thách thức lớn nhất là xử lý hàng trăm nghìn bản cập nhật tọa độ GPS mỗi giây (write-heavy) và đảm bảo một cuốc xe chỉ được giao cho đúng một tài xế duy nhất (tránh race condition).',
      analogyTitle: 'Bản đồ chia ô bàn cờ điều phối taxi',
      analogy:
        'Thay vì đo khoảng cách từ bạn tới từng chiếc xe trên cả thành phố (quá chậm), trung tâm điều phối chia bản đồ thành một lưới các ô lục giác nhỏ (như Geohash hoặc Uber H3). Mỗi tài xế chạy tới đâu sẽ báo "tôi đang ở ô số 15". Khi bạn đặt xe ở ô số 15, hệ thống chỉ cần nhìn ngay vào ô 15 và các ô hàng xóm xung quanh để chọn ra xe gần nhất và khóa chiếc xe đó lại cho riêng bạn.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Cập nhật vị trí liên tục (Location Ingestion)',
        detail:
          'Ứng dụng tài xế gửi tọa độ (lat, lng) mỗi 3-5 giây qua kết nối dài hạn. Location Service chuyển đổi tọa độ thành mã vùng không gian (Geohash / S2 / H3) và cập nhật vào bộ nhớ tốc độ cao (Redis Geo hoặc In-memory store) với thời gian hết hạn (TTL) ngắn.'
      },
      {
        step: 2,
        title: 'Tìm kiếm tài xế lân cận (Spatial Search)',
        detail:
          'Khi khách đặt xe, Dispatch Service quy đổi vị trí đón thành mã ô lưới và truy vấn các ô lân cận để lấy danh sách tài xế đang rảnh (status = AVAILABLE) trong bán kính cho phép.'
      },
      {
        step: 3,
        title: 'Tính toán ETA và Khớp lệnh (Matching & Locking)',
        detail:
          'Hệ thống lọc và xếp hạng tài xế dựa trên thời gian di chuyển thực tế (ETA - Estimated Time of Arrival) qua đường bộ. Khi chọn được tài xế, hệ thống dùng Distributed Lock (khóa phân tán trên Redis) để đánh dấu tài xế sang trạng thái PENDING, tránh việc hai khách cùng đặt trúng một xe.'
      },
      {
        step: 4,
        title: 'Điều phối trạng thái cuốc xe (Trip State Machine)',
        detail:
          'Yêu cầu được đẩy tới tài xế; nếu từ chối hoặc hết giờ, khóa được nhả ra và chuyển sang tài xế tiếp theo. Khi tài xế nhận cuốc, toàn bộ hành trình (ACCEPTED -> ARRIVED -> IN_PROGRESS -> COMPLETED) được quản lý bằng State Machine và lưu vết vào Trip DB để tính tiền.'
      }
    ],
    comparison: {
      title: 'So sánh các kỹ thuật lập chỉ mục địa lý (Geospatial Indexing)',
      headers: ['Tiêu chí', 'Geohash (Redis Geo)', 'QuadTree', 'H3 (Hexagonal Grid)'],
      rows: [
        ['Hình dạng ô lưới', 'Hình chữ nhật', 'Hình vuông (chia 4 đệ quy)', 'Hình lục giác đều'],
        ['Độ đồng đều khoảng cách', 'Kém ở gần cực và góc ô', 'Trung bình', 'Rất tốt (khoảng cách tới 6 ô lân cận bằng nhau)'],
        ['Tốc độ cập nhật vị trí', 'Cực nhanh (O(1) / O(log N) trên Redis)', 'Chậm hơn nếu cây thay đổi cấu trúc liên tục', 'Nhanh (tính toán toán học thuần túy)'],
        ['Ứng dụng thực tế', 'Tìm kiếm lân cận cơ bản', 'Dữ liệu tĩnh (nhà hàng, điểm POI)', 'Điều phối xe, tính giá tăng cường (surge pricing)']
      ]
    },
    whenToUse: [
      'Ứng dụng gọi xe, giao đồ ăn, giao hàng tức thời cần kết nối cung-cầu theo vị trí địa lý thời gian thực.',
      'Hệ thống theo dõi đội xe (fleet tracking) với tần suất cập nhật tọa độ liên tục.',
      'Cần tính toán giá động (dynamic/surge pricing) dựa trên mật độ cung cầu tại từng khu vực địa lý.'
    ],
    whenNotToUse: [
      'Tìm kiếm địa điểm tĩnh ít thay đổi như danh sách cửa hàng, cây ATM (nên dùng PostGIS hoặc Elasticsearch Geo-point cho đơn giản).',
      'Hệ thống đặt lịch hẹn trước theo ngày/giờ mà không phụ thuộc vào vị trí di chuyển tức thời của đối tác.',
      'Ứng dụng quy mô nhỏ vài chục xe trong một khu vực cố định (truy vấn SQL tính khoảng cách Haversine là đủ).'
    ],
    misconceptions: [
      {
        myth: 'Tính khoảng cách đường chim bay (Euclidean/Haversine) là đủ để chọn tài xế gần nhất.',
        reality:
          'Một tài xế cách bạn 200m nhưng nằm bên kia sông hoặc bị chắn bởi đường một chiều có thể mất 15 phút để tới. Hệ thống phải dùng thuật toán tìm đường thực tế (Routing/ETA).'
      },
      {
        myth: 'Lưu mọi tọa độ GPS mỗi 3 giây của hàng triệu tài xế trực tiếp vào ổ cứng Database chính.',
        reality:
          'Ghi trực tiếp vào SQL DB sẽ làm nghẽn I/O ngay lập tức. Vị trí hiện tại chỉ cần cập nhật ghi đè trên RAM/Redis; chỉ lưu lịch sử hành trình theo lô (batch) hoặc sau khi kết thúc cuốc.'
      },
      {
        myth: 'Gửi thông báo đặt xe cho 10 tài xế cùng lúc, ai bấm nhanh nhất thì được.',
        reality:
          'Cách làm (broadcast) này gây trải nghiệm tệ vì nhiều tài xế bấm nhận nhưng bị báo "đã có người khác nhận". Hệ thống chuẩn sẽ gửi tuần tự từng người hoặc khóa độc quyền trong vài giây.'
      }
    ],
    diagram: {
      title: 'Ride-Hailing: Geohash/H3 Matching & Trip State',
      nodes: [
        { id: 'drv', label: 'Driver App (GPS 4s)', desc: 'Cập nhật tọa độ liên tục', layer: 'ingest' },
        { id: 'geo', label: 'Location Index (H3/Redis)', desc: 'Tìm tài xế gần nhất O(1)', layer: 'geo' },
        { id: 'match', label: 'Dispatch & Lock', desc: 'Khóa tài xế tuần tự tránh race', layer: 'core' },
        { id: 'trip', label: 'Trip DB + Kafka', desc: 'Lưu trạng thái chuyến & thanh toán', layer: 'data' },
      ],
      flows: [
        ['drv', 'geo', 'Update Geo'],
        ['geo', 'match', 'Nearby Drivers'],
        ['match', 'trip', 'Confirm & Persist'],
      ],
    },
  }
};
