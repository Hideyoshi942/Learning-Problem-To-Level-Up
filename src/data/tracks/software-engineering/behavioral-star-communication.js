export default {
  slug: 'behavioral-star-communication',
  order: 13,
  emoji: '🗣️',
  title: 'Behavioral Interviews & STAR Communication',
  subtitle: 'Làm chủ cấu trúc STAR, xử lý xung đột kỹ thuật, nhận trách nhiệm sự cố & tín hiệu Seniority',
  overview:
    'Rất nhiều kỹ sư giỏi thuật toán và system design vẫn trượt phỏng vấn vì trả lời Behavioral lan man, thiếu số liệu hoặc đổ lỗi cho hoàn cảnh. Chủ đề này giúp bạn chuẩn hóa kho câu chuyện STAR và giao tiếp như một kỹ sư cấp cao.',
  concepts: [
    {
      title: '1. Cấu trúc STAR chuẩn (Situation, Task, Action, Result)',
      summary:
        'Giữ Situation & Task ngắn gọn (~20% thời gian), dồn 60% cho Action của chính BẠN ("I", không phải "We") và 20% cho Result đo lường được.',
      keyPoints: [
        'Situation (1-2 câu): Bối cảnh team, hệ thống, quy mô traffic/user.',
        'Task (1 câu): Trách nhiệm cụ thể của bạn là gì.',
        'Action (trọng tâm): Bạn đã phân tích gì, chọn phương án nào, vì sao từ chối phương án khác (trade-offs).',
        'Result: Số liệu trước/sau (giảm latency 40%, tiết kiệm 3 giờ/tuần, 0 downtime) + bài học rút ra.'
      ],
      tradeoff: 'Kể quá dài phần Situation khiến người phỏng vấn mất kiên nhẫn trước khi nghe được năng lực thực sự của bạn ở phần Action.'
    },
    {
      title: '2. Giải quyết xung đột kỹ thuật (Technical Conflict Resolution)',
      summary:
        'Nhà tuyển dụng muốn thấy bạn tranh luận dựa trên dữ liệu và mục tiêu chung, không phải cái tôi cá nhân.',
      keyPoints: [
        'Lắng nghe để hiểu mối quan tâm thực sự của đối phương (ví dụ: họ lo ngại rủi ro vận hành, không phải ghét công nghệ mới).',
        'Đưa ra tiêu chí đánh giá khách quan: viết PoC nhỏ, benchmark, hoặc so sánh bảng Trade-offs trong RFC.',
        'Áp dụng "Disagree and Commit": nếu team chọn phương án khác, vẫn hết mình thực thi và đặt mốc review lại sau.'
      ],
      tradeoff: 'Nhượng bộ vô điều kiện để "dĩ hòa vi quý" thể hiện thiếu chính kiến (thiếu ownership); cố chấp bảo vệ ý kiến thể hiện khó làm việc nhóm.'
    },
    {
      title: '3. Nhận trách nhiệm sự cố Production (Outage Ownership)',
      summary:
        'Sai lầm là bình thường; điều phân biệt Junior và Senior là cách phản ứng khi sự cố xảy ra và cách ngăn nó lặp lại.',
      keyPoints: [
        'Không đổ lỗi ("do QA không test", "do PM hối"). Nhận trách nhiệm phần của mình.',
        'Thứ tự ưu tiên: Mitigate (khôi phục dịch vụ bằng rollback/feature flag) -> Communicate (cập nhật stakeholder) -> Root Cause (5 Whys).',
        'Blameless Post-mortem: Tạo action item mang tính hệ thống (thêm CI check, alert, circuit breaker) thay vì "lần sau cẩn thận hơn".'
      ],
      tradeoff: 'Che giấu lỗi hoặc tự âm thầm sửa trên production làm mất niềm tin nghiêm trọng hơn bản thân lỗi đó.'
    },
    {
      title: '4. Giao tiếp bất đồng bộ (Async RFC & Status Updates)',
      summary:
        'Ở các team hiện đại/remote, khả năng viết ngắn gọn, rõ ràng (BLUF: Bottom Line Up Front) giúp tiết kiệm hàng giờ họp.',
      keyPoints: [
        'BLUF: Đưa kết luận/đề xuất/blocker lên dòng đầu tiên.',
        'Status Update chuẩn: Đã xong gì -> Đang làm gì -> Blocker/Cần ai hỗ trợ gì (kèm deadline).',
        'RFC ngắn gọn: Bối cảnh -> Vấn đề -> 2-3 Phương án & Trade-offs -> Đề xuất.'
      ],
      tradeoff: 'Nhắn "Hi", "Anh ơi rảnh không" rồi chờ trả lời gây gián đoạn (context switch) cho đồng đội.'
    },
    {
      title: '5. Tín hiệu Junior vs Senior trong giao tiếp',
      summary:
        'Cùng một câu chuyện, cách đóng khung (framing) sẽ quyết định bạn được đánh giá ở level nào.',
      keyPoints: [
        'Junior: Tập trung vào "Tôi đã viết code gì" ("Tôi dùng Redis để cache").',
        'Middle: Tập trung vào "Vì sao chọn cách đó" ("Tôi dùng Redis vì DB CPU đạt 90%, chấp nhận eventual consistency 5 phút").',
        'Senior: Tập trung vào "Tác động kinh doanh & hệ thống" ("Tôi phối hợp với PM xác định độ trễ cho phép, giảm 60% chi phí DB và viết runbook cho team").'
      ],
      tradeoff: 'Nói quá nhiều thuật ngữ cao siêu nhưng không giải thích được tác động thực tế sẽ bị đánh giá là thiếu thực chiến.'
    }
  ],
  demos: [
    {
      title: 'Ví dụ trả lời STAR: Xử lý xung đột kiến trúc',
      language: 'markdown',
      code: `**Situation:** Team chuẩn bị xây dựng service thông báo (10k msg/ngày). Đồng nghiệp muốn dùng Kafka ngay, còn tôi đề xuất Postgres Queue / RabbitMQ.
**Task:** Cần thống nhất kiến trúc trong 2 ngày để kịp sprint.
**Action:** Tôi không tranh luận cảm tính mà tạo bảng so sánh chi phí vận hành, độ phức tạp và throughput. Tôi đề xuất PoC với RabbitMQ vì team chưa có kinh nghiệm vận hành Zookeeper/Kafka, nhưng cam kết thiết kế interface Publisher tách biệt để sau này dễ đổi sang Kafka.
**Result:** Team đồng thuận, ship tính năng đúng hạn sau 1 tuần, tiết kiệm ~40% thời gian setup hạ tầng.`
    },
    {
      title: 'Mẫu Async Status Update chuẩn BLUF (Bottom Line Up Front)',
      language: 'markdown',
      code: `**[UPDATE] Payment Webhook Integration - On Track (Cần review PR #142)**
- **Done:** Hoàn thành endpoint nhận webhook + verify chữ ký HMAC + unit tests (pass 100%).
- **Next:** Tích hợp idempotency key vào Redis (xong trước 17:00 hôm nay).
- **Blocker / Need:** Nhờ @minh review PR #142 trước 15:00 để kịp merge vào staging.`
    }
  ],
  caseStudy: {
    title: 'Biến câu trả lời "We" thành "I" để vượt qua vòng Hiring Manager',
    context: 'Một ứng viên Middle trả lời: "Team em gặp lỗi chậm API, tụi em tối ưu query và thêm cache nên nhanh hơn 5 lần." Hiring Manager đánh giá không rõ đóng góp cá nhân.',
    steps: [
      'Tách rõ vai trò cá nhân: "Tôi là người trực tiếp profile API bằng EXPLAIN ANALYZE và phát hiện thiếu composite index trên (user_id, created_at)."',
      'Nêu quyết định kỹ thuật: "Tôi đề xuất thêm index trước thay vì thêm Redis ngay để tránh phức tạp hóa cache invalidation."',
      'Đo lường kết quả: "p95 latency giảm từ 1.2s xuống 180ms, đạt SLA mà không cần thêm server."'
    ]
  },
  templates: [
    {
      id: 'star-story-bank',
      title: 'STAR Story Bank Template (Chuẩn bị 5 câu chuyện cốt lõi)',
      description: 'Chuẩn bị sẵn 5 câu chuyện này để trả lời được 90% câu hỏi Behavioral.',
      content: `# STAR Story Bank

## 1. Technical Conflict / Disagreement
- **Situation:** ...
- **Task:** ...
- **Action (Data & Trade-offs):** ...
- **Result (Metrics):** ...

## 2. Production Incident / Mistake & Ownership
- **Situation & Impact:** ...
- **Mitigation:** ...
- **Root Cause (5 Whys):** ...
- **Systemic Fix:** ...

## 3. Ambiguous Requirement / Tight Deadline
- **Situation:** ...
- **Action (Scope negotiation / MVP):** ...
- **Result:** ...

## 4. Most Proud Technical Achievement
- **Situation:** ...
- **Action (Architecture / Performance):** ...
- **Result (Before -> After):** ...

## 5. Mentoring / Helping Teammate Grow
- **Situation:** ...
- **Action:** ...
- **Result:** ...`
    }
  ],
  quiz: [
    {
      q: 'Trong cấu trúc STAR, phần nào nên chiếm nhiều thời gian nhất (~60%) khi trả lời phỏng vấn?',
      options: ['Situation', 'Task', 'Action', 'Result'],
      answer: 2,
      explain: 'Phần Action là nơi thể hiện tư duy giải quyết vấn đề, cách bạn ra quyết định và đóng góp cá nhân ("I").'
    },
    {
      q: 'Khi bất đồng quan điểm kỹ thuật với đồng nghiệp, cách xử lý nào thể hiện tín hiệu Senior?',
      options: [
        'Nhường luôn để tránh mất lòng',
        'Đưa ra tiêu chí khách quan (benchmark, PoC, bảng trade-offs) và áp dụng Disagree and Commit',
        'Báo cáo ngay lên quản lý để phân xử',
        'Giữ nguyên ý kiến của mình vì mình có kinh nghiệm hơn'
      ],
      answer: 1,
      explain: 'Senior giải quyết xung đột bằng dữ liệu, sự tôn trọng và luôn hướng về mục tiêu chung của sản phẩm.'
    },
    {
      q: 'Thứ tự ưu tiên đúng khi xảy ra sự cố nghiêm trọng trên production là gì?',
      options: [
        'Tìm người gây lỗi -> Sửa code -> Viết báo cáo',
        'Khôi phục dịch vụ (Mitigate: rollback/flag) -> Thông báo -> Tìm nguyên nhân gốc (5 Whys) -> Blameless Post-mortem',
        'Viết unit test -> Deploy lại -> Thông báo',
        'Tắt server và chờ hết giờ cao điểm'
      ],
      answer: 1,
      explain: 'Ưu tiên số 1 luôn là giảm thiểu thiệt hại cho người dùng (Mitigate) trước khi điều tra sâu.'
    },
    {
      q: 'Nguyên tắc BLUF trong giao tiếp bất đồng bộ (Slack/Email/RFC) có nghĩa là gì?',
      options: [
        'Viết càng dài càng tốt để đủ chi tiết',
        'Bottom Line Up Front: Đưa kết luận, đề xuất hoặc blocker lên ngay đầu tin nhắn',
        'Chỉ nhắn tin khi đã hoàn thành 100% công việc',
        'Luôn tag tất cả mọi người trong kênh'
      ],
      answer: 1,
      explain: 'BLUF giúp người đọc nắm ngay thông tin quan trọng nhất trong 5 giây đầu tiên.'
    }
  ]
};
