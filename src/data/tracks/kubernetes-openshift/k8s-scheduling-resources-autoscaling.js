export default {
  slug: 'k8s-scheduling-resources-autoscaling',
  order: 6,
  title: 'Resources/QoS, Probes, Scheduling, HPA, PDB & Graceful Rollout',
  emoji: '📈',
  description:
    'Cấu hình CPU/Memory chuẩn để tránh OOMKilled/CFS Throttling, thiết lập 3 loại Probes, điều khiển Scheduling, HPA, PDB và Graceful Shutdown.',
  project: {
    name: 'Production-Ready Autoscaling & Zero-Downtime Pod',
    desc: 'Cấu hình Requests/Limits, Startup/Readiness/Liveness Probes, preStop hook, HPA và PodDisruptionBudget.',
  },
  problems: [
    {
      icon: '🔁',
      title: 'Liveness Probe check DB làm cả hệ thống restart dây chuyền',
      desc: 'Khi DB chậm 5 giây, Liveness Probe fail khiến kubelet restart hàng loạt Pod dù app không hề bị treo.',
    },
    {
      icon: '🐢',
      title: 'Đặt CPU Limit quá thấp gây CFS Throttling',
      desc: 'CPU trung bình chỉ 30% nhưng p99 latency tăng vọt vì Linux CFS đóng băng thread khi chạm ngưỡng CPU limit trong chu kỳ 100ms.',
    },
    {
      icon: '💔',
      title: 'Client nhận lỗi 502 Bad Gateway khi đang rolling update',
      desc: 'Pod đóng cổng ngay khi nhận SIGTERM trong khi `kube-proxy` chưa kịp gỡ IP Pod khỏi danh sách Endpoints.',
    },
  ],
  concepts: [
    {
      name: 'Requests, Limits & QoS Classes',
      icon: '⚖️',
      explain:
        '`requests` dùng để Scheduler chọn Node có đủ chỗ; `limits` là trần tài nguyên. Vượt `memory.limit` → `OOMKilled (137)`. Vượt `cpu.limit` → CFS Throttling. 3 lớp QoS: `Guaranteed`, `Burstable`, `BestEffort`.',
      tip: 'Đặt `requests.memory == limits.memory` cho service quan trọng để tránh bị evict khi Node thiếu RAM.',
      example: 'requests: { cpu: "250m", memory: "512Mi" }\nlimits: { memory: "512Mi" }',
    },
    {
      name: 'Startup, Readiness & Liveness Probes',
      icon: '🩺',
      explain:
        '`startupProbe` bảo vệ app khởi động chậm (JVM). `readinessProbe` quyết định Pod có nhận traffic từ Service không (được check DB/Redis). `livenessProbe` quyết định khi nào restart Pod (CHỈ check tiến trình sống).',
      tip: 'Tuyệt đối không check downstream DB/Kafka trong `livenessProbe`.',
      example: 'readinessProbe:\n  httpGet: { path: /health/ready, port: 8080 }',
    },
    {
      name: 'Scheduling (Affinity, Taints/Tolerations, TopologySpread)',
      icon: '📍',
      explain:
        '`nodeSelector` / `nodeAffinity` hút Pod về Node mong muốn. `Taints` trên Node đẩy Pod ra trừ khi Pod có `Toleration`. `topologySpreadConstraints` rải đều Pod qua các Zone/Node.',
      tip: 'Dùng `topologySpreadConstraints` để tránh mọi replica nằm chung 1 Node.',
      example: 'kubectl taint nodes gpu-1 dedicated=gpu:NoSchedule',
    },
    {
      name: 'HPA & PodDisruptionBudget (PDB)',
      icon: '📊',
      explain:
        '`HPA` tự động scale số replica theo CPU/Memory/Custom Metrics (cần `metrics-server`). `PDB` (`minAvailable` / `maxUnavailable`) đảm bảo khi bảo trì/drain Node luôn còn đủ Pod chạy.',
      tip: 'Luôn cấu hình PDB (ví dụ `minAvailable: 2` trên 3 replica) cho service production.',
      example: 'kind: PodDisruptionBudget\nspec:\n  minAvailable: 1',
    },
    {
      name: 'Graceful Shutdown (preStop + SIGTERM)',
      icon: '🛑',
      explain:
        'Khi xóa Pod, K8s gửi SIGTERM và gỡ Pod khỏi Endpoints song song. Cần `preStop: sleep 5` để đợi `kube-proxy`/Ingress cập nhật xong, rồi app mới đóng kết nối đang xử lý.',
      tip: 'Đảm bảo `terminationGracePeriodSeconds` > `preStop` + thời gian app drain request.',
      example: 'lifecycle:\n  preStop:\n    exec:\n      command: ["sh", "-c", "sleep 5"]',
    },
  ],
  diagram: {
    title: 'Vòng đời Graceful Shutdown của Pod',
    caption: 'Tránh 502 Bad Gateway bằng preStop + SIGTERM + terminationGracePeriodSeconds',
    nodes: [
      { id: 'del', label: 'Pod Terminating', desc: 'K8s bắt đầu xóa Pod', layer: 'l1' },
      { id: 'ep', label: 'Gỡ khỏi EndpointSlice', desc: 'kube-proxy/Ingress ngừng gửi mới', layer: 'l2' },
      { id: 'pre', label: 'preStop (sleep 5s)', desc: 'Chờ mạng cập nhật xong', layer: 'l2' },
      { id: 'term', label: 'SIGTERM -> App Drain', desc: 'Hoàn tất request đang chạy', layer: 'l3' },
    ],
    flows: [
      ['del', 'ep', 'Async'],
      ['del', 'pre', 'Run hook'],
      ['pre', 'term', 'After 5s'],
    ],
  },
  demos: [
    {
      id: 'k8s-probes-pdb-yaml',
      label: 'YAML: Probes + preStop + PodDisruptionBudget',
      language: 'yaml',
      code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: order-api`,
    },
    {
      id: 'js-hpa-qos-sim',
      label: 'JS: Tính HPA Replicas & Xác định QoS Class',
      language: 'javascript',
      code: `function calcHpa(cur, curCpu, targetCpu, minR, maxR) {
  const desired = Math.ceil(cur * (curCpu / targetCpu));
  return Math.max(minR, Math.min(maxR, desired));
}

function getQos(req, lim) {
  if (!req.cpu && !req.mem && !lim.cpu && !lim.mem) return 'BestEffort';
  if (req.cpu === lim.cpu && req.mem === lim.mem && req.cpu && req.mem) return 'Guaranteed';
  return 'Burstable';
}

console.log('HPA desired:', calcHpa(2, 85, 50, 2, 8));
console.log('QoS:', getQos({ cpu: '500m', mem: '512Mi' }, { cpu: '500m', mem: '512Mi' }));`,
    },
  ],
  caseStudy: {
    id: 'case-502-rolling-update',
    title: 'Khắc phục lỗi 502 khi Rolling Update & Restart hàng loạt',
    scenario:
      'Mỗi lần deploy bản mới, người dùng gặp 502 Bad Gateway trong vài giây. Ngoài ra, khi Redis bảo trì 10 giây, toàn bộ Pod API bị kubelet restart.',
    context: ['Không có preStop hook', 'LivenessProbe gọi /health có check Redis', 'Deployment 3 replicas'],
    steps: [
      {
        title: 'Sửa cấu hình Probes',
        prompt: 'Phân tách `readinessProbe` và `livenessProbe` như thế nào?',
        hint: '`readinessProbe` check Redis/DB để rút khỏi Load Balancer; `livenessProbe` chỉ check HTTP server sống.',
      },
      {
        title: 'Loại bỏ lỗi 502 khi tắt Pod',
        prompt: 'Thêm cấu hình nào vào Pod spec để không rớt request khi terminate?',
        hint: 'Thêm `lifecycle.preStop` sleep 5s và bật graceful shutdown trong app.',
      },
    ],
    expertAnalysis:
      'Chuyển check Redis sang `readinessProbe` để khi Redis chập chờn Pod chỉ tạm ngừng nhận traffic chứ không bị restart. Thêm `preStop: sleep 5` và tăng `terminationGracePeriodSeconds` giúp `kube-proxy` cập nhật Endpoints trước khi app đóng port.',
    rubric: [
      'Tách riêng `readinessProbe` (check dependency) và `livenessProbe` (check process)',
      'Thêm `preStop` hook giải quyết race condition với EndpointSlice',
      'Đề xuất thêm `PodDisruptionBudget` bảo vệ khi drain Node',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-06',
      title: 'Checklist & Lab Bài 06: Resources, Probes, HPA & Rollout',
      filename: '06-scheduling-resources-probes-autoscaling.md',
      content: `# Bài 06: Resources, Probes, Scheduling, HPA & Rollout
## Mục tiêu
- Cấu hình tài nguyên, probes, scheduling, HPA, PDB và graceful shutdown.
## Thứ cần nắm
- [ ] Requests vs Limits, QoS (Guaranteed/Burstable/BestEffort)
- [ ] Startup vs Readiness vs Liveness Probe
- [ ] HPA & PodDisruptionBudget
- [ ] preStop + terminationGracePeriodSeconds`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Đừng check DB trong LivenessProbe',
      body: 'Nếu DB chết, restart Pod API không giúp DB sống lại mà chỉ làm mất cache và tăng tải khởi động.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Metrics Server',
      body: 'HPA theo CPU/RAM yêu cầu cluster đã cài `metrics-server`; trên `kind` cần cài thêm component này để test HPA.',
    },
  ],
  quiz: [
    {
      q: 'Probe nào dùng để quyết định Pod có được nhận traffic từ Service hay không?',
      options: ['startupProbe', 'readinessProbe', 'livenessProbe', 'terminationProbe'],
      answer: 1,
      explain: 'Khi `readinessProbe` fail, Kubernetes rút IP Pod khỏi `EndpointSlice` của Service để ngừng gửi traffic tới.',
    },
    {
      q: 'Điều gì xảy ra khi container vượt quá `limits.cpu`?',
      options: [
        'Container bị OOMKilled ngay lập tức',
        'Container bị Linux CFS throttle (giảm tốc độ xử lý), không bị kill',
        'Node tự động tắt',
        'Pod chuyển sang namespace khác',
      ],
      answer: 1,
      explain: 'CPU là tài nguyên có thể nén (compressible), nên vượt limit chỉ bị throttle; chỉ vượt Memory limit mới bị OOMKilled.',
    },
    {
      q: 'Mục đích chính của `PodDisruptionBudget` (PDB) là gì?',
      options: [
        'Giới hạn tiền cloud hàng tháng',
        'Đảm bảo luôn có số lượng Pod tối thiểu khả dụng khi có sự kiện chủ động (drain/upgrade Node)',
        'Tự động tăng CPU cho Pod',
        'Mã hóa traffic giữa các Pod',
      ],
      answer: 1,
      explain: 'PDB ngăn `kubectl drain` hoặc cluster upgrade làm tắt quá nhiều Pod cùng lúc gây gián đoạn dịch vụ.',
    },
    {
      q: 'Vì sao cần `preStop: sleep 5` trước khi app nhận `SIGTERM`?',
      options: [
        'Để tiết kiệm RAM',
        'Để chờ kube-proxy/Ingress cập nhật xong việc gỡ Pod khỏi Endpoints trước khi app đóng cổng',
        'Để Kubernetes kịp backup etcd',
        'Để Dockerfile build nhanh hơn',
      ],
      answer: 1,
      explain: 'Việc gửi SIGTERM và cập nhật Endpoints diễn ra song song; `preStop` giúp tránh request bay vào Pod sắp tắt.',
    },
  ],
}
