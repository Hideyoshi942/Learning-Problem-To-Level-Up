export default {
  slug: 'openshift-scc-operators-pipelines',
  order: 10,
  title: 'OpenShift Nâng Cao: SCC, OLM Operators, Tekton & OpenShift GitOps',
  emoji: '⚡',
  description:
    'Xử lý lỗi permission kinh điển từ SCC (restricted-v2 random UID), vận hành tự động bằng OLM Operators, OpenShift Pipelines (Tekton) và GitOps.',
  project: {
    name: 'Chuyển đổi Docker Image chạy chuẩn trên SCC restricted-v2',
    desc: 'Chẩn đoán lỗi Permission Denied của nginx thường trên OpenShift, sửa Dockerfile với port 8080 + group 0.',
  },
  problems: [
    {
      icon: '🚫',
      title: 'Image chạy ngon trên Docker/kind nhưng lên OpenShift báo `Permission Denied`',
      desc: 'OpenShift ép chạy bằng random UID (thuộc group 0) dưới SCC `restricted-v2`, khiến image bind port 80 hoặc ghi vào thư mục của root bị chặn.',
    },
    {
      icon: '⚠️',
      title: 'Lạm dụng cấp quyền `anyuid` SCC cho mọi ServiceAccount',
      desc: 'Phá vỡ mô hình bảo mật mặc định của OpenShift thay vì sửa Dockerfile cho đúng chuẩn non-root.',
    },
    {
      icon: '🔧',
      title: 'Cài đặt và nâng cấp phần mềm phức tạp (DB, Kafka) thủ công',
      desc: 'Không dùng Operator/OLM nên việc backup, failover và nâng cấp phiên bản dễ xảy ra sai sót.',
    },
  ],
  concepts: [
    {
      name: 'SCC (Security Context Constraints) & Random UID',
      icon: '🔒',
      explain:
        'SCC là cơ chế kiểm soát quyền Pod đặc trưng của OpenShift (tiền thân của Pod Security). Mặc định `restricted-v2` cấp cho container một **UID ngẫu nhiên** thuộc **group 0 (`root` group)**.',
      tip: 'Kiểm tra Pod đang dùng SCC nào bằng `oc get pod <tên> -o jsonpath="{.metadata.annotations.openshift\\.io/scc}"`.',
      example: 'oc get scc',
    },
    {
      name: 'Chuẩn hóa Dockerfile cho OpenShift',
      icon: '🐳',
      explain:
        'Để chạy được dưới `restricted-v2`: (1) Lắng nghe port `>= 1024` (ví dụ `8080`), (2) Gán quyền group `0` cho thư mục app (`chgrp -R 0 /app && chmod -R g=u /app`), (3) Đặt `USER 1001`.',
      tip: 'Với Nginx, dùng sẵn `nginxinc/nginx-unprivileged:alpine` (port 8080, non-root).',
      example: 'RUN chgrp -R 0 /app && chmod -R g=u /app\nUSER 1001\nEXPOSE 8080',
    },
    {
      name: 'Operator & OLM (Operator Lifecycle Manager)',
      icon: '🤖',
      explain:
        'Operator = `CRD` + `Controller` tự động hóa vận hành (cài đặt, backup, nâng cấp). **OLM** quản lý vòng đời Operator qua `Subscription`, `InstallPlan` và `ClusterServiceVersion (CSV)` từ **OperatorHub**.',
      tip: 'OLM giúp nâng cấp Operator an toàn theo kênh (`stable`, `fast`) như cập nhật app trên điện thoại.',
      example: 'oc get csv,subscription -A',
    },
    {
      name: 'OpenShift Pipelines (Tekton) & OpenShift GitOps',
      icon: '🔄',
      explain:
        '**Tekton** chạy CI/CD cloud-native bằng các Pod (`Task`, `Pipeline`, `PipelineRun`) không cần server Jenkins. **OpenShift GitOps** (ArgoCD) đồng bộ manifest từ Git và tích hợp SSO của OpenShift.',
      tip: 'Kết hợp Tekton (CI build/scan/push) + ArgoCD (CD sync) là chuẩn vàng trên OpenShift.',
      example: 'tkn pipeline start build-and-deploy --showlog',
    },
    {
      name: 'MachineConfigOperator (MCO) & Nâng cấp OTA',
      icon: '🖥️',
      explain:
        'OpenShift quản lý cả hệ điều hành RHCOS bên dưới Node bằng `MachineConfigOperator`. Quản trị viên nâng cấp toàn bộ cluster (control plane + worker OS) chỉ bằng 1 thao tác khai báo.',
      tip: 'Không SSH vào Node OpenShift để sửa tay; mọi cấu hình OS phải đi qua `MachineConfig`.',
      example: 'oc get clusterversion',
    },
  ],
  diagram: {
    title: 'Cơ chế OpenShift SCC restricted-v2 & CI/CD',
    caption: 'Random UID (group 0) + Tekton CI + OLM Operators + ArgoCD',
    nodes: [
      { id: 'scc', label: 'SCC restricted-v2', desc: 'Cấp Random UID, group 0', layer: 'l1' },
      { id: 'pod', label: 'App Pod (Port 8080)', desc: 'chmod g=u /app', layer: 'l2' },
      { id: 'olm', label: 'OLM + OperatorHub', desc: 'Subscription -> CSV', layer: 'l2' },
      { id: 'cicd', label: 'Tekton + OpenShift GitOps', desc: 'Cloud-native CI/CD', layer: 'l3' },
    ],
    flows: [
      ['scc', 'pod', 'Enforce non-root UID'],
      ['olm', 'pod', 'Manage stateful apps'],
      ['cicd', 'pod', 'Build & Sync'],
    ],
  },
  demos: [
    {
      id: 'dockerfile-openshift-ready',
      label: 'Dockerfile: Chuẩn chạy được trên cả K8s & OpenShift',
      language: 'dockerfile',
      code: `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
# Mở quyền cho group 0 để tương thích random UID của OpenShift SCC
RUN chgrp -R 0 /app && chmod -R g=u /app
USER 1001
EXPOSE 8080
ENTRYPOINT ["node", "server.js"]`,
    },
    {
      id: 'js-scc-validator-sim',
      label: 'JS: Kiểm tra Image có qua được SCC restricted-v2 không',
      language: 'javascript',
      code: `function checkSccRestrictedV2(cfg) {
  const errors = [];
  if (cfg.runAsUser === 0) errors.push('Cấm chạy UID 0 (root)');
  if (cfg.port < 1024) errors.push('Không được bind privileged port < 1024');
  if (!cfg.groupZeroWritable) errors.push('Thư mục app cần quyền ghi cho group 0 (chmod g=u)');
  return errors.length === 0 ? { pass: true } : { pass: false, errors };
}

console.log('nginx:latest:', checkSccRestrictedV2({ runAsUser: 0, port: 80, groupZeroWritable: false }));
console.log('unprivileged:', checkSccRestrictedV2({ runAsUser: 1001, port: 8080, groupZeroWritable: true }));`,
    },
  ],
  caseStudy: {
    id: 'case-scc-permission-denied',
    title: 'Sửa lỗi `nginx:latest` crash trên OpenShift vì SCC restricted-v2',
    scenario:
      'Team đưa image `nginx:latest` (chạy bình thường trên `kind`) lên OpenShift thì Pod báo `CrashLoopBackOff` với log: `mkdir() "/var/cache/nginx/client_temp" failed (13: Permission denied)` và `bind() to 0.0.0.0:80 failed`.',
    context: ['Project dùng SCC restricted-v2 mặc định', 'Không được phép cấp quyền anyuid'],
    steps: [
      {
        title: 'Phân tích 2 lỗi permission',
        prompt: 'Tại sao Nginx không ghi được `/var/cache/nginx` và không bind được port 80?',
        hint: 'OpenShift cấp random UID không phải root nên không bind được port < 1024 và không ghi được thư mục chỉ root sở hữu.',
      },
      {
        title: 'Đề xuất cách khắc phục đúng chuẩn',
        prompt: 'Sửa cấu hình hoặc đổi base image thế nào để chạy được dưới `restricted-v2`?',
        hint: 'Dùng `nginxinc/nginx-unprivileged:alpine` (port 8080) hoặc `chgrp -R 0` + `chmod -R g=u` và đổi listen port sang 8080.',
      },
    ],
    expertAnalysis:
      'Không nên cấp `anyuid` vì làm giảm bảo mật. Giải pháp sạch nhất là dùng `nginxinc/nginx-unprivileged:alpine` lắng nghe cổng 8080, hoặc tự cấu hình `chgrp -R 0` và `chmod -R g=u` cho các thư mục cache/pid của Nginx.',
    rubric: [
      'Giải thích đúng cơ chế random UID thuộc group 0 của `restricted-v2`',
      'Nêu được giới hạn privileged port (< 1024)',
      'Đưa ra giải pháp `nginx-unprivileged` hoặc `chgrp 0 / chmod g=u` + port 8080',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-10',
      title: 'Checklist & Lab Bài 10: OpenShift Nâng Cao',
      filename: '10-openshift-advanced.md',
      content: `# Bài 10: OpenShift Nâng Cao
## Mục tiêu
- Xử lý SCC restricted-v2, hiểu OLM Operators, Tekton và OpenShift GitOps.
## Thứ cần nắm
- [ ] Random UID + group 0 + port >= 1024
- [ ] OLM: Subscription, InstallPlan, CSV
- [ ] Tekton Pipelines & OpenShift GitOps`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh lạm dụng anyuid',
      body: 'Chỉ cấp `anyuid` cho phần mềm legacy không thể sửa code/Dockerfile; mọi app mới phải chạy được dưới `restricted-v2`.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Portability',
      body: 'Một Dockerfile chạy được dưới OpenShift `restricted-v2` thì chắc chắn chạy ngon trên mọi Kubernetes cluster khác.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao image `nginx:latest` mặc định thường lỗi khi chạy trên OpenShift?',
      options: [
        'OpenShift không hỗ trợ Nginx',
        'SCC `restricted-v2` chạy container bằng random UID nên không bind được port 80 và không ghi được thư mục của root',
        'Nginx cần GPU',
        'Do thiếu Helm',
      ],
      answer: 1,
      explain: 'Port < 1024 và thư mục thuộc sở hữu `root` bị chặn khi container chạy bằng random UID non-root.',
    },
    {
      q: 'Hai lệnh Dockerfile nào giúp random UID của OpenShift đọc/ghi được thư mục `/app`?',
      options: [
        'USER root && chmod 777 /',
        'chgrp -R 0 /app && chmod -R g=u /app',
        'EXPOSE 80 && CMD sh',
        'apt-get install sudo',
      ],
      answer: 1,
      explain: 'Random UID trên OpenShift luôn thuộc group `0`, nên cấp quyền cho group `0` (`g=u`) giúp app ghi được file.',
    },
    {
      q: 'Thành phần nào trong OpenShift quản lý việc cài đặt và nâng cấp Operator từ OperatorHub?',
      options: ['kube-proxy', 'OLM (Operator Lifecycle Manager)', 'CoreDNS', 'S2I'],
      answer: 1,
      explain: 'OLM quản lý `Subscription`, `InstallPlan` và `ClusterServiceVersion` (CSV) của các Operator.',
    },
    {
      q: 'OpenShift Pipelines được xây dựng dựa trên dự án mã nguồn mở nào?',
      options: ['Jenkins', 'Tekton', 'GitHub Actions', 'TravisCI'],
      answer: 1,
      explain: 'OpenShift Pipelines dựa trên Tekton — chạy các bước CI/CD dưới dạng Pod Kubernetes.',
    },
  ],
}
