export default {
  'solution-architect:multi-tenant-saas-architecture': {
    mentalModel: {
      summary:
        'Kiến trúc Multi-Tenant SaaS cho phép một hệ thống phần mềm phục vụ nhiều khách hàng (tenant) độc lập trên cùng hạ tầng vật lý hoặc logic, thay vì dựng riêng một hệ thống cho từng khách hàng. Nguyên lý cốt lõi là cân bằng giữa mức độ cô lập dữ liệu (data isolation), hiệu quả chi phí (cost efficiency) và khả năng vận hành tập trung (operational simplicity). Mọi tầng từ định danh, định tuyến, lưu trữ đến giới hạn tài nguyên đều phải nhận biết `tenant_id` như một công dân hạng nhất (first-class citizen) để tránh rò rỉ dữ liệu chéo hoặc hiệu ứng "hàng xóm ồn ào" (noisy neighbor).',
      analogyTitle: 'Tòa nhà chung cư cao cấp',
      analogy:
        'Hãy hình dung một tòa nhà chung cư nơi nhiều hộ gia đình (tenant) cùng chia sẻ móng, thang máy, hệ thống điện nước chung (hạ tầng compute và database), nhưng mỗi căn hộ có khóa cửa riêng và đồng hồ đo riêng. Ban quản lý tòa nhà (control plane) thu phí, cấp thẻ từ và đảm bảo một hộ mở nhạc to không làm rung tường nhà bên cạnh (rate limiting và resource quota). Nếu một khách hàng VIP yêu cầu an ninh tuyệt đối, tòa nhà có thể dành riêng một tầng penthouse biệt lập (silo model) nhưng vẫn dùng chung sảnh lễ tân.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác thực và trích xuất ngữ cảnh Tenant (Tenant Context)',
        detail:
          'Mỗi request đi vào qua subdomain (`acme.app.com`), header hoặc JWT claim đều được middleware xác thực và gắn `tenant_id` vào request context trước khi chạm vào business logic.',
      },
      {
        step: 2,
        title: 'Chọn mô hình lưu trữ và cô lập dữ liệu',
        detail:
          'Dữ liệu được tách theo một trong ba mô hình: Silo (mỗi tenant một DB riêng), Bridge (chung DB nhưng riêng schema), hoặc Pool (chung bảng, phân biệt bằng cột `tenant_id` kết hợp Row-Level Security).',
      },
      {
        step: 3,
        title: 'Thực thi kiểm soát truy cập ở tầng dữ liệu',
        detail:
          'Áp dụng Row-Level Security (RLS) trong PostgreSQL hoặc query interceptor bắt buộc tự động chèn điều kiện `WHERE tenant_id = ?` để loại bỏ rủi ro lập trình viên quên lọc.',
      },
      {
        step: 4,
        title: 'Cô lập tài nguyên và chống Noisy Neighbor',
        detail:
          'Áp dụng rate limiting, connection pool quota và queue partitioning theo `tenant_id` để một tenant chạy báo cáo nặng không làm nghẽn CPU hay DB connection của các tenant khác.',
      },
      {
        step: 5,
        title: 'Đo lường sử dụng và vận hành tập trung (Control Plane)',
        detail:
          'Control Plane thu thập telemetry, billing usage và quản lý onboarding, feature flags cho toàn bộ tenant từ một bảng điều khiển duy nhất.',
      },
    ],
    comparison: {
      title: 'So sánh 3 mô hình cô lập dữ liệu Multi-Tenant',
      headers: ['Tiêu chí', 'Pool (Shared DB, Shared Schema)', 'Bridge (Shared DB, Separate Schema)', 'Silo (Separate DB per Tenant)'],
      rows: [
        ['Cô lập dữ liệu', 'Thấp nhất (dựa vào `tenant_id` + RLS)', 'Trung bình (tách theo schema)', 'Cao nhất (tách hoàn toàn DB/instance)'],
        ['Chi phí hạ tầng', 'Thấp nhất, tận dụng tối đa tài nguyên', 'Trung bình', 'Cao nhất, dễ lãng phí tài nguyên nhàn rỗi'],
        ['Độ phức tạp migration', 'Đơn giản (chạy 1 lần cho toàn bộ)', 'Phức tạp (lặp qua N schema)', 'Rất phức tạp (quản lý N kết nối và rollback)'],
        ['Khả năng tùy biến theo tenant', 'Thấp (chung cấu trúc bảng)', 'Trung bình', 'Cao (có thể backup/restore hoặc nâng cấp riêng)'],
      ],
    },
    whenToUse: [
      'Xây dựng sản phẩm B2B SaaS cần onboarding hàng trăm đến hàng nghìn khách hàng nhanh chóng với chi phí biên thấp.',
      'Đội ngũ vận hành nhỏ cần triển khai tính năng mới và vá lỗi đồng loạt cho toàn bộ khách hàng.',
      'Cần mô hình lai (tiered isolation): khách hàng thường dùng Pool, khách hàng Enterprise trả phí cao dùng Silo.',
    ],
    whenNotToUse: [
      'Khách hàng yêu cầu on-premise hoàn toàn hoặc hạ tầng vật lý tách biệt tuyệt đối theo luật định (quốc phòng, ngân hàng lõi).',
      'Số lượng khách hàng rất ít (ví dụ dưới 5 đối tác lớn) nhưng mỗi bên có quy trình và schema dữ liệu khác nhau hoàn toàn.',
      'Ứng dụng đơn người dùng hoặc công cụ nội bộ chỉ phục vụ một tổ chức duy nhất.',
    ],
    misconceptions: [
      {
        myth: 'Multi-tenant bắt buộc phải dùng chung một database duy nhất cho tất cả khách hàng.',
        reality:
          'Multi-tenant là kiến trúc chia sẻ ứng dụng và control plane; tầng dữ liệu vẫn có thể dùng Silo (DB riêng) cho khách hàng VIP trong cùng một hệ thống.',
      },
      {
        myth: 'Chỉ cần thêm cột `tenant_id` vào bảng là hệ thống đã an toàn.',
        reality:
          'Nếu chỉ lọc ở tầng ứng dụng, một câu query thiếu `WHERE tenant_id` sẽ gây rò rỉ dữ liệu; cần kết hợp Row-Level Security (RLS), kiểm thử tự động và cô lập cache key.',
      },
      {
        myth: 'Pool model luôn rẻ hơn Silo model ở mọi quy mô.',
        reality:
          'Khi một tenant quá lớn gây nghẽn toàn cụm hoặc đòi hỏi backup/restore riêng, chi phí xử lý sự cố và over-provisioning của Pool có thể vượt quá việc tách riêng Silo.',
      },
    ],
  },

  'solution-architect:zero-trust-security-architecture': {
    mentalModel: {
      summary:
        'Zero Trust Security là kiến trúc bảo mật dựa trên nguyên tắc "Never trust, always verify" — không mặc định tin cậy bất kỳ người dùng, thiết bị hay dịch vụ nào kể cả khi chúng đã nằm bên trong mạng nội bộ. Thay vì dựa vào bức tường thành mạng (perimeter security) như VPN truyền thống, Zero Trust xác thực, phân quyền tối thiểu (least privilege) và mã hóa cho từng request tại thời điểm truy cập. Mọi quyết định cho phép đều dựa trên ngữ cảnh động gồm danh tính, trạng thái thiết bị, vị trí và mức độ nhạy cảm của tài nguyên.',
      analogyTitle: 'Sân bay quốc tế thay cho lâu đài có hào nước',
      analogy:
        'Kiến trúc mạng truyền thống giống như lâu đài thời trung cổ: chỉ cần vượt qua cổng thành (VPN) là bạn có thể đi lại tự do khắp các phòng bên trong. Ngược lại, Zero Trust giống như sân bay hiện đại: dù bạn đã qua cổng an ninh ngoài cùng, bạn vẫn phải xuất trình vé và hộ chiếu ở quầy check-in, qua máy soi chiếu, rồi quét thẻ lên máy bay đúng cửa, đúng giờ. Mỗi khu vực chỉ mở cho đúng người có phận sự tại đúng thời điểm đó.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác thực danh tính mạnh (Strong Identity & MFA)',
        detail:
          'Mọi người dùng và workload (service account) phải xác thực qua nhà cung cấp danh tính tập trung (IdP) với MFA, Passkey hoặc chứng chỉ ngắn hạn (short-lived certificates).',
      },
      {
        step: 2,
        title: 'Đánh giá ngữ cảnh thiết bị và phiên làm việc (Policy Engine)',
        detail:
          'Policy Engine kiểm tra trạng thái thiết bị (đã mã hóa ổ đĩa, cập nhật bản vá, không bị jailbreak), vị trí địa lý và mức độ rủi ro trước khi cấp quyền.',
      },
      {
        step: 3,
        title: 'Cấp quyền tối thiểu và tạm thời (Least Privilege & JIT)',
        detail:
          'Áp dụng RBAC/ABAC kết hợp Just-In-Time (JIT) access: chỉ cấp quyền đúng tài nguyên cần thiết trong khoảng thời gian ngắn rồi tự động thu hồi.',
      },
      {
        step: 4,
        title: 'Phân mảnh mạng vi mô (Micro-segmentation & mTLS)',
        detail:
          'Các service giao tiếp với nhau qua mTLS (mutual TLS), chỉ cho phép các luồng gọi hợp lệ theo chính sách mạng, ngăn chặn kẻ tấn công di chuyển ngang (lateral movement).',
      },
      {
        step: 5,
        title: 'Giám sát liên tục và phản ứng tự động',
        detail:
          'Thu thập log truy cập từ mọi điểm kiểm soát để phát hiện bất thường và tự động thu hồi token hoặc cô lập phiên khi có dấu hiệu xâm nhập.',
      },
    ],
    comparison: {
      title: 'So sánh Perimeter Security (Truyền thống) và Zero Trust',
      headers: ['Tiêu chí', 'Perimeter Security (Castle & Moat)', 'Zero Trust Architecture'],
      rows: [
        ['Giả định tin cậy', 'Tin cậy mọi thứ bên trong mạng nội bộ/VPN', 'Không tin cậy mặc định, xác minh mọi request'],
        ['Phạm vi ảnh hưởng khi bị xâm nhập', 'Lớn, kẻ tấn công dễ di chuyển ngang (lateral movement)', 'Nhỏ, bị cô lập bởi micro-segmentation và quyền tối thiểu'],
        ['Phù hợp với môi trường', 'Văn phòng tập trung, hạ tầng on-premise cố định', 'Làm việc từ xa, multi-cloud, SaaS và microservices'],
        ['Độ phức tạp triển khai ban đầu', 'Thấp (dựng firewall, VPN gateway)', 'Cao (cần IdP, Policy Engine, mTLS, quản lý chứng chỉ)'],
      ],
    },
    whenToUse: [
      'Hệ thống phân tán chạy trên nhiều cloud, kết hợp SaaS và nhân sự làm việc từ xa (remote/hybrid).',
      'Ứng dụng xử lý dữ liệu nhạy cảm (tài chính, y tế, thanh toán) cần tuân thủ chuẩn bảo mật cao.',
      'Kiến trúc microservices cần ngăn chặn rủi ro một service bị chiếm quyền kéo theo toàn bộ hệ thống.',
    ],
    whenNotToUse: [
      'Hệ thống nhúng hoặc thiết bị IoT siêu nhỏ không đủ tài nguyên chạy TLS/mTLS và xác thực động.',
      'Ứng dụng thử nghiệm nội bộ, dữ liệu không nhạy cảm, vòng đời ngắn cần tốc độ dựng nhanh.',
      'Tổ chức chưa có hệ thống quản lý danh tính tập trung (IdP) — cần chuẩn hóa danh tính trước khi làm Zero Trust.',
    ],
    misconceptions: [
      {
        myth: 'Zero Trust là một sản phẩm phần mềm có thể mua về cài đặt là xong.',
        reality:
          'Zero Trust là một triết lý và kiến trúc tổng thể kết hợp nhiều lớp (Identity, Device, Network, Application, Data), không phải một thiết bị đơn lẻ.',
      },
      {
        myth: 'Áp dụng Zero Trust nghĩa là bỏ hoàn toàn firewall và bảo mật mạng.',
        reality:
          'Firewall vẫn cần thiết ở biên và giữa các vùng mạng, nhưng không còn là lớp bảo vệ duy nhất mà kết hợp cùng xác thực danh tính và mTLS.',
      },
      {
        myth: 'Zero Trust luôn làm chậm trải nghiệm người dùng vì phải đăng nhập lại liên tục.',
        reality:
          'Nếu triển khai đúng với SSO, token ngắn hạn và kiểm tra thiết bị ngầm, người dùng vẫn có trải nghiệm mượt mà trong khi bảo mật tăng lên đáng kể.',
      },
    ],
  },

  'solution-architect:api-gateway-bff-service-mesh': {
    mentalModel: {
      summary:
        'Trong kiến trúc microservices, mỗi tầng giao tiếp giải quyết một bài toán khác nhau: API Gateway đứng ở rìa ngoài (north-south traffic) để xác thực, giới hạn tốc độ và định tuyến; BFF (Backend for Frontend) chuyển đổi và tổng hợp dữ liệu riêng cho từng loại giao diện (Web, Mobile); còn Service Mesh quản lý giao tiếp nội bộ giữa các service (east-west traffic). Việc tách bạch ba lớp này giúp tránh biến API Gateway thành một "monolith mới" chứa đầy logic giao diện hoặc logic nội bộ.',
      analogyTitle: 'Nhà hàng với Lễ tân, Phục vụ riêng và Hệ thống bộ đàm bếp',
      analogy:
        'API Gateway là quầy lễ tân ở cửa nhà hàng: kiểm tra đặt bàn (authentication), điều phối lượng khách vào (rate limiting) và hướng dẫn khách tới đúng khu vực. BFF là nhân viên phục vụ riêng cho từng nhóm khách (khách ăn nhanh vs khách tiệc): gom nhiều món từ các quầy bếp khác nhau thành một khay vừa vặn cho từng người. Service Mesh là hệ thống bộ đàm và quy trình truyền món nội bộ giữa các đầu bếp (east-west), đảm bảo gọi món có mã hóa, tự thử lại nếu rớt mạng và đo thời gian nấu từng món.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'API Gateway tiếp nhận North-South Traffic',
        detail:
          'Client từ Internet gọi vào API Gateway; tại đây hệ thống thực hiện TLS termination, kiểm tra JWT/API key, rate limiting và định tuyến tới đúng dịch vụ.',
      },
      {
        step: 2,
        title: 'BFF tổng hợp dữ liệu cho từng Client',
        detail:
          'Nếu là ứng dụng Mobile hoặc Web phức tạp, request đi qua BFF để gộp nhiều lời gọi microservice thành một response gọn nhẹ, cắt bỏ field thừa.',
      },
      {
        step: 3,
        title: 'Service Mesh điều phối East-West Traffic',
        detail:
          'Khi Service A gọi Service B bên trong cluster, sidecar proxy (như Envoy) tự động chặn request để thực hiện mTLS, load balancing, retry và circuit breaking.',
      },
      {
        step: 4,
        title: 'Thu thập Observability đồng nhất',
        detail:
          'Cả Gateway và Service Mesh cùng gắn trace ID (OpenTelemetry) vào header để theo dõi trọn vẹn hành trình một request từ client xuống tới từng microservice.',
      },
    ],
    comparison: {
      title: 'Phân biệt vai trò API Gateway, BFF và Service Mesh',
      headers: ['Tiêu chí', 'API Gateway', 'BFF (Backend for Frontend)', 'Service Mesh'],
      rows: [
        ['Hướng lưu lượng', 'North-South (Client -> Hệ thống)', 'North-South (Client cụ thể -> Services)', 'East-West (Service <-> Service)'],
        ['Trách nhiệm chính', 'Auth, Rate Limit, Routing, TLS', 'Tổng hợp dữ liệu, tối ưu payload cho UI', 'mTLS, Service Discovery, Retry, Circuit Breaker'],
        ['Người sở hữu thường thấy', 'Platform / Infra Team', 'Frontend / Product Team', 'Platform / SRE Team'],
        ['Rủi ro nếu lạm dụng', 'Chứa quá nhiều business logic, thành bottleneck', 'Trùng lặp logic giữa các BFF', 'Tăng độ trễ và chi phí vận hành nếu hệ thống nhỏ'],
      ],
    },
    whenToUse: [
      'Dùng API Gateway cho hầu hết hệ thống có nhiều service hoặc cần điểm kiểm soát bảo mật, rate limit tập trung.',
      'Dùng BFF khi Web, iOS, Android có nhu cầu hiển thị dữ liệu khác nhau rõ rệt hoặc cần giảm số lượng round-trip từ mobile.',
      'Dùng Service Mesh khi hệ thống có hàng chục microservices cần mTLS bắt buộc, canary deployment và observability sâu.',
    ],
    whenNotToUse: [
      'Không dùng Service Mesh cho hệ thống nhỏ (dưới 5-10 services) vì chi phí RAM/CPU của sidecar và độ phức tạp vận hành không tương xứng.',
      'Không dùng BFF nếu tất cả client đều dùng chung một cấu trúc API đơn giản hoặc đã dùng GraphQL federation đủ gọn.',
      'Không nhét business logic phức tạp vào API Gateway vì rất khó test và dễ gây lỗi dây chuyền.',
    ],
    misconceptions: [
      {
        myth: 'Đã có Service Mesh thì không cần API Gateway nữa.',
        reality:
          'Service Mesh tối ưu cho giao tiếp nội bộ (east-west), không thay thế được các tính năng biên như API key management, developer portal hay OAuth flow của API Gateway.',
      },
      {
        myth: 'BFF chỉ là một lớp proxy chuyển tiếp request đơn thuần.',
        reality:
          'BFF thực chất là một dịch vụ chuyên biệt giúp chuyển đổi giao thức, tổng hợp dữ liệu song song và che giấu cấu trúc microservices khỏi client.',
      },
      {
        myth: 'Service Mesh không tốn thêm tài nguyên hay độ trễ.',
        reality:
          'Mỗi sidecar proxy đều tiêu tốn CPU/RAM và thêm vài mili-giây độ trễ trên mỗi hop; cần cân nhắc kỹ với các hệ thống yêu cầu ultra-low latency.',
      },
    ],
  },

  'solution-architect:disaster-recovery-chaos-engineering': {
    mentalModel: {
      summary:
        'Disaster Recovery (DR) là kế hoạch và kiến trúc giúp hệ thống phục hồi sau thảm họa lớn dựa trên hai chỉ số cốt lõi: RPO (Recovery Point Objective — lượng dữ liệu tối đa chấp nhận mất) và RTO (Recovery Time Objective — thời gian tối đa hệ thống được phép gián đoạn). Chaos Engineering bổ trợ cho DR bằng cách chủ động tiêm lỗi có kiểm soát vào hệ thống (như tắt node, làm chậm mạng) để phát hiện điểm yếu trước khi sự cố thật xảy ra. Thay vì hy vọng bản sao lưu sẽ hoạt động khi có biến, bạn liên tục chứng minh khả năng chịu lỗi của hệ thống.',
      analogyTitle: 'Diễn tập chữa cháy và tàu ngầm khoang kín',
      analogy:
        'Kế hoạch DR giống như việc thiết kế tàu ngầm với các khoang kín nước và xuồng cứu sinh: RPO là lượng hàng hóa tối đa chấp nhận bỏ lại, còn RTO là thời gian tối đa để toàn bộ thủy thủ đoàn lên xuồng an toàn. Chaos Engineering giống như các buổi diễn tập báo động cháy bất ngờ trên tàu: thay vì đợi cháy thật mới biết cửa thoát hiểm bị kẹt, thuyền trưởng chủ động giả lập cháy ở một khoang nhỏ để kiểm tra phản xạ và thiết bị.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định RPO và RTO theo mức độ quan trọng',
        detail:
          'Phân loại từng dịch vụ (Tier 0, Tier 1, Tier 2) để chốt ngân sách: dịch vụ thanh toán cần RPO gần 0, RTO vài phút; dịch vụ báo cáo có thể chấp nhận RTO vài giờ.',
      },
      {
        step: 2,
        title: 'Chọn chiến lược triển khai DR phù hợp',
        detail:
          'Lựa chọn giữa Backup & Restore (rẻ, RTO cao), Pilot Light (chỉ bật DB replica), Warm Standby (chạy bản thu nhỏ), hoặc Multi-Region Active-Active (RTO gần 0, đắt nhất).',
      },
      {
        step: 3,
        title: 'Thiết lập sao lưu bất biến và tự động hóa Failover',
        detail:
          'Lưu backup ở region khác với chế độ immutable (chống ransomware xóa), đồng thời viết script/runbook tự động chuyển DNS và promote DB replica.',
      },
      {
        step: 4,
        title: 'Thực hành Chaos Engineering có kiểm soát (GameDay)',
        detail:
          'Đặt giả thuyết về trạng thái ổn định (steady state), giới hạn phạm vi ảnh hưởng (blast radius), tiêm lỗi (tắt AZ, tăng latency) và đo xem hệ thống có tự phục hồi đúng RTO/RPO không.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược Disaster Recovery',
      headers: ['Tiêu chí', 'Backup & Restore', 'Pilot Light / Warm Standby', 'Multi-Region Active-Active'],
      rows: [
        ['RTO (Thời gian phục hồi)', 'Giờ đến ngày', 'Phút đến chục phút', 'Giây đến gần bằng 0'],
        ['RPO (Mất dữ liệu tối đa)', 'Giờ (theo chu kỳ backup)', 'Giây đến phút (async replication)', 'Gần 0 (sync/multi-master)'],
        ['Chi phí vận hành', 'Thấp nhất', 'Trung bình', 'Cao nhất (gấp đôi+ hạ tầng)'],
        ['Độ phức tạp đồng bộ dữ liệu', 'Thấp', 'Trung bình', 'Rất cao (xử lý conflict dữ liệu)'],
      ],
    },
    whenToUse: [
      'Hệ thống kinh doanh cốt lõi mà mỗi phút downtime gây thiệt hại tài chính hoặc uy tín nghiêm trọng.',
      'Hệ thống phân tán phức tạp có nhiều dependency ngầm mà không thể đoán trước bằng unit test.',
      'Doanh nghiệp cần đáp ứng yêu cầu kiểm toán (SOC2, ISO 27001, PCI-DSS) về diễn tập phục hồi thảm họa định kỳ.',
    ],
    whenNotToUse: [
      'Chưa có giám sát (monitoring/alerting) và hệ thống backup cơ bản — đừng chạy Chaos Engineering khi chưa biết hệ thống đang khỏe hay yếu.',
      'Môi trường production đang có sự cố thật hoặc lưu lượng cao bất thường (như ngày Black Friday).',
      'Ứng dụng nội bộ nhỏ, không quan trọng, nơi việc dựng lại từ đầu mất ít thời gian hơn đầu tư Active-Active.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần bật Multi-AZ là đã có Disaster Recovery.',
        reality:
          'Multi-AZ bảo vệ khỏi lỗi một trung tâm dữ liệu trong cùng region, nhưng không bảo vệ khỏi lỗi toàn region, lỗi xóa nhầm dữ liệu hoặc lỗi cấu hình lan rộng.',
      },
      {
        myth: 'Chaos Engineering là phá hoại ngẫu nhiên trên production cho vui.',
        reality:
          'Chaos Engineering là quy trình khoa học có giả thuyết rõ ràng, giới hạn blast radius và có nút dừng khẩn cấp (abort condition).',
      },
      {
        myth: 'Có bản backup nghĩa là chắc chắn khôi phục được.',
        reality:
          'Bản backup chưa từng được test restore định kỳ chỉ là một "niềm hy vọng", rất dễ gặp lỗi hỏng file hoặc thiếu quyền khi cần gấp.',
      },
    ],
  },

  'solution-architect:iac-terraform-gitops-devsecops': {
    mentalModel: {
      summary:
        'Infrastructure as Code (IaC) biến toàn bộ hạ tầng (mạng, server, database, quyền) thành mã nguồn khai báo có thể review, kiểm thử và tái tạo giống hệt nhau. GitOps nâng tầm IaC bằng cách lấy Git làm nguồn chân lý duy nhất (Single Source of Truth): mọi thay đổi hạ tầng đều phải đi qua Pull Request và được agent tự động đồng bộ vào môi trường thực tế. DevSecOps tích hợp bảo mật vào ngay từng bước của pipeline đó (quét lỗ hổng IaC, kiểm tra secret, policy-as-code) thay vì đợi đến sát ngày phát hành mới kiểm tra.',
      analogyTitle: 'Bản vẽ kiến trúc tự động thi công có thanh tra an toàn',
      analogy:
        'IaC giống như việc thay vì thuê thợ xây tự nhớ và xây từng viên gạch (click tay trên console), bạn viết một bản vẽ kỹ thuật số chi tiết. GitOps là quy trình mọi sửa đổi bản vẽ đều phải nộp đơn phê duyệt (Pull Request), sau đó robot tự động đối chiếu bản vẽ với công trình thật để sửa đúng phần sai lệch (drift). DevSecOps là hệ thống cảm biến và thanh tra gắn ngay trên dây chuyền, tự động từ chối bản vẽ nếu phát hiện thiếu cửa thoát hiểm hoặc dùng vật liệu kém chất lượng.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Khai báo hạ tầng bằng IaC (Terraform / OpenTofu / Pulumi)',
        detail:
          'Định nghĩa VPC, Kubernetes cluster, database và IAM dưới dạng module tái sử dụng, lưu trữ state tập trung (remote state) có khóa (state locking).',
      },
      {
        step: 2,
        title: 'Quét bảo mật và Policy-as-Code trong CI (DevSecOps)',
        detail:
          'Khi mở Pull Request, CI tự động chạy công cụ như Checkov, tfsec, OPA (Open Policy Agent) và secret scanner để chặn cấu hình hở port, bucket public hoặc lộ API key.',
      },
      {
        step: 3,
        title: 'Review kế hoạch thay đổi (Plan) và Merge vào Git',
        detail:
          'Hệ thống chạy `terraform plan` và comment kết quả lên PR để team review chính xác tài nguyên nào sẽ được tạo, sửa hay xóa trước khi merge.',
      },
      {
        step: 4,
        title: 'Đồng bộ liên tục theo mô hình GitOps (Pull-based)',
        detail:
          'Agent trong cluster (như ArgoCD, Flux) liên tục so sánh trạng thái thực tế với Git; nếu có người sửa tay trên console (configuration drift), hệ thống tự động cảnh báo hoặc đưa về đúng trạng thái trong Git.',
      },
    ],
    comparison: {
      title: 'So sánh Vận hành thủ công, CI Push-based IaC và GitOps Pull-based',
      headers: ['Tiêu chí', 'ClickOps (Thủ công trên Console)', 'CI Push-based IaC', 'GitOps (Pull-based)'],
      rows: [
        ['Khả năng tái tạo môi trường', 'Rất thấp, dễ sai lệch giữa Dev và Prod', 'Cao, dựa trên code và state', 'Rất cao, tự động đối chiếu liên tục'],
        ['Phát hiện Configuration Drift', 'Không có', 'Chỉ phát hiện khi chạy lại pipeline', 'Liên tục (real-time hoặc vài phút/lần)'],
        ['Bảo mật credential triển khai', 'Phân tán cho nhiều admin', 'CI runner phải giữ quyền admin tới cluster', 'Agent nằm trong cluster, không cần mở quyền từ ngoài'],
        ['Kiểm soát thay đổi (Audit)', 'Khó truy vết ai sửa gì, vì sao', 'Có lịch sử Git nhưng vẫn có thể sửa tay', 'Mọi thay đổi đều bắt buộc qua Git PR'],
      ],
    },
    whenToUse: [
      'Quản lý nhiều môi trường (Dev, Staging, Prod) cần đồng nhất cấu hình và hạn chế lỗi do thao tác tay.',
      'Đội ngũ nhiều kỹ sư cùng làm việc trên hạ tầng cloud hoặc Kubernetes cần quy trình review và audit rõ ràng.',
      'Tổ chức cần tuân thủ quy định bảo mật nghiêm ngặt (DevSecOps), tự động chặn cấu hình sai trước khi deploy.',
    ],
    whenNotToUse: [
      'Giai đoạn POC/hackathon rất ngắn hạn chỉ cần dựng nhanh một dịch vụ thử nghiệm rồi xóa.',
      'Đội ngũ chưa có kiến thức cơ bản về Git workflow và quản lý state, dễ gây hỏng state nếu thao tác sai.',
      'Các tác vụ đặc thù một lần không có API hoặc provider hỗ trợ ổn định.',
    ],
    misconceptions: [
      {
        myth: 'Dùng Terraform chạy trên máy cá nhân là đã làm GitOps.',
        reality:
          'GitOps đòi hỏi Git là nguồn chân lý duy nhất và có cơ chế tự động đối chiếu, đồng bộ liên tục (reconciliation loop), không phải chạy tay từ laptop.',
      },
      {
        myth: 'IaC giúp loại bỏ hoàn toàn rủi ro xóa nhầm dữ liệu.',
        reality:
          'Một lệnh `terraform apply` sai có thể xóa cả database production nhanh hơn click tay; cần kết hợp `prevent_destroy`, review `plan` kỹ và phân quyền chặt.',
      },
      {
        myth: 'DevSecOps chỉ là cài thêm tool quét lỗ hổng vào cuối pipeline.',
        reality:
          'DevSecOps là văn hóa và quy trình đưa bảo mật vào sớm nhất có thể (shift-left), từ lúc viết code, thiết kế IaC đến vận hành runtime.',
      },
    ],
  },
};
