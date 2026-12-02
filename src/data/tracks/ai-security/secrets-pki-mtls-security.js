export default {
  slug: 'secrets-pki-mtls-security',
  order: 11,
  title: 'Secrets, PKI, mTLS & Zero-Downtime Rotation',
  emoji: '🔐',
  description: 'TLS 1.3 & X.509 lifecycle (Cert-Manager), Mutual TLS (mTLS), Envelope Encryption (DEK+KEK), Dynamic DB Secrets (Vault), Dual-Key JWKS rotation & Secret Scanning.',
  project: 'Thiết kế hệ thống bảo mật Zero-Trust với mTLS, Vault và xoay vòng khóa không gián đoạn',
  problems: [
    'Chứng chỉ SSL/TLS hết hạn đột ngột lúc nửa đêm làm toàn bộ API gateway ngừng hoạt động.',
    'Xoay vòng (rotate) JWT signing key làm hàng trăm nghìn user đang đăng nhập bị văng ra (401 Unauthorized) cùng lúc.',
    'Mật khẩu database dùng chung, lưu cứng trong biến môi trường và không bao giờ đổi suốt nhiều năm.'
  ],
  concepts: [
    {
      name: 'TLS 1.3 Handshake & X.509 Lifecycle (Cert-Manager)',
      icon: '📜',
      explain: 'TLS 1.3 rút gọn handshake xuống còn 1-RTT (hoặc 0-RTT), loại bỏ các cipher yếu (RSA key exchange, SHA-1, CBC) và bắt buộc Forward Secrecy (ECDHE). Trong Kubernetes, Cert-Manager tự động cấp phát và gia hạn (renew) chứng chỉ X.509 trước khi hết hạn qua ACME (Let\'s Encrypt) hoặc Vault PKI.',
      tip: 'Đặt thời hạn chứng chỉ ngắn (short-lived, ví dụ 24h-90 ngày) kết hợp tự động gia hạn để giảm thiểu rủi ro nếu private key bị lộ.',
      example: 'renewBefore: 720h # Tự động gia hạn trước khi hết hạn 30 ngày'
    },
    {
      name: 'Mutual TLS (mTLS) Service-to-Service Auth',
      icon: '🤝',
      explain: 'Khác với TLS thông thường (chỉ client xác thực server), mTLS yêu cầu cả hai phía đều xuất trình chứng chỉ X.509 hợp lệ để xác thực danh tính lẫn nhau. Thường được triển khai tự động ở tầng Service Mesh (Istio, Linkerd) hoặc Spring Boot SSL Bundles.',
      tip: 'mTLS giúp đạt chuẩn Zero-Trust network: ngay cả khi kẻ tấn công lọt vào mạng nội bộ, chúng vẫn không thể giả mạo service gọi API.',
      example: 'server.ssl.client-auth=need # Bắt buộc client gửi certificate'
    },
    {
      name: 'Envelope Encryption (DEK + KEK via KMS)',
      icon: '✉️',
      explain: 'Thay vì gửi toàn bộ dữ liệu lớn lên KMS để mã hóa, ứng dụng tạo một khóa dữ liệu cục bộ (DEK — Data Encryption Key) để mã hóa dữ liệu nhanh bằng AES-256-GCM, sau đó dùng khóa chủ trên KMS/Vault (KEK — Key Encryption Key) để mã hóa DEK và lưu DEK đã mã hóa cạnh dữ liệu.',
      tip: 'KEK không bao giờ rời khỏi KMS; khi cần xoay vòng KEK, bạn chỉ cần re-wrap DEK mà không phải giải mã lại toàn bộ dữ liệu.',
      example: 'EncryptedPayload = { ciphertext: AES_GCM(data, DEK), encryptedDek: KMS_Encrypt(DEK, KEK) }'
    },
    {
      name: 'Dynamic Short-Lived DB Credentials (Vault)',
      icon: '⏳',
      explain: 'HashiCorp Vault Database Secrets Engine tạo user/password database động (on-demand) với thời gian sống ngắn (TTL, ví dụ 1 giờ) cho từng instance ứng dụng. Khi hết hạn hoặc bị thu hồi, Vault tự động xóa user đó khỏi database.',
      tip: 'Dynamic secrets loại bỏ hoàn toàn việc dùng chung mật khẩu tĩnh và giúp audit chính xác instance nào đã truy cập DB.',
      example: 'vault read database/creds/readonly-role -> trả về username/password có TTL 1h'
    },
    {
      name: 'Zero-Downtime Key & JWT Rotation (Dual-Key / JWKS kid)',
      icon: '🔄',
      explain: 'Để xoay vòng khóa ký JWT mà không làm rớt user đang hoạt động: (1) Thêm khóa mới vào JWKS endpoint với `kid` mới nhưng vẫn giữ khóa cũ; (2) Chờ cache JWKS hết hạn rồi mới chuyển sang ký token mới bằng khóa mới; (3) Chỉ xóa khóa cũ sau khi tất cả token ký bằng khóa cũ đã hết hạn (max TTL).',
      tip: 'Luôn gắn trường `kid` (Key ID) vào JWT header để service xác thực biết chính xác cần dùng public key nào trong JWKS.',
      example: 'JWKS: { keys: [ { kid: "key-2026-02", ... }, { kid: "key-2026-01", ... } ] }'
    },
    {
      name: 'Secret Scanning & Pre-Commit Guards',
      icon: '🕵️',
      explain: 'Ngăn chặn lộ API key, token, private key ngay từ máy lập trình viên bằng pre-commit hooks (gitleaks, trufflehog) và quét toàn bộ lịch sử commit trên CI/CD. Khi phát hiện secret bị lộ, việc xóa commit là chưa đủ — phải thu hồi (revoke) và xoay vòng ngay lập tức.',
      tip: 'Bật GitHub Push Protection để chặn push ngay tại thời điểm git push nếu phát hiện secret.',
      example: 'gitleaks detect --source . --verbose'
    }
  ],
  demos: [
    {
      title: 'Spring Boot SSL Bundles (mTLS) & JWKS Dual-Key Verification',
      language: 'java',
      code: `// application.yml:
// spring.ssl.bundle.pem.mtls-service.keystore.certificate=classpath:certs/service.crt
// spring.ssl.bundle.pem.mtls-service.keystore.private-key=classpath:certs/service.key
// spring.ssl.bundle.pem.mtls-service.truststore.certificate=classpath:certs/ca.crt

import java.util.Map;

public class JwksVerifier {
    private final Map<String, String> activePublicKeys = Map.of(
        "key-v2", "PUBLIC_KEY_V2", // khóa mới đang dùng để ký
        "key-v1", "PUBLIC_KEY_V1"  // khóa cũ giữ lại để verify token chưa hết hạn
    );

    public boolean canVerify(String kid) {
        return activePublicKeys.containsKey(kid);
    }
}`
    },
    {
      title: 'Zero-Downtime JWKS Key Rotation State Machine',
      language: 'javascript',
      code: `function rotateJwks(currentKeys, newKeyId, maxTokenTtlMs, nowMs) {
  const active = currentKeys.filter((k) => k.expiresAt > nowMs);
  active.unshift({ kid: newKeyId, status: 'SIGNING', expiresAt: nowMs + maxTokenTtlMs * 2 });
  return active.map((k, idx) => (idx === 0 ? k : { ...k, status: 'VERIFY_ONLY' }));
}

const initial = [{ kid: 'k1', status: 'SIGNING', expiresAt: 20000 }];
console.log(rotateJwks(initial, 'k2', 5000, 10000));`
    }
  ],
  codingChallenges: [
    {
      id: 'jwks-key-rotation',
      title: 'Zero-Downtime JWKS Key Rotation',
      task: 'Viết hàm getValidVerifyKeys(keys, nowMs) lọc ra danh sách các `kid` (string) còn hợp lệ để xác thực JWT tại thời điểm `nowMs`. Mỗi phần tử trong `keys` có dạng `{ kid: string, status: "SIGNING" | "VERIFY_ONLY" | "REVOKED", expiresAt: number }`. Một key hợp lệ để verify khi `status !== "REVOKED"` và `expiresAt > nowMs`. Trả về mảng các `kid` giữ nguyên thứ tự.',
      fnName: 'getValidVerifyKeys',
      starterCode: `function getValidVerifyKeys(keys, nowMs) {
  // TODO: Lọc các key không bị REVOKED và chưa hết hạn (expiresAt > nowMs)
  // Trả về mảng các kid
  return [];
}`,
      solution: `function getValidVerifyKeys(keys, nowMs) {
  return keys
    .filter((k) => k.status !== 'REVOKED' && k.expiresAt > nowMs)
    .map((k) => k.kid);
}`,
      hint: 'Dùng .filter() kiểm tra đồng thời k.status !== "REVOKED" và k.expiresAt > nowMs, sau đó .map(k => k.kid).',
      testCases: [
        {
          name: 'Giữ cả SIGNING và VERIFY_ONLY còn hạn',
          args: [
            [
              { kid: 'k2', status: 'SIGNING', expiresAt: 2000 },
              { kid: 'k1', status: 'VERIFY_ONLY', expiresAt: 1500 }
            ],
            1000
          ],
          expected: ['k2', 'k1']
        },
        {
          name: 'Loại bỏ key đã REVOKED và key hết hạn',
          args: [
            [
              { kid: 'k3', status: 'SIGNING', expiresAt: 3000 },
              { kid: 'k2', status: 'REVOKED', expiresAt: 3000 },
              { kid: 'k1', status: 'VERIFY_ONLY', expiresAt: 900 }
            ],
            1000
          ],
          expected: ['k3']
        },
        {
          name: 'Key đúng bằng thời điểm expiresAt được coi là hết hạn',
          args: [[{ kid: 'k1', status: 'VERIFY_ONLY', expiresAt: 1000 }], 1000],
          expected: []
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class JwksRotation {
    public record KeyEntry(String kid, String status, long expiresAt) {}

    public static List<String> getValidVerifyKeys(List<KeyEntry> keys, long nowMs) {
        // TODO: Return valid kids where status != REVOKED and expiresAt > nowMs
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class JwksRotation {
    public record KeyEntry(String kid, String status, long expiresAt) {}

    public static List<String> getValidVerifyKeys(List<KeyEntry> keys, long nowMs) {
        return keys.stream()
            .filter(k -> !"REVOKED".equals(k.status()) && k.expiresAt() > nowMs)
            .map(KeyEntry::kid)
            .toList();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'REVOKED', label: 'Loại bỏ key bị REVOKED' },
            { pattern: 'expiresAt', label: 'Kiểm tra thời hạn expiresAt' },
            { pattern: 'toList', label: 'Thu thập danh sách kid' }
          ]
        },
        junitTest: `@Test
void testGetValidVerifyKeys() {
    var keys = List.of(
        new JwksRotation.KeyEntry("k2", "SIGNING", 2000),
        new JwksRotation.KeyEntry("k1", "REVOKED", 2000)
    );
    assertEquals(List.of("k2"), JwksRotation.getValidVerifyKeys(keys, 1000));
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Thứ tự xoay vòng khóa JWKS',
      body: 'Luôn publish public key mới lên JWKS trước khi dùng private key mới để ký token, nếu không các service đang cache JWKS cũ sẽ từ chối token mới.'
    },
    {
      type: 'success',
      icon: '✅',
      title: 'Envelope Encryption tối ưu hiệu năng',
      body: 'Mã hóa dữ liệu lớn trực tiếp bằng KMS rất chậm và tốn phí API. Dùng DEK cục bộ + KEK trên KMS vừa nhanh vừa an toàn.'
    }
  ],
  quiz: [
    {
      q: 'Trong Envelope Encryption, vai trò của KEK (Key Encryption Key) là gì?',
      options: [
        'Mã hóa trực tiếp toàn bộ file video 10GB',
        'Mã hóa và giải mã DEK (Data Encryption Key) mà không rời khỏi KMS/Vault',
        'Thay thế chứng chỉ TLS 1.3',
        'Lưu trữ mật khẩu người dùng dạng plaintext'
      ],
      answer: 1,
      explain: 'KEK nằm an toàn trong KMS/Vault và chỉ dùng để bọc (wrap/encrypt) DEK.'
    },
    {
      q: 'Điểm khác biệt chính của Mutual TLS (mTLS) so với TLS một chiều thông thường là gì?',
      options: [
        'Không cần chứng chỉ X.509',
        'Cả client và server đều phải xuất trình và xác thực chứng chỉ của nhau',
        'Chỉ chạy được trên HTTP/1.1',
        'Không mã hóa dữ liệu truyền tải'
      ],
      answer: 1,
      explain: 'mTLS xác thực danh tính hai chiều, là nền tảng của kiến trúc Zero-Trust giữa các microservice.'
    },
    {
      q: 'Tại sao khi xoay vòng khóa ký JWT cần giữ lại public key cũ trong JWKS một khoảng thời gian?',
      options: [
        'Để tiết kiệm bộ nhớ RAM',
        'Để các JWT đã cấp trước đó (chưa hết hạn) vẫn được xác thực thành công',
        'Vì chuẩn JSON không cho phép xóa key',
        'Để tăng tốc độ database'
      ],
      answer: 1,
      explain: 'Nếu xóa ngay khóa cũ, toàn bộ user đang giữ token hợp lệ ký bằng khóa cũ sẽ bị lỗi 401.'
    },
    {
      q: 'Lợi ích lớn nhất của Vault Dynamic Database Secrets là gì?',
      options: [
        'Tạo mật khẩu giống nhau cho mọi môi trường',
        'Cấp tài khoản DB ngắn hạn theo từng instance và tự động thu hồi khi hết TTL',
        'Không cần cài đặt database',
        'Tăng tốc độ câu lệnh SQL'
      ],
      answer: 1,
      explain: 'Dynamic secrets giảm thiểu rủi ro lộ mật khẩu tĩnh và giúp truy vết chính xác theo từng instance.'
    },
    {
      q: 'Nếu phát hiện một API key đã bị commit lên Git repository public, hành động bắt buộc phải làm là gì?',
      options: [
        'Chỉ cần xóa file đó ở commit tiếp theo',
        'Thu hồi (revoke) và xoay vòng (rotate) API key đó ngay lập tức',
        'Đổi tên biến môi trường',
        'Tắt CI/CD pipeline'
      ],
      answer: 1,
      explain: 'Lịch sử Git vẫn lưu lại key cũ (và bot quét có thể đã lấy được); chỉ có revoke và tạo key mới mới đảm bảo an toàn.'
    }
  ]
};
