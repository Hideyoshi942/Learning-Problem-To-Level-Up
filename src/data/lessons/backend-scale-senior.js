export default {
  'backend:cqrs': {
    mentalModel: {
      summary:
        'CQRS (Command Query Responsibility Segregation) tách biệt hoàn toàn mô hình xử lý lệnh ghi (Command - làm thay đổi trạng thái) và mô hình truy vấn đọc (Query - chỉ trả về dữ liệu). Trong hệ thống CRUD truyền thống, một model duy nhất vừa phải gánh validation nghiệp vụ phức tạp khi ghi, vừa phải JOIN nhiều bảng để phục vụ giao diện đọc, dẫn đến xung đột thiết kế và nghẽn cổ chai. Khi tách đôi, phía Write có thể tối ưu cho tính toàn vẹn dữ liệu và transaction, còn phía Read có thể dùng dữ liệu đã được denormalize sẵn để truy vấn với tốc độ mili-giây. Sự tách biệt này cho phép hai nhánh scale độc lập về cả phần cứng lẫn công nghệ lưu trữ.',
      analogyTitle: 'Nhà hàng tách khu bếp và quầy trưng bày',
      analogy:
        'Hãy tưởng tượng một nhà hàng đông khách: khu bếp (Write Model) tập trung chế biến đúng công thức, đảm bảo vệ sinh và kiểm soát nguyên liệu tồn kho. Trong khi đó, quầy buffet/menu ảnh (Read Model) chỉ bày sẵn các món đã hoàn thiện để thực khách (Client) lấy ngay mà không cần đợi đầu bếp nấu lại từ đầu. Khi khách gọi món mới, đơn đi vào bếp; khi khách xem thực đơn, họ chỉ nhìn vào bảng trưng bày. Hai khu vực hoạt động độc lập nên lượng khách xem menu tăng gấp 100 lần cũng không làm chậm tay nghề đầu bếp.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Tiếp nhận Command hoặc Query ở tầng API',
        detail:
          'Request ghi (tạo đơn hàng, chuyển tiền) được định tuyến tới Command Handler, còn request đọc (lấy danh sách đơn, xem dashboard) đi tới Query Handler. Hai luồng này có DTO và validation riêng biệt.'
      },
      {
        step: 2,
        title: 'Xử lý Command và ghi vào Write Store',
        detail:
          'Command Handler kiểm tra business rules, thực thi domain logic và lưu trạng thái mới vào Write Database (thường là RDBMS chuẩn hóa hoặc Event Store) trong một transaction đảm bảo ACID.'
      },
      {
        step: 3,
        title: 'Phát sự kiện đồng bộ (Eventual Consistency)',
        detail:
          'Sau khi ghi thành công, hệ thống phát ra Domain Event (ví dụ: OrderCreated) qua message broker như Kafka hoặc RabbitMQ, hoặc dùng CDC (Debezium) đọc từ transaction log.'
      },
      {
        step: 4,
        title: 'Cập nhật Read Store qua Projection',
        detail:
          'Worker lắng nghe sự kiện và biến đổi dữ liệu thành dạng tối ưu cho việc đọc (denormalized views, pre-joined tables) rồi ghi vào Read Database như Elasticsearch, Redis hoặc Postgres Read Replica.'
      },
      {
        step: 5,
        title: 'Phục vụ Query với độ trễ cực thấp',
        detail:
          'Query Handler đọc trực tiếp từ Read Store mà không cần JOIN phức tạp hay chạm vào khóa (lock) của Write Store, trả về kết quả nhanh chóng.'
      }
    ],
    comparison: {
      title: 'CRUD truyền thống vs CQRS',
      headers: ['Tiêu chí', 'CRUD truyền thống', 'CQRS'],
      rows: [
        [
          'Mô hình dữ liệu',
          'Dùng chung một schema/model cho cả đọc và ghi',
          'Tách riêng Write Model (chuẩn hóa) và Read Model (phi chuẩn hóa)'
        ],
        [
          'Khả năng mở rộng',
          'Phải scale cả hệ thống khi chỉ một chiều đọc hoặc ghi tăng tải',
          'Scale độc lập Read Store và Write Store theo tỷ lệ tải thực tế'
        ],
        [
          'Tính nhất quán',
          'Strong consistency ngay lập tức sau khi ghi',
          'Thường là Eventual consistency giữa Write và Read Store'
        ],
        [
          'Độ phức tạp vận hành',
          'Thấp, dễ triển khai và debug',
          'Cao, cần quản lý message broker, projection và xử lý trễ đồng bộ'
        ]
      ]
    },
    whenToUse: [
      'Hệ thống có tỷ lệ đọc/ghi chênh lệch cực lớn (ví dụ 95% đọc, 5% ghi) như trang thương mại điện tử hoặc mạng xã hội.',
      'Truy vấn đọc cần tổng hợp dữ liệu phức tạp từ nhiều bảng hoặc nhiều microservice mà JOIN trực tiếp sẽ gây chậm.',
      'Nghiệp vụ ghi có business rules phức tạp (như tài chính, đặt vé) cần tách biệt khỏi các màn hình báo cáo thống kê.',
      'Cần kết hợp nhiều loại database: Postgres cho ghi an toàn và Elasticsearch cho tìm kiếm toàn văn.'
    ],
    whenNotToUse: [
      'Ứng dụng CRUD đơn giản, ít người dùng, nơi một database duy nhất vẫn đáp ứng tốt.',
      'Hệ thống yêu cầu dữ liệu vừa ghi xong phải hiển thị ngay lập tức trên mọi màn hình (strict strong consistency) mà không thể chấp nhận độ trễ vài trăm mili-giây.',
      'Đội ngũ kỹ thuật nhỏ, chưa có kinh nghiệm vận hành hệ thống phân tán và xử lý lỗi bất đồng bộ.'
    ],
    misconceptions: [
      {
        myth: 'Áp dụng CQRS thì bắt buộc phải dùng Event Sourcing.',
        reality:
          'CQRS chỉ là tách biệt đường đọc và đường ghi. Bạn hoàn toàn có thể dùng CQRS với Write DB là Postgres truyền thống và đồng bộ sang Read DB qua CDC hoặc sự kiện đơn giản mà không cần Event Sourcing.'
      },
      {
        myth: 'CQRS phải áp dụng cho toàn bộ hệ thống.',
        reality:
          'CQRS nên được áp dụng cục bộ cho từng Bounded Context hoặc module thực sự có nút thắt hiệu năng, thay vì áp đặt lên cả những màn hình admin đơn giản.'
      },
      {
        myth: 'CQRS luôn cần hai loại database khác nhau.',
        reality:
          'Hai mô hình đọc và ghi có thể nằm trên cùng một database vật lý (ví dụ hai bảng hoặc materialized view khác nhau), miễn là logic và model trong code được tách biệt.'
      }
    ],
    diagram: {
      title: 'Kiến trúc CQRS: Tách luồng Command (Write) & Query (Read)',
      nodes: [
        { id: 'cmd', label: 'Command API', desc: 'POST/PUT thay đổi trạng thái', layer: 'write' },
        { id: 'wdb', label: 'Write DB (Normalized)', desc: 'Đảm bảo ACID & Business Rules', layer: 'write' },
        { id: 'bus', label: 'Kafka / CDC Projection', desc: 'Phát Domain Event đồng bộ', layer: 'async' },
        { id: 'rdb', label: 'Read Store (ES / Redis)', desc: 'Denormalized View đọc <5ms', layer: 'read' },
        { id: 'qry', label: 'Query API', desc: 'GET không cần JOIN phức tạp', layer: 'read' },
      ],
      flows: [
        ['cmd', 'wdb', 'ACID Write'],
        ['wdb', 'bus', 'Domain Event'],
        ['bus', 'rdb', 'Update Projection'],
        ['qry', 'rdb', 'Fast Read'],
      ],
    },
  },

  'backend:service-discovery': {
    mentalModel: {
      summary:
        'Service Discovery là cơ chế giúp các dịch vụ trong hệ thống phân tán tự động tìm thấy địa chỉ mạng (IP và Port) của nhau mà không cần cấu hình cứng (hardcode). Trong môi trường cloud và container (như Kubernetes), các instance liên tục được tạo mới, tắt đi hoặc di chuyển sang node khác khi auto-scale, khiến địa chỉ IP thay đổi liên tục. Service Discovery giải quyết bài toán này bằng một danh bạ trung tâm (Service Registry) luôn cập nhật trạng thái sống/chết của từng instance theo thời gian thực. Nhờ đó, dịch vụ gọi chỉ cần biết tên logic (ví dụ `payment-service`) để kết nối chính xác tới các instance đang khỏe mạnh.',
      analogyTitle: 'Danh bạ điện thoại tự động cập nhật của tổng đài',
      analogy:
        'Hãy hình dung bạn muốn gọi cho bộ phận Hỗ trợ Khách hàng của một công ty lớn: bạn chỉ cần nhớ tên phòng ban chứ không thể nhớ số di động cá nhân của từng nhân viên đang trực. Khi nhân viên A tan ca và nhân viên B vào ca, tổng đài (Service Registry) tự động gạch tên A và thêm số của B vào danh sách trực. Khi bạn gọi tới tên phòng ban, hệ thống sẽ tự nối máy tới một nhân viên đang rảnh và khỏe mạnh.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đăng ký dịch vụ (Service Registration)',
        detail:
          'Khi một instance của service khởi động, nó (hoặc nền tảng như Kubernetes) gửi thông tin IP, Port và metadata lên Service Registry (Consul, Eureka, etcd).'
      },
      {
        step: 2,
        title: 'Kiểm tra sức khỏe (Health Check / Heartbeat)',
        detail:
          'Instance định kỳ gửi tín hiệu heartbeat hoặc Registry chủ động gọi endpoint `/health`. Nếu instance không phản hồi quá ngưỡng quy định, Registry sẽ đánh dấu nó là unhealthy và loại khỏi danh sách khả dụng.'
      },
      {
        step: 3,
        title: 'Truy vấn địa chỉ (Service Lookup)',
        detail:
          'Khi Service A muốn gọi Service B, nó hỏi Service Registry (hoặc đọc từ local cache được đồng bộ liên tục) để lấy danh sách các IP:Port đang hoạt động của Service B.'
      },
      {
        step: 4,
        title: 'Cân bằng tải và định tuyến (Load Balancing)',
        detail:
          'Tùy theo mô hình Client-side hay Server-side, request được phân phối đều (Round Robin, Least Connections) tới một instance cụ thể của Service B.'
      },
      {
        step: 5,
        title: 'Hủy đăng ký khi tắt (Deregistration)',
        detail:
          'Khi instance tắt có chủ đích (graceful shutdown), nó gửi thông báo hủy đăng ký lên Registry để ngừng nhận traffic mới trước khi đóng kết nối.'
      }
    ],
    comparison: {
      title: 'Client-side Discovery vs Server-side Discovery',
      headers: ['Tiêu chí', 'Client-side Discovery', 'Server-side Discovery'],
      rows: [
        [
          'Cách hoạt động',
          'Client tự hỏi Registry và tự chọn instance để gọi',
          'Client gọi qua Load Balancer/Router, thành phần này tự hỏi Registry'
        ],
        [
          'Số lượng network hop',
          'Ít hơn (gọi trực tiếp tới instance đích)',
          'Nhiều hơn 1 hop qua Load Balancer trung gian'
        ],
        [
          'Độ phức tạp ở Client',
          'Cao, mỗi ngôn ngữ/service cần tích hợp SDK discovery & load balancing',
          'Thấp, Client chỉ cần gọi một DNS name hoặc VIP duy nhất'
        ],
        [
          'Ví dụ phổ biến',
          'Netflix Eureka + Ribbon, gRPC client-side LB',
          'Kubernetes Service (kube-proxy), AWS ALB, Envoy/Nginx'
        ]
      ]
    },
    whenToUse: [
      'Kiến trúc Microservices chạy trên container hoặc VM có auto-scaling khiến IP thay đổi liên tục.',
      'Hệ thống có nhiều môi trường (dev, staging, prod) cần dịch vụ giao tiếp qua tên logic thống nhất.',
      'Cần tự động loại bỏ instance bị treo hoặc lỗi ra khỏi luồng traffic mà không cần can thiệp thủ công.'
    ],
    whenNotToUse: [
      'Hệ thống Monolith hoặc chỉ có 2-3 service cố định trên các server tĩnh, dùng DNS nội bộ hoặc file config là đủ.',
      'Hệ thống đã chạy hoàn toàn trong Kubernetes và chỉ giao tiếp nội bộ qua Kubernetes DNS (`service.namespace.svc.cluster.local`) thì không cần cài thêm Consul hay Eureka.'
    ],
    misconceptions: [
      {
        myth: 'Dùng DNS truyền thống là đủ làm Service Discovery cho mọi hệ thống.',
        reality:
          'DNS có cơ chế cache theo TTL ở nhiều tầng (OS, JVM, browser), nên khi một instance chết, client có thể vẫn giữ IP cũ và gọi lỗi trong nhiều phút.'
      },
      {
        myth: 'Service Registry bị sập thì toàn bộ hệ thống lập tức ngừng giao tiếp.',
        reality:
          'Hầu hết client hoặc load balancer đều cache danh sách instance cục bộ, nên hệ thống vẫn chạy được với danh sách hiện tại trong lúc Registry khôi phục, chỉ không cập nhật được node mới.'
      },
      {
        myth: 'Service Discovery chỉ dùng cho HTTP REST API.',
        reality:
          'Service Discovery hoạt động ở tầng mạng (IP:Port) nên dùng được cho mọi giao thức như gRPC, TCP thuần, database hoặc message broker.'
      }
    ]
  },

  'backend:db-replication': {
    mentalModel: {
      summary:
        'Database Replication là kỹ thuật sao chép dữ liệu liên tục từ một cơ sở dữ liệu chính (Primary/Leader) sang một hoặc nhiều cơ sở dữ liệu phụ (Replica/Follower). Mục tiêu cốt lõi của nó là tăng khả năng chịu lỗi (High Availability) khi máy chủ chính gặp sự cố và san tải đọc (Read Scaling) cho hệ thống có nhiều lượt truy vấn. Thay vì để mọi request đọc và ghi dồn vào một ổ đĩa duy nhất, Replication phân tán các câu lệnh SELECT sang các bản sao. Tuy nhiên, việc sao chép qua mạng luôn tồn tại độ trễ (replication lag), đòi hỏi kiến trúc sư phải cân nhắc kỹ giữa tính nhất quán và hiệu năng.',
      analogyTitle: 'Tổng biên tập và các bản in phân phối ở chi nhánh',
      analogy:
        'Hãy nghĩ về một tòa soạn báo: mọi bài viết mới hoặc chỉnh sửa (Write) đều phải qua bàn Tổng biên tập (Primary) để duyệt và ghi vào bản gốc. Sau đó, bản gốc được fax liên tục tới các chi nhánh địa phương (Replicas) để in phát cho độc giả (Read). Độc giả ở chi nhánh đọc báo rất nhanh mà không làm phiền Tổng biên tập, nhưng nếu tin vừa mới sửa 1 giây trước, chi nhánh có thể chưa kịp cập nhật.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Ghi dữ liệu vào Primary',
        detail:
          'Mọi thao tác INSERT, UPDATE, DELETE bắt buộc phải gửi tới Primary. Primary thực thi transaction và ghi lại toàn bộ thay đổi vào nhật ký tuần tự (WAL ở Postgres, Binlog ở MySQL).'
      },
      {
        step: 2,
        title: 'Truyền tải log thay đổi sang Replica',
        detail:
          'Các Replica kết nối tới Primary và liên tục kéo (hoặc nhận đẩy) luồng log thay đổi này qua mạng.'
      },
      {
        step: 3,
        title: 'Áp dụng thay đổi trên Replica',
        detail:
          'Replica đọc log nhận được và thực thi lại đúng các thay đổi đó lên dữ liệu cục bộ của mình để đồng bộ trạng thái với Primary.'
      },
      {
        step: 4,
        title: 'Phân tách luồng đọc và ghi ở tầng ứng dụng',
        detail:
          'Ứng dụng hoặc proxy (như PgBouncer, ProxySQL) định tuyến các câu lệnh ghi tới Primary và phân phối các câu lệnh chỉ đọc tới cụm Replica.'
      },
      {
        step: 5,
        title: 'Failover khi Primary gặp sự cố',
        detail:
          'Nếu Primary chết, hệ thống giám sát sẽ bầu chọn một Replica có dữ liệu mới nhất lên làm Primary mới và chuyển hướng toàn bộ traffic ghi sang đó.'
      }
    ],
    comparison: {
      title: 'Asynchronous vs Synchronous Replication',
      headers: ['Tiêu chí', 'Asynchronous (Bất đồng bộ)', 'Synchronous (Đồng bộ)'],
      rows: [
        [
          'Thời điểm trả về cho Client',
          'Ngay sau khi Primary ghi xong, không chờ Replica',
          'Chỉ trả về khi ít nhất một Replica xác nhận đã ghi xong'
        ],
        [
          'Độ trễ ghi (Write Latency)',
          'Thấp, không phụ thuộc tốc độ mạng tới Replica',
          'Cao hơn do phải chờ round-trip mạng từ Replica'
        ],
        [
          'Nguy cơ mất dữ liệu',
          'Có thể mất dữ liệu mới nhất nếu Primary chết trước khi kịp gửi log',
          'Không mất dữ liệu đã commit (Zero data loss)'
        ],
        [
          'Tính sẵn sàng khi Replica chết',
          'Primary vẫn nhận ghi bình thường',
          'Primary có thể bị treo ghi nếu không đủ số Replica đồng bộ'
        ]
      ]
    },
    whenToUse: [
      'Hệ thống có lượng đọc (READ) lớn hơn nhiều lần lượng ghi (WRITE), cần mở rộng năng lực truy vấn.',
      'Cần High Availability (HA) để tự động chuyển đổi (failover) khi máy chủ database chính hỏng phần cứng.',
      'Cần tách riêng các truy vấn nặng cho mục đích báo cáo, BI, analytics ra khỏi database phục vụ người dùng thật.'
    ],
    whenNotToUse: [
      'Nút thắt cổ chai của hệ thống nằm ở lượng GHI quá lớn (Write-heavy), vì Replication không giúp tăng tốc độ ghi (mọi bản sao đều phải ghi lại toàn bộ dữ liệu).',
      'Dung lượng dữ liệu vượt quá sức chứa ổ cứng của một máy chủ đơn lẻ (lúc này cần Sharding chứ không phải Replication).'
    ],
    misconceptions: [
      {
        myth: 'Replication có thể thay thế hoàn toàn việc Backup dữ liệu.',
        reality:
          'Nếu ai đó chạy nhầm lệnh `DROP TABLE` hoặc xóa nhầm dữ liệu trên Primary, lệnh xóa đó cũng được sao chép ngay lập tức sang mọi Replica. Bạn vẫn cần snapshot/backup định kỳ.'
      },
      {
        myth: 'Thêm nhiều Replica sẽ giúp tăng tốc độ ghi của hệ thống.',
        reality:
          'Replica chỉ giúp scale luồng đọc. Thậm chí quá nhiều Replica còn làm tăng tải mạng và CPU trên Primary để phục vụ việc gửi log.'
      },
      {
        myth: 'Đọc từ Replica luôn trả về dữ liệu mới nhất vừa ghi.',
        reality:
          'Với Async Replication, luôn có replication lag. Nếu user vừa cập nhật profile trên Primary rồi F5 đọc từ Replica, họ có thể thấy dữ liệu cũ (Read-your-own-writes issue).'
      }
    ],
    diagram: {
      title: 'Primary-Replica Replication & Xử lý Replication Lag',
      nodes: [
        { id: 'app', label: 'App / Router', desc: 'Tách Write -> Primary, Read -> Replica', layer: 'app' },
        { id: 'pri', label: 'Primary DB (Read/Write)', desc: 'Ghi WAL & phục vụ Read-your-writes', layer: 'primary' },
        { id: 'rep1', label: 'Read Replica 1', desc: 'Async WAL Streaming', layer: 'replica' },
        { id: 'rep2', label: 'Read Replica 2', desc: 'Phục vụ Analytics / Reporting', layer: 'replica' },
      ],
      flows: [
        ['app', 'pri', 'Writes + Fresh Reads'],
        ['pri', 'rep1', 'WAL Stream'],
        ['pri', 'rep2', 'WAL Stream'],
        ['app', 'rep1', 'Read-Heavy Queries'],
      ],
    },
  },

  'backend:sharding': {
    mentalModel: {
      summary:
        'Sharding (Horizontal Partitioning) là kỹ thuật chia nhỏ một cơ sở dữ liệu khổng lồ thành nhiều phần độc lập gọi là các Shard, và đặt chúng trên nhiều máy chủ vật lý khác nhau. Mỗi Shard chỉ lưu một tập con của dữ liệu (ví dụ: người dùng có ID từ 1 đến 1 triệu ở Shard 1, từ 1 triệu đến 2 triệu ở Shard 2) nhưng dùng chung một cấu trúc bảng. Khi một máy chủ đơn lẻ không thể chứa nổi hàng chục terabyte dữ liệu hoặc không chịu nổi hàng chục nghìn lệnh ghi mỗi giây, Sharding là giải pháp tất yếu để mở rộng theo chiều ngang (Scale-out). Đổi lại, việc truy vấn dữ liệu nằm rải rác trên nhiều máy sẽ trở nên phức tạp hơn rất nhiều.',
      analogyTitle: 'Chia tủ hồ sơ theo chữ cái đầu của họ tên',
      analogy:
        'Hãy tưởng tượng một thư viện có 10 triệu hồ sơ bệnh án: một tủ hồ sơ khổng lồ không thể đặt vừa một căn phòng và chỉ một thủ thư không thể phục vụ kịp. Thư viện quyết định chia ra 26 phòng nhỏ (Shards): phòng A chứa hồ sơ họ bắt đầu bằng chữ A, phòng B chứa chữ B... Mỗi phòng có thủ thư riêng nên tốc độ tìm và lưu hồ sơ tăng lên gấp 26 lần, nhưng nếu muốn đếm tổng số bệnh nhân trên 50 tuổi ở cả 26 phòng thì phải đi hỏi từng phòng rồi cộng lại.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chọn Shard Key',
        detail:
          'Xác định một cột (như `user_id`, `tenant_id`, `region`) làm tiêu chí phân chia dữ liệu. Shard Key quyết định dữ liệu sẽ nằm ở đâu và ảnh hưởng trực tiếp đến sự cân bằng tải.'
      },
      {
        step: 2,
        title: 'Áp dụng hàm định tuyến (Routing Strategy)',
        detail:
          'Sử dụng các chiến lược như Range-based (theo khoảng), Hash-based (`hash(key) % N`), hoặc Directory-based (tra bảng ánh xạ) để tính toán xem một bản ghi thuộc về Shard nào.'
      },
      {
        step: 3,
        title: 'Điều phối truy vấn qua Router/Proxy',
        detail:
          'Khi ứng dụng gửi câu lệnh SQL kèm Shard Key, tầng điều phối (ở code ứng dụng hoặc proxy như Vitess, Citus) gửi thẳng câu lệnh tới đúng Shard chứa dữ liệu đó.'
      },
      {
        step: 4,
        title: 'Xử lý truy vấn đa Shard (Scatter-Gather)',
        detail:
          'Nếu câu truy vấn không có Shard Key (ví dụ: tìm top 10 sản phẩm bán chạy toàn hệ thống), Router phải gửi truy vấn tới tất cả các Shard rồi gộp kết quả lại.'
      }
    ],
    comparison: {
      title: 'Replication vs Sharding',
      headers: ['Tiêu chí', 'Replication', 'Sharding'],
      rows: [
        [
          'Dữ liệu trên mỗi node',
          'Giống hệt nhau (mỗi node giữ 100% dữ liệu)',
          'Khác nhau (mỗi shard chỉ giữ một phần dữ liệu)'
        ],
        [
          'Mục tiêu chính',
          'Tăng khả năng đọc (Read scale) và High Availability',
          'Tăng khả năng ghi (Write scale) và dung lượng lưu trữ'
        ],
        [
          'Độ phức tạp truy vấn',
          'Thấp, JOIN và transaction hoạt động bình thường',
          'Cao, mất JOIN/Foreign Key xuyên shard, khó làm Distributed Transaction'
        ],
        [
          'Chi phí vận hành lại (Rebalancing)',
          'Thấp, chỉ cần thêm replica mới và sync lại',
          'Rất cao, phải di chuyển dữ liệu giữa các shard khi thêm máy'
        ]
      ]
    },
    whenToUse: [
      'Lượng ghi (Write throughput) vượt quá giới hạn IOPS/CPU của máy chủ database mạnh nhất hiện có.',
      'Kích thước dữ liệu quá lớn khiến index không còn nằm vừa trong RAM, làm chậm mọi truy vấn và việc backup/restore mất hàng ngày.',
      'Hệ thống đa khách hàng (Multi-tenant) quy mô lớn, có thể tách tự nhiên mỗi khách hàng lớn hoặc nhóm khách hàng vào từng Shard riêng.'
    ],
    whenNotToUse: [
      'Dữ liệu mới chỉ vài chục đến vài trăm GB; hãy tối ưu index, query, thêm cache hoặc nâng cấp phần cứng (Scale-up) trước.',
      'Ứng dụng cần thực hiện nhiều phép JOIN phức tạp và ACID transaction xuyên suốt nhiều bảng có quan hệ chéo nhau.',
      'Chưa có đội ngũ đủ mạnh để xử lý bài toán Resharding và giám sát phân tán.'
    ],
    misconceptions: [
      {
        myth: 'Hệ thống lớn là phải Sharding ngay từ ngày đầu tiên.',
        reality:
          'Sharding sớm là một dạng premature optimization gây tốn kém khổng lồ. Nhiều hệ thống phục vụ hàng triệu user vẫn chạy tốt trên một cụm Postgres với Read Replica và Redis cache.'
      },
      {
        myth: 'Chia Shard xong thì tải sẽ tự động đều nhau mãi mãi.',
        reality:
          'Nếu chọn Shard Key kém (ví dụ theo `created_at` hoặc `country`), một Shard có thể nhận 80% traffic (Hotspot / Celebrity problem) trong khi các Shard khác rảnh rỗi.'
      },
      {
        myth: 'Có thể dễ dàng JOIN hai bảng nằm ở hai Shard khác nhau.',
        reality:
          'Database không hỗ trợ JOIN trực tiếp qua mạng giữa các máy chủ vật lý độc lập với hiệu năng tốt; ứng dụng thường phải tự fetch và ghép dữ liệu ở tầng code hoặc dùng denormalization.'
      }
    ],
    diagram: {
      title: 'Horizontal Sharding theo Shard Key (Hash / Consistent)',
      nodes: [
        { id: 'cli', label: 'App / Shard Router', desc: 'Tính hash(shard_key) % N', layer: 'router' },
        { id: 's1', label: 'Shard 1 (user_id A-H)', desc: 'Primary + Replica riêng', layer: 'shard' },
        { id: 's2', label: 'Shard 2 (user_id I-P)', desc: 'Primary + Replica riêng', layer: 'shard' },
        { id: 's3', label: 'Shard 3 (user_id Q-Z)', desc: 'Primary + Replica riêng', layer: 'shard' },
      ],
      flows: [
        ['cli', 's1', 'Route Key A-H'],
        ['cli', 's2', 'Route Key I-P'],
        ['cli', 's3', 'Route Key Q-Z'],
      ],
    },
  },

  'backend:consistent-hashing': {
    mentalModel: {
      summary:
        'Consistent Hashing là một thuật toán phân phối dữ liệu lên vòng tròn băm (Hash Ring) sao cho khi thêm hoặc bớt máy chủ, chỉ một phần rất nhỏ dữ liệu cần phải di chuyển. Với phép chia lấy dư truyền thống `hash(key) % N`, chỉ cần thay đổi số lượng máy chủ `N` (từ 3 lên 4) là gần như toàn bộ dữ liệu bị đổi chỗ, gây ra bão cache miss hoặc quá tải mạng. Consistent Hashing giải quyết triệt để vấn đề này bằng cách đặt cả máy chủ và dữ liệu lên cùng một vòng tròn số học từ `0` đến `2^32 - 1`. Nhờ vậy, khi hệ thống co giãn quy mô, trung bình chỉ có `K / N` khóa bị ảnh hưởng.',
      analogyTitle: 'Vòng tròn đồng hồ và các trạm gác',
      analogy:
        'Hãy tưởng tượng một mặt đồng hồ 12 giờ (Hash Ring) có 3 bảo vệ đứng ở vị trí 12h, 4h và 8h. Quy tắc là: bất kỳ gói hàng nào rơi vào một vị trí trên mặt đồng hồ sẽ đi theo chiều kim đồng hồ để giao cho người bảo vệ đầu tiên nó gặp. Nếu người bảo vệ ở vị trí 4h xin nghỉ, chỉ những gói hàng từ 12h đến 4h phải đi tiếp tới người ở 8h; toàn bộ gói hàng của các khu vực khác vẫn giữ nguyên người phụ trách.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xây dựng vòng tròn băm (Hash Ring)',
        detail:
          'Tạo một không gian giá trị khép kín (thường từ `0` đến `2^32 - 1`) nối đầu với cuối thành một vòng tròn.'
      },
      {
        step: 2,
        title: 'Đặt các Node lên vòng tròn',
        detail:
          'Dùng hàm băm (như MurmurHash, MD5) băm IP hoặc tên của từng máy chủ (Node) để xác định vị trí của chúng trên vòng tròn.'
      },
      {
        step: 3,
        title: 'Ánh xạ dữ liệu (Key) tới Node',
        detail:
          'Băm Key của dữ liệu lên cùng vòng tròn đó, sau đó đi theo chiều kim đồng hồ; Node đầu tiên gặp phải chính là nơi lưu trữ Key này.'
      },
      {
        step: 4,
        title: 'Cân bằng tải bằng Virtual Nodes (Vnodes)',
        detail:
          'Để tránh việc phân bố không đều khi số lượng Node vật lý ít, mỗi Node thật được băm thành hàng trăm điểm ảo (Virtual Nodes) rải đều khắp vòng tròn.'
      },
      {
        step: 5,
        title: 'Thêm hoặc xóa Node',
        detail:
          'Khi thêm một Node mới, nó chỉ tiếp quản các Key nằm trong đoạn ngay trước nó theo chiều kim đồng hồ; các Node còn lại giữ nguyên dữ liệu.'
      }
    ],
    comparison: {
      title: 'Modulo Hashing (hash % N) vs Consistent Hashing',
      headers: ['Tiêu chí', 'Modulo Hashing (`hash % N`)', 'Consistent Hashing'],
      rows: [
        [
          'Tỷ lệ dữ liệu phải di chuyển khi thêm/bớt 1 node',
          'Rất lớn (~80-90% toàn bộ dữ liệu)',
          'Rất nhỏ (chỉ khoảng `1 / N` dữ liệu)'
        ],
        [
          'Độ đồng đều phân phối',
          'Khá đều nếu hàm băm tốt',
          'Rất đều nếu sử dụng Virtual Nodes (Vnodes)'
        ],
        [
          'Độ phức tạp cài đặt',
          'Cực kỳ đơn giản (1 dòng code)',
          'Trung bình, cần cấu trúc dữ liệu tìm kiếm nhị phân (TreeMap/Binary Search)'
        ],
        [
          'Khả năng gán trọng số phần cứng',
          'Khó, mọi node nhận tải ngang nhau',
          'Dễ dàng, máy mạnh hơn chỉ cần gán nhiều Virtual Nodes hơn'
        ]
      ]
    },
    whenToUse: [
      'Hệ thống Distributed Cache (như Redis Cluster, Memcached) nơi việc thêm/bớt node không được phép làm mất toàn bộ cache hiện tại.',
      'Các hệ thống lưu trữ phân tán (như Cassandra, DynamoDB) cần tự động phân chia và cân bằng dữ liệu giữa các node.',
      'Load Balancer cần Sticky Session hoặc định tuyến nhất quán dựa trên `user_id` hay `session_id`.'
    ],
    whenNotToUse: [
      'Số lượng máy chủ cố định, không bao giờ co giãn (auto-scale) và dữ liệu nhỏ.',
      'Cần định tuyến theo dải giá trị liên tục (Range Query) như tìm tất cả đơn hàng từ ngày A đến ngày B (vì Consistent Hashing xáo trộn thứ tự tự nhiên của key).'
    ],
    misconceptions: [
      {
        myth: 'Consistent Hashing tự động đảm bảo dữ liệu chia đều 100% giữa các máy chủ.',
        reality:
          'Nếu chỉ đặt mỗi máy chủ tại 1 điểm trên vòng tròn, các khoảng cách có thể lệch nhau rất lớn. Bắt buộc phải dùng kỹ thuật Virtual Nodes để đạt được sự phân bố đồng đều.'
      },
      {
        myth: 'Consistent Hashing tự động sao lưu (replicate) dữ liệu khi một node chết.',
        reality:
          'Consistent Hashing chỉ là thuật toán định vị dữ liệu. Để không mất dữ liệu khi node chết, hệ thống lưu trữ vẫn phải kết hợp thêm cơ chế Replication (ví dụ lưu bản sao ở 2 node kế tiếp trên vòng tròn).'
      },
      {
        myth: 'Dùng Consistent Hashing là không bao giờ bị cache miss khi scale.',
        reality:
          'Vẫn có một tỷ lệ nhỏ (`K / N`) key bị miss hoặc cần di chuyển, nhưng con số này nhỏ hơn rất nhiều so với thảm họa toàn bộ cache bị vô hiệu hóa của `hash % N`.'
      }
    ]
  },

  'backend:leader-election': {
    mentalModel: {
      summary:
        'Leader Election là quá trình các máy chủ (nodes) trong một cụm phân tán tự động bầu chọn ra duy nhất một nút làm thủ lĩnh (Leader) để điều phối các tác vụ quan trọng, nhằm tránh xung đột hoặc xử lý trùng lặp. Trong hệ thống phân tán, mạng có thể bị gián đoạn bất cứ lúc nào nên không thể chỉ định cứng một máy làm Leader vĩnh viễn. Thuật toán Leader Election (như Raft hoặc Paxos) đảm bảo rằng tại bất kỳ thời điểm nào cũng chỉ có tối đa một Leader hợp lệ, và nếu Leader hiện tại bị sập, các nút còn lại sẽ nhanh chóng bầu ra Leader mới để hệ thống tiếp tục hoạt động.',
      analogyTitle: 'Bầu trưởng nhóm trong phòng họp trực tuyến',
      analogy:
        'Hãy tưởng tượng một nhóm 5 người cùng làm việc qua mạng, cần đúng 1 người giữ quyền ghi biên bản để không bị ghi đè lên nhau. Nếu người trưởng nhóm hiện tại bị rớt mạng (mất tín hiệu), 4 người còn lại chờ hết thời gian quy định rồi cùng giơ tay bỏ phiếu chọn ra một người mới. Nhờ quy tắc phải đạt đa số phiếu (3/5 người đồng ý), không bao giờ xảy ra chuyện hai phe nhỏ tự nhận mình là trưởng nhóm cùng lúc.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phát hiện Leader mất tín hiệu',
        detail:
          'Leader định kỳ gửi tín hiệu Heartbeat tới các Follower. Nếu một Follower không nhận được heartbeat trong khoảng thời gian Election Timeout, nó cho rằng Leader đã chết.'
      },
      {
        step: 2,
        title: 'Chuyển sang trạng thái Ứng cử viên (Candidate)',
        detail:
          'Follower đó tăng số nhiệm kỳ (Term) lên 1, tự bầu cho chính mình và gửi yêu cầu bỏ phiếu (`RequestVote`) tới tất cả các node khác trong cụm.'
      },
      {
        step: 3,
        title: 'Bỏ phiếu theo nguyên tắc đa số (Quorum)',
        detail:
          'Mỗi node chỉ bỏ phiếu cho tối đa 1 ứng cử viên trong một nhiệm kỳ, ưu tiên ứng cử viên có dữ liệu mới nhất. Nếu ứng cử viên gom đủ quá bán số phiếu (`N/2 + 1`), nó trở thành Leader mới.'
      },
      {
        step: 4,
        title: 'Xử lý chia phiếu (Split Vote)',
        detail:
          'Nếu hai ứng cử viên cùng tranh cử và không ai đạt đa số, cuộc bầu cử thất bại; các node sẽ chờ một khoảng thời gian ngẫu nhiên (Randomized Timeout) rồi bắt đầu nhiệm kỳ mới.'
      },
      {
        step: 5,
        title: 'Duy trì quyền lực và ngăn Split-Brain',
        detail:
          'Leader mới lập tức gửi heartbeat để khẳng định vị thế. Nếu Leader cũ sống lại với số nhiệm kỳ nhỏ hơn, nó sẽ tự động hạ cấp thành Follower.'
      }
    ],
    comparison: {
      title: 'Tự cài đặt thuật toán (Raft/Paxos) vs Dùng Coordination Service (etcd/ZooKeeper)',
      headers: ['Tiêu chí', 'Tự cài đặt Raft/Paxos', 'Dùng etcd / ZooKeeper / Consul'],
      rows: [
        [
          'Độ phức tạp phát triển',
          'Rất cao, dễ dính lỗi tinh vi về mạng và concurrency',
          'Thấp, chỉ cần gọi API tạo Lock/Lease có sẵn'
        ],
        [
          'Hiệu năng & Độ trễ',
          'Tối ưu nhất vì nhúng thẳng vào process của ứng dụng',
          'Phụ thuộc thêm 1 hop mạng tới cụm Coordination Service'
        ],
        [
          'Hạ tầng vận hành',
          'Không cần cài thêm dịch vụ bên ngoài',
          'Phải vận hành và giám sát thêm cụm etcd/ZooKeeper riêng'
        ],
        [
          'Ứng dụng phù hợp',
          'Xây dựng database phân tán (CockroachDB, TiKV)',
          'Ứng dụng backend cần chọn 1 worker chạy cronjob hoặc master'
        ]
      ]
    },
    whenToUse: [
      'Cần đảm bảo chỉ có duy nhất một instance chạy tác vụ định kỳ (Cronjob) hoặc xử lý một luồng dữ liệu tuần tự.',
      'Hệ thống có nhiều bản sao (replicas) nhưng cần một nút điều phối trung tâm (Primary) để tiếp nhận và sắp xếp thứ tự các lệnh ghi.',
      'Cần khả năng tự phục hồi (Self-healing) khi máy chủ chính gặp sự cố mà không cần con người can thiệp.'
    ],
    whenNotToUse: [
      'Các dịch vụ hoàn toàn Stateless (như Web API thông thường) nơi mọi instance đều bình đẳng và có thể xử lý request độc lập qua Load Balancer.',
      'Hệ thống chỉ có 1 hoặc 2 node (cụm 2 node không thể đạt đa số khi 1 node chết; luôn cần số lẻ như 3, 5, 7 node).'
    ],
    misconceptions: [
      {
        myth: 'Dùng Redis `SETNX` đơn giản là đủ làm Leader Election an toàn tuyệt đối.',
        reality:
          'Một instance Redis đơn lẻ là Single Point of Failure, và nếu một worker bị treo (GC pause) quá thời gian TTL của khóa, hệ thống có thể rơi vào tình trạng Split-Brain (hai worker cùng tưởng mình là Leader).'
      },
      {
        myth: 'Cụm có 2 node là đủ để chạy Leader Election cho High Availability.',
        reality:
          'Nguyên tắc đa số (Quorum) của 2 node là `2/2 + 1 = 2`. Nếu 1 node chết, node còn lại không đủ 2 phiếu nên cả cụm bị tê liệt. Số node tối thiểu luôn là 3.'
      },
      {
        myth: 'Leader Election chỉ cần chạy một lần lúc khởi động hệ thống.',
        reality:
          'Leader có thể chết hoặc bị cô lập mạng bất cứ lúc nào, nên cơ chế bầu chọn và gia hạn quyền lực (Lease/Heartbeat) phải diễn ra liên tục trong suốt vòng đời hệ thống.'
      }
    ]
  }
};
