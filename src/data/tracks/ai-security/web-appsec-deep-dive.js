export default {
  slug: 'web-appsec-deep-dive',
  order: 12,
  title: 'Web AppSec Deep Dive',
  emoji: '🛡️',
  description: 'Bảo mật ứng dụng Web chuyên sâu: XSS & Nonce-Based CSP, CSRF (SameSite + Origin + Token), SSRF & IMDSv2, Insecure Deserialization (ObjectInputFilter), Security Headers và WAF/Bot Defense.',
  project: 'Gia cố hệ thống Web API & Frontend chống lại các lỗ hổng OWASP Top 10 phổ biến',
  problems: [
    'Ứng dụng cho phép người dùng nhập URL để tải ảnh đại diện nhưng bị lợi dụng quét mạng nội bộ (SSRF).',
    'Stored XSS đánh cắp phiên đăng nhập vì thiếu Content-Security-Policy chặt chẽ.',
    'API thay đổi trạng thái bị tấn công CSRF từ trang web độc hại bên thứ ba.'
  ],
  concepts: [
    {
      name: 'XSS & Nonce-Based CSP',
      icon: '🔒',
      explain: 'Cross-Site Scripting (XSS) xảy ra khi dữ liệu không tin cậy được thực thi như mã JS trên trình duyệt. Nonce-Based Content-Security-Policy (CSP) chỉ cho phép chạy script có thuộc tính nonce ngẫu nhiên khớp với header từng request.',
      tip: 'Tránh dùng unsafe-inline trong script-src; luôn encode output theo ngữ cảnh (HTML, attribute, JS) và dùng CSP với strict-dynamic.',
      example: "Content-Security-Policy: script-src 'nonce-rAnd0m123' 'strict-dynamic'; object-src 'none';"
    },
    {
      name: 'CSRF (SameSite + Origin + Token)',
      icon: '🔄',
      explain: 'CSRF lợi dụng việc trình duyệt tự động gửi cookie kèm request từ trang khác. Phòng thủ đa lớp gồm: Cookie SameSite=Lax/Strict, kiểm tra header Origin/Referer, và Anti-CSRF Token cho các hành động nhạy cảm.',
      tip: 'Không bao giờ dùng HTTP GET cho các thao tác làm thay đổi dữ liệu (xóa, chuyển tiền, đổi mật khẩu).',
      example: 'Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax'
    },
    {
      name: 'SSRF & IMDSv2 Protection',
      icon: '🌐',
      explain: 'Server-Side Request Forgery (SSRF) ép server gọi tới IP nội bộ (127.0.0.1, 10.0.0.0/8, 169.254.169.254). Trên cloud, bật IMDSv2 (yêu cầu PUT lấy session token) để chặn đánh cắp IAM credentials qua SSRF.',
      tip: 'Phải phân giải DNS (resolve IP) trước khi kiểm tra dải IP cấm, và tắt HTTP redirect hoặc kiểm tra lại IP sau mỗi lần redirect.',
      example: 'Chặn 127.0.0.0/8, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16 và chỉ cho phép scheme https.'
    },
    {
      name: 'Insecure Deserialization & RCE',
      icon: '💣',
      explain: 'Giải tuần tự hóa (deserialize) dữ liệu nhị phân không tin cậy (Java ObjectInputStream, Python pickle) có thể dẫn đến Remote Code Execution (RCE) thông qua gadget chains.',
      tip: 'Ưu tiên dùng định dạng dữ liệu thuần (JSON) thay vì binary serialization; nếu bắt buộc dùng Java serialization, cấu hình ObjectInputFilter allowlist.',
      example: 'ois.setObjectInputFilter(info -> info.serialClass() != null && info.serialClass().getName().startsWith("com.myapp.dto.") ? Status.ALLOWED : Status.REJECTED);'
    },
    {
      name: 'Security Headers (HSTS & Framing)',
      icon: '📜',
      explain: 'Các HTTP header bảo mật giúp trình duyệt tự kích hoạt cơ chế phòng vệ: HSTS ép kết nối HTTPS, X-Frame-Options / frame-ancestors chống Clickjacking, X-Content-Type-Options: nosniff chống MIME sniffing.',
      tip: 'Dùng frame-ancestors trong CSP thay cho X-Frame-Options để kiểm soát linh hoạt hơn trên trình duyệt hiện đại.',
      example: 'Strict-Transport-Security: max-age=31536000; includeSubDomains'
    },
    {
      name: 'WAF & Bot Defense',
      icon: '🚧',
      explain: 'Web Application Firewall (WAF) lọc lưu lượng độc hại ở tầng L7 (SQLi, XSS, path traversal), kết hợp Rate Limiting theo IP/User và Bot Management để chống credential stuffing và scraping.',
      tip: 'WAF là lớp phòng thủ bổ sung (defense-in-depth), không thể thay thế việc viết code an toàn (parameterized queries, input validation).',
      example: 'Giới hạn 5 lần đăng nhập sai / phút / IP + challenge CAPTCHA khi phát hiện bất thường.'
    }
  ],
  demos: [
    {
      title: 'Java: Kiểm tra URL chống SSRF (Scheme & Private IP)',
      language: 'java',
      code: `import java.net.*;

public class SsrfGuardDemo {
    static boolean isSafeExternalUrl(String rawUrl) {
        try {
            URI uri = URI.create(rawUrl);
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            InetAddress addr = InetAddress.getByName(uri.getHost());
            return !(addr.isLoopbackAddress()
                  || addr.isSiteLocalAddress()
                  || addr.isLinkLocalAddress()
                  || addr.isAnyLocalAddress());
        } catch (Exception e) {
            return false;
        }
    }

    public static void main(String[] args) {
        System.out.println("example.com -> " + isSafeExternalUrl("https://example.com/img.png"));
        System.out.println("IMDS -> " + isSafeExternalUrl("http://169.254.169.254/latest/meta-data/"));
        System.out.println("localhost -> " + isSafeExternalUrl("https://127.0.0.1/admin"));
    }
}`
    },
    {
      title: 'JavaScript: Bộ lọc URL chống SSRF cơ bản',
      language: 'javascript',
      code: `function isAllowedUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return false;
    if (host.startsWith('10.') || host.startsWith('192.168.') || host.startsWith('169.254.')) return false;
    if (/^172\\.(1[6-9]|2\\d|3[0-1])\\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

console.log('https://api.github.com ->', isAllowedUrl('https://api.github.com'));
console.log('http://169.254.169.254 ->', isAllowedUrl('http://169.254.169.254/latest'));
console.log('https://10.0.0.5 ->', isAllowedUrl('https://10.0.0.5/internal'));`
    }
  ],
  codingChallenges: [
    {
      id: 'ssrf-url-validator',
      title: 'Xây dựng bộ kiểm tra URL chống SSRF',
      difficulty: 'Medium',
      description: 'Viết hàm isSafeUrl(rawUrl) chỉ cho phép URL hợp lệ dùng giao thức https:, từ chối localhost, 127.x.x.x, 10.x.x.x, 192.168.x.x, 169.254.x.x và 172.16.0.0 - 172.31.255.255.',
      javascript: {
        starterCode: `function isSafeUrl(rawUrl) {
  // Chỉ cho phép https: và chặn các host/IP nội bộ
  return false;
}`,
        solution: `function isSafeUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h === '::1') return false;
    if (h.startsWith('127.') || h.startsWith('10.') || h.startsWith('192.168.') || h.startsWith('169.254.')) {
      return false;
    }
    if (/^172\\.(1[6-9]|2\\d|3[0-1])\\./.test(h)) return false;
    return true;
  } catch {
    return false;
  }
}`,
        testCases: [
          { input: ['https://cdn.example.com/avatar.png'], expected: true },
          { input: ['http://cdn.example.com/avatar.png'], expected: false },
          { input: ['https://169.254.169.254/latest/meta-data/'], expected: false },
          { input: ['https://172.20.10.5/admin'], expected: false },
          { input: ['https://localhost:8080/health'], expected: false }
        ]
      },
      java: {
        starterCode: `import java.net.URI;

public class Solution {
    public static boolean isSafeUrl(String rawUrl) {
        // Chỉ cho phép https và chặn localhost / dải IP nội bộ
        return false;
    }
}`,
        solution: `import java.net.URI;

public class Solution {
    public static boolean isSafeUrl(String rawUrl) {
        try {
            URI u = URI.create(rawUrl);
            if (!"https".equalsIgnoreCase(u.getScheme())) return false;
            String h = u.getHost();
            if (h == null) return false;
            h = h.toLowerCase();
            if (h.equals("localhost") || h.equals("::1")) return false;
            if (h.startsWith("127.") || h.startsWith("10.") || h.startsWith("192.168.") || h.startsWith("169.254.")) {
                return false;
            }
            if (h.matches("^172\\\\.(1[6-9]|2\\\\d|3[0-1])\\\\..*")) return false;
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'https', label: 'Kiểm tra giao thức https' },
            { pattern: 'localhost', label: 'Chặn localhost' },
            { pattern: '169.254', label: 'Chặn dải link-local / IMDS' },
            { pattern: '192.168', label: 'Chặn dải private 192.168' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SolutionTest {
    @Test
    void testSsrfValidator() {
        assertTrue(Solution.isSafeUrl("https://cdn.example.com/a.png"));
        assertFalse(Solution.isSafeUrl("http://cdn.example.com/a.png"));
        assertFalse(Solution.isSafeUrl("https://169.254.169.254/latest"));
        assertFalse(Solution.isSafeUrl("https://localhost/admin"));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận với DNS Rebinding và HTTP Redirect khi chống SSRF',
      body: 'Kiểm tra chuỗi URL thôi là chưa đủ nếu kẻ tấn công dùng tên miền trỏ về 127.0.0.1 hoặc trả về HTTP 302 Redirect sang IP nội bộ. Cần kiểm tra IP sau khi phân giải DNS và tắt auto-redirect.'
    },
    {
      type: 'tip',
      icon: '💡',
      title: 'Ưu tiên JSON thay vì Binary Serialization',
      body: 'Hầu hết lỗ hổng RCE nghiêm trọng trong Java/Python xuất phát từ việc deserialize dữ liệu nhị phân. Dùng JSON với schema validation giúp loại bỏ hoàn toàn lớp tấn công này.'
    }
  ],
  quiz: [
    {
      q: 'Vì sao IMDSv2 giúp giảm thiểu rủi ro từ lỗ hổng SSRF trên AWS?',
      options: [
        'Vì IMDSv2 mã hóa toàn bộ ổ cứng',
        'Vì IMDSv2 yêu cầu một HTTP PUT request kèm header đặc biệt để lấy token trước khi đọc metadata',
        'Vì IMDSv2 tắt hoàn toàn mạng internet',
        'Vì IMDSv2 chỉ chạy trên trình duyệt Chrome'
      ],
      answer: 1,
      explain: 'SSRF thông thường chỉ thực hiện được GET request đơn giản, không thể gửi PUT kèm custom header X-aws-ec2-metadata-token-ttl-seconds.'
    },
    {
      q: 'Thuộc tính cookie nào giúp ngăn trình duyệt gửi cookie kèm theo các request cross-site POST độc hại?',
      options: ['Max-Age', 'SameSite=Lax hoặc SameSite=Strict', 'Domain=*', 'Path=/'],
      answer: 1,
      explain: 'SameSite=Lax/Strict ngăn trình duyệt đính kèm cookie trong các request POST từ site bên thứ ba (chống CSRF).'
    },
    {
      q: 'Trong Nonce-Based CSP, trình duyệt chỉ thực thi thẻ <script> khi nào?',
      options: [
        'Khi script nằm trong thẻ <div>',
        'Khi thuộc tính nonce của thẻ <script> khớp với giá trị nonce trong header Content-Security-Policy',
        'Khi script được viết bằng TypeScript',
        'Khi trang web dùng giao thức HTTP'
      ],
      answer: 1,
      explain: 'Nonce ngẫu nhiên theo từng request khiến script do kẻ tấn công chèn vào (không biết nonce) bị trình duyệt chặn thực thi.'
    },
    {
      q: 'Header nào chống lại tấn công Clickjacking (nhúng trang web vào iframe ẩn)?',
      options: [
        'X-Content-Type-Options: nosniff',
        'CSP frame-ancestors hoặc X-Frame-Options',
        'Accept-Encoding: gzip',
        'Cache-Control: no-store'
      ],
      answer: 1,
      explain: 'frame-ancestors trong CSP (hoặc X-Frame-Options: DENY/SAMEORIGIN) kiểm soát trang nào được phép nhúng ứng dụng vào iframe.'
    },
    {
      q: 'Cách an toàn nhất để xử lý dữ liệu truyền giữa các service mà không lo RCE từ Insecure Deserialization là gì?',
      options: [
        'Dùng Java ObjectInputStream không lọc',
        'Dùng Python pickle cho mọi API công khai',
        'Dùng định dạng dữ liệu thuần như JSON kèm kiểm tra schema',
        'Nén dữ liệu bằng GZIP trước khi deserialize'
      ],
      answer: 2,
      explain: 'JSON chỉ biểu diễn dữ liệu thuần, không khởi tạo class tùy ý hay kích hoạt gadget chain như binary serialization.'
    }
  ]
};
