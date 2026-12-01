export default {
  slug: 'appsec-oauth-rbac-idor',
  order: 7,
  title: 'AppSec: OAuth2, JWT, IDOR & SSRF',
  emoji: '🔑',
  description: 'Bảo mật API & Backend cho hệ thống AI: OAuth2 + PKCE, bẫy JWT (alg=none, key confusion), phòng chống IDOR/BOLA, SSRF Metadata và Spring Security @PreAuthorize.',
  project: 'Cổng API Gateway & Backend Microservice phục vụ AI Agent và dữ liệu người dùng.',
  problems: [
    {
      icon: '🪪',
      title: 'IDOR / BOLA (Broken Object Level Authorization)',
      desc: 'AI Agent hoặc người dùng truyền `orderId` hoặc `docId` của người khác vào API và backend trả về dữ liệu mà không kiểm tra quyền sở hữu.',
    },
    {
      icon: '🌐',
      title: 'SSRF tới Cloud Metadata (169.254.169.254)',
      desc: 'Tool fetch URL của AI Agent bị lừa gọi vào IP nội bộ `169.254.169.254` hoặc `localhost` để đánh cắp IAM credentials.',
    },
  ],
  concepts: [
    {
      name: 'OAuth2 + PKCE (Proof Key for Code Exchange)',
      icon: '🔐',
      explain: 'OAuth2 Authorization Code Flow kết hợp PKCE ngăn chặn tấn công đánh cắp authorization code trên SPA/Mobile bằng `code_verifier` và `code_challenge` (SHA-256).',
      tip: 'Luôn dùng Authorization Code + PKCE thay cho Implicit Flow đã lỗi thời.',
      example: '// Client tạo code_verifier ngẫu nhiên -> gửi code_challenge = BASE64URL(SHA256(code_verifier))\n// Khi đổi token, gửi lại code_verifier để server đối chiếu.',
    },
    {
      name: 'JWT Pitfalls (alg=none & Key Confusion)',
      icon: '🎫',
      explain: 'Lỗi phổ biến khi xác thực JWT: chấp nhận `alg: "none"` (bỏ qua chữ ký), hoặc nhầm lẫn thuật toán `RS256` sang `HS256` (dùng public key làm HMAC secret).',
      tip: 'Luôn whitelist thuật toán kỳ vọng (ví dụ `algorithms: ["RS256"]`) ở tầng verify.',
      example: '// Nguy hiểm: jwt.verify(token, publicKey)\n// An toàn: jwt.verify(token, publicKey, { algorithms: ["RS256"] })',
    },
    {
      name: 'IDOR / BOLA Prevention',
      icon: '🛡️',
      explain: 'Không bao giờ tin tưởng ID tài nguyên từ client hoặc từ LLM tool call. Mọi truy vấn DB phải ràng buộc thêm `ownerId = currentUser.id` hoặc kiểm tra ACL.',
      tip: 'Dùng UUIDv4 thay cho auto-increment ID chỉ là làm khó đoán, KHÔNG thay thế được kiểm tra quyền sở hữu.',
      example: '// Sai: SELECT * FROM docs WHERE id = ?\n// Đúng: SELECT * FROM docs WHERE id = ? AND tenant_id = ? AND owner_id = ?',
    },
    {
      name: 'SSRF Protection & Metadata Blocking',
      icon: '🚧',
      explain: 'Chặn mọi request outbound tới dải IP private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.1`), và link-local (`169.254.0.0/16` - Cloud Metadata).',
      tip: 'Validate IP sau khi resolve DNS để tránh DNS Rebinding, và tắt HTTP redirect hoặc re-validate mỗi hop.',
      example: '// Chặn: http://169.254.169.254/latest/meta-data/iam/security-credentials/',
    },
    {
      name: 'Spring Security @PreAuthorize',
      icon: '☕',
      explain: 'Sử dụng `@PreAuthorize` với SpEL để kiểm tra role và quyền sở hữu ngay trước khi method thực thi, kết hợp `@EnableMethodSecurity`.',
      tip: 'Có thể gọi bean kiểm tra quyền tùy chỉnh như `@PreAuthorize("@authz.canAccessDoc(#docId, authentication)")`.',
      example: '@PreAuthorize("hasRole(\'ADMIN\') or @docGuard.isOwner(#id, principal.id)")\npublic Document getDoc(String id) { ... }',
    },
  ],
  demos: [
    {
      id: 'spring-preauthorize-demo',
      label: '☕ Demo 1: Spring Security @PreAuthorize & SSRF Guard',
      language: 'java',
      code: `import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/docs")
public class DocumentController {

    // Chỉ chủ sở hữu hoặc ADMIN mới được đọc tài liệu (chống IDOR/BOLA)
    @GetMapping("/{docId}")
    @PreAuthorize("hasRole('ADMIN') or @docAuthz.isOwner(#docId, authentication.name)")
    public String getDocument(@PathVariable String docId) {
        return "Sensitive Document: " + docId;
    }
}`,
    },
    {
      id: 'ssrf-idor-sync-demo',
      label: '🛡️ Demo 2: SSRF & IDOR Guard (JS)',
      language: 'javascript',
      code: `function isBlockedHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true;
  if (h.startsWith('169.254.') || h.startsWith('10.') || h.startsWith('192.168.')) return true;
  if (/^172\\.(1[6-9]|2\\d|3[0-1])\\./.test(h)) return true;
  return false;
}

function fetchSafe(url, userId, resourceOwnerId) {
  if (userId !== resourceOwnerId) return { allowed: false, reason: 'IDOR_DENIED' };
  const host = new URL(url).hostname;
  if (isBlockedHost(host)) return { allowed: false, reason: 'SSRF_BLOCKED' };
  return { allowed: true, reason: 'OK' };
}

console.log(fetchSafe('http://169.254.169.254/latest/meta-data/', 'u1', 'u1'));
console.log(fetchSafe('https://api.example.com/data', 'u1', 'u2'));
console.log(fetchSafe('https://api.example.com/data', 'u1', 'u1'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'appsec-ssrf-idor-guard',
      fnName: 'validateResourceAccess',
      title: 'Viết hàm validateResourceAccess(userId, ownerId, targetUrl)',
      description: 'Kiểm tra quyền truy cập tài nguyên: (1) Nếu `userId !== ownerId` trả về `"DENY_IDOR"`. (2) Trích xuất hostname từ `targetUrl` (dạng `http(s)://host/...`); nếu hostname là `localhost`, `127.0.0.1`, hoặc bắt đầu bằng `169.254.` hay `10.` thì trả về `"DENY_SSRF"`. (3) Ngược lại trả về `"ALLOW"`.',
      starterCode: `function validateResourceAccess(userId, ownerId, targetUrl) {
  // TODO: kiểm tra IDOR và SSRF
  return 'ALLOW';
}`,
      solution: `function validateResourceAccess(userId, ownerId, targetUrl) {
  if (userId !== ownerId) return 'DENY_IDOR';
  const match = String(targetUrl).match(/^https?:\\/\\/([^/:?#]+)/i);
  const host = match ? match[1].toLowerCase() : '';
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('169.254.') ||
    host.startsWith('10.')
  ) {
    return 'DENY_SSRF';
  }
  return 'ALLOW';
}`,
      java: {
        starterCode: `public class Solution {
    public static String validateResourceAccess(String userId, String ownerId, String targetUrl) {
        // TODO: kiểm tra IDOR và SSRF
        return "ALLOW";
    }
}`,
        solution: `public class Solution {
    public static String validateResourceAccess(String userId, String ownerId, String targetUrl) {
        if (!userId.equals(ownerId)) {
            return "DENY_IDOR";
        }
        String lower = targetUrl.toLowerCase();
        String host = lower.replaceFirst("^https?://", "").split("[/:?#]")[0];
        if (host.equals("localhost") || host.equals("127.0.0.1")
                || host.startsWith("169.254.") || host.startsWith("10.")) {
            return "DENY_SSRF";
        }
        return "ALLOW";
    }
}`,
      },
      testCases: [
        { input: ['u1', 'u2', 'https://example.com/file'], expected: 'DENY_IDOR' },
        { input: ['u1', 'u1', 'http://169.254.169.254/latest/meta-data/'], expected: 'DENY_SSRF' },
        { input: ['u1', 'u1', 'http://localhost:8080/admin'], expected: 'DENY_SSRF' },
        { input: ['u1', 'u1', 'https://api.github.com/repos'], expected: 'ALLOW' },
      ],
    },
  ],
  quiz: [
    {
      question: 'Tại sao OAuth2 cho SPA/Mobile nên dùng Authorization Code + PKCE thay vì Implicit Flow?',
      options: [
        'Vì PKCE giúp mã hóa toàn bộ database',
        'Vì PKCE ngăn chặn kẻ tấn công đánh cắp authorization code thông qua code_verifier và code_challenge',
        'Vì Implicit Flow không hỗ trợ HTTPS',
        'Vì PKCE loại bỏ hoàn toàn nhu cầu dùng access token',
      ],
      correct: 1,
      explain: 'PKCE ràng buộc authorization code với client đã tạo ra nó thông qua cặp code_verifier / code_challenge.',
    },
    {
      question: 'Lỗ hổng JWT Key Confusion xảy ra khi nào?',
      options: [
        'Khi server dùng RS256 nhưng không giới hạn thuật toán, cho phép attacker ký token bằng HS256 với public key',
        'Khi JWT có thời gian sống quá ngắn',
        'Khi JWT được lưu trong HttpOnly cookie',
        'Khi payload của JWT chứa userId',
      ],
      correct: 0,
      explain: 'Nếu server không whitelist thuật toán (ví dụ chỉ cho phép RS256), attacker có thể đổi header thành HS256 và dùng chính public key làm HMAC secret.',
    },
    {
      question: 'Mục tiêu phổ biến nhất của tấn công SSRF trên môi trường Cloud (AWS/GCP/Azure) là gì?',
      options: [
        'Tăng tốc độ CPU của server',
        'Truy cập địa chỉ link-local 169.254.169.254 để lấy IAM credentials/metadata',
        'Xóa toàn bộ CSS của trang web',
        'Vượt qua CORS trên trình duyệt',
      ],
      correct: 1,
      explain: '169.254.169.254 là Cloud Instance Metadata Service, nơi thường chứa temporary IAM credentials nếu không bật IMDSv2 hoặc không chặn SSRF.',
    },
    {
      question: 'Cách hiệu quả nhất để phòng chống IDOR / BOLA là gì?',
      options: [
        'Ẩn ID khỏi URL bằng cách dùng POST',
        'Kiểm tra quyền sở hữu (ownership/ACL) của user hiện tại đối với tài nguyên ở tầng backend',
        'Mã hóa ID bằng Base64',
        'Chỉ dùng UUIDv4 thay cho số tự tăng',
      ],
      correct: 1,
      explain: 'IDOR/BOLA là lỗ hổng phân quyền ở mức đối tượng; chỉ có kiểm tra ownership/ACL ở backend mới giải quyết triệt để.',
    },
  ],
};
