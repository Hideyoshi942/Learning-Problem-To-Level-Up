export default {
  slug: 'multi-tenant-saas-architecture',
  order: 7,
  emoji: '🏢',
  title: 'Multi-Tenant SaaS Architecture',
  description: 'Thiết kế hệ thống SaaS đa khách hàng: mô hình Silo vs Bridge vs Pool, PostgreSQL Row-Level Security (RLS), chống Noisy Neighbor, và cô lập Cache/Rate-Limit theo Tenant.',
  project: 'Xây dựng nền tảng B2B SaaS CRM hỗ trợ cả khách hàng SME (Pool) và Enterprise (Silo/Bridge) với cam kết không bao giờ rò rỉ dữ liệu chéo giữa các Tenant.',
  problems: [
    'Lập trình viên quên thêm `WHERE tenant_id = ?` trong 1 câu query làm khách hàng A xem được dữ liệu của khách hàng B.',
    'Một tenant lớn chạy import 1 triệu dòng dữ liệu chiếm hết CPU/DB connections khiến toàn bộ các tenant khác bị treo (Noisy Neighbor).',
    'Cache key hoặc Rate Limit dùng chung toàn hệ thống khiến tenant này làm cạn quota của tenant kia.'
  ],
  concepts: [
    {
      name: 'Silo vs Bridge vs Pool Isolation Models',
      icon: '🏘️',
      explain: 'Silo: mỗi tenant 1 DB/hạ tầng riêng (bảo mật cao, đắt). Bridge: chung DB instance nhưng tách schema riêng. Pool: chung DB và chung bảng, phân biệt bằng cột `tenant_id` (tối ưu chi phí, dễ scale).',
      tip: 'Dùng mô hình Hybrid: Pool cho gói Free/Pro để tối ưu chi phí, và Silo/Bridge cho Enterprise có yêu cầu compliance (HIPAA/SOC2) hoặc data residency.',
      example: '95% SME dùng Pool trên cluster chung; 5% khách hàng ngân hàng dùng Silo DB riêng.'
    },
    {
      name: 'PostgreSQL Row-Level Security (RLS)',
      icon: '🛡️',
      explain: 'Cơ chế bảo vệ ở tầng Database: tự động ép điều kiện lọc `tenant_id = current_setting(\'app.current_tenant\')` cho mọi câu lệnh SELECT/INSERT/UPDATE/DELETE.',
      tip: 'Luôn dùng `FORCE ROW LEVEL SECURITY` và kết nối bằng user không phải superuser/table-owner, nếu không RLS sẽ bị bypass.',
      example: 'SET LOCAL app.current_tenant = \'tenant_acme\'; trong mỗi transaction giúp không bao giờ quên WHERE tenant_id.'
    },
    {
      name: 'Noisy Neighbor Mitigation',
      icon: '🔊',
      explain: 'Ngăn 1 tenant tiêu thụ quá mức tài nguyên chung (CPU, DB connections, Queue workers) làm ảnh hưởng đến các tenant khác.',
      tip: 'Áp dụng Per-Tenant Rate Limiting (Token Bucket), Separate Queue/Fair-Scheduling (Shuffle Sharding) và Statement Timeout ở DB.',
      example: 'Giới hạn mỗi tenant tối đa 100 req/s và 10 concurrent background jobs; job nặng đẩy sang Dedicated Worker Pool.'
    },
    {
      name: 'Tenant-Scoped Caching & Keys',
      icon: '🔑',
      explain: 'Mọi cache key (Redis, CDN) và file path (S3) bắt buộc phải có tiền tố `tenant:{tenantId}:...` để tránh cache poisoning hoặc lộ dữ liệu.',
      tip: 'Xây dựng wrapper CacheClient tự động inject `tenantId` từ RequestContext thay vì để dev tự nối chuỗi thủ công.',
      example: 'Key chuẩn: `t:acme:user:42:profile` thay vì `user:42:profile`.'
    },
    {
      name: 'Tenant Context Propagation',
      icon: '🧬',
      explain: 'Xác định `tenantId` từ JWT/Subdomain ở API Gateway, truyền xuyên suốt qua AsyncLocalStorage/ThreadLocal, HTTP headers nội bộ và Kafka message headers.',
      tip: 'Không bao giờ tin `tenant_id` gửi từ body/query param của client; luôn trích xuất từ verified JWT claim hoặc mTLS cert.',
      example: 'JWT claim `org_id` -> Middleware gán vào Context -> DB interceptor tự chạy `SET LOCAL`.'
    }
  ],
  diagram: {
    title: 'Multi-Tenant Request Flow với RLS & Tenant-Scoped Cache',
    nodes: [
      { id: 'client', label: 'Tenant Client', desc: 'acme.app.com + JWT (org_id)', layer: 'edge' },
      { id: 'gw', label: 'API Gateway', desc: 'Verify JWT & Per-Tenant Rate Limit', layer: 'edge' },
      { id: 'app', label: 'SaaS Service', desc: 'Extract TenantContext', layer: 'app' },
      { id: 'redis', label: 'Redis Cache', desc: 'Key prefix: t:{tenantId}:*', layer: 'async' },
      { id: 'db', label: 'PostgreSQL (RLS)', desc: 'SET LOCAL app.current_tenant', layer: 'data' }
    ],
    flows: [
      ['client', 'gw', 'HTTPS + Bearer JWT'],
      ['gw', 'app', 'Forward + X-Tenant-Id'],
      ['app', 'redis', 'Get t:acme:config'],
      ['app', 'db', 'Begin Tx -> SET LOCAL -> Query']
    ]
  },
  demos: [
    {
      title: 'Spring Boot TenantContext & Hibernate Filter',
      language: 'java',
      lang: 'java',
      code: `// Minh họa cách gắn TenantContext an toàn trong Java/Spring
public final class TenantContext {
    private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();

    public static void setTenantId(String tenantId) {
        if (tenantId == null || tenantId.isBlank()) {
            throw new IllegalArgumentException("Tenant ID must not be blank");
        }
        CURRENT.set(tenantId);
    }

    public static String getTenantId() { return CURRENT.get(); }
    public static void clear() { CURRENT.remove(); } // Bắt buộc clear trong finally!
}`
    },
    {
      title: 'Per-Tenant Token Bucket Rate Limiter (JS)',
      language: 'javascript',
      code: `class TenantRateLimiter {
  constructor(capacity = 5, refillPerSec = 1) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.buckets = new Map();
  }

  allow(tenantId, nowMs = Date.now()) {
    const b = this.buckets.get(tenantId) || { tokens: this.capacity, last: nowMs };
    const elapsed = (nowMs - b.last) / 1000;
    b.tokens = Math.min(this.capacity, b.tokens + elapsed * this.refillPerSec);
    b.last = nowMs;

    if (b.tokens < 1) {
      this.buckets.set(tenantId, b);
      return { allowed: false, remaining: 0 };
    }
    b.tokens -= 1;
    this.buckets.set(tenantId, b);
    return { allowed: true, remaining: Math.floor(b.tokens) };
  }
}

const limiter = new TenantRateLimiter(2, 1);
console.log('acme #1:', limiter.allow('acme', 1000));
console.log('acme #2:', limiter.allow('acme', 1000));
console.log('acme #3:', limiter.allow('acme', 1000)); // bị chặn
console.log('beta #1:', limiter.allow('beta', 1000)); // tenant khác không bị ảnh hưởng!`
    }
  ],
  codingChallenges: [
    {
      id: 'saas-tenant-guard',
      title: 'Tenant Access & Isolation Guard',
      difficulty: 'Medium',
      fnName: 'resolveTenantAccess',
      description: 'Viết hàm `resolveTenantAccess(jwtTenantId, resourceTenantId, userRole)` trả về `"ALLOW"` nếu `jwtTenantId === resourceTenantId`, hoặc `"ALLOW_SUPPORT"` nếu `userRole === "PLATFORM_SUPPORT"`, ngược lại trả về `"DENY"`.',
      starterCode: `function resolveTenantAccess(jwtTenantId, resourceTenantId, userRole) {\n  // Your code here\n}`,
      java: {
        starterCode: `public class Solution {\n    public static String resolveTenantAccess(String jwtTenantId, String resourceTenantId, String userRole) {\n        return "DENY";\n    }\n}`,
        solution: `public class Solution {\n    public static String resolveTenantAccess(String jwtTenantId, String resourceTenantId, String userRole) {\n        if (jwtTenantId == null || jwtTenantId.isBlank() || resourceTenantId == null || resourceTenantId.isBlank()) return "DENY";\n        if (jwtTenantId.equals(resourceTenantId)) return "ALLOW";\n        if ("PLATFORM_SUPPORT".equals(userRole)) return "ALLOW_SUPPORT";\n        return "DENY";\n    }\n}`,
        checks: {
          mustContain: [
            { pattern: 'equals\\(', label: 'So sánh String bằng .equals() an toàn null' },
            { pattern: 'PLATFORM_SUPPORT', label: 'Xử lý quyền PLATFORM_SUPPORT' },
          ],
        },
      },
      testCases: [
        { name: 'Same tenant', args: ['t1', 't1', 'MEMBER'], expected: 'ALLOW' },
        { name: 'Cross tenant', args: ['t1', 't2', 'ADMIN'], expected: 'DENY' },
        { name: 'Platform support', args: ['platform', 't2', 'PLATFORM_SUPPORT'], expected: 'ALLOW_SUPPORT' },
        { name: 'Empty tenant', args: ['', 't1', 'MEMBER'], expected: 'DENY' }
      ],
      solution: `function resolveTenantAccess(jwtTenantId, resourceTenantId, userRole) {\n  if (!jwtTenantId || !resourceTenantId) return 'DENY';\n  if (jwtTenantId === resourceTenantId) return 'ALLOW';\n  if (userRole === 'PLATFORM_SUPPORT') return 'ALLOW_SUPPORT';\n  return 'DENY';\n}`
    }
  ],
  caseStudy: {
    title: 'Chuyển đổi từ Single-Tenant sang Multi-Tenant SaaS',
    scenario: 'Công ty bạn đang có 20 khách hàng, mỗi khách hàng chạy 1 Docker container + 1 PostgreSQL riêng (Silo). Chi phí cloud đang tăng vọt và mỗi lần deploy mất 2 tiếng. Bạn cần thiết kế lộ trình chuyển sang Pool/Hybrid.',
    questions: [
      'Những bước nào cần làm để gộp dữ liệu về Pool model mà không bị trùng Primary Key?',
      'Làm sao đảm bảo an toàn tuyệt đối khi dùng chung bảng?',
      'Nếu có 2 khách hàng Enterprise nhất quyết đòi giữ DB riêng vì luật bảo mật, bạn xử lý thế nào?'
    ],
    answer: '1. Chuẩn hóa PK sang UUID/ULID hoặc composite key `(tenant_id, id)`, thêm cột `tenant_id` vào mọi bảng. 2. Bật PostgreSQL Row-Level Security (RLS) + `SET LOCAL app.current_tenant` ở connection pooler/middleware, đồng thời prefix toàn bộ Redis/S3 keys. 3. Áp dụng mô hình Hybrid (Tenant Routing): dùng TenantCatalog map `tenantId -> connectionString` để 18 khách SME trỏ về Pool DB, 2 khách Enterprise trỏ về Silo DB.'
  },
  quiz: [
    {
      q: 'Mô hình Multi-Tenant nào có chi phí hạ tầng thấp nhất và dễ vận hành nhất cho hàng nghìn khách hàng SME?',
      options: [
        'Silo Model (mỗi tenant 1 DB & cluster riêng)',
        'Pool Model (dùng chung DB, chung bảng, phân tách bằng tenant_id)',
        'On-premise Model',
        'Air-gapped Model'
      ],
      answer: 1,
      explain: 'Pool Model chia sẻ tối đa tài nguyên compute và storage, giúp tối ưu chi phí và đơn giản hóa việc deploy/migration.'
    },
    {
      q: 'Điều gì xảy ra nếu ứng dụng kết nối PostgreSQL bằng user là `postgres` (superuser) khi đã bật Row-Level Security (RLS)?',
      options: [
        'RLS vẫn chặn bình thường',
        'PostgreSQL báo lỗi syntax',
        'Superuser tự động bypass toàn bộ RLS policies',
        'RLS sẽ khóa toàn bộ bảng'
      ],
      answer: 2,
      explain: 'Superuser và table owner (nếu không có FORCE ROW LEVEL SECURITY) sẽ bỏ qua RLS. Luôn dùng application role riêng không có quyền superuser.'
    },
    {
      q: 'Biện pháp nào hiệu quả nhất để chống Noisy Neighbor ở tầng Background Job Queue?',
      options: [
        'Tăng kích thước RAM của Redis lên gấp đôi',
        'Dùng chung 1 FIFO queue cho tất cả tenant',
        'Áp dụng Per-Tenant Fair Queuing / Shuffle Sharding và giới hạn concurrency theo tenant',
        'Tắt toàn bộ background jobs'
      ],
      answer: 2,
      explain: 'Fair queuing hoặc tách queue theo tier/shard giúp 1 tenant đẩy 100,000 jobs không làm tắc nghẽn job của các tenant khác.'
    },
    {
      q: 'Trong hệ thống Multi-Tenant, `tenant_id` nên được lấy từ đâu khi xử lý API request?',
      options: [
        'Từ query parameter `?tenant_id=...`',
        'Từ JSON request body',
        'Từ verified JWT token claim hoặc mTLS certificate ở tầng Gateway/Middleware',
        'Từ cookie không ký (unsigned cookie)'
      ],
      answer: 2,
      explain: 'Không bao giờ tin dữ liệu client tự truyền lên; `tenant_id` phải được xác thực từ JWT signature hoặc chứng chỉ.'
    }
  ]
};
