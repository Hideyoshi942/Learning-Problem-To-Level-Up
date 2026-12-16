export default {
  slug: 'k8s-openshift-master-capstone',
  order: 18,
  title: 'Master Capstone: Thiết Kế & Vận Hành Nền Tảng Multi-Tenant K8s/OpenShift',
  emoji: '👑',
  description:
    'Đồ án cấp Master Platform Engineer: thiết kế Day-0/Day-1/Day-2 cho nền tảng multi-tenant (etcd DR, Zero-Trust OVN/Mesh/Falco, Custom Operator, OADP & Karpenter).',
  project: {
    name: 'Enterprise Multi-Tenant Platform Blueprint & Day-2 Drills',
    desc: 'Hoàn thiện kiến trúc tổng thể và diễn tập 3 kịch bản sự cố: mất quorum etcd, tấn công runtime và khôi phục DR.',
  },
  problems: [
    {
      icon: '🧩',
      title: 'Các team vận hành rời rạc, thiếu chuẩn chung về bảo mật và DR',
      desc: 'Mỗi team tự cấu hình YAML, không có policy chặn tự động, không có quy trình backup/restore đã kiểm chứng.',
    },
    {
      icon: '🔥',
      title: 'Chưa từng diễn tập sự cố thật (GameDay) trước khi vận hành production',
      desc: 'Khi mất quorum etcd hoặc bị tấn công runtime mới cuống cuồng tìm tài liệu.',
    },
    {
      icon: '💸',
      title: 'Chi phí hạ tầng tăng vọt khi scale multi-tenant và AI workload',
      desc: 'Thiếu Karpenter consolidation, thiếu `NodeLocal DNSCache` và thiếu chia sẻ GPU MIG.',
    },
  ],
  concepts: [
    {
      name: 'Day-0 & Day-1: GitOps Platform Bootstrap',
      icon: '🚀',
      explain:
        'Cluster cài đặt theo chuẩn IPI/UPI; toàn bộ add-on nền tảng (CNI, Ingress/Mesh, Monitoring, Kyverno/CEL, OADP) được bootstrap tự động qua **ArgoCD ApplicationSet**.',
      tip: 'Mọi cấu hình từ Control Plane đến add-on đều phải nằm trong Git để tái lập được cluster mới.',
      example: 'argocd app sync platform-bootstrap',
    },
    {
      name: 'Zero-Trust Defense-in-Depth',
      icon: '🛡️',
      explain:
        'Kết hợp `OVN EgressFirewall` + **Service Mesh mTLS** + **SCC `restricted-v2` / SELinux MCS** + **Falco/Tetragon** + **ValidatingAdmissionPolicy (CEL)** để bảo vệ từ tầng mạng đến syscall kernel.',
      tip: 'Không dựa vào 1 lớp bảo mật duy nhất; giả định luôn có khả năng 1 lớp bị vượt qua.',
      example: 'mTLS + NetworkPolicy + SELinux MCS + Falco',
    },
    {
      name: 'Control Plane & Stateful Resilience (etcd + OADP)',
      icon: '🛟',
      explain:
        'Backup `etcd` snapshot định kỳ ra ngoài cluster; dùng **CloudNativePG** cho DB và **Velero/OADP** + **CSI Snapshot** sang S3 khác Region để đảm bảo RPO/RTO.',
      tip: 'Tổ chức GameDay diễn tập `etcd` restore và OADP restore định kỳ mỗi quý.',
      example: 'velero restore create --from-backup prod-hourly-01',
    },
    {
      name: 'Platform Extensibility (Custom Operator + Finalizer)',
      icon: '🤖',
      explain:
        'Đóng gói quy trình nội bộ (tạo tenant, cấp DB/S3, dọn dẹp khi hủy) thành **CRD + Go Operator** với `Informer`, `Reconciler` idempotent và `Finalizer`.',
      tip: 'Cung cấp Self-Service Portal cho Developer thông qua các CRD đơn giản.',
      example: 'kind: TenantWorkspace  # Tự động tạo Namespace, Quota, NetworkPolicy, ArgoCD Project',
    },
    {
      name: 'FinOps & Performance at Scale',
      icon: '📈',
      explain:
        'Dùng **Karpenter** consolidation cho compute, **MIG** cho GPU AI, `NodeLocal DNSCache` + `ndots:2` cho CoreDNS, và `PriorityClass` bảo vệ workload cốt lõi.',
      tip: 'Luôn gắn nhãn chi phí (`team`, `env`) để đo lường FinOps theo từng tenant.',
      example: 'Karpenter + MIG + NodeLocal DNSCache',
    },
  ],
  diagram: {
    title: 'Kiến trúc Nền tảng Enterprise Multi-Tenant (Master)',
    caption: 'GitOps Bootstrap -> Zero-Trust Mesh/SELinux/Falco -> CNPG/OADP DR -> Karpenter/GPU',
    nodes: [
      { id: 'git', label: 'ArgoCD ApplicationSet', desc: 'Day-1 Platform Bootstrap', layer: 'l1' },
      { id: 'sec', label: 'Zero-Trust + Falco + CEL', desc: 'mTLS, SELinux MCS, Runtime', layer: 'l2' },
      { id: 'ops', label: 'Custom Operator + CNPG + OADP', desc: 'Automation & DR (RPO/RTO)', layer: 'l2' },
      { id: 'scale', label: 'Karpenter + MIG + NodeLocalDNS', desc: 'FinOps & High Scale', layer: 'l3' },
    ],
    flows: [
      ['git', 'sec', 'Enforce Security'],
      ['git', 'ops', 'Deploy Operators & DR'],
      ['ops', 'scale', 'Run on optimized Nodes'],
    ],
  },
  demos: [
    {
      id: 'master-adr-checklist',
      label: 'Markdown: Cấu trúc ADR cho Nền tảng Master',
      language: 'bash',
      code: `# ADR-001: Kiến trúc Nền tảng Multi-Tenant K8s/OpenShift
- CNI: Cilium eBPF / OVN-Kubernetes (EgressIP + EgressFirewall)
- Security: SCC restricted-v2 + SELinux MCS + Falco + CEL Policy
- Stateful & DR: CloudNativePG + OADP/Velero (RPO 15m, RTO 30m)
- Scale & FinOps: Karpenter Consolidation + GPU MIG + NodeLocal DNSCache`,
    },
    {
      id: 'js-master-audit-sim',
      label: 'JS: Đánh giá mức độ sẵn sàng Master Platform',
      language: 'javascript',
      code: `function auditMasterPlatform(p) {
  const pillars = {
    controlPlaneDr: p.etcdOffsiteBackup && p.testedRestore,
    zeroTrust: p.mtls && p.selinuxOrScc && p.runtimeFalco,
    extensibility: p.customOperator && p.celPolicies,
    finOpsScale: p.karpenter && p.nodeLocalDns,
  };
  const score = Object.values(pillars).filter(Boolean).length;
  return { pillars, masterReady: score === 4, score: score + '/4' };
}

console.log(auditMasterPlatform({
  etcdOffsiteBackup: true, testedRestore: true,
  mtls: true, selinuxOrScc: true, runtimeFalco: true,
  customOperator: true, celPolicies: true,
  karpenter: true, nodeLocalDns: true,
}));`,
    },
  ],
  challenge: {
    title: 'Thiết kế & Diễn tập Nền tảng Multi-Tenant K8s/OpenShift (Master)',
    brief:
      'Bạn là Lead Platform Engineer thiết kế nền tảng Kubernetes/OpenShift phục vụ 20 team sản phẩm và 1 team AI. Hãy trình bày kiến trúc Day-0/1/2 và phương án diễn tập 3 sự cố nghiêm trọng.',
    scale: ['20+ Teams (Multi-Tenant)', 'RPO <= 15m, RTO <= 30m', 'Zero-Trust Kernel & Network', 'GPU AI + High Scale'],
    requirements: [
      'Bootstrap toàn bộ add-on bằng GitOps (ArgoCD ApplicationSet)',
      'Bảo mật nhiều lớp: mTLS, SELinux MCS/SCC, Falco/Tetragon, CEL Policy',
      'DR đầy đủ: etcd snapshot + OADP/Velero + CloudNativePG',
      'Tối ưu quy mô: Karpenter, GPU MIG và NodeLocal DNSCache',
    ],
    steps: [
      {
        title: 'Bước 1: Kiến trúc Control Plane, Network & Security',
        prompt: 'Bạn chọn cách cô lập tenant, kiểm soát Egress và phát hiện xâm nhập runtime như thế nào?',
        hint: 'OVN `EgressFirewall`/Cilium + Service Mesh mTLS + SCC/SELinux MCS + Falco + HyperShift (nếu cần hard isolation).',
      },
      {
        title: 'Bước 2: Tự động hóa & Disaster Recovery',
        prompt: 'Làm sao tự động cấp môi trường cho team mới và đảm bảo RPO/RTO khi mất cả Region?',
        hint: 'Custom Operator (`TenantWorkspace` CRD + Finalizer) + CloudNativePG + OADP/Velero lên S3 Cross-Region.',
      },
      {
        title: 'Bước 3: Diễn tập sự cố (GameDay)',
        prompt: 'Mô tả cách diễn tập 3 kịch bản: mất quorum etcd, shell lạ trong Pod, và xóa nhầm Namespace.',
        hint: 'Restore `etcd` vào `data-dir` mới; bắt alert Falco + audit log; `velero restore` namespace.',
      },
    ],
    rubric: [
      'Bao phủ đủ 4 trụ cột: Control Plane/DR, Zero-Trust Security, Custom Operator/CEL, FinOps/Scale',
      'Phân biệt rõ vai trò `etcd snapshot` và `Velero/OADP`',
      'Có quy trình diễn tập GameDay thực tế và runbook xử lý sự cố',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-18',
      title: 'Checklist Nghiệm thu Master Platform (Bài 18)',
      filename: '18-master-capstone-platform-architecture.md',
      content: `# Bài 18: Master Platform Capstone Checklist
- [ ] GitOps Bootstrap (ArgoCD ApplicationSet) cho toàn bộ add-on
- [ ] Diễn tập thành công etcd backup/restore và OADP/Velero restore
- [ ] Zero-Trust: mTLS + EgressFirewall + SELinux/SCC + Falco + CEL
- [ ] FinOps & Scale: Karpenter + GPU MIG + NodeLocal DNSCache`,
    },
  ],
  callouts: [
    {
      type: 'tip',
      icon: '👑',
      title: 'Chúc mừng hoàn thành lộ trình Master',
      body: 'Khi nắm vững 18 chuyên đề này, bạn đã có tư duy và hành trang đầy đủ của một Platform Engineer / Kubernetes & OpenShift Architect.',
    },
  ],
  quiz: [
    {
      q: 'Trong kiến trúc Master Platform, vì sao cần kết hợp cả `etcd snapshot` và `Velero/OADP`?',
      options: [
        'etcd snapshot cứu toàn bộ Control Plane, còn Velero/OADP cứu theo từng Namespace kèm dữ liệu PVC',
        'Vì Velero không chạy được trên Linux',
        'Vì etcd chỉ lưu log ứng dụng',
        'Để tăng tốc độ mạng Pod',
      ],
      answer: 0,
      explain: 'Hai công cụ bổ sung cho nhau: tầng Control Plane (etcd) và tầng ứng dụng + dữ liệu (Velero/OADP).',
    },
    {
      q: 'Giải pháp nào giúp tự động hóa việc cấp Namespace, Quota, NetworkPolicy và dọn tài nguyên ngoài khi team rời đi?',
      options: [
        'Viết Custom CRD + Operator có `Finalizer`',
        'Gửi email cho admin tạo tay',
        'Dùng `kubectl run`',
        'Tắt RBAC',
      ],
      answer: 0,
      explain: 'Custom Operator biến quy trình nội bộ thành API khai báo tự phục vụ (Self-Service Platform).',
    },
    {
      q: 'Lớp nào sau đây KHÔNG thuộc mô hình phòng thủ Zero-Trust runtime?',
      options: [
        'Service Mesh mTLS',
        'SELinux MCS + SCC restricted-v2',
        'Falco / Tetragon eBPF',
        'Chạy container bằng quyền root với tag `:latest`',
      ],
      answer: 3,
      explain: 'Chạy root và dùng `:latest` đi ngược lại hoàn toàn nguyên tắc Zero-Trust.',
    },
    {
      q: 'Mục đích chính của việc tổ chức GameDay / Chaos Engineering định kỳ là gì?',
      options: [
        'Kiểm chứng quy trình DR, alert và runbook thực sự hoạt động trước khi sự cố thật xảy ra',
        'Để làm sập hệ thống cho vui',
        'Để bỏ qua việc viết unit test',
        'Để tắt hệ thống monitoring',
      ],
      answer: 0,
      explain: 'GameDay giúp đo lường RPO/RTO thực tế và rèn luyện phản xạ cho đội vận hành.',
    },
  ],
}
