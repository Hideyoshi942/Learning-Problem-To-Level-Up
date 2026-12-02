export default {
  'solution-architect:architecture-styles': {
    mentalModel: {
      summary:
        'Kiến trúc phần mềm (Architecture Styles) là tập hợp các quy tắc cấu trúc định hình cách các thành phần hệ thống giao tiếp, chia sẻ dữ liệu và tách biệt trách nhiệm. Không có kiến trúc nào "tốt nhất tuyệt đối"; mỗi kiểu kiến trúc là một sự đánh đổi giữa tốc độ phát triển ban đầu, khả năng mở rộng độc lập, độ phức tạp vận hành và tính nhất quán dữ liệu. Một Solution Architect giỏi chọn kiến trúc dựa trên ranh giới nghiệp vụ (Bounded Context) và năng lực đội ngũ chứ không chạy theo xu hướng.',
      analogyTitle: 'Quán ăn gia đình vs Khu ẩm thực (Food Court)',
      analogy:
        'Monolith giống như một quán ăn gia đình: một đầu bếp nấu mọi món trong cùng một căn bếp, giao tiếp trực tiếp không cần bộ đàm, rất nhanh và rẻ khi mới mở. Microservices giống như một khu ẩm thực với hàng chục gian hàng độc lập: mỗi gian có bếp riêng, nhân viên riêng và tự nâng cấp thực đơn, nhưng cần hệ thống quản lý chung, thanh toán tập trung và điều phối phức tạp. Modular Monolith nằm ở giữa: cùng một tòa nhà và một quầy thu ngân, nhưng mỗi quầy bếp có vách ngăn và quy trình riêng rõ ràng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định ranh giới nghiệp vụ (Domain Boundaries)',
        detail:
          'Phân tích các luồng nghiệp vụ cốt lõi bằng Domain-Driven Design (DDD) để tìm ra các Bounded Context ít phụ thuộc lẫn nhau nhất.'
      },
      {
        step: 2,
        title: 'Đánh giá mức độ cô lập và mở rộng (Isolation & Scaling)',
        detail:
          'Xác định thành phần nào chịu tải đột biến hoặc cần triển khai độc lập để quyết định giữ chung tiến trình (in-process) hay tách thành dịch vụ riêng.'
      },
      {
        step: 3,
        title: 'Chọn cơ chế giao tiếp (Sync vs Async)',
        detail:
          'Thiết kế giao tiếp đồng bộ (REST/gRPC) cho truy vấn tức thời và bất đồng bộ (Message Queue/Event Bus) để giảm phụ thuộc chéo (decoupling) giữa các module.'
      },
      {
        step: 4,
        title: 'Thiết lập ranh giới dữ liệu (Data Ownership)',
        detail:
          'Đảm bảo mỗi module hoặc service sở hữu schema/database riêng, tuyệt đối tránh truy cập chéo bảng của nhau để giữ quyền tự chủ khi thay đổi.'
      },
      {
        step: 5,
        title: 'Áp dụng quy tắc tiến hóa (Evolutionary Architecture)',
        detail:
          'Dùng Fitness Functions và kiểm tra phụ thuộc tự động (như ArchUnit) để đảm bảo kiến trúc không bị thoái hóa thành "Big Ball of Mud" theo thời gian.'
      }
    ],
    comparison: {
      title: 'So sánh các phong cách kiến trúc phổ biến',
      headers: ['Tiêu chí', 'Layered Monolith', 'Modular Monolith', 'Microservices', 'Event-Driven'],
      rows: [
        ['Độ phức tạp vận hành', 'Thấp', 'Thấp - Trung bình', 'Rất cao', 'Cao'],
        ['Khả năng mở rộng độc lập', 'Kém (scale toàn bộ)', 'Kém (nhưng dễ tách sau)', 'Rất tốt', 'Tốt'],
        ['Tính nhất quán dữ liệu', 'ACID đơn giản', 'ACID trong cùng DB', 'Eventual Consistency (Saga)', 'Eventual Consistency'],
        ['Tốc độ phát triển ban đầu', 'Rất nhanh', 'Nhanh', 'Chậm (tốn hạ tầng)', 'Trung bình']
      ]
    },
    whenToUse: [
      'Modular Monolith: Khi đội ngũ dưới 20-30 kỹ sư, cần tốc độ ra mắt nhanh nhưng vẫn muốn giữ cấu trúc sạch để tách service trong tương lai.',
      'Microservices: Khi nhiều team độc lập (50+ kỹ sư) cần deploy riêng lẻ, hoặc có các thành phần yêu cầu stack công nghệ/tài nguyên phần cứng hoàn toàn khác nhau.',
      'Event-Driven Architecture: Khi hệ thống cần xử lý bất đồng bộ khối lượng lớn (thông báo, thanh toán, đồng bộ dữ liệu) và chịu được độ trễ nhất quán cuối cùng.'
    ],
    whenNotToUse: [
      'Không dùng Microservices cho MVP hoặc startup giai đoạn đầu khi chưa rõ ranh giới nghiệp vụ.',
      'Không chọn Event-Driven cho các luồng yêu cầu phản hồi đồng bộ tức thời và giao dịch ACID chặt chẽ trên một bước.',
      'Không giữ Layered Monolith thuần túy khi các domain bắt đầu đan xen chằng chịt vào cùng một tầng Service/Repository.'
    ],
    misconceptions: [
      {
        myth: 'Microservices luôn nhanh hơn và chịu tải tốt hơn Monolith.',
        reality:
          'Gọi hàm in-process trong Monolith mất nano-giây, còn gọi qua mạng giữa các Microservices tốn mili-giây cộng thêm chi phí serialize, retry và network hop.'
      },
      {
        myth: 'Chuyển sang Microservices sẽ tự động giải quyết code rối.',
        reality:
          'Nếu ranh giới domain thiết kế kém, bạn chỉ biến một Monolith rối thành một "Distributed Monolith" — vừa rối vừa khó debug gấp bội.'
      },
      {
        myth: 'Serverless là một kiểu kiến trúc thay thế hoàn toàn Microservices.',
        reality:
          'Serverless (FaaS) là mô hình thực thi và tính phí hạ tầng; bên trong nó vẫn cần tuân theo các nguyên lý phân tách domain và giao tiếp của kiến trúc phần mềm.'
      }
    ]
  },

  'solution-architect:nfr-capacity-tradeoffs': {
    mentalModel: {
      summary:
        'Non-Functional Requirements (NFR) như độ trễ, tính sẵn sàng (Availability), khả năng chịu tải (Throughput) và tính nhất quán (Consistency) là những yếu tố thực sự quyết định hình hài kiến trúc. Theo định lý CAP và PACELC, trong một hệ thống phân tán, bạn không thể tối đa hóa mọi chỉ số cùng lúc mà bắt buộc phải đánh đổi có tính toán. Capacity Planning giúp chuyển hóa các con số kinh doanh (DAU, chiến dịch flash sale) thành thông số kỹ thuật cụ thể (QPS, băng thông, dung lượng lưu trữ) trước khi viết dòng code đầu tiên.',
      analogyTitle: 'Thiết kế cây cầu vượt sông',
      analogy:
        'Xây phần mềm giống như xây cầu: chức năng (Functional) là "cho xe đi từ bờ A sang bờ B", còn NFR là "chịu được 10.000 xe/giờ vào giờ cao điểm, không sập khi có bão cấp 12, và chi phí bảo trì nằm trong ngân sách". Nếu bạn thiết kế cầu chịu tải gấp 10 lần nhu cầu thực tế, ngân sách sẽ cạn kiệt; nếu thiết kế quá sát nút, cầu sẽ sập ngay trong ngày lễ đầu tiên.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập và lượng hóa NFR (Quantify NFRs)',
        detail:
          'Chuyển các yêu cầu mơ hồ như "hệ thống phải nhanh" thành chỉ số đo được: p95 latency < 200ms, Availability 99.95% (tối đa ~4.38 giờ downtime/năm).'
      },
      {
        step: 2,
        title: 'Ước lượng lưu lượng (Back-of-the-Envelope Estimation)',
        detail:
          'Tính toán QPS trung bình và QPS đỉnh (Peak QPS thường gấp 3-5x trung bình), tỷ lệ Read/Write, và tốc độ tăng trưởng dữ liệu theo tháng/năm.'
      },
      {
        step: 3,
        title: 'Xác định điểm nghẽn và đánh đổi (Bottleneck & Trade-offs)',
        detail:
          'Áp dụng định lý PACELC để chọn ưu tiên Consistency (CP) cho giao dịch tiền tệ hay Availability/Low Latency (PA/EL) cho bảng tin mạng xã hội.'
      },
      {
        step: 4,
        title: 'Thiết kế cơ chế bảo vệ (Resilience Patterns)',
        detail:
          'Bổ sung Rate Limiting, Circuit Breaker, Bulkhead và Graceful Degradation để hệ thống không sập dây chuyền khi vượt ngưỡng capacity.'
      }
    ],
    comparison: {
      title: 'Đánh đổi giữa các mục tiêu NFR cốt lõi',
      headers: ['Tiêu chí', 'Ưu tiên Consistency (CP)', 'Ưu tiên Availability (AP)', 'Ưu tiên Low Latency'],
      rows: [
        ['Hành vi khi mất mạng (Partition)', 'Từ chối ghi hoặc chặn đến khi đồng bộ', 'Vẫn nhận ghi, đồng bộ lại sau', 'Trả về từ cache/replica gần nhất'],
        ['Độ phức tạp xử lý xung đột', 'Thấp (DB đảm bảo)', 'Cao (cần CRDT, LWW hoặc merge)', 'Trung bình (chấp nhận dữ liệu cũ)'],
        ['Ứng dụng điển hình', 'Số dư ví điện tử, đặt vé máy bay', 'Giỏ hàng, đếm lượt thích, chat', 'CDN, trang chủ thương mại điện tử']
      ]
    },
    whenToUse: [
      'Luôn thực hiện Capacity Planning trước khi thiết kế hệ thống mới hoặc chuẩn bị cho sự kiện tăng trưởng đột biến (Flash Sale, Tết).',
      'Dùng Error Budget (100% - SLO) để cân bằng giữa tốc độ ra tính năng mới và độ ổn định vận hành.',
      'Áp dụng Read Replica và Caching khi tỷ lệ Read/Write lớn hơn 10:1 và dữ liệu chấp nhận trễ vài giây.'
    ],
    whenNotToUse: [
      'Không tối ưu hóa NFR quá sớm (premature optimization) cho sản phẩm nội bộ chỉ có vài chục người dùng.',
      'Không đặt SLA 99.999% (Five Nines) nếu doanh nghiệp không đủ ngân sách cho kiến trúc Multi-Region Active-Active và đội ngũ trực 24/7.'
    ],
    misconceptions: [
      {
        myth: 'Đo độ trễ trung bình (Average Latency) là đủ để đánh giá hiệu năng.',
        reality:
          'Trung bình che giấu trải nghiệm tệ hại của người dùng; p95 và p99 latency mới phản ánh đúng những request bị chậm do GC pause, lock DB hoặc cold start.'
      },
      {
        myth: 'Auto-scaling giải quyết được mọi vấn đề tăng tải đột ngột.',
        reality:
          'Khởi tạo container/VM mới mất từ vài chục giây đến vài phút; nếu traffic tăng dựng đứng trong 5 giây (thundering herd), hệ thống vẫn sập trước khi kịp scale.'
      },
      {
        myth: 'Tăng phần cứng (Scale-up) luôn đắt hơn phân tán (Scale-out).',
        reality:
          'Với nhiều workload, một máy chủ lớn kết hợp tối ưu query rẻ hơn và ít lỗi hơn rất nhiều so với việc vận hành một cụm phân tán phức tạp.'
      }
    ]
  },

  'solution-architect:cloud-infra-architecture': {
    mentalModel: {
      summary:
        'Kiến trúc hạ tầng Cloud không chỉ là việc thuê máy chủ ảo trên AWS/GCP/Azure mà là thiết kế không gian mạng, cô lập lỗi (Fault Isolation) và tối ưu chi phí (FinOps). Nền tảng cốt lõi gồm phân vùng mạng (VPC, Public/Private Subnet), vùng sẵn sàng (Availability Zone), cân bằng tải (Load Balancer) và quản lý định danh (IAM). Mục tiêu tối thượng là đảm bảo khi một thành phần phần cứng hoặc một trung tâm dữ liệu gặp sự cố, hệ thống vẫn tự phục hồi mà không làm gián đoạn người dùng.',
      analogyTitle: 'Thiết kế tòa nhà chung cư hiện đại',
      analogy:
        'VPC giống như khuôn viên khu chung cư có tường rào bảo vệ. Public Subnet là sảnh lễ tân nơi khách (Internet) có thể bước vào, còn Private Subnet là khu căn hộ chỉ cư dân và nhân viên có thẻ từ (IAM) mới được vào. Availability Zone giống như việc đặt máy phát điện và bể nước dự phòng ở hai tòa tháp khác nhau: nếu tháp A mất điện, tháp B vẫn hoạt động bình thường.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân lớp mạng (Network Segmentation)',
        detail:
          'Chia VPC thành Public Subnet (chứa Load Balancer, NAT Gateway), Private Subnet (chứa App Server) và Isolated Subnet (chứa Database, không có đường ra Internet).'
      },
      {
        step: 2,
        title: 'Triển khai đa vùng (Multi-AZ High Availability)',
        detail:
          'Đặt các instance ứng dụng và bản sao dự phòng (Standby Replica) của Database ở ít nhất 2-3 Availability Zone khác nhau để chống mất điện/lỗi phần cứng cục bộ.'
      },
      {
        step: 3,
        title: 'Thiết lập lớp bảo vệ biên (Edge & Perimeter Security)',
        detail:
          'Đặt CDN, WAF và DDoS Protection ở ngoài cùng để chặn lưu lượng độc hại và phục vụ nội dung tĩnh trước khi request chạm tới VPC.'
      },
      {
        step: 4,
        title: 'Áp dụng nguyên tắc đặc quyền tối thiểu (Least Privilege IAM)',
        detail:
          'Cấp quyền cho từng service thông qua IAM Role ngắn hạn thay vì dùng static API key, kết hợp Security Group chỉ mở đúng port cần thiết.'
      }
    ],
    comparison: {
      title: 'So sánh mô hình triển khai Compute trên Cloud',
      headers: ['Tiêu chí', 'Virtual Machines (EC2)', 'Containers (ECS/EKS)', 'Serverless (Lambda/Cloud Run)'],
      rows: [
        ['Kiểm soát hệ điều hành', 'Toàn quyền', 'Trung bình (qua Dockerfile)', 'Không (Cloud quản lý)'],
        ['Thời gian khởi động (Scale)', 'Phút', 'Vài giây đến chục giây', 'Mili-giây đến vài giây (Cold start)'],
        ['Mô hình tính phí', 'Theo giờ/giây chạy máy', 'Theo cluster hoặc vCPU/RAM cấp phát', 'Theo số lần gọi và thời gian thực thi'],
        ['Phù hợp nhất cho', 'Legacy app, workload ổn định 24/7', 'Microservices, kiểm soát tài nguyên chặt', 'Traffic thất thường, webhook, tác vụ ngắn']
      ]
    },
    whenToUse: [
      'Luôn dùng Multi-AZ cho môi trường Production của các ứng dụng hướng tới người dùng cuối.',
      'Dùng Infrastructure as Code (Terraform, Pulumi, CDK) để đảm bảo hạ tầng có thể tái tạo chính xác và kiểm soát thay đổi qua Git.',
      'Áp dụng Spot/Preemptible Instances cho các tác vụ xử lý batch hoặc worker có khả năng chịu ngắt quãng để giảm 60-80% chi phí.'
    ],
    whenNotToUse: [
      'Không triển khai Multi-Region Active-Active nếu không có yêu cầu pháp lý về dữ liệu địa phương hoặc chưa giải quyết được bài toán đồng bộ DB xuyên lục địa.',
      'Không tự vận hành Kubernetes (self-managed K8s) khi team chỉ có 1-2 người làm DevOps và ứng dụng chỉ gồm vài service đơn giản.'
    ],
    misconceptions: [
      {
        myth: 'Đưa hệ thống lên Cloud là tự động có High Availability.',
        reality:
          'Cloud cung cấp hạ tầng có khả năng chịu lỗi, nhưng nếu bạn đặt toàn bộ server và DB vào cùng 1 Availability Zone, hệ thống vẫn sập khi AZ đó gặp sự cố.'
      },
      {
        myth: 'Cloud luôn rẻ hơn On-premise.',
        reality:
          'Nếu chỉ bê nguyên máy chủ vật lý lên Cloud (Lift & Shift) chạy 24/7 mà không tối ưu auto-scaling hay FinOps, chi phí Cloud thường đắt hơn nhiều.'
      },
      {
        myth: 'NAT Gateway miễn phí hoặc chi phí không đáng kể.',
        reality:
          'Lưu lượng đi qua NAT Gateway và Data Transfer Out (egress) là một trong những khoản phí ẩn lớn nhất trên AWS/GCP nếu không dùng VPC Endpoint.'
      }
    ]
  },

  'solution-architect:adr-rfc-tech-spec': {
    mentalModel: {
      summary:
        'Kiến trúc không chỉ nằm trong code mà còn nằm ở các quyết định và lý do đằng sau chúng. RFC (Request for Comments) là tài liệu đề xuất giải pháp để đội ngũ cùng phản biện trước khi chốt; Tech Spec là bản thiết kế chi tiết để kỹ sư triển khai; còn ADR (Architecture Decision Record) là nhật ký bất biến ghi lại một quyết định kiến trúc quan trọng, bối cảnh lúc đó và các hệ quả đánh đổi. Bộ ba này giúp tổ chức giữ được trí nhớ tập thể (institutional memory) khi nhân sự thay đổi.',
      analogyTitle: 'Bản vẽ thiết kế, biên bản họp và nhật ký công trình',
      analogy:
        'RFC giống như bản phác thảo ý tưởng đưa ra cuộc họp để các kỹ sư góp ý xem có khả thi không. Tech Spec là bản vẽ thi công chi tiết chỉ rõ kích thước từng bức tường và đường ống nước. ADR giống như biên bản ghi lại: "Ngày 10/5, chúng ta chọn dùng móng cọc thay vì móng băng vì nền đất yếu, chấp nhận tốn thêm 20% chi phí để tránh lún về sau".'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Viết RFC để mở thảo luận (Alignment)',
        detail:
          'Trình bày rõ vấn đề cần giải quyết, các phương án thay thế (Options Considered), ưu nhược điểm và đề xuất phương án tối ưu để team review.'
      },
      {
        step: 2,
        title: 'Chốt quyết định bằng ADR (Decision Logging)',
        detail:
          'Sau khi đồng thuận, tạo một file ADR ngắn gọn (Context, Decision, Consequences) lưu trực tiếp trong repo Git ở trạng thái Accepted.'
      },
      {
        step: 3,
        title: 'Triển khai chi tiết qua Tech Spec (Execution Blueprint)',
        detail:
          'Mô tả API contract, schema database, sơ đồ tuần tự (Sequence Diagram), kế hoạch rollout, rollback và tiêu chí giám sát (Monitoring).'
      },
      {
        step: 4,
        title: 'Cập nhật vòng đời tài liệu (Supersede, Not Delete)',
        detail:
          'Khi bối cảnh thay đổi và quyết định cũ không còn phù hợp, không xóa ADR cũ mà tạo ADR mới đánh dấu "Supersedes ADR-001" để giữ nguyên lịch sử.'
      }
    ],
    comparison: {
      title: 'Phân biệt RFC, ADR và Tech Spec',
      headers: ['Tiêu chí', 'RFC (Request for Comments)', 'ADR (Architecture Decision Record)', 'Tech Spec (Technical Specification)'],
      rows: [
        ['Mục đích chính', 'Đề xuất và lấy ý kiến phản biện', 'Ghi nhận quyết định và lý do chọn', 'Hướng dẫn chi tiết cách lập trình'],
        ['Thời điểm viết', 'Trước khi chốt hướng đi lớn', 'Ngay khi một quyết định được chốt', 'Trước khi bắt đầu sprint coding'],
        ['Độ dài điển hình', '2 - 5 trang', 'Ngắn gọn (1 - 2 trang)', 'Chi tiết (3 - 10 trang)'],
        ['Tính chất lịch sử', 'Có thể bị từ chối hoặc chỉnh sửa', 'Bất biến (chỉ supersede bằng ADR mới)', 'Cập nhật theo thực tế triển khai']
      ]
    },
    whenToUse: [
      'Viết ADR cho mọi quyết định khó đảo ngược (One-way door decisions) như chọn database, thay đổi giao thức giao tiếp hoặc đổi framework cốt lõi.',
      'Dùng RFC khi thay đổi ảnh hưởng đến nhiều team khác nhau để tránh xung đột thiết kế vào phút chót.',
      'Viết Tech Spec cho các tính năng phức tạp kéo dài hơn 1-2 tuần để chia nhỏ task chính xác.'
    ],
    whenNotToUse: [
      'Không viết RFC hay Tech Spec cồng kềnh cho các sửa lỗi nhỏ (bug fix) hoặc thay đổi UI đơn giản.',
      'Không biến ADR thành nơi giải thích từng dòng code; ADR chỉ nên tập trung vào "Tại sao" (Why) chứ không phải "Như thế nào" (How).'
    ],
    misconceptions: [
      {
        myth: 'Viết tài liệu kiến trúc làm chậm tốc độ phát triển (đi ngược lại Agile).',
        reality:
          'Viết một RFC mất 2 giờ giúp tránh được 2 tuần code sai hướng và hàng tháng trả nợ kỹ thuật (technical debt) về sau.'
      },
      {
        myth: 'Tài liệu phải dài và trang trọng mới có giá trị.',
        reality:
          'Một ADR dài 15 dòng nhưng nêu trúng bối cảnh và sự đánh đổi có giá trị hơn nhiều một file Word 30 trang không ai đọc.'
      },
      {
        myth: 'Chỉ Architect mới được quyền viết ADR hoặc RFC.',
        reality:
          'Bất kỳ kỹ sư nào tham gia giải quyết bài toán kỹ thuật đều có thể và nên viết RFC/ADR để chia sẻ tư duy với cả đội.'
      }
    ]
  },

  'solution-architect:legacy-migration': {
    mentalModel: {
      summary:
        'Di trú hệ thống cũ (Legacy Migration) là bài toán thay động cơ máy bay khi máy bay đang bay trên trời. Nguyên tắc vàng là tránh "Big Bang Rewrite" (viết lại toàn bộ từ đầu rồi chuyển đổi một lần) vì rủi ro thất bại gần như tuyệt đối. Thay vào đó, kiến trúc sư sử dụng Strangler Fig Pattern để tách dần từng mảnh nghiệp vụ sang hệ thống mới, kết hợp Anti-Corruption Layer (ACL) để ngăn mô hình dữ liệu cũ làm ô nhiễm code mới và kỹ thuật Dual-Write / Shadow Traffic để kiểm chứng an toàn trước khi cắt chuyển.',
      analogyTitle: 'Cây đa bóp cổ (Strangler Fig)',
      analogy:
        'Trong tự nhiên, cây đa mọc ký sinh xung quanh một cây cổ thụ già, rễ của nó bám dần xuống đất và tạo thành bộ khung vững chắc. Theo thời gian, cây cổ thụ bên trong mục rỗng và biến mất, để lại cây đa mới đứng vững tại chính vị trí đó. Hệ thống mới cũng phát triển bao bọc quanh hệ thống cũ từng tính năng một cho đến khi hệ thống cũ có thể tắt đi an toàn.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đặt lớp định tuyến ở biên (Routing / Proxy Layer)',
        detail:
          'Đặt API Gateway hoặc Reverse Proxy phía trước hệ thống cũ để kiểm soát toàn bộ traffic đi vào.'
      },
      {
        step: 2,
        title: 'Xây dựng Anti-Corruption Layer (ACL)',
        detail:
          'Tạo lớp chuyển đổi dữ liệu giữa hệ thống mới và cũ để code mới không bị phụ thuộc vào các tên cột, kiểu dữ liệu lỗi thời của legacy.'
      },
      {
        step: 3,
        title: 'Tách từng tính năng và đồng bộ dữ liệu (Strangle & Sync)',
        detail:
          'Xây dựng tính năng mới, dùng Change Data Capture (CDC) hoặc Dual-Write để đồng bộ dữ liệu hai chiều trong giai đoạn chuyển tiếp.'
      },
      {
        step: 4,
        title: 'Chạy thử nghiệm song song (Shadow Traffic / Canary)',
        detail:
          'Nhân bản traffic thực tế gửi sang hệ thống mới để so sánh kết quả (Dark Launch) trước khi chuyển 10% -> 50% -> 100% người dùng thật.'
      },
      {
        step: 5,
        title: 'Ngắt kết nối và dọn dẹp (Decommission)',
        detail:
          'Khi 100% traffic đã ổn định trên hệ thống mới và qua thời gian theo dõi an toàn, tiến hành tắt module cũ và xóa code thừa.'
      }
    ],
    comparison: {
      title: 'So sánh các chiến lược di trú hệ thống (Migration Strategies)',
      headers: ['Tiêu chí', 'Big Bang Rewrite', 'Strangler Fig Pattern', 'Lift & Shift (Rehost)'],
      rows: [
        ['Rủi ro gián đoạn nghiệp vụ', 'Rất cao', 'Thấp (cắt chuyển từng phần)', 'Thấp'],
        ['Thời gian thấy giá trị mới', 'Rất lâu (nhiều tháng/năm)', 'Nhanh (theo từng tính năng)', 'Nhanh (chỉ đổi hạ tầng)'],
        ['Chi phí vận hành song song', 'Cao (duy trì 2 hệ thống)', 'Trung bình - Cao', 'Thấp'],
        ['Cải thiện chất lượng code', 'Có (nhưng dễ lặp lại lỗi cũ)', 'Cao (thiết kế lại sạch sẽ)', 'Không (giữ nguyên nợ kỹ thuật)']
      ]
    },
    whenToUse: [
      'Dùng Strangler Fig khi hệ thống Monolith cũ vẫn đang tạo ra doanh thu nhưng quá khó bảo trì hoặc mở rộng.',
      'Áp dụng CDC (như Debezium) thay cho Dual-Write ở tầng ứng dụng bất cứ khi nào có thể để tránh lỗi mất đồng bộ khi một bên ghi thất bại.',
      'Ưu tiên tách các module ít phụ thuộc nhất (như Notification, Reporting) trước để lấy kinh nghiệm cho team.'
    ],
    whenNotToUse: [
      'Không thực hiện Big Bang Rewrite trừ khi hệ thống cũ quá nhỏ (dưới vài tuần code) hoặc sắp bị khai tử hoàn toàn.',
      'Không tách database quá sớm nếu chưa giải quyết xong các câu query JOIN phức tạp giữa dữ liệu cũ và mới.'
    ],
    misconceptions: [
      {
        myth: 'Viết lại từ đầu (Rewrite) luôn nhanh hơn sửa code cũ.',
        reality:
          'Code cũ chứa hàng trăm edge-case và luật nghiệp vụ ngầm được tích lũy qua nhiều năm; viết lại từ đầu thường bỏ sót chúng và mất gấp 2-3 lần thời gian dự kiến.'
      },
      {
        myth: 'Dual-Write (ghi đồng thời vào 2 DB) là cách đồng bộ đơn giản và an toàn.',
        reality:
          'Dual-Write không có giao dịch phân tán rất dễ gây lệch dữ liệu (inconsistency) khi mạng chập chờn hoặc một trong hai DB bị chậm.'
      },
      {
        myth: 'Di trú xong hạ tầng lên Cloud là kết thúc quá trình hiện đại hóa.',
        reality:
          'Lift & Shift chỉ đổi nơi chạy; nếu không tái cấu trúc kiến trúc và quy trình CI/CD, hệ thống vẫn mang nguyên những điểm nghẽn cũ.'
      }
    ]
  },

  'solution-architect:data-architecture-streaming': {
    mentalModel: {
      summary:
        'Kiến trúc dữ liệu hiện đại phân tách rõ ràng giữa hệ thống xử lý giao dịch trực tuyến (OLTP - tối ưu cho ghi/đọc từng dòng nhanh) và hệ thống phân tích (OLAP - tối ưu cho tổng hợp hàng tỷ dòng). Khi doanh nghiệp cần phản ứng theo thời gian thực (phát hiện gian lận, gợi ý sản phẩm tức thì), dữ liệu không thể đợi chạy Batch vào ban đêm mà phải đi qua đường ống Streaming (Event Log như Kafka). Lúc này, dữ liệu được xem như một dòng chảy liên tục (unbounded stream) thay vì các bảng tĩnh.',
      analogyTitle: 'Sổ cái kế toán và bảng điều khiển chứng khoán',
      analogy:
        'OLTP giống như máy tính tiền ở siêu thị: phải quét mã và in hóa đơn thật nhanh cho từng khách hàng. Batch Processing (OLAP truyền thống) giống như việc cuối ngày kế toán mới tổng hợp toàn bộ hóa đơn để xem doanh thu. Streaming Architecture giống như bảng điện tử sàn chứng khoán: mọi giao dịch vừa phát sinh lập tức được đẩy qua băng chuyền để cập nhật biểu đồ và cảnh báo rủi ro ngay trong tích tắc.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập sự kiện (Event Ingestion & CDC)',
        detail:
          'Ghi nhận sự kiện từ ứng dụng hoặc bắt thay đổi trực tiếp từ log của DB (CDC) đẩy vào Message Broker bền vững như Apache Kafka.'
      },
      {
        step: 2,
        title: 'Xử lý luồng (Stream Processing)',
        detail:
          'Dùng engine như Apache Flink hoặc Kafka Streams để lọc, làm giàu dữ liệu (enrich), hoặc tính toán theo cửa sổ thời gian (Windowing: 5 phút gần nhất).'
      },
      {
        step: 3,
        title: 'Lưu trữ phân tầng (Lakehouse / Serving Layer)',
        detail:
          'Đẩy dữ liệu đã xử lý vào kho phân tích (ClickHouse, BigQuery, Snowflake) cho dashboard và lưu bản thô vào Data Lake (S3/Parquet) để huấn luyện AI hoặc chạy lại sau.'
      },
      {
        step: 4,
        title: 'Đảm bảo thứ tự và không trùng lặp (Ordering & Idempotency)',
        detail:
          'Dùng Partition Key hợp lý (như user_id) để giữ thứ tự sự kiện và thiết kế consumer có tính idempotent nhằm xử lý an toàn cơ chế At-Least-Once.'
      }
    ],
    comparison: {
      title: 'So sánh Batch Processing và Stream Processing',
      headers: ['Tiêu chí', 'Batch Processing', 'Stream Processing'],
      rows: [
        ['Độ trễ dữ liệu (Latency)', 'Phút, giờ hoặc theo ngày', 'Mili-giây đến vài giây'],
        ['Phạm vi dữ liệu', 'Tập dữ liệu hữu hạn (Bounded)', 'Dòng dữ liệu vô hạn (Unbounded)'],
        ['Độ phức tạp vận hành', 'Thấp - Trung bình', 'Cao (quản lý state, watermark, late data)'],
        ['Chi phí tài nguyên', 'Chạy theo lịch rồi tắt', 'Chạy liên tục 24/7']
      ]
    },
    whenToUse: [
      'Dùng Streaming khi giá trị của dữ liệu giảm mạnh theo từng giây (phát hiện gian lận thẻ, định giá động, giám sát IoT).',
      'Dùng Batch (ELT với dbt + Data Warehouse) cho báo cáo tài chính, phân tích xu hướng theo tuần/tháng hoặc huấn luyện mô hình ML định kỳ.',
      'Áp dụng kiến trúc Kappa (chỉ dùng Streaming) nếu toàn bộ dữ liệu có thể lưu giữ đủ lâu trên log và xử lý lại bằng một pipeline duy nhất.'
    ],
    whenNotToUse: [
      'Không xây dựng hệ thống Streaming (Kafka + Flink) chỉ để làm một báo cáo doanh thu xem mỗi sáng một lần.',
      'Không dùng OLTP Database (như PostgreSQL/MySQL) để chạy các câu query phân tích nặng (GROUP BY hàng chục triệu dòng) vì sẽ làm treo giao dịch của người dùng.'
    ],
    misconceptions: [
      {
        myth: 'Real-time Streaming luôn tốt hơn Batch.',
        reality:
          'Streaming phức tạp hơn nhiều trong việc xử lý dữ liệu đến muộn (late-arriving data) và gỡ lỗi; nếu nghiệp vụ chỉ cần dữ liệu cập nhật mỗi giờ, Batch rẻ và ổn định hơn.'
      },
      {
        myth: 'Kafka là một Database để lưu trữ và truy vấn dữ liệu lâu dài.',
        reality:
          'Kafka là một Distributed Commit Log tối ưu cho đọc/ghi tuần tự tốc độ cao, không hỗ trợ truy vấn ngẫu nhiên hay đánh index phức tạp như Database.'
      },
      {
        myth: 'Exactly-Once Processing nghĩa là tin nhắn chỉ được gửi qua mạng đúng 1 lần.',
        reality:
          'Trong mạng phân tán không có Exactly-Once tuyệt đối; bản chất là At-Least-Once kết hợp với cơ chế khử trùng lặp (Deduplication/Idempotency) ở đầu nhận.'
      }
    ]
  }
};
