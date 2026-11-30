export default {
  slug: 'legacy-migration',
  order: 5,
  emoji: '🔄',
  title: 'Legacy Modernization & Zero-Downtime Migration',
  subtitle: 'Strangler Fig, Branch by Abstraction, Expand-and-Contract, Dual-Write & Rollback',
  summary: 'Chiến lược nâng cấp hệ thống cũ (legacy) hoặc tách Monolith an toàn, không downtime và luôn có đường lui (Rollback Plan).',
  concepts: [
    {
      title: 'Strangler Fig Pattern',
      summary: 'Xây dựng hệ thống mới bao bọc bên ngoài hệ thống cũ, điều hướng từng phần traffic (route/feature) sang hệ thống mới cho đến khi hệ thống cũ có thể tắt hoàn toàn.',
      details: [
        'Dùng API Gateway / Reverse Proxy ở phía trước để route theo path hoặc header.',
        'Giảm rủi ro "Big Bang Rewrite" (viết lại toàn bộ từ đầu rồi mới switch — tỷ lệ thất bại cực cao).'
      ]
    },
    {
      title: 'Branch by Abstraction',
      summary: 'Kỹ thuật refactor ngay trong codebase: tạo một lớp abstraction (interface) bọc lấy code cũ, viết implementation mới song song, rồi dùng Feature Flag để chuyển đổi dần.',
      details: [
        'Giúp toàn team vẫn merge code vào nhánh main hàng ngày (Trunk-based Development) mà không cần giữ feature branch khổng lồ suốt nhiều tháng.'
      ]
    },
    {
      title: 'Expand-and-Contract Schema Migration',
      summary: 'Thay đổi cấu trúc database không downtime qua 3 bước: Expand (thêm cột/bảng mới) -> Migrate & Dual-Write -> Contract (xóa cột cũ).',
      details: [
        'Tuyệt đối không RENAME hoặc DROP cột đang được code cũ sử dụng trong cùng 1 lần deploy.',
        'Đảm bảo Backward Compatibility giữa phiên bản app cũ và mới trong quá trình rolling update.'
      ]
    },
    {
      title: 'Dual-Write & Shadow Traffic (Dark Launch)',
      summary: 'Ghi dữ liệu vào cả hệ thống cũ và mới (Dual-Write), hoặc nhân bản traffic đọc sang hệ thống mới (Shadow Traffic) để test tải thật mà không ảnh hưởng user.',
      details: [
        'Shadow Traffic: response từ hệ thống mới bị bỏ qua (hoặc chỉ log lại để so sánh), user vẫn nhận response từ hệ thống cũ.'
      ]
    },
    {
      title: 'Data Parity Verification',
      summary: 'Chạy job đối soát (reconciliation) so sánh dữ liệu giữa DB cũ và DB mới để đảm bảo 100% khớp nhau trước khi cắt traffic chính thức.',
      details: [
        'Kiểm tra cả số lượng bản ghi (count), checksum từng trường quan trọng và xử lý các bản ghi lệch (drift).'
      ]
    },
    {
      title: 'Rollback Plan & Feature Flags',
      summary: 'Mọi bước migration đều phải trả lời được câu hỏi: "Nếu 2 giờ sáng hệ thống lỗi, làm sao quay lại trạng thái cũ trong dưới 5 phút?"',
      details: [
        'Dùng Feature Flag để tắt/bật luồng mới tức thì mà không cần redeploy.',
        'Giữ Dual-Write ngược (từ mới về cũ) trong giai đoạn đầu sau cutover để nếu phải rollback thì không bị mất dữ liệu mới phát sinh.'
      ]
    }
  ],
  demos: [
    {
      title: 'Dual-Write & Data Parity Checker',
      description: 'Mô phỏng quá trình ghi song song (Dual-Write) và hàm kiểm tra độ lệch dữ liệu (Data Parity) giữa Legacy DB và New DB.',
      code: `var legacyDB = { 'u1': { name: 'An', balance: 100 }, 'u2': { name: 'Binh', balance: 200 } };
var newDB = { 'u1': { name: 'An', balance: 100 }, 'u2': { name: 'Binh', balance: 150 } }; // u2 bi lech!

function checkParity(oldStore, newStore) {
  var mismatches = [];
  Object.keys(oldStore).forEach(function(id) {
    var oldRec = oldStore[id];
    var newRec = newStore[id];
    if (!newRec) {
      mismatches.push({ id: id, reason: 'MISSING_IN_NEW' });
    } else if (oldRec.balance !== newRec.balance || oldRec.name !== newRec.name) {
      mismatches.push({ id: id, reason: 'VALUE_MISMATCH', oldVal: oldRec.balance, newVal: newRec.balance });
    }
  });
  return {
    totalChecked: Object.keys(oldStore).length,
    isClean: mismatches.length === 0,
    mismatches: mismatches
  };
}

console.log('Parity Check Result:', checkParity(legacyDB, newDB));`
    },
    {
      title: 'Strangler Fig Canary Router',
      description: 'Mô phỏng điều hướng % traffic tăng dần (Canary) từ Legacy sang New Service bằng Feature Flag.',
      code: `function routeByCanary(userId, canaryPercent) {
  // Hash don gian tu userId
  var hash = 0;
  for (var i = 0; i < userId.length; i++) {
    hash = (hash + userId.charCodeAt(i)) % 100;
  }
  var target = hash < canaryPercent ? 'NEW_SERVICE' : 'LEGACY_MONOLITH';
  return { userId: userId, bucket: hash, target: target };
}

console.log('--- Canary 20% ---');
['user-1', 'user-2', 'user-3', 'user-4', 'user-5'].forEach(function(u) {
  console.log(routeByCanary(u, 20));
});`
    }
  ],
  challenge: {
    title: 'Zero-Downtime Migration: Tách Billing Module khỏi Legacy Monolith',
    brief: 'Lên kế hoạch chi tiết để tách hệ thống tính cước (Billing) đang chạy chung DB với Monolith sang một Billing Service độc lập mà không gián đoạn thanh toán.',
    scale: '50,000 giao dịch/ngày, không chấp nhận mất dữ liệu (zero data loss).',
    requirements: [
      'Không downtime trong quá trình chuyển đổi.',
      'Có cơ chế kiểm chứng dữ liệu khớp 100% trước khi cutover.',
      'Có thể rollback trong vòng 2 phút nếu phát hiện bug ở service mới.'
    ],
    steps: [
      'Bước 1 (Shadow Read): Dùng API Gateway nhân bản request đọc hóa đơn sang Billing Service mới để đo latency và độ chính xác.',
      'Bước 2 (Dual-Write & Backfill): Bật ghi song song vào cả bảng cũ và DB mới, chạy script backfill dữ liệu lịch sử và chạy Parity Checker hàng ngày.',
      'Bước 3 (Canary Cutover): Chuyển dần 5% -> 25% -> 100% traffic sang Billing Service qua Feature Flag, giữ reverse-sync về DB cũ trong 7 ngày để sẵn sàng rollback.'
    ],
    rubric: [
      'Áp dụng đúng Strangler Fig + Dual-Write + Parity Check',
      'Không đề xuất Big Bang Rewrite hay tắt hệ thống để migrate',
      'Có kế hoạch Rollback rõ ràng sau khi cutover'
    ]
  },
  quiz: [
    {
      question: 'Tại sao chiến lược "Big Bang Rewrite" (viết lại toàn bộ hệ thống mới rồi mới thay thế) thường thất bại?',
      options: [
        'Vì code mới luôn chạy chậm hơn code cũ',
        'Rủi ro tích tụ lớn, không nhận được feedback thực tế sớm và dễ trễ hạn kéo dài',
        'Vì không thể dùng Git cho dự án viết lại',
        'Vì database không hỗ trợ'
      ],
      answer: 1,
      explain: 'Big Bang Rewrite trì hoãn việc kiểm chứng trên production cho đến tận cuối dự án, dễ gặp yêu cầu thay đổi giữa chừng và lỗi đồng bộ lớn.'
    },
    {
      question: 'Trong Expand-and-Contract Schema Migration, bước đầu tiên khi muốn đổi tên một cột (ví dụ: `name` -> `full_name`) là gì?',
      options: [
        'Chạy lệnh ALTER TABLE RENAME COLUMN ngay lập tức',
        'Xóa cột `name` trước rồi tạo cột `full_name`',
        'Thêm cột `full_name` mới (Expand) song song với cột `name` cũ',
        'Tắt toàn bộ ứng dụng trong 1 giờ để sửa DB'
      ],
      answer: 2,
      explain: 'Bước Expand thêm cột mới để cả code cũ (đọc/ghi `name`) và code mới (ghi cả hai, đọc `full_name`) cùng hoạt động bình thường không downtime.'
    },
    {
      question: 'Shadow Traffic (Dark Launch) khác gì với Canary Release?',
      options: [
        'Shadow Traffic gửi bản sao request sang hệ thống mới nhưng KHÔNG trả response đó về cho user',
        'Canary Release chỉ dùng cho database',
        'Shadow Traffic làm chậm trải nghiệm của 100% user',
        'Không có điểm khác biệt nào'
      ],
      answer: 0,
      explain: 'Shadow Traffic giúp test hiệu năng và logic hệ thống mới bằng traffic thật mà user không hề bị ảnh hưởng nếu hệ thống mới lỗi.'
    },
    {
      question: 'Mục đích của Data Parity Verification trước khi cutover là gì?',
      options: [
        'Để xóa bớt dữ liệu cũ cho nhẹ ổ cứng',
        'Để chứng minh dữ liệu giữa hệ thống cũ và mới khớp nhau hoàn toàn',
        'Để tăng tốc độ mạng giữa 2 server',
        'Để mã hóa mật khẩu user'
      ],
      answer: 1,
      explain: 'Data Parity Verification đối soát số lượng và giá trị bản ghi giữa nguồn cũ và mới, đảm bảo không mất mát hay sai lệch dữ liệu trước khi chuyển traffic.'
    }
  ]
};
