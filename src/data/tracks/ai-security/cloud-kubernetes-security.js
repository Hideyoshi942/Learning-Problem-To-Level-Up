export default {
  slug: 'cloud-kubernetes-security',
  order: 13,
  title: 'Cloud & Kubernetes Security',
  emoji: '☸️',
  description: 'Bảo mật hạ tầng Cloud & Kubernetes: IAM Least Privilege & Workload Identity (IRSA), Container Hardening, Pod Security Standards & Kyverno, Default-Deny NetworkPolicy, Image Signing (Cosign) và eBPF Runtime Detection.',
  project: 'Thiết kế cụm Kubernetes đạt chuẩn bảo mật Production với Zero-Trust Network và Supply Chain Security',
  problems: [
    'Pod bị chiếm quyền điều khiển có thể leo thang đặc quyền ra node host vì chạy bằng root và thiếu SecurityContext.',
    'Mọi Pod trong cluster mặc định nói chuyện tự do với nhau, tạo điều kiện cho lateral movement.',
    'Static AWS/GCP keys lưu trong Kubernetes Secret có nguy cơ bị rò rỉ.'
  ],
  concepts: [
    {
      name: 'IAM Least Privilege & Workload Identity',
      icon: '🔑',
      explain: 'Thay vì lưu IAM Access Key tĩnh trong Secret, Workload Identity (IRSA trên AWS, Workload Identity trên GKE) ánh xạ trực tiếp Kubernetes ServiceAccount tới một IAM Role có quyền tối thiểu qua OIDC.',
      tip: 'Mỗi microservice phải có một ServiceAccount và IAM Role riêng, chỉ cấp quyền đọc/ghi đúng resource cần thiết.',
      example: 'ServiceAccount "order-svc" chỉ được phép s3:GetObject trên bucket "orders-prod".'
    },
    {
      name: 'Container Hardening',
      icon: '📦',
      explain: 'Thu nhỏ bề mặt tấn công của container bằng base image tối giản (Distroless/Alpine), chạy dưới user non-root (runAsNonRoot: true), hệ thống file chỉ đọc (readOnlyRootFilesystem: true) và xóa toàn bộ Linux capabilities (drop: ["ALL"]).',
      tip: 'Cài đặt allowPrivilegeEscalation: false để ngăn tiến trình con xin thêm quyền qua setuid.',
      example: 'Distroless image không có shell (/bin/sh) hay curl, khiến kẻ tấn công rất khó chạy payload sau khi xâm nhập.'
    },
    {
      name: 'Pod Security Standards & OPA/Kyverno',
      icon: '📋',
      explain: 'Kubernetes Pod Security Standards (PSS) định nghĩa 3 mức: Privileged, Baseline, Restricted. Policy engine như Kyverno hoặc OPA Gatekeeper tự động từ chối các YAML vi phạm trước khi deploy vào cluster.',
      tip: 'Bật chế độ enforce: restricted trên các namespace production để bắt buộc non-root và drop ALL capabilities.',
      example: 'Kyverno policy chặn mọi Pod không khai báo resource limits hoặc dùng tag :latest.'
    },
    {
      name: 'Default-Deny NetworkPolicy',
      icon: '🕸️',
      explain: 'Mặc định trong Kubernetes, mọi Pod đều có thể kết nối tới nhau. Áp dụng NetworkPolicy Default-Deny (chặn tất cả Ingress/Egress) rồi mở dần theo nguyên tắc whitelist (chỉ cho phép luồng cần thiết).',
      tip: 'Đừng quên mở Egress tới kube-dns (port 53 UDP/TCP) khi bật Default-Deny Egress, nếu không Pod sẽ không phân giải được tên miền.',
      example: 'Chỉ cho phép Pod "api-gateway" kết nối tới Pod "auth-service" ở port 8080.'
    },
    {
      name: 'Image Signing & Digest Pinning',
      icon: '✍️',
      explain: 'Ký container image bằng Cosign (Sigstore) trong CI/CD và xác minh chữ ký bằng Admission Controller trước khi chạy. Luôn pin image theo SHA-256 digest thay vì tag :latest có thể bị ghi đè.',
      tip: 'Kết hợp quét lỗ hổng CVE (Trivy/Grype) và chặn deploy nếu phát hiện lỗ hổng Critical chưa vá.',
      example: 'image: ghcr.io/org/app@sha256:9f86d081884c7d659a2feaa0c55ad015...'
    },
    {
      name: 'Runtime eBPF Detection (Falco/Tetragon)',
      icon: '👁️',
      explain: 'Các công cụ dùng eBPF ở tầng Linux kernel (như Falco, Tetragon) giám sát syscall theo thời gian thực để phát hiện hành vi bất thường: mở shell trong container, đọc /etc/shadow, hoặc kết nối IP lạ.',
      tip: 'Tích hợp cảnh báo Falco với SIEM/Slack và có thể cấu hình Tetragon tự động kill tiến trình vi phạm.',
      example: 'Cảnh báo tức thì khi tiến trình trong container gọi execve("/bin/bash").'
    }
  ],
  demos: [
    {
      title: 'Java: Bộ kiểm tra Pod SecurityContext',
      language: 'java',
      code: `import java.util.*;

public class K8sSecurityAuditDemo {
    record SecurityContext(boolean runAsNonRoot, boolean readOnlyRootFs, boolean allowPrivilegeEscalation, List<String> dropCaps) {}

    static List<String> audit(SecurityContext ctx) {
        List<String> issues = new ArrayList<>();
        if (!ctx.runAsNonRoot()) issues.add("Must set runAsNonRoot=true");
        if (!ctx.readOnlyRootFs()) issues.add("Must set readOnlyRootFilesystem=true");
        if (ctx.allowPrivilegeEscalation()) issues.add("Must set allowPrivilegeEscalation=false");
        if (!ctx.dropCaps().contains("ALL")) issues.add("Must drop ALL capabilities");
        return issues;
    }

    public static void main(String[] args) {
        var weak = new SecurityContext(false, true, true, List.of("NET_RAW"));
        System.out.println("Findings: " + audit(weak));
    }
}`
    },
    {
      title: 'JavaScript: Kiểm tra tuân thủ Pod Security Restricted',
      language: 'javascript',
      code: `function auditPodSecurity(podSpec) {
  const findings = [];
  const ctx = podSpec.securityContext || {};
  if (ctx.runAsNonRoot !== true) findings.push('MISSING_NON_ROOT');
  if (ctx.readOnlyRootFilesystem !== true) findings.push('WRITABLE_ROOT_FS');
  if (ctx.allowPrivilegeEscalation !== false) findings.push('PRIVILEGE_ESCALATION_ALLOWED');
  const dropped = (ctx.capabilities && ctx.capabilities.drop) || [];
  if (!dropped.includes('ALL')) findings.push('CAPS_NOT_DROPPED');
  return findings;
}

console.log(auditPodSecurity({
  securityContext: { runAsNonRoot: true, readOnlyRootFilesystem: false, allowPrivilegeEscalation: false, capabilities: { drop: ['ALL'] } }
}));`
    }
  ],
  codingChallenges: [
    {
      id: 'k8s-pod-security-audit',
      title: 'Kiểm tra tuân thủ Kubernetes Pod Security (Restricted)',
      difficulty: 'Easy',
      description: 'Viết hàm auditPod(ctx) kiểm tra object securityContext gồm 4 tiêu chí: runAsNonRoot === true, readOnlyRootFilesystem === true, allowPrivilegeEscalation === false, và capabilities.drop chứa "ALL". Trả về mảng các mã lỗi tương ứng theo thứ tự: ["NON_ROOT", "READ_ONLY_FS", "NO_PRIV_ESC", "DROP_ALL_CAPS"] (chỉ gồm các mục vi phạm).',
      javascript: {
        starterCode: `function auditPod(ctx) {
  // Kiểm tra 4 tiêu chí bảo mật của Pod securityContext
  return [];
}`,
        solution: `function auditPod(ctx) {
  const issues = [];
  const c = ctx || {};
  if (c.runAsNonRoot !== true) issues.push('NON_ROOT');
  if (c.readOnlyRootFilesystem !== true) issues.push('READ_ONLY_FS');
  if (c.allowPrivilegeEscalation !== false) issues.push('NO_PRIV_ESC');
  const drop = (c.capabilities && c.capabilities.drop) || [];
  if (!drop.includes('ALL')) issues.push('DROP_ALL_CAPS');
  return issues;
}`,
        testCases: [
          {
            input: [{ runAsNonRoot: true, readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, capabilities: { drop: ['ALL'] } }],
            expected: []
          },
          {
            input: [{ runAsNonRoot: false, readOnlyRootFilesystem: true, allowPrivilegeEscalation: true, capabilities: { drop: [] } }],
            expected: ['NON_ROOT', 'NO_PRIV_ESC', 'DROP_ALL_CAPS']
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class Solution {
    public record PodContext(boolean runAsNonRoot, boolean readOnlyRootFilesystem,
                             boolean allowPrivilegeEscalation, List<String> dropCaps) {}

    public static List<String> auditPod(PodContext ctx) {
        // Trả về danh sách mã lỗi vi phạm: NON_ROOT, READ_ONLY_FS, NO_PRIV_ESC, DROP_ALL_CAPS
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class Solution {
    public record PodContext(boolean runAsNonRoot, boolean readOnlyRootFilesystem,
                             boolean allowPrivilegeEscalation, List<String> dropCaps) {}

    public static List<String> auditPod(PodContext ctx) {
        List<String> issues = new ArrayList<>();
        if (!ctx.runAsNonRoot()) issues.add("NON_ROOT");
        if (!ctx.readOnlyRootFilesystem()) issues.add("READ_ONLY_FS");
        if (ctx.allowPrivilegeEscalation()) issues.add("NO_PRIV_ESC");
        if (ctx.dropCaps() == null || !ctx.dropCaps().contains("ALL")) issues.add("DROP_ALL_CAPS");
        return issues;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'runAsNonRoot', label: 'Kiểm tra runAsNonRoot' },
            { pattern: 'readOnlyRootFilesystem', label: 'Kiểm tra readOnlyRootFilesystem' },
            { pattern: 'allowPrivilegeEscalation', label: 'Kiểm tra allowPrivilegeEscalation' },
            { pattern: 'DROP_ALL_CAPS', label: 'Kiểm tra drop ALL capabilities' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class SolutionTest {
    @Test
    void testAuditPod() {
        var ok = new Solution.PodContext(true, true, false, List.of("ALL"));
        assertTrue(Solution.auditPod(ok).isEmpty());
        var bad = new Solution.PodContext(false, true, true, List.of());
        assertEquals(List.of("NON_ROOT", "NO_PRIV_ESC", "DROP_ALL_CAPS"), Solution.auditPod(bad));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Không lưu IAM Access Key dài hạn trong Kubernetes Secret',
      body: 'Kubernetes Secret mặc định chỉ mã hóa Base64. Hãy dùng Workload Identity (IRSA/GKE WI) để cấp token ngắn hạn tự động xoay vòng.'
    },
    {
      type: 'tip',
      icon: '💡',
      title: 'Dùng emptyDir cho thư mục ghi tạm khi bật readOnlyRootFilesystem',
      body: 'Nếu ứng dụng cần ghi file tạm (như /tmp), hãy mount một volume emptyDir vào /tmp thay vì tắt readOnlyRootFilesystem.'
    }
  ],
  quiz: [
    {
      q: 'Ưu điểm chính của Workload Identity (như AWS IRSA) so với việc lưu IAM Access Key trong Kubernetes Secret là gì?',
      options: [
        'Không cần cấu hình IAM Role nữa',
        'Cấp credential ngắn hạn tự động xoay vòng theo ServiceAccount, loại bỏ static secret',
        'Giúp container chạy nhanh hơn gấp đôi',
        'Cho phép mọi Pod dùng chung quyền Admin'
      ],
      answer: 1,
      explain: 'Workload Identity dùng OIDC token để đổi lấy temporary credentials, giảm thiểu rủi ro lộ key dài hạn.'
    },
    {
      q: 'Vì sao nên dùng Distroless image cho môi trường production?',
      options: [
        'Vì Distroless có sẵn trình duyệt Chrome',
        'Vì loại bỏ shell, package manager và công cụ thừa, giảm bề mặt tấn công và số lượng CVE',
        'Vì Distroless tự động sửa lỗi code Java',
        'Vì không cần viết Dockerfile'
      ],
      answer: 1,
      explain: 'Distroless chỉ chứa ứng dụng và runtime tối thiểu, không có /bin/sh hay curl để kẻ tấn công lợi dụng.'
    },
    {
      q: 'Khi áp dụng NetworkPolicy Default-Deny Egress trong Kubernetes, lưu lượng nào thường bị quên mở dẫn đến lỗi kết nối tên miền?',
      options: ['SSH port 22', 'DNS port 53 tới kube-dns/CoreDNS', 'FTP port 21', 'SMTP port 25'],
      answer: 1,
      explain: 'Nếu chặn toàn bộ Egress mà không mở port 53 UDP/TCP tới kube-dns, Pod sẽ không phân giải được tên miền.'
    },
    {
      q: 'Công cụ nào giúp ký container image và xác minh tính toàn vẹn trước khi deploy?',
      options: ['Cosign (Sigstore)', 'kubectl logs', 'helm template', 'docker ps'],
      answer: 0,
      explain: 'Cosign ký và xác minh chữ ký số cho container image, kết hợp Admission Controller để chặn image chưa ký.'
    },
    {
      q: 'Falco và Tetragon sử dụng công nghệ nào để phát hiện hành vi bất thường ở tầng Linux kernel?',
      options: ['HTML5 Canvas', 'eBPF', 'GraphQL', 'OAuth 2.0'],
      answer: 1,
      explain: 'eBPF cho phép giám sát syscall và sự kiện kernel an toàn với chi phí hiệu năng rất thấp.'
    }
  ]
};
