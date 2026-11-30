export default {
  slug: 'engineering-craft',
  order: 6,
  emoji: '🛠️',
  title: 'Engineering Craft, Testing & Debugging',
  subtitle: 'Git Bisect, Systematic Debugging, Testing Pyramid, Observability & Post-mortem',
  overview:
    'Sự khác biệt giữa lập trình viên và kỹ sư phần mềm nằm ở quy trình làm việc: tìm bug có hệ thống, viết test đúng tầng, review code có chiều sâu, quan sát hệ thống qua logs/metrics và học từ sự cố không đổ lỗi.',
  concepts: [
    {
      title: '1. Git Bisect & Trunk-Based Development',
      summary:
        'Dùng tìm kiếm nhị phân trên lịch sử commit (git bisect) để tìm chính xác commit gây ra regression trong O(log N) bước.',
      keyPoints: [
        'git bisect start → git bisect bad HEAD → git bisect good <commit_cu>.',
        'Trunk-Based Development: nhánh ngắn ngày, merge thường xuyên vào main kèm Feature Flag.',
        'Atomic commits: mỗi commit làm 1 việc rõ ràng giúp bisect và revert an toàn.'
      ],
      tradeoff: 'Trunk-Based đòi hỏi CI/CD tự động hóa test tốt; nếu thiếu test dễ làm hỏng nhánh main.'
    },
    {
      title: '2. Systematic Debugging',
      summary:
        'Thay vì đoán mò và sửa lung tung, hãy khoanh vùng nguyên nhân gốc rễ theo phương pháp khoa học.',
      keyPoints: [
        '1. Tái hiện lỗi ổn định (Reproduce) với input nhỏ nhất.',
        '2. Đọc kỹ stack trace và chia đôi không gian tìm kiếm (binary search bằng log/breakpoint).',
        '3. Đặt giả thuyết → kiểm chứng → sửa tận gốc + viết regression test.'
      ],
      tradeoff: 'Tốn thêm vài phút tái hiện lúc đầu nhưng tiết kiệm hàng giờ sửa sai chỗ.'
    },
    {
      title: '3. Code Review Rigor',
      summary:
        'Code review không chỉ tìm lỗi chính tả mà kiểm tra tính đúng đắn, edge cases, bảo mật và khả năng bảo trì.',
      keyPoints: [
        'Checklist: Logic & Edge cases (null, empty, race condition), Security (auth, injection), Performance (N+1 query).',
        'Góp ý mang tính xây dựng: giải thích "tại sao" thay vì chỉ ra lệnh, phân biệt Nitpick vs Blocker.',
        'PR nhỏ (< 300 dòng) được review kỹ hơn PR khổng lồ.'
      ],
      tradeoff: 'Review quá gắt về style cá nhân làm chậm velocity; hãy để linter/formatter lo phần style.'
    },
    {
      title: '4. Testing Pyramid',
      summary:
        'Cân bằng giữa tốc độ chạy, chi phí bảo trì và độ tin cậy: nhiều Unit Test, vừa Integration Test, ít E2E Test.',
      keyPoints: [
        'Unit Test: test 1 hàm/module cô lập, chạy mili-giây, không chạm DB/mạng.',
        'Integration Test: test tương tác giữa các tầng (API + DB thật/container).',
        'E2E Test: test luồng người dùng quan trọng nhất trên trình duyệt thật.'
      ],
      tradeoff: '100% Unit Test với quá nhiều mock có thể xanh hết nhưng hệ thống vẫn chết khi ghép nối.'
    },
    {
      title: '5. Observability: Structured Logs, Metrics & Tracing',
      summary:
        'Hệ thống production là hộp đen nếu thiếu 3 trụ cột Observability.',
      keyPoints: [
        'Structured Logging (JSON): gắn requestId/traceId, userId, latency để query nhanh.',
        'Metrics (Counter, Gauge, Histogram): theo dõi P95/P99 latency, error rate (RED method).',
        'Distributed Tracing: theo dấu 1 request đi qua nhiều microservice.'
      ],
      tradeoff: 'Log quá nhiều ở mức DEBUG trên production gây tốn chi phí lưu trữ và giảm I/O.'
    },
    {
      title: '6. Blameless Post-mortem',
      summary:
        'Khi sự cố xảy ra, tập trung vào cải thiện hệ thống và quy trình thay vì đổ lỗi cá nhân.',
      keyPoints: [
        'Cấu trúc: Timeline sự cố, Root Cause (5 Whys), Impact, Action Items có người chịu trách nhiệm.',
        'Tạo môi trường an toàn tâm lý để kỹ sư báo cáo sự cố sớm nhất có thể.',
        'Biến mỗi sự cố thành 1 bài test hoặc 1 cảnh báo (alert) tự động.'
      ],
      tradeoff: 'Cần kỷ luật theo dõi Action Items đến cùng, tránh viết post-mortem xong để đó.'
    }
  ],
  demos: [
    {
      title: 'Mô phỏng Git Bisect tìm commit lỗi',
      description: 'Tìm commit đầu tiên bị lỗi trong danh sách 16 commit chỉ với tối đa 4 bước.',
      code:
        "function simulateBisect(commits) {\n" +
        "  let left = 0, right = commits.length - 1, steps = 0;\n" +
        "  while (left < right) {\n" +
        "    steps++;\n" +
        "    const mid = Math.floor((left + right) / 2);\n" +
        "    if (commits[mid].bad) right = mid;\n" +
        "    else left = mid + 1;\n" +
        "  }\n" +
        "  return { firstBad: commits[left].id, steps };\n" +
        "}\n" +
        "const history = Array.from({ length: 16 }, (_, i) => ({ id: 'c' + i, bad: i >= 11 }));\n" +
        "console.log(simulateBisect(history));"
    },
    {
      title: 'Structured Logger với Correlation ID',
      description: 'Tạo log JSON chuẩn hóa giúp lọc nhanh toàn bộ log của 1 request.',
      code:
        "function createLogger(traceId) {\n" +
        "  return (level, msg, meta = {}) =>\n" +
        "    JSON.stringify({ level, traceId, msg, ...meta });\n" +
        "}\n" +
        "const log = createLogger('req-9f8a');\n" +
        "console.log(log('INFO', 'Checkout started', { userId: 42 }));\n" +
        "console.log(log('ERROR', 'Payment timeout', { gateway: 'stripe', ms: 5000 }));"
    }
  ],
  exercises: [
    {
      title: 'Sửa lỗi tính P95 Latency',
      description: 'Hàm calcP95 quên sort mảng tăng dần trước khi lấy phần tử thứ 95%. Hãy sửa lại để trả về đúng giá trị P95.',
      buggyCode:
        "function calcP95(latencies) {\n" +
        "  const idx = Math.ceil(latencies.length * 0.95) - 1;\n" +
        "  return latencies[idx];\n" +
        "}\n" +
        "console.log('P95:', calcP95([120, 45, 300, 80, 50, 90, 200, 60, 70, 110]));",
      expectedOutput: 'P95: 300',
      solution:
        "function calcP95(latencies) {\n" +
        "  const sorted = [...latencies].sort((a, b) => a - b);\n" +
        "  const idx = Math.ceil(sorted.length * 0.95) - 1;\n" +
        "  return sorted[idx];\n" +
        "}\n" +
        "console.log('P95:', calcP95([120, 45, 300, 80, 50, 90, 200, 60, 70, 110]));",
      hint: 'Sao chép mảng và sort((a, b) => a - b) trước khi tính chỉ số idx.'
    }
  ],
  caseStudy: {
    id: 'craft-checkout-outage',
    title: 'Điều tra sự cố: API Checkout chậm 15 giây sau khi deploy',
    scenario:
      'Ngay sau đợt deploy thứ Sáu, P95 latency của POST /api/checkout tăng từ 180ms lên 15,000ms và 30% request bị timeout 504.',
    context:
      'Ứng dụng Node.js + PostgreSQL. PR vừa merge thêm tính năng gửi email xác nhận đơn hàng và kiểm tra lịch sử mua hàng.',
    steps: [
      {
        title: 'Bước 1: Khoanh vùng (Triage & Bisect)',
        prompt: 'Bạn sẽ kiểm tra những tín hiệu nào đầu tiên để xác định lỗi nằm ở DB, External Email API hay CPU?',
        hint: 'Xem Distributed Trace / Structured Logs theo traceId để biết 15 giây đang tiêu tốn ở span nào.'
      },
      {
        title: 'Bước 2: Xác định nguyên nhân gốc (Root Cause)',
        prompt: 'Trace cho thấy hàm await sendEmail() mất 14.5s khi SMTP server chậm, và vòng lặp lấy chi tiết từng item gây N+1 query. Đề xuất cách sửa.',
        hint: 'Đẩy sendEmail() sang background queue bất đồng bộ và gom N+1 query thành 1 query WHERE id IN (...).'
      },
      {
        title: 'Bước 3: Phòng ngừa tái diễn (Post-mortem)',
        prompt: 'Viết 2 action items cụ thể để sự cố tương tự không lặp lại.',
        hint: 'Thêm timeout cho external HTTP/SMTP client và thêm Integration test / alert cho P95 latency.'
      }
    ],
    expertAnalysis:
      'Đây là lỗi kinh điển khi gọi dịch vụ bên thứ 3 đồng bộ trong luồng request chính. Giải pháp chuẩn là: (1) Rollback hoặc bật feature flag ngay để khôi phục SLA; (2) Tách việc gửi email ra Message Queue; (3) Đặt timeout ngắn cho mọi external call.',
    rubric: [
      'Ưu tiên khôi phục hệ thống (mitigation) trước khi tìm hiểu sâu',
      'Đọc trace/metrics để định vị đúng bottleneck thay vì đoán mò',
      'Đề xuất giải pháp bất đồng bộ (queue) + timeout + blameless action items'
    ]
  },
  quiz: [
    {
      question: 'Nếu dự án có 1.024 commit kể từ lần chạy tốt cuối cùng, git bisect cần tối đa bao nhiêu bước để tìm ra commit lỗi?',
      options: ['10 bước', '100 bước', '512 bước', '1.024 bước'],
      answer: 0,
      explain: 'Git bisect dùng tìm kiếm nhị phân: log2(1024) = 10 bước.'
    },
    {
      question: 'Trong Testing Pyramid, loại test nào nên chiếm số lượng nhiều nhất và chạy nhanh nhất?',
      options: ['End-to-End (E2E) Test', 'Manual QA Test', 'Unit Test', 'Load Test'],
      answer: 2,
      explain: 'Unit Test cô lập, chạy trong vài mili-giây nên là nền tảng rộng nhất của kim tự tháp.'
    },
    {
      question: 'Mục tiêu chính của Blameless Post-mortem là gì?',
      options: [
        'Tìm ra cá nhân gây lỗi để kỷ luật',
        'Tìm nguyên nhân hệ thống và cải thiện quy trình/công cụ để không tái diễn',
        'Ẩn thông tin sự cố với các team khác',
        'Xóa toàn bộ log cũ sau sự cố'
      ],
      answer: 1,
      explain: 'Blameless Post-mortem tập trung vào lỗ hổng của hệ thống (thiếu test, thiếu timeout, thiếu alert) thay vì đổ lỗi con người.'
    },
    {
      question: 'Tại sao nên dùng Structured Logging (JSON) kèm traceId thay vì console.log chuỗi tự do?',
      options: [
        'Vì JSON luôn ngắn hơn chuỗi thường',
        'Giúp dễ dàng lọc, gom nhóm toàn bộ log của 1 request trên các công cụ như Datadog/ELK',
        'Vì JavaScript không hỗ trợ console.log chuỗi',
        'Để tự động mã hóa mật khẩu người dùng'
      ],
      answer: 1,
      explain: 'Structured log cho phép query chính xác theo field (traceId, status, latency) khi điều tra sự cố.'
    }
  ]
};
