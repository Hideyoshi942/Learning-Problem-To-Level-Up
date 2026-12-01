export default {
  slug: 'ux-research-user-journey',
  order: 9,
  emoji: '🎨',
  title: 'UX Research & User Journey',
  subtitle: 'Lập bản đồ hành trình, kiểm tra điểm nghẽn và kiểm thử 5 người dùng',
  summary:
    'Giao diện đẹp chưa chắc dễ dùng. PM cần biết cách vẽ User Journey Map để nhìn thấy cảm xúc và điểm rơi của khách hàng, dùng Service Blueprint để kết nối Frontend với quy trình Backstage, thực hiện Friction Audit và chạy Usability Testing chỉ với 5 người dùng.',
  concepts: [
    {
      title: 'User Journey Mapping',
      body: 'User Journey Map mô tả toàn bộ hành trình của người dùng theo từng giai đoạn (Awareness -> Onboarding -> Core Usage -> Support), ghi rõ ở mỗi bước: Hành động (Actions), Suy nghĩ (Thoughts), Cảm xúc (Emotions - vui/bực bội) và Điểm chạm (Touchpoints). Mục tiêu là tìm ra "khoảnh khắc đau đớn nhất" để ưu tiên cải thiện.',
    },
    {
      title: 'Service Blueprint (Bản thiết kế dịch vụ)',
      body: 'Nếu User Journey chỉ nhìn ở bề nổi (Frontstage - những gì user thấy), Service Blueprint đi sâu xuống phần chìm (Backstage - nhân viên vận hành, API, hệ thống kho, chính sách) và Support Processes. Giúp PM phát hiện lỗi UX thực chất bắt nguồn từ quy trình vận hành phía sau (VD: giao hàng chậm, duyệt KYC thủ công).',
    },
    {
      title: 'Friction Audit (Kiểm toán điểm nghẽn)',
      body: 'Friction là mọi yếu tố làm chậm hoặc cản trở người dùng hoàn thành mục tiêu: form quá dài, yêu cầu đăng ký trước khi cho xem thử, thông báo lỗi khó hiểu, tải trang chậm. Friction Audit phân loại điểm nghẽn thành Cognitive (khó hiểu), Interaction (nhiều bước thừa) và Emotional (lo lắng về bảo mật/giá).',
    },
    {
      title: '5-User Usability Testing (Quy tắc Nielsen)',
      body: 'Nghiên cứu của Jakob Nielsen chỉ ra rằng chỉ cần kiểm thử với 5 người dùng đại diện là đủ phát hiện ~85% các lỗi sử dụng (usability issues) nghiêm trọng nhất. Thay vì đợi sản phẩm hoàn thiện rồi mới test với 50 người, hãy test nhanh với 5 người trên prototype, sửa ngay, rồi test vòng tiếp theo.',
    },
    {
      title: 'Task-based Scenarios & Think-Aloud',
      body: 'Trong buổi Usability Test, tuyệt đối không hỏi "Bạn thấy nút này có đẹp không?" hay hướng dẫn người dùng bấm đâu. Hãy đưa một kịch bản thực tế (Task Scenario): "Hãy thử đặt một đơn hàng và áp dụng mã giảm giá", và yêu cầu họ nói thành tiếng suy nghĩ của mình (Think-Aloud Protocol).',
    },
  ],
  demos: [
    {
      title: 'Friction Score & Drop-off Impact Analyzer',
      description:
        'Tính điểm ưu tiên sửa lỗi UX dựa trên mức độ nghiêm trọng (Severity) và tỷ lệ người dùng gặp phải (Frequency).',
      code: `const frictionPoints = [
  { step: 'Bat buoc tao mat khau 12 ky tu dac biet', frequency: 0.85, severity: 4 },
  { step: 'Khong thay nut Ap dung ma giam gia tren mobile', frequency: 0.60, severity: 5 },
  { step: 'Icon cai dat hoi nho o goc phai', frequency: 0.25, severity: 2 },
];

const prioritized = frictionPoints
  .map(function(p) {
    return { step: p.step, riskScore: Math.round(p.frequency * p.severity * 100) / 10 };
  })
  .sort(function(a, b) { return b.riskScore - a.riskScore; });

console.log('=== UX FRICTION PRIORITY ===');
prioritized.forEach(function(item, idx) {
  console.log('#' + (idx + 1) + ' | Risk: ' + item.riskScore + ' | ' + item.step);
});`,
    },
    {
      title: '5-User Usability Test Synthesis',
      description:
        'Tổng hợp tỷ lệ hoàn thành tác vụ (Task Completion Rate) và thời gian trung bình từ 5 phiên test.',
      code: `const sessions = [
  { user: 'U1', completed: true, timeSec: 45, errors: 0 },
  { user: 'U2', completed: false, timeSec: 120, errors: 3 },
  { user: 'U3', completed: true, timeSec: 78, errors: 2 },
  { user: 'U4', completed: false, timeSec: 110, errors: 2 },
  { user: 'U5', completed: true, timeSec: 52, errors: 1 },
];

const passed = sessions.filter(function(s) { return s.completed; }).length;
const avgTime = Math.round(sessions.reduce(function(sum, s) { return sum + s.timeSec; }, 0) / sessions.length);
const totalErrors = sessions.reduce(function(sum, s) { return sum + s.errors; }, 0);

console.log('Completion Rate: ' + Math.round((passed / sessions.length) * 100) + '% (' + passed + '/5)');
console.log('Avg Time on Task: ' + avgTime + 's | Total Errors: ' + totalErrors);`,
    },
  ],
  templates: [
    {
      id: 'user-journey-map-template',
      title: 'User Journey Map Template',
      filename: 'User-Journey-Map.md',
      content: `# User Journey Map: [Tên Luồng / Persona]
**Goal:** [Mục tiêu cuối cùng của người dùng]

| Giai đoạn | Actions (Làm gì) | Touchpoints (Ở đâu) | Thoughts & Emotions (Nghĩ gì / Cảm xúc) | Pain Points (Điểm nghẽn) | Opportunities (Cơ hội cải thiện) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1. Discovery | Tìm kiếm giải pháp | Google / Ads | Tò mò nhưng hoài nghi | Không rõ giá cả | Minh bạch bảng giá ngay |
| 2. Onboarding | Đăng ký tài khoản | Web / Mobile App | Muốn dùng thử nhanh | Form quá dài | Cho dùng thử trước khi đăng ký |
| 3. Core Value | Thực hiện tác vụ chính | Dashboard | Hài lòng nếu xong nhanh | Thiếu hướng dẫn | Thêm template mẫu |`,
    },
    {
      id: 'usability-test-script',
      title: '5-User Usability Test Script',
      filename: 'Usability-Test-Script.md',
      content: `# Usability Test Script (30 phút)
**Mục tiêu kiểm thử:** [VD: Kiểm tra luồng thanh toán mới trên Mobile]

## 1. Mở đầu (5 phút)
- "Chúng tôi đang kiểm thử thiết kế sản phẩm, KHÔNG phải kiểm tra bạn. Không có câu trả lời đúng hay sai."
- "Xin phép bạn nói thành tiếng những gì bạn đang nghĩ khi thao tác (Think-Aloud)."

## 2. Nhiệm vụ thực tế (20 phút)
- **Task 1:** "Hãy tưởng tượng bạn muốn mua gói Pro cho team 5 người. Bạn sẽ bắt đầu từ đâu?"
- **Task 2:** "Hãy thử áp dụng mã giảm giá và hoàn tất bước xác nhận."
- *Lưu ý cho PM:* Không gợi ý, không chỉ chuột; ghi lại chỗ người dùng ngập ngừng hoặc bấm nhầm.

## 3. Tổng kết (5 phút)
- "Phần nào khiến bạn thấy bối rối nhất?"
- "Nếu được sửa 1 điều duy nhất, bạn sẽ sửa gì?"`,
    },
  ],
  caseStudy: {
    title: 'Tăng tỷ lệ hoàn tất KYC từ 48% lên 79% nhờ Service Blueprint & 5-User Test',
    scenario:
      'Một ứng dụng Fintech có tỷ lệ rớt ở bước xác minh danh tính (eKYC) lên tới 52%. Đội ngũ dev định làm lại toàn bộ giao diện chụp ảnh.',
    solution: [
      'PM chạy Usability Test nhanh với 5 người dùng mới và vẽ Service Blueprint nối liền app với hệ thống duyệt phía sau.',
      'Phát hiện vấn đề không nằm ở nút chụp ảnh, mà ở chỗ: (1) User không hiểu vì sao ảnh bị từ chối (lỗi chung chung "Thất bại"), và (2) API OCR mất 14 giây không có thanh tiến trình khiến user tưởng app bị treo.',
      'Sửa thông báo lỗi cụ thể ("Ảnh bị lóa góc trên, vui lòng nghiêng nhẹ CCCD") và thêm progress indicator. Kết quả: tỷ lệ hoàn tất KYC tăng từ 48% lên 79% chỉ trong 1 Sprint.',
    ],
  },
  quiz: [
    {
      question: 'Theo quy tắc của Jakob Nielsen, cần kiểm thử Usability Testing với tối thiểu bao nhiêu người dùng để phát hiện ~85% lỗi nghiêm trọng?',
      options: ['5 người', '25 người', '50 người', '100 người'],
      answer: 0,
      explain: '5 người dùng đại diện giúp phát hiện phần lớn các vấn đề UX cốt lõi với chi phí và thời gian tối ưu nhất.',
    },
    {
      question: 'Service Blueprint bổ sung điều gì mà User Journey Map thường không thể hiện rõ?',
      options: [
        'Màu sắc thương hiệu của công ty',
        'Các quy trình vận hành phía sau (Backstage), hệ thống kỹ thuật và nhân sự hỗ trợ tạo nên trải nghiệm Frontstage',
        'Danh sách đối thủ cạnh tranh',
        'Ngân sách chạy quảng cáo Facebook',
      ],
      answer: 1,
      explain: 'Service Blueprint kết nối trải nghiệm bề nổi của khách hàng với hạ tầng và quy trình vận hành phía sau.',
    },
    {
      question: 'Trong buổi Usability Testing, cách đặt câu hỏi nào là đúng chuẩn?',
      options: [
        '"Bạn có thích nút màu xanh này không?"',
        '"Hãy bấm vào góc trên bên phải để thanh toán nhé"',
        '"Hãy thử tìm và áp dụng mã giảm giá cho đơn hàng này, và nói thành tiếng suy nghĩ của bạn"',
        '"Bạn thấy thiết kế mới này đẹp hơn bản cũ chứ?"',
      ],
      answer: 2,
      explain: 'Đưa kịch bản thực tế (Task-based) kết hợp Think-Aloud giúp quan sát hành vi tự nhiên mà không dẫn dắt người dùng.',
    },
    {
      question: 'Yếu tố nào sau đây là ví dụ của Cognitive Friction (điểm nghẽn nhận thức)?',
      options: [
        'Thông báo lỗi ghi "Error 500: Invalid Payload" khiến người dùng không hiểu phải làm gì tiếp',
        'Server bị mất điện',
        'Người dùng quên mang ví tiền',
        'Mạng Wi-Fi của quán cà phê bị yếu',
      ],
      answer: 0,
      explain: 'Cognitive Friction xảy ra khi giao diện hoặc ngôn từ buộc người dùng phải suy nghĩ quá nhiều hoặc gây bối rối.',
    },
  ],
};
