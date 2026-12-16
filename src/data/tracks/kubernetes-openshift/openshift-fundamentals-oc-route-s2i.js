export default {
  slug: 'openshift-fundamentals-oc-route-s2i',
  order: 9,
  title: 'OpenShift Cơ Bản: Project, Route, S2I, ImageStream & oc CLI',
  emoji: '🟥',
  description:
    'Hiểu sự khác biệt giữa OpenShift và Kubernetes thuần, làm chủ `oc` CLI, Project, Route (Edge/Passthrough/Re-encrypt), ImageStream và Source-to-Image (S2I).',
  project: {
    name: 'Deploy App lên Red Hat Developer Sandbox bằng oc & S2I',
    desc: 'Đăng nhập Sandbox bằng `oc login`, tạo Project, build trực tiếp từ Git qua S2I và mở URL HTTPS bằng Route.',
  },
  problems: [
    {
      icon: '🌐',
      title: 'Viết `kind: Ingress` hoặc `Route` nhầm giữa K8s thuần và OpenShift',
      desc: 'K8s thuần không có `Route`; còn trên OpenShift, `Route` tích hợp sẵn HAProxy router với 3 chế độ TLS rất mạnh.',
    },
    {
      icon: '🔑',
      title: 'Token `oc login` trên Developer Sandbox hết hạn sau 24 giờ',
      desc: 'Không biết lấy lại token từ Web Console hoặc nhầm lẫn context giữa `kind` và `OpenShift`.',
    },
    {
      icon: '📦',
      title: 'Chưa tận dụng `ImageStream` và `S2I`',
      desc: 'Tốn công dựng registry ngoài và viết Dockerfile cho các app chuẩn (Node/Java/Python) trong khi OpenShift có sẵn S2I.',
    },
  ],
  concepts: [
    {
      name: 'OpenShift vs Kubernetes thuần',
      icon: '🏗️',
      explain:
        'OpenShift = Kubernetes + RHCOS + CRI-O + OVN-Kubernetes + HAProxy Router + Internal Registry + Web Console + Monitoring + OperatorHub. K8s thuần chỉ là lõi điều phối, bạn phải tự ghép các mảnh còn lại.',
      tip: 'Mọi kiến thức K8s (Pod, Deployment, Service, ConfigMap, PVC) đều chạy y nguyên trên OpenShift.',
      example: 'oc get nodes  # Tương thích 100% với kubectl get nodes',
    },
    {
      name: 'oc CLI & Project (Namespace + Isolation)',
      icon: '💻',
      explain:
        '`oc` là bản mở rộng của `kubectl`, bổ sung lệnh thân thiện như `oc login`, `oc new-project`, `oc new-app`, `oc expose`, `oc rsh`. `Project` là K8s `Namespace` có thêm annotation UID range và RBAC mặc định.',
      tip: 'Dùng `oc project <tên>` để chuyển nhanh namespace làm việc.',
      example: 'oc new-project hoc-openshift && oc new-app https://github.com/sclorg/nodejs-ex.git',
    },
    {
      name: 'Route & 3 chế độ TLS (Edge, Passthrough, Re-encrypt)',
      icon: '🛣️',
      explain:
        '`Route` phơi bày Service ra ngoài qua HAProxy Router với domain tự động. `Edge`: giải mã TLS tại Router; `Passthrough`: đẩy thẳng TLS xuống Pod; `Re-encrypt`: Router giải mã rồi mã hóa lại tới Pod.',
      tip: 'Dùng `oc create route edge --service=my-svc` để có HTTPS ngay lập tức.',
      example: 'oc expose svc/nodejs-ex && oc get route',
    },
    {
      name: 'ImageStream & ImageStreamTag',
      icon: '🏷️',
      explain:
        '`ImageStream` là lớp trừu tượng trỏ tới các image trong Internal Registry hoặc registry ngoài. Khi tag mới được đẩy vào, OpenShift có thể tự động kích hoạt rollout.',
      tip: 'Giúp tách biệt tên logic của image khỏi URL registry vật lý.',
      example: 'oc get is  # Liệt kê các ImageStream trong Project',
    },
    {
      name: 'BuildConfig & Source-to-Image (S2I)',
      icon: '⚙️',
      explain:
        '`S2I` lấy source code từ Git, kết hợp với builder image (Java, Node, Go, Python) để tự động build ra OCI image và đẩy vào Internal Registry mà không cần viết Dockerfile.',
      tip: 'Theo dõi log build trực tiếp bằng `oc logs -f bc/<tên>`.',
      example: 'oc start-build nodejs-ex --follow',
    },
  ],
  diagram: {
    title: 'Luồng Source-to-Image (S2I) & Route trên OpenShift',
    caption: 'Git Repo -> BuildConfig (S2I) -> ImageStream -> Deployment -> Service -> Route',
    nodes: [
      { id: 'git', label: 'Git Repository', desc: 'Source code', layer: 'l1' },
      { id: 's2i', label: 'BuildConfig (S2I)', desc: 'Build không cần Dockerfile', layer: 'l2' },
      { id: 'is', label: 'ImageStream', desc: 'Internal Registry', layer: 'l2' },
      { id: 'route', label: 'Service -> Route (HTTPS)', desc: 'HAProxy Edge/Re-encrypt', layer: 'l3' },
    ],
    flows: [
      ['git', 's2i', 'oc new-app'],
      ['s2i', 'is', 'Push image'],
      ['is', 'route', 'Deploy & Expose'],
    ],
  },
  demos: [
    {
      id: 'oc-s2i-workflow',
      label: 'CLI: Quy trình S2I & Expose Route trên OpenShift',
      language: 'bash',
      code: `# 1. Đăng nhập Red Hat Developer Sandbox
oc login --token=sha256~xxxx --server=https://api.sandbox.x8i5.p1.openshiftapps.com:6443

# 2. Tạo app từ Git bằng S2I và mở Route HTTPS
oc new-app https://github.com/sclorg/nodejs-ex.git --name=demo-web
oc logs -f bc/demo-web
oc create route edge --service=demo-web
oc get route demo-web`,
    },
    {
      id: 'js-route-tls-sim',
      label: 'JS: Mô phỏng 3 chế độ TLS của OpenShift Route',
      language: 'javascript',
      code: `function routeTraffic(mode) {
  if (mode === 'edge') return 'Client --(TLS)--> Router --(HTTP)--> Pod';
  if (mode === 'passthrough') return 'Client --(TLS)--> Router --(TLS gốc)--> Pod';
  if (mode === 'reencrypt') return 'Client --(TLS 1)--> Router --(TLS 2 nội bộ)--> Pod';
  return 'Unknown mode';
}

console.log('Edge:', routeTraffic('edge'));
console.log('Re-encrypt:', routeTraffic('reencrypt'));`,
    },
  ],
  caseStudy: {
    id: 'case-openshift-route-tls',
    title: 'Chọn chế độ TLS cho OpenShift Route trong hệ thống ngân hàng',
    scenario:
      'Một ứng dụng backend tài chính chạy trên OpenShift yêu cầu dữ liệu phải được mã hóa đầu-cuối (từ trình duyệt đến tận Pod), nhưng Router vẫn cần đọc HTTP header để định tuyến theo path `/api/v1`.',
    context: ['Yêu cầu mã hóa đến tận Pod', 'Router cần inspect path HTTP', 'OpenShift Route'],
    steps: [
      {
        title: 'Loại trừ Edge và Passthrough',
        prompt: 'Tại sao `Edge` và `Passthrough` không đáp ứng đồng thời cả 2 yêu cầu?',
        hint: '`Edge` gửi HTTP thường từ Router vào Pod; `Passthrough` không cho Router đọc HTTP path.',
      },
      {
        title: 'Chọn chế độ phù hợp',
        prompt: 'Chế độ nào của OpenShift Route đáp ứng được cả hai?',
        hint: '`Re-encrypt`: Router giải mã TLS ngoài để định tuyến, sau đó mã hóa lại bằng TLS nội bộ tới Pod.',
      },
    ],
    expertAnalysis:
      '`Re-encrypt` là lựa chọn chuẩn cho yêu cầu zero-trust: Router chấm dứt TLS public (có thể dùng cert Let’s Encrypt), kiểm tra host/path, rồi tạo kết nối TLS mới tới Pod bằng Service Serving Certificate nội bộ của OpenShift.',
    rubric: [
      'Phân biệt chính xác `Edge`, `Passthrough`, `Re-encrypt`',
      'Giải thích được vì sao `Passthrough` không inspect được HTTP path',
      'Chọn đúng `Re-encrypt` cho bài toán mã hóa đầu-cuối + path routing',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-09',
      title: 'Checklist & Lab Bài 09: OpenShift Cơ Bản',
      filename: '09-openshift-fundamentals.md',
      content: `# Bài 09: OpenShift Cơ Bản
## Mục tiêu
- Nắm OpenShift vs K8s, oc CLI, Project, Route, ImageStream, S2I.
## Thứ cần nắm
- [ ] oc login, oc new-project, oc new-app, oc expose
- [ ] Route TLS: Edge, Passthrough, Re-encrypt
- [ ] ImageStream & BuildConfig (S2I)`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Red Hat Developer Sandbox',
      body: 'Bạn có thể đăng ký miễn phí tại developers.redhat.com/developer-sandbox để thực hành OpenShift 4 thật trên cloud mà không cần RAM lớn.',
    },
    {
      type: 'tip',
      icon: '✅',
      title: 'oc = kubectl +',
      body: 'Đừng lo phải học lại từ đầu: mọi file YAML Deployment/Service của Kubernetes đều chạy bình thường với `oc apply -f`.',
    },
  ],
  quiz: [
    {
      q: 'Chế độ TLS nào của OpenShift `Route` đẩy thẳng kết nối TLS từ client xuống Pod mà Router không giải mã?',
      options: ['Edge', 'Passthrough', 'Re-encrypt', 'PlainHTTP'],
      answer: 1,
      explain: '`Passthrough` chuyển tiếp luồng TLS nguyên vẹn xuống Pod để Pod tự giải mã.',
    },
    {
      q: 'Source-to-Image (S2I) trên OpenShift dùng để làm gì?',
      options: [
        'Tự động build source code từ Git thành OCI image chạy được mà không cần viết Dockerfile',
        'Tạo máy ảo Windows',
        'Quản lý database PostgreSQL',
        'Thay thế hoàn toàn Git',
      ],
      answer: 0,
      explain: 'S2I kết hợp source code với builder image chuẩn (Java, Node, Python...) để tạo image tự động.',
    },
    {
      q: '`Project` trong OpenShift thực chất là gì?',
      options: [
        'Một cluster riêng biệt',
        'Một Kubernetes Namespace được bổ sung thêm annotation quản lý và RBAC/UID range mặc định',
        'Một loại Service',
        'Một công cụ CI/CD',
      ],
      answer: 1,
      explain: 'Project bọc quanh K8s Namespace để cô lập người dùng và cấp dải UID tự động.',
    },
    {
      q: 'Lệnh nào trên `oc` tạo nhanh một Route từ Service có sẵn?',
      options: ['oc expose svc/<name>', 'oc push route', 'oc ingress create', 'oc start-build'],
      answer: 0,
      explain: '`oc expose svc/<name>` tự động tạo đối tượng `Route` trỏ vào Service đó.',
    },
  ],
}
