export default {
  'kubernetes-openshift:linux-container-foundations': {
    mentalModel: {
      summary:
        'Container không phải là máy ảo thu nhỏ; nó là một tiến trình Linux bình thường được đeo "kính thực tế ảo" (Namespaces) để không thấy tiến trình khác và được "khóa van" (cgroups) để không dùng quá RAM/CPU.',
      analogyTitle: 'Chung cư vs Nhà riêng biệt lập',
      analogy:
        'VM giống như nhà riêng có móng, điện, nước riêng (nặng, xây lâu). Container giống như căn hộ chung cư: dùng chung nền móng (Linux kernel) nhưng mỗi căn có khóa cửa và đồng hồ điện nước riêng (Namespace & cgroup).',
    },
    howItWorks: [
      { step: 1, title: 'Đọc OCI Image', detail: 'Runtime (containerd/CRI-O) giải nén các layer chỉ đọc và gắn 1 layer ghi lên trên.' },
      { step: 2, title: 'Tạo Namespaces', detail: 'Tách PID, NET, MNT, UTS, IPC để tiến trình tưởng mình đang chạy trên máy riêng.' },
      { step: 3, title: 'Áp cgroups v2', detail: 'Đặt trần RAM/CPU; nếu vượt RAM limit sẽ bị OOM Killer gửi SIGKILL (137).' },
      { step: 4, title: 'Exec tiến trình PID 1', detail: 'Chạy entrypoint của app; khi xóa container, layer ghi bị hủy.' },
    ],
    comparison: {
      title: 'So sánh Virtual Machine (VM) vs Container',
      headers: ['Tiêu chí', 'Virtual Machine', 'Container'],
      rows: [
        ['Ảo hóa', 'Phần cứng (Hypervisor)', 'Hệ điều hành (Shared Kernel)'],
        ['Khởi động', 'Vài chục giây đến vài phút', 'Vài trăm mili-giây'],
        ['Dung lượng', 'Hàng GB (kèm OS đầy đủ)', 'Vài chục đến vài trăm MB'],
      ],
    },
    whenToUse: [
      'Đóng gói microservice đồng nhất từ máy dev lên production.',
      'Tối ưu mật độ chạy nhiều workload trên cùng máy chủ.',
    ],
    whenNotToUse: [
      'Cần chạy hệ điều hành khác kernel hoàn toàn (ví dụ kernel Windows trên Linux host) mà không dùng VM.',
      'Workload đòi hỏi cô lập phần cứng tuyệt đối (dùng VM hoặc Kata Containers).',
    ],
    misconceptions: [
      { myth: 'Container có Linux kernel riêng bên trong.', reality: 'Mọi container trên cùng host dùng chung 1 kernel của host.' },
      { myth: 'Dữ liệu ghi vào `/tmp` hoặc `/app` trong container sẽ còn mãi.', reality: 'Writable layer biến mất khi container bị xóa; phải dùng Volume.' },
    ],
  },

  'kubernetes-openshift:docker-images-build-registry': {
    mentalModel: {
      summary:
        'Dockerfile tốt giống như xếp hành lý: đặt thứ ít đổi ở dưới (dependencies) để tái sử dụng cache, chỉ mang theo đồ cần dùng lúc chạy (multi-stage), và không giữ chìa khóa két sắt trong vali (no secrets).',
      analogyTitle: 'Xưởng đóng tàu và Tàu ra khơi',
      analogy:
        'Stage builder là xưởng đóng tàu đầy máy hàn, cần cẩu. Stage runtime là con tàu thành phẩm ra khơi: gọn nhẹ, không chở theo cần cẩu.',
    },
    howItWorks: [
      { step: 1, title: 'Gửi Build Context', detail: 'Docker CLI nén thư mục hiện tại (trừ các mục trong `.dockerignore`).' },
      { step: 2, title: 'Kiểm tra Layer Cache', detail: 'Nếu lệnh và file đầu vào không đổi, tái dùng layer cũ.' },
      { step: 3, title: 'Multi-stage Copy', detail: 'Copy artifact từ stage `builder` sang stage `runtime` tối giản.' },
      { step: 4, title: 'Đặt Non-root & Tag', detail: 'Chạy bằng `USER 1001`, push lên registry với tag version/SHA.' },
    ],
    comparison: {
      title: 'Single-stage vs Multi-stage Dockerfile',
      headers: ['Tiêu chí', 'Single-stage', 'Multi-stage'],
      rows: [
        ['Kích thước image', '800MB - 1.5GB', '20MB - 180MB'],
        ['Bề mặt tấn công', 'Cao (chứa curl, gcc, shell)', 'Thấp (distroless/alpine)'],
        ['Tốc độ pull K8s', 'Chậm', 'Nhanh'],
      ],
    },
    whenToUse: [
      'Mọi ứng dụng biên dịch (Go, Java, Rust, TypeScript/React) khi đóng gói production.',
      'Dùng exec-form `ENTRYPOINT` để nhận `SIGTERM` chuẩn xác.',
    ],
    whenNotToUse: [
      'Không dùng tag `:latest` ở production.',
      'Không nhúng `.env` hay API key vào `ENV`/`COPY` trong Dockerfile.',
    ],
    misconceptions: [
      { myth: 'Xóa file ở lệnh `RUN rm` phía sau sẽ làm layer trước nhỏ lại.', reality: 'Layer trước đã đóng băng; muốn nhỏ phải gộp lệnh hoặc dùng multi-stage.' },
      { myth: 'Shell form `CMD java -jar app.jar` vẫn tắt êm khi K8s xóa Pod.', reality: '`/bin/sh` làm PID 1 sẽ nuốt mất `SIGTERM`, gây lỗi 502.' },
    ],
  },

  'kubernetes-openshift:k8s-architecture-core-objects': {
    mentalModel: {
      summary:
        'Kubernetes là một bộ điều nhiệt (thermostat) khổng lồ: bạn đặt nhiệt độ mong muốn (YAML Desired State), và các Controller liên tục đo nhiệt độ thực tế để bật/tắt máy cho khớp.',
      analogyTitle: 'Bộ điều nhiệt thông minh',
      analogy:
        'Bạn không ra lệnh "bật máy lạnh 5 phút" (imperative); bạn đặt "giữ phòng 25°C" (declarative). Nếu cửa mở làm phòng nóng lên (Pod chết), bộ điều nhiệt tự làm lạnh lại.',
    },
    howItWorks: [
      { step: 1, title: 'Apply YAML', detail: '`kubectl` gửi manifest tới `kube-apiserver` để xác thực và lưu vào `etcd`.' },
      { step: 2, title: 'Controller tạo Pod', detail: 'Deployment -> ReplicaSet tạo Pod ở trạng thái `Pending`.' },
      { step: 3, title: 'Scheduler gán Node', detail: '`kube-scheduler` chọn Worker Node đủ CPU/RAM và gán `nodeName`.' },
      { step: 4, title: 'kubelet khởi chạy', detail: '`kubelet` trên Node gọi `containerd`/`CRI-O` pull image và chạy container.' },
    ],
    comparison: {
      title: 'Bare Pod vs ReplicaSet vs Deployment',
      headers: ['Object', 'Tự phục hồi', 'Rolling Update / Rollback'],
      rows: [
        ['Bare Pod', 'Không (mất luôn nếu Node chết)', 'Không'],
        ['ReplicaSet', 'Có (giữ đúng số bản sao)', 'Không tự quản lý phiên bản'],
        ['Deployment', 'Có (qua ReplicaSet)', 'Có (zero-downtime + undo)'],
      ],
    },
    whenToUse: [
      'Dùng `Deployment` cho mọi stateless web/API service.',
      'Dùng `Namespace` để tách môi trường và phân quyền.',
    ],
    whenNotToUse: [
      'Không tạo bare Pod trên production.',
      'Không dùng `Deployment` cho database có trạng thái (hãy dùng `StatefulSet`).',
    ],
    misconceptions: [
      { myth: 'Kubernetes là một công cụ CI/CD build code.', reality: 'Kubernetes chỉ điều phối container; build image là việc của CI hoặc OpenShift S2I.' },
      { myth: '`kubectl apply` chạy xong nghĩa là app đã sẵn sàng.', reality: 'Nó chỉ mới lưu trạng thái mong muốn; cần kiểm tra `kubectl rollout status`.' },
    ],
  },

  'kubernetes-openshift:k8s-networking-service-ingress': {
    mentalModel: {
      summary:
        'IP của Pod luôn thay đổi, nên Service đóng vai trò "số tổng đài cố định" (qua CoreDNS), Ingress là "lễ tân tòa nhà" định tuyến theo domain/path, còn NetworkPolicy là "thẻ từ" chặn truy cập trái phép giữa các phòng.',
      analogyTitle: 'Tổng đài & Lễ tân tòa nhà',
      analogy:
        'Khách ngoài gọi vào Lễ tân (Ingress) theo tên miền. Lễ tân chuyển cuộc gọi vào số máy nhánh cố định (Service) để nối tới nhân viên đang rảnh (Pod Ready).',
    },
    howItWorks: [
      { step: 1, title: 'Service & Selector', detail: 'Service theo dõi Pod khớp label và Ready để ghi IP vào `EndpointSlice`.' },
      { step: 2, title: 'CoreDNS', detail: 'Phân giải `<svc>.<ns>.svc.cluster.local` thành IP ảo `ClusterIP`.' },
      { step: 3, title: 'Ingress / Gateway', detail: 'Ingress Controller nhận HTTP/HTTPS từ ngoài và forward vào Service.' },
      { step: 4, title: 'NetworkPolicy', detail: 'CNI plugin kiểm tra rule Ingress/Egress trước khi cho gói tin vào Pod.' },
    ],
    comparison: {
      title: 'ClusterIP vs NodePort vs LoadBalancer vs Ingress',
      headers: ['Loại', 'Phạm vi', 'Use case'],
      rows: [
        ['ClusterIP', 'Nội bộ cluster', 'Giao tiếp giữa các microservice'],
        ['NodePort', 'Mọi Node IP:30000+', 'Test nhanh, không nên dùng prod'],
        ['LoadBalancer', 'Public IP (Cloud)', '1 Service L4/TCP cần IP riêng'],
        ['Ingress / Route', 'HTTP/HTTPS (L7)', '1 IP định tuyến nhiều domain/path + TLS'],
      ],
    },
    whenToUse: [
      'Dùng `ClusterIP` + CoreDNS cho giao tiếp nội bộ.',
      'Áp `NetworkPolicy` deny-all rồi mở dần để bảo vệ Database.',
    ],
    whenNotToUse: [
      'Không gọi thẳng Pod IP vì Pod sẽ bị thay thế khi restart.',
      'Không tạo Ingress nếu cluster chưa cài Ingress Controller.',
    ],
    misconceptions: [
      { myth: 'Tạo Ingress YAML là tự động có Load Balancer.', reality: 'Phải có Ingress Controller (NGINX/Traefik) chạy trong cluster mới hoạt động.' },
      { myth: 'Kubernetes mặc định chặn các Namespace nói chuyện với nhau.', reality: 'Mặc định mọi Pod đều gọi được nhau; phải viết `NetworkPolicy` mới chặn được.' },
    ],
  },

  'kubernetes-openshift:k8s-config-storage-statefulset': {
    mentalModel: {
      summary:
        'Ứng dụng chuẩn 12-Factor tách code (Image) khỏi cấu hình (ConfigMap/Secret) và dữ liệu (PVC). Với Database cần định danh cố định (`db-0`) và ổ đĩa riêng, ta dùng `StatefulSet`.',
      analogyTitle: 'Nhân viên thời vụ vs Nhân viên giữ kho',
      analogy:
        'Pod của Deployment giống nhân viên thời vụ thay thế lẫn nhau được. Pod của StatefulSet giống thủ kho: mỗi người có tên riêng (`db-0`) và chìa khóa tủ hồ sơ riêng (`PVC`).',
    },
    howItWorks: [
      { step: 1, title: 'Inject Config', detail: 'Pod đọc `ConfigMap`/`Secret` qua env hoặc file mount.' },
      { step: 2, title: 'Yêu cầu Storage', detail: 'Pod hoặc StatefulSet tạo `PVC` yêu cầu dung lượng và Access Mode.' },
      { step: 3, title: 'Dynamic Provisioning', detail: '`StorageClass` gọi CSI driver tạo `PV` và bind vào `PVC`.' },
      { step: 4, title: 'Gắn vào Pod', detail: 'Dữ liệu nằm trên `PV` độc lập với vòng đời Pod.' },
    ],
    comparison: {
      title: 'Deployment vs StatefulSet',
      headers: ['Tiêu chí', 'Deployment', 'StatefulSet'],
      rows: [
        ['Tên Pod', 'Ngẫu nhiên (`api-7d9f...`)', 'Có thứ tự (`db-0`, `db-1`)'],
        ['Storage', 'Dùng chung hoặc không có', 'Mỗi Pod 1 PVC riêng (`volumeClaimTemplates`)'],
        ['Scale/Update', 'Song song', 'Tuần tự theo thứ tự index'],
      ],
    },
    whenToUse: [
      'Dùng `ConfigMap`/`Secret` để dùng chung 1 image cho mọi môi trường.',
      'Dùng `StatefulSet` cho PostgreSQL, Kafka, Redis Cluster.',
    ],
    whenNotToUse: [
      'Không commit Secret YAML plaintext lên Git.',
      'Không gắn 1 PVC `ReadWriteOnce` cho nhiều replica của Deployment.',
    ],
    misconceptions: [
      { myth: 'Kubernetes Secret đã được mã hóa sẵn.', reality: 'Mặc định chỉ là `base64`; cần bật Encryption at Rest hoặc dùng External Secrets.' },
      { myth: 'Xóa PVC thì dữ liệu chắc chắn mất.', reality: 'Tùy `reclaimPolicy`: `Retain` sẽ giữ lại PV và dữ liệu.' },
    ],
  },

  'kubernetes-openshift:k8s-scheduling-resources-autoscaling': {
    mentalModel: {
      summary:
        'Requests là "chỗ đặt trước" để Scheduler xếp chỗ; Limits là "trần tối đa". Kết hợp đúng 3 Probes, `preStop`, `HPA` và `PDB` giúp hệ thống tự co giãn mà không rớt 1 request nào.',
      analogyTitle: 'Đặt bàn nhà hàng & Đèn tín hiệu',
      analogy:
        '`requests` là số ghế bạn đặt trước. `readinessProbe` là biển "Mở cửa/Tạm nghỉ" trước quán; `livenessProbe` là đội sửa chữa chỉ vào khi quán sập hẳn.',
    },
    howItWorks: [
      { step: 1, title: 'Scheduling', detail: 'Scheduler tìm Node đủ `requests` và thỏa `Affinity`/`Taints`/`TopologySpread`.' },
      { step: 2, title: 'Startup & Readiness', detail: 'App khởi động xong mới bật đèn xanh `Readiness` để nhận traffic.' },
      { step: 3, title: 'Autoscaling (HPA)', detail: 'HPA đọc metrics và tăng/giảm replica trong biên `[min, max]`.' },
      { step: 4, title: 'Graceful Shutdown', detail: '`preStop` chờ mạng cập nhật Endpoints rồi mới xử lý `SIGTERM`.' },
    ],
    comparison: {
      title: 'ReadinessProbe vs LivenessProbe vs StartupProbe',
      headers: ['Probe', 'Khi fail thì làm gì?', 'Có nên check DB/Redis?'],
      rows: [
        ['StartupProbe', 'Chặn Liveness/Readiness lúc mới bật', 'Không'],
        ['ReadinessProbe', 'Gỡ Pod khỏi Service Endpoints', 'Có (để ngưng nhận traffic)'],
        ['LivenessProbe', 'Restart container ngay', 'KHÔNG (tránh restart dây chuyền)'],
      ],
    },
    whenToUse: [
      'Luôn đặt `requests` và `memory.limits` cho mọi container production.',
      'Dùng `PDB` + `preStop` cho mọi service có SLA cao.',
    ],
    whenNotToUse: [
      'Không check DB trong `livenessProbe`.',
      'Không đặt `cpu.limit` quá thấp cho app đa luồng nếu gây CFS throttling.',
    ],
    misconceptions: [
      { myth: 'Vượt CPU limit sẽ bị OOMKilled.', reality: 'Vượt CPU limit chỉ bị Linux CFS làm chậm (throttle); vượt Memory limit mới bị OOMKilled.' },
      { myth: 'K8s tự đợi Endpoints cập nhật xong mới gửi SIGTERM.', reality: 'Hai việc chạy song song, nên phải có `preStop: sleep 5`.' },
    ],
  },

  'kubernetes-openshift:k8s-helm-kustomize-gitops': {
    mentalModel: {
      summary:
        'Helm là "trình cài đặt gói" (như apt/npm cho K8s), Kustomize là "lớp phủ vá lỗi" giữ nguyên YAML gốc, còn GitOps (ArgoCD) biến Git thành bảng điều khiển duy nhất cho cả cluster.',
      analogyTitle: 'Bản vẽ gốc + Giấy can',
      analogy:
        'Kustomize giống đặt tờ giấy can (`overlay/prod`) lên bản vẽ gốc (`base`) để sửa vài thông số. ArgoCD giống người thợ liên tục kiểm tra công trình ngoài đời có khớp bản vẽ trên Git không.',
    },
    howItWorks: [
      { step: 1, title: 'Đóng gói (Helm/Kustomize)', detail: 'Render manifest chuẩn cho từng môi trường dev/staging/prod.' },
      { step: 2, title: 'Commit lên GitOps Repo', detail: 'CI cập nhật image tag mới vào Git qua PR.' },
      { step: 3, title: 'ArgoCD Watch & Diff', detail: 'ArgoCD phát hiện `OutOfSync` giữa Git và cluster.' },
      { step: 4, title: 'Sync & Self-Heal', detail: 'Áp dụng thay đổi vào cluster và tự sửa nếu có người chỉnh tay.' },
    ],
    comparison: {
      title: 'Helm vs Kustomize',
      headers: ['Tiêu chí', 'Helm', 'Kustomize'],
      rows: [
        ['Cơ chế', 'Go templates + `values.yaml`', 'YAML thuần + `patches`'],
        ['Tích hợp kubectl', 'Cần cài CLI `helm`', 'Có sẵn (`kubectl apply -k`)'],
        ['Phù hợp nhất', 'Cài third-party stack (Prometheus, Redis)', 'Quản lý microservice nội bộ'],
      ],
    },
    whenToUse: [
      'Dùng Helm khi phân phối hoặc cài đặt phần mềm cộng đồng.',
      'Dùng GitOps (ArgoCD) khi muốn audit mọi thay đổi và chống configuration drift.',
    ],
    whenNotToUse: [
      'Không sửa tay `kubectl edit` khi cluster đang bật ArgoCD `selfHeal`.',
      'Không commit Secret plaintext lên Git.',
    ],
    misconceptions: [
      { myth: 'Dùng ArgoCD thì không cần CI nữa.', reality: 'CI vẫn chạy test, build, quét CVE và push image; ArgoCD chỉ làm phần CD (sync vào cluster).' },
      { myth: 'Kustomize và Helm loại trừ lẫn nhau.', reality: 'Có thể dùng Helm để render base rồi dùng Kustomize patch thêm.' },
    ],
  },

  'kubernetes-openshift:k8s-security-rbac-observability': {
    mentalModel: {
      summary:
        'Bảo mật K8s là phòng thủ nhiều lớp: quét image trước khi vào, kiểm soát quyền bằng RBAC, khóa chặt runtime bằng Pod Security Restricted, và nhìn thấu hệ thống qua Metrics/Logs/Traces.',
      analogyTitle: 'Tòa nhà an ninh & Camera giám sát',
      analogy:
        'RBAC là thẻ từ phân tầng; Admission Policy là bảo vệ cổng kiểm tra đồ mang vào; Prometheus/Loki/OTel là hệ thống camera và cảm biến báo cháy.',
    },
    howItWorks: [
      { step: 1, title: 'Image Scan & Sign', detail: 'Trivy quét CVE, cosign ký image trước khi push.' },
      { step: 2, title: 'Admission & RBAC', detail: 'APIServer kiểm tra `RoleBinding`, Pod Security `Restricted` và Kyverno.' },
      { step: 3, title: 'Runtime Isolation', detail: 'Container chạy non-root, drop `ALL` capabilities, `readOnlyRootFilesystem`.' },
      { step: 4, title: 'Telemetry & Debug', detail: 'Thu thập Metrics/Logs/Traces; dùng `kubectl debug` khi cần soi container tối giản.' },
    ],
    comparison: {
      title: 'Role vs ClusterRole',
      headers: ['Tiêu chí', 'Role', 'ClusterRole'],
      rows: [
        ['Phạm vi', 'Trong 1 Namespace cụ thể', 'Toàn cluster hoặc resource không thuộc namespace (Nodes)'],
        ['Gắn kết', 'RoleBinding', 'ClusterRoleBinding (hoặc RoleBinding để tái sử dụng)'],
        ['Use case', 'Quyền đọc Pod/ConfigMap của 1 app', 'Quyền của Controller, Prometheus hoặc Cluster Admin'],
      ],
    },
    whenToUse: [
      'Tạo `ServiceAccount` riêng với quyền tối thiểu cho mỗi app.',
      'Dùng `kubectl debug` để troubleshoot image distroless.',
    ],
    whenNotToUse: [
      'Không gắn `cluster-admin` cho ứng dụng.',
      'Không ghi log vào file trong container.',
    ],
    misconceptions: [
      { myth: 'Image distroless không có shell thì không debug được.', reality: 'Dùng `kubectl debug -it <pod> --image=busybox` gắn ephemeral container vào cùng network namespace.' },
      { myth: 'Chỉ cần firewall ngoài là đủ bảo vệ cluster.', reality: 'Nếu 1 Pod bị RCE, kẻ tấn công có thể dùng ServiceAccount token để gọi APIServer nếu không siết RBAC.' },
    ],
  },

  'kubernetes-openshift:openshift-fundamentals-oc-route-s2i': {
    mentalModel: {
      summary:
        'OpenShift là bản phân phối Kubernetes doanh nghiệp "đầy đủ đồ nghề": lấy K8s làm lõi và tích hợp sẵn Router (`Route`), Registry (`ImageStream`), Build (`S2I`), Monitoring và Web Console.',
      analogyTitle: 'Xe tự lắp ráp vs Xe thương mại hoàn chỉnh',
      analogy:
        'Kubernetes thuần giống bộ khung + động cơ để bạn tự chọn lốp, phanh, nội thất. OpenShift là chiếc xe hoàn chỉnh đã kiểm định an toàn, lên là chạy.',
    },
    howItWorks: [
      { step: 1, title: 'oc login & Project', detail: 'Đăng nhập cluster và tạo `Project` (Namespace + RBAC + UID range).' },
      { step: 2, title: 'Build với S2I', detail: '`BuildConfig` kéo code từ Git, ghép builder image để tạo OCI image.' },
      { step: 3, title: 'Lưu ImageStream', detail: 'Image được đẩy vào Internal Registry và kích hoạt Deployment.' },
      { step: 4, title: 'Expose qua Route', detail: 'HAProxy Router cấp URL HTTPS (`Edge`, `Passthrough`, hoặc `Re-encrypt`).' },
    ],
    comparison: {
      title: '3 chế độ TLS của OpenShift Route',
      headers: ['Chế độ', 'Kết thúc TLS ở đâu?', 'Đặc điểm'],
      rows: [
        ['Edge', 'Tại HAProxy Router', 'Router -> Pod đi HTTP thường, đơn giản nhất'],
        ['Passthrough', 'Tại Pod', 'Router không giải mã, không đọc được HTTP path'],
        ['Re-encrypt', 'Tại Router rồi mã hóa lại tới Pod', 'An toàn nhất cho định tuyến L7'],
      ],
    },
    whenToUse: [
      'Dùng `oc` CLI cho mọi thao tác K8s cộng thêm workflow S2I/Route.',
      'Dùng Red Hat Developer Sandbox để học OpenShift miễn phí trên cloud.',
    ],
    whenNotToUse: [
      'Không dùng `kind: Route` trên Kubernetes thuần (K8s thuần dùng `Ingress`/`Gateway`).',
      'Không lưu dữ liệu lâu dài trên Red Hat Developer Sandbox vì môi trường sẽ tự reset theo chu kỳ.',
    ],
    misconceptions: [
      { myth: 'Học OpenShift phải bỏ hết kiến thức Kubernetes.', reality: 'OpenShift là Kubernetes; mọi YAML Deployment, Service, PVC, ConfigMap đều chạy giống hệt.' },
      { myth: 'OpenShift bắt buộc phải dùng S2I, không dùng được Dockerfile.', reality: 'OpenShift hỗ trợ cả Dockerfile, S2I và image build sẵn từ bất kỳ registry nào.' },
    ],
  },

  'kubernetes-openshift:openshift-scc-operators-pipelines': {
    mentalModel: {
      summary:
        'OpenShift bảo vệ cluster ngay từ mặc định bằng **SCC (`restricted-v2`)**: ép mọi container chạy bằng random UID thuộc group 0. Đồng thời tự động hóa vận hành bằng **OLM Operators** và **Tekton/GitOps**.',
      analogyTitle: 'Khách sạn phát thẻ phòng ngẫu nhiên',
      analogy:
        'Mỗi lần vào OpenShift, bạn được phát 1 mã số khách ngẫu nhiên (random UID) nhưng đều thuộc nhóm nhân viên `group 0`. Thư mục nào chỉ mở cho "giám đốc root" sẽ bị khóa cửa.',
    },
    howItWorks: [
      { step: 1, title: 'SCC Admission', detail: 'OpenShift gán SCC `restricted-v2` và cấp random UID thuộc group `0`.' },
      { step: 2, title: 'Chuẩn hóa Image', detail: 'App lắng nghe port >= 1024 và thư mục ghi được cho group `0` (`chmod g=u`).' },
      { step: 3, title: 'OLM Operators', detail: '`Subscription` cài Operator từ OperatorHub và tự động nâng cấp qua `CSV`.' },
      { step: 4, title: 'Tekton + GitOps', detail: 'Tekton build/scan image, OpenShift GitOps (ArgoCD) sync lên cluster.' },
    ],
    comparison: {
      title: 'Docker/kind mặc định vs OpenShift SCC restricted-v2',
      headers: ['Tiêu chí', 'Docker / kind mặc định', 'OpenShift restricted-v2'],
      rows: [
        ['User chạy', 'Thường là root (UID 0) nếu không set', 'Ép Random Non-root UID (thuộc group 0)'],
        ['Port lắng nghe', 'Chạy được port 80', 'Phải dùng port >= 1024 (vd 8080)'],
        ['Quyền thư mục', 'Root sở hữu', 'Phải `chgrp 0` & `chmod g=u`'],
      ],
    },
    whenToUse: [
      'Luôn build image tương thích `restricted-v2` để chạy được ở mọi nơi.',
      'Dùng OLM Operators để quản lý DB, Kafka, Monitoring trên OpenShift.',
    ],
    whenNotToUse: [
      'Không cấp `anyuid` SCC tràn lan chỉ vì lười sửa Dockerfile.',
      'Không SSH vào Node OpenShift để sửa OS thay vì dùng `MachineConfigOperator`.',
    ],
    misconceptions: [
      { myth: 'Image lỗi `Permission Denied` trên OpenShift là do OpenShift bị lỗi.', reality: 'Đó là tính năng bảo mật `restricted-v2` chặn container chạy quyền root.' },
      { myth: 'Phải biết viết Go mới dùng được Operator.', reality: 'Người dùng chỉ cần cài và cấu hình Operator có sẵn qua OLM/OperatorHub.' },
    ],
  },

  'kubernetes-openshift:k8s-openshift-capstone-3tier': {
    mentalModel: {
      summary:
        'Một hệ thống 3 tầng chuẩn production kết hợp đủ 4 trụ cột: Image non-root gọn nhẹ, Storage bền vững (`StatefulSet` + `PVC`), Tính khả dụng cao (`Probes` + `preStop` + `HPA` + `PDB`), và Bảo mật nhiều lớp (`NetworkPolicy` + `SCC` + `GitOps`).',
      analogyTitle: 'Dàn nhạc giao hưởng đồng bộ',
      analogy:
        'Mỗi thành phần (Web, API, DB, NetworkPolicy, HPA, Route) là một nhạc cụ; bài Capstone giúp bạn làm nhạc trưởng điều phối tất cả chạy khớp nhau.',
    },
    howItWorks: [
      { step: 1, title: 'Container hóa', detail: 'Multi-stage Dockerfile non-root, port 8080, `chgrp 0`.' },
      { step: 2, title: 'Data & API', detail: 'Postgres `StatefulSet` + `PVC`; API `Deployment` đủ Probes, `HPA`, `PDB`.' },
      { step: 3, title: 'Edge & Security', detail: '`NetworkPolicy` cô lập DB; Kustomize tách `Ingress` (K8s) và `Route` (OpenShift).' },
      { step: 4, title: 'Chaos Check', detail: 'Diễn tập xóa Pod DB, xóa Pod API và rollback để nghiệm thu.' },
    ],
    comparison: {
      title: 'Khác biệt cấu hình giữa kind (K8s) và OpenShift',
      headers: ['Thành phần', 'kind (Kubernetes)', 'OpenShift'],
      rows: [
        ['Edge Routing', '`Ingress` (ingress-nginx)', '`Route` (HAProxy Edge TLS)'],
        ['Pod Security', 'Mặc định thoáng, tự bật PSS', 'Mặc định `restricted-v2` SCC'],
        ['Container Specs', 'Chạy giống nhau 100%', 'Chạy giống nhau 100%'],
      ],
    },
    whenToUse: [
      'Làm mẫu chuẩn (blueprint) cho mọi dự án microservice mới.',
      'Dùng làm bài kiểm tra tổng hợp trước khi triển khai hệ thống lên production.',
    ],
    whenNotToUse: [
      'Không bỏ qua bước kiểm thử xóa Pod và test `NetworkPolicy` trước khi golive.',
      'Không dùng `Deployment` gắn chung 1 PVC `RWO` cho PostgreSQL.',
    ],
    misconceptions: [
      { myth: 'Chuyển từ Kubernetes sang OpenShift phải viết lại toàn bộ YAML.', reality: 'Chỉ cần giữ chung `base/` và dùng Kustomize overlay đổi `Ingress` thành `Route`.' },
      { myth: 'Deploy xong thấy Pod `Running` là đạt chuẩn production.', reality: 'Phải kiểm chứng zero-downtime, non-root, persistence và network isolation.' },
    ],
  },

  'kubernetes-openshift:k8s-cluster-admin-etcd-pki': {
    mentalModel: {
      summary:
        '`etcd` là bộ não lưu trạng thái của cluster dựa trên Raft Quorum (`floor(N/2) + 1`), PKI là hệ thống hộ chiếu mTLS giữa các thành phần Control Plane, còn `MachineConfigOperator` (MCO) giúp nâng cấp hệ điều hành Node khai báo như nâng cấp app.',
      analogyTitle: 'Hội đồng bỏ phiếu & Hộ chiếu ngoại giao',
      analogy:
        'Hội đồng 5 người cần ít nhất 3 người đồng ý mới ra quyết định được (Raft Quorum). Chứng chỉ PKI giống hộ chiếu có hạn dùng: hết hạn là cửa khẩu đóng lại ngay.',
    },
    howItWorks: [
      { step: 1, title: 'Raft Quorum', detail: 'Mỗi lần ghi vào `etcd` cần đa số node (`floor(N/2)+1`) xác nhận.' },
      { step: 2, title: 'Snapshot & Restore', detail: 'Sao lưu snapshot ra ngoài; khôi phục vào `--data-dir` mới khi mất quorum.' },
      { step: 3, title: 'PKI Rotation', detail: 'Theo dõi và gia hạn cert APIServer/kubelet/etcd trước khi hết hạn.' },
      { step: 4, title: 'MCO Rolling Upgrade', detail: 'Cordon -> Drain -> Cập nhật RHCOS -> Reboot -> Uncordon từng Node.' },
    ],
    comparison: {
      title: 'OpenShift IPI vs UPI vs Disconnected',
      headers: ['Mô hình', 'Ai tạo hạ tầng?', 'Phù hợp với'],
      rows: [
        ['IPI', 'Trình cài đặt tự tạo (Terraform ngầm)', 'Cloud công cộng (AWS, Azure, GCP)'],
        ['UPI', 'Doanh nghiệp tự cấp VM/LB/DNS sẵn', 'On-premise, hạ tầng chuẩn hóa chặt'],
        ['Disconnected', 'UPI/IPI không Internet (`oc-mirror`)', 'Ngân hàng, quốc phòng, mạng nội bộ'],
      ],
    },
    whenToUse: [
      'Luôn chạy cụm `etcd` số lẻ (3 hoặc 5 node) trên ổ NVMe riêng.',
      'Dùng `oc get mcp` và `oc get clusterversion` theo dõi nâng cấp OpenShift.',
    ],
    whenNotToUse: [
      'Không chạy `etcd` 2 node vì mất 1 node là mất quorum.',
      'Không SSH vào Node OpenShift để sửa file OS thủ công.',
    ],
    misconceptions: [
      { myth: 'Restore `etcd` vào đúng thư mục cũ đang chạy là được.', reality: 'Phải restore vào `--data-dir` mới sạch sẽ rồi trỏ static pod sang.' },
      { myth: 'Cụm `etcd` 2 node an toàn hơn 1 node.', reality: 'Cả 2 đều chỉ chịu được 0 node chết; 2 node còn tăng rủi ro split/mất quorum.' },
    ],
  },

  'kubernetes-openshift:k8s-networking-cni-ebpf-ovn': {
    mentalModel: {
      summary:
        'CNI là hệ thống đường ống Linux (`veth`, eBPF/OVN) nối các Pod; Service Mesh là lớp kiểm soát giao thông thông minh (mTLS, Canary); còn `ndots:5` là chiếc bẫy khiến mỗi lần gọi API ngoài bị hỏi thăm DNS nội bộ tới 4 lần thừa.',
      analogyTitle: 'Đường cao tốc eBPF & Bảng chỉ dẫn DNS',
      analogy:
        '`iptables` giống đọc từng biển báo từ đầu đến cuối phố. `eBPF` giống có bản đồ GPS tra thẳng tọa độ trong tích tắc.',
    },
    howItWorks: [
      { step: 1, title: 'veth & CNI', detail: 'Nối network namespace của Pod ra host và lập trình route/eBPF.' },
      { step: 2, title: 'OVN EgressIP', detail: 'Gán IP nguồn cố định cho traffic đi ra khỏi cluster của một Namespace.' },
      { step: 3, title: 'Service Mesh', detail: 'Envoy sidecar thực hiện mTLS và chia tải Canary theo trọng số.' },
      { step: 4, title: 'DNS Tuning', detail: 'Giảm `ndots:2` và bật `NodeLocal DNSCache` để giảm tải CoreDNS.' },
    ],
    comparison: {
      title: 'kube-proxy iptables vs IPVS vs Cilium eBPF',
      headers: ['Chế độ', 'Độ phức tạp', 'Đặc điểm'],
      rows: [
        ['iptables', 'O(n) tuyến tính', 'Mặc định cũ, chậm khi > 5.000 Services'],
        ['IPVS', 'O(1) hash table', 'Nhanh hơn iptables, hỗ trợ nhiều thuật toán LB'],
        ['Cilium eBPF', 'O(1) trong kernel', 'Nhanh nhất, kèm quan sát Hubble & Policy L7'],
      ],
    },
    whenToUse: [
      'Dùng `EgressIP` khi đối tác yêu cầu whitelist 1 IP cố định.',
      'Giảm `ndots:2` hoặc dùng `NodeLocal DNSCache` cho app gọi nhiều API ngoài.',
    ],
    whenNotToUse: [
      'Không bật Service Mesh sidecar cho mọi namespace nhỏ nếu không cần mTLS/traffic splitting.',
      'Không để mặc định `ndots:5` cho crawler/worker gọi domain ngoài liên tục.',
    ],
    misconceptions: [
      { myth: 'Gọi `api.stripe.com` trong Pod chỉ tốn 1 DNS query.', reality: 'Với `ndots:5`, nó tốn tới 5 query nếu không có dấu chấm cuối `.`.' },
      { myth: 'Service Mesh không tốn tài nguyên.', reality: 'Mỗi Envoy sidecar tiêu tốn thêm CPU/RAM và tăng nhẹ latency mỗi hop.' },
    ],
  },

  'kubernetes-openshift:k8s-operators-crd-kubebuilder': {
    mentalModel: {
      summary:
        'Operator biến tri thức vận hành của con người thành code Go chạy vòng lặp vô tận: đọc cache từ `Informer`, xử lý key trong `Workqueue`, và thực thi `Reconcile` idempotent (chạy 100 lần vẫn ra 1 kết quả).',
      analogyTitle: 'Lái tự động máy bay (Autopilot)',
      analogy:
        'CRD là bảng điều khiển bạn nhập độ cao mong muốn; Operator là hệ thống lái tự động liên tục giữ máy bay ở đúng độ cao đó.',
    },
    howItWorks: [
      { step: 1, title: 'CRD Schema', detail: 'Định nghĩa API mới kèm `openAPIV3Schema` và `subresources.status`.' },
      { step: 2, title: 'Informer Watch', detail: 'Đồng bộ thay đổi từ APIServer vào local cache qua `ListWatch`.' },
      { step: 3, title: 'Idempotent Reconcile', detail: 'Đối chiếu trạng thái thực tế và gọi `CreateOrUpdate`.' },
      { step: 4, title: 'Finalizer & CEL', detail: 'Dọn tài nguyên ngoài bằng `Finalizer`; chặn manifest sai bằng CEL.' },
    ],
    comparison: {
      title: 'OwnerReference vs Finalizer',
      headers: ['Tiêu chí', 'OwnerReference', 'Finalizer'],
      rows: [
        ['Phạm vi dọn dẹp', 'Resource con trong cùng cluster', 'Tài nguyên bên ngoài cluster (RDS, S3, DNS)'],
        ['Ai thực thi?', 'Kubernetes Garbage Collector', 'Code trong hàm `Reconcile` của Operator'],
        ['Rủi ro', 'Tự động xóa theo cascade', 'Quên gỡ Finalizer sẽ làm CR kẹt `Terminating`'],
      ],
    },
    whenToUse: [
      'Bật `subresources.status: {}` trên mọi CRD.',
      'Dùng `ValidatingAdmissionPolicy` (CEL) cho rule kiểm tra đơn giản thay vì dựng Webhook server.',
    ],
    whenNotToUse: [
      'Không ghi `.spec` bên trong hàm `Reconcile` (tránh vòng lặp vô tận).',
      'Không poll APIServer liên tục thay cho `Informer`.',
    ],
    misconceptions: [
      { myth: 'Helm Chart cũng là một Operator.', reality: 'Helm chỉ cài đặt template một lần; Operator có vòng lặp reconcile liên tục xử lý Day-2 ops.' },
      { myth: 'Hàm `Reconcile` chỉ chạy đúng 1 lần khi tạo CR.', reality: 'Nó có thể chạy nhiều lần bất cứ lúc nào nên bắt buộc phải idempotent.' },
    ],
  },

  'kubernetes-openshift:k8s-security-cks-selinux-falco': {
    mentalModel: {
      summary:
        'Bảo mật CKS bảo vệ đến tận nhân Linux: **SELinux MCS** khóa truy cập chéo file giữa các Pod, **Seccomp** lọc syscall, **Falco/Tetragon** bắt quả tang hành vi lạ lúc runtime, và **Audit Log** ghi lại mọi dấu vết API.',
      analogyTitle: 'Két sắt nhiều lớp + Cảm biến chuyển động',
      analogy:
        'Quét CVE lúc build là kiểm tra hành lý ở sân bay. Falco/Tetragon là cảm biến chuyển động bên trong bảo tàng bắt kẻ đột nhập ngay lúc hành động.',
    },
    howItWorks: [
      { step: 1, title: 'SELinux MCS', detail: 'Gắn cặp category riêng cho từng Pod để kernel chặn đọc chéo.' },
      { step: 2, title: 'Seccomp', detail: 'Áp `RuntimeDefault` chặn các syscall nguy hiểm xuống kernel.' },
      { step: 3, title: 'Falco / Tetragon', detail: 'Giám sát syscall/eBPF phát hiện mở shell hoặc đọc file nhạy cảm.' },
      { step: 4, title: 'Audit & HyperShift', detail: 'Ghi Audit Log mức `Metadata` cho Secrets; tách Control Plane khi cần hard multi-tenancy.' },
    ],
    comparison: {
      title: 'Soft Multi-Tenancy vs Hard Multi-Tenancy',
      headers: ['Tiêu chí', 'Soft (Namespace + RBAC)', 'Hard (HyperShift / vCluster)'],
      rows: [
        ['Control Plane', 'Dùng chung APIServer & etcd', 'Mỗi tenant có APIServer riêng'],
        ['Mức cô lập', 'Logic (phù hợp team nội bộ)', 'Cao (phù hợp SaaS / đối tác độc lập)'],
        ['Chi phí vận hành', 'Thấp', 'Trung bình (HyperShift tối ưu Control Plane thành Pod)'],
      ],
    },
    whenToUse: [
      'Bật `seccompProfile: RuntimeDefault` và giữ nguyên SELinux trên RHEL/OpenShift.',
      'Dùng Falco/Tetragon để phát hiện zero-day exploit lúc runtime.',
    ],
    whenNotToUse: [
      'Không tắt SELinux (`setenforce 0`) khi gặp lỗi mount volume.',
      'Không bật Audit `RequestResponse` cho `secrets`.',
    ],
    misconceptions: [
      { myth: 'Image pass Trivy 0 CVE thì không thể bị hack lúc runtime.', reality: 'Zero-day hoặc cấu hình sai vẫn có thể bị khai thác lúc runtime.' },
      { myth: 'Namespace cô lập hoàn toàn giống như 2 cluster riêng.', reality: 'Các Namespace vẫn dùng chung một `kube-apiserver` và `etcd`.' },
    ],
  },

  'kubernetes-openshift:k8s-stateful-operators-dr-multicluster': {
    mentalModel: {
      summary:
        '`etcd` snapshot cứu Control Plane, còn **Velero/OADP** + **CSI Snapshot** cứu ứng dụng và dữ liệu theo từng Namespace. Kết hợp **CloudNativePG** và **ArgoCD ApplicationSet** giúp vận hành đa cluster an toàn theo đúng **RPO/RTO**.',
      analogyTitle: 'Bản sao lưu hồ sơ & Chi nhánh dự phòng',
      analogy:
        'Nếu một chi nhánh (Namespace/Cluster) gặp sự cố, OADP/Velero mang cả bộ hồ sơ (YAML) và két tiền (PVC Snapshot) từ kho S3 sang dựng lại ở chi nhánh dự phòng.',
    },
    howItWorks: [
      { step: 1, title: 'CSI Snapshot', detail: 'Chụp nhanh trạng thái ổ đĩa PVC thông qua `VolumeSnapshotClass`.' },
      { step: 2, title: 'Stateful Operator', detail: 'CloudNativePG/Strimzi tự động failover và đẩy WAL/backup lên S3.' },
      { step: 3, title: 'Velero / OADP', detail: 'Backup định kỳ cả YAML manifest lẫn dữ liệu PVC lên S3.' },
      { step: 4, title: 'Multi-Cluster Fleet', detail: 'ArgoCD ApplicationSet / ACM đồng bộ cấu hình ra nhiều cluster.' },
    ],
    comparison: {
      title: 'etcd Snapshot vs Velero / OADP Backup',
      headers: ['Tiêu chí', 'etcd Snapshot', 'Velero / OADP'],
      rows: [
        ['Phạm vi', 'Toàn bộ Control Plane metadata', 'Theo Namespace / Label (kèm dữ liệu PVC)'],
        ['Di chuyển sang cluster mới', 'Khó (gắn với cert/node cũ)', 'Dễ dàng (hỗ trợ DR cross-cluster)'],
        ['Use case chính', 'Mất quorum etcd toàn cluster', 'Xóa nhầm Namespace, DR ứng dụng'],
      ],
    },
    whenToUse: [
      'Dùng `CloudNativePG` / `Strimzi` cho DB/Kafka production.',
      'Kết hợp cả `etcd` snapshot lẫn `Velero/OADP` và diễn tập restore định kỳ.',
    ],
    whenNotToUse: [
      'Không tự viết bash script quản lý failover PostgreSQL trong StatefulSet.',
      'Không lưu bản backup trên cùng cluster đang chạy.',
    ],
    misconceptions: [
      { myth: 'Có `etcd` snapshot là đã backup được dữ liệu trong PostgreSQL PVC.', reality: '`etcd` chỉ lưu metadata YAML, không lưu dữ liệu bên trong ổ đĩa PVC.' },
      { myth: 'Đã cấu hình schedule backup nghĩa là chắc chắn restore được.', reality: 'Chỉ khi đã diễn tập restore thực tế mới biết RTO và tính toàn vẹn.' },
    ],
  },

  'kubernetes-openshift:k8s-high-scale-karpenter-gpu-tuning': {
    mentalModel: {
      summary:
        'Ở quy mô lớn, **Karpenter** tối ưu chi phí bằng cách cấp đúng VM cần thiết và tự gộp Node rảnh; **MIG** chia cứng GPU cho nhiều model AI; còn **PriorityClass** bảo vệ service cốt lõi khi thiếu tài nguyên.',
      analogyTitle: 'Xếp hàng container tối ưu (Bin-Packing)',
      analogy:
        'Thay vì thuê xe tải cố định chạy nửa thùng (Cluster Autoscaler), Karpenter gọi đúng xe vừa khít hàng và gộp 2 xe vắng thành 1 xe đầy để trả xe thừa.',
    },
    howItWorks: [
      { step: 1, title: 'Karpenter Provision', detail: 'Đọc `requests` của Pod Pending và tạo VM tối ưu (Spot/On-Demand).' },
      { step: 2, title: 'Consolidation', detail: 'Tự động dồn Pod từ Node vắng sang Node khác để tắt Node dư.' },
      { step: 3, title: 'GPU MIG / Time-Slice', detail: 'Chia sẻ 1 GPU vật lý cho nhiều Pod AI theo nhu cầu cô lập.' },
      { step: 4, title: 'Kernel Tuning', detail: 'Cấu hình `sysctl` (`vm.max_map_count`) khai báo qua `MachineConfig`.' },
    ],
    comparison: {
      title: 'GPU MIG vs Time-Slicing',
      headers: ['Tiêu chí', 'MIG (Multi-Instance GPU)', 'Time-Slicing'],
      rows: [
        ['Cô lập VRAM & Compute', 'Cô lập phần cứng tuyệt đối', 'Không cô lập (chia sẻ thời gian)'],
        ['Phần cứng hỗ trợ', 'NVIDIA A100, H100...', 'Mọi GPU NVIDIA'],
        ['Phù hợp nhất', 'Production AI Inference', 'Môi trường Dev / Test / Notebook'],
      ],
    },
    whenToUse: [
      'Dùng Karpenter + `PriorityClass` cho cluster scale động và tối ưu FinOps.',
      'Dùng `MIG` cho production AI nhiều model nhỏ trên A100/H100.',
    ],
    whenNotToUse: [
      'Không chạy HPA và VPA cùng điều khiển CPU trên 1 Deployment.',
      'Không SSH vào Node sửa `sysctl` thủ công trên OpenShift.',
    ],
    misconceptions: [
      { myth: '1 GPU vật lý chỉ gắn được cho tối đa 1 Pod.', reality: 'Có thể chia sẻ qua MIG (cô lập cứng) hoặc Time-Slicing.' },
      { myth: 'Cluster Autoscaler và Karpenter hoạt động giống hệt nhau.', reality: 'Karpenter không bị giới hạn bởi NodeGroup cố định và có consolidation tự động.' },
    ],
  },

  'kubernetes-openshift:k8s-openshift-master-capstone': {
    mentalModel: {
      summary:
        'Master Platform Engineer không chỉ biết triển khai 1 app; bạn thiết kế cả một **nền tảng tự phục vụ (Self-Service Platform)** an toàn từ kernel đến mạng, tự động hóa Day-2 bằng Operator/GitOps và luôn sẵn sàng khôi phục thảm họa.',
      analogyTitle: 'Kỹ sư trưởng Xây dựng Thành phố Thông minh',
      analogy:
        'App là các tòa nhà; Master Platform Engineer thiết kế cả hệ thống điện nước (Storage/Network), cảnh sát (Falco/SELinux), cứu hỏa (OADP/etcd DR) và quy hoạch đô thị (Karpenter/GitOps).',
    },
    howItWorks: [
      { step: 1, title: 'GitOps Bootstrap', detail: 'ArgoCD ApplicationSet cài đặt đồng bộ toàn bộ add-on nền tảng.' },
      { step: 2, title: 'Zero-Trust Layers', detail: 'Kết hợp mTLS, OVN EgressFirewall, SELinux MCS/SCC, Falco và CEL.' },
      { step: 3, title: 'Operator & DR', detail: 'Custom Operator tự động cấp tenant; CNPG + OADP + etcd đảm bảo DR.' },
      { step: 4, title: 'GameDay Drills', detail: 'Diễn tập định kỳ mất quorum, runtime alert và restore namespace.' },
    ],
    comparison: {
      title: 'Chuyển đổi từ App DevOps sang Master Platform Engineer',
      headers: ['Khía cạnh', 'App DevOps (Bài 01-11)', 'Master Platform (Bài 12-18)'],
      rows: [
        ['Trọng tâm', 'Đóng gói & deploy 1 ứng dụng', 'Thiết kế & vận hành cả nền tảng multi-tenant'],
        ['Bảo mật', 'Non-root, RBAC cơ bản, NetworkPolicy', 'SELinux MCS, Falco/Tetragon, CEL, Audit, HyperShift'],
        ['Khả dụng & DR', 'Probes, HPA, PDB', 'etcd Quorum/Restore, OADP/Velero, Karpenter, GameDay'],
      ],
    },
    whenToUse: [
      'Dùng làm khung tham chiếu (blueprint) khi xây dựng nền tảng K8s/OpenShift cho doanh nghiệp.',
      'Dùng để tổ chức diễn tập GameDay định kỳ cho đội Platform / SRE.',
    ],
    whenNotToUse: [
      'Không triển khai hết mọi công cụ phức tạp (như Service Mesh, HyperShift) cho team chỉ có 2-3 service nhỏ.',
      'Không bỏ qua bước diễn tập restore thực tế trước khi đưa nền tảng vào vận hành chính thức.',
    ],
    misconceptions: [
      { myth: 'Master nghĩa là cài thật nhiều công cụ phức tạp nhất có thể.', reality: 'Master là biết chọn đúng công cụ theo quy mô và chứng minh được khả năng phục hồi khi có sự cố.' },
      { myth: 'Xây xong nền tảng là hết việc.', reality: 'Day-2 operations (nâng cấp, vá bảo mật, GameDay, FinOps) mới là phần quan trọng nhất.' },
    ],
  },
}
