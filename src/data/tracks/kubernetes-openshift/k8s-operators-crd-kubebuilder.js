export default {
  slug: 'k8s-operators-crd-kubebuilder',
  order: 14,
  title: 'Extensibility: CRD, Viết Operator (Kubebuilder), Finalizers & CEL Policies',
  emoji: '🤖',
  description:
    'Mở rộng Kubernetes API: thiết kế CRD chuẩn, kiến trúc Operator bằng Go/Kubebuilder (Informer, Workqueue, Reconciler idempotent, Finalizer) và Admission CEL.',
  project: {
    name: 'Custom CRD + ValidatingAdmissionPolicy (CEL)',
    desc: 'Định nghĩa CRD có status subresource, mô phỏng Reconciler với Finalizer và viết CEL policy chặn cấu hình sai.',
  },
  problems: [
    {
      icon: '♾️',
      title: 'Operator rơi vào vòng lặp Reconcile vô tận làm nghẽn APIServer',
      desc: 'Cập nhật `.spec` bên trong `Reconcile` hoặc quên bật `subresources.status` khiến mỗi lần ghi status lại kích hoạt reconcile mới.',
    },
    {
      icon: '🧟',
      title: 'Custom Resource bị kẹt ở trạng thái `Terminating` vĩnh viễn',
      desc: 'Thêm `Finalizer` để dọn tài nguyên ngoài (RDS/DNS) nhưng quên gỡ `Finalizer` sau khi dọn xong.',
    },
    {
      icon: '🕸️',
      title: 'Phải maintain cả một Web Server riêng chỉ để chạy Validating Webhook đơn giản',
      desc: 'Chưa tận dụng `ValidatingAdmissionPolicy` dùng biểu thức CEL tích hợp sẵn trong `kube-apiserver`.',
    },
  ],
  concepts: [
    {
      name: 'CRD (CustomResourceDefinition) & Subresources',
      icon: '📜',
      explain:
        'CRD mở rộng Kubernetes API với kiểu object riêng (`group`, `version`, `kind`, `openAPIV3Schema`). Luôn bật `subresources.status: {}` để tách quyền ghi `.spec` (user) và `.status` (controller).',
      tip: 'Gắn `additionalPrinterColumns` để `kubectl get <crd>` hiển thị cột trạng thái đẹp như Pod.',
      example: 'subresources:\n  status: {}',
    },
    {
      name: 'Informer, Cache & Workqueue',
      icon: '⚡',
      explain:
        'Operator không poll APIServer; `SharedIndexInformer` dùng `ListWatch` đồng bộ vào local cache và đẩy key `ns/name` vào `Workqueue` để `Reconcile` xử lý bất đồng bộ.',
      tip: 'Đọc từ Informer Cache giúp giảm tải cực lớn cho `kube-apiserver` và `etcd`.',
      example: 'mgr.GetClient().Get(ctx, req.NamespacedName, &obj)',
    },
    {
      name: 'Idempotent Reconciler (Level-Triggered)',
      icon: '🔁',
      explain:
        'Hàm `Reconcile(ctx, req)` nhận key và tự đối chiếu trạng thái mong muốn vs thực tế. Dù chạy lại 100 lần vẫn cho cùng một kết quả an toàn (idempotent).',
      tip: 'Không phụ thuộc vào thứ tự event; luôn đọc trạng thái hiện tại từ cluster.',
      example: 'ctrl.CreateOrUpdate(ctx, r.Client, &deploy, func() error { ... })',
    },
    {
      name: 'OwnerReference vs Finalizer',
      icon: '🧹',
      explain:
        '`OwnerReference` gắn lên resource con trong cluster (Pod, Service) để Garbage Collector tự xóa khi CR cha bị xóa. `Finalizer` chặn xóa CR cho đến khi Operator dọn xong tài nguyên *bên ngoài* (S3, RDS, DNS).',
      tip: 'Luôn kiểm tra `DeletionTimestamp != nil` để chạy logic dọn dẹp rồi mới `RemoveFinalizer`.',
      example: 'controllerutil.AddFinalizer(&cr, "backup.acme.io/finalizer")',
    },
    {
      name: 'Admission Webhooks & ValidatingAdmissionPolicy (CEL)',
      icon: '🛡️',
      explain:
        'Mutating/Validating Webhook gọi HTTP tới service ngoài để sửa hoặc chặn manifest. Từ K8s 1.30+, `ValidatingAdmissionPolicy` dùng ngôn ngữ **CEL** chạy thẳng trong `kube-apiserver`, không cần host webhook server.',
      tip: 'Ưu tiên `ValidatingAdmissionPolicy` (CEL) cho các rule kiểm tra đồng bộ đơn giản.',
      example: 'expression: "object.spec.replicas <= 10"',
    },
  ],
  diagram: {
    title: 'Kiến trúc Controller / Operator (Kubebuilder)',
    caption: 'APIServer ListWatch -> Informer Cache -> Workqueue -> Idempotent Reconcile',
    nodes: [
      { id: 'api', label: 'kube-apiserver', desc: 'Watch CR & Child Resources', layer: 'l1' },
      { id: 'inf', label: 'SharedIndexInformer', desc: 'Local In-Memory Cache', layer: 'l2' },
      { id: 'wq', label: 'Workqueue', desc: 'Rate-limited key queue', layer: 'l2' },
      { id: 'rec', label: 'Reconciler (Idempotent)', desc: 'CreateOrUpdate + Finalizer', layer: 'l3' },
    ],
    flows: [
      ['api', 'inf', 'ListWatch'],
      ['inf', 'wq', 'Enqueue ns/name'],
      ['wq', 'rec', 'Reconcile(ctx, req)'],
    ],
  },
  demos: [
    {
      id: 'k8s-cel-policy-yaml',
      label: 'YAML: ValidatingAdmissionPolicy (CEL) giới hạn replicas',
      language: 'yaml',
      code: `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: limit-dev-replicas
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "object.spec.replicas <= 10"
      message: "Deployment không được vượt quá 10 replicas"`,
    },
    {
      id: 'js-finalizer-reconcile-sim',
      label: 'JS: Mô phỏng Reconciler xử lý Finalizer khi xóa CR',
      language: 'javascript',
      code: `function reconcile(cr) {
  if (cr.deletionTimestamp) {
    if (cr.finalizers.includes('db.acme.io/cleanup')) {
      const cleaned = true; // Xóa RDS / DNS ngoài cluster
      if (cleaned) {
        return { action: 'REMOVE_FINALIZER_AND_ALLOW_DELETE', finalizers: [] };
      }
    }
    return { action: 'ALREADY_CLEANED' };
  }
  return { action: 'ENSURE_DESIRED_STATE' };
}

console.log('Active:', reconcile({ deletionTimestamp: null, finalizers: ['db.acme.io/cleanup'] }));
console.log('Deleting:', reconcile({ deletionTimestamp: '2026-12-16T10:00:00Z', finalizers: ['db.acme.io/cleanup'] }));`,
    },
  ],
  caseStudy: {
    id: 'case-cr-stuck-terminating',
    title: 'Custom Resource bị kẹt `Terminating` sau khi gỡ Operator',
    scenario:
      'Một kỹ sư chạy `kubectl delete` xóa CR `PostgresBackup`, nhưng CR bị kẹt `Terminating` mãi không mất vì Operator quản lý nó đã bị gỡ bỏ trước đó.',
    context: ['CR có `metadata.finalizers: ["backup.acme.io/finalizer"]`', 'Operator Pod không còn chạy'],
    steps: [
      {
        title: 'Giải thích vì sao CR không thể xóa',
        prompt: 'Cơ chế nào của Kubernetes giữ CR ở trạng thái `Terminating`?',
        hint: 'APIServer không xóa object khỏi `etcd` chừng nào mảng `metadata.finalizers` chưa rỗng.',
      },
      {
        title: 'Cách xử lý đúng và cách gỡ khẩn cấp',
        prompt: 'Bình thường ai là người gỡ Finalizer, và khi Operator đã chết thì xử lý thế nào?',
        hint: 'Bình thường Operator tự gỡ sau khi dọn xong; khẩn cấp thì `kubectl patch` xóa mảng `finalizers` (sau khi đã dọn tài nguyên ngoài bằng tay).',
      },
    ],
    expertAnalysis:
      'Finalizer bảo vệ tài nguyên ngoài khỏi bị mồ côi. Nếu Operator đã bị xóa trước CR, ta phải kiểm tra dọn tài nguyên ngoài thủ công rồi dùng `kubectl patch ... -p \'{"metadata":{"finalizers":null}}\' --type=merge` để giải phóng CR.',
    rubric: [
      'Hiểu `metadata.finalizers` chặn APIServer xóa object khỏi `etcd`',
      'Phân biệt `Finalizer` (tài nguyên ngoài) vs `OwnerReference` (trong cluster)',
      'Biết cách kiểm tra tài nguyên ngoài trước khi patch gỡ finalizer',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-14',
      title: 'Checklist & Lab Bài 14: CRD & Operator',
      filename: '14-operators-crd-kubebuilder-webhooks.md',
      content: `# Bài 14: CRD, Operator & Webhooks
## Thứ cần nắm
- [ ] CRD + subresources.status
- [ ] Informer Cache + Workqueue + Idempotent Reconcile
- [ ] OwnerReference vs Finalizer
- [ ] ValidatingAdmissionPolicy (CEL)`,
    },
  ],
  callouts: [
    {
      type: 'tip',
      icon: '✅',
      title: 'Level-triggered Design',
      body: 'Luôn thiết kế Reconciler theo trạng thái hiện tại (level-triggered), không bao giờ giả định mình nhận đủ mọi event theo đúng thứ tự.',
    },
  ],
  quiz: [
    {
      q: 'Khi nào cần dùng `Finalizer` thay vì `OwnerReference`?',
      options: [
        'Khi muốn dọn tài nguyên nằm BÊN NGOÀI cluster (AWS RDS, S3, DNS) trước khi xóa Custom Resource',
        'Khi muốn xóa Pod nhanh hơn',
        'Khi muốn tăng RAM cho Operator',
        'Khi muốn tạo ConfigMap',
      ],
      answer: 0,
      explain: '`OwnerReference` chỉ dọn các object nằm trong cùng cluster/namespace; `Finalizer` dùng để dọn tài nguyên bên ngoài.',
    },
    {
      q: 'Vì sao nên bật `subresources.status: {}` trên CRD?',
      options: [
        'Để tách biệt việc cập nhật `.status` khỏi `.spec` và tránh kích hoạt vòng lặp reconcile không cần thiết',
        'Để tự động tạo Ingress',
        'Để mã hóa Secret',
        'Để bỏ qua RBAC',
      ],
      answer: 0,
      explain: 'Tách `status` giúp Controller cập nhật trạng thái mà không làm thay đổi `metadata.generation` của `.spec`.',
    },
    {
      q: 'Ưu điểm của `ValidatingAdmissionPolicy` (CEL) so với Validating Webhook truyền thống là gì?',
      options: [
        'Chạy trực tiếp bên trong `kube-apiserver`, không cần deploy và vận hành thêm Webhook Server riêng',
        'Không cần viết biểu thức điều kiện',
        'Tự động sửa code Go',
        'Chạy được ngoài Kubernetes',
      ],
      answer: 0,
      explain: 'CEL policy giảm độ phức tạp vận hành vì không cần quản lý TLS cert và Pod cho webhook server.',
    },
    {
      q: 'Thành phần nào trong Kubebuilder giúp Operator đọc dữ liệu nhanh từ RAM thay vì gọi APIServer liên tục?',
      options: ['kube-proxy', 'SharedIndexInformer (Local Cache)', 'etcdctl', 'Helm'],
      answer: 1,
      explain: '`Informer` dùng `ListWatch` đồng bộ dữ liệu vào cache cục bộ trong bộ nhớ của Operator.',
    },
  ],
}
