export default {
  slug: 'securing-ai-generated-code',
  order: 6,
  title: 'Securing AI-Generated Code',
  emoji: '🔍',
  description: 'Nhận diện và khắc phục các lỗ hổng phổ biến trong code do AI sinh ra: Slopsquatting, Hardcoded Secrets, SQLi/XSS và thiếu kiểm tra AuthZ.',
  project: 'Quy trình Review & CI Security Gate cho code có sự hỗ trợ của AI Coding Assistant.',
  problems: [
    {
      icon: '📦',
      title: 'Package Hallucination (Slopsquatting)',
      desc: 'AI bịa ra tên thư viện không tồn tại trên npm/PyPI; kẻ tấn công đăng ký đúng tên đó để phát tán mã độc.',
    },
    {
      icon: '🕳️',
      title: 'Thiếu AuthZ & SQL Injection ngầm',
      desc: 'AI thường viết code chạy được ngay (happy path) nhưng quên kiểm tra quyền sở hữu (IDOR) hoặc nối chuỗi SQL trực tiếp.',
    },
  ],
  concepts: [
    {
      name: 'Package Hallucination / Slopsquatting',
      icon: '📦',
      explain: 'LLM đôi khi tự bịa ra tên package nghe rất hợp lý (ví dụ `react-fast-auth-helper`). Kẻ tấn công theo dõi các tên này và publish package độc hại lên npm/PyPI.',
      tip: 'Luôn kiểm tra package trên registry chính thức (lượt tải, tác giả, ngày tạo) trước khi cài đặt.',
      example: '// ❌ npm install ai-suggested-package (chưa kiểm chứng)\n// ✅ Kiểm tra registry + dùng lockfile',
    },
    {
      name: 'Hardcoded Secrets & Keys',
      icon: '🔑',
      explain: 'AI có thể sinh ra đoạn code mẫu chứa API key giả hoặc vô tình gợi ý đặt secret trực tiếp trong source code thay vì biến môi trường.',
      tip: 'Bật secret scanner (gitleaks, trufflehog) ở pre-commit hook và CI.',
      example: '// ❌ const API_KEY = "sk-live-123456";\n// ✅ const API_KEY = process.env.API_KEY;',
    },
    {
      name: 'SQLi / XSS in AI Snippets',
      icon: '💉',
      explain: 'Để code ngắn gọn, AI đôi khi dùng template string để ghép câu SQL hoặc `dangerouslySetInnerHTML` mà không sanitize.',
      tip: 'Luôn chuyển sang parameterized queries (`$1`, `?`) và tránh render raw HTML.',
      example: '// ❌ db.query("SELECT * FROM users WHERE id = " + id)\n// ✅ db.query("SELECT * FROM users WHERE id = $1", [id])',
    },
    {
      name: 'Missing AuthZ Checks (IDOR)',
      icon: '🚪',
      explain: 'AI rất hay tạo endpoint `GET /orders/:id` chỉ kiểm tra đã đăng nhập (AuthN) mà quên kiểm tra `order.userId === req.user.id` (AuthZ).',
      tip: 'Mọi endpoint truy cập tài nguyên theo ID đều phải kiểm tra ownership hoặc role.',
      example: '// ✅ WHERE id = $1 AND user_id = $2',
    },
    {
      name: 'Insecure Deserialization',
      icon: '⚠️',
      explain: 'Code AI sinh ra có thể dùng `yaml.load()` không an toàn, `pickle.loads()`, hoặc `eval()` trên dữ liệu từ client.',
      tip: 'Dùng `JSON.parse()` cho dữ liệu cấu trúc và `yaml.safe_load()` trong Python.',
      example: '// ❌ eval(userInput)\n// ✅ JSON.parse(userInput)',
    },
    {
      name: 'AI Code Review Checklist',
      icon: '✅',
      explain: 'Không merge code AI sinh ra nếu chưa qua 4 bước: (1) Verify dependencies, (2) Check AuthN/AuthZ, (3) Check Input Validation & Parameterized Queries, (4) Run SAST & Tests.',
      tip: 'Coi code AI viết giống như code của một thực tập sinh viết rất nhanh: luôn cần review kỹ.',
      example: '// Gate: SAST (Semgrep) + Secret Scan + Unit/Security Tests',
    },
  ],
  demos: [
    {
      id: 'static-secret-sqli-detector',
      label: '🔍 Demo 1: Static Secret & SQLi Detector',
      language: 'javascript',
      code: `// Bộ quét nhanh phát hiện secret & SQLi trong snippet do AI sinh ra (100% sync)
function scanAiSnippet(code) {
  const issues = [];
  if (/sk-live-[a-zA-Z0-9]+|AKIA[0-9A-Z]{16}/.test(code)) {
    issues.push('CRITICAL: Phat hien hardcoded secret/API key');
  }
  if (/SELECT\\s+.*\\+\\s*\\w+/i.test(code)) {
    issues.push('HIGH: Nguy co SQL Injection do noi chuoi');
  }
  if (/\\beval\\s*\\(/.test(code)) {
    issues.push('HIGH: Su dung eval() khong an toan');
  }
  return issues;
}

const sample = 'const k = "sk-live-abc123"; db.query("SELECT * FROM users WHERE id=" + userId);';
console.log('Issues:', scanAiSnippet(sample));`,
    },
    {
      id: 'authz-ownership-check',
      label: '🚪 Demo 2: Fix IDOR trong AI Endpoint',
      language: 'javascript',
      code: `// So sánh handler thiếu AuthZ vs handler an toàn
const orders = [
  { id: 101, userId: 'u1', total: 500 },
  { id: 102, userId: 'u2', total: 900 },
];

function getOrderSecure(orderId, currentUserId) {
  const order = orders.find(o => o.id === orderId && o.userId === currentUserId);
  if (!order) return { status: 403, error: 'Forbidden or Not Found' };
  return { status: 200, data: order };
}

console.log('u1 xem don 101:', getOrderSecure(101, 'u1'));
console.log('u1 xem don 102:', getOrderSecure(102, 'u1'));`,
    },
  ],
  exercises: [
    {
      id: 'fix-ai-query-handler',
      title: 'Sửa hàm getUserOrder(orderId, currentUserId) bị lỗi SQLi & IDOR',
      description: 'Đoạn code do AI sinh ra đang trả về chuỗi SQL nối trực tiếp và bỏ qua kiểm tra `currentUserId`. Hãy sửa để trả về object `{ sql: "SELECT * FROM orders WHERE id = $1 AND user_id = $2", params: [orderId, currentUserId] }`.',
      buggyCode: `function getUserOrder(orderId, currentUserId) {
  return {
    sql: 'SELECT * FROM orders WHERE id = ' + orderId,
    params: [],
  };
}
console.log(JSON.stringify(getUserOrder(10, 'u1')));`,
      solution: `function getUserOrder(orderId, currentUserId) {
  return {
    sql: 'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    params: [orderId, currentUserId],
  };
}
console.log(JSON.stringify(getUserOrder(10, 'u1')));`,
      expectedOutput: '{"sql":"SELECT * FROM orders WHERE id = $1 AND user_id = $2","params":[10,"u1"]}',
    },
  ],
  caseStudy: {
    title: 'Slopsquatting trong dự án Node.js',
    scenario: 'Một lập trình viên dùng AI để viết tính năng parse hóa đơn PDF. AI gợi ý cài package `pdf-invoice-fast-parse`. Lập trình viên chạy `npm install` mà không kiểm tra; thực tế package này mới được tạo 2 ngày trước và chứa script đọc `~/.npmrc`.',
    questions: [
      'Hiện tượng này gọi là gì?',
      'Đội ngũ cần thiết lập quy trình gì để không lặp lại?',
    ],
    analysis: 'Đây là Package Hallucination / Slopsquatting. Giải pháp: (1) Luôn kiểm tra package trên npmjs.com (weekly downloads, repo GitHub, tuổi đời) trước khi cài; (2) Dùng `--ignore-scripts` khi test package mới; (3) Cấu hình private registry proxy (như Verdaccio/Artifactory) hoặc lockfile review trong PR.',
  },
  quiz: [
    {
      question: 'Slopsquatting (Package Hallucination) xảy ra như thế nào?',
      options: [
        'AI bịa ra tên package chưa tồn tại, kẻ tấn công đăng ký tên đó để phát tán mã độc',
        'Server npm bị quá tải',
        'AI tự động xóa file package.json',
        'Lỗi cú pháp TypeScript',
      ],
      correct: 0,
      explain: 'Kẻ tấn công tận dụng các tên package mà LLM hay bịa ra để publish mã độc lên registry công cộng.',
    },
    {
      question: 'Lỗi bảo mật nào phổ biến nhất khi AI tạo API endpoint `GET /orders/:id`?',
      options: [
        'Quên kiểm tra quyền sở hữu tài nguyên (IDOR / Missing AuthZ)',
        'Dùng sai mã màu CSS',
        'Không nén ảnh PNG',
        'Thiếu favicon',
      ],
      correct: 0,
      explain: 'AI thường chỉ viết logic lấy dữ liệu theo ID mà quên kiểm tra `order.userId === req.user.id`.',
    },
    {
      question: 'Cách tốt nhất để ngăn chặn SQL Injection trong code AI sinh ra là gì?',
      options: [
        'Dùng Parameterized Queries / Prepared Statements ($1, ?)',
        'Chuyển tên bảng thành chữ thường',
        'Dùng Base64 cho câu SQL',
        'Tắt log database',
      ],
      correct: 0,
      explain: 'Parameterized Queries tách biệt câu lệnh SQL và dữ liệu đầu vào, loại bỏ hoàn toàn SQL Injection.',
    },
    {
      question: 'Công cụ nào giúp phát hiện sớm hardcoded API key trước khi code được push lên Git?',
      options: [
        'Pre-commit Secret Scanner (như gitleaks, trufflehog)',
        'CSS Linter',
        'Image Optimizer',
        'JSON Formatter',
      ],
      correct: 0,
      explain: 'Secret scanner chạy ở pre-commit và CI giúp chặn API key/token lọt vào lịch sử Git.',
    },
  ],
};
