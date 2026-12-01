export default {
  slug: 'growth-activation-retention',
  order: 8,
  emoji: '🚀',
  title: 'Growth, Activation & Retention',
  subtitle: 'Tối ưu Aha Moment, thiết kế Growth Loops và chặn đứng Churn',
  summary:
    'Tăng trưởng bền vững không đến từ việc đổ thêm tiền chạy quảng cáo vào một cái xô thủng. PM cần tìm ra Aha Moment, rút ngắn Time-to-Value (TTV), xây dựng Growth Loops tự tái tạo và đọc biểu đồ Cohort Retention để chẩn đoán chính xác nguyên nhân rời bỏ.',
  concepts: [
    {
      title: 'Aha Moment & Time-to-Value (TTV)',
      body: 'Aha Moment là khoảnh khắc người dùng lần đầu cảm nhận được giá trị cốt lõi của sản phẩm (VD: Slack là khi team gửi 2,000 tin nhắn; Dropbox là khi sync file đầu tiên). Time-to-Value (TTV) là thời gian từ lúc đăng ký đến lúc đạt Aha Moment. Rút ngắn TTV bằng onboarding cá nhân hóa, template sẵn có sẽ tăng mạnh Activation Rate.',
    },
    {
      title: 'Viral & Content Growth Loops',
      body: 'Khác với Funnel tuyến tính (đầu vào -> đầu ra), Growth Loop là vòng lặp khép kín nơi đầu ra của một chu kỳ tạo ra đầu vào cho chu kỳ tiếp theo. Viral Loop: User tạo tài liệu/báo cáo -> Chia sẻ cho đồng nghiệp -> Đồng nghiệp xem và đăng ký. Content/SEO Loop: User tạo nội dung công khai -> Google index -> Người mới tìm thấy và đăng ký.',
    },
    {
      title: 'Cohort Retention Flattening',
      body: 'Biểu đồ Cohort Retention theo dõi tỷ lệ người dùng quay lại qua từng tuần/tháng (D1, D7, D30). Nếu đường cong cắm đầu xuống 0%, sản phẩm chưa có Product-Market Fit. Nếu đường cong đi ngang (flatten) ở mức ví dụ 25% sau tuần 4, nghĩa là bạn đã có nhóm người dùng trung thành thực sự.',
    },
    {
      title: 'Churn Diagnostics (Chẩn đoán rời bỏ)',
      body: 'Không phải mọi Churn đều giống nhau. Early Churn (tuần đầu) thường do Onboarding kém hoặc kỳ vọng sai lệch từ quảng cáo. Late Churn (sau 3-6 tháng) thường do thiếu giá trị dài hạn, đối thủ tốt hơn hoặc Involuntary Churn (thẻ hết hạn thanh toán). Mỗi loại cần một giải pháp hoàn toàn khác nhau.',
    },
    {
      title: 'PLG (Product-Led Growth) & PQL',
      body: 'Product-Led Growth sử dụng chính sản phẩm làm động cơ tăng trưởng (Freemium, Free Trial). Thay vì chỉ dựa vào MQL (Marketing Qualified Lead), đội Sales tập trung vào PQL (Product Qualified Lead) — những user đã đạt ngưỡng sử dụng cao hoặc mời nhiều đồng đội trong bản miễn phí.',
    },
  ],
  diagram: `flowchart LR
  A[New User Signup] --> B[Onboarding & Template]
  B --> C[Aha Moment / TTV]
  C --> D[Core Habit Loop]
  D --> E{Share / Invite?}
  E -->|Viral Loop| F[New Teammates Join]
  F --> A
  E -->|Retained| G[PQL / Upgrade Paid]`,
  demos: [
    {
      title: 'Cohort Retention & Flattening Analyzer',
      description:
        'Phân tích đường cong giữ chân người dùng qua các tuần để phát hiện điểm gãy và mức ổn định (flattening).',
      code: `const cohortSize = 1000;
const weeklyActive = [1000, 420, 310, 260, 245, 240, 238];

console.log('=== COHORT RETENTION CURVE ===');
weeklyActive.forEach(function(users, week) {
  const pct = Math.round((users / cohortSize) * 100);
  const bar = '#'.repeat(Math.round(pct / 5));
  console.log('Week ' + week + ': ' + pct + '% (' + users + ') ' + bar);
});

const dropW1 = Math.round(((weeklyActive[0] - weeklyActive[1]) / weeklyActive[0]) * 100);
console.log('Nhan xet: Mat ' + dropW1 + '% o Tuan 1 (Onboarding gap), nhung flatten quanh ~24% tu Tuan 4.');`,
    },
    {
      title: 'Viral Loop K-Factor Simulator',
      description:
        'Tính hệ số lan truyền (K-factor = invites * conversionRate) để xem sản phẩm có tự tăng trưởng hữu cơ không.',
      code: `const initialUsers = 500;
const invitesPerUser = 3.2;
const inviteConversionRate = 0.25;

const kFactor = invitesPerUser * inviteConversionRate;
let currentWave = initialUsers;
let totalUsers = initialUsers;

for (let cycle = 1; cycle <= 4; cycle++) {
  currentWave = Math.round(currentWave * kFactor);
  totalUsers += currentWave;
  console.log('Chu ky ' + cycle + ': +' + currentWave + ' users moi (Tong: ' + totalUsers + ')');
}
console.log('K-Factor = ' + kFactor.toFixed(2) + (kFactor >= 1 ? ' -> Tang truong cap so nhan!' : ' -> Can ket hop them kenh khac.'));`,
    },
  ],
  caseStudy: {
    title: 'Rút ngắn Time-to-Value từ 18 phút xuống 3 phút cho công cụ thiết kế',
    scenario:
      'Một ứng dụng tạo slide trực tuyến có tỷ lệ đăng ký cao nhưng 65% user thoát ngay ở trang trống (blank canvas) đầu tiên và không quay lại.',
    solution: [
      'PM phân tích hành vi nhóm Retained Users và phát hiện Aha Moment là "xuất hoặc chia sẻ được slide đầu tiên".',
      'Thay thế màn hình trống bằng 3 bước chọn mục đích sử dụng + tự động điền sẵn Template phù hợp chỉ với 1 click.',
      'Thêm nút "Share link để xem trước" ngay góc trên. Kết quả: Time-to-Value giảm từ 18 phút xuống 3 phút, D7 Retention tăng từ 19% lên 34%.',
    ],
  },
  quiz: [
    {
      question: 'Time-to-Value (TTV) là gì?',
      options: [
        'Tổng thời gian dev viết xong tính năng',
        'Thời gian từ lúc người dùng bắt đầu đến khi họ lần đầu cảm nhận được giá trị cốt lõi (Aha Moment)',
        'Thời gian hệ thống bị downtime',
        'Thời gian phản hồi của đội ngũ CSKH',
      ],
      answer: 1,
      explain: 'TTV càng ngắn thì tỷ lệ kích hoạt (Activation Rate) càng cao vì người dùng thấy ngay ích lợi trước khi mất kiên nhẫn.',
    },
    {
      question: 'Điểm khác biệt cốt lõi giữa Growth Loop và Growth Funnel là gì?',
      options: [
        'Growth Loop không cần đo lường dữ liệu',
        'Growth Loop tạo ra vòng lặp tự tái tạo: đầu ra của chu kỳ này trở thành đầu vào cho chu kỳ tiếp theo',
        'Growth Funnel chỉ dùng cho B2B',
        'Growth Loop chỉ áp dụng cho quảng cáo trả phí',
      ],
      answer: 1,
      explain: 'Growth Loop bền vững hơn Funnel vì mỗi user mới hoặc nội dung mới lại kéo thêm user tiếp theo.',
    },
    {
      question: 'Khi biểu đồ Cohort Retention đi ngang (flatten) ở mức 25% sau tuần thứ 4, điều này cho thấy gì?',
      options: [
        'Sản phẩm chắc chắn sắp phá sản',
        'Công cụ đo lường bị lỗi',
        'Sản phẩm đã tìm thấy giá trị cốt lõi giữ chân được một nhóm người dùng trung thành',
        'Tất cả người dùng đều đã rời bỏ',
      ],
      answer: 2,
      explain: 'Đường cong Retention đi ngang chứng tỏ có Product-Market Fit ở một phân khúc người dùng nhất định.',
    },
    {
      question: 'PQL (Product Qualified Lead) khác gì với MQL (Marketing Qualified Lead)?',
      options: [
        'PQL là người dùng đã trải nghiệm thực tế và đạt ngưỡng giá trị trong sản phẩm (VD: mời đồng đội, dùng hết hạn mức free)',
        'PQL là người chỉ mới tải ebook của công ty',
        'MQL luôn có tỷ lệ chuyển đổi cao hơn PQL',
        'Không có sự khác biệt nào',
      ],
      answer: 0,
      explain: 'PQL dựa trên hành vi sử dụng sản phẩm thực tế, giúp đội Sales tiếp cận đúng người đang có nhu cầu thật.',
    },
  ],
};
