export default {
  slug: 'roadmapping-delivery',
  order: 4,
  emoji: '🗓️',
  title: 'Roadmapping & Delivery',
  subtitle: 'Lập lộ trình theo Outcome và ra mắt sản phẩm an toàn',
  summary:
    'Roadmap không phải là bản cam kết ngày giao hàng cứng nhắc kiểu Gantt chart. Bài học này giúp bạn chuyển từ Output-based Roadmap sang Outcome-based Roadmap (Now-Next-Later), quản lý phụ thuộc liên team, triển khai Phased Rollout với Feature Flags và kiểm soát Launch Readiness.',
  concepts: [
    {
      title: 'Now - Next - Later Roadmap',
      body: 'Thay vì hứa hẹn chính xác ngày ra mắt cho 12 tháng tới (điều chắc chắn sẽ sai), mô hình Now-Next-Later chia lộ trình theo độ chắc chắn: Now (đang làm, scope rõ ràng, 1-6 tuần tới), Next (sắp tới, đang discovery/thiết kế, 1-3 tháng), Later (định hướng chiến lược, còn nhiều giả định, 3-6+ tháng).',
    },
    {
      title: 'Outcome vs Output',
      body: 'Output là thứ bạn xuất xưởng (ví dụ: "Ra mắt tính năng Chat hỗ trợ"). Outcome là sự thay đổi hành vi hoặc giá trị kinh doanh tạo ra (ví dụ: "Giảm thời gian phản hồi khách hàng từ 4 giờ xuống 15 phút"). Roadmap tốt tập trung vào Outcome cần đạt, cho phép team linh hoạt thay đổi giải pháp nếu cần.',
    },
    {
      title: 'Dependency Mapping (Quản lý phụ thuộc)',
      body: 'Tính năng lớn thường phụ thuộc vào nhiều team (Backend, Mobile, Design, Legal, Security). PM cần vẽ bản đồ phụ thuộc sớm từ giai đoạn Discovery để không bị cảnh Frontend code xong nhưng phải ngồi chờ API của team khác 3 tuần.',
    },
    {
      title: 'Phased Rollout & Feature Flags',
      body: 'Không bao giờ bật tính năng mới cho 100% người dùng cùng lúc nếu có rủi ro cao. Hãy dùng Feature Flags để mở dần: Internal/Dogfooding (team nội bộ) -> Canary 5% -> Beta 25% -> 100%. Nếu phát hiện lỗi hoặc sụt giảm Guardrail Metrics, có thể tắt (Rollback) trong 1 giây mà không cần deploy lại code.',
    },
    {
      title: 'Launch Readiness (Sẵn sàng ra mắt)',
      body: 'Ra mắt sản phẩm không chỉ là merge code. PM cần điều phối: Tài liệu hướng dẫn cho CS/Support, Tracking Analytics đã bắn đúng event chưa, Monitoring/Alerting đã bật chưa, và kế hoạch truyền thông (Release Notes, Email) đã sẵn sàng chưa.',
    },
  ],
  demos: [
    {
      title: 'Phased Rollout Blast Radius Simulator',
      description:
        'Tính toán số lượng người dùng bị ảnh hưởng nếu có sự cố ở từng giai đoạn Rollout (5% -> 25% -> 100%).',
      code: `const totalUsers = 100000;
const errorRate = 0.02;
const stages = [
  { name: 'Dogfooding (Noi bo)', percent: 0.5 },
  { name: 'Canary', percent: 5 },
  { name: 'Beta', percent: 25 },
  { name: 'GA (Toan bo)', percent: 100 },
];

console.log('=== MO PHONG PHAM VI ANH HUONG SU CO (ERROR RATE 2%) ===');
stages.forEach(function(s) {
  const exposed = Math.round(totalUsers * (s.percent / 100));
  const impacted = Math.round(exposed * errorRate);
  console.log(s.name + ' (' + s.percent + '%): ' + exposed + ' users tiep can -> ' + impacted + ' users gap loi');
});`,
    },
    {
      title: 'Critical Path & Dependency Delay Checker',
      description:
        'Kiểm tra xem một task bị trễ ở team phụ thuộc có làm trễ ngày Go-Live chung hay không.',
      code: `const tasks = [
  { name: 'Design UI', duration: 5, dependsOn: null },
  { name: 'Backend API', duration: 10, dependsOn: null },
  { name: 'Frontend Integration', duration: 6, dependsOn: 'Backend API' },
  { name: 'QA & Regression', duration: 4, dependsOn: 'Frontend Integration' },
];

const targetLaunchDay = 20;
const criticalPathDays = 10 + 6 + 4;
console.log('Thoi gian du kien (Critical Path): ' + criticalPathDays + ' ngay');
console.log('Muc tieu Go-Live: Ngay ' + targetLaunchDay);
console.log(criticalPathDays <= targetLaunchDay ? 'KHA THI: Dung tien do' : 'RUI RO: Tre ' + (criticalPathDays - targetLaunchDay) + ' ngay!');`,
    },
  ],
  templates: [
    {
      id: 'launch-readiness-checklist',
      title: 'Launch Readiness Checklist',
      filename: 'Launch-Checklist.md',
      content: `# Launch Readiness Checklist: [Tên Tính Năng]

## Engineering & QA
- [ ] Tất cả Acceptance Criteria đã pass trên môi trường Staging.
- [ ] Feature Flag đã được cấu hình sẵn sàng cho Rollout 5% -> 25% -> 100%.
- [ ] Load test & Security check hoàn tất (nếu có thay đổi API/Auth).
- [ ] Rollback plan đã được kiểm thử.

## Data & Monitoring
- [ ] Tracking events (Analytics) đã được verify trên Staging.
- [ ] Dashboard theo dõi Primary Metric & Guardrail Metrics đã tạo.
- [ ] Alerting (Slack/PagerDuty) cho error rate > 1% đã bật.

## Go-To-Market & Support
- [ ] Đội ngũ CS/Support đã được training và có FAQ xử lý lỗi thường gặp.
- [ ] Release Notes / Changelog / Email thông báo đã duyệt.`,
    },
  ],
  caseStudy: {
    title: 'Cứu nguy một đợt ra mắt cổng thanh toán mới',
    scenario:
      'Team chuẩn bị ra mắt cổng thanh toán mới cho 200.000 người dùng. Trước đây team thường deploy thẳng 100% và từng bị sập hệ thống 2 tiếng.',
    solution: [
      'PM yêu cầu bọc toàn bộ luồng mới sau Feature Flag và áp dụng Phased Rollout: 5% -> 25% -> 100%.',
      'Ở mốc 5%, hệ thống phát hiện tỷ lệ timeout với một ngân hàng địa phương tăng lên 4%. Team tắt flag ngay lập tức chỉ sau 10 phút, chỉ ảnh hưởng vài chục giao dịch thay vì hàng nghìn.',
      'Sau khi fix xong bug, team mở lại 25% rồi 100% êm đẹp.',
    ],
  },
  quiz: [
    {
      question: 'Ưu điểm lớn nhất của mô hình roadmap Now - Next - Later là gì?',
      options: [
        'Cam kết chính xác từng ngày giao hàng cho cả năm tới',
        'Truyền đạt rõ mức độ ưu tiên và độ chắc chắn mà không bị trói buộc vào deadline ảo',
        'Không cần phải nói chuyện với các bên liên quan',
        'Loại bỏ hoàn toàn nhu cầu viết PRD',
      ],
      answer: 1,
      explain: 'Now-Next-Later giúp cân bằng giữa định hướng chiến lược dài hạn và sự linh hoạt trong thực thi.',
    },
    {
      question: 'Đâu là một ví dụ về "Outcome" thay vì "Output"?',
      options: [
        'Hoàn thành 15 tính năng trong quý 3',
        'Giảm tỷ lệ rời bỏ giỏ hàng từ 70% xuống 55%',
        'Thiết kế xong 20 màn hình trên Figma',
        'Deploy thành công phiên bản v2.4 lên production',
      ],
      answer: 1,
      explain: 'Outcome đo lường sự thay đổi hành vi người dùng hoặc kết quả kinh doanh thực tế, không phải số lượng đầu việc đã làm.',
    },
    {
      question: 'Tại sao nên dùng Feature Flags kết hợp Phased Rollout khi ra mắt tính năng quan trọng?',
      options: [
        'Để giới hạn phạm vi ảnh hưởng nếu có lỗi và có thể rollback tức thì không cần deploy lại',
        'Để làm chậm quá trình phát triển phần mềm',
        'Để bỏ qua bước kiểm thử (QA)',
        'Để tăng dung lượng file bundle của ứng dụng',
      ],
      answer: 0,
      explain: 'Phased Rollout giảm bán kính ảnh hưởng (blast radius) và Feature Flag cho phép tắt nhanh tính năng lỗi trong vài giây.',
    },
    {
      question: 'Việc nào KHÔNG thuộc trách nhiệm Launch Readiness của PM?',
      options: [
        'Đảm bảo đội CS/Support nắm được cách xử lý khi khách hàng hỏi về tính năng mới',
        'Kiểm tra xem các event analytics đã được gắn và bắn đúng chưa',
        'Tự tay viết lại toàn bộ unit test cho Backend',
        'Chuẩn bị Release Notes và kế hoạch truyền thông',
      ],
      answer: 2,
      explain: 'Viết unit test là trách nhiệm của Engineering; PM tập trung vào sự sẵn sàng của sản phẩm, dữ liệu, vận hành và người dùng.',
    },
  ],
};
