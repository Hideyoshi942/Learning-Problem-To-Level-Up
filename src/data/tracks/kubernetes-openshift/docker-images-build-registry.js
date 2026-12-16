export default {
  slug: 'docker-images-build-registry',
  order: 2,
  title: 'Docker Image, Multi-stage Dockerfile, Layer Cache & Registry',
  emoji: '🐳',
  description:
    'Viết Dockerfile chuẩn production: tối ưu layer cache, giảm kích thước với multi-stage build, chạy non-root và quản lý tag trên Registry.',
  project: {
    name: 'Production Multi-stage Non-Root Image',
    desc: 'Đóng gói ứng dụng với multi-stage build, .dockerignore, user non-root và chạy cùng DB bằng Docker Compose.',
  },
  problems: [
    {
      icon: '🐌',
      title: 'Build image mất 5 phút mỗi lần sửa 1 dòng code',
      desc: 'Đặt `COPY . .` trước bước cài dependency khiến Docker mất cache và tải lại toàn bộ thư viện mỗi lần build.',
    },
    {
      icon: '🐘',
      title: 'Image nặng 1.2GB chứa cả compiler và `.git`',
      desc: 'Không dùng multi-stage build và quên `.dockerignore` làm image phình to, chậm pull trên K8s và nhiều lỗ hổng bảo mật.',
    },
    {
      icon: '🔓',
      title: 'Chạy container bằng `root` và dùng tag `:latest`',
      desc: 'Tiềm ẩn rủi ro bảo mật khi bị RCE và không thể rollback chính xác khi `:latest` bị ghi đè.',
    },
  ],
  concepts: [
    {
      name: 'Layer Cache & Thứ tự lệnh Dockerfile',
      icon: '🧱',
      explain:
        'Mỗi lệnh `FROM/RUN/COPY` tạo một layer. Nếu một layer thay đổi, toàn bộ layer phía sau bị mất cache. Vì vậy luôn copy file khai báo dependency (`package.json`, `pom.xml`) và cài trước khi `COPY . .`.',
      tip: 'Dùng `.dockerignore` để loại bỏ `node_modules`, `.git`, `target/` khỏi build context.',
      example: 'COPY package*.json ./\nRUN npm ci --only=production\nCOPY . .',
    },
    {
      name: 'Multi-stage Build',
      icon: '🏭',
      explain:
        'Stage 1 (`builder`) chứa đầy đủ SDK/compiler để build artifact; Stage 2 (`runtime`) chỉ dùng base image tối giản (`alpine`, `distroless`) và copy artifact sang.',
      tip: 'Multi-stage thường giảm kích thước image từ ~800MB xuống còn 20–180MB.',
      example: 'COPY --from=builder /app/dist /app/dist',
    },
    {
      name: 'CMD vs ENTRYPOINT (Exec Form)',
      icon: '🎯',
      explain:
        '`ENTRYPOINT` định nghĩa tiến trình chính cố định; `CMD` cung cấp tham số mặc định có thể ghi đè khi `docker run`. Luôn viết dạng mảng JSON (`["node", "server.js"]`) để app là PID 1 nhận `SIGTERM`.',
      tip: 'Tránh shell form (`CMD node server.js`) vì `/bin/sh` sẽ nuốt mất tín hiệu `SIGTERM`.',
      example: 'ENTRYPOINT ["java", "-jar", "app.jar"]',
    },
    {
      name: 'Non-root User & Tag Versioning',
      icon: '🛡️',
      explain:
        'Tạo user riêng hoặc dùng user non-root có sẵn (`USER 1001`) để giới hạn quyền nếu container bị xâm nhập. Dùng tag theo version/Git SHA thay vì `:latest`.',
      tip: 'Trên OpenShift, container mặc định chạy với random UID (không phải root).',
      example: 'USER 1001\n# Push tag: registry.io/team/api:v1.4.2-a1b2c3d',
    },
    {
      name: 'Registry, Volume & Docker Compose',
      icon: '📡',
      explain:
        'Registry (Docker Hub, GHCR, Quay, Harbor) lưu trữ và phân phối image. `docker compose` giúp dựng nhanh môi trường dev nhiều service (app + DB) kèm network DNS nội bộ.',
      tip: 'Compose chỉ dùng cho dev/test local; lên production cần Kubernetes/OpenShift.',
      example: 'docker build -t ghcr.io/acme/api:1.0.0 .\ndocker push ghcr.io/acme/api:1.0.0',
    },
  ],
  diagram: {
    title: 'Luồng Multi-stage Build & Layer Cache',
    caption: 'Tách biệt môi trường Build (nặng) và Runtime (tối giản, non-root)',
    nodes: [
      { id: 'ctx', label: 'Build Context + .dockerignore', desc: 'Loại .git, node_modules', layer: 'l1' },
      { id: 'deps', label: 'Stage 1: Cache Dependencies', desc: 'npm ci / mvn dependency', layer: 'l2' },
      { id: 'build', label: 'Stage 1: Compile Artifact', desc: 'Tạo binary / JAR / dist', layer: 'l2' },
      { id: 'run', label: 'Stage 2: Runtime Non-Root', desc: 'Distroless / Alpine + USER 1001', layer: 'l3' },
    ],
    flows: [
      ['ctx', 'deps', 'Copy manifest'],
      ['deps', 'build', 'Cached layer'],
      ['build', 'run', 'COPY --from=builder'],
    ],
  },
  demos: [
    {
      id: 'dockerfile-multistage',
      label: 'Dockerfile: Multi-stage Non-Root chuẩn Production',
      language: 'dockerfile',
      code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src

FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
USER 1001
EXPOSE 8080
ENTRYPOINT ["node", "src/server.js"]`,
    },
    {
      id: 'js-layer-cache-sim',
      label: 'JS: Mô phỏng Docker Layer Cache Hit/Miss',
      language: 'javascript',
      code: `function simulateBuild(changedFile) {
  const steps = [
    { name: 'FROM node:22-alpine', watch: 'base' },
    { name: 'COPY package.json', watch: 'package.json' },
    { name: 'RUN npm ci', watch: 'package.json' },
    { name: 'COPY src/', watch: 'src/' },
  ];
  let invalidated = false;
  return steps.map((s) => {
    if (s.watch === changedFile) invalidated = true;
    return { step: s.name, status: invalidated ? 'REBUILD' : 'CACHED' };
  });
}

console.log('Sửa src/:', simulateBuild('src/'));
console.log('Sửa package.json:', simulateBuild('package.json'));`,
    },
  ],
  caseStudy: {
    id: 'case-slow-bloated-image',
    title: 'Tối ưu CI build image từ 6 phút xuống 35 giây',
    scenario:
      'Pipeline CI/CD của team mất 6 phút để build image Node.js nặng 1.1GB vì mỗi commit đều tải lại `npm install` và đóng gói cả thư mục `.git` cùng devDependencies.',
    context: ['Image hiện tại 1.1GB', 'Dockerfile dùng COPY . . trước RUN npm install', 'Chạy bằng root'],
    steps: [
      {
        title: 'Sửa thứ tự layer và thêm .dockerignore',
        prompt: 'Sắp xếp lại các lệnh COPY/RUN để tận dụng layer cache.',
        hint: 'Copy `package*.json` trước, chạy `npm ci --omit=dev`, rồi mới `COPY src/`.',
      },
      {
        title: 'Chuyển sang Multi-stage & Non-root',
        prompt: 'Thiết kế stage runtime tối giản và cấu hình user an toàn.',
        hint: 'Dùng `node:22-alpine` hoặc distroless, thêm `USER 1001` và exec-form `ENTRYPOINT`.',
      },
    ],
    expertAnalysis:
      'Tách `COPY package*.json` trước `RUN npm ci --omit=dev` giúp bỏ qua bước tải package khi chỉ sửa source code. Kết hợp `.dockerignore` và multi-stage giảm image xuống ~130MB và tăng tốc pull trên K8s.',
    rubric: [
      'Đặt COPY dependency manifest trước COPY source code',
      'Thêm .dockerignore loại bỏ .git và node_modules',
      'Dùng multi-stage build + USER non-root + exec form',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-02',
      title: 'Checklist & Lab Bài 02: Docker Image & Build',
      filename: '02-docker-images-build.md',
      content: `# Bài 02: Docker, Image, Dockerfile & Registry
## Mục tiêu
- Viết Dockerfile multi-stage, tối ưu cache, chạy non-root.
## Thứ cần nắm
- [ ] CMD vs ENTRYPOINT (exec form)
- [ ] Thứ tự layer cache & .dockerignore
- [ ] Multi-stage build & USER non-root
- [ ] Tránh tag :latest ở production
## Kiến thức bổ trợ
- Podman, Buildah, Trivy scan, cosign`,
    },
  ],
  callouts: [
    {
      type: 'tip',
      icon: '✅',
      title: 'Không nhúng Secret vào Dockerfile',
      body: 'Mọi `ENV` hay `COPY .env` đều lưu vĩnh viễn trong lịch sử layer của image; hãy truyền secret lúc runtime.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh tag :latest',
      body: 'Ở production luôn ghim tag version hoặc Git SHA (hoặc digest `@sha256:...`) để rollback chính xác.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao nên đặt `COPY package.json .` và `RUN npm ci` trước `COPY . .`?',
      options: [
        'Để Docker tái sử dụng layer cache khi chỉ sửa source code',
        'Để image tự động chạy nhanh hơn khi runtime',
        'Vì Docker bắt buộc thứ tự này mới build được',
        'Để tự động xóa node_modules',
      ],
      answer: 0,
      explain: 'Khi `package.json` không đổi, Docker dùng lại cache của bước cài dependency, tiết kiệm thời gian build.',
    },
    {
      q: 'Lợi ích chính của Multi-stage Build là gì?',
      options: [
        'Cho phép chạy nhiều container trong 1 Dockerfile',
        'Loại bỏ compiler/SDK khỏi image cuối, giúp image nhỏ và ít lỗ hổng hơn',
        'Tự động đẩy image lên Docker Hub',
        'Thay thế hoàn toàn Docker Compose',
      ],
      answer: 1,
      explain: 'Stage cuối chỉ chứa runtime tối giản và artifact đã build, giảm kích thước và bề mặt tấn công.',
    },
    {
      q: 'Dạng nào của `ENTRYPOINT` giúp ứng dụng nhận được tín hiệu `SIGTERM` từ Kubernetes?',
      options: [
        'Shell form: `ENTRYPOINT java -jar app.jar`',
        'Exec form: `ENTRYPOINT ["java", "-jar", "app.jar"]`',
        'Comment form: `# ENTRYPOINT`',
        'Cả hai giống hệt nhau',
      ],
      answer: 1,
      explain: 'Exec form chạy trực tiếp tiến trình ứng dụng làm PID 1 nên nhận được SIGTERM thay vì `/bin/sh`.',
    },
    {
      q: 'File `.dockerignore` dùng để làm gì?',
      options: [
        'Bỏ qua các bước kiểm tra bảo mật',
        'Loại bỏ file không cần thiết (.git, node_modules) khỏi build context gửi lên Docker daemon',
        'Ẩn Dockerfile khỏi Git',
        'Tắt layer cache',
      ],
      answer: 1,
      explain: '`.dockerignore` giúp build context nhỏ gọn, build nhanh hơn và tránh lộ file nhạy cảm vào image.',
    },
  ],
}
