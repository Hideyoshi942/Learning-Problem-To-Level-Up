export default {
  slug: 'k8s-helm-kustomize-gitops',
  order: 7,
  title: 'Helm Charts, Kustomize Overlays & GitOps với ArgoCD',
  emoji: '📦',
  description:
    'Đóng gói và tái sử dụng manifest bằng Helm, tùy biến theo môi trường bằng Kustomize và tự động hóa triển khai khai báo qua GitOps (ArgoCD).',
  project: {
    name: 'Multi-Env Packaging & GitOps Sync',
    desc: 'Tạo Kustomize base/overlays (dev/prod), đóng gói Helm Chart và viết ArgoCD Application tự động đồng bộ.',
  },
  problems: [
    {
      icon: '📋',
      title: 'Copy-paste hàng chục file YAML cho mỗi môi trường dev/staging/prod',
      desc: 'Sửa một cổng hay probe phải sửa tay ở 3 thư mục khác nhau, rất dễ lệch cấu hình khi lên production.',
    },
    {
      icon: '🔀',
      title: 'Configuration Drift do chạy `kubectl edit` trực tiếp trên cluster',
      desc: 'Trạng thái đang chạy khác với file trong Git, đến lần deploy sau bị ghi đè mất cấu hình đã sửa nóng.',
    },
    {
      icon: '🔓',
      title: 'CI pipeline giữ quyền `cluster-admin` để Push `kubectl apply`',
      desc: 'Nếu hệ thống CI bên ngoài bị lộ token, kẻ tấn công có toàn quyền phá hủy cluster production.',
    },
  ],
  concepts: [
    {
      name: 'Helm (Package Manager cho Kubernetes)',
      icon: '⛵',
      explain:
        'Helm đóng gói tập hợp manifest thành **Chart** (`Chart.yaml`, `values.yaml`, `templates/`). Hỗ trợ cài đặt, nâng cấp (`helm upgrade --install`) và rollback (`helm rollback`) theo từng revision.',
      tip: 'Dùng `helm template` hoặc `helm upgrade --dry-run` để kiểm tra YAML sinh ra trước khi áp lên cluster.',
      example: 'helm upgrade --install api ./chart -f values-prod.yaml -n prod',
    },
    {
      name: 'Kustomize (Base & Overlays không cần Template)',
      icon: '🧩',
      explain:
        'Tích hợp sẵn trong `kubectl apply -k`. Giữ YAML chuẩn trong `base/` và dùng `overlays/dev|prod/` để patch những phần khác biệt (replicas, image tag, env) mà không cần Go template.',
      tip: 'Chọn Kustomize cho app nội bộ của team; chọn Helm để cài third-party stack (Prometheus, Redis).',
      example: 'kubectl apply -k overlays/prod/',
    },
    {
      name: 'GitOps & Pull-based Deployment',
      icon: '🔄',
      explain:
        'Git là Single Source of Truth cho cả code và hạ tầng. Thay vì CI Push `kubectl apply` từ ngoài vào, agent trong cluster (ArgoCD/Flux) chủ động Pull thay đổi từ Git về.',
      tip: 'Cluster không cần mở cổng APIServer ra Internet cho CI runner, tăng bảo mật đáng kể.',
      example: 'Git Repo (Desired State) <---[Pull]--- ArgoCD Controller (Cluster)',
    },
    {
      name: 'ArgoCD (Sync, Drift Detection, Self-Heal, Prune)',
      icon: '🐙',
      explain:
        'ArgoCD so sánh liên tục giữa Git và cluster: khớp là `Synced`, lệch là `OutOfSync`. Bật `selfHeal: true` để tự sửa nếu ai đó sửa tay trên cluster; bật `prune: true` để xóa resource đã bỏ khỏi Git.',
      tip: 'Không lưu Secret plaintext lên Git; dùng External Secrets hoặc Sealed Secrets.',
      example: 'syncPolicy:\n  automated: { prune: true, selfHeal: true }',
    },
    {
      name: 'App-of-Apps & Argo Rollouts',
      icon: '🚀',
      explain:
        'Pattern App-of-Apps dùng một `Application` cha quản lý toàn bộ microservice con. `Argo Rollouts` mở rộng Deployment để hỗ trợ Canary và Blue-Green tự động theo metric.',
      tip: 'Ghim version Helm chart và image tag cụ thể trong Git để audit được mọi thay đổi.',
      example: 'argocd app sync my-platform',
    },
  ],
  diagram: {
    title: 'Quy trình GitOps Pull-based với ArgoCD',
    caption: 'CI build/push image -> Cập nhật tag vào GitOps Repo -> ArgoCD Pull & Sync',
    nodes: [
      { id: 'ci', label: 'CI Pipeline', desc: 'Build & Push OCI Image', layer: 'l1' },
      { id: 'git', label: 'GitOps Repo (Helm/Kustomize)', desc: 'Single Source of Truth', layer: 'l2' },
      { id: 'argo', label: 'ArgoCD (in-cluster)', desc: 'Detect Drift & Self-Heal', layer: 'l2' },
      { id: 'k8s', label: 'Kubernetes / OpenShift', desc: 'Synced State', layer: 'l3' },
    ],
    flows: [
      ['ci', 'git', 'Update image tag'],
      ['argo', 'git', 'Watch & Pull'],
      ['argo', 'k8s', 'Reconcile & Prune'],
    ],
  },
  demos: [
    {
      id: 'argocd-app-yaml',
      label: 'YAML: ArgoCD Application với Self-Heal & Prune',
      language: 'yaml',
      code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: order-api-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/gitops-repo.git
    targetRevision: main
    path: overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
    },
    {
      id: 'js-helm-values-merge-sim',
      label: 'JS: Mô phỏng Kustomize / Helm Values Override',
      language: 'javascript',
      code: `function mergeValues(base, envOverlay) {
  return {
    ...base,
    ...envOverlay,
    resources: { ...(base.resources || {}), ...(envOverlay.resources || {}) },
  };
}

const base = { replicas: 1, imageTag: '1.0.0', resources: { cpu: '100m', mem: '256Mi' } };
const prod = { replicas: 3, resources: { mem: '512Mi' } };
console.log('Prod config:', mergeValues(base, prod));`,
    },
  ],
  caseStudy: {
    id: 'case-gitops-drift-secret',
    title: 'Xử lý Drift cấu hình & Bảo mật Secret khi chuyển sang GitOps',
    scenario:
      'Team vừa cài ArgoCD, nhưng một thành viên vẫn quen tay chạy `kubectl scale deploy/api --replicas=5` khi có sự cố, và có người định commit file `db-secret.yaml` lên Git.',
    context: ['ArgoCD đã bật selfHeal: true', 'Repo Git dùng chung cho cả team'],
    steps: [
      {
        title: 'Giải thích hành vi của ArgoCD khi sửa tay',
        prompt: 'Chuyện gì xảy ra khi chạy `kubectl scale` trực tiếp lúc `selfHeal: true`?',
        hint: 'ArgoCD phát hiện `OutOfSync` và tự động scale ngược lại về số replica khai báo trong Git.',
      },
      {
        title: 'Giải quyết bài toán Secret trên Git',
        prompt: 'Làm thế nào quản lý Secret theo chuẩn GitOps mà không lộ mật khẩu?',
        hint: 'Dùng External Secrets Operator (lấy từ Vault/AWS Secrets Manager) hoặc Sealed Secrets.',
      },
    ],
    expertAnalysis:
      'Với GitOps, mọi thay đổi (kể cả scale khẩn cấp) phải đi qua Git commit/PR để giữ lịch sử audit và tránh bị `selfHeal` ghi đè. Secret tuyệt đối không lưu plaintext trên Git mà dùng `ExternalSecret` hoặc `SealedSecret`.',
    rubric: [
      'Hiểu cơ chế `selfHeal` ghi đè thay đổi thủ công (`kubectl edit/scale`)',
      'Biết dùng `External Secrets Operator` hoặc `Sealed Secrets`',
      'Nắm quy trình cập nhật trạng thái qua Git PR thay vì thao tác tay',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-07',
      title: 'Checklist & Lab Bài 07: Helm, Kustomize & GitOps',
      filename: '07-helm-kustomize-gitops.md',
      content: `# Bài 07: Helm, Kustomize & GitOps (ArgoCD)
## Mục tiêu
- Đóng gói Helm, tùy biến Kustomize, đồng bộ GitOps với ArgoCD.
## Thứ cần nắm
- [ ] Chart.yaml, values.yaml, templates/
- [ ] Kustomize base + overlays
- [ ] Pull-based GitOps, Self-Heal, Prune`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Helm vs Kustomize',
      body: 'Không cần chọn 1 bỏ 1: nhiều team dùng Helm cho third-party chart và Kustomize để patch overlay cho service nội bộ.',
    },
    {
      type: 'tip',
      icon: '✅',
      title: 'OpenShift GitOps',
      body: 'Trên OpenShift, ArgoCD được đóng gói chính thức thành Operator **OpenShift GitOps** tích hợp sẵn SSO.',
    },
  ],
  quiz: [
    {
      q: 'Điểm khác biệt cốt lõi giữa Kustomize và Helm là gì?',
      options: [
        'Kustomize dùng Go template, Helm dùng JSON',
        'Kustomize patch trực tiếp lên YAML thuần (base/overlays) không cần template, còn Helm dùng Go template + values.yaml',
        'Helm không hỗ trợ rollback',
        'Kustomize chỉ chạy trên OpenShift',
      ],
      answer: 1,
      explain: 'Kustomize giữ YAML nguyên bản và dùng cơ chế overlay/patch; Helm mạnh về đóng gói phân phối với template.',
    },
    {
      q: 'Thuộc tính `selfHeal: true` trong ArgoCD có tác dụng gì?',
      options: [
        'Tự động sửa lỗi code Java',
        'Tự động đồng bộ lại trạng thái từ Git nếu có ai đó sửa tay trực tiếp trên cluster',
        'Tự động tăng RAM cho Pod',
        'Tự động xóa cluster khi có lỗi',
      ],
      answer: 1,
      explain: '`selfHeal` giúp chống configuration drift bằng cách đưa cluster về đúng trạng thái khai báo trên Git.',
    },
    {
      q: 'Vì sao mô hình GitOps Pull-based an toàn hơn CI Push-based?',
      options: [
        'Không cần cấp quyền admin của cluster cho hệ thống CI bên ngoài',
        'Không cần dùng Git',
        'Tự động bỏ qua RBAC',
        'Chạy không cần mạng',
      ],
      answer: 0,
      explain: 'Agent nằm bên trong cluster tự kéo cấu hình từ Git về, không cần lộ kubeconfig/token admin ra ngoài.',
    },
    {
      q: 'Lệnh nào dùng để xem trước toàn bộ YAML mà Helm sẽ sinh ra mà không cài lên cluster?',
      options: ['helm install', 'helm template', 'helm rollback', 'helm list'],
      answer: 1,
      explain: '`helm template` render chart ra stdout ngay tại local để kiểm tra hoặc pipe sang công cụ khác.',
    },
  ],
}
