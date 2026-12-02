export default {
  slug: 'iac-terraform-gitops-devsecops',
  order: 11,
  title: 'IaC, Terraform, GitOps & DevSecOps',
  emoji: '🏗️',
  description: 'Terraform state & remote backends, drift detection, reusable modules, GitOps reconciliation (ArgoCD/Flux), DevSecOps supply chain & OIDC keyless CI/CD.',
  project: 'Xây dựng pipeline hạ tầng bất biến với Terraform, GitOps và bảo mật chuỗi cung ứng',
  problems: [
    'Kỹ sư sửa tay cấu hình trên AWS Console gây lệch (drift) so với code Terraform, lần apply sau ghi đè làm sập production.',
    'Lưu static AWS_ACCESS_KEY_ID trong GitHub Secrets bị rò rỉ hoặc quá hạn gây gián đoạn deploy.',
    'Deploy container image lên Kubernetes mà không quét lỗ hổng CVE hay kiểm chứng nguồn gốc (SBOM/SLSA).'
  ],
  concepts: [
    {
      name: 'Terraform Declarative State & Remote Backend',
      icon: '📦',
      explain: 'Terraform dùng file state (terraform.tfstate) để ánh xạ cấu hình HCL với tài nguyên thực tế trên cloud. Trong team, phải dùng Remote Backend (ví dụ S3 + DynamoDB locking hoặc S3 native lockfile) để lưu state tập trung, mã hóa at-rest và khóa đồng thời (state locking) tránh 2 người apply đè nhau.',
      tip: 'Không bao giờ commit file terraform.tfstate lên Git vì nó chứa cả thông tin nhạy cảm (passwords, keys) dạng plaintext.',
      example: 'backend "s3" { bucket = "tf-state-prod", key = "app/terraform.tfstate", encrypt = true, use_lockfile = true }'
    },
    {
      name: 'Drift Detection & Reconciliation',
      icon: '🧭',
      explain: 'Drift xảy ra khi tài nguyên thực tế bị thay đổi ngoài luồng IaC (sửa tay trên console, script nóng). Chạy terraform plan định kỳ trong CI (scheduled drift check) để phát hiện sai lệch giữa state/code và thực tế, từ đó quyết định import lại hoặc revert về trạng thái khai báo.',
      tip: 'Dùng terraform plan -detailed-exitcode: exit code 0 = không đổi, 1 = lỗi, 2 = phát hiện drift.',
      example: 'terraform plan -detailed-exitcode -no-color'
    },
    {
      name: 'Reusable Terraform Modules & Environment Promotion',
      icon: '🧩',
      explain: 'Đóng gói hạ tầng lặp lại (VPC, EKS, RDS) thành các Module chuẩn hóa có version (Git tag hoặc Terraform Registry). Thăng cấp môi trường (dev -> staging -> prod) bằng cách giữ nguyên module code và chỉ thay đổi biến đầu vào (tfvars) hoặc tag version.',
      tip: 'Tránh copy-paste thư mục Terraform giữa dev và prod; dùng chung module giúp đảm bảo cấu hình nhất quán.',
      example: 'module "rds" { source = "git::https://github.com/org/tf-modules.git//rds?ref=v1.4.0" }'
    },
    {
      name: 'GitOps Reconciliation Loop (ArgoCD / Flux)',
      icon: '🔄',
      explain: 'GitOps lấy Git làm Single Source of Truth cho cả hạ tầng và manifest ứng dụng. Thay vì CI đẩy (push) vào cluster, một agent bên trong cluster (ArgoCD/Flux) liên tục kéo (pull) trạng thái mong muốn từ Git và tự động đồng bộ (reconcile) nếu phát hiện sai lệch.',
      tip: 'Mô hình Pull-based giúp cluster không cần mở port hay cấp quyền admin ra ngoài cho CI runner.',
      example: 'syncPolicy: { automated: { prune: true, selfHeal: true } }'
    },
    {
      name: 'DevSecOps Supply Chain (SAST, Trivy, SBOM, SLSA)',
      icon: '🛡️',
      explain: 'Bảo vệ chuỗi cung ứng phần mềm qua nhiều lớp: SAST quét mã nguồn, Trivy quét lỗ hổng CVE trong container image và IaC, tạo SBOM (Software Bill of Materials) liệt kê toàn bộ thư viện phụ thuộc, và ký xác thực provenance theo chuẩn SLSA để chống giả mạo artifact.',
      tip: 'Chặn build ngay tại CI nếu phát hiện lỗ hổng CRITICAL/HIGH có bản vá (fixed version) trong container image.',
      example: 'trivy image --exit-code 1 --severity CRITICAL,HIGH myapp:1.0.0'
    },
    {
      name: 'OIDC Keyless CI/CD Authentication',
      icon: '🔑',
      explain: 'Thay vì lưu static IAM Access Key dài hạn trong GitHub/GitLab Secrets, CI runner dùng OpenID Connect (OIDC) để xin một JWT ngắn hạn từ nền tảng CI, sau đó đổi lấy temporary credentials từ AWS STS / GCP / Azure theo đúng repo, branch và environment.',
      tip: 'Giới hạn trust policy theo đúng repo và branch (ví dụ: repo:org/app:ref:refs/heads/main) để tránh PR từ fork lợi dụng.',
      example: 'permissions: { id-token: write, contents: read }'
    }
  ],
  demos: [
    {
      title: 'Terraform Remote Backend + GitHub Actions OIDC Workflow',
      language: 'java',
      code: `// minh họa cấu hình HCL & GitHub Actions OIDC (không dùng static AWS keys)
/*
terraform {
  backend "s3" {
    bucket       = "company-tf-state-prod"
    key          = "payments/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true
  }
}

# GitHub Actions OIDC step:
# permissions:
#   id-token: write
#   contents: read
# - uses: aws-actions/configure-aws-credentials@v4
#   with:
#     role-to-assume: arn:aws:iam::123456789012:role/github-oidc-terraform
#     aws-region: ap-southeast-1
*/
public class PipelinePolicy {
    public static boolean isDriftDetected(int terraformExitCode) {
        return terraformExitCode == 2;
    }
}`
    },
    {
      title: 'Drift Detector giữa Desired State (Git) và Live State (Cloud)',
      language: 'javascript',
      code: `function detectDrift(desired, actual) {
  const drifts = [];
  for (const key of Object.keys(desired)) {
    if (desired[key] !== actual[key]) {
      drifts.push({ field: key, desired: desired[key], actual: actual[key] });
    }
  }
  return { hasDrift: drifts.length > 0, drifts };
}

const desired = { instanceType: 't3.medium', minReplicas: 3, encrypted: true };
const actual = { instanceType: 't3.large', minReplicas: 3, encrypted: false };
console.log(detectDrift(desired, actual));`
    }
  ],
  codingChallenges: [
    {
      id: 'iac-drift-detector',
      title: 'IaC Drift Detector',
      task: 'Viết hàm detectDrift(desired, actual) so sánh 2 object phẳng đại diện cho cấu hình mong muốn (desired) và cấu hình thực tế (actual). Trả về object { hasDrift: boolean, changes: string[] }, trong đó changes là danh sách tên các key bị lệch giá trị hoặc bị thiếu ở actual, được sắp xếp theo thứ tự alphabet.',
      fnName: 'detectDrift',
      starterCode: `function detectDrift(desired, actual) {
  // TODO: So sánh từng key trong desired với actual
  // Trả về { hasDrift, changes } với changes đã sort
  return { hasDrift: false, changes: [] };
}`,
      solution: `function detectDrift(desired, actual) {
  const changes = Object.keys(desired)
    .filter((key) => desired[key] !== actual[key])
    .sort();
  return { hasDrift: changes.length > 0, changes };
}`,
      hint: 'Dùng Object.keys(desired).filter(...) để tìm các key có desired[key] !== actual[key], sau đó gọi .sort().',
      testCases: [
        {
          name: 'Không có drift',
          args: [{ replicas: 3, tier: 'prod' }, { replicas: 3, tier: 'prod' }],
          expected: { hasDrift: false, changes: [] }
        },
        {
          name: 'Phát hiện 2 trường bị lệch và sắp xếp alphabet',
          args: [{ tier: 'prod', encrypted: true, replicas: 3 }, { tier: 'dev', encrypted: false, replicas: 3 }],
          expected: { hasDrift: true, changes: ['encrypted', 'tier'] }
        },
        {
          name: 'Thiếu trường trong actual',
          args: [{ backup: true }, {}],
          expected: { hasDrift: true, changes: ['backup'] }
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class DriftDetector {
    public record DriftResult(boolean hasDrift, List<String> changes) {}

    public static DriftResult detectDrift(Map<String, String> desired, Map<String, String> actual) {
        // TODO: Compare desired and actual maps
        return new DriftResult(false, List.of());
    }
}`,
        solution: `import java.util.*;

public class DriftDetector {
    public record DriftResult(boolean hasDrift, List<String> changes) {}

    public static DriftResult detectDrift(Map<String, String> desired, Map<String, String> actual) {
        List<String> changes = new ArrayList<>();
        for (String key : desired.keySet()) {
            if (!Objects.equals(desired.get(key), actual.get(key))) {
                changes.add(key);
            }
        }
        Collections.sort(changes);
        return new DriftResult(!changes.isEmpty(), changes);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Objects.equals', label: 'So sánh giá trị an toàn với null' },
            { pattern: 'Collections.sort', label: 'Sắp xếp danh sách changes' },
            { pattern: 'DriftResult', label: 'Trả về DriftResult' }
          ]
        },
        junitTest: `@Test
void testDetectDrift() {
    var desired = Map.of("tier", "prod", "encrypted", "true");
    var actual = Map.of("tier", "dev", "encrypted", "false");
    var res = DriftDetector.detectDrift(desired, actual);
    assertTrue(res.hasDrift());
    assertEquals(List.of("encrypted", "tier"), res.changes());
}`
      }
    }
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Tuyệt đối không dùng Static Cloud Keys trong CI/CD',
      body: 'Static IAM keys không tự hết hạn và rất dễ bị rò rỉ qua log hoặc fork PR. Hãy chuyển sang OIDC để cấp token ngắn hạn tự động thu hồi.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'State Locking bảo vệ hạ tầng',
      body: 'Nếu hai pipeline chạy terraform apply cùng lúc mà không có state locking, file state sẽ bị hỏng (corrupt) hoặc tạo trùng lặp tài nguyên.'
    }
  ],
  quiz: [
    {
      q: 'Mục đích chính của State Locking trong Terraform Remote Backend là gì?',
      options: [
        'Tăng tốc độ tải provider',
        'Ngăn chặn 2 tiến trình chạy apply đồng thời làm hỏng file state',
        'Tự động xóa tài nguyên cũ',
        'Mã hóa mã nguồn HCL'
      ],
      answer: 1,
      explain: 'State locking đảm bảo tại một thời điểm chỉ có một tiến trình được phép ghi vào terraform.tfstate.'
    },
    {
      q: 'Exit code nào của lệnh `terraform plan -detailed-exitcode` báo hiệu đã phát hiện drift (có thay đổi cần apply)?',
      options: [
        '0',
        '1',
        '2',
        '255'
      ],
      answer: 2,
      explain: '0 là không có thay đổi, 1 là lỗi, và 2 là thành công nhưng có thay đổi (drift).'
    },
    {
      q: 'Điểm khác biệt cốt lõi của mô hình GitOps (ArgoCD/Flux) so với CI push-based truyền thống là gì?',
      options: [
        'Không cần dùng Git',
        'Agent bên trong cluster tự động pull từ Git và reconcile trạng thái',
        'Chỉ chạy được trên AWS',
        'Không hỗ trợ rollback'
      ],
      answer: 1,
      explain: 'GitOps dùng mô hình pull-based: controller trong cluster liên tục đối chiếu trạng thái thực tế với Git.'
    },
    {
      q: 'OIDC trong CI/CD giải quyết vấn đề bảo mật nào?',
      options: [
        'Thay thế hoàn toàn Kubernetes RBAC',
        'Loại bỏ việc lưu trữ static cloud access keys dài hạn bằng cách dùng token ngắn hạn',
        'Tự động sửa lỗ hổng CVE trong Docker image',
        'Mã hóa traffic giữa các pod'
      ],
      answer: 1,
      explain: 'OIDC cho phép CI runner đổi JWT ngắn hạn lấy temporary credentials từ cloud provider mà không cần lưu static secret.'
    },
    {
      q: 'SBOM (Software Bill of Materials) dùng để làm gì trong DevSecOps?',
      options: [
        'Tăng hiệu năng CPU cho container',
        'Liệt kê đầy đủ các thư viện và thành phần phụ thuộc bên trong artifact để truy vết lỗ hổng',
        'Thay thế Terraform state',
        'Quản lý DNS'
      ],
      answer: 1,
      explain: 'SBOM giúp minh bạch hóa toàn bộ dependency, từ đó nhanh chóng xác định ứng dụng nào bị ảnh hưởng khi có CVE mới (như Log4j).'
    }
  ]
};
