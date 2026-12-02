export default {
  'backend:distributed-cache': {
    mentalModel: {
      summary:
        'Distributed Cache là tầng lưu trữ dữ liệu tốc độ cao nằm trên RAM (như Redis hoặc Memcached) được phân tán qua nhiều node để giảm tải cho database chính và hạ latency xuống mức microsecond/millisecond. Bản chất của nó là đánh đổi tính nhất quán tức thời (strong consistency) và chi phí RAM đắt đỏ để lấy throughput cực lớn. Khi thiết kế distributed cache, bài toán cốt lõi không chỉ là lưu gì vào RAM, mà là xử lý cache invalidation, phân mảnh dữ liệu (consistent hashing) và bảo vệ database khỏi các cơn bão request khi cache gặp sự cố.',
      analogyTitle: 'Kệ sách tham khảo nhanh tại bàn thủ thư',
      analogy:
        'Thay vì mỗi lần độc giả hỏi lại phải đi xuống kho lưu trữ dưới tầng hầm (database) tìm kiếm mất 10 phút, thủ thư đặt sẵn những cuốn sách hay được mượn nhất ngay trên kệ bên cạnh bàn làm việc (cache). Khi kệ đầy, cuốn sách lâu không ai hỏi sẽ được cất đi để nhường chỗ cho cuốn mới (LRU eviction). Nếu một cuốn sách vừa có bản tái bản sửa lỗi ở kho mà trên kệ vẫn là bản cũ, độc giả sẽ đọc nhầm thông tin lỗi thời (stale data) nếu thủ thư không cập nhật kịp.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Định tuyến key bằng Consistent Hashing',
        detail:
          'Client hoặc proxy tính hash của key để xác định chính xác node cache nào đang giữ dữ liệu. Nhờ consistent hashing, khi thêm hoặc bớt một node cache, chỉ khoảng 1/N lượng key bị di chuyển thay vì xáo trộn toàn bộ cluster.'
      },
      {
        step: 2,
        title: 'Kiểm tra Cache Hit / Cache Miss (Cache-Aside)',
        detail:
          'Ứng dụng hỏi cache trước: nếu có dữ liệu (cache hit), trả về ngay lập tức. Nếu không có (cache miss), ứng dụng đọc từ database gốc, ghi ngược kết quả vào cache kèm TTL (Time-To-Live), rồi trả về cho người dùng.'
      },
      {
        step: 3,
        title: 'Ngăn chặn Cache Stampede (Thundering Herd)',
        detail:
          'Khi một hot key hết hạn đúng lúc có hàng nghìn request đồng thời, hệ thống dùng distributed lock (singleflight / mutex) để chỉ cho phép 1 request xuống database tái tạo cache, các request còn lại chờ hoặc đọc giá trị cũ tạm thời.'
      },
      {
        step: 4,
        title: 'Giải phóng bộ nhớ và đồng bộ ghi',
        detail:
          'Khi RAM chạm ngưỡng giới hạn, cache tự động loại bỏ key theo chính sách như LRU (Least Recently Used) hoặc LFU (Least Frequently Used). Với dữ liệu thay đổi, hệ thống áp dụng Write-Through, Write-Behind hoặc xóa cache (invalidate) sau khi commit DB.'
      }
    ],
    comparison: {
      title: 'So sánh các chiến lược ghi & đọc Cache phổ biến',
      headers: ['Tiêu chí', 'Cache-Aside (Lazy Loading)', 'Write-Through', 'Write-Behind (Write-Back)'],
      rows: [
        ['Cơ chế hoạt động', 'App đọc cache trước; miss thì đọc DB rồi nạp vào cache', 'App ghi vào cache, cache đồng bộ ghi thẳng xuống DB ngay lập tức', 'App ghi vào cache rồi trả về ngay; cache ghi bất đồng bộ xuống DB sau'],
        ['Độ trễ ghi (Write Latency)', 'Thấp (chỉ ghi DB, có thể xóa cache)', 'Cao hơn (phải chờ cả cache và DB cùng xong)', 'Rất thấp (chỉ ghi vào RAM)'],
        ['Rủi ro mất dữ liệu', 'Thấp (DB luôn là nguồn chuẩn)', 'Rất thấp (luôn đồng bộ với DB)', 'Cao nếu node cache sập trước khi flush xuống DB'],
        ['Trường hợp phù hợp', 'Đọc nhiều, dữ liệu ít thay đổi (profile, catalog)', 'Hệ thống cần dữ liệu cache và DB luôn khớp nhau', 'Ghi cực lớn như đếm view, like, telemetry']
      ]
    },
    whenToUse: [
      'Workload có tỷ lệ đọc/ghi chênh lệch lớn (read-heavy), ví dụ 90% đọc – 10% ghi.',
      'Database chính đang nghẽn CPU/IOPS bởi các truy vấn lặp đi lặp lại hoặc tính toán phức tạp.',
      'Cần lưu trữ trạng thái tạm thời tốc độ cao như session, rate limit counter, leaderboard.',
      'Cần giảm tail latency (p99) cho các API hướng người dùng cuối.'
    ],
    whenNotToUse: [
      'Dữ liệu thay đổi liên tục từng giây và yêu cầu độ chính xác tuyệt đối 100% (ví dụ số dư tài khoản ngân hàng).',
      'Tập dữ liệu quá lớn vượt xa ngân sách RAM và tỷ lệ cache hit thấp (dưới 20-30%).',
      'Hệ thống có lưu lượng nhỏ mà một database được đánh index tốt đã đáp ứng dư sức.',
      'Dữ liệu nhạy cảm không được phép lưu ở tầng trung gian thiếu mã hóa hoặc kiểm soát truy cập chặt.'
    ],
    misconceptions: [
      {
        myth: 'Cứ thêm Redis vào là hệ thống tự động nhanh hơn và chịu tải tốt hơn.',
        reality:
          'Nếu hit rate thấp hoặc thiết kế sai (như cache miss liên tục, hot key tập trung vào 1 shard, hay serialized object quá lớn), cache còn làm tăng network hop và độ trễ.'
      },
      {
        myth: 'Đặt TTL ngắn là đủ để giải quyết mọi vấn đề dữ liệu cũ (stale data).',
        reality:
          'Trong khoảng thời gian TTL chưa hết, người dùng vẫn thấy dữ liệu sai. Ngoài ra, nếu nhiều key đặt cùng một TTL sẽ gây ra hiện tượng hết hạn hàng loạt (cache avalanche) đánh sập DB.'
      },
      {
        myth: 'Distributed cache có thể thay thế hoàn toàn database.',
        reality:
          'Cache tối ưu cho tốc độ trên RAM chứ không phải độ bền vững (durability) hay truy vấn quan hệ phức tạp; mất điện hoặc eviction vẫn có thể làm mất dữ liệu nếu không có DB gốc.'
      }
    ]
  },

  'backend:resilience': {
    mentalModel: {
      summary:
        'Resilience (khả năng chống chịu lỗi) là tập hợp các cơ chế giúp hệ thống phân tán tiếp tục hoạt động ở mức chấp nhận được ngay cả khi một phần phụ thuộc bị chậm, lỗi hoặc sập hoàn toàn. Trong kiến trúc microservices, một dịch vụ phụ thuộc bị treo có thể làm cạn kiệt thread pool của dịch vụ gọi nó và gây ra hiệu ứng sụp đổ dây chuyền (cascading failure). Mục tiêu của resilience không phải là ngăn chặn mọi lỗi xảy ra—vì lỗi phần cứng và mạng là tất yếu—mà là cô lập vùng lỗi (blast radius), thất bại nhanh (fail fast) và tự phục hồi.',
      analogyTitle: 'Cầu dao điện và vách ngăn chống tràn trên tàu thủy',
      analogy:
        'Khi một thiết bị trong nhà bị chập điện, cầu dao (Circuit Breaker) sẽ tự động ngắt mạch ngay lập tức để không làm cháy toàn bộ hệ thống dây điện của cả tòa nhà. Tương tự, thân tàu thủy được chia thành nhiều khoang kín nước (Bulkhead): nếu một khoang bị thủng, nước chỉ tràn vào khoang đó chứ không thể nhấn chìm cả con tàu.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thiết lập Timeout chặt chẽ',
        detail:
          'Mọi lời gọi mạng (HTTP, gRPC, DB query) đều phải có connect timeout và read timeout rõ ràng để không bao giờ giữ thread hoặc connection vô thời hạn khi đầu bên kia bị treo.'
      },
      {
        step: 2,
        title: 'Retry thông minh với Exponential Backoff & Jitter',
        detail:
          'Khi gặp lỗi tạm thời (transient error như 503 hoặc timeout mạng), hệ thống thử lại với thời gian chờ tăng theo cấp số nhân (1s, 2s, 4s...) cộng thêm một khoảng ngẫu nhiên (jitter) để tránh các client đồng loạt dội request cùng lúc.'
      },
      {
        step: 3,
        title: 'Ngắt mạch bằng Circuit Breaker',
        detail:
          'Theo dõi tỷ lệ lỗi: khi lỗi vượt ngưỡng, Circuit Breaker chuyển từ Closed sang Open để chặn mọi request gọi sang dịch vụ đang hỏng và trả về fallback ngay lập tức. Sau một khoảng thời gian, nó chuyển sang Half-Open để thử vài request thăm dò xem dịch vụ đã hồi phục chưa.'
      },
      {
        step: 4,
        title: 'Cô lập tài nguyên bằng Bulkhead và Graceful Degradation',
        detail:
          'Chia nhỏ thread pool hoặc connection pool riêng cho từng dịch vụ phụ thuộc (Bulkhead) để một API chậm không chiếm hết tài nguyên của các API khác. Đồng thời chuẩn bị phương án dự phòng (fallback) như trả dữ liệu cache hoặc tắt bớt tính năng phụ (graceful degradation).'
      }
    ],
    comparison: {
      title: 'So sánh các mẫu hình chống chịu lỗi cốt lõi',
      headers: ['Tiêu chí', 'Timeout + Retry', 'Circuit Breaker', 'Bulkhead'],
      rows: [
        ['Mục tiêu chính', 'Xử lý lỗi mạng chập chờn tức thời', 'Ngăn gọi tiếp vào dịch vụ đã sập để tránh cascading failure', 'Cô lập tài nguyên (thread/connection) giữa các luồng'],
        ['Hành vi khi có lỗi', 'Chờ hết hạn rồi thử lại vài lần', 'Ngắt mạch ngay (fail fast) khi tỷ lệ lỗi vượt ngưỡng', 'Giới hạn số lượng request đồng thời vào một nhánh'],
        ['Rủi ro nếu dùng sai', 'Retry storm làm quá tải thêm dịch vụ đang yếu', 'Ngưỡng quá nhạy gây ngắt mạch nhầm khi traffic tăng nhẹ', 'Chia pool quá nhỏ gây lãng phí tài nguyên lúc bình thường']
      ]
    },
    whenToUse: [
      'Mọi hệ thống gọi API bên ngoài (thanh toán, gửi email, AI, đối tác thứ ba) hoặc giao tiếp giữa nhiều microservices.',
      'Các endpoint quan trọng cần đảm bảo trải nghiệm cốt lõi vẫn chạy dù tính năng phụ (ví dụ: gợi ý sản phẩm) bị lỗi.',
      'Hệ thống có lưu lượng biến động mạnh, dễ gặp tình trạng downstream bị chậm bất thường.',
      'Các tác vụ nền hoặc webhook cần cơ chế thử lại an toàn kết hợp với idempotency.'
    ],
    whenNotToUse: [
      'Không nên retry mù quáng các thao tác không có tính idempotent (như trừ tiền, tạo đơn hàng) nếu chưa có idempotency key.',
      'Không dùng retry cho các lỗi logic 4xx (400 Bad Request, 401 Unauthorized, 404 Not Found) vì thử lại vẫn sẽ thất bại.',
      'Tránh dựng Circuit Breaker quá phức tạp cho các lời gọi nội bộ trong cùng một process (in-memory).'
    ],
    misconceptions: [
      {
        myth: 'Cứ bật Retry lên là hệ thống sẽ ổn định hơn.',
        reality:
          'Nếu không có exponential backoff, jitter và giới hạn số lần thử, retry sẽ nhân gấp bội lượng traffic (retry storm) và giết chết dịch vụ đang cố gắng hồi phục.'
      },
      {
        myth: 'Circuit Breaker tự động sửa lỗi cho dịch vụ bị hỏng.',
        reality:
          'Circuit Breaker chỉ bảo vệ phía gọi (caller) khỏi bị treo và giúp phía bị gọi có thời gian thở; bản thân dịch vụ hỏng vẫn cần được scale, restart hoặc sửa bug.'
      },
      {
        myth: 'Timeout càng dài thì tỷ lệ thành công càng cao.',
        reality:
          'Timeout quá dài khiến thread và connection bị giữ chặt lâu hơn, làm cạn kiệt tài nguyên của server và kéo độ trễ toàn hệ thống lên cao.'
      }
    ]
  },

  'backend:consensus': {
    mentalModel: {
      summary:
        'Consensus (đồng thuận phân tán) là cơ chế giúp một nhóm các node độc lập thống nhất được một giá trị hoặc một thứ tự sự kiện duy nhất, ngay cả khi mạng bị trễ, mất gói tin hoặc một số node bị sập. Đây là nền tảng để xây dựng các hệ thống không có điểm lỗi đơn (Single Point of Failure) như etcd, ZooKeeper, CockroachDB hay Kafka controller. Trọng tâm của consensus là đảm bảo tính an toàn (safety: không bao giờ đồng ý hai giá trị trái ngược) và tính sống (liveness: hệ thống vẫn tiến lên được miễn là đa số node còn hoạt động).',
      analogyTitle: 'Hội đồng bỏ phiếu theo đa số (Quorum)',
      analogy:
        'Một hội đồng gồm 5 thành viên cần quyết định ai là chủ tịch mới. Chỉ khi có ít nhất 3 người (quorum = ⌊N/2⌋ + 1) cùng đồng ý một cái tên thì quyết định mới có hiệu lực. Nhờ quy tắc đa số, dù 2 thành viên bị ốm không đi họp (node crash), 3 người còn lại vẫn chốt được phương án thống nhất và không bao giờ có chuyện hai nhóm nhỏ tự bầu ra hai chủ tịch khác nhau.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Bầu chọn Leader (Leader Election)',
        detail:
          'Các node bắt đầu ở trạng thái Follower. Nếu không nhận được tín hiệu heartbeat từ Leader trong khoảng election timeout, một node chuyển sang Candidate, tăng số nhiệm kỳ (term) và xin phiếu bầu. Node nào nhận được phiếu từ đa số (quorum) sẽ trở thành Leader.'
      },
      {
        step: 2,
        title: 'Nhân bản Log (Log Replication)',
        detail:
          'Mọi yêu cầu ghi từ client đều đi qua Leader. Leader ghi lệnh vào log cục bộ (chưa commit) và gửi gói tin AppendEntries tới tất cả Follower để sao chép.'
      },
      {
        step: 3,
        title: 'Cam kết theo đa số (Commit on Quorum)',
        detail:
          'Khi Leader nhận được xác nhận đã ghi log thành công từ đa số node (tính cả chính nó), mục log đó được đánh dấu là committed. Leader áp dụng lệnh vào state machine và trả kết quả thành công cho client.'
      },
      {
        step: 4,
        title: 'Xử lý chia cắt mạng (Network Partition)',
        detail:
          'Nếu mạng bị chia đôi, chỉ phía nào giữ được đa số node (ví dụ 3/5) mới bầu được Leader mới và tiếp tục ghi. Phía thiểu số (2/5) không đủ quorum nên bị chặn ghi, loại bỏ hoàn toàn nguy cơ split-brain.'
      }
    ],
    comparison: {
      title: 'So sánh các thuật toán & hệ thống đồng thuận phổ biến',
      headers: ['Tiêu chí', 'Raft (etcd, Consul)', 'Paxos / Multi-Paxos', 'Zab (Apache ZooKeeper)'],
      rows: [
        ['Độ phức tạp thiết kế', 'Dễ hiểu, tách bạch rõ Leader Election và Log Replication', 'Khó hiểu và khó cài đặt đúng trong thực tế', 'Tương đối phức tạp, gắn chặt với mô hình primary-backup'],
        ['Khả năng chịu lỗi', 'Chịu được tối đa (N-1)/2 node lỗi (ví dụ 5 node chịu được 2)', 'Chịu được tối đa (N-1)/2 node lỗi', 'Chịu được tối đa (N-1)/2 node lỗi'],
        ['Thứ tự dữ liệu', 'Log tuần tự nghiêm ngặt từ Leader', 'Có thể commit ngoài thứ tự rồi sắp xếp lại', 'Đảm bảo thứ tự FIFO theo từng phiên làm việc']
      ]
    },
    whenToUse: [
      'Quản lý cấu hình tập trung, service discovery và distributed lock (ví dụ: etcd trong Kubernetes, Consul).',
      'Bầu chọn leader (leader election) cho các dịch vụ chỉ được phép có một thực thể chạy chính tại một thời điểm.',
      'Lưu trữ metadata quan trọng của hệ thống phân tán (như danh sách partition của Kafka hoặc shard map của DB).'
    ],
    whenNotToUse: [
      'Lưu trữ dữ liệu nghiệp vụ dung lượng lớn (hàng terabyte) hoặc cần throughput ghi cực cao vì mọi lệnh ghi đều phải qua 1 Leader và chờ quorum mạng.',
      'Hệ thống phân tán qua nhiều châu lục có độ trễ mạng cao, nơi chi phí round-trip để đạt quorum làm chậm toàn bộ hệ thống.',
      'Các bài toán chỉ cần eventual consistency như bộ đếm view, log sự kiện hoặc cache.'
    ],
    misconceptions: [
      {
        myth: 'Cluster càng nhiều node (ví dụ 9 hoặc 11 node) thì chạy càng nhanh và an toàn.',
        reality:
          'Số node càng nhiều thì quorum càng lớn, khiến Leader phải chờ nhiều phản hồi mạng hơn và làm giảm tốc độ ghi. Thực tế thường chỉ dùng 3 hoặc 5 node.'
      },
      {
        myth: 'Dùng cluster 2 node là đủ để vừa tiết kiệm vừa có High Availability.',
        reality:
          'Cluster 2 node có quorum là 2 (⌊2/2⌋ + 1 = 2). Nếu 1 node chết, hệ thống không còn đủ quorum và ngừng hoạt động hoàn toàn—tệ hơn cả chạy 1 node đơn.'
      },
      {
        myth: 'Consensus giải quyết được mọi lỗi phần mềm.',
        reality:
          'Các thuật toán như Raft/Paxos chỉ chống lại lỗi dừng (crash-stop) hoặc mất mạng, không chống lại lỗi Byzantine (node bị hack hoặc gửi dữ liệu giả mạo).'
      }
    ]
  },

  'backend:consistency-models': {
    mentalModel: {
      summary:
        'Consistency Models (các mô hình nhất quán) định nghĩa hợp đồng giữa hệ thống lưu trữ phân tán và lập trình viên về việc: khi một dữ liệu được ghi xong, các tiến trình đọc khác sẽ nhìn thấy giá trị mới đó vào lúc nào và theo thứ tự nào. Theo định lý CAP và PACELC, khi có chia cắt mạng (Partition) hoặc ngay cả lúc mạng bình thường, hệ thống luôn phải đánh đổi giữa độ trễ (Latency) và mức độ nhất quán (Consistency). Hiểu rõ các mô hình nhất quán giúp bạn chọn đúng mức độ bảo vệ cho từng loại dữ liệu thay vì mặc định đòi hỏi strong consistency ở mọi nơi.',
      analogyTitle: 'Bảng thông báo chung cư và tin đồn truyền miệng',
      analogy:
        'Linearizability giống như một bảng thông báo điện tử đặt ở sảnh chung cư: ngay khoảnh khắc ban quản lý bấm cập nhật giờ cúp nước, bất kỳ cư dân nào nhìn lên bảng cũng thấy ngay thông báo mới nhất. Ngược lại, Eventual Consistency giống như việc thông báo truyền miệng giữa các tầng: người ở tầng 1 biết ngay, người ở tầng 10 có thể mất vài phút mới nghe được, nhưng cuối cùng cả chung cư đều nắm được cùng một thông tin.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Strong Consistency (Linearizability)',
        detail:
          'Mọi thao tác đọc đều đảm bảo trả về giá trị của lần ghi thành công gần nhất theo thời gian thực. Hệ thống phải đồng bộ dữ liệu tới quorum hoặc khóa ghi trước khi xác nhận, dẫn đến độ trễ cao hơn.'
      },
      {
        step: 2,
        title: 'Sequential & Causal Consistency',
        detail:
          'Causal Consistency đảm bảo các sự kiện có quan hệ nhân quả (ví dụ: câu trả lời luôn xuất hiện sau câu hỏi) được mọi node nhìn thấy đúng thứ tự, trong khi các sự kiện độc lập có thể thấy khác thứ tự.'
      },
      {
        step: 3,
        title: 'Read-Your-Writes & Monotonic Reads',
        detail:
          'Đây là các đảm bảo cấp phiên (session guarantees): người dùng sau khi vừa cập nhật hồ sơ cá nhân chắc chắn sẽ thấy thay đổi của chính mình (Read-Your-Writes) và không bao giờ bị nhảy lùi về dữ liệu cũ hơn ở lần tải trang sau (Monotonic Reads).'
      },
      {
        step: 4,
        title: 'Eventual Consistency',
        detail:
          'Hệ thống cho phép ghi nhận thành công ngay tại một replica rồi nhân bản bất đồng bộ sang các node khác. Nếu không có ghi mới, sau một khoảng thời gian (thường tính bằng mili-giây hoặc giây), mọi bản sao sẽ hội tụ về cùng một giá trị.'
      }
    ],
    comparison: {
      title: 'So sánh các mô hình nhất quán dữ liệu',
      headers: ['Tiêu chí', 'Strong (Linearizability)', 'Causal Consistency', 'Eventual Consistency'],
      rows: [
        ['Độ tươi mới của dữ liệu đọc', 'Luôn đọc được bản ghi mới nhất', 'Đúng thứ tự nhân quả; dữ liệu không liên quan có thể trễ', 'Có thể đọc phải dữ liệu cũ (stale) trong thời gian ngắn'],
        ['Độ trễ (Latency)', 'Cao (phải chờ đồng bộ quorum)', 'Trung bình', 'Rất thấp (đọc/ghi tại node gần nhất)'],
        ['Tính sẵn sàng khi mất mạng', 'Thấp hơn (phía thiểu số bị từ chối phục vụ)', 'Cao', 'Rất cao (luôn nhận đọc/ghi)'],
        ['Ví dụ ứng dụng', 'Số dư ngân hàng, tồn kho cuối cùng, đặt vé', 'Bình luận mạng xã hội, chat theo chuỗi', 'Lượt xem video, DNS, giỏ hàng phân tán']
      ]
    },
    whenToUse: [
      'Chọn Strong Consistency cho giao dịch tài chính, trừ tồn kho, cấp phát mã duy nhất hoặc phân quyền bảo mật.',
      'Chọn Read-Your-Writes (ví dụ: sticky session hoặc đọc từ primary sau khi ghi) cho các thao tác người dùng tự sửa thông tin của chính họ.',
      'Chọn Eventual Consistency cho hệ thống phân tích, đếm lượt tương tác, feed mạng xã hội hoặc dữ liệu phân tán toàn cầu cần tốc độ phản hồi tức thì.'
    ],
    whenNotToUse: [
      'Không dùng Eventual Consistency cho các ràng buộc duy nhất (unique constraint) hoặc kiểm tra số dư không âm vì dễ gây race condition và double-spending.',
      'Không ép toàn bộ hệ thống phải dùng Strong Consistency nếu chỉ có 5% dữ liệu thực sự cần, vì sẽ làm giảm thông lượng và tăng chi phí hạ tầng.'
    ],
    misconceptions: [
      {
        myth: 'Eventual Consistency có nghĩa là dữ liệu có thể bị sai vĩnh viễn hoặc mất luôn.',
        reality:
          'Nó chỉ có nghĩa là các bản sao cần thời gian để đồng bộ; khi hết cập nhật, mọi node đều hội tụ về cùng một trạng thái chuẩn.'
      },
      {
        myth: 'Dùng một database SQL có Read Replica là mặc nhiên có Strong Consistency.',
        reality:
          'Nếu ứng dụng đọc từ Read Replica được nhân bản bất đồng bộ (async replication), người dùng vẫn gặp replication lag và đọc phải dữ liệu cũ như thường.'
      },
      {
        myth: 'CAP theorem bắt buộc hệ thống phải chọn hoặc C hoặc A mọi lúc.',
        reality:
          'CAP chỉ phát biểu về tình huống khi có lỗi chia cắt mạng (Partition). Lúc mạng bình thường, hệ thống vẫn có thể vừa nhất quán vừa sẵn sàng.'
      }
    ]
  },

  'backend:nosql-olap-databases': {
    mentalModel: {
      summary:
        'Không có một loại database nào tối ưu cho mọi bài toán: NoSQL (Key-Value, Document, Wide-Column) được sinh ra để mở rộng ngang (horizontal scaling) và đạt tốc độ đọc/ghi cực cao theo từng record, còn OLAP (Online Analytical Processing) được thiết kế để quét và tổng hợp hàng tỷ dòng dữ liệu phục vụ báo cáo phân tích. Sự khác biệt cốt lõi nằm ở cách tổ chức dữ liệu trên đĩa: hệ thống giao dịch (OLTP/NoSQL) lưu theo dòng hoặc theo key để lấy nhanh một bản ghi, còn OLAP lưu theo cột (columnar storage) để chỉ đọc đúng những cột cần tính toán và nén dữ liệu cực tốt.',
      analogyTitle: 'Quầy thu ngân siêu thị và phòng thống kê cuối tháng',
      analogy:
        'OLTP/NoSQL giống như quầy thu ngân: cần quét mã vạch và lưu hóa đơn của từng khách hàng thật nhanh trong tích tắc. Ngược lại, OLAP giống như phòng kế toán cuối tháng: họ không quan tâm khách hàng A mua gì cụ thể, mà cần cộng tổng doanh thu của cột "Sữa tươi" trên toàn bộ 10 triệu hóa đơn để lập báo cáo xu hướng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'NoSQL: Sharding và cấu trúc LSM-Tree',
        detail:
          'Các hệ thống như Cassandra hay DynamoDB băm Partition Key để chia đều dữ liệu ra nhiều node. Khi ghi, dữ liệu được đẩy vào MemTable trên RAM và Append-only Log trên đĩa (LSM-Tree), giúp tốc độ ghi tuần tự cực nhanh mà không cần tìm kiếm ngẫu nhiên.'
      },
      {
        step: 2,
        title: 'OLAP: Lưu trữ dạng cột (Columnar Storage)',
        detail:
          'Các hệ thống như ClickHouse, BigQuery hay Snowflake lưu giá trị của cùng một cột nằm liền kề nhau trên đĩa. Khi truy vấn `SELECT SUM(price)`, hệ thống chỉ đọc đúng cột `price` và bỏ qua hoàn toàn hàng chục cột khác.'
      },
      {
        step: 3,
        title: 'Nén dữ liệu và thực thi Vectorized',
        detail:
          'Vì các giá trị trong cùng một cột có cùng kiểu dữ liệu và thường lặp lại, OLAP nén dữ liệu hiệu quả gấp 5-10 lần. CPU xử lý hàng loạt giá trị cùng lúc (vectorized execution) thay vì lặp từng dòng một.'
      },
      {
        step: 4,
        title: 'Tách luồng dữ liệu qua ETL / CDC',
        detail:
          'Dữ liệu giao dịch từ OLTP/NoSQL được đồng bộ định kỳ hoặc theo thời gian thực (qua Change Data Capture như Debezium + Kafka) sang kho OLAP để các truy vấn phân tích nặng không làm chậm ứng dụng chính.'
      }
    ],
    comparison: {
      title: 'So sánh RDBMS (OLTP), NoSQL và OLAP',
      headers: ['Tiêu chí', 'RDBMS / OLTP (Postgres, MySQL)', 'NoSQL (DynamoDB, Cassandra, MongoDB)', 'OLAP (ClickHouse, BigQuery)'],
      rows: [
        ['Mô hình lưu trữ', 'Theo dòng (Row-oriented), B-Tree', 'Key-Value, Document, Wide-Column (thường LSM-Tree)', 'Theo cột (Column-oriented)'],
        ['Truy vấn điển hình', 'CRUD theo ID, JOIN nhiều bảng, transaction ACID', 'Đọc/ghi cực nhanh theo Partition Key, ít JOIN', 'Tổng hợp (SUM, COUNT, GROUP BY) trên hàng tỷ dòng'],
        ['Khả năng mở rộng', 'Mạnh theo chiều dọc; sharding phức tạp', 'Mở rộng ngang (scale-out) tự nhiên rất tốt', 'Mở rộng ngang cho lưu trữ và tính toán song song'],
        ['Tần suất ghi lẻ (Update/Delete)', 'Tối ưu rất tốt', 'Tối ưu tốt (đặc biệt Insert/Append)', 'Kém; ưu tiên ghi theo lô lớn (batch insert)']
      ]
    },
    whenToUse: [
      'Dùng NoSQL khi dữ liệu có cấu trúc linh hoạt, cần scale ghi cực lớn (IoT, log, giỏ hàng, feed) và mẫu truy vấn đã biết trước theo key.',
      'Dùng OLAP khi cần chạy dashboard BI, phân tích hành vi người dùng, tính toán chỉ số kinh doanh trên tập dữ liệu lịch sử khổng lồ.',
      'Dùng RDBMS (OLTP) làm mặc định cho phần lớn dữ liệu nghiệp vụ cần quan hệ chặt chẽ và transaction ACID.'
    ],
    whenNotToUse: [
      'Không dùng OLAP để phục vụ các truy vấn cập nhật từng dòng liên tục (như sửa thông tin user hoặc trừ tồn kho).',
      'Không chọn NoSQL chỉ vì "nghe nói nhanh hơn" khi dữ liệu có nhiều quan hệ phức tạp cần JOIN và transaction nhiều bảng.',
      'Không chạy các câu lệnh `GROUP BY` quét toàn bảng lên database OLTP đang phục vụ khách hàng.'
    ],
    misconceptions: [
      {
        myth: 'NoSQL có nghĩa là hoàn toàn không có schema (schemaless) nên muốn lưu gì cũng được.',
        reality:
          'Dữ liệu vẫn luôn có cấu trúc ngầm định; nếu không kiểm soát schema ở tầng ứng dụng, dữ liệu sẽ nhanh chóng trở nên hỗn loạn và cực kỳ khó bảo trì.'
      },
      {
        myth: 'OLAP có thể thay thế hoàn toàn OLTP để tiết kiệm chi phí vận hành một database.',
        reality:
          'OLAP xử lý rất tệ các thao tác update/delete từng bản ghi nhỏ lẻ và không tối ưu cho độ trễ mili-giây của giao dịch đơn lẻ.'
      },
      {
        myth: 'Chuyển sang NoSQL là tự động giải quyết được mọi vấn đề hiệu năng.',
        reality:
          'Nếu thiết kế Partition Key sai (gây hot partition) hoặc truy vấn không theo key đã định sẵn, NoSQL có thể chậm hơn cả SQL thông thường.'
      }
    ]
  },

  'backend:object-storage-cdn-media-pipeline': {
    mentalModel: {
      summary:
        'Object Storage (như AWS S3, Cloudflare R2) là nơi lưu trữ dữ liệu phi cấu trúc (ảnh, video, file PDF, backup) dưới dạng các đối tượng bất biến với độ bền vững cực cao (99.999999999%) và chi phí rẻ, nhưng không tối ưu cho độ trễ thấp trực tiếp tới người dùng toàn cầu. Để phân phối nội dung nhanh chóng, hệ thống kết hợp với CDN (Content Delivery Network) nhằm cache file tại các máy chủ biên (Edge) gần người dùng nhất, cùng với Media Pipeline để xử lý bất đồng bộ (nén ảnh, chuyển mã video) trước khi đưa vào sử dụng.',
      analogyTitle: 'Kho tổng ngoại thành, xưởng đóng gói và chuỗi cửa hàng tiện lợi',
      analogy:
        'Object Storage giống như kho tổng khổng lồ ở ngoại thành chứa mọi loại hàng hóa giá rẻ và an toàn. Khi có hàng mới nhập về, xưởng đóng gói (Media Pipeline) sẽ cắt gọt, đóng hộp nhiều kích cỡ (thumbnail, HD, 4K). Sau đó, chuỗi cửa hàng tiện lợi (CDN Edge) đặt ngay ở từng khu phố sẽ giữ sẵn các món hàng bán chạy để khách hàng ghé mua chỉ mất vài giây thay vì phải chạy ra tận kho tổng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Upload trực tiếp qua Presigned URL',
        detail:
          'Thay vì đẩy file nặng đi qua server backend (gây nghẽn băng thông và RAM), backend tạo một Presigned URL có thời hạn ngắn. Client dùng URL này để upload file trực tiếp lên Object Storage.'
      },
      {
        step: 2,
        title: 'Kích hoạt xử lý bất đồng bộ (Media Pipeline)',
        detail:
          'Ngay khi file tải lên hoàn tất, Object Storage bắn sự kiện (qua webhook hoặc message queue) để worker nền lấy file về: kiểm tra virus, cắt nhiều kích thước ảnh (WebP/AVIF) hoặc transcode video sang HLS/DASH.'
      },
      {
        step: 3,
        title: 'Phân phối và cache tại Edge (CDN)',
        detail:
          'Người dùng tải media qua tên miền của CDN. Nếu Edge server gần nhất chưa có file (cache miss), nó kéo file từ Object Storage (Origin), lưu bản sao kèm header `Cache-Control` rồi trả về cho người dùng.'
      },
      {
        step: 4,
        title: 'Vô hiệu hóa cache (Cache Invalidation / Versioning)',
        detail:
          'Vì file media thường được cache rất lâu trên CDN và trình duyệt, khi cập nhật ảnh mới, hệ thống đổi tên file theo hash nội dung (ví dụ `avatar-v2.webp`) thay vì ghi đè tên cũ để tránh người dùng thấy ảnh cũ.'
      }
    ],
    comparison: {
      title: 'So sánh các phương án lưu trữ và phân phối Media',
      headers: ['Tiêu chí', 'Lưu trực tiếp trên đĩa Server / DB', 'Object Storage (S3, R2)', 'Object Storage + CDN'],
      rows: [
        ['Khả năng mở rộng dung lượng', 'Hạn chế theo ổ cứng server, khó scale', 'Gần như vô hạn, trả tiền theo dung lượng dùng', 'Gần như vô hạn'],
        ['Tốc độ tải toàn cầu', 'Chậm nếu người dùng ở xa server gốc', 'Trung bình (phụ thuộc vị trí bucket)', 'Rất nhanh nhờ các Edge server gần người dùng'],
        ['Tải lên server Backend', 'Rất cao (tốn RAM, CPU, băng thông)', 'Thấp nếu dùng Presigned URL', 'Rất thấp (CDN gánh phần lớn traffic đọc)'],
        ['Độ bền dữ liệu (Durability)', 'Rủi ro mất dữ liệu nếu hỏng ổ cứng', 'Cực cao (nhân bản nhiều zone)', 'Cực cao']
      ]
    },
    whenToUse: [
      'Mọi ứng dụng cho phép người dùng tải lên ảnh đại diện, tài liệu, video hoặc cần phân phối tài nguyên tĩnh (JS, CSS, font).',
      'Hệ thống có người dùng phân bố ở nhiều quốc gia hoặc khu vực địa lý khác nhau.',
      'Cần tối ưu chi phí băng thông (egress) và giảm tải cho server ứng dụng chính.'
    ],
    whenNotToUse: [
      'Không dùng Object Storage cho dữ liệu cần sửa đổi từng byte tại chỗ (random write) như file cơ sở dữ liệu SQLite.',
      'Không đưa các file riêng tư, nhạy cảm lên CDN công cộng mà không có cơ chế ký URL (Signed URL / Signed Cookie) hoặc kiểm tra quyền truy cập.',
      'Hệ thống nội bộ cực nhỏ chỉ có vài người dùng trong cùng một mạng LAN có thể không cần tới CDN.'
    ],
    misconceptions: [
      {
        myth: 'Lưu ảnh dưới dạng BLOB trong database SQL sẽ giúp quản lý dễ và đồng bộ hơn.',
        reality:
          'Lưu file lớn vào DB làm phình to kích thước backup, tốn RAM buffer pool và làm chậm toàn bộ hệ thống database.'
      },
      {
        myth: 'Upload file qua API backend rồi backend đẩy lên S3 là cách chuẩn.',
        reality:
          'Cách này khiến file phải đi qua mạng 2 lần và chiếm giữ worker/RAM của backend; chuẩn thực tế là dùng Presigned URL để client đẩy thẳng lên Object Storage.'
      },
      {
        myth: 'CDN chỉ dùng để tăng tốc cho file tĩnh như ảnh và CSS.',
        reality:
          'CDN hiện đại còn hỗ trợ cache API response động, chạy Edge Functions, chống DDoS và tối ưu kết nối TLS.'
      }
    ]
  }
};
