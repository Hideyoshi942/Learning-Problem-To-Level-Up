export default {
  slug: 'k8s-config-storage-statefulset',
  order: 5,
  title: 'ConfigMap, Secret, PV/PVC, StorageClass & StatefulSet',
  emoji: '💾',
  description:
    'Tách cấu hình/secret khỏi image, lưu trữ dữ liệu bền vững qua PV/PVC/StorageClass và vận hành workload có trạng thái bằng StatefulSet.',
  project: {
    name: 'PostgreSQL StatefulSet với Persistent Storage',
    desc: 'Triển khai PostgreSQL bằng StatefulSet + Headless Service + PVC, cấu hình qua ConfigMap và Secret.',
  },
  problems: [
    {
      icon: '🔑',
      title: 'Nghĩ Kubernetes Secret đã được mã hóa an toàn',
      desc: 'Mặc định Secret chỉ encode `base64` trong `etcd`, ai có quyền đọc Secret đều decode được ngay nếu không bật Encryption at Rest.',
    },
    {
      icon: '🔒',
      title: 'Dùng Deployment nhiều replica cùng gắn 1 PVC `ReadWriteOnce`',
      desc: 'Pod thứ 2 trên Node khác bị kẹt `ContainerCreating` vì ổ đĩa `RWO` chỉ gắn được vào 1 Node tại một thời điểm.',
    },
    {
      icon: '⏳',
      title: 'PVC mãi ở trạng thái `Pending`',
      desc: 'Yêu cầu `storageClassName` không tồn tại hoặc cluster chưa cấu hình StorageClass mặc định.',
    },
  ],
  concepts: [
    {
      name: 'ConfigMap (Tách cấu hình khỏi Image)',
      icon: '⚙️',
      explain:
        'Lưu cấu hình không nhạy cảm dưới dạng key-value hoặc file. Khi mount thành volume, file tự cập nhật sau vài chục giây; nếu truyền qua `envFrom`, Pod phải restart mới nhận giá trị mới.',
      tip: 'Dùng cùng một image cho dev/staging/prod, chỉ thay đổi `ConfigMap` theo từng môi trường.',
      example: 'kubectl create configmap app-cfg --from-literal=APP_ENV=prod',
    },
    {
      name: 'Secret (Thông tin nhạy cảm)',
      icon: '🔐',
      explain:
        'Lưu password, API key, TLS cert. Mặc định chỉ là `base64`. Ở production cần bật Encryption at Rest cho `etcd` và kết hợp External Secrets Operator / Sealed Secrets.',
      tip: 'Không commit file Secret YAML chứa dữ liệu thật lên Git.',
      example: 'kubectl create secret generic db-auth --from-literal=DB_PASS=s3cr3t',
    },
    {
      name: 'Volume, PV, PVC & StorageClass',
      icon: '💽',
      explain:
        '`emptyDir` mất khi Pod bị xóa. Để lưu bền vững, app tạo `PVC` (yêu cầu dung lượng & Access Mode), `StorageClass` tự động cấp `PV` (Dynamic Provisioning) qua CSI driver.',
      tip: 'Chú ý `reclaimPolicy`: `Retain` giữ lại disk khi xóa PVC; `Delete` xóa luôn disk.',
      example: 'accessModes: ["ReadWriteOnce"]\nstorageClassName: standard',
    },
    {
      name: 'Access Modes (RWO, ROX, RWX)',
      icon: '🔄',
      explain:
        '`ReadWriteOnce` (RWO): 1 Node đọc/ghi (Block storage như EBS). `ReadOnlyMany` (ROX): nhiều Node chỉ đọc. `ReadWriteMany` (RWX): nhiều Node cùng đọc/ghi (NFS, CephFS, EFS).',
      tip: 'Database luôn dùng RWO; thư mục upload chia sẻ nhiều Pod cần RWX hoặc chuyển sang S3.',
      example: 'RWO -> Block Disk (DB) | RWX -> Shared FS (NFS/CephFS)',
    },
    {
      name: 'StatefulSet & Headless Service',
      icon: '🗄️',
      explain:
        'Dành cho workload có trạng thái (Postgres, Kafka, Redis Cluster). Tạo Pod có tên ổn định (`db-0`, `db-1`), khởi tạo/tắt tuần tự, kèm `volumeClaimTemplates` cấp PVC riêng cho từng Pod.',
      tip: 'Kết hợp với Headless Service (`clusterIP: None`) để gọi thẳng từng node: `db-0.db-headless`.',
      example: 'volumeClaimTemplates:\n  - metadata: { name: data }\n    spec: { accessModes: ["ReadWriteOnce"] }',
    },
  ],
  diagram: {
    title: 'Dynamic Provisioning & StatefulSet Storage',
    caption: 'StatefulSet -> volumeClaimTemplates -> PVC -> StorageClass -> PV (CSI)',
    nodes: [
      { id: 'sts', label: 'StatefulSet (db-0, db-1)', desc: 'Định danh ổn định', layer: 'l1' },
      { id: 'pvc', label: 'PVC (data-db-0)', desc: 'Yêu cầu 10Gi RWO', layer: 'l2' },
      { id: 'sc', label: 'StorageClass (CSI)', desc: 'Dynamic Provisioner', layer: 'l2' },
      { id: 'pv', label: 'PersistentVolume (Disk)', desc: 'Dữ liệu sống sót khi Pod restart', layer: 'l3' },
    ],
    flows: [
      ['sts', 'pvc', 'volumeClaimTemplates'],
      ['pvc', 'sc', 'Request storage'],
      ['sc', 'pv', 'Provision & Bind'],
    ],
  },
  demos: [
    {
      id: 'k8s-statefulset-yaml',
      label: 'YAML: StatefulSet với volumeClaimTemplates',
      language: 'yaml',
      code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres-headless
  replicas: 1
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          envFrom:
            - secretRef: { name: db-auth }
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: 1Gi }`,
    },
    {
      id: 'js-pvc-binding-sim',
      label: 'JS: Mô phỏng cơ chế Bind PVC vào PV',
      language: 'javascript',
      code: `function bindPvcToPv(pvc, pvs) {
  const match = pvs.find(
    (pv) =>
      pv.status === 'Available' &&
      pv.storageClass === pvc.storageClass &&
      pv.capacityGi >= pvc.requestGi &&
      pv.modes.includes(pvc.mode)
  );
  return match ? { status: 'Bound', pv: match.name } : { status: 'Pending', reason: 'No matching PV' };
}

const pvs = [{ name: 'pv-01', status: 'Available', storageClass: 'standard', capacityGi: 10, modes: ['ReadWriteOnce'] }];
console.log(bindPvcToPv({ storageClass: 'standard', requestGi: 5, mode: 'ReadWriteOnce' }, pvs));
console.log(bindPvcToPv({ storageClass: 'fast-nvme', requestGi: 5, mode: 'ReadWriteOnce' }, pvs));`,
    },
  ],
  caseStudy: {
    id: 'case-pvc-multiattach-error',
    title: 'Lỗi Multi-Attach khi scale Deployment dùng PVC RWO',
    scenario:
      'Team dùng `Deployment` cho một service xử lý file, gắn 1 `PVC` loại `ReadWriteOnce`. Khi scale lên 2 replica, Pod mới bị kẹt `ContainerCreating` với event `Multi-Attach error for volume`.',
    context: ['Deployment replicas: 2', 'PVC mode: ReadWriteOnce', '2 Worker Nodes khác nhau'],
    steps: [
      {
        title: 'Giải thích nguyên nhân Multi-Attach',
        prompt: 'Tại sao Pod thứ 2 không thể mount cùng PVC `RWO` trên Node khác?',
        hint: 'Block storage `RWO` chỉ cho phép gắn vào 1 Node tại một thời điểm.',
      },
      {
        title: 'Đề xuất kiến trúc thay thế',
        prompt: 'Nêu 2 hướng giải quyết đúng chuẩn production.',
        hint: 'Chuyển sang Object Storage (S3/MinIO) hoặc dùng PVC `ReadWriteMany` (RWX) / `StatefulSet` nếu cần disk riêng.',
      },
    ],
    expertAnalysis:
      'Ổ đĩa `ReadWriteOnce` chỉ mount được vào 1 Node. Để nhiều replica chia sẻ file, hãy dùng Object Storage (S3) hoặc StorageClass hỗ trợ `ReadWriteMany` (NFS/CephFS). Nếu mỗi replica cần dữ liệu riêng, dùng `StatefulSet` với `volumeClaimTemplates`.',
    rubric: [
      'Giải thích đúng giới hạn của `ReadWriteOnce` trên nhiều Node',
      'Đề xuất S3/Object Storage hoặc `ReadWriteMany` (RWX)',
      'Phân biệt khi nào dùng `StatefulSet` (`volumeClaimTemplates`)',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-05',
      title: 'Checklist & Lab Bài 05: Config, Storage & StatefulSet',
      filename: '05-config-storage-statefulset.md',
      content: `# Bài 05: ConfigMap, Secret, Volume & StatefulSet
## Mục tiêu
- Tách config/secret, dùng PV/PVC/StorageClass và StatefulSet.
## Thứ cần nắm
- [ ] ConfigMap vs Secret (base64 != encryption)
- [ ] emptyDir vs PV/PVC/StorageClass
- [ ] RWO vs ROX vs RWX
- [ ] StatefulSet + Headless Service + volumeClaimTemplates`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Bảo vệ dữ liệu với ReclaimPolicy',
      body: 'Với database production, cân nhắc đặt `reclaimPolicy: Retain` trên StorageClass để tránh xóa nhầm PVC làm mất luôn ổ đĩa.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'ConfigMap & Restart',
      body: 'Biến môi trường lấy từ `ConfigMap` không tự cập nhật khi ConfigMap đổi; cần rolling restart Pod (hoặc dùng công cụ như Stakater Reloader).',
    },
  ],
  quiz: [
    {
      q: 'Mặc định trong Kubernetes, dữ liệu của `Secret` được lưu như thế nào?',
      options: [
        'Mã hóa AES-256 tự động',
        'Mã hóa base64 (không phải mã hóa bảo mật nếu chưa bật Encryption at Rest)',
        'Lưu dưới dạng hash MD5 một chiều',
        'Lưu trên Docker Hub',
      ],
      answer: 1,
      explain: '`base64` chỉ là encoding; cần bật EncryptionConfiguration trên APIServer hoặc dùng External Secrets.',
    },
    {
      q: 'Access Mode nào cho phép nhiều Pod trên nhiều Node khác nhau cùng đọc và ghi một PVC?',
      options: ['ReadWriteOnce (RWO)', 'ReadOnlyMany (ROX)', 'ReadWriteMany (RWX)', 'SingleNodeOnly'],
      answer: 2,
      explain: '`ReadWriteMany` (RWX) hỗ trợ mount đọc/ghi đồng thời từ nhiều Node (ví dụ NFS, CephFS, AWS EFS).',
    },
    {
      q: 'Vì sao `StatefulSet` phù hợp cho database hơn `Deployment`?',
      options: [
        'StatefulSet không cần RAM',
        'StatefulSet cấp tên Pod ổn định (db-0, db-1), thứ tự khởi tạo/tắt và PVC riêng cho từng Pod',
        'StatefulSet tự động backup SQL mỗi giờ',
        'Deployment không dùng được PVC',
      ],
      answer: 1,
      explain: '`StatefulSet` đảm bảo định danh mạng ổn định và mỗi replica có `PVC` riêng qua `volumeClaimTemplates`.',
    },
    {
      q: 'Khi `ConfigMap` được inject vào Pod qua `envFrom`, điều gì xảy ra nếu bạn sửa `ConfigMap`?',
      options: [
        'Biến môi trường trong Pod tự cập nhật ngay lập tức',
        'Pod phải được khởi động lại mới nhận giá trị biến môi trường mới',
        'Kubernetes tự xóa Pod',
        'Cluster bị crash',
      ],
      answer: 1,
      explain: 'Biến môi trường của tiến trình chỉ đọc lúc khởi tạo; chỉ file mount từ ConfigMap mới tự đồng bộ sau ~1 phút.',
    },
  ],
}
