export default {
  slug: 'adr-rfc-tech-spec',
  order: 4,
  emoji: '📝',
  title: 'ADR, RFC & Technical Specification',
  subtitle: 'ADR Anatomy, RFC Process, Trade-off Matrix, Risk Register & Stakeholder Alignment',
  summary: 'Kỹ năng giao tiếp kiến trúc chuyên nghiệp: viết ADR ghi nhận quyết định, dẫn dắt RFC để lấy đồng thuận và quản trị rủi ro kỹ thuật.',
  concepts: [
    {
      title: 'ADR Anatomy (Architecture Decision Record)',
      summary: 'Tài liệu ngắn gọn (1-2 trang) lưu trong Git cùng source code để ghi lại TẠI SAO một quyết định kiến trúc được đưa ra.',
      details: [
        'Cấu trúc chuẩn: Title -> Status (Proposed/Accepted/Deprecated/Superseded) -> Context -> Decision -> Consequences (Positive & Negative).',
        'ADR không bao giờ bị xóa; nếu đổi ý, tạo ADR mới và đánh dấu ADR cũ là Superseded.'
      ]
    },
    {
      title: 'RFC Process (Request for Comments)',
      summary: 'Quy trình đề xuất thiết kế lớn trước khi code, giúp phát hiện lỗ hổng sớm và tạo sự đồng thuận (alignment) giữa các team.',
      details: [
        'Khác với ADR (ghi nhận quyết định đã chốt), RFC là tài liệu mở để thảo luận, phản biện (review) các phương án.',
        'Một RFC tốt luôn có phần "Non-Goals" (những gì KHÔNG làm trong phạm vi này) để tránh scope creep.'
      ]
    },
    {
      title: 'Weighted Trade-off Matrix',
      summary: 'Công cụ định lượng hóa việc so sánh các phương án (ví dụ: Kafka vs RabbitMQ vs SQS) dựa trên trọng số NFR.',
      details: [
        'Liệt kê tiêu chí (Throughput, Ops Complexity, Cost, Team Familiarity), gán trọng số (tổng = 100%) và chấm điểm từng phương án.',
        'Giúp cuộc họp kỹ thuật khách quan hơn, tránh tranh cãi cảm tính ("hype-driven development").'
      ]
    },
    {
      title: 'Risk Register & Mitigation',
      summary: 'Bảng liệt kê các rủi ro kỹ thuật tiềm ẩn, xác suất xảy ra, mức độ ảnh hưởng và phương án giảm thiểu.',
      details: [
        'Mỗi rủi ro cần có: Owner, Likelihood (High/Med/Low), Impact (High/Med/Low), Mitigation Plan (giảm xác suất) và Contingency Plan (khi rủi ro xảy ra).'
      ]
    },
    {
      title: 'Stakeholder Alignment',
      summary: 'Truyền đạt cùng một kiến trúc theo ngôn ngữ phù hợp với từng đối tượng: Business/PM quan tâm Time-to-market & Cost; Dev/SRE quan tâm Maintainability & Operability.',
      details: [
        'Áp dụng nguyên tắc "No Surprises": chia sẻ sớm bản nháp với các tech lead liên quan trước khi họp review chính thức.'
      ]
    }
  ],
  demos: [
    {
      title: 'Weighted Decision Matrix Scorer',
      description: 'Tính điểm có trọng số cho 3 phương án Message Broker dựa trên các tiêu chí kiến trúc.',
      code: `var criteria = [
  { name: 'Throughput', weight: 0.35 },
  { name: 'Ops Simplicity', weight: 0.30 },
  { name: 'Cost', weight: 0.20 },
  { name: 'Team Familiarity', weight: 0.15 }
];

var options = [
  { name: 'Apache Kafka', scores: { Throughput: 10, 'Ops Simplicity': 4, Cost: 6, 'Team Familiarity': 5 } },
  { name: 'AWS SQS/SNS', scores: { Throughput: 8, 'Ops Simplicity': 10, Cost: 9, 'Team Familiarity': 8 } },
  { name: 'RabbitMQ', scores: { Throughput: 7, 'Ops Simplicity': 7, Cost: 8, 'Team Familiarity': 9 } }
];

options.forEach(function(opt) {
  var total = 0;
  criteria.forEach(function(c) {
    total += opt.scores[c.name] * c.weight;
  });
  console.log(opt.name + ' => Weighted Score: ' + total.toFixed(2) + '/10');
});`
    },
    {
      title: 'Risk Register Priority Calculator',
      description: 'Phân loại mức độ ưu tiên rủi ro dựa trên Likelihood x Impact.',
      code: `var risks = [
  { id: 'R1', title: 'DB Connection Pool Exhaustion', likelihood: 4, impact: 5 },
  { id: 'R2', title: 'Third-party Webhook Delay', likelihood: 3, impact: 3 },
  { id: 'R3', title: 'Region-wide Outage', likelihood: 1, impact: 5 }
];

risks.map(function(r) {
  var score = r.likelihood * r.impact;
  var level = score >= 15 ? 'CRITICAL' : (score >= 8 ? 'MEDIUM' : 'LOW');
  return { id: r.id, title: r.title, score: score, level: level };
}).sort(function(a, b) { return b.score - a.score; })
  .forEach(function(item) { console.log(item); });`
    }
  ],
  templates: [
    {
      id: 'adr-template',
      title: 'ADR Template (MADR Style)',
      filename: 'docs/adr/0001-decision-title.md',
      content: `# ADR-0001: [Tiêu đề quyết định ngắn gọn]

- **Status:** Proposed | Accepted | Deprecated | Superseded by ADR-XXXX
- **Date:** YYYY-MM-DD
- **Deciders:** [Danh sách người tham gia]

## Context and Problem Statement
[Mô tả bối cảnh, vấn đề kỹ thuật hoặc yêu cầu nghiệp vụ cần giải quyết. Nêu rõ các ràng buộc (constraints).]

## Considered Options
1. [Phương án 1]
2. [Phương án 2]
3. [Phương án 3]

## Decision Outcome
Chọn phương án **[Tên phương án]** vì [lý do cốt lõi gắn với NFR].

### Consequences
- **Positive:** [Lợi ích đạt được]
- **Negative / Trade-offs:** [Nhược điểm chấp nhận và kế hoạch giảm thiểu]`
    },
    {
      id: 'rfc-template',
      title: 'RFC / Tech Spec Template',
      filename: 'docs/rfcs/RFC-001-feature-name.md',
      content: `# RFC-001: [Tên hệ thống / Tính năng]

- **Author:** [Tên]
- **Status:** Draft | In Review | Approved
- **Target Date:** YYYY-MM-DD

## 1. Summary & Goals
[Tóm tắt trong 3-5 câu mục tiêu của thiết kế này.]

## 2. Non-Goals (Out of Scope)
- [Liệt kê rõ những thứ KHÔNG làm trong phase này]

## 3. Proposed Architecture
[Mô tả luồng dữ liệu, API contract, Database schema, sơ đồ kiến trúc.]

## 4. Alternatives Considered & Trade-offs
[So sánh với ít nhất 1 phương án khác.]

## 5. Security, Observability & Rollback Plan
- **Auth/Authz:** [...]
- **Metrics/Alerts:** [...]
- **Rollback:** [Làm sao quay lại trạng thái cũ nếu deploy lỗi?]`
    }
  ],
  caseStudy: {
    title: 'Tránh cuộc chiến "Kafka vs RabbitMQ" bằng Weighted Matrix',
    context: 'Hai nhóm senior dev tranh luận gay gắt suốt 2 tuần: nhóm A muốn dùng Kafka cho hệ thống gửi email/notification (500 msg/phút), nhóm B muốn dùng RabbitMQ.',
    problem: 'Tranh luận dựa trên sở thích cá nhân và CV-driven development, không gắn với NFR thực tế.',
    solution: [
      'Solution Architect tổ chức buổi 30 phút lập Weighted Matrix với trọng số cao cho Ops Simplicity (40%) và Cost (30%) vì team chỉ có 1 DevOps.',
      'Kết quả: AWS SQS/SNS đạt 8.9 điểm, RabbitMQ 7.6 điểm, Kafka 5.8 điểm.',
      'Cả team đồng thuận dùng SQS/SNS, chốt ADR trong 1 ngày và triển khai xong trong 3 ngày.'
    ]
  },
  quiz: [
    {
      question: 'Khi một quyết định kiến trúc trong ADR cũ không còn phù hợp nữa, ta nên làm gì?',
      options: [
        'Xóa file ADR cũ khỏi Git để tránh nhầm lẫn',
        'Sửa trực tiếp nội dung file ADR cũ thành quyết định mới',
        'Tạo một ADR mới và cập nhật Status của ADR cũ thành Superseded',
        'Chuyển ADR cũ vào thư mục trash'
      ],
      answer: 2,
      explain: 'ADR là lịch sử quyết định (immutable log). Ta giữ nguyên ADR cũ để người sau hiểu bối cảnh quá khứ, chỉ đổi Status thành Superseded by ADR-XXXX.'
    },
    {
      question: 'Mục "Non-Goals" trong một RFC / Tech Spec dùng để làm gì?',
      options: [
        'Liệt kê những tính năng bị lỗi',
        'Xác định rõ phạm vi KHÔNG làm để tránh scope creep và tập trung thảo luận',
        'Ghi chú các công việc của team QA',
        'Thay thế cho phần Security'
      ],
      answer: 1,
      explain: 'Non-Goals giúp người đọc hiểu ranh giới của thiết kế, tránh việc review lan man sang các bài toán chưa cần giải quyết ngay.'
    },
    {
      question: 'Công cụ nào giúp loại bỏ tranh cãi cảm tính khi chọn giữa nhiều công nghệ?',
      options: [
        'Chọn công nghệ mới nhất trên Hacker News',
        'Weighted Trade-off Matrix gắn với các tiêu chí NFR',
        'Để người có chức vụ cao nhất tự quyết',
        'Tung đồng xu'
      ],
      answer: 1,
      explain: 'Weighted Trade-off Matrix lượng hóa các tiêu chí quan trọng (Cost, Latency, Ops, Team skill) giúp quyết định minh bạch và có cơ sở.'
    },
    {
      question: 'Sự khác biệt chính giữa RFC và ADR là gì?',
      options: [
        'RFC dùng để đề xuất và thảo luận trước khi chốt; ADR ghi nhận quyết định cuối cùng và hệ quả',
        'ADR dài hơn RFC rất nhiều',
        'RFC chỉ dành cho Frontend, ADR dành cho Backend',
        'Không có sự khác biệt nào'
      ],
      answer: 0,
      explain: 'RFC là quá trình xin ý kiến phản biện (Request for Comments), còn ADR là bản ghi chép lại quyết định đã được thống nhất.'
    }
  ]
};
