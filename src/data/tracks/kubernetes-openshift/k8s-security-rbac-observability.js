export default {
  slug: 'k8s-security-rbac-observability',
  order: 8,
  title: 'Kubernetes Security (RBAC, PSS, Supply Chain) & Observability',
  emoji: '🛡️',
  description:
    'Phân quyền tối thiểu với RBAC, siết bảo mật Pod bằng Pod Security Standards & Kyverno, bảo vệ chuỗi cung ứng và giám sát Prometheus/Loki/OTel.',
  project: {
    name: 'Least-Privilege RBAC & Restricted Pod Security Lab',
    desc: 'Tạo ServiceAccount + Role tối thiểu, bật Pod Security Restricted cho namespace và debug container distroless.',
  },
  problems: [
    {
      icon: '👑',
      title: 'Gắn `cluster-admin` cho ServiceAccount của ứng dụng',
      desc: 'Khi app bị lỗ hổng RCE, kẻ tấn công dùng token gắn sẵn trong Pod để chiếm quyền điều khiển toàn bộ cluster.',
    },
    {
      icon: '🕳️',
      title: 'Container chạy root và mount `hostPath`',
      desc: 'Cho phép leo thang đặc quyền thoát khỏi container ra Worker Node nếu bị khai thác.',
    },
    {
      icon: '🙈',
      title: 'Mù thông tin khi có sự cố (không metrics, log lưu file trong Pod)',
      desc: 'Pod crash là mất log; không có Prometheus/OpenTelemetry nên không biết nút thắt cổ chai nằm ở service nào.',
    },
  ],
  concepts: [
    {
      name: 'RBAC (ServiceAccount, Role, ClusterRole, Binding)',
      icon: '🔑',
      explain:
        '`ServiceAccount` là danh tính cho Pod. `Role` cấp quyền trong 1 Namespace; `ClusterRole` cấp quyền toàn cluster. Gắn kết qua `RoleBinding`/`ClusterRoleBinding`. Kiểm tra bằng `kubectl auth can-i`.',
      tip: 'Đặt `automountServiceAccountToken: false` cho Pod không cần gọi Kubernetes API.',
      example: 'kubectl auth can-i list pods --as=system:serviceaccount:dev:reader -n dev',
    },
    {
      name: 'Pod Security Standards (PSS) & securityContext',
      icon: '🧱',
      explain:
        '3 mức chuẩn: `Privileged`, `Baseline`, `Restricted`. Mức `Restricted` ép `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, drop `ALL` capabilities và cấm `hostPath`.',
      tip: 'Gắn label `pod-security.kubernetes.io/enforce=restricted` lên namespace production.',
      example: 'securityContext:\n  runAsNonRoot: true\n  allowPrivilegeEscalation: false',
    },
    {
      name: 'Admission Control (Kyverno / OPA) & Supply Chain',
      icon: '🕵️',
      explain:
        'Policy Engine (Kyverno/OPA Gatekeeper) chặn manifest sai chuẩn ngay tại APIServer (ví dụ: cấm tag `:latest`). Kết hợp **Trivy** quét CVE và **cosign** ký/xác thực chữ ký image.',
      tip: 'Chặn ở Admission Controller giúp đảm bảo 100% workload tuân thủ chuẩn công ty.',
      example: 'trivy image --severity HIGH,CRITICAL ghcr.io/acme/api:1.0.0',
    },
    {
      name: 'Observability (Prometheus, Loki, OpenTelemetry)',
      icon: '📡',
      explain:
        '3 trụ cột: **Metrics** (Prometheus scrape `/metrics` + Grafana dashboard), **Logs** (app ghi ra `stdout/stderr`, FluentBit/Loki thu thập), **Traces** (OpenTelemetry theo dõi request xuyên microservice).',
      tip: 'Không bao giờ ghi log ra file cục bộ trong container vì sẽ mất khi Pod bị xóa.',
      example: 'kubectl top pods -n prod  # Xem CPU/RAM thực tế',
    },
    {
      name: 'Troubleshooting & Ephemeral Debug Container',
      icon: '🔧',
      explain:
        'Quy trình chuẩn: `get events` → `describe pod` → `logs --previous` → `kubectl debug`. Với image `distroless` không có shell, dùng `kubectl debug -it` gắn container tạm có `busybox`/`curl`.',
      tip: 'Dùng `kubectl get events --sort-by=.lastTimestamp` để thấy sự kiện mới nhất.',
      example: 'kubectl debug -it my-pod --image=busybox:1.36 --target=app',
    },
  ],
  diagram: {
    title: 'Lớp phòng thủ Security & 3 trụ cột Observability',
    caption: 'Image Scan -> Admission -> RBAC + PSS -> Runtime Metrics/Logs/Traces',
    nodes: [
      { id: 'sc', label: 'Trivy + Cosign', desc: 'Quét CVE & ký image', layer: 'l1' },
      { id: 'adm', label: 'APIServer (RBAC + PSS + Kyverno)', desc: 'Chặn manifest sai chuẩn', layer: 'l2' },
      { id: 'pod', label: 'Pod (Non-root, ReadOnlyFS)', desc: 'Least privilege runtime', layer: 'l3' },
      { id: 'obs', label: 'Prometheus + Loki + OTel', desc: 'Metrics, Logs, Traces', layer: 'l3' },
    ],
    flows: [
      ['sc', 'adm', 'Verified image'],
      ['adm', 'pod', 'Enforce policy'],
      ['pod', 'obs', 'Export telemetry'],
    ],
  },
  demos: [
    {
      id: 'k8s-rbac-restricted-yaml',
      label: 'YAML: Pod Security Restricted SecurityContext',
      language: 'yaml',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: secure-app
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: ghcr.io/acme/api:1.0.0
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]`,
    },
    {
      id: 'js-rbac-check-sim',
      label: 'JS: Mô phỏng kiểm tra quyền RBAC (can-i)',
      language: 'javascript',
      code: `function canI(roleRules, verb, resource) {
  return roleRules.some(
    (r) =>
      (r.resources.includes('*') || r.resources.includes(resource)) &&
      (r.verbs.includes('*') || r.verbs.includes(verb))
  );
}

const podReader = [{ resources: ['pods'], verbs: ['get', 'list', 'watch'] }];
console.log('get pods:', canI(podReader, 'get', 'pods'));
console.log('delete pods:', canI(podReader, 'delete', 'pods'));`,
    },
  ],
  caseStudy: {
    id: 'case-distroless-debug-rbac',
    title: 'Debug Pod Distroless bị lỗi kết nối & Siết quyền RBAC',
    scenario:
      'Một Pod dùng image `distroless` không gọi được sang service khác, nhưng chạy `kubectl exec -it pod -- sh` báo lỗi vì không có shell. Đồng thời audit phát hiện Pod đang dùng `default` ServiceAccount có quyền quá rộng.',
    context: ['Image distroless không có /bin/sh', 'Cần kiểm tra DNS/TCP từ trong Pod', 'Namespace chưa bật PSS'],
    steps: [
      {
        title: 'Debug mạng trong Pod distroless',
        prompt: 'Dùng lệnh nào để kiểm tra kết nối mạng từ bên trong namespace của Pod mà không sửa Dockerfile?',
        hint: '`kubectl debug -it <pod> --image=nicolaka/netshoot` hoặc `busybox`.',
      },
      {
        title: 'Siết bảo mật Pod & RBAC',
        prompt: 'Cần cấu hình gì để Pod tuân thủ `Restricted` và không lộ K8s API token?',
        hint: 'Tạo `ServiceAccount` riêng, đặt `automountServiceAccountToken: false`, `runAsNonRoot: true`, drop `ALL` capabilities.',
      },
    ],
    expertAnalysis:
      '`kubectl debug` tạo ephemeral container dùng chung network namespace với Pod mục tiêu để chạy `nslookup`/`curl` mà không cần cài tool vào image production. Kết hợp tắt `automountServiceAccountToken` và bật `PSS: restricted` để khóa bề mặt tấn công.',
    rubric: [
      'Biết dùng `kubectl debug` cho container distroless',
      'Tắt `automountServiceAccountToken` khi Pod không gọi K8s API',
      'Nắm đủ 3 cờ `securityContext`: `runAsNonRoot`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-08',
      title: 'Checklist & Lab Bài 08: Security, RBAC & Observability',
      filename: '08-security-rbac-observability.md',
      content: `# Bài 08: Security, RBAC & Observability
## Mục tiêu
- Phân quyền RBAC tối thiểu, bật Pod Security Restricted, nắm 3 trụ cột Observability.
## Thứ cần nắm
- [ ] ServiceAccount, Role, ClusterRole, RoleBinding
- [ ] kubectl auth can-i
- [ ] Pod Security Standards (Restricted)
- [ ] Prometheus, Loki, OpenTelemetry, kubectl debug`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'OpenShift SCC',
      body: 'Trên OpenShift, việc ép `runAsNonRoot` và drop capabilities được thực thi mặc định từ đầu bởi **SCC (Security Context Constraints)**.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'readOnlyRootFilesystem',
      body: 'Khi bật `readOnlyRootFilesystem: true`, nhớ mount `emptyDir` vào `/tmp` nếu app cần ghi file tạm.',
    },
  ],
  quiz: [
    {
      q: 'Lệnh nào dùng để kiểm tra một ServiceAccount có quyền xóa Pod trong namespace `dev` hay không?',
      options: [
        'kubectl describe role',
        'kubectl auth can-i delete pods --as=system:serviceaccount:dev:my-sa -n dev',
        'kubectl get secret',
        'kubectl top pods',
      ],
      answer: 1,
      explain: '`kubectl auth can-i` với cờ `--as=...` giúp kiểm chứng chính xác quyền RBAC thực tế.',
    },
    {
      q: 'Làm thế nào để debug mạng bên trong một container `distroless` không có `/bin/sh`?',
      options: [
        'Cài SSH vào Dockerfile',
        'Dùng `kubectl debug -it <pod> --image=busybox` (ephemeral container)',
        'Chạy `docker build` lại trên production',
        'Không thể debug được',
      ],
      answer: 1,
      explain: 'Ephemeral container gắn vào cùng network namespace của Pod giúp chạy `curl`/`nslookup` mà giữ image chính tối giản.',
    },
    {
      q: '3 trụ cột chính của Observability trên Kubernetes gồm những gì?',
      options: [
        'CPU, RAM, Disk',
        'Metrics (Prometheus), Logs (Loki/EFK), Traces (OpenTelemetry)',
        'Dockerfile, YAML, Helm',
        'Pod, Service, Ingress',
      ],
      answer: 1,
      explain: 'Metrics cho biết hệ thống có đang chậm/lỗi không, Logs cho biết chi tiết lỗi gì, Traces cho biết lỗi ở bước nào.',
    },
    {
      q: 'Trong Pod Security Standards mức `Restricted`, thiết lập nào là bắt buộc?',
      options: [
        'privileged: true',
        'runAsNonRoot: true và allowPrivilegeEscalation: false',
        'hostNetwork: true',
        'Gắn cluster-admin cho Pod',
      ],
      answer: 1,
      explain: 'Mức `Restricted` yêu cầu container chạy non-root, không leo thang đặc quyền và drop `ALL` capabilities.',
    },
  ],
}
