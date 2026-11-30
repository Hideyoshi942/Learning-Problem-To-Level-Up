export default [
  {
    id: 'sa-1',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi nào bạn chọn Modular Monolith thay vì Microservices cho một dự án mới? Làm sao đảm bảo Modular Monolith không biến thành Big Ball of Mud?',
    questionEn: 'When would you choose a Modular Monolith over Microservices for a greenfield project, and how do you prevent it from becoming a Big Ball of Mud?',
    topicRef: { trackId: 'solution-architect', slug: 'architecture-styles' },
    timeLimitSec: 300,
    keyPoints: [
      'Đánh giá quy mô team (Conway\'s Law), độ rõ ràng của domain boundary và năng lực DevOps.',
      'Ép buộc boundary bằng tách DB schema per module, chỉ giao tiếp qua public interface/in-process events.',
      'Dùng linter/architecture tests (như ArchUnit, dependency-cruiser) để chặn import chéo internal.'
    ],
    redFlags: [
      'Trả lời "luôn dùng Microservices vì hiện đại" hoặc "Monolith không bao giờ scale được".',
      'Không đề cập đến việc tách biệt dữ liệu (database boundary) giữa các module.'
    ],
    followUps: [
      'Nếu một module trong Modular Monolith đột ngột cần scale gấp 10 lần các module khác, bạn tách nó ra như thế nào?',
      'Làm sao xử lý transaction xuyên suốt 2 module trong Modular Monolith?'
    ],
    sampleFramework: '1. Context (Team size & Domain maturity) -> 2. Boundary enforcement (Code + DB schema) -> 3. Extraction path (Strangler/Outbox).'
  },
  {
    id: 'sa-2',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Một stakeholder yêu cầu hệ thống phải đạt 99.999% (Five Nines) availability. Bạn sẽ phản biện và tư vấn như thế nào?',
    questionEn: 'A stakeholder demands 99.999% (Five Nines) availability for a new system. How would you push back and advise them?',
    topicRef: { trackId: 'solution-architect', slug: 'nfr-capacity-tradeoffs' },
    timeLimitSec: 240,
    keyPoints: [
      'Quy đổi 99.999% thành con số thực tế: chỉ ~5.26 phút downtime/năm (~26 giây/tháng).',
      'Phân tích chi phí: đòi hỏi Multi-Region Active-Active, zero-downtime deployment, automated failover không cần con người.',
      'Đề xuất Tiered SLO (ví dụ: 99.99% cho luồng thanh toán, 99.9% cho báo cáo) gắn với thiệt hại kinh doanh thực tế.'
    ],
    redFlags: [
      'Đồng ý ngay lập tức mà không hỏi về ngân sách hay tác động kinh doanh.',
      'Nhầm lẫn giữa 99.9% và 99.999%.'
    ],
    followUps: [
      'Nếu bên thứ 3 (như cổng thanh toán) chỉ cam kết 99.9%, hệ thống của bạn có đạt 99.999% được không?',
      'Error Budget dùng để làm gì khi team muốn release tính năng mới?'
    ],
    sampleFramework: '1. Quantify downtime -> 2. Cost & Complexity reality check -> 3. Business impact alignment -> 4. Tiered SLO proposal.'
  },
  {
    id: 'sa-3',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Giải thích định lý CAP và PACELC. Hãy cho ví dụ thực tế khi bạn chọn AP thay vì CP và ngược lại.',
    questionEn: 'Explain CAP and PACELC theorems. Give real-world examples of when you would choose AP over CP and vice versa.',
    topicRef: { trackId: 'solution-architect', slug: 'nfr-capacity-tradeoffs' },
    timeLimitSec: 240,
    keyPoints: [
      'Partition (P) là điều kiện tất yếu trong mạng phân tán; khi có P chỉ được chọn C hoặc A.',
      'CP: Giao dịch số dư ví điện tử, đặt vé máy bay (không thể bán trùng ghế).',
      'AP: Bảng tin mạng xã hội, giỏ hàng e-commerce (DynamoDB), hệ thống rút gọn link (ưu tiên đọc nhanh).'
    ],
    redFlags: [
      'Nói rằng hệ thống có thể đạt cả C, A và P cùng lúc.',
      'Không giải thích được phần ELC (Else Latency vs Consistency) của PACELC.'
    ],
    followUps: [
      'Trong hệ thống AP, làm thế nào để giải quyết xung đột dữ liệu khi mạng nối lại?',
      'Eventual Consistency có nghĩa là dữ liệu sẽ mất vĩnh viễn không?'
    ],
    sampleFramework: '1. CAP definition -> 2. PACELC extension -> 3. Concrete CP vs AP use cases.'
  },
  {
    id: 'sa-4',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Hãy ước lượng Back-of-the-Envelope (QPS, Storage, Bandwidth) cho một hệ thống Chat nội bộ có 500,000 DAU.',
    questionEn: 'Perform a back-of-the-envelope estimation (QPS, Storage, Bandwidth) for an internal chat system with 500,000 DAU.',
    topicRef: { trackId: 'solution-architect', slug: 'nfr-capacity-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Giả định rõ ràng: ví dụ mỗi user gửi 40 tin nhắn/ngày -> 20M messages/ngày.',
      'Average QPS = 20M / 86,400 ≈ 230 QPS; Peak QPS (3x-5x) ≈ 700 - 1,150 QPS.',
      'Storage: mỗi tin nhắn ~200 bytes -> 4 GB/ngày -> ~1.46 TB/năm (chưa tính media & replication).'
    ],
    redFlags: [
      'Đoán mò con số mà không nêu giả định đầu vào.',
      'Quên nhân với Peak multiplier hoặc Replication factor.'
    ],
    followUps: [
      'Nếu 10% tin nhắn có đính kèm ảnh (trung bình 1MB), storage và bandwidth thay đổi thế nào?',
      'Với 500k DAU, bạn chọn giao thức gì để push tin nhắn real-time?'
    ],
    sampleFramework: '1. State assumptions -> 2. Calculate Avg & Peak QPS -> 3. Calculate Storage (with retention & replica) -> 4. Bandwidth.'
  },
  {
    id: 'sa-5',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Trong AWS/Cloud, Multi-AZ và Multi-Region khác nhau thế nào? Khi nào doanh nghiệp thực sự cần Multi-Region?',
    questionEn: 'In Cloud architecture, how do Multi-AZ and Multi-Region differ? When does a business truly need Multi-Region?',
    topicRef: { trackId: 'solution-architect', slug: 'cloud-infra-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Multi-AZ: cùng vùng địa lý, latency <2ms, chống lỗi 1 Data Center, hỗ trợ Sync Replication.',
      'Multi-Region: khác vùng địa lý, latency cao, tốn phí cross-region transfer, chống thảm họa toàn vùng.',
      'Chỉ cần Multi-Region khi: yêu cầu RPO/RTO cực thấp cho disaster recovery, tuân thủ Data Residency (GDPR), hoặc tối ưu latency cho user toàn cầu.'
    ],
    redFlags: [
      'Đề xuất Multi-Region Active-Active cho mọi ứng dụng nhỏ.',
      'Không nhắc đến chi phí và độ phức tạp đồng bộ dữ liệu xuyên vùng.'
    ],
    followUps: [
      'Làm sao route user đến Region gần nhất?',
      'Chiến lược Backup & Restore (Pilot Light vs Warm Standby) khác nhau thế nào?'
    ],
    sampleFramework: '1. Physical & Latency difference -> 2. Replication trade-offs -> 3. Business drivers for Multi-Region.'
  },
  {
    id: 'sa-6',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Hóa đơn Cloud của công ty tăng 40% trong 2 tháng dù lượng traffic không đổi. Bạn sẽ điều tra và tối ưu (FinOps) theo trình tự nào?',
    questionEn: 'Your company\'s cloud bill increased by 40% in 2 months despite flat traffic. How would you investigate and optimize it (FinOps)?',
    topicRef: { trackId: 'solution-architect', slug: 'cloud-infra-architecture' },
    timeLimitSec: 300,
    keyPoints: [
      'Kiểm tra Cost Explorer/Billing breakdown theo service và tag (Compute, Data Transfer, Storage, Logs).',
      'Tìm các "silent killers": NAT Gateway data transfer, Cross-AZ traffic, unattached EBS volumes, log retention vô hạn.',
      'Tối ưu dài hạn: Right-sizing, Savings Plans/Reserved Instances cho baseline, Spot cho batch.'
    ],
    redFlags: [
      'Chỉ đề xuất tắt bớt server mà không phân tích nguyên nhân gốc.',
      'Bỏ qua chi phí Data Transfer và Observability/Logs.'
    ],
    followUps: [
      'Làm sao gắn trách nhiệm chi phí (chargeback/showback) cho từng team?',
      'Unit economics trong FinOps là gì?'
    ],
    sampleFramework: '1. Audit & Tagging -> 2. Quick wins (Idle resources, Data transfer, Logs) -> 3. Commitment & Architecture optimization.'
  },
  {
    id: 'sa-7',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Thiết kế mạng VPC theo nguyên tắc Zero-Trust cho một ứng dụng Web 3 tầng. Làm sao để app kết nối tới S3/DynamoDB mà không đi qua Internet?',
    questionEn: 'Design a Zero-Trust VPC network for a 3-tier web app. How can the app connect to S3/DynamoDB without traversing the public Internet?',
    topicRef: { trackId: 'solution-architect', slug: 'cloud-infra-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      '3 lớp subnet: Public (ALB, NAT), Private (App), Isolated (DB).',
      'Dùng VPC Gateway Endpoint (cho S3, DynamoDB) hoặc Interface Endpoint (PrivateLink) để traffic đi hoàn toàn trong mạng nội bộ Cloud.',
      'Zero-Trust: Security Group theo nguyên tắc least privilege, mTLS giữa các service, IAM Role thay cho static keys.'
    ],
    redFlags: [
      'Đặt Database ở Public Subnet.',
      'Dùng 0.0.0.0/0 cho các cổng nội bộ hoặc hardcode AWS Access Key.'
    ],
    followUps: [
      'Sự khác biệt giữa Security Group (stateful) và Network ACL (stateless) là gì?',
      'Làm sao Dev truy cập vào DB trong Isolated Subnet để debug khi cần?'
    ],
    sampleFramework: '1. Subnet isolation -> 2. VPC Endpoints -> 3. Identity & mTLS (Zero-Trust).'
  },
  {
    id: 'sa-8',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn phải đưa ra một quyết định kiến trúc gây tranh cãi (ví dụ chọn công nghệ hoặc đánh đổi technical debt). Bạn đã làm thế nào để thuyết phục team?',
    questionEn: 'Tell me about a time you had to make a controversial architectural decision. How did you align the team?',
    topicRef: { trackId: 'solution-architect', slug: 'adr-rfc-tech-spec' },
    timeLimitSec: 300,
    keyPoints: [
      'Lắng nghe quan điểm đối lập, xác định các tiêu chí chung (NFR, timeline, team skill).',
      'Dùng RFC và Weighted Trade-off Matrix để đưa cuộc thảo luận về dữ liệu khách quan.',
      'Ghi nhận quyết định và cả các nhược điểm chấp nhận vào ADR.'
    ],
    redFlags: [
      'Dùng quyền lực ("tôi là Architect nên phải nghe tôi") để áp đặt.',
      'Không thừa nhận nhược điểm của phương án mình chọn.'
    ],
    followUps: [
      'Nếu sau 6 tháng quyết định đó chứng minh là sai, bạn xử lý thế nào?',
      'Làm sao cân bằng giữa tốc độ ra mắt sản phẩm và chất lượng kiến trúc?'
    ],
    sampleFramework: 'STAR: Situation -> Task -> Action (RFC + Trade-off Matrix + Alignment) -> Result.'
  },
  {
    id: 'sa-9',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'ADR (Architecture Decision Record) khác gì với RFC (Request for Comments)? Tại sao không nên sửa hoặc xóa ADR cũ?',
    questionEn: 'How does an ADR differ from an RFC? Why should you never edit or delete an old ADR?',
    topicRef: { trackId: 'solution-architect', slug: 'adr-rfc-tech-spec' },
    timeLimitSec: 180,
    keyPoints: [
      'RFC là tài liệu đề xuất để thảo luận, phản biện trước khi chốt; ADR là bản ghi nhận quyết định đã được thông qua.',
      'ADR là immutable history: giúp nhân sự mới hiểu bối cảnh và ràng buộc tại thời điểm ra quyết định.',
      'Khi thay đổi quyết định, tạo ADR mới và đánh dấu ADR cũ là "Superseded by ADR-XXXX".'
    ],
    redFlags: [
      'Coi ADR và RFC là một.',
      'Nói rằng nên xóa ADR cũ để repo gọn hơn.'
    ],
    followUps: [
      'Những quyết định nào xứng đáng viết ADR, những quyết định nào không cần?',
      'Nên lưu ADR ở đâu (Git repo hay Confluence/Notion)?'
    ],
    sampleFramework: '1. Purpose comparison -> 2. Immutability & Context preservation -> 3. Superseded workflow.'
  },
  {
    id: 'sa-10',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Công ty muốn chuyển một hệ thống Monolith cũ (10 năm tuổi, không có unit test) sang kiến trúc hiện đại. Bạn có đồng ý "viết lại từ đầu" (Big Bang Rewrite) không? Tại sao?',
    questionEn: 'The company wants to modernize a 10-year-old monolith with no unit tests. Would you agree to a Big Bang Rewrite? Why or why not?',
    topicRef: { trackId: 'solution-architect', slug: 'legacy-migration' },
    timeLimitSec: 300,
    keyPoints: [
      'Phản đối Big Bang Rewrite vì rủi ro cực cao, mất nhiều tháng/năm không có giá trị bàn giao, dễ dính "Second System Effect".',
      'Đề xuất Strangler Fig Pattern: bọc ngoài bằng API Gateway, tách từng domain có giá trị kinh doanh cao nhất trước.',
      'Viết characterization tests (integration/contract tests) quanh phần sắp tách để đảm bảo không phá vỡ hành vi cũ.'
    ],
    redFlags: [
      'Đồng ý viết lại toàn bộ từ đầu trong 6 tháng.',
      'Không có kế hoạch kiểm thử hành vi cũ trước khi tách.'
    ],
    followUps: [
      'Làm sao thuyết phục Business đầu tư thời gian cho việc tách dần thay vì chỉ làm tính năng mới?',
      'Khi nào thì việc viết lại hoàn toàn (rewrite) mới thực sự hợp lý?'
    ],
    sampleFramework: '1. Risks of Big Bang -> 2. Strangler Fig strategy -> 3. Safety net (Contract tests + Incremental delivery).'
  },
  {
    id: 'sa-11',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Làm thế nào để thực hiện thay đổi Database Schema (ví dụ tách 1 bảng lớn hoặc đổi tên cột) trên hệ thống đang chạy 24/7 mà không có downtime?',
    questionEn: 'How do you perform breaking database schema changes (e.g., renaming a column or splitting a table) on a 24/7 system with zero downtime?',
    topicRef: { trackId: 'solution-architect', slug: 'legacy-migration' },
    timeLimitSec: 240,
    keyPoints: [
      'Áp dụng mẫu Expand-and-Contract (3 giai đoạn).',
      'Expand: Thêm cột/bảng mới, giữ nguyên cột cũ. Deploy code mới ghi cả 2 (dual-write), đọc ưu tiên cột mới (fallback cột cũ).',
      'Backfill dữ liệu lịch sử -> Contract: Khi 100% traffic đã dùng code mới và data đã sạch, mới xóa cột cũ.'
    ],
    redFlags: [
      'Chạy ALTER TABLE RENAME/DROP trực tiếp trên production.',
      'Không tính đến việc trong lúc rolling deploy, cả phiên bản app cũ và mới cùng chạy song song.'
    ],
    followUps: [
      'Nếu bảng có 100 triệu dòng, chạy script backfill thế nào để không làm sập DB?',
      'Làm sao xử lý nếu cần rollback giữa chừng?'
    ],
    sampleFramework: '1. Expand (Backward-compatible) -> 2. Dual-write & Backfill -> 3. Switch Read -> 4. Contract.'
  },
  {
    id: 'sa-12',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Dual-Write giữa DB cũ và Service mới rất dễ bị lệch dữ liệu (inconsistency) nếu một bên ghi thành công còn bên kia lỗi. Bạn xử lý vấn đề này thế nào?',
    questionEn: 'Dual-writing to a legacy DB and a new service can easily cause data inconsistency on partial failures. How do you handle this?',
    topicRef: { trackId: 'solution-architect', slug: 'legacy-migration' },
    timeLimitSec: 240,
    keyPoints: [
      'Tránh 2PC (Two-Phase Commit) vì chậm và dễ block.',
      'Dùng Change Data Capture (CDC - như Debezium) đọc từ transaction log (WAL/binlog) của DB cũ để đẩy sang hệ thống mới bất đồng bộ.',
      'Kết hợp Reconciliation / Data Parity job chạy định kỳ để phát hiện và tự động sửa (heal) các bản ghi lệch.'
    ],
    redFlags: [
      'Cố gắng dùng distributed transaction (2PC) qua HTTP.',
      'Không có cơ chế kiểm tra đối soát dữ liệu (parity check).'
    ],
    followUps: [
      'CDC có đảm bảo thứ tự sự kiện (ordering) không?',
      'Khi cutover sang hệ thống mới, làm sao đảm bảo không mất dữ liệu đang nằm trong queue?'
    ],
    sampleFramework: '1. Why naive dual-write fails -> 2. CDC / Outbox pattern -> 3. Parity verification & healing.'
  },
  {
    id: 'sa-13',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Trong Event-Driven Architecture, làm sao đảm bảo hệ thống xử lý tin nhắn an toàn khi Message Broker có thể gửi trùng lặp (at-least-once delivery)?',
    questionEn: 'In Event-Driven Architecture, how do you ensure safe message processing when the broker guarantees at-least-once delivery (possible duplicates)?',
    topicRef: { trackId: 'solution-architect', slug: 'architecture-styles' },
    timeLimitSec: 240,
    keyPoints: [
      'Thiết kế Consumer có tính Idempotency: xử lý 1 message nhiều lần cho kết quả như 1 lần.',
      'Sử dụng Idempotency Key (event_id / request_id) lưu trong DB (Unique Constraint) hoặc Redis.',
      'Kết hợp Dead-Letter Queue (DLQ) cho các message lỗi liên tục để không làm tắc nghẽn partition.'
    ],
    redFlags: [
      'Tin rằng Kafka/RabbitMQ mặc định có exactly-once mà không cần làm gì ở tầng app.',
      'Không xử lý poison-pill messages (gây infinite retry loop).'
    ],
    followUps: [
      'Transactional Outbox Pattern giải quyết vấn đề gì khi publish event?',
      'Làm sao giữ thứ tự xử lý (ordering) cho các event của cùng một user?'
    ],
    sampleFramework: '1. Acknowledge at-least-once reality -> 2. Idempotency key + Unique constraint -> 3. DLQ & Retry backoff.'
  },
  {
    id: 'sa-14',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Một trang dashboard cần gọi 8 microservices để lấy dữ liệu, khiến p99 latency lên tới 2.5 giây. Bạn sẽ tối ưu kiến trúc này như thế nào?',
    questionEn: 'A dashboard page calls 8 microservices, resulting in a 2.5s p99 latency. How would you architecturally optimize this?',
    topicRef: { trackId: 'solution-architect', slug: 'nfr-capacity-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Áp dụng BFF (Backend for Frontend) / API Composition để gọi song song (parallel fan-out) thay vì tuần tự.',
      'Áp dụng CQRS / Materialized View: đồng bộ dữ liệu từ 8 service qua events về một Read Store tối ưu sẵn cho Dashboard.',
      'Dùng Caching (Redis/CDN) với Stale-While-Revalidate và Graceful Degradation (nếu 1 widget phụ lỗi vẫn render 7 widget còn lại).'
    ],
    redFlags: [
      'Chỉ đề xuất tăng CPU/RAM cho 8 service.',
      'Để Frontend tự gọi 8 API trực tiếp qua mạng di động.'
    ],
    followUps: [
      'CQRS mang lại đánh đổi (trade-off) gì về độ phức tạp?',
      'Làm sao xử lý timeout khi 1 trong 8 service bị chậm?'
    ],
    sampleFramework: '1. Parallelism & BFF -> 2. CQRS / Read Replica -> 3. Caching & Circuit Breaker / Graceful Degradation.'
  },
  {
    id: 'sa-15',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Khi thiết kế một hệ thống mới, bạn làm sao để cân bằng giữa việc phục vụ yêu cầu hiện tại và khả năng mở rộng trong tương lai (avoiding over-engineering)?',
    questionEn: 'When designing a new system, how do you balance current requirements against future scalability without over-engineering?',
    topicRef: { trackId: 'solution-architect', slug: 'architecture-styles' },
    timeLimitSec: 240,
    keyPoints: [
      'Nguyên tắc YAGNI & Evolutionary Architecture: thiết kế cho quy mô gấp 5-10x hiện tại, không phải 1000x.',
      'Tập trung vào "Two-way door decisions" (dễ đảo ngược) vs "One-way door decisions" (khó sửa như chọn DB chính, tách boundary).',
      'Giữ code/data boundary sạch (Modular Monolith, Hexagonal) để dễ mở rộng khi thực sự cần.'
    ],
    redFlags: [
      'Thiết kế kiến trúc kiểu Google/Netflix cho sản phẩm mới có 100 user.',
      'Không phân biệt được quyết định nào khó sửa (one-way door) và quyết định nào dễ sửa.'
    ],
    followUps: [
      'Cho ví dụ một "One-way door decision" trong sự nghiệp của bạn.',
      'Làm sao nhận biết dấu hiệu hệ thống đang bị over-engineered?'
    ],
    sampleFramework: '1. 10x rule (not 1000x) -> 2. One-way vs Two-way doors -> 3. Clean boundaries for future evolution.'
  }
];
