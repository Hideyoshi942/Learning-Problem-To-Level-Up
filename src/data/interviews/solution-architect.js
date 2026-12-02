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
  },
  {
    id: 'sa-16',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Tại sao không nên chạy các câu query báo cáo OLAP nặng trực tiếp trên Primary OLTP Database? Bạn sẽ thiết kế luồng đồng bộ dữ liệu sang OLAP như thế nào?',
    questionEn: 'Why should heavy OLAP analytical queries never run directly on a Primary OLTP Database, and how would you design the data sync pipeline to OLAP?',
    topicRef: { trackId: 'solution-architect', slug: 'data-architecture-streaming' },
    timeLimitSec: 240,
    keyPoints: [
      'OLAP quét hàng triệu dòng làm ô nhiễm buffer pool, chiếm dụng Disk I/O và gây lock contention cho giao dịch OLTP.',
      'Dùng Change Data Capture (Debezium đọc WAL) đẩy sự kiện vào Kafka theo thời gian thực.',
      'Sink từ Kafka vào ClickHouse / BigQuery / Apache Iceberg để phục vụ BI & Analytics.'
    ],
    redFlags: [
      'Đề xuất chạy `SELECT * FROM orders` bằng cronjob mỗi 5 phút trên Primary DB.',
      'Không phân biệt được row-oriented (OLTP) và column-oriented (OLAP).'
    ],
    followUps: [
      'Nếu hệ thống cần bắt cả thao tác DELETE ở OLTP thì CDC xử lý thế nào?',
      'Làm sao xử lý trường hợp event CDC đến trễ hoặc bị trùng lặp (duplicate)?'
    ],
    sampleFramework: '1. Workload isolation (Row vs Column) -> 2. WAL-based CDC (Debezium + Kafka) -> 3. Idempotent Sink to OLAP.'
  },
  {
    id: 'sa-17',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'So sánh kiến trúc Lambda và Kappa. Khi nào bạn chọn Kappa thay vì Lambda cho hệ thống xử lý dữ liệu lớn?',
    questionEn: 'Compare Lambda and Kappa architectures. When would you choose Kappa over Lambda for a large-scale data platform?',
    topicRef: { trackId: 'solution-architect', slug: 'data-architecture-streaming' },
    timeLimitSec: 240,
    keyPoints: [
      'Lambda duy trì 2 pipeline song song (Batch + Speed) gây tốn công sức maintain 2 codebase và dễ lệch logic.',
      'Kappa chỉ dùng 1 luồng Streaming (Kafka + Flink/Spark Streaming) và lưu trữ log dài hạn (hoặc Lakehouse) để replay khi cần tính lại.',
      'Chọn Kappa khi bài toán có thể biểu diễn dưới dạng stream processing và team muốn tối ưu chi phí vận hành.'
    ],
    redFlags: [
      'Nói rằng Kappa không bao giờ có thể tính toán lại dữ liệu lịch sử.',
      'Không đề cập đến chi phí maintain 2 codebase của Lambda.'
    ],
    followUps: [
      'Nếu cần tính lại dữ liệu của 2 năm trước trong kiến trúc Kappa, bạn lưu trữ raw events ở đâu?',
      'Apache Iceberg đóng vai trò gì trong mô hình Lakehouse?'
    ],
    sampleFramework: '1. Lambda (Batch + Speed) -> 2. Kappa (Unified Stream + Replay) -> 3. Decision criteria.'
  },
  {
    id: 'sa-18',
    role: 'Solution Architect',
    level: 'Mid',
    round: 'Technical',
    questionVi: 'Schema Registry trong Kafka dùng để làm gì? Giải thích sự khác nhau giữa BACKWARD và FORWARD compatibility.',
    questionEn: 'What is the purpose of a Schema Registry in Kafka, and what is the difference between BACKWARD and FORWARD compatibility?',
    topicRef: { trackId: 'solution-architect', slug: 'data-architecture-streaming' },
    timeLimitSec: 180,
    keyPoints: [
      'Schema Registry quản lý phiên bản Avro/Protobuf/JSON Schema tập trung, ngăn producer gửi dữ liệu làm gãy consumer.',
      'BACKWARD: Consumer dùng schema mới đọc được dữ liệu do Producer cũ ghi (ví dụ: thêm field optional có default).',
      'FORWARD: Consumer dùng schema cũ đọc được dữ liệu do Producer mới ghi (ví dụ: xóa field optional).'
    ],
    redFlags: [
      'Nhầm lẫn Schema Registry với Database Migration tool (Flyway/Liquibase).',
      'Không biết cách thêm field mới an toàn mà không phá vỡ compatibility.'
    ],
    followUps: [
      'Khi nâng cấp hệ thống theo kiểu rolling deployment, bạn nên deploy Consumer trước hay Producer trước với chế độ BACKWARD?',
      'Tại sao Avro/Protobuf thường được ưu tiên hơn JSON trong Kafka?'
    ],
    sampleFramework: '1. Contract enforcement -> 2. BACKWARD vs FORWARD -> 3. Deployment order.'
  },
  {
    id: 'sa-19',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Trong kiến trúc Multi-Tenant SaaS, hãy so sánh 3 mô hình Silo, Bridge và Pool. Bạn sẽ chọn mô hình nào cho một startup B2B vừa có khách SME vừa có khách Enterprise?',
    questionEn: 'In a Multi-Tenant SaaS architecture, compare Silo, Bridge, and Pool models. Which would you choose for a B2B startup serving both SMEs and Enterprise clients?',
    topicRef: { trackId: 'solution-architect', slug: 'multi-tenant-saas-architecture' },
    timeLimitSec: 300,
    keyPoints: [
      'Silo: mỗi tenant 1 DB riêng (cô lập cao, đắt). Bridge: chung DB, tách schema. Pool: chung DB, chung bảng, phân biệt bằng `tenant_id` (rẻ, dễ scale).',
      'Đề xuất mô hình Hybrid: Pool cho gói Free/SME để tối ưu chi phí, Silo/Bridge cho Enterprise có yêu cầu compliance (SOC2/HIPAA) hoặc data residency.',
      'Dùng Tenant Routing / Catalog để map `tenantId` tới đúng connection string.'
    ],
    redFlags: [
      'Chọn Silo cho toàn bộ 10,000 khách hàng miễn phí.',
      'Không đề cập đến bài toán schema migration khi có hàng nghìn database/schema.'
    ],
    followUps: [
      'Làm sao chạy database migration đồng loạt trên 500 Silo/Bridge schemas an toàn?',
      'Làm sao di chuyển một khách hàng từ Pool lên Silo khi họ nâng cấp gói Enterprise?'
    ],
    sampleFramework: '1. Silo vs Bridge vs Pool trade-offs -> 2. Hybrid tiering -> 3. Tenant routing & migration.'
  },
  {
    id: 'sa-20',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Làm thế nào để đảm bảo tuyệt đối không bao giờ xảy ra rò rỉ dữ liệu chéo giữa các Tenant trong mô hình Pool (dùng chung bảng)?',
    questionEn: 'How do you guarantee zero cross-tenant data leakage in a Pool multi-tenant database model?',
    topicRef: { trackId: 'solution-architect', slug: 'multi-tenant-saas-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Bật PostgreSQL Row-Level Security (RLS) với `FORCE ROW LEVEL SECURITY` và thiết lập `SET LOCAL app.current_tenant` trong mỗi transaction.',
      'Kết nối DB bằng application role không phải superuser để tránh bypass RLS.',
      'Luôn prefix `tenant:{tenantId}:*` cho toàn bộ Redis cache keys và S3 object paths; trích xuất `tenantId` từ verified JWT chứ không tin client body.'
    ],
    redFlags: [
      'Chỉ dựa vào việc nhắc lập trình viên nhớ viết `WHERE tenant_id = ?` bằng tay.',
      'Quên mất tầng Cache (Redis) hoặc Object Storage (S3) cũng có thể làm lộ dữ liệu chéo.'
    ],
    followUps: [
      'Nếu dùng connection pooler như PgBouncer ở chế độ Transaction Pooling, `SET LOCAL` hoạt động ra sao?',
      'Làm sao viết integration test tự động kiểm tra tenant isolation?'
    ],
    sampleFramework: '1. DB-level enforcement (PostgreSQL RLS) -> 2. Cache/Storage key prefixing -> 3. Trusted JWT context.'
  },
  {
    id: 'sa-21',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Giải thích bài toán Noisy Neighbor trong Multi-Tenant SaaS và các kỹ thuật giảm thiểu ở tầng API, Database và Background Queue.',
    questionEn: 'Explain the Noisy Neighbor problem in Multi-Tenant SaaS and how to mitigate it at the API, Database, and Background Queue layers.',
    topicRef: { trackId: 'solution-architect', slug: 'multi-tenant-saas-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'API: Per-Tenant Rate Limiting (Token Bucket) và Quota theo gói cước.',
      'Database: Statement timeout, giới hạn connection pool per tenant hoặc tách Read Replica/Silo cho tenant nặng.',
      'Queue: Fair Queuing / Shuffle Sharding hoặc Dedicated Worker Pool cho bulk import/export.'
    ],
    redFlags: [
      'Chỉ đặt Global Rate Limit cho toàn hệ thống (1 tenant spam làm sập tất cả tenant khác).',
      'Đẩy toàn bộ background job của mọi tenant vào chung 1 FIFO queue.'
    ],
    followUps: [
      'Shuffle Sharding giúp cô lập blast radius như thế nào?',
      'Làm sao phát hiện sớm một tenant đang gây Noisy Neighbor?'
    ],
    sampleFramework: '1. Define Noisy Neighbor -> 2. API Rate Limit -> 3. DB & Queue isolation.'
  },
  {
    id: 'sa-22',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Kiến trúc Zero-Trust khác gì với mô hình bảo mật Castle-and-Moat truyền thống? Làm sao triển khai Zero-Trust cho giao tiếp giữa các Microservices?',
    questionEn: 'How does Zero-Trust architecture differ from traditional Castle-and-Moat security, and how do you implement it for microservice-to-microservice communication?',
    topicRef: { trackId: 'solution-architect', slug: 'zero-trust-security-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Castle-and-Moat tin tưởng mạng nội bộ sau Firewall/VPN; Zero-Trust áp dụng "Never Trust, Always Verify" và "Assume Breach".',
      'Triển khai mTLS (Mutual TLS) kết hợp Workload Identity (SPIFFE/SPIRE) để xác thực 2 chiều và tự động rotate chứng chỉ.',
      'Áp dụng Network Micro-segmentation (Default-Deny NetworkPolicy) và Least-Privilege AuthorizationPolicy.'
    ],
    redFlags: [
      'Cho rằng chỉ cần đặt các service trong cùng Private VPC là đã an toàn.',
      'Dùng static API key dùng chung cho mọi service nội bộ.'
    ],
    followUps: [
      'Tại sao nên giao việc terminate mTLS cho Sidecar Proxy (Envoy/Istio) thay vì tự code trong app?',
      'SPIFFE ID có cấu trúc như thế nào?'
    ],
    sampleFramework: '1. Castle-and-Moat vs Zero-Trust -> 2. mTLS + SPIFFE Workload Identity -> 3. Micro-segmentation.'
  },
  {
    id: 'sa-23',
    role: 'Solution Architect',
    level: 'Mid',
    round: 'Technical',
    questionVi: 'Tại sao nên dùng Dynamic Secrets (như HashiCorp Vault) thay vì Static Secrets trong `.env`? Cơ chế hoạt động của Secret Rotation không downtime là gì?',
    questionEn: 'Why should you use Dynamic Secrets (e.g., HashiCorp Vault) instead of static secrets in `.env` files, and how does zero-downtime secret rotation work?',
    topicRef: { trackId: 'solution-architect', slug: 'zero-trust-security-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Static secrets dễ bị lộ qua Git/log và tồn tại vĩnh viễn; Dynamic secrets cấp credential tạm thời theo từng pod/session với TTL ngắn.',
      'Zero-downtime rotation: tạo credential mới song song với credential cũ (dual-valid window) hoặc renew trước khi hết hạn (ở ~70% TTL) rồi mới thu hồi credential cũ.',
      'Kết hợp KMS Envelope Encryption để bảo vệ dữ liệu nhạy cảm.'
    ],
    redFlags: [
      'Đề xuất restart toàn bộ production pods mỗi lần đổi mật khẩu DB.',
      'Lưu plaintext secrets trong repository hoặc Docker image.'
    ],
    followUps: [
      'Nếu ứng dụng đang giữ connection pool tới DB mà lease hết hạn, điều gì xảy ra?',
      'Envelope Encryption (DEK + KEK) hoạt động như thế nào?'
    ],
    sampleFramework: '1. Risks of static secrets -> 2. Dynamic secrets & TTL -> 3. Zero-downtime rotation pattern.'
  },
  {
    id: 'sa-24',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Một service xử lý ảnh bị dính lỗ hổng SSRF. Kiến trúc Zero-Trust giúp ngăn chặn Lateral Movement (di chuyển ngang) trong tình huống này như thế nào?',
    questionEn: 'An image-processing service is compromised via SSRF. How does Zero-Trust architecture prevent lateral movement in this scenario?',
    topicRef: { trackId: 'solution-architect', slug: 'zero-trust-security-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Kubernetes NetworkPolicy (Default-Deny Egress) chặn service ảnh gọi tới các IP nội bộ không được phép (như Payment Service hoặc Metadata IP 169.254.169.254).',
      'Ngay cả khi gọi được tới port của service khác, kết nối bị từ chối vì thiếu chứng chỉ mTLS và AuthorizationPolicy hợp lệ.',
      'Workload Identity tách biệt đảm bảo service ảnh không có quyền lấy secret của Payment DB từ Vault.'
    ],
    redFlags: [
      'Chỉ đề xuất vá code SSRF mà không có lớp phòng thủ chiều sâu (Defense in Depth).',
      'Quên chặn Cloud Metadata Endpoint (IMDSv2).'
    ],
    followUps: [
      'IMDSv2 trên AWS giúp chống SSRF như thế nào?',
      'Làm sao phát hiện sớm hành vi quét mạng nội bộ từ một pod bị chiếm quyền?'
    ],
    sampleFramework: '1. Egress NetworkPolicy -> 2. mTLS + AuthZ -> 3. Least-privilege IAM/Vault.'
  },
  {
    id: 'sa-25',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Phân biệt vai trò của API Gateway, BFF (Backend-for-Frontend) và Service Mesh. Khi nào bạn cần cả 3 trong cùng một hệ thống?',
    questionEn: 'Differentiate between an API Gateway, a BFF (Backend-for-Frontend), and a Service Mesh. When do you need all three in the same architecture?',
    topicRef: { trackId: 'solution-architect', slug: 'api-gateway-bff-service-mesh' },
    timeLimitSec: 300,
    keyPoints: [
      'API Gateway (North-South): TLS, Rate Limit, WAF, JWT verification, routing ở biên.',
      'BFF: tổng hợp dữ liệu và tối ưu payload riêng cho từng loại client (Mobile BFF vs Web BFF).',
      'Service Mesh (East-West): mTLS, service discovery, retry, circuit breaker, tracing giữa các microservice nội bộ.'
    ],
    redFlags: [
      'Nhồi toàn bộ logic gộp dữ liệu UI vào API Gateway.',
      'Cài Service Mesh cho hệ thống chỉ có 2-3 services đơn giản (over-engineering).'
    ],
    followUps: [
      'Ai nên là người sở hữu và maintain code của BFF?',
      'Service Mesh Sidecar Proxy (Envoy) ảnh hưởng thế nào đến latency và memory?'
    ],
    sampleFramework: '1. North-South (Gateway) -> 2. Client-specific Aggregation (BFF) -> 3. East-West (Mesh).'
  },
  {
    id: 'sa-26',
    role: 'Solution Architect',
    level: 'Mid',
    round: 'Technical',
    questionVi: 'So sánh gRPC và REST/JSON. Tại sao mô hình phổ biến hiện nay là REST/GraphQL ở biên (Edge) và gRPC ở nội bộ (East-West)?',
    questionEn: 'Compare gRPC and REST/JSON. Why is it common to use REST/GraphQL at the edge and gRPC for internal East-West communication?',
    topicRef: { trackId: 'solution-architect', slug: 'api-gateway-bff-service-mesh' },
    timeLimitSec: 210,
    keyPoints: [
      'REST/JSON dễ debug, tương thích mọi trình duyệt và công cụ bên thứ 3.',
      'gRPC dùng HTTP/2 + Protobuf nhị phân, payload nhỏ hơn 3-5x, parse nhanh, hỗ trợ streaming 2 chiều và contract chặt chẽ.',
      'Trình duyệt không gọi gRPC thuần trực tiếp được (cần gRPC-Web proxy), nên đặt REST/GraphQL ở Edge và gRPC ở nội bộ là tối ưu.'
    ],
    redFlags: [
      'Nói rằng gRPC chạy trực tiếp trên mọi trình duyệt không cần proxy.',
      'Không biết về Protobuf schema evolution.'
    ],
    followUps: [
      'Load balancing cho gRPC (HTTP/2 long-lived connection) khác gì so với HTTP/1.1?',
      'Khi nào nên dùng GraphQL thay cho REST ở tầng BFF?'
    ],
    sampleFramework: '1. REST/JSON strengths at Edge -> 2. gRPC/Protobuf strengths internally -> 3. L7 Load Balancing note.'
  },
  {
    id: 'sa-27',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Giải thích Edge JWT & Rate-Limit Offloading. Làm thế nào để API Gateway verify JWT nhanh mà không cần gọi về Auth Service ở mỗi request?',
    questionEn: 'Explain Edge JWT and Rate-Limit offloading. How can an API Gateway verify JWTs at high throughput without calling the Auth Service on every request?',
    topicRef: { trackId: 'solution-architect', slug: 'api-gateway-bff-service-mesh' },
    timeLimitSec: 210,
    keyPoints: [
      'Dùng Asymmetric Signing (RS256/ES256): Auth Service ký bằng Private Key, Gateway cache Public Key (JWKS) tại memory để verify local.',
      'Rate Limit tại Edge bằng Redis/in-memory counter chặn traffic rác trước khi chạm vào microservice.',
      'Xử lý thu hồi token (revocation) bằng Access Token ngắn hạn (5-15 phút) hoặc Bloom Filter/Redis blacklist cho trường hợp khẩn cấp.'
    ],
    redFlags: [
      'Gateway gọi HTTP sang Auth Service để check token trên từng request (tạo bottleneck).',
      'Dùng Symmetric key (HS256) chia sẻ cho quá nhiều service.'
    ],
    followUps: [
      'Khi user bấm "Log out all devices", làm sao vô hiệu hóa Access Token còn hạn?',
      'Gateway nên truyền thông tin user xuống backend bằng header gì?'
    ],
    sampleFramework: '1. Asymmetric JWT + JWKS caching -> 2. Edge Rate Limiting -> 3. Short TTL & Revocation.'
  },
  {
    id: 'sa-28',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Giải thích RTO và RPO. Hãy so sánh 4 chiến lược Disaster Recovery: Backup & Restore, Pilot Light, Warm Standby và Multi-Region Active-Active.',
    questionEn: 'Explain RTO and RPO, and compare the 4 Disaster Recovery strategies: Backup & Restore, Pilot Light, Warm Standby, and Multi-Region Active-Active.',
    topicRef: { trackId: 'solution-architect', slug: 'disaster-recovery-chaos-engineering' },
    timeLimitSec: 300,
    keyPoints: [
      'RTO: thời gian tối đa hệ thống ngừng hoạt động. RPO: lượng dữ liệu tối đa chấp nhận mất theo thời gian.',
      'Backup & Restore (RTO giờ, rẻ) -> Pilot Light (DB chạy sẵn, app tắt) -> Warm Standby (bản thu nhỏ chạy sẵn, scale up nhanh) -> Active-Active (RTO ~0, đắt và phức tạp nhất).',
      'Chọn chiến lược dựa trên Business Impact và ngân sách thực tế.'
    ],
    redFlags: [
      'Nhầm lẫn giữa RTO và RPO.',
      'Đề xuất Active-Active cho mọi hệ thống mà không tính đến chi phí và distributed data conflict.'
    ],
    followUps: [
      'Trong Warm Standby, làm sao đảm bảo Auto Scaling kịp đáp ứng 100% traffic khi Region chính sập?',
      'Làm sao tránh hiện tượng Split-Brain khi promote Read Replica thành Primary?'
    ],
    sampleFramework: '1. RTO vs RPO -> 2. 4 DR Tiers (Cost vs Speed) -> 3. Selection criteria.'
  },
  {
    id: 'sa-29',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Chaos Engineering là gì? Nếu sếp yêu cầu chạy Chaos test trực tiếp trên Production, bạn sẽ thiết kế quy trình an toàn như thế nào?',
    questionEn: 'What is Chaos Engineering? If asked to run chaos experiments in Production, how would you design a safe process?',
    topicRef: { trackId: 'solution-architect', slug: 'disaster-recovery-chaos-engineering' },
    timeLimitSec: 240,
    keyPoints: [
      'Chaos Engineering là chủ động tiêm lỗi có kiểm soát để phát hiện điểm yếu của hệ thống phân tán.',
      'Quy trình 4 bước: Định nghĩa Steady State -> Đặt giả thuyết -> Tiêm lỗi với Blast Radius nhỏ (ví dụ 1-5% traffic hoặc 1 pod) -> Quan sát & có nút Abort tức thì.',
      'Bắt đầu từ Staging trước, sau đó mới lên Production vào giờ thấp điểm với sự giám sát của team.'
    ],
    redFlags: [
      'Tắt ngẫu nhiên database chính trên Production mà không có kế hoạch rollback.',
      'Không định nghĩa Steady State hoặc Abort Condition trước khi test.'
    ],
    followUps: [
      'Game Day là gì và khác gì với automated chaos testing?',
      'Kể tên 3 loại lỗi phổ biến nhất nên tiêm trong Chaos Engineering.'
    ],
    sampleFramework: '1. Steady State Hypothesis -> 2. Minimize Blast Radius -> 3. Abort Condition & Game Day.'
  },
  {
    id: 'sa-30',
    role: 'Solution Architect',
    level: 'Mid',
    round: 'System Design',
    questionVi: 'Khi thực hiện Multi-Region Failover, những vấn đề nào thường khiến quá trình phục hồi bị chậm hơn dự kiến (Actual RTO > Target RTO)?',
    questionEn: 'During a Multi-Region Failover, what common pitfalls cause Actual RTO to exceed Target RTO?',
    topicRef: { trackId: 'solution-architect', slug: 'disaster-recovery-chaos-engineering' },
    timeLimitSec: 210,
    keyPoints: [
      'DNS TTL quá cao khiến client vẫn cache IP của Region đã chết.',
      'Replication lag lớn khiến việc promote DB bị mất dữ liệu hoặc mất thời gian đồng bộ.',
      'Quên cấu hình IAM, Secrets, hoặc SSL/TLS cert ở Region dự phòng (Configuration Drift); Cold cache ở Region mới gây DB overload (Thundering Herd).'
    ],
    redFlags: [
      'Chỉ tập trung vào Database mà quên mất DNS, Cache warm-up và Config Drift.',
      'Chưa từng diễn tập Failback (quay lại Region chính).'
    ],
    followUps: [
      'Làm sao giảm tác động của Cold Cache khi failover sang Region mới?',
      'Global Accelerator / Anycast IP giúp giải quyết vấn đề DNS TTL như thế nào?'
    ],
    sampleFramework: '1. DNS/Networking -> 2. Data/Replication lag -> 3. Config Drift & Cold Cache.'
  },
  {
    id: 'sa-31',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Hãy kể về một lần bạn phải thuyết phục stakeholder từ bỏ một giải pháp kỹ thuật "hoành tráng" (như Active-Active Multi-Region hoặc Microservices) để chọn giải pháp thực tế hơn.',
    questionEn: 'Tell me about a time you had to convince stakeholders to drop an over-engineered solution (like Active-Active Multi-Region or Microservices) for a more pragmatic one.',
    topicRef: { trackId: 'solution-architect', slug: 'disaster-recovery-chaos-engineering' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng số liệu cụ thể: so sánh chi phí hạ tầng, thời gian phát triển và chi phí vận hành (TCO).',
      'Gắn quyết định kỹ thuật với mục tiêu kinh doanh (Time-to-market, Error Budget, quy mô user thực tế).',
      'Đề xuất lộ trình tiến hóa (Evolutionary path) để stakeholder yên tâm rằng hệ thống vẫn có thể nâng cấp sau này.'
    ],
    redFlags: [
      'Chỉ nói "vì nó khó" mà không đưa ra phân tích chi phí/lợi ích.',
      'Áp đặt ý kiến mà không lắng nghe nỗi lo của stakeholder.'
    ],
    followUps: [
      'Nếu stakeholder vẫn kiên quyết giữ yêu cầu ban đầu, bạn xử lý thế nào?',
      'Bạn ghi nhận quyết định đó vào tài liệu gì (ADR)?'
    ],
    sampleFramework: '1. Quantify TCO & Complexity -> 2. Align with Business Goals -> 3. Propose Evolutionary Path.'
  },
  {
    id: 'sa-32',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế hệ thống phân tích hành vi người dùng thời gian thực (Real-time Clickstream) xử lý 50,000 events/giây, đảm bảo không mất dữ liệu và truy vấn được cả dữ liệu nóng lẫn lịch sử.',
    questionEn: 'Design a real-time Clickstream analytics system handling 50,000 events/sec with zero data loss and support for both hot real-time queries and historical analysis.',
    topicRef: { trackId: 'solution-architect', slug: 'data-architecture-streaming' },
    timeLimitSec: 360,
    keyPoints: [
      'Ingestion: Edge Collector (API/FluentBit) đẩy vào Kafka (partitioned theo `user_id` hoặc `session_id`, `acks=all`).',
      'Stream Processing: Apache Flink tổng hợp real-time metrics (windowing) đẩy vào ClickHouse/Redis cho dashboard nóng.',
      'Cold/Lakehouse Storage: Kafka Connect / Flink ghi Parquet vào S3 + Apache Iceberg để truy vấn lịch sử bằng Trino/Spark.'
    ],
    redFlags: [
      'Ghi trực tiếp 50,000 events/giây vào PostgreSQL.',
      'Không đề cập đến partitioning key, backpressure hoặc schema evolution.'
    ],
    followUps: [
      'Nếu một chiến dịch marketing làm traffic tăng vọt lên 200,000 events/giây, thành phần nào sẽ chịu tải và bạn scale ra sao?',
      'Làm sao xử lý các event đến muộn (late-arriving events) trong Flink?'
    ],
    sampleFramework: '1. Edge -> Kafka (Partitioning & Durability) -> 2. Flink + ClickHouse (Hot) -> 3. S3 + Iceberg (Historical).'
  },
  {
    id: 'sa-33',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Doanh nghiệp đang quản lý hàng chục tài khoản cloud và cụm Kubernetes bằng tay. Bạn thiết kế kiến trúc Infrastructure as Code (Terraform) và GitOps (ArgoCD/Flux) như thế nào để đảm bảo an toàn, tách biệt môi trường và không bị state drift?',
    questionEn: 'An organization manages dozens of cloud accounts and Kubernetes clusters manually. How do you design an IaC (Terraform) and GitOps (ArgoCD/Flux) architecture for safety, environment isolation, and drift prevention?',
    topicRef: { trackId: 'solution-architect', slug: 'iac-terraform-gitops-devsecops' },
    timeLimitSec: 360,
    keyPoints: [
      'Tách Terraform state theo domain/blast radius và môi trường (dev/staging/prod), lưu remote state có locking (S3 + DynamoDB hoặc GCS) và mã hóa.',
      'Áp dụng quy trình Pull Request: tự động chạy `terraform plan` (Atlantis/GitHub Actions) + Policy-as-Code (OPA/Conftest/Checkov) trước khi cho phép `apply`.',
      'Với Kubernetes workloads, dùng GitOps (ArgoCD/Flux) theo mô hình Pull-based để tự động phát hiện và reconcile configuration drift.'
    ],
    redFlags: [
      'Dùng một file `terraform.tfstate` khổng lồ cho toàn bộ hạ tầng công ty.',
      'Cho phép developer chạy `terraform apply` trực tiếp từ máy cá nhân lên production.'
    ],
    followUps: [
      'Khi có sự cố khẩn cấp buộc phải sửa tay trên Cloud Console, bạn đồng bộ lại với Terraform state thế nào?',
      'Sự khác nhau giữa Push-based CI/CD và Pull-based GitOps là gì?'
    ],
    sampleFramework: '1. State Isolation & Locking -> 2. Automated Plan + Policy-as-Code -> 3. Pull-based GitOps Reconciliation.'
  },
  {
    id: 'sa-34',
    role: 'Solution Architect',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Bạn tích hợp DevSecOps (SAST, DAST, SCA, Container Scanning, Secret Detection) vào CI/CD pipeline như thế nào để vừa đảm bảo bảo mật, vừa không làm chậm tốc độ release của team?',
    questionEn: 'How do you integrate DevSecOps (SAST, DAST, SCA, Container Scanning, Secret Detection) into a CI/CD pipeline to enforce security without blocking developer velocity?',
    topicRef: { trackId: 'solution-architect', slug: 'iac-terraform-gitops-devsecops' },
    timeLimitSec: 300,
    keyPoints: [
      'Shift-left theo tầng: pre-commit/IDE chạy secret detection (Gitleaks); PR chạy SAST & SCA nhanh (chỉ block Critical/High có exploitability); nightly/staging chạy DAST đầy đủ.',
      'Ký container image và tạo SBOM (Software Bill of Materials) bằng Cosign/Syft; kiểm tra Admission Controller (Kyverno/OPA Gatekeeper) trên K8s để chỉ cho phép chạy image đã ký và không có CVE nghiêm trọng.',
      'Quản lý exception có thời hạn (time-bound waivers) thay vì tắt rule vĩnh viễn.'
    ],
    redFlags: [
      'Block mọi PR chỉ vì một cảnh báo Low/Informational hoặc false positive.',
      'Chạy DAST toàn bộ ứng dụng ngay trong mỗi commit làm pipeline mất 1 tiếng.'
    ],
    followUps: [
      'Làm sao xử lý khi một thư viện bên thứ 3 có CVE Critical nhưng chưa có bản vá?',
      'SBOM giúp ích gì khi xảy ra sự cố chuỗi cung ứng phần mềm (như Log4Shell)?'
    ],
    sampleFramework: '1. Tiered Gates (Fast PR vs Async Staging) -> 2. Image Signing & SBOM -> 3. Admission Control.'
  },
  {
    id: 'sa-35',
    role: 'Solution Architect',
    level: 'Staff',
    round: 'Architecture',
    questionVi: 'Khi thiết kế nền tảng Platform Engineering nội bộ (Internal Developer Platform) cho 15+ team microservices, bạn chuẩn hóa Terraform modules và GitOps templates ra sao để cân bằng giữa tự chủ của team và tuân thủ (compliance)?',
    questionEn: 'When designing an Internal Developer Platform for 15+ microservices teams, how do you standardize Terraform modules and GitOps templates to balance team autonomy with compliance?',
    topicRef: { trackId: 'solution-architect', slug: 'iac-terraform-gitops-devsecops' },
    timeLimitSec: 300,
    keyPoints: [
      'Cung cấp "Golden Paths" (versioned Terraform modules & Helm/Kustomize base templates) tích hợp sẵn logging, monitoring, network policy và encryption mặc định.',
      'Dùng Semantic Versioning cho module và automated dependency updates (Renovate/Dependabot) để nâng cấp đồng loạt.',
      'Tách biệt phần platform quản lý (VPC, IAM, K8s cluster) với phần app team tự chủ (service config, scaling) thông qua interface rõ ràng.'
    ],
    redFlags: [
      'Bắt mọi team gửi ticket cho team DevOps để tạo từng S3 bucket hay biến môi trường.',
      'Cho phép copy-paste Terraform code giữa các repo mà không version hóa module.'
    ],
    followUps: [
      'Làm sao đo lường mức độ thành công của một Internal Developer Platform (DORA metrics, adoption rate)?',
      'Khi một team cần ngoại lệ ngoài Golden Path, quy trình xử lý là gì?'
    ],
    sampleFramework: '1. Golden Paths (Versioned Modules) -> 2. Guardrails via Policy-as-Code -> 3. Self-Service with Clear Boundaries.'
  },
  {
    id: 'sa-36',
    role: 'solution-architect',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Trong Domain-Driven Design (DDD), làm sao xác định ranh giới của một Bounded Context khi thiết kế hệ thống Microservices cho một sàn thương mại điện tử?',
    questionEn: 'In Domain-Driven Design (DDD), how do you identify Bounded Context boundaries when designing a Microservices architecture for an e-commerce platform?',
    topicRef: { trackId: 'solution-architect', slug: 'domain-driven-design-ddd' },
    timeLimitSec: 300,
    keyPoints: [
      'Dựa vào Ubiquitous Language (Ngôn ngữ chung): cùng một từ nhưng ở ngữ cảnh khác nhau có ý nghĩa và thuộc tính khác nhau (ví dụ: "Product" trong Catalog là thông tin mô tả, trong Inventory là SKU/tồn kho, trong Order là giá tại thời điểm mua).',
      'Dùng Event Storming cùng Domain Experts để tìm các luồng nghiệp vụ, sự kiện (Domain Events) và điểm chuyển giao tự nhiên giữa các đội ngũ.',
      'Mỗi Bounded Context nên sở hữu dữ liệu riêng (Database-per-Service) và giao tiếp với Context khác qua Context Mapping (Anti-Corruption Layer, Published Language).'
    ],
    redFlags: [
      'Chia Microservices theo bảng Database hoặc theo tầng kỹ thuật (UserService, OrderService dùng chung 1 DB).',
      'Tạo ra các Bounded Context quá nhỏ (Nano-services) khiến một nghiệp vụ đơn giản phải gọi 10 API chéo nhau.'
    ],
    followUps: [
      'Anti-Corruption Layer (ACL) dùng để làm gì khi tích hợp với hệ thống Legacy?',
      'Sự khác biệt giữa Core Domain, Supporting Subdomain và Generic Subdomain trong việc phân bổ nguồn lực?'
    ],
    sampleFramework: '1. Ubiquitous Language & Event Storming -> 2. Data Ownership per Context -> 3. Context Mapping & ACL.'
  },
  {
    id: 'sa-37',
    role: 'solution-architect',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Giải thích quy tắc thiết kế Aggregate và Aggregate Root trong DDD. Tại sao không nên sửa đổi 2 Aggregate khác nhau trong cùng một Database Transaction?',
    questionEn: 'Explain the design rules for Aggregates and Aggregate Roots in DDD. Why should you avoid modifying two different Aggregates within the same Database Transaction?',
    topicRef: { trackId: 'solution-architect', slug: 'domain-driven-design-ddd' },
    timeLimitSec: 270,
    keyPoints: [
      'Aggregate là một cụm các Entity và Value Object được coi như một đơn vị nhất quán dữ liệu (consistency boundary), mọi thay đổi từ bên ngoài chỉ được phép đi qua Aggregate Root.',
      'Quy tắc: 1 Transaction = 1 Aggregate. Các Aggregate khác chỉ nên tham chiếu bằng ID (không giữ object reference trực tiếp) và cập nhật qua Eventual Consistency (Domain Events).',
      'Giữ Aggregate nhỏ gọn để tránh lock tranh chấp (optimistic/pessimistic locking) và dễ dàng tách ra thành các service riêng biệt sau này.'
    ],
    redFlags: [
      'Thiết kế `Customer` Aggregate chứa luôn danh sách hàng nghìn `Orders` bên trong, gây load quá nặng và lock toàn bộ.',
      'Cho phép service bên ngoài sửa trực tiếp entity con bên trong Aggregate mà bỏ qua Aggregate Root.'
    ],
    followUps: [
      'Nếu nghiệp vụ bắt buộc phải đảm bảo tính nhất quán giữa 2 Aggregate (ví dụ: trừ tồn kho và tạo đơn), bạn dùng mẫu thiết kế nào (Saga / Outbox)?',
      'Sự khác biệt giữa Entity và Value Object trong DDD?'
    ],
    sampleFramework: '1. Consistency Boundary -> 2. Reference by ID & Small Aggregates -> 3. Eventual Consistency via Domain Events.'
  },
  {
    id: 'sa-38',
    role: 'solution-architect',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Trong hệ thống dùng DDD và Event-Driven Architecture, làm sao đảm bảo Domain Event không bị mất khi lưu Aggregate vào Database (Dual-Write Problem)?',
    questionEn: 'In a DDD and Event-Driven Architecture, how do you guarantee that a Domain Event is not lost after saving an Aggregate to the Database (the Dual-Write Problem)?',
    topicRef: { trackId: 'solution-architect', slug: 'domain-driven-design-ddd' },
    timeLimitSec: 240,
    keyPoints: [
      'Dual-write xảy ra khi lưu DB thành công nhưng gửi message lên Kafka/RabbitMQ bị lỗi (hoặc ngược lại), gây mất đồng bộ dữ liệu.',
      'Giải pháp chuẩn là Transactional Outbox Pattern: lưu thay đổi của Aggregate và bản ghi Domain Event vào bảng `outbox` trong CÙNG một ACID transaction của DB.',
      'Sau đó một tiến trình riêng (Polling Publisher hoặc CDC như Debezium) đọc từ bảng `outbox` và đẩy lên Message Broker với cơ chế At-Least-Once.'
    ],
    redFlags: [
      'Bọc việc gọi `kafkaProducer.send()` bên trong `@Transactional` của DB và nghĩ rằng nó sẽ rollback được Kafka message.',
      'Quên thiết kế Idempotent Consumer ở phía nhận khi Outbox gửi trùng message.'
    ],
    followUps: [
      'So sánh ưu nhược điểm giữa Polling Publisher và CDC (Debezium) cho Outbox Pattern?',
      'Làm sao dọn dẹp bảng `outbox` để không bị phình to theo thời gian?'
    ],
    sampleFramework: '1. Dual-Write Risk -> 2. Transactional Outbox (Same ACID Tx) -> 3. CDC/Poller + Idempotent Consumer.'
  }
];
