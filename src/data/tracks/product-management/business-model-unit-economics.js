export default {
  slug: 'business-model-unit-economics',
  order: 7,
  emoji: '💰',
  title: 'Business Model & Unit Economics',
  subtitle: 'Định giá sản phẩm, tối ưu LTV:CAC và tăng trưởng bền vững',
  summary:
    'Một sản phẩm có nhiều người dùng nhưng lỗ trên từng đơn vị khách hàng (Unit Economics âm) sẽ càng bán càng lỗ. PM cần hiểu rõ các mô hình định giá (SaaS, Usage-based, Outcome-based), tỷ lệ LTV:CAC, thời gian hoàn vốn CAC Payback và Net Dollar Retention (NDR).',
  concepts: [
    {
      title: 'SaaS vs Usage-based vs Outcome Pricing',
      body: 'Seat-based SaaS (thu theo đầu người) dễ dự đoán doanh thu nhưng có thể kìm hãm số lượng người dùng mở rộng. Usage-based (trả theo mức sử dụng như API calls, GB) gắn chặt với giá trị tiêu thụ. Outcome-based (trả theo kết quả thực tế như % doanh thu tăng thêm hoặc số ticket giải quyết xong) rất hấp dẫn khách hàng nhưng đòi hỏi đo lường minh bạch.',
    },
    {
      title: 'LTV:CAC Ratio (Giá trị vòng đời / Chi phí thu hút)',
      body: 'LTV (Customer Lifetime Value) = (ARPU x Gross Margin) / Churn Rate. CAC (Customer Acquisition Cost) là tổng chi phí Marketing + Sales chia cho số khách hàng mới. Chuẩn SaaS khỏe mạnh là LTV:CAC >= 3:1. Nếu < 1:1 nghĩa là đang đốt tiền; nếu > 5:1 có thể bạn đang đầu tư quá ít cho tăng trưởng.',
    },
    {
      title: 'CAC Payback Period (Thời gian hoàn vốn)',
      body: 'CAC Payback = CAC / (ARPU x Gross Margin). Đây là số tháng cần thiết để thu hồi lại chi phí đã bỏ ra để có được một khách hàng. Với SMB SaaS, Payback lý tưởng < 12 tháng; với Enterprise có thể 12-18 tháng. Payback càng ngắn, dòng tiền (cashflow) quay vòng càng nhanh.',
    },
    {
      title: 'Net Dollar Retention (NDR / NRR)',
      body: 'NDR đo lường doanh thu giữ lại từ tập khách hàng cũ sau 1 năm, bao gồm cả Expansion (upsell/cross-sell) trừ đi Contraction và Churn: NDR = (Starting ARR + Expansion - Churn) / Starting ARR. NDR > 100% (tốt nhất > 110-120%) nghĩa là công ty vẫn tăng trưởng ngay cả khi không có khách hàng mới.',
    },
    {
      title: 'Gross Margin & Contribution Margin',
      body: 'Gross Margin = (Revenue - COGS) / Revenue, phản ánh hiệu quả cốt lõi trước chi phí vận hành (R&D, Sales, Marketing). SaaS truyền thống thường đạt 75-85%. Contribution Margin trừ thêm chi phí biến đổi phục vụ bán hàng/hỗ trợ, giúp đánh giá khả năng mở rộng quy mô.',
    },
  ],
  demos: [
    {
      title: 'Unit Economics Health Check',
      description:
        'Tính LTV, CAC Payback Period và đánh giá sức khỏe mô hình kinh doanh theo từng phân khúc khách hàng.',
      code: `const segments = [
  { name: 'SMB Self-serve', arpu: 49, grossMargin: 0.8, monthlyChurn: 0.04, cac: 350 },
  { name: 'Mid-Market', arpu: 299, grossMargin: 0.82, monthlyChurn: 0.02, cac: 2400 },
  { name: 'Enterprise', arpu: 1500, grossMargin: 0.85, monthlyChurn: 0.008, cac: 14000 },
];

segments.forEach(function(s) {
  const monthlyGrossProfit = s.arpu * s.grossMargin;
  const ltv = monthlyGrossProfit / s.monthlyChurn;
  const ratio = ltv / s.cac;
  const paybackMonths = s.cac / monthlyGrossProfit;
  console.log(
    s.name + ' -> LTV: $' + Math.round(ltv) +
    ' | LTV:CAC = ' + ratio.toFixed(1) + ':1' +
    ' | Payback = ' + paybackMonths.toFixed(1) + ' thang'
  );
});`,
    },
    {
      title: 'Net Dollar Retention (NDR) Cohort Simulator',
      description:
        'Mô phỏng tác động của Expansion Revenue lên doanh thu ARR sau 12 tháng.',
      code: `const startingARR = 100000;
const annualChurnRate = 0.12;
const expansionRate = 0.28;

const churnedARR = startingARR * annualChurnRate;
const expandedARR = startingARR * expansionRate;
const endingARR = startingARR - churnedARR + expandedARR;
const ndr = Math.round((endingARR / startingARR) * 100);

console.log('Starting ARR: $' + startingARR);
console.log('Churned ARR: -$' + churnedARR);
console.log('Expansion ARR: +$' + expandedARR);
console.log('Ending ARR: $' + endingARR + ' (NDR = ' + ndr + '%)');`,
    },
  ],
  interactive: {
    type: 'calculator',
    title: 'LTV:CAC & Payback Calculator',
    description: 'Nhập ARPU ($/tháng), Gross Margin (0-1), Monthly Churn (0-1) và CAC ($) để kiểm tra Unit Economics.',
    inputLabel: 'ARPU ($), Margin (0.8), Churn (0.03), CAC ($)',
    inputType: 'text',
    inputPlaceholder: '100, 0.8, 0.03, 800',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()))
      if (parts.length < 4 || parts.some((n) => Number.isNaN(n) || n <= 0) || parts[1] > 1 || parts[2] >= 1) {
        return '⚠️ Nhập đủ 4 số hợp lệ: ARPU ($), Margin (0-1), Churn (0-1), CAC ($) (VD: 100, 0.8, 0.03, 800).'
      }
      const [arpu, margin, churn, cac] = parts
      const monthlyProfit = arpu * margin
      const ltv = monthlyProfit / churn
      const ratio = ltv / cac
      const payback = cac / monthlyProfit
      const health = ratio >= 3 && payback <= 12 ? '🟢 Rất khỏe' : ratio >= 2 ? '🟡 Cần tối ưu' : '🔴 Rủi ro cao'
      return `LTV = $${Math.round(ltv).toLocaleString()} | LTV:CAC = ${ratio.toFixed(1)}:1 | Payback = ${payback.toFixed(1)} tháng → ${health}`
    },
    fields: [
      { key: 'arpu', label: 'ARPU ($/tháng)', defaultValue: 100, min: 1 },
      { key: 'margin', label: 'Gross Margin (0.1 - 1.0)', defaultValue: 0.8, min: 0.1, max: 1, step: 0.05 },
      { key: 'churn', label: 'Monthly Churn (0.01 - 0.5)', defaultValue: 0.03, min: 0.005, max: 0.5, step: 0.005 },
      { key: 'cac', label: 'CAC ($)', defaultValue: 800, min: 1 },
    ],
    formula: '((arpu * margin) / churn) / cac',
    unit: 'LTV:CAC',
  },
  caseStudy: {
    title: 'Chuyển đổi từ Flat-rate sang Hybrid Pricing để nâng NDR lên 118%',
    scenario:
      'Một nền tảng Email Marketing thu phí cố định $49/tháng không giới hạn. Khách hàng lớn gửi hàng triệu email làm tăng chi phí server nhưng không trả thêm đồng nào, khiến NDR kẹt ở mức 92%.',
    solution: [
      'PM phân tích dữ liệu sử dụng và đề xuất mô hình Hybrid: giữ gói cơ bản $29/tháng (kèm 10,000 contacts) + tính phí theo bậc (tiered usage) khi vượt ngưỡng.',
      'Bổ sung tính năng nâng cao (A/B Testing, Automation) vào gói Pro để tạo động lực Expansion.',
      'Kết quả sau 2 quý: khách hàng nhỏ hài lòng vì giá khởi điểm rẻ hơn, khách hàng lớn tự động nâng gói theo tăng trưởng, đẩy NDR từ 92% lên 118%.',
    ],
  },
  quiz: [
    {
      question: 'Tỷ lệ LTV:CAC lý tưởng cho một công ty SaaS tăng trưởng bền vững thường là bao nhiêu?',
      options: ['0.5 : 1', '1 : 1', '3 : 1 trở lên', 'Không quan trọng miễn có nhiều user'],
      answer: 2,
      explain: 'LTV:CAC >= 3:1 cho thấy giá trị vòng đời khách hàng đủ bù đắp chi phí thu hút và tạo ra lợi nhuận.',
    },
    {
      question: 'Net Dollar Retention (NDR) > 100% có ý nghĩa gì?',
      options: [
        'Công ty đang mất toàn bộ khách hàng cũ',
        'Doanh thu mở rộng (upsell/expansion) từ khách hàng hiện tại lớn hơn doanh thu bị mất do churn',
        'Chi phí Marketing bằng 0',
        'Tỷ lệ lỗi hệ thống dưới 1%',
      ],
      answer: 1,
      explain: 'NDR > 100% nghĩa là tập khách hàng cũ tự tăng trưởng doanh thu ròng theo thời gian.',
    },
    {
      question: 'CAC Payback Period đo lường điều gì?',
      options: [
        'Số ngày để dev hoàn thành một tính năng',
        'Số tháng cần thiết để lợi nhuận gộp từ một khách hàng bù đắp lại chi phí CAC ban đầu',
        'Tổng số tiền nhà đầu tư rót vào công ty',
        'Tỷ lệ người dùng bấm vào quảng cáo',
      ],
      answer: 1,
      explain: 'CAC Payback = CAC / (ARPU * Gross Margin), cho biết bao lâu thì hòa vốn trên một khách hàng mới.',
    },
    {
      question: 'Khi nào nên cân nhắc Usage-based Pricing thay vì chỉ thu phí cố định theo tháng?',
      options: [
        'Khi chi phí hạ tầng/API biến đổi mạnh theo mức sử dụng và giá trị khách hàng nhận được tỷ lệ thuận với lượng tiêu thụ',
        'Khi sản phẩm không có người dùng nào',
        'Khi muốn giấu giá sản phẩm khỏi khách hàng',
        'Khi chỉ có 1 tính năng duy nhất không giới hạn',
      ],
      answer: 0,
      explain: 'Usage-based Pricing giúp gắn trực tiếp doanh thu với giá trị tiêu thụ và bảo vệ Gross Margin khi chi phí biến đổi tăng.',
    },
  ],
};
