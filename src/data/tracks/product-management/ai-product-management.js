export default {
  slug: 'ai-product-management',
  order: 6,
  emoji: '🤖',
  title: 'AI Product Management',
  subtitle: 'Thiết kế UX xác suất, kiểm soát chi phí Token và Human-in-the-Loop',
  summary:
    'Xây dựng sản phẩm AI khác hoàn toàn phần mềm truyền thống: đầu ra mang tính xác suất (probabilistic), có thể ảo giác (hallucination), tốn chi phí biến đổi theo từng token và có độ trễ cao. PM cần biết cân bằng giữa Trust, Latency, Quality và AI Gross Margin.',
  concepts: [
    {
      title: 'Probabilistic vs Deterministic UX',
      body: 'Phần mềm truyền thống mang tính tất định (deterministic): bấm nút A luôn ra kết quả B. Sản phẩm AI mang tính xác suất (probabilistic): cùng một prompt có thể ra nhiều kết quả khác nhau, đôi khi sai tự tin. UX phải thiết kế để người dùng dễ kiểm tra, chỉnh sửa (edit/regenerate) thay vì coi đầu ra AI là chân lý tuyệt đối.',
    },
    {
      title: 'Trust Calibration & Citations',
      body: 'Nếu AI quá tự tin khi sai, người dùng sẽ mất niềm tin hoàn toàn; nếu quá rụt rè, họ thấy vô dụng. Giải pháp là Trust Calibration: hiển thị nguồn trích dẫn (citations) có thể click kiểm chứng, mức độ tự tin (confidence indicator), và nói rõ giới hạn của hệ thống ngay trong giao diện.',
    },
    {
      title: 'Human-in-the-Loop (HITL) Design',
      body: 'Với các tác vụ rủi ro cao (y tế, tài chính, pháp lý, gửi email hàng loạt), không nên để AI tự động thực thi 100%. Thiết kế HITL đặt con người ở bước phê duyệt cuối (Draft -> Human Review -> Execute), đồng thời thu thập tín hiệu sửa lỗi (thumbs up/down, edit distance) để cải thiện prompt và evals.',
    },
    {
      title: 'AI Gross Margin & Token Economics',
      body: 'Khác với SaaS truyền thống có Gross Margin 75-85% vì chi phí server gần như cố định, sản phẩm AI tốn chi phí biến đổi (COGS) theo mỗi lượt gọi model (input/output tokens). Nếu user dùng gói Unlimited mà gọi model đắt liên tục, margin có thể âm. PM phải thiết kế model routing (model nhỏ cho việc đơn giản, model lớn cho việc khó), caching và giới hạn hợp lý.',
    },
    {
      title: 'Latency vs Quality Trade-off',
      body: 'Model càng thông minh (reasoning, context dài) thì độ trễ (TTFT - Time to First Token) càng cao. Để giữ trải nghiệm mượt mà, PM cần kết hợp streaming response, optimistic UI, skeleton loading có ngữ cảnh, hoặc chạy tác vụ nặng ở chế độ bất đồng bộ (background job + notification).',
    },
  ],
  diagram: `flowchart LR
  A[User Prompt] --> B{Model Router}
  B -->|Simple Task| C[Small Fast Model]
  B -->|Complex Task| D[Reasoning Model]
  C --> E[RAG + Citations]
  D --> E
  E --> F{High Risk?}
  F -->|Yes| G[Human-in-the-Loop Review]
  F -->|No| H[Stream to User]
  G --> H
  H --> I[Feedback & Eval Log]`,
  demos: [
    {
      title: 'AI Model Routing & Cost Simulator',
      description:
        'So sánh chi phí tháng khi dùng 100% model lớn so với chiến lược Model Routing (80% model nhỏ + 20% model lớn).',
      code: `const monthlyRequests = 100000;
const avgInputTokens = 1200;
const avgOutputTokens = 400;

// Gia tham khao ($ per 1M tokens)
const bigModel = { input: 3.0, output: 15.0 };
const smallModel = { input: 0.15, output: 0.6 };

function calcCost(reqs, model) {
  const inCost = (reqs * avgInputTokens / 1000000) * model.input;
  const outCost = (reqs * avgOutputTokens / 1000000) * model.output;
  return inCost + outCost;
}

const allBigCost = calcCost(monthlyRequests, bigModel);
const routedCost = calcCost(monthlyRequests * 0.8, smallModel) + calcCost(monthlyRequests * 0.2, bigModel);
const savings = Math.round(((allBigCost - routedCost) / allBigCost) * 100);

console.log('100% Big Model: $' + allBigCost.toFixed(2) + '/thang');
console.log('Model Routing (80/20): $' + routedCost.toFixed(2) + '/thang');
console.log('Tiet kiem duoc: ' + savings + '% chi phi API');`,
    },
    {
      title: 'AI Gross Margin Calculator theo User Tier',
      description:
        'Kiểm tra biên lợi nhuận gộp của gói thuê bao $20/tháng khi người dùng sử dụng AI ở các mức độ khác nhau.',
      code: `const subscriptionPrice = 20;
const infraFixedCost = 1.5;
const costPerQuery = 0.012;

const segments = [
  { name: 'Light User', queries: 100 },
  { name: 'Normal User', queries: 400 },
  { name: 'Power User', queries: 1800 },
];

segments.forEach(function(seg) {
  const aiCost = seg.queries * costPerQuery;
  const totalCogs = aiCost + infraFixedCost;
  const grossMargin = ((subscriptionPrice - totalCogs) / subscriptionPrice) * 100;
  console.log(
    seg.name + ' (' + seg.queries + ' queries): COGS = $' +
    totalCogs.toFixed(2) + ' | Margin = ' + grossMargin.toFixed(1) + '%'
  );
});`,
    },
  ],
  interactive: {
    type: 'calculator',
    title: 'AI Unit Margin Calculator',
    description: 'Nhập giá gói ($), số lượt hỏi/tháng, và chi phí mỗi lượt ($) để tính AI Gross Margin.',
    inputLabel: 'Price ($), Queries/mo, Cost/query ($)',
    inputType: 'text',
    inputPlaceholder: '20, 500, 0.015',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()))
      if (parts.length < 3 || parts.some((n) => Number.isNaN(n) || n < 0) || parts[0] <= 0) {
        return '⚠️ Nhập đủ 3 số: Giá gói ($), Số lượt/tháng, Chi phí/lượt ($) (VD: 20, 500, 0.015).'
      }
      const [price, queries, costPerQuery] = parts
      const cogs = queries * costPerQuery
      const profit = price - cogs
      const margin = Math.round((profit / price) * 1000) / 10
      const status =
        margin >= 70
          ? '🟢 Khỏe (Chuẩn SaaS)'
          : margin >= 40
            ? '🟡 Chấp nhận được (Cần tối ưu cache/routing)'
            : '🔴 Nguy hiểm (Margin thấp hoặc âm)'
      return `COGS = $${cogs.toFixed(2)} | Lợi nhuận gộp = $${profit.toFixed(2)} (${margin}%) → ${status}`
    },
    fields: [
      { key: 'price', label: 'Giá gói ($/tháng)', defaultValue: 20, min: 1 },
      { key: 'queries', label: 'Số lượt gọi AI/tháng', defaultValue: 500, min: 1 },
      { key: 'costPerQuery', label: 'Chi phí mỗi lượt ($)', defaultValue: 0.015, min: 0.001, step: 0.005 },
    ],
    formula: '((price - queries * costPerQuery) / price) * 100',
    unit: '% Gross Margin',
  },
  caseStudy: {
    title: 'Cứu AI Gross Margin và giảm tỷ lệ ảo giác cho trợ lý CSKH',
    scenario:
      'Một startup SaaS ra mắt AI Support Copilot miễn phí trong gói Pro $29/tháng. Sau 1 tháng, 10% Power Users tiêu tốn trung bình $42 tiền API/người, làm biên lợi nhuận gộp tụt xuống 22%, đồng thời khách hàng phàn nàn AI bịa chính sách hoàn tiền.',
    solution: [
      'Áp dụng Model Routing: dùng model nhỏ (chi phí thấp hơn 15x) để phân loại intent và trả lời FAQ đơn giản; chỉ gọi model lớn cho ticket phức tạp.',
      'Thêm Semantic Cache cho các câu hỏi lặp lại và gắn RAG Citations bắt buộc trỏ về link tài liệu chính thức.',
      'Thiết kế Human-in-the-Loop: AI chỉ tạo bản nháp (Draft) kèm độ tự tin; nhân viên CSKH duyệt 1 click trước khi gửi. Kết quả: Gross Margin tăng lên 68%, tỷ lệ ảo giác giảm 80%.',
    ],
  },
  quiz: [
    {
      question: 'Điểm khác biệt lớn nhất giữa UX của sản phẩm AI và phần mềm truyền thống là gì?',
      options: [
        'AI luôn chạy nhanh hơn phần mềm truyền thống',
        'Đầu ra AI mang tính xác suất (probabilistic), có thể sai nên cần cơ chế kiểm chứng và chỉnh sửa',
        'Sản phẩm AI không cần giao diện người dùng',
        'AI không bao giờ cần dữ liệu phản hồi từ người dùng',
      ],
      answer: 1,
      explain: 'Vì AI mang tính xác suất và có thể hallucinate, UX cần hỗ trợ người dùng kiểm chứng (citations), chỉnh sửa và duyệt trước khi thực thi.',
    },
    {
      question: 'Chiến lược nào giúp tối ưu AI Gross Margin hiệu quả nhất mà vẫn giữ chất lượng?',
      options: [
        'Luôn dùng model lớn nhất cho mọi tác vụ',
        'Tắt tính năng streaming để tiết kiệm băng thông',
        'Model Routing (việc dễ dùng model nhỏ, việc khó dùng model lớn) kết hợp Caching',
        'Xóa toàn bộ lịch sử hội thoại sau mỗi câu hỏi',
      ],
      answer: 2,
      explain: 'Model Routing + Caching giúp giảm mạnh chi phí token ở các tác vụ đơn giản/lặp lại mà vẫn đảm bảo chất lượng ở tác vụ phức tạp.',
    },
    {
      question: 'Human-in-the-Loop (HITL) đặc biệt quan trọng trong trường hợp nào?',
      options: [
        'Tác vụ rủi ro cao như tài chính, y tế, pháp lý hoặc gửi thông báo hàng loạt',
        'Khi đổi màu nút bấm trên giao diện',
        'Khi hệ thống không có người dùng nào',
        'Chỉ dùng khi model chạy dưới 100ms',
      ],
      answer: 0,
      explain: 'HITL đặt con người ở bước duyệt cuối cho các hành động rủi ro cao hoặc khó hoàn tác.',
    },
    {
      question: 'Để giảm cảm giác chờ đợi khi AI có độ trễ (latency) cao, kỹ thuật UX nào thường được dùng?',
      options: [
        'Ẩn toàn bộ màn hình cho đến khi nhận đủ 100% câu trả lời',
        'Streaming response từng token kết hợp trạng thái tiến trình theo ngữ cảnh',
        'Bắt người dùng tải lại trang mỗi 5 giây',
        'Giảm độ phân giải màn hình',
      ],
      answer: 1,
      explain: 'Streaming giúp giảm Time to First Token (TTFT) cảm nhận, cho người dùng đọc ngay trong lúc model đang sinh tiếp.',
    },
  ],
};
