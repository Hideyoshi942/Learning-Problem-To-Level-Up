export default {
  slug: 'k8s-architecture-core-objects',
  order: 3,
  title: 'Kiến trúc Kubernetes, Reconciliation Loop, Pod & Deployment',
  emoji: '☸️',
  description:
    'Hiểu Control Plane, Worker Node, mô hình khai báo (declarative), vòng lặp reconcile và cách quản lý workload bằng Deployment.',
  project: {
    name: 'Zero-Downtime Deployment & Rollback trên kind',
    desc: 'Khởi tạo cluster kind, triển khai Deployment 3 replica, thực hành rolling update và rollback.',
  },
  problems: [
    {
      icon: '🧱',
      title: 'Tạo Pod "trần" (bare Pod) thay vì Deployment',
      desc: 'Khi Node gặp sự cố hoặc Pod bị xóa, bare Pod biến mất vĩnh viễn và không có cơ chế tự phục hồi hay rolling update.',
    },
    {
      icon: '🏷️',
      title: 'Selector không khớp Label',
      desc: 'Deployment báo lỗi tạo hoặc không quản lý được Pod vì `spec.selector.matchLabels` lệch với `template.metadata.labels`.',
    },
    {
      icon: '🔄',
      title: 'Pod kẹt `ImagePullBackOff` hoặc `CrashLoopBackOff`',
      desc: 'Không biết dùng `kubectl describe` và `kubectl logs --previous` để tách lỗi kéo image khỏi lỗi app crash.',
    },
  ],
  concepts: [
    {
      name: 'Control Plane (APIServer, etcd, Scheduler, Controller)',
      icon: '🧠',
      explain:
        '`kube-apiserver` là cổng giao tiếp duy nhất; `etcd` lưu toàn bộ trạng thái cluster; `kube-scheduler` chọn Node phù hợp cho Pod mới; `kube-controller-manager` chạy các vòng lặp điều khiển.',
      tip: 'Mọi lệnh `kubectl` đều gửi REST request tới `kube-apiserver`.',
      example: 'kubectl get componentstatuses  # hoặc kubectl get pods -n kube-system',
    },
    {
      name: 'Worker Node (kubelet, kube-proxy, Container Runtime)',
      icon: '🖥️',
      explain:
        '`kubelet` nhận spec Pod từ APIServer và gọi Container Runtime (`containerd`/`CRI-O`) để chạy container. `kube-proxy` duy trì rule mạng cho Service.',
      tip: 'Nếu `kubelet` mất kết nối với Control Plane, Node chuyển sang trạng thái `NotReady`.',
      example: 'kubectl get nodes -o wide',
    },
    {
      name: 'Declarative Model & Reconciliation Loop',
      icon: '🔁',
      explain:
        'Bạn khai báo trạng thái mong muốn (Desired State) bằng YAML; Controller liên tục so sánh với trạng thái thực tế (Actual State) và tự động sửa sai lệch (self-healing).',
      tip: 'Ưu tiên `kubectl apply -f` (declarative) thay vì sửa tay bằng lệnh imperative.',
      example: 'kubectl apply -f deployment.yaml',
    },
    {
      name: 'Pod, ReplicaSet & Deployment',
      icon: '📦',
      explain:
        'Pod là đơn vị nhỏ nhất (1+ container chung IP/volume). ReplicaSet giữ đúng số bản sao Pod. Deployment quản lý ReplicaSet để hỗ trợ Rolling Update và Rollback không downtime.',
      tip: 'Luôn dùng `Deployment` cho stateless app; không tạo Pod trần.',
      example: 'kubectl rollout status deploy/web && kubectl rollout undo deploy/web',
    },
    {
      name: 'Namespace, Label & Selector',
      icon: '🏷️',
      explain:
        'Namespace chia cluster thành các không gian logic (dev, staging, prod) để gắn RBAC và Quota. Label là cặp key-value gắn lên object; Selector dùng để lọc và liên kết object.',
      tip: 'Dùng `kubectl explain deployment.spec` để tra cứu cấu trúc YAML ngay trong terminal.',
      example: 'kubectl get pods -n prod -l app=order-api',
    },
  ],
  diagram: {
    title: 'Kiến trúc Kubernetes & Vòng lặp Reconcile',
    caption: 'Từ `kubectl apply` qua APIServer, etcd, Scheduler đến kubelet trên Worker Node',
    nodes: [
      { id: 'api', label: 'kube-apiserver', desc: 'Cổng REST duy nhất', layer: 'l1' },
      { id: 'etcd', label: 'etcd', desc: 'Lưu Desired State', layer: 'l1' },
      { id: 'ctrl', label: 'Controller & Scheduler', desc: 'Reconcile & gán Node', layer: 'l2' },
      { id: 'node', label: 'Worker (kubelet + runtime)', desc: 'Chạy Pod thực tế', layer: 'l3' },
    ],
    flows: [
      ['api', 'etcd', 'Persist YAML'],
      ['ctrl', 'api', 'Watch & Reconcile'],
      ['api', 'node', 'Schedule Pod'],
    ],
  },
  demos: [
    {
      id: 'k8s-deployment-yaml',
      label: 'YAML: Deployment chuẩn với RollingUpdate',
      language: 'yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  selector:
    matchLabels:
      app: web-app
  template:
    metadata:
      labels:
        app: web-app
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80`,
    },
    {
      id: 'js-reconcile-loop-sim',
      label: 'JS: Mô phỏng Reconciliation Loop của ReplicaSet',
      language: 'javascript',
      code: `function reconcile(desiredReplicas, actualPods) {
  const running = actualPods.filter((p) => p.status === 'Running');
  if (running.length < desiredReplicas) {
    return { action: 'SCALE_UP', createCount: desiredReplicas - running.length };
  }
  if (running.length > desiredReplicas) {
    return { action: 'SCALE_DOWN', deleteCount: running.length - desiredReplicas };
  }
  return { action: 'NO_OP', running: running.length };
}

console.log(reconcile(3, [{ status: 'Running' }, { status: 'Running' }]));
console.log(reconcile(3, [{ status: 'Running' }, { status: 'Running' }, { status: 'Running' }]));`,
    },
  ],
  caseStudy: {
    id: 'case-crashloop-debug',
    title: 'Debug Deployment kẹt CrashLoopBackOff sau khi release',
    scenario:
      'Sau khi deploy phiên bản `v2.1.0`, Pod mới liên tục rơi vào `CrashLoopBackOff`, trong khi 2 Pod cũ vẫn đang phục vụ traffic.',
    context: ['Deployment dùng RollingUpdate', 'maxUnavailable: 0', 'Pod mới crash sau 2 giây'],
    steps: [
      {
        title: 'Kiểm tra log của container vừa crash',
        prompt: 'Dùng lệnh nào để xem log trước khi container restart và kiểm tra event?',
        hint: '`kubectl logs <pod> --previous` và `kubectl describe pod <pod>`.',
      },
      {
        title: 'Khôi phục nhanh dịch vụ (Rollback)',
        prompt: 'Làm thế nào quay lại bản `v2.0.0` ổn định ngay lập tức?',
        hint: '`kubectl rollout undo deploy/<tên>` và kiểm tra `kubectl rollout history`.',
      },
    ],
    expertAnalysis:
      'Nhờ `maxUnavailable: 0`, các Pod cũ không bị tắt khi Pod mới chưa Ready, giúp người dùng không bị downtime. Ta xem `kubectl logs --previous` để tìm lỗi config/env, đồng thời chạy `kubectl rollout undo` để khôi phục.',
    rubric: [
      'Dùng `kubectl logs --previous` và `kubectl describe pod`',
      'Hiểu vì sao `maxUnavailable: 0` bảo vệ traffic khi bản mới lỗi',
      'Biết dùng `kubectl rollout undo` để rollback nhanh',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-03',
      title: 'Checklist & Lab Bài 03: K8s Architecture & Deployment',
      filename: '03-kubernetes-architecture-core-objects.md',
      content: `# Bài 03: Kiến trúc Kubernetes & Object lõi
## Mục tiêu
- Nắm Control Plane, Worker Node, Reconciliation Loop và Deployment.
## Thứ cần nắm
- [ ] APIServer, etcd, Scheduler, Controller Manager
- [ ] kubelet, kube-proxy, container runtime
- [ ] Pod, ReplicaSet, Deployment, Namespace, Label/Selector
## Lab
\`\`\`bash
kind create cluster --name hoc
kubectl get nodes -o wide
kubectl create deployment web --image=nginx:1.27-alpine --replicas=3
kubectl rollout undo deployment/web
\`\`\``,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'kind load docker-image',
      body: 'Khi test image build local trên `kind`, nhớ chạy `kind load docker-image <image:tag> --name hoc` để node thấy image.',
    },
    {
      type: 'tip',
      icon: '✅',
      title: 'kubectl explain',
      body: 'Quên tên trường YAML? Chạy `kubectl explain deployment.spec.strategy` để xem tài liệu chuẩn ngay trên máy.',
    },
  ],
  quiz: [
    {
      q: 'Thành phần nào lưu trữ toàn bộ trạng thái (Desired State) của cluster Kubernetes?',
      options: ['kube-proxy', 'etcd', 'kubelet', 'CoreDNS'],
      answer: 1,
      explain: '`etcd` là key-value store phân tán lưu trữ toàn bộ cấu hình và trạng thái của Kubernetes cluster.',
    },
    {
      q: 'Vì sao không nên tạo Pod trần (bare Pod) cho ứng dụng production?',
      options: [
        'Pod trần không có IP',
        'Pod trần không tự tạo lại nếu Node chết và không hỗ trợ rolling update',
        'Pod trần tốn gấp đôi RAM',
        'Kubernetes cấm tạo Pod trần',
      ],
      answer: 1,
      explain: 'Deployment quản lý ReplicaSet giúp tự phục hồi (self-healing), scale và rolling update không downtime.',
    },
    {
      q: 'Lệnh nào dùng để xem log của container ngay trước lần bị crash trong `CrashLoopBackOff`?',
      options: [
        'kubectl logs <pod> --previous',
        'kubectl get events --all',
        'kubectl exec <pod> -- cat /log',
        'kubectl rollout status',
      ],
      answer: 0,
      explain: 'Cờ `--previous` (`-p`) lấy log của instance container trước đó vừa bị thoát.',
    },
    {
      q: 'Thành phần nào trên Worker Node trực tiếp gọi container runtime để khởi chạy Pod?',
      options: ['kube-scheduler', 'kube-controller-manager', 'kubelet', 'etcd'],
      answer: 2,
      explain: '`kubelet` là agent trên mỗi Worker Node, nhận PodSpec từ APIServer và điều khiển runtime chạy container.',
    },
  ],
}
