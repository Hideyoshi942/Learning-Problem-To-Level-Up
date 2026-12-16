export default {
  slug: 'k8s-cluster-admin-etcd-pki',
  order: 12,
  title: 'Cluster Admin: etcd Quorum/Backup, PKI Certs & OpenShift MCO Upgrades',
  emoji: '🏛️',
  description:
    'Làm chủ quản trị Control Plane: Raft quorum của etcd, backup/restore snapshot, gia hạn chứng chỉ PKI, cài đặt IPI/UPI/Air-gapped và nâng cấp Node qua MCO.',
  project: {
    name: 'etcd Snapshot Recovery & PKI Rotation Runbook',
    desc: 'Tính toán Raft quorum, thực hành quy trình backup/restore etcd và kiểm tra trạng thái nâng cấp MachineConfigPool.',
  },
  problems: [
    {
      icon: '💥',
      title: 'Mất quorum etcd khiến toàn bộ cluster chuyển sang chỉ đọc hoặc sập',
      desc: 'Chạy số chẵn node etcd (2 hoặc 4) hoặc mất quá nửa số node làm Raft không bầu được leader.',
    },
    {
      icon: '📜',
      title: 'Chứng chỉ PKI hết hạn làm `kubectl` và `kubelet` mất kết nối đồng loạt',
      desc: 'Không theo dõi hạn cert (mặc định 1 năm trên kubeadm) khiến control plane ngừng phản hồi bất ngờ.',
    },
    {
      icon: '🧱',
      title: 'SSH vào Node OpenShift sửa file cấu hình tay và bị MCO ghi đè',
      desc: 'OpenShift quản lý RHCOS khai báo qua `MachineConfigOperator`; mọi sửa đổi thủ công sẽ gây trạng thái `Degraded`.',
    },
  ],
  concepts: [
    {
      name: 'etcd & Raft Quorum (floor(N/2) + 1)',
      icon: '🗳️',
      explain:
        'etcd dùng thuật toán đồng thuận Raft. Cụm 3 node chịu được mất 1 node (quorum = 2); cụm 5 node chịu được mất 2 node (quorum = 3). Luôn dùng số lẻ và đặt etcd trên ổ NVMe riêng để giữ `fsync` < 10ms.',
      tip: 'Cụm 2 node chịu lỗi 0 node (mất 1 là mất quorum), tệ hơn cả chạy 1 node.',
      example: 'etcdctl endpoint status --write-out=table',
    },
    {
      name: 'etcd Snapshot Backup, Restore & Defrag',
      icon: '💾',
      explain:
        'Dùng `etcdctl snapshot save` sao lưu định kỳ ra ngoài cluster. Khi khôi phục, chạy `etcdctl snapshot restore --data-dir=<thư mục mới>` và trỏ static pod etcd sang thư mục mới đó.',
      tip: 'Bật `EncryptionConfiguration` (AES-CBC/KMS) để mã hóa `Secret` lưu trong etcd.',
      example: 'ETCDCTL_API=3 etcdctl snapshot save /backup/etcd-snap.db',
    },
    {
      name: 'PKI & Certificate Rotation',
      icon: '🔐',
      explain:
        'Kubernetes dùng nhiều CA (Cluster CA, etcd CA, Front-Proxy CA) để cấp cert cho APIServer, kubelet và admin. Trên `kubeadm`, dùng `kubeadm certs check-expiration` và `renew`; OpenShift tự động xoay vòng cert.',
      tip: 'Luôn kiểm tra hạn cert trong lịch bảo trì định kỳ của cluster.',
      example: 'kubeadm certs check-expiration',
    },
    {
      name: 'OpenShift IPI vs UPI & Disconnected (Air-gapped)',
      icon: '🌐',
      explain:
        '**IPI** (Installer-Provisioned) tự tạo cả hạ tầng cloud/VM; **UPI** (User-Provisioned) dùng hạ tầng có sẵn của doanh nghiệp. Môi trường không Internet dùng `oc-mirror` đồng bộ release & Operator vào registry nội bộ.',
      tip: 'Ngân hàng và viễn thông thường chọn UPI + Disconnected.',
      example: 'oc adm release mirror ...  # hoặc oc-mirror --config imageset.yaml',
    },
    {
      name: 'MachineConfigOperator (MCO) & Cluster Upgrade',
      icon: '🔄',
      explain:
        'OpenShift nâng cấp toàn bộ Control Plane + RHCOS Node theo kênh (`stable-4.x`). MCO cập nhật từng Node (cordon → drain → apply OS/kubelet → reboot → uncordon) thông qua `MachineConfigPool`.',
      tip: 'Không bao giờ nâng cấp nhảy cóc quá 1 minor version trên Kubernetes.',
      example: 'oc get clusterversion && oc get mcp',
    },
  ],
  diagram: {
    title: 'Kiến trúc Raft Quorum & Nâng cấp Node khai báo (MCO)',
    caption: 'etcd 3/5 nodes -> CVO/MCO -> Rolling Node Upgrade',
    nodes: [
      { id: 'etcd', label: 'etcd Cluster (3 or 5 nodes)', desc: 'Raft Quorum = floor(N/2)+1', layer: 'l1' },
      { id: 'pki', label: 'Cluster PKI / CA', desc: 'mTLS APIServer <-> kubelet', layer: 'l1' },
      { id: 'cvo', label: 'ClusterVersion / MCO', desc: 'Quản lý upgrade RHCOS', layer: 'l2' },
      { id: 'node', label: 'Worker Node Pool', desc: 'Cordon -> Drain -> Reboot', layer: 'l3' },
    ],
    flows: [
      ['pki', 'etcd', 'Verify mTLS'],
      ['etcd', 'cvo', 'Desired ClusterVersion'],
      ['cvo', 'node', 'Rolling OS Upgrade'],
    ],
  },
  demos: [
    {
      id: 'etcd-backup-restore-cli',
      label: 'CLI: Backup & Restore etcd Snapshot',
      language: 'bash',
      code: `# 1. Backup etcd snapshot
ETCDCTL_API=3 etcdctl snapshot save /tmp/etcd-backup.db \\
  --endpoints=https://127.0.0.1:2379 \\
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\
  --cert=/etc/kubernetes/pki/etcd/server.crt \\
  --key=/etc/kubernetes/pki/etcd/server.key

# 2. Restore vào data-dir mới
ETCDCTL_API=3 etcdctl snapshot restore /tmp/etcd-backup.db \\
  --data-dir=/var/lib/etcd-restored`,
    },
    {
      id: 'js-raft-quorum-sim',
      label: 'JS: Tính Raft Quorum & Kiểm tra hạn Cert PKI',
      language: 'javascript',
      code: `function raftQuorum(totalNodes) {
  const quorum = Math.floor(totalNodes / 2) + 1;
  return { totalNodes, quorum, maxFaultTolerance: totalNodes - quorum };
}

function checkCertDays(daysLeft) {
  return daysLeft <= 30 ? 'RENEW_SOON' : 'OK';
}

console.log('3 nodes:', raftQuorum(3));
console.log('5 nodes:', raftQuorum(5));
console.log('Cert 15d:', checkCertDays(15));`,
    },
  ],
  caseStudy: {
    id: 'case-etcd-quorum-loss',
    title: 'Khôi phục Cluster bị mất 2/3 Node etcd',
    scenario:
      'Một cluster production có 3 control-plane node chạy etcd. Do sự cố nguồn điện ở 1 rack, 2 node etcd chết cùng lúc; `kubectl` báo lỗi timeout và không ghi được resource mới.',
    context: ['3 node etcd (quorum = 2)', 'Chỉ còn 1 node sống', 'Có bản snapshot etcd cách đó 15 phút trên S3'],
    steps: [
      {
        title: 'Giải thích vì sao cluster không ghi được',
        prompt: 'Tại sao còn 1 node etcd sống mà APIServer vẫn từ chối ghi?',
        hint: 'Quorum của 3 node là `floor(3/2) + 1 = 2`. Còn 1 node là mất quorum.',
      },
      {
        title: 'Quy trình khôi phục từ snapshot',
        prompt: 'Nêu các bước khôi phục `etcd` từ bản snapshot trên S3.',
        hint: 'Tải snapshot, chạy `etcdctl snapshot restore --data-dir=/var/lib/etcd-new`, cập nhật static pod manifest trỏ vào thư mục mới.',
      },
    ],
    expertAnalysis:
      'Với 3 node, mất 2 node là mất Raft quorum (cần >= 2). Phải restore snapshot vào `--data-dir` mới để khởi tạo lại cụm etcd sạch sẽ, sau đó join lại các node còn lại.',
    rubric: [
      'Tính đúng Raft quorum `floor(N/2) + 1`',
      'Nêu đúng quy trình `etcdctl snapshot restore` với `--data-dir` mới',
      'Nhấn mạnh việc lưu snapshot ra ngoài cluster (S3/NFS)',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-12',
      title: 'Checklist & Lab Bài 12: Cluster Admin, etcd & PKI',
      filename: '12-cluster-admin-etcd-pki-upgrades.md',
      content: `# Bài 12: Cluster Admin, etcd & PKI
## Thứ cần nắm
- [ ] Raft Quorum = floor(N/2) + 1
- [ ] etcdctl snapshot save / restore
- [ ] kubeadm certs check-expiration / renew
- [ ] OpenShift IPI vs UPI vs Disconnected & MCO`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Disk IOPS cho etcd',
      body: 'Đừng bao giờ chạy `etcd` trên ổ HDD chậm hoặc chia sẻ I/O nặng; `fsync` > 10ms sẽ làm cluster mất ổn định liên tục.',
    },
  ],
  quiz: [
    {
      q: 'Một cụm `etcd` có 5 node thì chịu được tối đa bao nhiêu node chết mà vẫn giữ được quorum?',
      options: ['1 node', '2 node', '3 node', '4 node'],
      answer: 1,
      explain: 'Quorum của 5 node là `floor(5/2) + 1 = 3`, nên chịu được tối đa `5 - 3 = 2` node chết.',
    },
    {
      q: 'Khi chạy `etcdctl snapshot restore`, tham số nào quan trọng nhất để tránh ghi đè dữ liệu cũ đang lỗi?',
      options: ['--force', '--data-dir=<thư mục mới>', '--namespace=all', '--dry-run'],
      answer: 1,
      explain: 'Restore vào một `--data-dir` mới rồi trỏ manifest `etcd` sang thư mục đó.',
    },
    {
      q: 'Trên OpenShift, thành phần nào quản lý việc cập nhật cấu hình OS (RHCOS) và nâng cấp từng Node một cách khai báo?',
      options: ['kube-proxy', 'MachineConfigOperator (MCO)', 'CoreDNS', 'Helm'],
      answer: 1,
      explain: 'MCO quản lý `MachineConfig` và `MachineConfigPool`, tự động cordon, drain, cập nhật và reboot từng Node.',
    },
    {
      q: 'Mô hình cài đặt OpenShift nào phù hợp khi doanh nghiệp tự chuẩn bị sẵn VM, Load Balancer và DNS?',
      options: ['IPI', 'UPI (User-Provisioned Infrastructure)', 'S2I', 'Minikube'],
      answer: 1,
      explain: 'UPI cho phép doanh nghiệp tự cung cấp hạ tầng có sẵn thay vì để trình cài đặt tự tạo.',
    },
  ],
}
