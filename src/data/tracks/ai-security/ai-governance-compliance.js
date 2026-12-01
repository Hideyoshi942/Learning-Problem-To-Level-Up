export default {
  slug: 'ai-governance-compliance',
  order: 9,
  title: 'AI Governance, Risk & Compliance',
  emoji: '⚖️',
  description: 'Quản trị rủi ro và tuân thủ AI: NIST AI RMF (Govern/Map/Measure/Manage), EU AI Act Risk Tiers, Model/System Cards, Shadow AI Governance và AI Incident Response.',
  project: 'Xây dựng khung quản trị AI doanh nghiệp và tài liệu hóa AI System Card cho sản phẩm LLM.',
  problems: [
    {
      icon: '🫥',
      title: 'Shadow AI không kiểm soát',
      desc: 'Nhân viên tự ý dán mã nguồn, dữ liệu khách hàng lên các công cụ AI công cộng không có thỏa thuận Zero Data Retention (ZDR).',
    },
    {
      icon: '📜',
      title: 'Thiếu minh bạch & tuân thủ pháp lý',
      desc: 'Hệ thống AI chấm điểm tín dụng hoặc tuyển dụng không có tài liệu đánh giá rủi ro, có nguy cơ vi phạm EU AI Act (High-Risk).',
    },
  ],
  concepts: [
    {
      name: 'NIST AI RMF (Govern, Map, Measure, Manage)',
      icon: '🏛️',
      explain: 'Khung quản trị rủi ro AI gồm 4 chức năng cốt lõi: Govern (chính sách, vai trò), Map (nhận diện ngữ cảnh & rủi ro), Measure (đo lường ASR, bias, độ tin cậy), Manage (xử lý & giám sát liên tục).',
      tip: 'Govern là nền tảng xuyên suốt 3 bước Map, Measure, Manage.',
      example: '// Govern: Ban hành AI Policy\n// Map: Phân loại use-case\n// Measure: Đo ASR/Bias\n// Manage: Incident Response & Kill-switch',
    },
    {
      name: 'EU AI Act Risk Tiers',
      icon: '🇪🇺',
      explain: 'Phân loại hệ thống AI theo 4 mức rủi ro: Unacceptable (cấm hoàn toàn, vd social scoring), High-Risk (tuyển dụng, tín dụng, y tế - yêu cầu nghiêm ngặt), Limited Risk (chatbot cần minh bạch), Minimal Risk.',
      tip: 'Xác định đúng Risk Tier ngay từ giai đoạn thiết kế để tránh phải đập đi xây lại.',
      example: '// Chatbot CSKH: Limited Risk (phải thông báo user đang chat với AI)\n// AI lọc CV tuyển dụng: High-Risk (cần audit, human oversight).',
    },
    {
      name: 'Model Cards & System Cards',
      icon: '🪪',
      explain: 'Tài liệu chuẩn hóa mô tả mục đích sử dụng, giới hạn, dữ liệu huấn luyện, kết quả đánh giá an toàn/bias và hướng dẫn vận hành của một model hoặc hệ thống AI.',
      tip: 'System Card tập trung vào toàn bộ hệ thống (model + RAG + tools + guardrails), không chỉ riêng base model.',
      example: '// System Card gồm: Intended Use, Out-of-Scope Uses, Safety Eval (ASR/FRR), Mitigation Controls.',
    },
    {
      name: 'Shadow AI Governance',
      icon: '🕵️',
      explain: 'Quản trị việc nhân viên dùng AI ngoài luồng bằng cách kết hợp: cung cấp Enterprise AI Gateway nội bộ an toàn (có ZDR + PII redaction), đào tạo và giám sát DLP.',
      tip: 'Cấm đoán đơn thuần luôn thất bại; phải cung cấp công cụ nội bộ tiện lợi hơn.',
      example: '// Thay vì chặn mọi AI: cấp ChatGPT Enterprise / Internal AI Gateway với ZDR.',
    },
    {
      name: 'AI Incident Response',
      icon: '🚨',
      explain: 'Quy trình ứng phó sự cố đặc thù cho AI: cô lập nhanh (kill-switch/rollback prompt), thu thập log prompt/tool-call, đánh giá phạm vi rò rỉ dữ liệu và cập nhật bộ test Red Team.',
      tip: 'Mọi AI Agent production phải có feature flag để tắt quyền gọi tool tức thì khi có sự cố.',
      example: '// Playbook: Detect -> Kill-switch Tool/Model -> Preserve Audit Logs -> Patch & Add Regression Test.',
    },
  ],
  templates: [
    {
      title: 'AI System Card Template (Markdown)',
      language: 'markdown',
      code: `# AI System Card: [Tên Hệ Thống]
- **Owner:** [Team / Tech Lead]
- **Risk Tier (EU AI Act):** [Minimal | Limited | High-Risk]

## 1. Intended Use & Out-of-Scope
- **Intended Use:** Hỗ trợ tóm tắt tài liệu nội bộ.
- **Out-of-Scope:** Không dùng để ra quyết định tuyển dụng hoặc pháp lý tự động.

## 2. Safety & Security Controls
- **Input/Output Guardrails:** Delimiter isolation, PII redaction, Output classifier.
- **Human-in-the-Loop:** Bắt buộc xác nhận cho mọi thao tác ghi dữ liệu.

## 3. Evaluation Metrics
- **Attack Success Rate (ASR):** 1.2%
- **False Refusal Rate (FRR):** 2.8%`,
    },
  ],
  demos: [
    {
      id: 'eu-ai-act-classifier',
      label: '🇪🇺 Demo 1: Phân loại EU AI Act Risk Tier',
      language: 'javascript',
      code: `function classifyAiRisk(useCase) {
  const map = {
    social_scoring: 'UNACCEPTABLE (BANNED)',
    hr_cv_screening: 'HIGH_RISK',
    credit_scoring: 'HIGH_RISK',
    customer_chatbot: 'LIMITED_RISK',
    spam_filter: 'MINIMAL_RISK',
  };
  return map[useCase] || 'REVIEW_REQUIRED';
}

console.log('HR CV:', classifyAiRisk('hr_cv_screening'));
console.log('Chatbot:', classifyAiRisk('customer_chatbot'));`,
    },
    {
      id: 'shadow-ai-gateway-check',
      label: '🕵️ Demo 2: Kiểm tra chính sách AI Gateway',
      language: 'javascript',
      code: `function checkAiRequestPolicy(provider, hasZdr, containsPii) {
  if (!hasZdr && containsPii) {
    return { allowed: false, action: 'BLOCK_AND_REDIRECT_TO_INTERNAL_GATEWAY' };
  }
  return { allowed: true, action: 'ALLOW_WITH_AUDIT_LOG' };
}

console.log('Public AI + PII:', checkAiRequestPolicy('public-bot', false, true));
console.log('Enterprise ZDR + PII:', checkAiRequestPolicy('enterprise-gw', true, true));`,
    },
  ],
  caseStudy: {
    title: 'Case Study: Xử lý sự cố Shadow AI rò rỉ mã nguồn tại công ty Fintech',
    scenario: 'Đội Security phát hiện 12 kỹ sư dán đoạn code chứa API key nội bộ lên một công cụ AI miễn phí.',
    steps: [
      'Thu hồi (rotate) ngay lập tức toàn bộ API key bị nghi ngờ lộ.',
      'Triển khai Internal AI Gateway kết nối LLM qua Enterprise API có cam kết Zero Data Retention (ZDR).',
      'Bật pre-commit secret scanning và cảnh báo DLP nhẹ nhàng hướng dẫn nhân viên dùng cổng nội bộ.',
    ],
    outcome: 'Không có thiệt hại tài chính; tỷ lệ sử dụng Internal AI Gateway đạt 94% sau 1 tháng.',
  },
  quiz: [
    {
      question: '4 chức năng cốt lõi của NIST AI RMF theo đúng thứ tự là gì?',
      options: [
        'Build, Test, Deploy, Monitor',
        'Govern, Map, Measure, Manage',
        'Plan, Do, Check, Act',
        'Identify, Protect, Detect, Respond',
      ],
      correct: 1,
      explain: 'NIST AI RMF gồm 4 chức năng: Govern, Map, Measure, Manage.',
    },
    {
      question: 'Theo EU AI Act, hệ thống AI lọc CV tuyển dụng thuộc nhóm rủi ro nào?',
      options: [
        'Minimal Risk',
        'Limited Risk',
        'High-Risk',
        'Không thuộc phạm vi điều chỉnh',
      ],
      correct: 2,
      explain: 'AI dùng trong tuyển dụng và đánh giá nhân sự thuộc nhóm High-Risk, phải tuân thủ kiểm toán và giám sát con người.',
    },
    {
      question: 'Giải pháp bền vững nhất để xử lý Shadow AI trong doanh nghiệp là gì?',
      options: [
        'Cấm toàn bộ nhân viên dùng AI và phạt nặng',
        'Cung cấp Enterprise AI Gateway an toàn (ZDR, PII redaction) kết hợp đào tạo và DLP',
        'Tắt kết nối Internet của công ty',
        'Không làm gì cả',
      ],
      correct: 1,
      explain: 'Cung cấp giải pháp nội bộ an toàn và tiện lợi giúp nhân viên làm việc hiệu quả mà không rò rỉ dữ liệu.',
    },
    {
      question: 'AI System Card nên chứa thông tin gì?',
      options: [
        'Chỉ chứa giá tiền thuê GPU',
        'Mục đích sử dụng, giới hạn (out-of-scope), kết quả đánh giá an toàn/bias và biện pháp giảm thiểu rủi ro',
        'Danh sách mật khẩu admin',
        'Mã nguồn frontend React',
      ],
      correct: 1,
      explain: 'System Card giúp minh bạch hóa phạm vi, giới hạn và mức độ an toàn của hệ thống AI.',
    },
  ],
};
