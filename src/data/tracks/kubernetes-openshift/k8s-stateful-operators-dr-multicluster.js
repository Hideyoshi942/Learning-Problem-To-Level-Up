export default {
  slug: 'k8s-stateful-operators-dr-multicluster',
  order: 16,
  title: 'Stateful Production, CSI Snapshots, Velero/OADP DR & Multi-Cluster',
  emoji: '💽',
  description:
    'Vận hành dữ liệu và thảm họa chuẩn Enterprise: CSI VolumeSnapshot/Clone, CloudNativePG & Strimzi, Backup/DR với Velero/OADP và quản lý Multi-Cluster (ACM/ApplicationSet).',
  project: {
    name: 'OADP/Velero Namespace DR & Multi-Cluster GitOps',
    desc: 'Thiết kế CSI VolumeSnapshot, cấu hình Backup Velero/OADP và ArgoCD ApplicationSet cho nhiều cluster.',
  },
  problems: [
    {
      icon: '🗄️',
      title: 'Tự viết StatefulSet cho PostgreSQL production rồi tự xử lý failover bằng tay',
      desc: 'Thiếu cơ chế bầu Primary tự động, backup WAL liên tục và nâng cấp minor version không downtime.',
    },
    {
      icon: '🔥',
      title: 'Chỉ có `etcd` snapshot mà không backup dữ liệu trong `PVC`',
      desc: 'Khi ổ đĩa hoặc namespace bị xóa nhầm, `etcd` chỉ khôi phục được metadata YAML chứ không khôi phục được dữ liệu DB.',
    },
    {
      icon: '🌍',
      title: 'Quản lý 10 cluster thủ công bằng tay từng cái một',
      desc: 'Cấu hình bảo mật và app bị lệch giữa các Region, tốn nhân lực vận hành.',
    },
  ],
  concepts: [
    {
      name: 'CSI Internals: VolumeAttachment, Snapshot & Clone',
      icon: '📸',
      explain:
        '`VolumeAttachment` theo dõi PV đang gắn vào Node nào. `VolumeSnapshot` tạo bản chụp tức thời của PVC, cho phép khôi phục hoặc clone nhanh dữ liệu sang môi trường staging.',
      tip: 'Kiểm tra `VolumeSnapshotClass` có `deletionPolicy: Retain` nếu muốn giữ snapshot khi xóa object.',
      example: 'kubectl get volumesnapshots,volumesnapshotclasses -A',
    },
    {
      name: 'Stateful Operators (CloudNativePG, Strimzi, ODF)',
      icon: '🐘',
      explain:
        'Dùng **CloudNativePG** cho PostgreSQL (tự động HA failover, backup WAL lên S3), **Strimzi** cho Kafka/KRaft, và **OpenShift Data Foundation (Rook-Ceph)** cho distributed storage (Block/File/S3).',
      tip: 'Operator đóng gói sẵn tri thức Day-2 (backup, failover, rolling upgrade) của chuyên gia.',
      example: 'kind: Cluster  # postgresql.cnpg.io/v1',
    },
    {
      name: 'Velero & OADP (OpenShift API for Data Protection)',
      icon: '🛟',
      explain:
        '**Velero / OADP** backup cả Kubernetes manifest (YAML) lẫn dữ liệu PVC (qua CSI Snapshot hoặc Kopia/Restic) lên S3. Hỗ trợ khôi phục theo từng Namespace/Label sang cluster khác.',
      tip: 'Luôn diễn tập restore sang cluster/namespace test để đo **RTO** thực tế.',
      example: 'velero backup create prod-daily --include-namespaces prod-app',
    },
    {
      name: 'RPO vs RTO & Chiến lược DR',
      icon: '⏱️',
      explain:
        '**RPO** (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất (vd 15 phút). **RTO** (Recovery Time Objective): thời gian tối đa để hệ thống chạy lại (vd 30 phút).',
      tip: 'RPO càng nhỏ thì tần suất snapshot/WAL archiving càng dày; RTO nhỏ đòi hỏi cluster dự phòng sẵn (Warm Standby).',
      example: 'RPO = 5m (WAL S3) | RTO = 15m (OADP Restore)',
    },
    {
      name: 'Multi-Cluster Fleet (ArgoCD ApplicationSet & Red Hat ACM)',
      icon: '🌐',
      explain:
        '**ArgoCD ApplicationSet** tự động sinh Application cho nhiều cluster dựa trên `Cluster Generator`. **Red Hat ACM** quản lý vòng đời, chính sách bảo mật và quan sát tập trung hàng chục cluster.',
      tip: 'Kết hợp GitOps + ApplicationSet để đồng bộ policy và workload xuyên suốt các Region.',
      example: 'generators:\n  - clusters: { selector: { matchLabels: { env: prod } } }',
    },
  ],
  diagram: {
    title: 'Kiến trúc Backup & Disaster Recovery (Velero / OADP)',
    caption: 'Cluster Chính (YAML + CSI Snapshot) -> S3 Object Storage -> Cluster Dự phòng',
    nodes: [
      { id: 'src', label: 'Primary Cluster', desc: 'YAML + PVC (CNPG / App)', layer: 'l1' },
      { id: 'oadp', label: 'Velero / OADP', desc: 'Backup YAML + CSI Snapshot', layer: 'l2' },
      { id: 's3', label: 'Off-site S3 Storage', desc: 'Cross-Region Backup', layer: 'l2' },
      { id: 'dr', label: 'DR Cluster (ACM/ArgoCD)', desc: 'Restore theo RPO/RTO', layer: 'l3' },
    ],
    flows: [
      ['src', 'oadp', 'Schedule Backup'],
      ['oadp', 's3', 'Upload manifest & data'],
      ['s3', 'dr', 'velero restore'],
    ],
  },
  demos: [
    {
      id: 'velero-backup-yaml',
      label: 'YAML: Velero / OADP Backup Schedule',
      language: 'yaml',
      code: `apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: prod-app-hourly
  namespace: openshift-adp
spec:
  schedule: "0 * * * *"
  template:
    includedNamespaces: ["prod-app"]
    snapshotVolumes: true
    ttl: 168h0m0s`,
    },
    {
      id: 'js-rpo-rto-sim',
      label: 'JS: Đánh giá chiến lược DR theo RPO & RTO',
      language: 'javascript',
      code: `function evaluateDr(rpoMinutes, rtoMinutes) {
  if (rpoMinutes <= 5 && rtoMinutes <= 15) return 'Active-Active / Warm Standby + WAL Streaming';
  if (rpoMinutes <= 60 && rtoMinutes <= 60) return 'Pilot Light + Hourly Velero/OADP + CSI Snapshot';
  return 'Backup & Restore (Cold DR)';
}

console.log('Tier 1 Bank:', evaluateDr(1, 10));
console.log('Standard App:', evaluateDr(60, 45));`,
    },
  ],
  caseStudy: {
    id: 'case-namespace-accidental-delete',
    title: 'Khôi phục Namespace `prod-app` bị xóa nhầm kèm PVC',
    scenario:
      'Một kỹ sư chạy nhầm `kubectl delete ns prod-app` trên production. Toàn bộ Deployment, Secret và PVC của ứng dụng bị xóa sạch.',
    context: ['Có bản backup Velero/OADP cách đó 30 phút trên S3', 'RPO yêu cầu <= 60 phút'],
    steps: [
      {
        title: 'Tại sao `etcd snapshot` không phải lựa chọn tối ưu ở đây?',
        prompt: 'Nếu restore toàn bộ `etcd`, điều gì xảy ra với các namespace khác đang chạy bình thường?',
        hint: 'Restore `etcd` sẽ quay ngược thời gian của TOÀN BỘ cluster, làm mất thay đổi ở các namespace khác.',
      },
      {
        title: 'Khôi phục bằng Velero / OADP',
        prompt: 'Dùng công cụ nào để khôi phục riêng namespace `prod-app` và dữ liệu PVC?',
        hint: 'Chạy `velero restore create --from-backup <tên-backup>` để khôi phục đúng namespace `prod-app`.',
      },
    ],
    expertAnalysis:
      '`etcd` snapshot dùng cho thảm họa toàn Control Plane. Khi mất 1 namespace hoặc cần di chuyển sang cluster khác, **Velero/OADP** khôi phục chính xác từng namespace (cả YAML và PVC) mà không ảnh hưởng các dịch vụ khác.',
    rubric: [
      'Phân biệt `etcd snapshot` (toàn cluster) vs `Velero/OADP` (theo namespace/label)',
      'Hiểu `snapshotVolumes: true` để backup cả dữ liệu PVC',
      'Nắm khái niệm RPO/RTO khi đánh giá phương án khôi phục',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-16',
      title: 'Checklist & Lab Bài 16: Stateful, DR & Multi-Cluster',
      filename: '16-stateful-operators-dr-multicluster.md',
      content: `# Bài 16: Stateful, DR & Multi-Cluster
## Thứ cần nắm
- [ ] CSI VolumeSnapshot & Clone
- [ ] CloudNativePG / Strimzi / ODF
- [ ] Velero / OADP Backup & Restore
- [ ] RPO vs RTO & ArgoCD ApplicationSet`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Diễn tập Restore định kỳ',
      body: 'Một bản backup chưa từng được restore thử thì coi như chưa có backup.',
    },
  ],
  quiz: [
    {
      q: 'Điểm khác biệt chính giữa `Velero/OADP` và `etcd snapshot` là gì?',
      options: [
        'Velero/OADP backup/restore được theo từng Namespace kèm dữ liệu PVC, còn etcd snapshot là toàn bộ Control Plane metadata',
        'Velero chỉ chạy trên Windows',
        'etcd snapshot tự động backup cả ổ đĩa PVC',
        'Cả hai giống hệt nhau',
      ],
      answer: 0,
      explain: 'Velero/OADP kết hợp backup YAML và CSI/file PVC, rất linh hoạt cho DR theo từng ứng dụng.',
    },
    {
      q: '`RPO` (Recovery Point Objective) đo lường điều gì?',
      options: [
        'Lượng dữ liệu tối đa chấp nhận bị mất tính theo thời gian khi có sự cố',
        'Số lượng Pod tối đa trên 1 Node',
        'Tốc độ mạng giữa các Pod',
        'Chi phí thuê cloud hàng tháng',
      ],
      answer: 0,
      explain: 'RPO xác định khoảng thời gian dữ liệu có thể mất (ví dụ RPO = 15 phút nghĩa là phải backup/replicate tối thiểu mỗi 15 phút).',
    },
    {
      q: 'Operator nào chuyên dùng để vận hành PostgreSQL HA chuẩn production trên Kubernetes?',
      options: ['ingress-nginx', 'CloudNativePG', 'Cert-Manager', 'Kube-proxy'],
      answer: 1,
      explain: 'CloudNativePG quản lý vòng đời PostgreSQL, tự động failover và backup WAL lên S3.',
    },
    {
      q: 'Thành phần nào của ArgoCD giúp tự động triển khai cùng một ứng dụng lên hàng chục cluster khác nhau?',
      options: ['ApplicationSet', 'ConfigMap', 'DaemonSet', 'ReplicaSet'],
      answer: 0,
      explain: '`ApplicationSet` với Cluster Generator tự động sinh `Application` cho từng cluster khớp label.',
    },
  ],
}
