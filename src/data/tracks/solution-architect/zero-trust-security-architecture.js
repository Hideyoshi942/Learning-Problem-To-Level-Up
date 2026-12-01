export default {
  slug: 'zero-trust-security-architecture',
  order: 8,
  emoji: '🔒',
  title: 'Zero-Trust Security Architecture',
  description: 'Thiết kế bảo mật Zero-Trust: "Never Trust, Always Verify", mTLS & SPIFFE/SPIRE cho Workload Identity, quản lý & xoay vòng Secrets với Vault/KMS, và Network Micro-segmentation.',
  project: 'Bảo vệ hệ thống thanh toán nội bộ khỏi nguy cơ Lateral Movement: thay thế static API keys và mạng nội bộ tin cậy bằng mTLS, SPIFFE ID và Dynamic Secrets từ HashiCorp Vault.',
  problems: [
    'Mô hình "Castle-and-Moat" (tin tưởng mọi traffic bên trong VPC): chỉ cần 1 service bị lộ lỗ hổng SSRF/RCE, hacker di chuyển ngang (lateral movement) sang DB thanh toán.',
    'Hardcode hoặc lưu static DB password trong `.env` hàng năm trời không xoay vòng (rotate).',
    'Service A có thể gọi trực tiếp vào internal admin endpoint của Service B dù không có nghiệp vụ liên quan.'
  ],
  concepts: [
    {
      name: 'Zero-Trust Core Principles',
      icon: '🛑',
      explain: 'Never Trust, Always Verify; Assume Breach; Least Privilege Access. Mọi request—kể cả từ mạng nội bộ—đều phải được xác thực (AuthN), phân quyền (AuthZ) và mã hóa.',
      tip: 'Không dùng IP whitelist nội bộ làm cơ chế bảo mật duy nhất vì IP trong Kubernetes/Cloud thay đổi liên tục.',
      example: 'Service A gọi Service B phải xuất trình chứng chỉ mTLS + JWT/Service Token hợp lệ.'
    },
    {
      name: 'mTLS & Workload Identity (SPIFFE / SPIRE)',
      icon: '🪪',
      explain: 'Mutual TLS xác thực cả 2 chiều (Client & Server). SPIFFE cấp định danh mật mã chuẩn (`spiffe://domain/ns/prod/sa/payment`) gắn vào X.509 SVID tự động rotate mỗi vài giờ.',
      tip: 'Ủy quyền việc terminate mTLS và rotate cert cho Sidecar Proxy (Envoy/Istio) hoặc SPIRE Agent thay vì tự code trong từng app.',
      example: 'Cert hết hạn sau 1 giờ và tự động renew ngầm, không cần restart pod.'
    },
    {
      name: 'KMS & Vault Secret Rotation',
      icon: '🗝️',
      explain: 'Không lưu static password. HashiCorp Vault hoặc AWS Secrets Manager tạo Dynamic Secrets (user/pass DB tạm thời có TTL ngắn) và tự động thu hồi khi hết hạn.',
      tip: 'Dùng Envelope Encryption với KMS (Data Encryption Key mã hóa data, Key Encryption Key nằm trong HSM/KMS) để mã hóa dữ liệu nhạy cảm.',
      example: 'Pod khởi động -> xác thực bằng Kubernetes ServiceAccount -> Vault cấp DB credential sống trong 4 giờ.'
    },
    {
      name: 'Network Micro-segmentation',
      icon: '🧱',
      explain: 'Chia nhỏ mạng thành các vùng cô lập (Kubernetes NetworkPolicy, Security Groups, Service Mesh AuthorizationPolicy) theo nguyên tắc Default Deny.',
      tip: 'Áp dụng Default Deny Ingress/Egress trước, sau đó chỉ mở đúng port và đúng cặp source -> destination được phép.',
      example: 'Chỉ `order-service` mới được gọi `payment-service:8443`; `analytics-service` bị chặn hoàn toàn.'
    },
    {
      name: 'Short-lived Tokens & Continuous Verification',
      icon: '⏱️',
      explain: 'Giảm blast radius khi lộ token bằng cách dùng Access Token ngắn hạn (5-15 phút), kết hợp kiểm tra ngữ cảnh (device posture, risk score) liên tục.',
      tip: 'Với giao dịch nhạy cảm (chuyển tiền, đổi mật khẩu), yêu cầu Step-up Authentication (MFA/Passkey) dù session vẫn còn hạn.',
      example: 'Token bị đánh cắp chỉ có giá trị tối đa 5 phút và không thể dùng từ IP/thiết bị lạ.'
    }
  ],
  diagram: {
    title: 'Zero-Trust Service-to-Service với SPIFFE mTLS & Vault',
    nodes: [
      { id: 'spire', label: 'SPIRE Server / Agent', desc: 'Cấp & rotate X.509 SVID', layer: 'async' },
      { id: 'vault', label: 'HashiCorp Vault / KMS', desc: 'Dynamic DB Secrets (TTL 4h)', layer: 'async' },
      { id: 'svcA', label: 'Order Service + Envoy', desc: 'spiffe://prod/order', layer: 'app' },
      { id: 'svcB', label: 'Payment Service + Envoy', desc: 'spiffe://prod/payment', layer: 'app' },
      { id: 'db', label: 'Payment DB', desc: 'Chỉ nhận kết nối TLS + Dynamic User', layer: 'data' }
    ],
    flows: [
      ['spire', 'svcA', 'Issue SVID Cert'],
      ['spire', 'svcB', 'Issue SVID Cert'],
      ['svcA', 'svcB', 'mTLS + AuthZ Policy'],
      ['vault', 'svcB', 'Dynamic DB Creds'],
      ['svcB', 'db', 'TLS + Ephemeral Creds']
    ]
  },
  demos: [
    {
      title: 'Zero-Trust Policy Evaluator (Identity + Network)',
      lang: 'javascript',
      code: `// Mô phỏng kiểm tra Zero-Trust: mTLS Identity + Least-Privilege Policy
const policies = [
  { from: 'spiffe://prod/order', to: 'spiffe://prod/payment', methods: ['POST'], path: '/charge' },
  { from: 'spiffe://prod/refund', to: 'spiffe://prod/payment', methods: ['POST'], path: '/refund' }
];

function authorizeRequest({ clientSpiffeId, targetSpiffeId, method, path, certExpired }) {
  if (certExpired) return { allow: false, reason: 'SVID certificate expired' };
  if (!clientSpiffeId) return { allow: false, reason: 'Missing mTLS client identity' };

  const matched = policies.some(
    p => p.from === clientSpiffeId && p.to === targetSpiffeId && p.methods.includes(method) && p.path === path
  );
  return matched
    ? { allow: true, reason: 'Verified mTLS & Least-Privilege Policy' }
    : { allow: false, reason: 'Denied by Default-Deny Policy' };
}

console.log(authorizeRequest({ clientSpiffeId: 'spiffe://prod/order', targetSpiffeId: 'spiffe://prod/payment', method: 'POST', path: '/charge', certExpired: false }));
console.log(authorizeRequest({ clientSpiffeId: 'spiffe://prod/analytics', targetSpiffeId: 'spiffe://prod/payment', method: 'POST', path: '/charge', certExpired: false }));`
    },
    {
      title: 'Dynamic Secret Lease & Auto-Rotation',
      lang: 'javascript',
      code: `// Mô phỏng Secret Lease với TTL và Rotation trước khi hết hạn
function createSecretManager() {
  let version = 0;
  let current = null;

  function issueSecret(nowMs, ttlMs = 10000) {
    version += 1;
    current = {
      username: \`v_user_\${version}\`,
      expiresAt: nowMs + ttlMs,
      renewAt: nowMs + ttlMs * 0.7 // Rotate ở 70% TTL
    };
    return current;
  }

  function getValidSecret(nowMs) {
    if (!current || nowMs >= current.renewAt) {
      return { rotated: true, secret: issueSecret(nowMs) };
    }
    return { rotated: false, secret: current };
  }

  return { getValidSecret };
}

const mgr = createSecretManager();
console.log('t=0:', mgr.getValidSecret(0));
console.log('t=5000:', mgr.getValidSecret(5000));
console.log('t=8000 (auto-rotate):', mgr.getValidSecret(8000));`
    }
  ],
  caseStudy: {
    title: 'Ngăn chặn Lateral Movement sau sự cố lộ SSRF',
    scenario: 'Một service xử lý ảnh (Image Resizer) bị dính lỗ hổng SSRF, cho phép kẻ tấn công gọi vào các IP nội bộ trong VPC. Hiện tại toàn bộ microservice giao tiếp bằng HTTP thuần không xác thực và dùng chung 1 mật khẩu DB.',
    questions: [
      'Làm sao chặn Image Resizer gọi sang Payment Service ngay cả khi chúng nằm cùng 1 VPC?',
      'Nếu kẻ tấn công đọc được biến môi trường của Image Resizer, làm sao giảm thiểu thiệt hại?'
    ],
    answer: '1. Áp dụng Network Micro-segmentation (NetworkPolicy Default-Deny) và mTLS (Istio/SPIFFE) với AuthorizationPolicy chỉ cho phép `order-service` gọi `payment-service`. 2. Loại bỏ static DB password khỏi env var; chuyển sang Vault Dynamic Secrets gắn với từng Workload Identity để Image Resizer không bao giờ có quyền truy cập Payment DB.'
  },
  quiz: [
    {
      q: 'Nguyên lý cốt lõi của kiến trúc Zero-Trust là gì?',
      options: [
        'Tin tưởng hoàn toàn mọi traffic nằm sau Firewall/VPN công ty',
        'Never Trust, Always Verify — mọi request đều phải xác thực, phân quyền và mã hóa bất kể từ mạng ngoài hay nội bộ',
        'Cấm toàn bộ nhân viên làm việc từ xa',
        'Chỉ mã hóa dữ liệu ở tầng Database'
      ],
      answer: 1,
      explain: 'Zero-Trust giả định mạng nội bộ cũng có thể bị xâm nhập (Assume Breach), nên mọi kết nối đều phải được xác thực và cấp quyền tối thiểu.'
    },
    {
      q: 'SPIFFE / SPIRE giải quyết vấn đề gì trong hệ thống phân tán?',
      options: [
        'Thay thế hoàn toàn Kubernetes',
        'Cấp Workload Identity chuẩn hóa (SVID) và tự động xoay vòng chứng chỉ mTLS ngắn hạn',
        'Tăng tốc độ query SQL',
        'Nén dữ liệu JSON'
      ],
      answer: 1,
      explain: 'SPIFFE/SPIRE cung cấp danh tính mật mã cho từng service/pod và tự động rotate chứng chỉ mà không cần quản lý secret thủ công.'
    },
    {
      q: 'Ưu điểm của Dynamic Secrets (như HashiCorp Vault) so với Static Secrets là gì?',
      options: [
        'Mật khẩu không bao giờ thay đổi nên dễ nhớ',
        'Tạo credential tạm thời theo từng session/pod với TTL ngắn và tự động thu hồi, giảm thiểu rủi ro khi lộ secret',
        'Không cần kết nối mạng vẫn lấy được secret',
        'Miễn phí hoàn toàn trên mọi cloud'
      ],
      answer: 1,
      explain: 'Dynamic Secrets giúp mỗi instance có credential riêng, tự hết hạn và có thể thu hồi tức thì khi phát hiện bất thường.'
    },
    {
      q: 'Khi thiết lập Kubernetes NetworkPolicy theo chuẩn Zero-Trust, bước đầu tiên nên làm là gì?',
      options: [
        'Mở toàn bộ port cho mọi pod rồi chặn dần',
        'Áp dụng chính sách Default Deny (chặn toàn bộ Ingress/Egress) rồi chỉ mở đúng luồng cần thiết',
        'Tắt DNS trong cluster',
        'Chạy tất cả pod trong namespace default'
      ],
      answer: 1,
      explain: 'Default Deny đảm bảo nguyên tắc Least Privilege: không có kết nối nào được phép nếu chưa được khai báo tường minh.'
    }
  ]
};
