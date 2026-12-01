export default {
  slug: 'deepfake-social-engineering-defense',
  order: 10,
  title: 'Deepfake & AI Social Engineering Defense',
  emoji: '🎭',
  description: 'Phòng thủ trước tấn công kỹ nghệ xã hội thời AI: AI Spear Phishing & BEC, Voice/Video Deepfake trong KYC, Out-of-band Approval, FIDO2 Passkeys và C2PA Content Provenance.',
  project: 'Quy trình xác thực giao dịch tài chính và định danh KYC chống giả mạo Deepfake.',
  problems: [
    {
      icon: '🎙️',
      title: 'Voice/Video Deepfake lừa đảo BEC',
      desc: 'Kẻ tấn công giả giọng nói hoặc video call của CEO/CFO yêu cầu kế toán chuyển khoản khẩn cấp (Business Email Compromise).',
    },
    {
      icon: '🪪',
      title: 'Vượt mặt KYC bằng Deepfake Injection',
      desc: 'Sử dụng camera ảo (virtual camera) phát video deepfake khuôn mặt để qua mặt hệ thống xác thực danh tính eKYC.',
    },
  ],
  concepts: [
    {
      name: 'AI Spear Phishing & BEC',
      icon: '🎣',
      explain: 'LLM giúp kẻ tấn công tạo email lừa đảo cá nhân hóa hoàn hảo theo văn phong nội bộ, không còn lỗi chính tả như trước, nhắm vào quy trình chuyển tiền (BEC).',
      tip: 'Không bao giờ phê duyệt giao dịch tài chính hoặc thay đổi tài khoản ngân hàng chỉ qua email/chat.',
      example: '// Kẻ tấn công scrape LinkedIn + bài phát biểu CEO -> sinh email/voice giả yêu cầu chuyển khoản.',
    },
    {
      name: 'Voice/Video Deepfake in KYC',
      icon: '🎥',
      explain: 'Tấn công eKYC bằng cách chèn video/ảnh deepfake vào luồng camera (injection attack) hoặc dùng mặt nạ 3D. Cần kết hợp Liveness Detection chủ động và kiểm tra thiết bị.',
      tip: 'Yêu cầu thử thách ngẫu nhiên (challenge-response) như quay đầu, đọc số ngẫu nhiên hoặc ánh sáng màn hình phản chiếu.',
      example: '// Active Liveness: Yêu cầu người dùng chớp mắt + đọc dãy 4 số ngẫu nhiên theo thời gian thực.',
    },
    {
      name: 'Out-of-Band Approval',
      icon: '📞',
      explain: 'Xác nhận giao dịch nhạy cảm qua một kênh độc lập đã đăng ký trước (ví dụ gọi lại số điện thoại nội bộ đã lưu, hoặc duyệt trên app riêng), tuyệt đối không dùng kênh vừa nhận yêu cầu.',
      tip: 'Thiết lập quy tắc "Dual Control" (2 người duyệt) cho mọi giao dịch vượt ngưỡng.',
      example: '// Nhận yêu cầu qua Zoom/Email -> Gọi lại số điện thoại danh bạ công ty để xác nhận.',
    },
    {
      name: 'FIDO2 / WebAuthn Passkeys',
      icon: '🔑',
      explain: 'Xác thực phi mật khẩu dựa trên cặp khóa bất đối xứng gắn với phần cứng và tên miền (origin-bound), chống hoàn toàn tấn công Phishing và AiTM (Adversary-in-the-Middle).',
      tip: 'Ưu tiên Passkeys / Security Keys hơn SMS OTP hoặc TOTP vì SMS/TOTP vẫn có thể bị lừa nhập vào trang giả.',
      example: '// WebAuthn kiểm tra origin === "https://app.company.com" -> Trang giả mạo không thể ký challenge.',
    },
    {
      name: 'C2PA Content Provenance',
      icon: '🔏',
      explain: 'Chuẩn Coalition for Content Provenance and Authenticity (C2PA) gắn chữ ký số (Content Credentials) vào ảnh/video/audio ngay từ lúc tạo để chứng minh nguồn gốc và lịch sử chỉnh sửa.',
      tip: 'C2PA giúp xác minh nội dung thật từ báo chí/doanh nghiệp, nhưng cần kiểm tra chuỗi chứng chỉ tin cậy.',
      example: '// Ảnh chụp có C2PA manifest: Camera -> Signed by Manufacturer -> Edited in App -> Verified.',
    },
  ],
  diagram: {
    title: 'Luồng phòng thủ chống BEC & Deepfake',
    nodes: [
      { label: 'Yêu cầu chuyển tiền (Email/Call)', type: 'warn' },
      { label: 'Kiểm tra FIDO2 Passkey', type: 'info' },
      { label: 'Out-of-Band Callback', type: 'info' },
      { label: 'Dual Control Approval', type: 'ok' },
    ],
  },
  demos: [
    {
      id: 'out-of-band-approval-demo',
      label: '📞 Demo 1: Out-of-Band & Dual Control Check',
      language: 'javascript',
      code: `function verifyHighValueTransfer(amount, hasPasskey, hasOutOfBandCallback, secondApprover) {
  if (amount <= 1000) return { approved: true, reason: 'BELOW_THRESHOLD' };
  if (!hasPasskey) return { approved: false, reason: 'REQUIRE_FIDO2_PASSKEY' };
  if (!hasOutOfBandCallback) return { approved: false, reason: 'REQUIRE_OOB_CALLBACK' };
  if (!secondApprover) return { approved: false, reason: 'REQUIRE_DUAL_CONTROL' };
  return { approved: true, reason: 'VERIFIED' };
}

console.log(verifyHighValueTransfer(50000, true, false, 'cfo'));
console.log(verifyHighValueTransfer(50000, true, true, 'cfo'));`,
    },
    {
      id: 'c2pa-provenance-demo',
      label: '🔏 Demo 2: Kiểm tra C2PA Content Credentials',
      language: 'javascript',
      code: `function verifyC2paManifest(asset) {
  if (!asset.c2paSignature) return { authentic: false, status: 'NO_PROVENANCE' };
  if (!asset.trustedIssuer) return { authentic: false, status: 'UNTRUSTED_ISSUER' };
  return { authentic: true, status: 'VERIFIED_ORIGIN', issuer: asset.trustedIssuer };
}

console.log(verifyC2paManifest({ c2paSignature: 'sig_991a', trustedIssuer: 'Reuters-CA' }));
console.log(verifyC2paManifest({ c2paSignature: null }));`,
    },
  ],
  caseStudy: {
    title: 'Case Study: Ngăn chặn vụ lừa đảo Deepfake Video Call 2 triệu USD',
    scenario: 'Kẻ tấn công dùng Deepfake video call giả danh Giám đốc tài chính (CFO) yêu cầu nhân viên kế toán chuyển gấp 2 triệu USD cho đối tác mới.',
    steps: [
      'Nhân viên áp dụng quy trình Out-of-Band: tắt cuộc gọi và gọi lại số điện thoại nội bộ đã lưu của CFO.',
      'Hệ thống thanh toán yêu cầu xác thực bằng FIDO2 Hardware Key và phê duyệt chéo (Dual Control).',
      'Phát hiện yêu cầu là giả mạo, cảnh báo toàn công ty và cập nhật dấu hiệu nhận biết.',
    ],
    outcome: 'Bảo vệ thành công 2 triệu USD nhờ quy trình Out-of-Band và FIDO2.',
  },
  quiz: [
    {
      question: 'Tại sao FIDO2 Passkeys chống được tấn công Phishing tốt hơn SMS OTP?',
      options: [
        'Vì Passkeys dùng mật khẩu dài hơn',
        'Vì Passkeys gắn chặt chữ ký với tên miền (origin-bound), trang giả mạo không thể dùng lại',
        'Vì SMS OTP không cần mạng Internet',
        'Vì Passkeys tự động chặn mọi email rác',
      ],
      correct: 1,
      explain: 'WebAuthn/FIDO2 kiểm tra origin của trang web trước khi ký challenge nên không thể bị lừa qua trang phishing.',
    },
    {
      question: 'Out-of-Band Approval có nghĩa là gì?',
      options: [
        'Duyệt yêu cầu ngay trên cùng email vừa nhận',
        'Xác nhận lại yêu cầu qua một kênh độc lập đã biết trước (như gọi số nội bộ)',
        'Tắt hết thông báo trên điện thoại',
        'Dùng AI tự động duyệt mọi giao dịch',
      ],
      correct: 1,
      explain: 'Out-of-Band giúp vô hiệu hóa kênh bị giả mạo (email/video call) bằng cách xác minh qua kênh tin cậy độc lập.',
    },
    {
      question: 'Chuẩn C2PA giải quyết vấn đề gì?',
      options: [
        'Tăng độ phân giải ảnh',
        'Chứng minh nguồn gốc và lịch sử chỉnh sửa nội dung số bằng chữ ký mật mã',
        'Nén video nhanh hơn',
        'Thay thế tường lửa mạng',
      ],
      correct: 1,
      explain: 'C2PA gắn Content Credentials có chữ ký số vào media để xác minh tính xác thực.',
    },
    {
      question: 'Biện pháp nào giúp chống Deepfake Video Injection trong eKYC?',
      options: [
        'Chỉ chụp 1 ảnh tĩnh',
        'Active Liveness Detection (thử thách ngẫu nhiên theo thời gian thực) + kiểm tra thiết bị',
        'Cho phép upload ảnh từ thư viện',
        'Tắt HTTPS để giảm độ trễ',
      ],
      correct: 1,
      explain: 'Active Liveness với thử thách ngẫu nhiên khiến video dựng sẵn khó đáp ứng theo thời gian thực.',
    },
  ],
};
