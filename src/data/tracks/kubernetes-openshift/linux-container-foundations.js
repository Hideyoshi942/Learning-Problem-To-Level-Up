export default {
  slug: 'linux-container-foundations',
  order: 1,
  title: 'Linux & Container Foundations: Namespaces, Cgroups & OCI',
  emoji: '🐧',
  description:
    'Bản chất container là tiến trình Linux cô lập qua Namespace và giới hạn tài nguyên bằng Cgroup, dùng chung kernel với host theo chuẩn OCI.',
  project: {
    name: 'Container Isolation & Memory Limit Lab',
    desc: 'Chạy container Alpine/Nginx, quan sát PID namespace, kiểm tra cgroup memory limit và vòng đời dữ liệu tầng ghi.',
  },
  problems: [
    {
      icon: '🖥️',
      title: 'Nhầm container là máy ảo (VM) thu nhỏ',
      desc: 'Cố cài SSH, systemd vào container làm image nặng, khởi động chậm và sai triết lý 1 tiến trình chính / container.',
    },
    {
      icon: '💥',
      title: 'Container bị OOMKilled (Exit Code 137) đột ngột',
      desc: 'Không đặt hoặc đặt sai cgroup memory limit khiến app vượt ngưỡng RAM và bị Linux OOM Killer giết ngay lập tức.',
    },
    {
      icon: '🗑️',
      title: 'Mất sạch dữ liệu khi xóa hoặc tạo lại container',
      desc: 'Ghi dữ liệu vào writable layer của container thay vì mount Volume, dẫn đến mất dữ liệu khi `docker rm` hoặc Pod restart.',
    },
  ],
  concepts: [
    {
      name: 'VM vs Container (Shared Kernel)',
      icon: '⚡',
      explain:
        'VM ảo hóa phần cứng và chạy OS + kernel riêng nên nặng và khởi động chậm. Container ảo hóa ở tầng OS, dùng chung Linux kernel với host nên nhẹ và khởi động trong vài trăm mili-giây.',
      tip: 'Vì dùng chung kernel, container Linux không chạy trực tiếp trên Windows kernel mà cần WSL2/Linux VM.',
      example: 'docker run --rm alpine uname -r  # Trả về đúng kernel của host/WSL2',
    },
    {
      name: 'Linux Namespaces (Cô lập tầm nhìn)',
      icon: '🔒',
      explain:
        'Namespace giới hạn những gì một tiến trình nhìn thấy: PID (tiến trình), NET (IP/port), MNT (filesystem), UTS (hostname), IPC, USER. Nhờ đó tiến trình trong container nghĩ mình là PID 1 độc lập.',
      tip: 'Nếu chạy `CMD java -jar app.jar` (shell form), `/bin/sh` sẽ là PID 1 và không forward SIGTERM cho Java.',
      example: 'docker run --rm alpine ps aux  # Chỉ thấy PID 1 bên trong container',
    },
    {
      name: 'Control Groups / cgroups (Giới hạn tài nguyên)',
      icon: '📊',
      explain:
        'Cgroup đo lường và giới hạn CPU, RAM, Disk I/O cho nhóm tiến trình. Khi tiến trình vượt cgroup memory limit, Linux kernel kích hoạt OOM Killer (Exit Code 137).',
      tip: 'Luôn đặt `--memory` và hiểu rõ app (như JVM) dùng bao nhiêu RAM ngoài heap.',
      example: 'docker run -d --memory=64m --name mem alpine sleep 3600',
    },
    {
      name: 'Union Filesystem & Writable Layer',
      icon: '🧅',
      explain:
        'Image gồm nhiều layer chỉ đọc (read-only) xếp chồng lên nhau. Khi container chạy, runtime gắn thêm một layer ghi mỏng ở trên cùng (Copy-on-Write) và layer này biến mất khi xóa container.',
      tip: 'Dữ liệu cần lưu lâu dài (DB, upload) bắt buộc phải tách ra Volume hoặc Object Storage.',
      example: 'docker diff <container_id>  # Xem các file vừa thay đổi ở layer ghi',
    },
    {
      name: 'Chuẩn OCI & Container Runtime (containerd / CRI-O)',
      icon: '📦',
      explain:
        'OCI (Open Container Initiative) chuẩn hóa định dạng image và runtime (`runc`). Nhờ OCI, image build bằng Docker chạy được trên `containerd` (K8s) và `CRI-O` (OpenShift).',
      tip: 'Kubernetes và OpenShift không cần Docker Engine để chạy container.',
      example: 'docker -> containerd -> runc (Linux namespaces + cgroups)',
    },
  ],
  diagram: {
    title: 'Kiến trúc cô lập Container trên Linux Host',
    caption: 'Shared Kernel + Namespaces + Cgroups + OCI Layers',
    nodes: [
      { id: 'host', label: 'Linux Host Kernel', desc: 'Dùng chung cho mọi container', layer: 'l1' },
      { id: 'ns', label: 'Namespaces (PID/NET/MNT)', desc: 'Cô lập tầm nhìn tiến trình', layer: 'l2' },
      { id: 'cg', label: 'cgroups v2', desc: 'Giới hạn CPU / RAM / I/O', layer: 'l2' },
      { id: 'oci', label: 'OCI Image + RW Layer', desc: 'Read-only layers + Copy-on-Write', layer: 'l3' },
    ],
    flows: [
      ['host', 'ns', 'Isolate'],
      ['host', 'cg', 'Limit'],
      ['ns', 'oci', 'Mount RootFS'],
      ['cg', 'oci', 'Enforce OOM/CFS'],
    ],
  },
  demos: [
    {
      id: 'docker-basics-cli',
      label: 'CLI: Kiểm tra Namespace, Cgroup & Lifecycle',
      language: 'bash',
      code: `# 1. Xem PID 1 trong container (PID Namespace)
docker run --rm alpine ps aux

# 2. Giới hạn RAM 64MB và kiểm tra stats (cgroup)
docker run -d --memory=64m --name mem-demo alpine sleep 3600
docker stats --no-stream mem-demo
docker rm -f mem-demo`,
    },
    {
      id: 'js-cgroup-oom-sim',
      label: 'JS: Mô phỏng Cgroup Memory & OOMKilled (137)',
      language: 'javascript',
      code: `function checkCgroupMemory(limitMb, heapMb, nativeMb) {
  const used = heapMb + nativeMb;
  if (used > limitMb) {
    return { status: 'OOMKilled', exitCode: 137, usedMb: used, limitMb };
  }
  return { status: 'Running', exitCode: 0, headroomMb: limitMb - used };
}

console.log('Safe:', checkCgroupMemory(512, 350, 100));
console.log('OOM:', checkCgroupMemory(512, 420, 130));`,
    },
  ],
  caseStudy: {
    id: 'case-container-oom-loss',
    title: 'Sự cố Container mất dữ liệu và bị Exit Code 137',
    scenario:
      'Một service báo cáo chạy bằng Docker trên server staging bất ngờ restart liên tục với Exit Code 137, đồng thời toàn bộ file PDF xuất ra trong ngày bị mất sạch sau khi restart.',
    context: ['Docker container limit 512MB RAM', 'Không gắn Volume', 'App lưu file vào /app/reports'],
    steps: [
      {
        title: 'Chẩn đoán nguyên nhân Exit Code 137',
        prompt: 'Exit Code 137 có ý nghĩa gì ở tầng Linux/cgroup và tại sao app bị kill?',
        hint: '137 = 128 + 9 (SIGKILL), thường do Linux OOM Killer khi vượt memory limit.',
      },
      {
        title: 'Giải quyết bài toán mất dữ liệu',
        prompt: 'Đề xuất cách lưu trữ để file báo cáo không mất khi container bị tạo lại.',
        hint: 'Dùng Docker Volume hoặc Object Storage (S3/MinIO) thay vì writable layer.',
      },
    ],
    expertAnalysis:
      'Exit Code 137 là SIGKILL từ cgroup OOM Killer khi tổng RSS + page cache vượt 512MB. Cần kiểm tra memory leak/tăng limit hợp lý, đồng thời chuyển `/app/reports` sang Volume hoặc S3 để tách trạng thái khỏi container.',
    rubric: [
      'Giải thích đúng Exit Code 137 (128 + SIGKILL từ OOM Killer)',
      'Phân biệt được writable layer tạm thời và Volume bền vững',
      'Đề xuất giải pháp tách storage ra ngoài container',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-01',
      title: 'Checklist & Lab Bài 01: Linux & Container',
      filename: '01-linux-container-foundations.md',
      content: `# Bài 01: Linux & Container nền tảng
## Mục tiêu
- Phân biệt VM vs Container, hiểu Namespace & Cgroup.
## Thứ cần nắm
- [ ] Phân biệt image vs container
- [ ] Nêu được các namespace (PID, NET, MNT, UTS, IPC, USER)
- [ ] Hiểu cgroup giới hạn CPU/RAM và Exit Code 137
## Kiến thức bổ trợ
- OCI spec, containerd, CRI-O, runc
## Lab
\`\`\`bash
docker run --rm alpine ps aux
docker run -d --memory=64m --name mem alpine sleep 3600
docker stats --no-stream mem && docker rm -f mem
\`\`\``,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: '1 Container = 1 Tiến trình chính',
      body: 'Container không phải VM; hãy giữ mỗi container làm tốt 1 việc và ghi log ra stdout/stderr.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Exit Code 137',
      body: 'Luôn kiểm tra `docker inspect` hoặc `kubectl describe pod` xem `OOMKilled: true` khi thấy mã thoát 137.',
    },
  ],
  quiz: [
    {
      q: 'Thành phần nào của Linux chịu trách nhiệm giới hạn RAM và CPU cho container?',
      options: ['Linux Namespaces', 'Control Groups (cgroups)', 'iptables', 'systemd'],
      answer: 1,
      explain: 'Namespaces cô lập tầm nhìn (PID, NET, MNT...), còn cgroups giới hạn và đo lường tài nguyên CPU, RAM, I/O.',
    },
    {
      q: 'Tại sao dữ liệu ghi vào trong container bị mất sau khi chạy `docker rm`?',
      options: [
        'Docker tự động mã hóa và xóa sau 5 phút',
        'Dữ liệu nằm trên writable layer tạm thời gắn với vòng đời container',
        'Linux kernel không cho phép container ghi file',
        'Do image bị hỏng',
      ],
      answer: 1,
      explain: 'Writable layer (Copy-on-Write) bị hủy cùng với container khi xóa; muốn bền vững phải dùng Volume.',
    },
    {
      q: 'Exit Code 137 trên container thường báo hiệu điều gì?',
      options: [
        'Container thoát thành công',
        'Sai cú pháp Dockerfile',
        'Tiến trình bị SIGKILL (thường do OOMKilled vượt RAM limit)',
        'Cổng mạng bị trùng',
      ],
      answer: 2,
      explain: '137 = 128 + 9 (SIGKILL), phổ biến nhất là do Linux OOM Killer giết container vượt memory limit.',
    },
    {
      q: 'Chuẩn OCI giúp ích gì cho hệ sinh thái container?',
      options: [
        'Giúp image Docker chạy được trên nhiều runtime khác nhau như containerd và CRI-O',
        'Tự động scale Pod trên Kubernetes',
        'Thay thế hoàn toàn Linux kernel',
        'Miễn phí dung lượng Docker Hub',
      ],
      answer: 0,
      explain: 'OCI chuẩn hóa image-spec và runtime-spec, giúp Kubernetes (containerd) và OpenShift (CRI-O) chạy chung chuẩn image.',
    },
  ],
}
