export default {
  slug: 'product-discovery',
  order: 1,
  emoji: '🔍',
  title: 'Product Discovery & User Research',
  subtitle: 'Hiểu đúng vấn đề trước khi viết dòng code đầu tiên',
  summary:
    'Product Discovery giúp đội ngũ tránh bẫy "xây thứ không ai cần". Bạn sẽ nắm vững cách tách biệt Problem Space và Solution Space, phỏng vấn người dùng theo chuẩn The Mom Test, xây dựng Opportunity Solution Tree (OST), áp dụng Jobs-To-Be-Done (JTBD) và kiểm chứng giả định rủi ro nhất bằng chi phí thấp nhất.',
  concepts: [
    {
      title: 'Problem Space vs Solution Space',
      body: 'Problem Space là nơi chứa nỗi đau, nhu cầu và bối cảnh của người dùng (ví dụ: "Nhân viên mất 20 phút mỗi sáng để tổng hợp báo cáo"). Solution Space là cách giải quyết (ví dụ: "Xây dashboard tự động xuất PDF"). Sai lầm phổ biến nhất của PM mới là nhảy thẳng vào Solution Space ngay khi nghe sếp hoặc khách hàng đề xuất tính năng. Luôn đào sâu "Tại sao?" ít nhất 3-5 lần để xác định đúng vấn đề gốc trước khi thiết kế giải pháp.',
    },
    {
      title: 'User Interviews & The Mom Test',
      body: 'Theo quy tắc The Mom Test (Rob Fitzpatrick): Đừng bao giờ hỏi "Bạn có thích ý tưởng này không?" hay "Bạn có sẵn sàng trả tiền cho nó không?" — vì người dùng sẽ nói dối để làm bạn vui. Thay vào đó, hãy hỏi về hành vi trong quá khứ: "Lần gần nhất bạn gặp vấn đề này là khi nào?", "Bạn đã làm gì để xử lý nó?", "Nó tốn của bạn bao nhiêu thời gian/tiền bạc?". Dữ liệu quá khứ đáng tin hơn lời hứa tương lai.',
    },
    {
      title: 'Opportunity Solution Tree (OST)',
      body: 'Được phổ biến bởi Teresa Torres, OST là bản đồ trực quan nối từ Business Outcome (mục tiêu kinh doanh, ví dụ: tăng Retention 7 ngày) -> Opportunities (cơ hội/nỗi đau người dùng tìm thấy qua phỏng vấn) -> Solutions (nhiều phương án giải quyết cho mỗi cơ hội) -> Assumption Tests (thí nghiệm nhỏ để kiểm chứng). OST giúp team không bị lạc lối vào một ý tưởng duy nhất.',
    },
    {
      title: 'Jobs-To-Be-Done (JTBD)',
      body: 'Người dùng không mua sản phẩm; họ "thuê" sản phẩm để hoàn thành một công việc (Job) trong một hoàn cảnh cụ thể. Công thức JTBD: "Khi [tình huống], tôi muốn [động lực/hành động], để tôi có thể [kết quả kỳ vọng]". Hiểu đúng Job giúp bạn nhận ra đối thủ thực sự không chỉ là app cùng ngành, mà có thể là file Excel, giấy note hoặc thói quen thủ công.',
    },
    {
      title: 'Assumption Testing (Kiểm chứng giả định)',
      body: 'Mỗi giải pháp đều dựa trên các giả định ngầm về: Desirability (người dùng có muốn không?), Viability (kinh doanh có lời không?), Feasibility (kỹ thuật làm được không?), Usability (dễ dùng không?). Thay vì code cả hệ thống trong 2 tháng, hãy xác định giả định rủi ro nhất (Riskiest Assumption) và test trong 2-3 ngày bằng Fake Door, Concierge MVP, hoặc Prototype.',
    },
  ],
  diagram: {
    title: 'Opportunity Solution Tree (OST) Flow',
    mermaid: `flowchart TD
  O["Business Outcome: Tang ty le kich hoat User moi tu 35% len 50%"] --> OP1["Opportunity 1: User khong hieu gia tri cot loi trong 3 phut dau"]
  O --> OP2["Opportunity 2: Qua trinh nhap du lieu ban dau qua dai"]
  OP1 --> S1["Solution 1A: Interactive Onboarding Checklist"]
  OP1 --> S2["Solution 1B: Mau du lieu Demo san co"]
  OP2 --> S3["Solution 2A: Import tu CSV / Google Sheets"]
  S1 --> T1["Assumption Test: Prototype test voi 5 user"]
  S2 --> T2["Assumption Test: Fake door button 'Dung thu mau'"]`,
  },
  demos: [
    {
      title: 'Chấm điểm rủi ro giả định (Assumption Risk Matrix)',
      description:
        'Sắp xếp các giả định theo mức độ rủi ro (Impact x Uncertainty) để biết nên test cái nào trước.',
      code: `const assumptions = [
  { id: 'A1', text: 'User san sang ket noi tai khoan ngan hang', impact: 5, uncertainty: 5 },
  { id: 'A2', text: 'Team BE co the tich hop API trong 2 tuan', impact: 4, uncertainty: 2 },
  { id: 'A3', text: 'User thich giao dien Dark Mode', impact: 2, uncertainty: 3 },
  { id: 'A4', text: 'Khach hang B2B chap nhan gia 49$/thang', impact: 5, uncertainty: 4 },
];

const prioritized = assumptions
  .map(function(a) {
    return {
      id: a.id,
      text: a.text,
      riskScore: a.impact * a.uncertainty,
      action: a.impact * a.uncertainty >= 15 ? 'TEST NGAY (MVP/Fake Door)' : 'Theo doi sau',
    };
  })
  .sort(function(x, y) { return y.riskScore - x.riskScore; });

console.log('=== THU TU KIEM CHUNG GIA DINH ===');
prioritized.forEach(function(item) {
  console.log('[' + item.id + '] Score: ' + item.riskScore + ' | ' + item.action + ' -> ' + item.text);
});`,
    },
    {
      title: 'Phân loại câu hỏi phỏng vấn theo chuẩn Mom Test',
      description:
        'Kiểm tra nhanh bộ câu hỏi phỏng vấn xem câu nào dẫn dắt (Bad) và câu nào khai thác hành vi thật (Good).',
      code: `const questions = [
  { q: 'Ban co thich app quan ly chi tieu tu dong khong?', type: 'hypothetical' },
  { q: 'Lan gan nhat ban ghi chep chi tieu la khi nao? Ban dung cong cu gi?', type: 'past_behavior' },
  { q: 'Neu app nay co gia 50k/thang, ban co mua khong?', type: 'hypothetical' },
  { q: 'Phan nao trong viec doi soat cuoi thang lam ban mat nhieu thoi gian nhat?', type: 'pain_point' },
];

questions.forEach(function(item, idx) {
  const isGood = item.type === 'past_behavior' || item.type === 'pain_point';
  const badge = isGood ? '[PASS - Mom Test]' : '[FAIL - De bi noi doi]';
  console.log((idx + 1) + '. ' + badge + ' ' + item.q);
});`,
    },
  ],
  caseStudy: {
    title: 'B2B SaaS: Khách hàng đòi tính năng "Xuất báo cáo tùy chỉnh"',
    scenario:
      'Một công ty SaaS quản lý kho nhận được 12 yêu cầu từ khách hàng Enterprise đòi xây dựng trình kéo-thả "Custom Report Builder" (ước tính mất 6 tuần dev). Nếu làm ngay theo Solution Space, team sẽ tốn 1.5 tháng.',
    solution: [
      'PM phỏng vấn lại 8/12 khách hàng theo Mom Test: "Lần gần nhất anh/chị cần báo cáo đặc biệt, anh/chị đã làm gì sau khi xuất file từ hệ thống?".',
      'Phát hiện sự thật: 7/8 khách hàng chỉ xuất CSV rồi gửi cho kế toán, vì họ cần thêm 2 cột "Mã thuế" và "Chiết khấu" mà hệ thống hiện tại chưa có.',
      'Giải pháp thực tế: Thay vì xây Custom Report Builder 6 tuần, team chỉ cần bổ sung 2 cột đó vào báo cáo chuẩn trong 2 ngày. Tỷ lệ hài lòng đạt 95% với chi phí giảm 90%.',
    ],
  },
  quiz: [
    {
      question: 'Câu hỏi nào sau đây tuân thủ đúng nguyên tắc The Mom Test khi phỏng vấn người dùng?',
      options: [
        'Bạn có nghĩ tính năng nhắc lịch bằng AI sẽ hữu ích với bạn không?',
        'Bạn có sẵn sàng trả 99.000đ/tháng cho ứng dụng này nếu chúng tôi ra mắt?',
        'Lần gần nhất bạn bị trễ deadline, bạn đã dùng cách nào để theo dõi công việc?',
        'Theo bạn, giao diện mới này có đẹp hơn bản cũ không?',
      ],
      answer: 2,
      explain:
        'The Mom Test yêu cầu hỏi về hành vi cụ thể trong quá khứ thay vì hỏi ý kiến giả định về tương lai.',
    },
    {
      question: 'Trong Opportunity Solution Tree (OST), tầng nào nằm ngay dưới Business Outcome?',
      options: [
        'Solutions (Giải pháp)',
        'Opportunities (Cơ hội / Nỗi đau người dùng)',
        'Experiments (Thí nghiệm)',
        'User Stories (Chi tiết kỹ thuật)',
      ],
      answer: 1,
      explain:
        'Cấu trúc OST đi từ trên xuống dưới: Outcome -> Opportunities -> Solutions -> Assumption Tests.',
    },
    {
      question: 'Mục đích chính của Assumption Testing trước khi code full tính năng là gì?',
      options: [
        'Kiểm chứng giả định rủi ro nhất với chi phí và thời gian thấp nhất',
        'Thuyết phục đội ngũ Engineering viết code nhanh hơn',
        'Hoàn thiện tài liệu PRD cho các bên liên quan',
        'Đảm bảo sản phẩm không có bất kỳ lỗi UI nào',
      ],
      answer: 0,
      explain:
        'Assumption Testing giúp giảm rủi ro xây nhầm sản phẩm bằng cách test giả định cốt lõi trước khi đầu tư nguồn lực lớn.',
    },
    {
      question: 'Công thức Jobs-To-Be-Done (JTBD) tập trung vào yếu tố nào?',
      options: [
        'Độ tuổi, giới tính và thu nhập của người dùng',
        'Số lượng tính năng mà đối thủ cạnh tranh đang có',
        'Tình huống cụ thể, động lực hành động và kết quả người dùng mong muốn',
        'Tốc độ tải trang và độ ổn định của hệ thống backend',
      ],
      answer: 2,
      explain:
        'JTBD mô tả bối cảnh (When), động lực (I want to) và kết quả kỳ vọng (So I can) để hiểu lý do thực sự người dùng "thuê" sản phẩm.',
    },
  ],
};
