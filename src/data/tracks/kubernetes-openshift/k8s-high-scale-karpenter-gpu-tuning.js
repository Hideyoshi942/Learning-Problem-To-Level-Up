export default {
  slug: 'k8s-high-scale-karpenter-gpu-tuning',
  order: 17,
  title: 'High Scale: Karpenter, KEDA, GPU (MIG) & Deep Troubleshooting',
  emoji: '🚀',
  description:
    'Tối ưu quy mô lớn và FinOps: Karpenter consolidation, PriorityClass/Preemption, chia sẻ GPU (MIG vs Time-Slicing) và xử lý sự cố cấp Node/Kernel.',
  project: {
    name: 'Karpenter Bin-Packing & GPU MIG Allocation',
    desc: 'Thiết kế NodePool tối ưu chi phí, cấu hình PriorityClass và tính toán phân bổ GPU MIG.',
  },
  problems: [
    {
      icon: '💸',
      title: 'Hàng chục Node chỉ dùng 20% CPU nhưng không tự gộp lại được',
      desc: 'Cluster Autoscaler truyền thống scale theo NodeGroup cố định chậm và kém linh hoạt so với Karpenter.',
    },
    {
      icon: '🎮',
      title: 'Cấp nguyên 1 GPU A100 đắt tiền cho model AI nhỏ chỉ dùng 10% VRAM',
      desc: 'Không bật **MIG** hoặc **Time-Slicing** gây lãng phí hàng nghìn USD mỗi tháng.',
    },
    {
      icon: '🔥',
      title: 'Elasticsearch/Kafka crash khi khởi động trên Node mới',
      desc: 'Thiếu cấu hình kernel `vm.max_map_count` hoặc `fs.inotify.max_user_watches` trên Worker Node.',
    },
  ],
  concepts: [
    {
      name: 'Cluster Autoscaler vs Karpenter (Consolidation)',
      icon: '⚖️',
      explain:
        '**Cluster Autoscaler** tăng/giảm số lượng trong NodeGroup cố định. **Karpenter** nhìn thẳng vào `requests` của Pod `Pending`, gọi Cloud API cấp đúng loại VM rẻ nhất trong vài chục giây và tự động **Consolidate** (gộp Pod, tắt Node thừa).',
      tip: 'Bật `consolidationPolicy: WhenEmptyOrUnderutilized` để tối ưu chi phí FinOps.',
      example: 'consolidationPolicy: WhenEmptyOrUnderutilized',
    },
    {
      name: 'PriorityClass & Preemption',
      icon: '🚦',
      explain:
        'Gắn `PriorityClass` cao cho service cốt lõi (Payment, Ingress). Khi cluster hết chỗ, Scheduler sẽ **Preempt** (evict) các Pod ưu tiên thấp (batch job, dev) để nhường chỗ ngay.',
      tip: 'Cẩn thận tránh để Pod hệ thống bị đẩy bởi app thường bằng cách dùng `system-cluster-critical`.',
      example: 'priorityClassName: high-priority',
    },
    {
      name: 'GPU trên K8s/OpenShift (NVIDIA GPU Operator, MIG & Time-Slicing)',
      icon: '🎮',
      explain:
        '**NVIDIA GPU Operator** tự cài driver và device plugin. **MIG** (Multi-Instance GPU) chia cứng 1 GPU A100/H100 thành nhiều phần cô lập VRAM/SM; **Time-Slicing** chia sẻ theo thời gian cho dev/test.',
      tip: 'Production AI inference dùng **MIG** để tránh nhiễu giữa các model; dev/staging dùng **Time-Slicing**.',
      example: 'nvidia.com/mig-1g.5gb: 1',
    },
    {
      name: 'VPA, KEDA & Descheduler',
      icon: '📈',
      explain:
        '**VPA** tự đề xuất `requests/limits` chuẩn; **KEDA** scale theo độ dài queue Kafka/RabbitMQ (hỗ trợ scale về 0); **Descheduler** chạy định kỳ để cân bằng lại Pod bị dồn cục trên Node.',
      tip: 'Không chạy HPA và VPA cùng điều khiển chỉ số CPU trên 1 Deployment.',
      example: 'kubectl get scaledobjects -A',
    },
    {
      name: 'Deep Troubleshooting & Linux sysctl Tuning',
      icon: '🔧',
      explain:
        'Khi `kubelet` báo `MemoryPressure`/`DiskPressure`, kiểm tra `journalctl -u kubelet`. Với workload lớn (Elasticsearch, Kafka), tune `vm.max_map_count=262144` và `net.core.somaxconn` (qua `MachineConfig` trên OpenShift).',
      tip: 'Khi `APIServer` chậm bất thường, kiểm tra `etcd` disk latency và các client gọi `LIST` không giới hạn.',
      example: 'sysctl -w vm.max_map_count=262144',
    },
  ],
  diagram: {
    title: 'Karpenter Consolidation & GPU MIG Partitioning',
    caption: 'Pending Pods -> Karpenter Bin-Packing -> Node Consolidation + MIG GPU',
    nodes: [
      { id: 'pend', label: 'Pending Pods', desc: 'Requests + PriorityClass', layer: 'l1' },
      { id: 'karp', label: 'Karpenter Controller', desc: 'Chọn VM tối ưu & Spot', layer: 'l2' },
      { id: 'cons', label: 'Node Consolidation', desc: 'Gộp Pod, tắt Node rảnh', layer: 'l2' },
      { id: 'gpu', label: 'GPU Node (MIG / Time-Slice)', desc: 'Cô lập VRAM cho AI', layer: 'l3' },
    ],
    flows: [
      ['pend', 'karp', 'Provision VM'],
      ['karp', 'cons', 'Optimize FinOps'],
      ['karp', 'gpu', 'Schedule AI Pod'],
    ],
  },
  demos: [
    {
      id: 'karpenter-nodepool-yaml',
      label: 'YAML: Karpenter NodePool với Consolidation',
      language: 'yaml',
      code: `apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: general-compute
spec:
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 30s
  template:
    spec:
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]`,
    },
    {
      id: 'js-karpenter-binpack-sim',
      label: 'JS: Mô phỏng Bin-Packing & Consolidation',
      language: 'javascript',
      code: `function canConsolidate(nodeAUsedCpu, nodeBUsedCpu, nodeCapacityCpu) {
  return nodeAUsedCpu + nodeBUsedCpu <= nodeCapacityCpu * 0.8;
}

console.log('Gộp 2 Node vắng (1.5 + 1.2 / 4 CPU):', canConsolidate(1.5, 1.2, 4));
console.log('Gộp 2 Node đông (2.5 + 2.0 / 4 CPU):', canConsolidate(2.5, 2.0, 4));`,
    },
  ],
  caseStudy: {
    id: 'case-gpu-waste-and-sysctl',
    title: 'Giảm 60% chi phí GPU AI & Sửa lỗi Elasticsearch `max_map_count`',
    scenario:
      'Team AI chạy 7 microservice inference nhỏ, mỗi service xin 1 GPU A100 80GB riêng gây lãng phí lớn. Cùng lúc đó, Pod Elasticsearch mới deploy báo lỗi `max virtual memory areas vm.max_map_count [65530] is too low`.',
    context: ['7 model nhỏ chỉ dùng ~8GB VRAM mỗi model', 'OpenShift/K8s cluster'],
    steps: [
      {
        title: 'Tối ưu chi phí GPU',
        prompt: 'Cơ chế nào cho phép chạy 7 model nhỏ trên cùng 1 GPU A100 với sự cô lập VRAM?',
        hint: 'Bật NVIDIA **MIG** (ví dụ `1g.10gb` x 7 slices trên A100 80GB).',
      },
      {
        title: 'Sửa lỗi `vm.max_map_count` chuẩn khai báo',
        prompt: 'Làm thế nào chỉnh `sysctl` trên Worker Node mà không SSH sửa tay (đặc biệt trên OpenShift)?',
        hint: 'Trên OpenShift dùng `MachineConfig` (hoặc Tuned `PerformanceProfile`); trên K8s dùng `initContainer` privileged (nếu cho phép) hoặc Node user-data.',
      },
    ],
    expertAnalysis:
      'A100 80GB hỗ trợ chia tối đa 7 MIG instance (`1g.10gb`), giúp giảm từ 7 GPU xuống 1 GPU mà vẫn cô lập phần cứng. Còn `vm.max_map_count=262144` phải được cấu hình khai báo qua `MachineConfig`/`Tuned` để không mất khi Node reboot hoặc scale.',
    rubric: [
      'Chọn đúng **MIG** để chia cứng VRAM cho production AI',
      'Biết dùng `MachineConfig` / `Tuned` trên OpenShift để chỉnh `sysctl` khai báo',
      'Hiểu sự khác biệt giữa MIG và Time-Slicing',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-17',
      title: 'Checklist & Lab Bài 17: High Scale, GPU & Tuning',
      filename: '17-high-scale-karpenter-gpu-tuning.md',
      content: `# Bài 17: High Scale, GPU & Deep Troubleshooting
## Thứ cần nắm
- [ ] Karpenter Consolidation vs Cluster Autoscaler
- [ ] PriorityClass & Preemption
- [ ] GPU MIG vs Time-Slicing
- [ ] Linux sysctl tuning & kubelet debug`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'HPA + VPA Conflict',
      body: 'Không dùng đồng thời HPA và VPA trên cùng một chỉ số CPU/Memory của cùng Deployment.',
    },
  ],
  quiz: [
    {
      q: 'Điểm mạnh nhất của **Karpenter** so với Cluster Autoscaler truyền thống là gì?',
      options: [
        'Chọn trực tiếp loại VM tối ưu nhất theo Pod Pending và tự động gộp (consolidate) Node rảnh',
        'Không cần Cloud API',
        'Thay thế hoàn toàn kubelet',
        'Chỉ chạy được trên localhost',
      ],
      answer: 0,
      explain: 'Karpenter không bị bó buộc vào NodeGroup cố định, scale nhanh và tối ưu chi phí FinOps tốt hơn.',
    },
    {
      q: 'Khi cần chia sẻ 1 GPU vật lý cho nhiều model AI production với sự cô lập cứng về VRAM, ta dùng chế độ nào?',
      options: ['Time-Slicing', 'MIG (Multi-Instance GPU)', 'Overclocking', 'HostNetwork'],
      answer: 1,
      explain: 'MIG chia phần cứng GPU (A100/H100) thành các phân vùng độc lập về bộ nhớ và compute.',
    },
    {
      q: 'Cơ chế nào cho phép Pod quan trọng đẩy Pod ít quan trọng ra khỏi Node khi cluster hết tài nguyên?',
      options: ['ConfigMap', 'PriorityClass & Preemption', 'Headless Service', 'ImageStream'],
      answer: 1,
      explain: 'Scheduler sử dụng `PriorityClass` để thực hiện preemption khi không còn Node trống.',
    },
    {
      q: 'Trên OpenShift, cách chuẩn để cấu hình `vm.max_map_count` cho Worker Node là gì?',
      options: [
        'SSH vào từng Node chạy `sysctl -w`',
        'Khai báo qua `MachineConfig` hoặc `Node Tuning Operator (Tuned)`',
        'Đặt trong Dockerfile',
        'Đặt trong ConfigMap của app',
      ],
      answer: 1,
      explain: 'Mọi thay đổi OS trên RHCOS phải khai báo qua `MachineConfig` hoặc `Tuned` để đồng bộ và giữ nguyên khi nâng cấp.',
    },
  ],
}
