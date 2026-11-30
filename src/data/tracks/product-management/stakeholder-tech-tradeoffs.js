export default {
  slug: 'stakeholder-tech-tradeoffs',
  order: 5,
  emoji: '🤝',
  title: 'Stakeholder & Tech Trade-offs',
  subtitle: 'Đàm phán nợ kỹ thuật, ra quyết định Build vs Buy và nói Không bằng dữ liệu',
  summary:
    'PM là cầu nối giữa Business, Design và Engineering. Bạn không có quyền ra lệnh trực tiếp (Influence without Authority), nên phải biết cách đàm phán Tech Debt, cân nhắc Build vs Buy vs Partner, từ chối khéo léo bằng dữ liệu và kể chuyện thuyết phục cấp điều hành (Executive Storytelling).',
  concepts: [
    {
      title: 'Build vs Buy vs Partner',
      body: 'Không phải cái gì cũng nên tự code. Quy tắc vàng: Chỉ Build những gì tạo nên lợi thế cạnh tranh cốt lõi (Core Differentiator). Với các hạ tầng phổ thông (Auth, Payment, Email, Analytics, Chat), hãy Buy (SaaS) hoặc dùng Open Source để tiết kiệm thời gian ra mắt và chi phí bảo trì dài hạn.',
    },
    {
      title: 'Tech Debt Negotiation (Đàm phán Nợ kỹ thuật)',
      body: 'Engineering luôn muốn refactor, còn Business luôn muốn tính năng mới. PM không được đứng về một phía mà phải dịch "Tech Debt" sang ngôn ngữ kinh doanh: "Nếu không xử lý nợ kỹ thuật ở module thanh toán, tốc độ ra tính năng mới sẽ chậm đi 40% và rủi ro sập hệ thống dịp sale tăng gấp 3". Dành cố định 15-20% capacity mỗi Sprint cho Tech Debt là thông lệ tốt.',
    },
    {
      title: 'Saying No with Data (Từ chối bằng dữ liệu)',
      body: 'Khi sếp hoặc Sales đòi thêm tính năng gấp, đừng nói "Không, team bận lắm". Hãy dùng dữ liệu và Trade-off: "Chúng ta hoàn toàn có thể làm tính năng này trong 2 tuần, nhưng để làm nó, ta phải dời lịch ra mắt tính năng X (đang dự kiến mang về 500tr/tháng). Anh/chị muốn ưu tiên cái nào?".',
    },
    {
      title: 'Cross-functional Alignment (Đồng bộ liên phòng ban)',
      body: 'Mỗi phòng ban có mục tiêu khác nhau: Sales muốn chốt đơn nhanh, Marketing muốn câu chuyện hay, Engineering muốn hệ thống sạch, Legal muốn an toàn. PM cần tổ chức đồng bộ sớm, minh bạch lý do đằng sau mỗi quyết định ("Why") để mọi người cùng nhìn về một hướng.',
    },
    {
      title: 'Executive Storytelling (Báo cáo cấp điều hành)',
      body: 'Lãnh đạo không có thời gian nghe chi tiết kỹ thuật. Hãy dùng cấu trúc Pyramid Principle (Kết luận trước, giải thích sau): (1) Tình hình & Kết quả chính, (2) Rủi ro/Vấn đề lớn nhất, (3) Đề xuất quyết định & Trade-off cần sếp duyệt.',
    },
  ],
  diagram: {
    title: 'Build vs Buy Decision Matrix',
    mermaid: `flowchart TD
  Q1{"Tinh nang co phai loi the canh tranh cot loi?"} -->|Co| B["BUILD: Tu phat trien de kiem soat hoan toan"]
  Q1 -->|Khong| Q2{"Co giai phap SaaS/API tot voi chi phi hop ly?"}
  Q2 -->|Co| BUY["BUY: Tich hop SaaS de ra mat nhanh"]
  Q2 -->|Khong| P["PARTNER / OPEN SOURCE: Tuy bien tren nen co san"]`,
  },
  demos: [
    {
      title: 'Build vs Buy 3-Year TCO Calculator',
      description:
        'So sánh tổng chi phí sở hữu (TCO) trong 3 năm giữa việc tự Build và mua SaaS.',
      code: `const buildInitialCost = 25000;
const buildYearlyMaint = 8000;
const buySetupCost = 2000;
const buyYearlyLicense = 6000;
const years = 3;

const totalBuild = buildInitialCost + buildYearlyMaint * years;
const totalBuy = buySetupCost + buyYearlyLicense * years;

console.log('Tong chi phi BUILD (' + years + ' nam): $' + totalBuild);
console.log('Tong chi phi BUY (' + years + ' nam): $' + totalBuy);
console.log('Chenh lech: $' + Math.abs(totalBuild - totalBuy));
console.log(totalBuy < totalBuild ? 'GOI Y: Nen BUY neu khong phai core product!' : 'GOI Y: Can nhac BUILD.');`,
    },
    {
      title: 'Tính toán đánh đổi Capacity khi nhận Tech Debt',
      description:
        'Mô phỏng tác động của việc dành 20% Sprint cho Tech Debt giúp giữ vững Velocity dài hạn.',
      code: `const sprints = [1, 2, 3, 4];
let velocityNoDebtFix = 40;
let velocityWithDebtFix = 32;

console.log('=== SO SANH VELOCITY FEATURE QUA 4 SPRINTS ===');
sprints.forEach(function(s) {
  console.log('Sprint ' + s + ' | Khong tra no: ' + velocityNoDebtFix + ' pts | Co tra no (20%): ' + velocityWithDebtFix + ' pts');
  velocityNoDebtFix = Math.round(velocityNoDebtFix * 0.85);
  velocityWithDebtFix = Math.round(velocityWithDebtFix * 1.03);
});`,
    },
  ],
  caseStudy: {
    title: 'Đàm phán dời feature để nâng cấp Database trước mùa cao điểm',
    scenario:
      'Tech Lead báo động Database chính đã đạt 85% công suất và có nguy cơ sập trong đợt Flash Sale tháng tới, cần 2 tuần để tối ưu và tách bảng. Trong khi đó, Giám đốc Kinh doanh muốn dùng 2 tuần đó để làm giao diện Loyalty mới.',
    solution: [
      'PM không dùng thuật ngữ kỹ thuật như "index" hay "sharding" khi nói với Giám đốc Kinh doanh.',
      'PM quy đổi thành rủi ro doanh thu: "Nếu DB sập 2 tiếng trong ngày Flash Sale, ta mất khoảng 1.2 tỷ doanh thu. Nếu dời Loyalty 2 tuần, doanh thu dự kiến chỉ bị trễ khoảng 150 triệu".',
      'Giám đốc Kinh doanh đồng ý ngay lập tức. Team hoàn thành nâng cấp DB an toàn, Flash Sale đạt kỷ lục không downtime.',
    ],
  },
  quiz: [
    {
      question: 'Khi nào một công ty nên quyết định tự BUILD thay vì BUY (mua SaaS)?',
      options: [
        'Khi tính năng đó là lợi thế cạnh tranh cốt lõi và tạo ra sự khác biệt trên thị trường',
        'Khi đội ngũ kỹ thuật đang muốn thử nghiệm một công nghệ mới',
        'Khi chưa tính toán chi phí bảo trì dài hạn',
        'Luôn luôn tự build mọi thứ để không phụ thuộc ai',
      ],
      answer: 0,
      explain: 'Chỉ nên đầu tư nguồn lực tự build cho những gì tạo nên giá trị cốt lõi và khác biệt của sản phẩm.',
    },
    {
      question: 'Cách tốt nhất để PM thuyết phục Business dành thời gian xử lý Tech Debt là gì?',
      options: [
        'Giải thích chi tiết cấu trúc code và design pattern cho sếp nghe',
        'Quy đổi tác động của Tech Debt sang tốc độ ra tính năng, rủi ro downtime và doanh thu',
        'Lén lút giao cho Dev làm mà không báo cho ai',
        'Đợi đến khi hệ thống sập hẳn rồi mới xin thời gian sửa',
      ],
      answer: 1,
      explain: 'Stakeholder phi kỹ thuật quan tâm đến tác động kinh doanh (doanh thu, tốc độ, rủi ro) hơn là chi tiết kỹ thuật.',
    },
    {
      question: 'Khi từ chối một yêu cầu tính năng gấp từ Stakeholder, PM nên làm gì?',
      options: [
        'Nói thẳng "Không làm được" và đóng ticket',
        'Đồng ý làm ngay để giữ hòa khí dù biết sẽ trễ hạn',
        'Trình bày rõ Trade-off (nếu làm cái này thì phải bỏ/dời cái gì) kèm dữ liệu tác động',
        'Chuyển thẳng yêu cầu đó sang cho Tech Lead tự từ chối',
      ],
      answer: 2,
      explain: 'Đưa ra lựa chọn đánh đổi minh bạch giúp Stakeholder tự thấy chi phí cơ hội và đồng thuận với quyết định.',
    },
    {
      question: 'Cấu trúc Pyramid Principle trong Executive Storytelling khuyên bạn nên bắt đầu bằng gì?',
      options: [
        'Lịch sử hình thành dự án từ 6 tháng trước',
        'Kết luận chính và đề xuất quyết định ngay từ đầu',
        'Danh sách toàn bộ các bug đã sửa trong tuần',
        'Chi tiết kiến trúc hệ thống backend',
      ],
      answer: 1,
      explain: 'Cấp điều hành cần nắm kết luận và quyết định cần duyệt ngay lập tức, sau đó mới đi vào dữ liệu chứng minh.',
    },
  ],
};
