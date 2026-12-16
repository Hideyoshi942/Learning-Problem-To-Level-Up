export default {
  slug: 'k8s-openshift-capstone-3tier',
  order: 11,
  title: 'Capstone: Triển Khai Ứng Dụng 3 Tầng Chuẩn Production (K8s & OpenShift)',
  emoji: '🏆',
  description:
    'Tổng hợp toàn bộ kiến thức: đóng gói và triển khai hệ thống 3 tầng (Frontend + Backend API + PostgreSQL) trên kind và OpenShift chuẩn production.',
  project: {
    name: '3-Tier Production Platform (Web + API + Postgres)',
    desc: 'Hoàn thiện Dockerfile non-root, StatefulSet + PVC, Probes + HPA + PDB, NetworkPolicy, Kustomize/Helm và Route TLS.',
  },
  problems: [
    {
      icon: '🧩',
      title: 'Rời rạc kiến thức giữa local Docker và cluster thật',
      desc: 'Biết từng khái niệm lẻ (Pod, Service, PVC, SCC) nhưng chưa từng ghép thành một hệ thống 3 tầng hoàn chỉnh.',
    },
    {
      icon: '🔓',
      title: 'Thiếu lớp phòng thủ khi triển khai thực tế',
      desc: 'Quên NetworkPolicy, quên PDB hoặc quên non-root khiến hệ thống dễ sập khi nâng cấp hoặc bị tấn công ngang.',
    },
    {
      icon: '🔁',
      title: 'Manifest chỉ chạy được trên kind mà lỗi khi sang OpenShift',
      desc: 'Không chuẩn hóa port >= 1024 và group 0 ngay từ đầu nên phải sửa lại toàn bộ khi chuyển nền tảng.',
    },
  ],
  concepts: [
    {
      name: 'Kiến trúc 3 tầng chuẩn (Web + API + PostgreSQL)',
      icon: '🏛️',
      explain:
        'Frontend (`nginx-unprivileged`, port 8080) phục vụ static UI; Backend API (`Deployment` >= 2 replica, port 8080) xử lý nghiệp vụ; PostgreSQL (`StatefulSet` + `PVC` RWO) lưu dữ liệu bền vững.',
      tip: 'Tách rõ 3 tầng giúp scale độc lập tầng API mà không đụng tới Database.',
      example: 'Edge (Ingress/Route) -> web:8080 & api:8080 -> postgres:5432',
    },
    {
      name: 'Tính khả dụng & Tự phục hồi (Probes, HPA, PDB)',
      icon: '📈',
      explain:
        'Backend API có đủ `startup/readiness/liveness` Probe, `preStop: sleep 5`, `HPA` (min 2, max 6) và `PodDisruptionBudget` (`minAvailable: 1`) để không rớt request khi scale hoặc bảo trì Node.',
      tip: 'Kiểm chứng bằng cách xóa 1 Pod API giữa lúc đang gửi request liên tục.',
      example: 'kubectl delete pod -l app=order-api  # Traffic không bị gián đoạn',
    },
    {
      name: 'Bảo mật đầu-cuối (Non-root, Secret, NetworkPolicy)',
      icon: '🛡️',
      explain:
        'Tất cả container chạy non-root (tương thích OpenShift `restricted-v2`). Secret tách khỏi Git. `NetworkPolicy` chặn mặc định, chỉ mở `Edge -> web/api` và `api -> postgres:5432`.',
      tip: 'Test NetworkPolicy bằng cách tạo 1 Pod `busybox` lạ và thử `nc -zv postgres 5432` (phải bị chặn).',
      example: 'kubectl run test --rm -it --image=busybox -- nc -zv -w 2 postgres 5432',
    },
    {
      name: 'Đóng gói đa môi trường (Kustomize / Helm + GitOps)',
      icon: '📦',
      explain:
        'Dùng Kustomize `base/` cho manifest chung, `overlays/kind/` dùng `Ingress`, `overlays/openshift/` dùng `Route` TLS. Sẵn sàng kết nối ArgoCD để tự động sync.',
      tip: 'Giữ `base/` thuần chuẩn Kubernetes để tái sử dụng 95% cấu hình giữa các nền tảng.',
      example: 'kubectl apply -k overlays/kind/\noc apply -k overlays/openshift/',
    },
    {
      name: 'Checklist Nghiệm thu Production',
      icon: '✅',
      explain:
        'Kiểm tra 5 tiêu chí: (1) Zero root container, (2) Zero plaintext secret trên Git, (3) Xóa Pod DB dữ liệu còn nguyên, (4) Xóa Pod API không 502, (5) Có tài liệu deploy & rollback.',
      tip: 'Luôn diễn tập rollback (`kubectl rollout undo`) trước khi coi là hoàn thành.',
      example: 'kubectl rollout undo deploy/order-api',
    },
  ],
  diagram: {
    title: 'Kiến trúc Tổng thể Hệ thống 3 Tầng (K8s & OpenShift)',
    caption: 'Ingress/Route TLS -> Web & API (HPA + PDB) -> NetworkPolicy -> Postgres StatefulSet (PVC)',
    nodes: [
      { id: 'edge', label: 'Ingress / OpenShift Route (TLS)', desc: '/ -> web, /api -> api', layer: 'l1' },
      { id: 'web', label: 'Web Deployment (Non-root :8080)', desc: 'nginx-unprivileged', layer: 'l2' },
      { id: 'api', label: 'API Deployment (HPA + PDB + Probes)', desc: 'preStop + ConfigMap/Secret', layer: 'l2' },
      { id: 'db', label: 'PostgreSQL StatefulSet + PVC', desc: 'Protected by NetworkPolicy :5432', layer: 'l3' },
    ],
    flows: [
      ['edge', 'web', 'HTTPS /'],
      ['edge', 'api', 'HTTPS /api'],
      ['api', 'db', 'TCP :5432 (Allowed)'],
    ],
  },
  demos: [
    {
      id: 'kustomize-3tier-layout',
      label: 'Structure: Bố cục Kustomize cho kind & OpenShift',
      language: 'bash',
      code: `platform-3tier/
├── base/
│   ├── kustomization.yaml
│   ├── postgres-statefulset.yaml
│   ├── api-deployment.yaml
│   ├── web-deployment.yaml
│   └── networkpolicy.yaml
└── overlays/
    ├── kind/        # Dùng Ingress + local image
    └── openshift/   # Dùng Route Edge TLS`,
    },
    {
      id: 'js-capstone-readiness-sim',
      label: 'JS: Kiểm tra Checklist Nghiệm thu 3-Tier Production',
      language: 'javascript',
      code: `function auditProduction(spec) {
  const checks = [
    { name: 'Non-root & SCC compatible', ok: spec.nonRoot && spec.port >= 1024 },
    { name: 'DB StatefulSet + PVC', ok: spec.dbKind === 'StatefulSet' && spec.hasPvc },
    { name: 'API Probes + PDB + HPA', ok: spec.hasProbes && spec.hasPdb && spec.hasHpa },
    { name: 'NetworkPolicy DB isolation', ok: spec.hasNetworkPolicy },
  ];
  return checks;
}

console.log(auditProduction({
  nonRoot: true, port: 8080, dbKind: 'StatefulSet', hasPvc: true,
  hasProbes: true, hasPdb: true, hasHpa: true, hasNetworkPolicy: true,
}));`,
    },
  ],
  challenge: {
    title: 'Thiết kế & Nghiệm thu Hệ thống 3 Tầng (K8s & OpenShift)',
    brief:
      'Bạn được giao đưa một ứng dụng gồm Frontend (React), Backend API (Node/Java) và PostgreSQL lên cả `kind` (local) và `OpenShift` (production) với yêu cầu zero-downtime và tuân thủ SCC `restricted-v2`.',
    scale: ['API: 2–6 replicas (HPA)', 'PostgreSQL: StatefulSet + PVC', 'Zero-downtime rollout', 'SCC restricted-v2'],
    requirements: [
      'Dockerfile non-root, port >= 1024, ghi được cho group 0',
      'Đủ 3 Probes + preStop + PDB cho tầng API',
      'NetworkPolicy chặn mọi Pod lạ gọi vào PostgreSQL:5432',
      'Kustomize tách riêng `Ingress` (K8s) và `Route` TLS (OpenShift)',
    ],
    steps: [
      {
        title: 'Bước 1: Chuẩn hóa Container & Storage',
        prompt: 'Bạn thiết kế Dockerfile và tầng PostgreSQL như thế nào để vừa bền vững vừa qua được SCC `restricted-v2`?',
        hint: 'Multi-stage, `USER 1001`, port 8080, `chgrp 0`; Postgres dùng `StatefulSet` + `volumeClaimTemplates`.',
      },
      {
        title: 'Bước 2: Đảm bảo High Availability & Security',
        prompt: 'Liệt kê các resource K8s cần thêm cho tầng API và tầng mạng.',
        hint: 'Readiness/Liveness/Startup Probe, `preStop`, `HPA`, `PDB`, `NetworkPolicy`.',
      },
      {
        title: 'Bước 3: Đóng gói đa nền tảng & Kiểm thử',
        prompt: 'Làm sao dùng chung manifest giữa `kind` và `OpenShift`, và bạn sẽ test sự cố gì trước khi bàn giao?',
        hint: 'Kustomize `base` + `overlays`; test xóa Pod DB, xóa Pod API, và test `nc` từ Pod lạ tới DB.',
      },
    ],
    rubric: [
      'Dockerfile non-root, port >= 1024, tương thích `restricted-v2`',
      'PostgreSQL dùng `StatefulSet` + `PVC` + `Secret`',
      'API có đủ Probes, `preStop`, `HPA`, `PDB`',
      'Có `NetworkPolicy` cô lập DB và Kustomize tách `Ingress` / `Route`',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-11',
      title: 'Checklist Nghiệm thu Bài 11: Capstone 3-Tier',
      filename: '11-capstone-project.md',
      content: `# Bài 11: Capstone Project Checklist
- [ ] Không có container nào chạy root (UID 0)
- [ ] Không có Secret plaintext commit lên Git
- [ ] Xóa Pod DB dữ liệu vẫn còn; xóa Pod API không bị 502
- [ ] NetworkPolicy chặn được kết nối trái phép tới DB:5432
- [ ] Có tài liệu deploy và rollback rõ ràng`,
    },
  ],
  callouts: [
    {
      type: 'tip',
      icon: '🎉',
      title: 'Hoàn thành lộ trình',
      body: 'Khi hoàn thành bài Capstone này, bạn đã có đủ nền tảng thực chiến để làm việc với cả Kubernetes thuần lẫn Red Hat OpenShift.',
    },
  ],
  quiz: [
    {
      q: 'Trong kiến trúc 3 tầng chuẩn, thành phần nào nên dùng `StatefulSet`?',
      options: ['Frontend static', 'Backend API stateless', 'PostgreSQL Database', 'Ingress Controller'],
      answer: 2,
      explain: 'Database cần định danh mạng ổn định và `PVC` riêng cho từng replica nên dùng `StatefulSet`.',
    },
    {
      q: 'Để kiểm chứng `NetworkPolicy` bảo vệ PostgreSQL hoạt động đúng, bạn nên làm gì?',
      options: [
        'Tắt PostgreSQL đi',
        'Chạy một Pod tạm không có label `app: order-api` và thử kết nối tới `postgres:5432` xem có bị chặn không',
        'Xóa Service của PostgreSQL',
        'Đổi port sang 80',
      ],
      answer: 1,
      explain: 'Kiểm thử từ một Pod không nằm trong danh sách cho phép là cách xác nhận policy thực sự có hiệu lực.',
    },
    {
      q: 'Cách tốt nhất để dùng chung 95% manifest giữa `kind` (Ingress) và `OpenShift` (Route) là gì?',
      options: [
        'Copy toàn bộ YAML thành 2 repo riêng',
        'Dùng Kustomize `base/` cho phần chung và `overlays/kind` vs `overlays/openshift` cho phần khác biệt',
        'Sửa tay bằng `kubectl edit` sau mỗi lần deploy',
        'Bỏ luôn Ingress và Route',
      ],
      answer: 1,
      explain: 'Kustomize `base` + `overlays` giúp tránh lặp lại YAML và giảm sai lệch giữa các môi trường.',
    },
    {
      q: 'Tiêu chí nào chứng minh tầng API đạt Zero-Downtime khi rolling update?',
      options: [
        'Chỉ chạy 1 replica',
        'Có `readinessProbe`, `maxUnavailable: 0`, `preStop` hook và `PodDisruptionBudget`',
        'Tắt toàn bộ Probe',
        'Dùng tag `:latest`',
      ],
      answer: 1,
      explain: 'Kết hợp `readinessProbe` + `maxUnavailable: 0` + `preStop` đảm bảo Pod mới sẵn sàng trước khi Pod cũ rút khỏi Endpoints.',
    },
  ],
}
