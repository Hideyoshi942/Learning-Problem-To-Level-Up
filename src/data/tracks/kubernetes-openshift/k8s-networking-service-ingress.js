export default {
  slug: 'k8s-networking-service-ingress',
  order: 4,
  title: 'Kubernetes Networking: Service, CoreDNS, Ingress, Gateway API & NetworkPolicy',
  emoji: '🌐',
  description:
    'Làm chủ mạng phẳng trong K8s: Service (ClusterIP/NodePort/LoadBalancer), CoreDNS, Ingress/TLS, Gateway API và cô lập traffic bằng NetworkPolicy.',
  project: {
    name: 'Multi-Service Routing & Zero-Trust NetworkPolicy Lab',
    desc: 'Kết nối Frontend -> Backend qua CoreDNS, cấu hình Ingress path-based và áp NetworkPolicy deny-all.',
  },
  problems: [
    {
      icon: '🔌',
      title: 'Service tạo xong nhưng gọi bị Connection Refused',
      desc: 'Selector của Service không khớp Label của Pod hoặc `targetPort` không khớp cổng app đang lắng nghe, khiến `EndpointSlice` rỗng.',
    },
    {
      icon: '🚪',
      title: 'Tạo Ingress YAML nhưng không truy cập được từ ngoài',
      desc: 'Cluster chưa cài Ingress Controller (NGINX/Traefik) hoặc thiếu `ingressClassName`.',
    },
    {
      icon: '🔓',
      title: 'Mọi Pod trong cluster gọi thẳng được vào Database',
      desc: 'Mặc định K8s cho phép tất cả traffic giữa các Pod; thiếu `NetworkPolicy` khiến một service bị xâm nhập có thể quét toàn bộ mạng nội bộ.',
    },
  ],
  concepts: [
    {
      name: 'Service & EndpointSlice',
      icon: '🔀',
      explain:
        'Pod có IP tạm thời. Service cung cấp IP ảo ổn định và cân bằng tải tới các Pod khớp `selector`. Danh sách IP Pod sẵn sàng nằm trong `EndpointSlice`.',
      tip: 'Debug Service luôn kiểm tra `kubectl get endpoints <svc>` đầu tiên.',
      example: 'kubectl get endpointslices -l kubernetes.io/service-name=order-api',
    },
    {
      name: 'Các loại Service (ClusterIP, NodePort, LoadBalancer, Headless)',
      icon: '🏷️',
      explain:
        '`ClusterIP` (mặc định, nội bộ cluster), `NodePort` (mở cổng 30000-32767 trên mọi Node), `LoadBalancer` (tích hợp Cloud LB), `Headless` (`clusterIP: None` trả thẳng IP từng Pod cho StatefulSet).',
      tip: 'Không mở `NodePort` trực tiếp ra Internet ở production; hãy đi qua `Ingress` hoặc `LoadBalancer`.',
      example: 'type: ClusterIP  # Chỉ gọi được từ bên trong cluster',
    },
    {
      name: 'CoreDNS (Service Discovery)',
      icon: '🧭',
      explain:
        'Mỗi Service tự động có tên DNS: `<svc>.<namespace>.svc.cluster.local`. Pod cùng namespace chỉ cần gọi `http://<svc>:<port>`.',
      tip: 'Dùng tên ngắn trong cùng namespace, dùng `<svc>.<ns>` khi gọi chéo namespace.',
      example: 'curl http://order-api.backend.svc.cluster.local:8080/health',
    },
    {
      name: 'Ingress & Gateway API',
      icon: '🌉',
      explain:
        'Ingress định tuyến HTTP/HTTPS (host/path) vào nhiều Service và xử lý TLS termination; cần **Ingress Controller** thực thi. **Gateway API** là chuẩn mới tách vai trò hạ tầng (`Gateway`) và ứng dụng (`HTTPRoute`).',
      tip: 'Kết hợp `cert-manager` để tự động cấp và gia hạn chứng chỉ TLS Let’s Encrypt.',
      example: 'kubectl port-forward svc/ingress-nginx-controller -n ingress-nginx 8080:80',
    },
    {
      name: 'NetworkPolicy (Firewall tầng Pod)',
      icon: '🛡️',
      explain:
        'Mặc định mọi Pod nói chuyện tự do. `NetworkPolicy` giới hạn `Ingress`/`Egress` theo `podSelector`, `namespaceSelector` hoặc `ipBlock`. Cần CNI hỗ trợ (Calico, Cilium, OVN-Kubernetes).',
      tip: 'Thực hành tốt: áp policy `default-deny-ingress` cho namespace rồi mở từng luồng cần thiết.',
      example: 'podSelector: {}\npolicyTypes: ["Ingress"]  # Chặn toàn bộ ingress vào namespace',
    },
  ],
  diagram: {
    title: 'Luồng Traffic từ Ngoài vào Pod & NetworkPolicy',
    caption: 'Client -> Ingress Controller -> Service (ClusterIP) -> NetworkPolicy -> Pod',
    nodes: [
      { id: 'client', label: 'External Client', desc: 'HTTPS request', layer: 'l1' },
      { id: 'ing', label: 'Ingress / Gateway', desc: 'TLS + Host/Path routing', layer: 'l2' },
      { id: 'svc', label: 'Service (ClusterIP)', desc: 'CoreDNS + EndpointSlice', layer: 'l2' },
      { id: 'pod', label: 'Pod (App)', desc: 'Được bảo vệ bởi NetworkPolicy', layer: 'l3' },
    ],
    flows: [
      ['client', 'ing', 'HTTPS :443'],
      ['ing', 'svc', 'Route /api'],
      ['svc', 'pod', 'Allow by NetworkPolicy'],
    ],
  },
  demos: [
    {
      id: 'k8s-networkpolicy-yaml',
      label: 'YAML: NetworkPolicy chỉ cho phép API gọi DB',
      language: 'yaml',
      code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-db
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: order-api
      ports:
        - protocol: TCP
          port: 5432`,
    },
    {
      id: 'js-netpol-eval-sim',
      label: 'JS: Mô phỏng kiểm tra NetworkPolicy',
      language: 'javascript',
      code: `function canConnect(sourceLabel, targetLabel, port, policies) {
  const matching = policies.filter((p) => p.target === targetLabel);
  if (matching.length === 0) return true; // Default allow
  return matching.some((p) => p.allowFrom === sourceLabel && p.port === port);
}

const policies = [{ target: 'postgres', allowFrom: 'order-api', port: 5432 }];
console.log('order-api -> postgres:5432:', canConnect('order-api', 'postgres', 5432, policies));
console.log('web-ui -> postgres:5432:', canConnect('web-ui', 'postgres', 5432, policies));`,
    },
  ],
  caseStudy: {
    id: 'case-service-no-endpoints',
    title: 'Service không có Endpoint & Lỗi gọi chéo Namespace',
    scenario:
      'Frontend ở namespace `web` gọi `http://payment-svc:8080` bị lỗi `Could not resolve host`, còn kiểm tra `payment-svc` ở namespace `pay` thì thấy `Endpoints: <none>`.',
    context: ['Frontend ở ns `web`', 'Payment ở ns `pay`', 'Pod payment có label `app: payment-api`'],
    steps: [
      {
        title: 'Sửa lỗi DNS chéo namespace',
        prompt: 'Frontend ở `web` phải gọi `payment-svc` ở `pay` bằng tên DNS nào?',
        hint: '`<service>.<namespace>.svc.cluster.local` hoặc `payment-svc.pay`.',
      },
      {
        title: 'Sửa lỗi `Endpoints: <none>`',
        prompt: 'Tại sao `payment-svc` không tìm thấy Pod nào dù Pod đang Running?',
        hint: 'Kiểm tra `selector` của Service có khớp `app: payment-api` và Pod đã pass `readinessProbe` chưa.',
      },
    ],
    expertAnalysis:
      'Gọi khác namespace phải kèm tên namespace (`http://payment-svc.pay.svc.cluster.local:8080`). Còn `Endpoints: <none>` xảy ra khi `selector` của Service sai label hoặc toàn bộ Pod đang ở trạng thái NotReady.',
    rubric: [
      'Dùng đúng FQDN CoreDNS khi gọi chéo namespace',
      'Kiểm tra `kubectl get endpoints` và đối chiếu `selector` với Pod labels',
      'Biết ReadinessProbe fail cũng làm Pod bị rút khỏi Endpoints',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-04',
      title: 'Checklist & Lab Bài 04: Networking & Ingress',
      filename: '04-networking-service-ingress.md',
      content: `# Bài 04: Networking — Service, DNS, Ingress, NetworkPolicy
## Mục tiêu
- Nắm Service, CoreDNS, Ingress/Gateway API và NetworkPolicy.
## Thứ cần nắm
- [ ] ClusterIP, NodePort, LoadBalancer, Headless
- [ ] DNS: <svc>.<ns>.svc.cluster.local
- [ ] Ingress cần Ingress Controller
- [ ] NetworkPolicy deny-all + whitelist`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'CNI trên kind',
      body: 'CNI mặc định (`kindnet`) của `kind` không thực thi `NetworkPolicy`; muốn test NetworkPolicy cần cài Calico hoặc Cilium.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'OpenShift dùng Route',
      body: 'Trên OpenShift, thay vì Ingress thuần bạn thường dùng `Route` (tích hợp sẵn HAProxy), sẽ học kỹ ở Bài 09.',
    },
  ],
  quiz: [
    {
      q: 'Pod ở namespace `frontend` muốn gọi Service `api` ở namespace `backend` thì dùng tên DNS nào?',
      options: [
        'api',
        'api.backend.svc.cluster.local',
        'backend.api.local',
        'localhost:8080',
      ],
      answer: 1,
      explain: 'Tên đầy đủ của Service trong CoreDNS là `<service>.<namespace>.svc.cluster.local`.',
    },
    {
      q: 'Khi `kubectl get endpoints my-svc` trả về `<none>`, nguyên nhân phổ biến nhất là gì?',
      options: [
        'CoreDNS bị tắt',
        'Selector của Service không khớp label của Pod hoặc Pod chưa Ready',
        'Thiếu Ingress Controller',
        'Node hết dung lượng ổ cứng',
      ],
      answer: 1,
      explain: 'Service chỉ đưa IP của các Pod khớp `selector` và đang ở trạng thái `Ready` vào `Endpoints`/`EndpointSlice`.',
    },
    {
      q: 'Ingress khác Service `LoadBalancer` ở điểm nào?',
      options: [
        'Ingress hoạt động ở tầng HTTP/HTTPS (L7), cho phép 1 IP định tuyến nhiều host/path',
        'Ingress không hỗ trợ TLS',
        'Service LoadBalancer chỉ chạy được trên localhost',
        'Ingress thay thế hoàn toàn ClusterIP',
      ],
      answer: 0,
      explain: 'Ingress định tuyến L7 theo domain/path vào nhiều Service nội bộ, tiết kiệm IP LoadBalancer.',
    },
    {
      q: 'Điều kiện để `NetworkPolicy` có hiệu lực trong cluster là gì?',
      options: [
        'Phải bật trong Dockerfile',
        'CNI plugin của cluster phải hỗ trợ NetworkPolicy (ví dụ Calico, Cilium, OVN-K8s)',
        'Phải dùng kèm StatefulSet',
        'Phải chạy Pod bằng quyền root',
      ],
      answer: 1,
      explain: '`NetworkPolicy` là tài nguyên khai báo; việc thực thi do CNI plugin đảm nhiệm.',
    },
  ],
}
