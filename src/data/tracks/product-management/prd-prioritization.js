export default {
  slug: 'prd-prioritization',
  order: 2,
  emoji: '📋',
  title: 'PRD & Prioritization Frameworks',
  subtitle: 'Viết đặc tả sắc bén và chọn đúng việc để làm',
  summary:
    'Một PM giỏi không phải người viết PRD dài 30 trang, mà là người giúp cả team hiểu rõ Vấn đề, Mục tiêu, Phạm vi (và Non-Goals) trong 5 phút đọc. Bạn sẽ học cách chấm điểm ưu tiên bằng RICE, phân loại MoSCoW & Kano, và viết Acceptance Criteria chuẩn xác cho Engineering & QA.',
  concepts: [
    {
      title: 'Cấu trúc PRD hiện đại (Lean PRD)',
      body: 'PRD (Product Requirements Document) không phải là bản thiết kế chi tiết từng nút bấm. Một Lean PRD hiệu quả gồm 6 phần: (1) Problem Statement & Context, (2) Goals & Success Metrics, (3) Non-Goals (những gì KHÔNG làm), (4) User Flows & Requirements, (5) Edge Cases & Dependencies, (6) Rollout Plan. Ngắn gọn, có link tới Figma và giữ cập nhật xuyên suốt.',
    },
    {
      title: 'RICE Scoring Framework',
      body: 'RICE giúp loại bỏ cảm tính khi sắp xếp backlog: Score = (Reach x Impact x Confidence) / Effort. Reach: số user bị ảnh hưởng trong 1 quý. Impact: mức độ tác động (0.25 = rất thấp, 0.5 = thấp, 1 = trung bình, 2 = cao, 3 = rất cao). Confidence: độ tự tin vào số liệu (100%, 80%, 50%). Effort: tổng công sức (person-months).',
    },
    {
      title: 'MoSCoW & Kano Model',
      body: 'MoSCoW chia tính năng thành 4 nhóm cho một đợt release: Must-have (thiếu là hỏng release), Should-have (quan trọng nhưng có workaround), Could-have (nice to have), Won\'t-have (loại khỏi scope lần này). Trong khi đó, Kano Model phân loại theo cảm xúc người dùng: Basic (bắt buộc phải có, thiếu là chửi), Performance (càng nhiều càng thích), Delighter (bất ngờ tạo khác biệt).',
    },
    {
      title: 'Defining Non-Goals (Nghệ thuật nói Không)',
      body: 'Phần quan trọng nhất nhưng hay bị bỏ qua trong PRD là Non-Goals. Ghi rõ những gì KHÔNG nằm trong phạm vi giúp ngăn chặn Scope Creep (phình to yêu cầu giữa chừng), giúp Engineering không over-engineer và giữ đúng tiến độ ra mắt.',
    },
    {
      title: 'Acceptance Criteria (AC)',
      body: 'Acceptance Criteria định nghĩa điều kiện để một User Story được coi là "Done". Viết AC theo cấu trúc Given - When - Then giúp Dev và QA không hiểu nhầm. Ví dụ: "Given user đã đăng nhập, When nhập sai mật khẩu 5 lần liên tiếp, Then khóa tài khoản 15 phút và gửi email cảnh báo".',
    },
  ],
  demos: [
    {
      title: 'RICE Backlog Prioritizer',
      description:
        'Tính điểm RICE tự động và xếp hạng danh sách tính năng để quyết định đưa vào Sprint.',
      code: `const features = [
  { name: 'Thanh toan QR VietQR', reach: 5000, impact: 2, confidence: 0.9, effort: 1.5 },
  { name: 'Dark Mode cho Dashboard', reach: 2000, impact: 0.5, confidence: 0.8, effort: 2 },
  { name: 'Dang nhap bang Google OAuth', reach: 8000, impact: 1, confidence: 1.0, effort: 1 },
  { name: 'AI goi y san pham', reach: 3000, impact: 3, confidence: 0.5, effort: 4 },
];

const ranked = features
  .map(function(f) {
    const score = Math.round((f.reach * f.impact * f.confidence) / f.effort);
    return { name: f.name, score: score };
  })
  .sort(function(a, b) { return b.score - a.score; });

console.log('=== BANG XEP HANG RICE ===');
ranked.forEach(function(item, i) {
  console.log('#' + (i + 1) + ' | RICE: ' + item.score + ' | ' + item.name);
});`,
    },
    {
      title: 'Kiểm tra chất lượng Scope với MoSCoW Budget',
      description:
        'Phân bổ năng lực team (Story Points) theo tỷ lệ an toàn: Must-have <= 60% capacity.',
      code: `const sprintCapacity = 40;
const backlog = [
  { title: 'API Checkout', moscow: 'Must', points: 13 },
  { title: 'Validate Coupon', moscow: 'Must', points: 8 },
  { title: 'Gui email xac nhan', moscow: 'Must', points: 5 },
  { title: 'Luu dia chi mac dinh', moscow: 'Should', points: 8 },
  { title: 'Hieu ung phao hoa khi dat hang', moscow: 'Could', points: 5 },
];

let mustPts = 0;
let totalPts = 0;
backlog.forEach(function(t) {
  totalPts += t.points;
  if (t.moscow === 'Must') mustPts += t.points;
});

const mustRatio = Math.round((mustPts / sprintCapacity) * 100);
console.log('Tong Story Points: ' + totalPts + '/' + sprintCapacity);
console.log('Ty le Must-have: ' + mustRatio + '% (Khuyen nghi <= 60%)');
console.log(mustRatio > 60 ? 'CANH BAO: Qua nhieu Must-have, de tre deadline!' : 'OK: Scope can bang.');`,
    },
  ],
  interactive: {
    type: 'calculator',
    title: 'RICE Score Calculator',
    description: 'Nhập các chỉ số Reach, Impact, Confidence và Effort để tính điểm RICE.',
    inputLabel: 'Reach, Impact, Confidence, Effort',
    inputType: 'text',
    inputPlaceholder: '5000, 2, 0.8, 4',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()))
      if (parts.length < 4 || parts.some((n) => Number.isNaN(n) || n <= 0)) {
        return '⚠️ Nhập đủ 4 số: Reach, Impact, Confidence, Effort (VD: 5000, 2, 0.8, 4).'
      }
      const [reach, impact, confidence, effort] = parts
      const score = Math.round((reach * impact * confidence) / effort)
      const tier = score >= 1500 ? 'P0 · Làm ngay' : score >= 500 ? 'P1 · Ưu tiên cao' : 'P2 · Cân nhắc sau'
      return `RICE Score = ${score.toLocaleString()} → ${tier}`
    },
    fields: [
      { key: 'reach', label: 'Reach (Users/quý)', defaultValue: 5000, min: 1 },
      { key: 'impact', label: 'Impact (0.25 - 3)', defaultValue: 2, min: 0.25, step: 0.25 },
      { key: 'confidence', label: 'Confidence (0.1 - 1.0)', defaultValue: 0.8, min: 0.1, max: 1, step: 0.1 },
      { key: 'effort', label: 'Effort (Person-months)', defaultValue: 2, min: 0.5, step: 0.5 },
    ],
    formula: '(reach * impact * confidence) / effort',
    unit: 'điểm RICE',
  },
  templates: [
    {
      id: 'lean-prd-template',
      title: 'Lean PRD Template (Chuẩn Production)',
      filename: 'PRD-Template.md',
      content: `# [Tên Tính Năng] - Lean PRD
**Author:** [Tên PM] | **Status:** Draft / In Review | **Target Release:** [Ngày/Sprint]

## 1. Problem Statement & Context
- Vấn đề người dùng đang gặp phải là gì?
- Bằng chứng (User interviews, Analytics, Support tickets):

## 2. Goals & Success Metrics
- **Primary Metric:** (VD: Tăng tỷ lệ hoàn tất checkout từ 62% lên 72%)
- **Guardrail Metric:** (VD: Thời gian tải trang < 1.5s, tỷ lệ lỗi < 0.1%)

## 3. Non-Goals (Out of Scope)
- KHÔNG làm tính năng X trong phiên bản này.
- KHÔNG hỗ trợ trình duyệt cũ IE11.

## 4. User Stories & Acceptance Criteria
- **Story 1:** Là [vai trò], tôi muốn [hành động], để [kết quả].
  - *Given* ... *When* ... *Then* ...

## 5. Edge Cases & Dependencies
- Mất mạng giữa chừng khi đang submit form -> xử lý thế nào?
- Phụ thuộc vào team Payment / API bên thứ 3.

## 6. Rollout Plan
- Canary 10% -> 50% -> 100% qua Feature Flag.`,
    },
  ],
  caseStudy: {
    title: 'Cắt giảm 50% scope để kịp ra mắt chiến dịch Tết',
    scenario:
      'Team E-commerce chỉ còn 3 tuần trước chiến dịch Tết, nhưng backlog có tới 12 tính năng được các phòng ban gắn nhãn "Rất quan trọng".',
    solution: [
      'PM tổ chức buổi chấm điểm RICE nhanh cùng Tech Lead và Marketing Lead.',
      'Áp dụng MoSCoW: chỉ giữ lại 3 tính năng Must-have (chiếm 55% capacity) phục vụ trực tiếp cho luồng thanh toán và voucher Tết.',
      'Ghi rõ 9 tính năng còn lại vào mục Non-Goals của đợt này và hẹn sang Q1. Kết quả: ra mắt đúng hạn, doanh thu Tết tăng 38% mà không có bug nghiêm trọng.',
    ],
  },
  quiz: [
    {
      question: 'Trong công thức RICE, yếu tố nào nằm ở mẫu số (chia cho)?',
      options: ['Reach', 'Impact', 'Confidence', 'Effort'],
      answer: 3,
      explain: 'RICE = (Reach * Impact * Confidence) / Effort. Effort càng lớn thì điểm ưu tiên càng giảm.',
    },
    {
      question: 'Mục "Non-Goals" trong tài liệu PRD dùng để làm gì?',
      options: [
        'Liệt kê các tính năng sẽ làm trong 2 năm tới',
        'Xác định rõ những gì KHÔNG làm trong phạm vi hiện tại để tránh Scope Creep',
        'Ghi chú các lỗi kỹ thuật chưa sửa được',
        'Thay thế cho phần Acceptance Criteria',
      ],
      answer: 1,
      explain: 'Non-Goals giúp cả team đồng thuận về ranh giới phạm vi, tránh phình to yêu cầu giữa chừng.',
    },
    {
      question: 'Theo MoSCoW, tỷ lệ Story Points cho nhóm "Must-have" nên tối đa khoảng bao nhiêu % capacity?',
      options: ['100%', '85%', '60%', '20%'],
      answer: 2,
      explain: 'Giữ Must-have quanh mức <= 60% giúp team có khoảng đệm cho rủi ro kỹ thuật, bug và việc phát sinh.',
    },
    {
      question: 'Định dạng chuẩn nào thường dùng để viết Acceptance Criteria rõ ràng cho Dev & QA?',
      options: [
        'Problem - Solution - Outcome',
        'Given - When - Then',
        'Reach - Impact - Confidence',
        'Now - Next - Later',
      ],
      answer: 1,
      explain: 'Cấu trúc Given - When - Then mô tả rõ điều kiện ban đầu, hành động kích hoạt và kết quả mong đợi.',
    },
  ],
};
