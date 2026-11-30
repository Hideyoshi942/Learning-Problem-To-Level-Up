export default {
  slug: 'product-metrics-ab-testing',
  order: 3,
  emoji: '📊',
  title: 'Product Metrics & A/B Testing',
  subtitle: 'Đo lường đúng, tránh bẫy số liệu ảo và chạy thí nghiệm chuẩn xác',
  summary:
    'Không đo lường được thì không cải thiện được. Nhưng đo sai chỉ số còn nguy hiểm hơn. Bài học này trang bị tư duy North Star Metric, phễu AARRR, Guardrail Metrics, cách tính ý nghĩa thống kê (Statistical Significance) trong A/B Testing và cách tránh cái bẫy "Peeking Trap".',
  concepts: [
    {
      title: 'North Star Metric (NSM)',
      body: 'North Star Metric là một chỉ số duy nhất phản ánh giá trị cốt lõi mà sản phẩm mang lại cho người dùng và dẫn dắt tăng trưởng dài hạn. Ví dụ: Airbnb dùng "Số đêm được đặt", Spotify dùng "Thời gian nghe nhạc", Slack dùng "Số tin nhắn gửi đi trong team". Tránh chọn Vanity Metrics như "Tổng lượt tải app" vì không phản ánh giá trị thực.',
    },
    {
      title: 'AARRR Pirate Metrics',
      body: 'Mô hình phễu 5 bước của Dave McClure: Acquisition (Người dùng đến từ đâu?), Activation (Họ có trải nghiệm "Aha! moment" đầu tiên không?), Retention (Họ có quay lại không?), Referral (Họ có giới thiệu bạn bè không?), Revenue (Họ có trả tiền không?). PM cần tìm ra bước bị rò rỉ (bottleneck) lớn nhất để tập trung tối ưu.',
    },
    {
      title: 'Guardrail Metrics (Chỉ số bảo vệ)',
      body: 'Khi tối ưu một chỉ số chính (Primary Metric), bạn có thể vô tình phá hỏng trải nghiệm khác. Ví dụ: Tăng tỷ lệ click quảng cáo (CTR) nhưng làm tăng tỷ lệ thoát trang (Bounce Rate) hoặc giảm Retention. Guardrail Metrics (như độ trễ API, tỷ lệ lỗi, tỷ lệ hủy đăng ký) đảm bảo tăng trưởng không đánh đổi chất lượng.',
    },
    {
      title: 'A/B Testing & Statistical Significance',
      body: 'A/B Testing chia ngẫu nhiên người dùng thành nhóm Control (A) và Treatment (B) để đo tác động nhân quả. Kết quả chỉ đáng tin khi đạt Statistical Significance (thường p-value < 0.05, tức độ tin cậy >= 95%) và đủ cỡ mẫu (Sample Size) tính trước.',
    },
    {
      title: 'The Peeking Trap (Bẫy xem trộm kết quả)',
      body: 'Nếu bạn dự kiến chạy A/B test 14 ngày, nhưng mới ngày thứ 3 thấy nhóm B thắng với p < 0.05 liền dừng test để ship — bạn đang mắc bẫy Peeking Trap! Xem trộm và dừng sớm làm tăng tỷ lệ dương tính giả (False Positive) từ 5% lên tới 25-30%. Luôn chạy đủ thời gian và cỡ mẫu đã định.',
    },
    {
      title: 'Cohort Retention Analysis',
      body: 'Thay vì nhìn tỷ lệ giữ chân trung bình, Cohort Analysis nhóm người dùng theo tuần/tháng họ tham gia (ví dụ: Cohort tháng 10) để theo dõi tỷ lệ quay lại ở Day 1, Day 7, Day 30. Đường cong Retention đi ngang (flattening curve) là dấu hiệu sản phẩm đã đạt Product-Market Fit.',
    },
  ],
  demos: [
    {
      title: 'A/B Test Z-Test & P-Value Simulator',
      description:
        'Tính Z-score và kiểm tra xem sự khác biệt tỷ lệ chuyển đổi giữa nhóm A và B có ý nghĩa thống kê (95%) hay không.',
      code: `const control = { users: 5000, conversions: 250 };
const treatment = { users: 5000, conversions: 310 };

const p1 = control.conversions / control.users;
const p2 = treatment.conversions / treatment.users;
const pPool = (control.conversions + treatment.conversions) / (control.users + treatment.users);
const se = Math.sqrt(pPool * (1 - pPool) * (1 / control.users + 1 / treatment.users));
const zScore = (p2 - p1) / se;
const lift = ((p2 - p1) / p1) * 100;

console.log('Control CR: ' + (p1 * 100).toFixed(2) + '%');
console.log('Treatment CR: ' + (p2 * 100).toFixed(2) + '%');
console.log('Relative Lift: +' + lift.toFixed(2) + '%');
console.log('Z-score: ' + zScore.toFixed(2) + ' (Can >= 1.96 de dat 95% confidence)');
console.log(Math.abs(zScore) >= 1.96 ? 'KET LUAN: Co y nghia thong ke!' : 'KET LUAN: Chua du tin cay, can them mau.');`,
    },
    {
      title: 'Mô phỏng Peeking Trap (Dương tính giả khi dừng sớm)',
      description:
        'Chạy giả lập A/A test (2 nhóm giống hệt nhau) và xem điều gì xảy ra nếu ta dừng ngay khi thấy lệch.',
      code: `const days = [
  { day: 1, z: 1.2 },
  { day: 2, z: 2.15 },
  { day: 3, z: 1.4 },
  { day: 7, z: 0.6 },
  { day: 14, z: 0.25 },
];

console.log('=== MO PHONG A/A TEST (KHONG CO SU KHAC BIET THAT) ===');
let stoppedEarly = false;
days.forEach(function(d) {
  const sig = Math.abs(d.z) >= 1.96 ? ' [P < 0.05!]' : '';
  console.log('Ngay ' + d.day + ': Z = ' + d.z + sig);
  if (!stoppedEarly && Math.abs(d.z) >= 1.96) {
    stoppedEarly = true;
    console.log(' -> Neu ban dung o Ngay ' + d.day + ', ban da ship mot tinh nang VO NGHIA (False Positive)!');
  }
});`,
    },
  ],
  interactive: {
    type: 'calculator',
    title: 'Conversion Lift Calculator',
    description: 'Tính phần trăm tăng trưởng tương đối (Relative Lift %) giữa nhóm Control và Treatment.',
    inputLabel: 'CR Control (%), CR Treatment (%)',
    inputType: 'text',
    inputPlaceholder: '5, 5.8',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()))
      if (parts.length < 2 || parts.some((n) => Number.isNaN(n)) || parts[0] <= 0) {
        return '⚠️ Nhập 2 số: CR_A, CR_B (VD: 5, 5.8).'
      }
      const [a, b] = parts
      const absDiff = (b - a).toFixed(2)
      const relLift = (((b - a) / a) * 100).toFixed(2)
      return `Absolute: ${absDiff > 0 ? '+' : ''}${absDiff}% · Relative Lift: ${relLift > 0 ? '+' : ''}${relLift}%`
    },
    fields: [
      { key: 'crA', label: 'Conversion Rate A (%)', defaultValue: 5.0, min: 0.1, step: 0.1 },
      { key: 'crB', label: 'Conversion Rate B (%)', defaultValue: 6.2, min: 0.1, step: 0.1 },
    ],
    formula: '((crB - crA) / crA) * 100',
    unit: '% Lift',
  },
  caseStudy: {
    title: 'Tăng Click-Through Rate nhưng làm sụt giảm Doanh thu',
    scenario:
      'Một trang tin tức thử nghiệm đổi tiêu đề bài viết theo hướng giật tít (Clickbait). Sau 7 ngày, CTR tăng 22% (p < 0.01).',
    solution: [
      'PM kiểm tra Guardrail Metrics: Thời gian đọc trung bình giảm từ 3 phút xuống 25 giây, và tỷ lệ người dùng quay lại ngày hôm sau giảm 15%.',
      'Quyết định: Không ship biến thể B dù Primary Metric (CTR) thắng lớn, vì nó phá hủy niềm tin và Retention dài hạn.',
    ],
  },
  quiz: [
    {
      question: 'Chỉ số nào sau đây là Vanity Metric (số liệu ảo) cần tránh dùng làm North Star Metric?',
      options: [
        'Số người dùng hoạt động hàng tuần (WAU) hoàn thành tác vụ cốt lõi',
        'Tổng số lượt tải ứng dụng cộng dồn từ ngày đầu ra mắt',
        'Tỷ lệ giữ chân người dùng sau 30 ngày (D30 Retention)',
        'Số đơn hàng giao thành công mỗi tuần',
      ],
      answer: 1,
      explain: 'Tổng lượt tải cộng dồn chỉ luôn tăng theo thời gian và không phản ánh việc người dùng có thực sự sử dụng hay nhận được giá trị từ sản phẩm không.',
    },
    {
      question: 'Guardrail Metrics có vai trò gì trong một thí nghiệm A/B?',
      options: [
        'Đảm bảo việc tối ưu chỉ số chính không làm tổn hại trải nghiệm hoặc hệ thống',
        'Tăng tốc độ chạy A/B test lên gấp đôi',
        'Thay thế hoàn toàn cho North Star Metric',
        'Đo lường chi phí lương của đội ngũ phát triển',
      ],
      answer: 0,
      explain: 'Guardrail Metrics đóng vai trò hàng rào bảo vệ (ví dụ: độ trễ, tỷ lệ lỗi, retention) để tránh tối ưu cục bộ gây hại toàn cục.',
    },
    {
      question: 'Hậu quả của việc mắc phải "Peeking Trap" (dừng A/B test sớm ngay khi thấy p < 0.05) là gì?',
      options: [
        'Giảm chi phí server chạy thí nghiệm',
        'Tăng mạnh nguy cơ dương tính giả (False Positive)',
        'Làm cho cỡ mẫu tự động tăng lên',
        'Không có ảnh hưởng gì đến kết quả',
      ],
      answer: 1,
      explain: 'Nhìn trộm và dừng sớm làm sai lệch xác suất thống kê, khiến bạn dễ kết luận có sự khác biệt trong khi thực tế chỉ là nhiễu ngẫu nhiên.',
    },
    {
      question: 'Trong phễu AARRR, bước "Activation" đo lường điều gì?',
      options: [
        'Số tiền khách hàng chi trả hàng tháng',
        'Tỷ lệ người dùng có trải nghiệm giá trị cốt lõi (Aha! moment) đầu tiên',
        'Số lượng người dùng giới thiệu bạn bè',
        'Chi phí quảng cáo để thu hút 1 người dùng mới',
      ],
      answer: 1,
      explain: 'Activation đo xem người dùng mới có thực sự trải nghiệm được giá trị của sản phẩm lần đầu tiên hay không.',
    },
  ],
};
