export default {
  'kubernetes-openshift:linux-container-foundations': [
    {
      name: 'cgroups v2 & docker stats',
      category: 'Resource Isolation',
      whenToUse: 'Theo dõi mức tiêu thụ CPU/RAM thực tế của container theo thời gian thực.',
      usage: `docker stats --no-stream`,
      pitfall: 'Không đặt `--memory` khiến 1 container rò rỉ bộ nhớ làm treo cả host.',
    },
    {
      name: 'OCI Runtime (containerd / CRI-O)',
      category: 'Container Runtime',
      whenToUse: 'Chạy container chuẩn OCI trên Kubernetes (`containerd`) và OpenShift (`CRI-O`).',
      usage: `crictl ps`,
      pitfall: 'Nhầm lẫn Docker CLI với container runtime của Kubernetes.',
    },
    {
      name: 'Rootless Containers',
      category: 'Linux Security',
      whenToUse: 'Chạy container daemon/runtime dưới quyền user thường bằng User Namespace.',
      usage: `podman run --rm alpine id`,
      pitfall: 'Một số thao tác mạng đặc biệt (port < 1024) cần cấu hình sysctl hoặc slirp4netns.',
    },
  ],

  'kubernetes-openshift:docker-images-build-registry': [
    {
      name: 'Multi-stage Dockerfile + .dockerignore',
      category: 'Image Optimization',
      whenToUse: 'Tách stage build nặng khỏi stage runtime tối giản cho Go, Java, Node.',
      usage: `COPY --from=builder /app/dist /app/dist`,
      pitfall: 'Quên `.dockerignore` làm gửi cả `.git` và `node_modules` vào build context.',
    },
    {
      name: 'Trivy Image Scanner',
      category: 'Supply Chain Security',
      whenToUse: 'Quét lỗ hổng CVE trong OS package và thư viện trước khi push lên registry.',
      usage: `trivy image --severity HIGH,CRITICAL my-app:1.0.0`,
      pitfall: 'Chỉ quét lúc build một lần mà không quét định kỳ image đang chạy.',
    },
    {
      name: 'Podman & Buildah',
      category: 'Daemonless Tools',
      whenToUse: 'Build và chạy OCI image không cần daemon root, rất phổ biến trong hệ sinh thái RHEL/OpenShift.',
      usage: `podman build -t my-app:1.0.0 .`,
      pitfall: 'Quên cấu hình `short-name-mode` khi pull image không ghi rõ registry.',
    },
  ],

  'kubernetes-openshift:k8s-architecture-core-objects': [
    {
      name: 'kind (Kubernetes in Docker)',
      category: 'Local Cluster',
      whenToUse: 'Tạo cluster Kubernetes đa node nhanh gọn trên máy cá nhân để học và chạy CI.',
      usage: `kind create cluster --name hoc`,
      pitfall: 'Quên chạy `kind load docker-image` khi dùng image build local.',
    },
    {
      name: 'kubectl explain & rollout',
      category: 'Kubernetes CLI',
      whenToUse: 'Tra cứu schema YAML offline và quản lý cập nhật/rollback Deployment.',
      usage: `kubectl explain deployment.spec.strategy\nkubectl rollout undo deploy/web`,
      pitfall: 'Dùng lệnh imperative (`kubectl edit`) rồi quên cập nhật lại file YAML.',
    },
    {
      name: 'k9s',
      category: 'Terminal UI',
      whenToUse: 'Quan sát Pod, logs, events, shell vào container nhanh gấp nhiều lần gõ `kubectl` thủ công.',
      usage: `k9s -n default`,
      pitfall: 'Phụ thuộc hoàn toàn vào UI mà quên các lệnh `kubectl` cơ bản khi phỏng vấn hoặc debug trên server tối giản.',
    },
  ],

  'kubernetes-openshift:k8s-networking-service-ingress': [
    {
      name: 'ingress-nginx / Gateway API',
      category: 'L7 Traffic Routing',
      whenToUse: 'Định tuyến HTTP/HTTPS theo domain/path vào các Service nội bộ.',
      usage: `kubectl get ingress -A`,
      pitfall: 'Tạo `Ingress` YAML nhưng quên cài Ingress Controller trong cluster.',
    },
    {
      name: 'Cilium (eBPF CNI)',
      category: 'CNI & NetworkPolicy',
      whenToUse: 'Thay thế kube-proxy bằng eBPF hiệu năng cao và thực thi NetworkPolicy L3/L4/L7.',
      usage: `cilium status`,
      pitfall: 'CNI mặc định của `kind` (`kindnet`) không thực thi `NetworkPolicy`.',
    },
    {
      name: 'cert-manager',
      category: 'TLS Automation',
      whenToUse: 'Tự động cấp và gia hạn chứng chỉ TLS (Let’s Encrypt) cho Ingress/Gateway.',
      usage: `kubectl get certificate -A`,
      pitfall: 'Dùng Let’s Encrypt production ngay khi test dễ bị rate-limit; hãy test bằng `staging` issuer trước.',
    },
  ],

  'kubernetes-openshift:k8s-config-storage-statefulset': [
    {
      name: 'CSI & StorageClass',
      category: 'Dynamic Storage',
      whenToUse: 'Tự động cấp PersistentVolume (EBS, Longhorn, Ceph) khi có PVC.',
      usage: `kubectl get sc,pv,pvc`,
      pitfall: 'Dùng `ReadWriteOnce` cho nhiều replica của Deployment trên nhiều Node gây lỗi Multi-Attach.',
    },
    {
      name: 'External Secrets Operator (ESO)',
      category: 'Secret Management',
      whenToUse: 'Đồng bộ secret từ Vault, AWS Secrets Manager vào K8s Secret an toàn.',
      usage: `kubectl get externalsecrets -A`,
      pitfall: 'Commit K8s `Secret` base64 lên Git repo.',
    },
    {
      name: 'Stakater Reloader',
      category: 'Config Sync',
      whenToUse: 'Tự động rolling restart Deployment khi `ConfigMap` hoặc `Secret` thay đổi.',
      usage: `metadata.annotations: { reloader.stakater.com/auto: "true" }`,
      pitfall: 'Nghĩ rằng biến môi trường từ `ConfigMap` tự cập nhật mà không cần restart Pod.',
    },
  ],

  'kubernetes-openshift:k8s-scheduling-resources-autoscaling': [
    {
      name: 'Metrics Server & HPA',
      category: 'Autoscaling',
      whenToUse: 'Tự động tăng/giảm số replica dựa trên CPU/Memory.',
      usage: `kubectl top pods && kubectl get hpa`,
      pitfall: 'HPA không hoạt động nếu Pod chưa khai báo `resources.requests`.',
    },
    {
      name: 'KEDA (Event-driven Autoscaling)',
      category: 'Custom Autoscaling',
      whenToUse: 'Scale Pod theo độ dài queue Kafka, RabbitMQ hoặc Prometheus metric (hỗ trợ scale về 0).',
      usage: `kubectl get scaledobjects -A`,
      pitfall: 'Đặt cooldownPeriod quá ngắn gây flapping (scale lên xuống liên tục).',
    },
    {
      name: 'PodDisruptionBudget (PDB)',
      category: 'High Availability',
      whenToUse: 'Bảo vệ số lượng Pod tối thiểu khi drain/nâng cấp Node.',
      usage: `kubectl get pdb -A`,
      pitfall: 'Đặt `minAvailable` bằng đúng số `replicas` khiến `kubectl drain` bị treo vĩnh viễn.',
    },
  ],

  'kubernetes-openshift:k8s-helm-kustomize-gitops': [
    {
      name: 'Helm v3',
      category: 'Package Manager',
      whenToUse: 'Cài đặt, nâng cấp và rollback các stack phức tạp qua `values.yaml`.',
      usage: `helm upgrade --install my-app ./chart -f values-prod.yaml`,
      pitfall: 'Không ghim version chart và image tag dẫn đến deploy không tái lập được.',
    },
    {
      name: 'Kustomize',
      category: 'Manifest Customization',
      whenToUse: 'Quản lý `base/` và `overlays/dev|prod/` bằng YAML thuần tích hợp sẵn trong `kubectl`.',
      usage: `kubectl apply -k overlays/prod/`,
      pitfall: 'Lạm dụng quá nhiều patch chồng chéo làm khó đọc file kết quả.',
    },
    {
      name: 'ArgoCD',
      category: 'GitOps CD',
      whenToUse: 'Tự động đồng bộ trạng thái từ Git vào cluster, phát hiện drift và self-heal.',
      usage: `argocd app list && argocd app sync my-app`,
      pitfall: 'Sửa tay trực tiếp trên cluster khi đang bật `selfHeal: true`.',
    },
  ],

  'kubernetes-openshift:k8s-security-rbac-observability': [
    {
      name: 'Kyverno / OPA Gatekeeper',
      category: 'Policy as Code',
      whenToUse: 'Chặn manifest vi phạm chuẩn bảo mật (chạy root, tag `:latest`) ngay tại APIServer.',
      usage: `kubectl get clusterpolicies`,
      pitfall: 'Bật chế độ `Enforce` ngay lập tức trên cluster đang chạy làm gián đoạn deploy cũ; nên chạy `Audit` trước.',
    },
    {
      name: 'Prometheus + Grafana + Loki',
      category: 'Observability Stack',
      whenToUse: 'Thu thập metrics, dashboard cảnh báo và gom log tập trung từ stdout/stderr.',
      usage: `helm install kps prometheus-community/kube-prometheus-stack`,
      pitfall: 'Để label có cardinality quá cao (như `user_id`) trong metric làm nổ RAM Prometheus.',
    },
    {
      name: 'kubectl debug (Ephemeral Containers)',
      category: 'Troubleshooting',
      whenToUse: 'Gắn container tạm có `busybox`/`curl` vào Pod distroless để debug mạng.',
      usage: `kubectl debug -it my-pod --image=busybox:1.36 --target=app`,
      pitfall: 'Cài sẵn `curl`, `bash`, `netcat` vào image production làm tăng rủi ro bảo mật.',
    },
  ],

  'kubernetes-openshift:openshift-fundamentals-oc-route-s2i': [
    {
      name: 'oc CLI',
      category: 'OpenShift CLI',
      whenToUse: 'Thao tác với cả Kubernetes resource lẫn OpenShift resource (`Project`, `Route`, `BuildConfig`).',
      usage: `oc new-project demo && oc expose svc/my-app`,
      pitfall: 'Token `oc login` trên Developer Sandbox hết hạn sau 24h.',
    },
    {
      name: 'Red Hat Developer Sandbox',
      category: 'Cloud Lab Environment',
      whenToUse: 'Học và thử nghiệm OpenShift 4 miễn phí trên cloud không tốn RAM máy cá nhân.',
      usage: `oc login --token=... --server=https://api.sandbox...`,
      pitfall: 'Sandbox có giới hạn tài nguyên và tự động reset theo chu kỳ, không dùng lưu dữ liệu lâu dài.',
    },
    {
      name: 'Source-to-Image (S2I) & ImageStream',
      category: 'Built-in Build',
      whenToUse: 'Build trực tiếp từ Git repo thành OCI image trên cluster không cần viết Dockerfile.',
      usage: `oc new-app https://github.com/sclorg/nodejs-ex.git`,
      pitfall: 'Quên theo dõi log build (`oc logs -f bc/<tên>`) khi build thất bại.',
    },
  ],

  'kubernetes-openshift:openshift-scc-operators-pipelines': [
    {
      name: 'OpenShift SCC (restricted-v2)',
      category: 'Pod Security',
      whenToUse: 'Kiểm soát quyền UID, capabilities và port của Pod trên OpenShift.',
      usage: `oc get scc\noc describe pod <tên> | grep scc`,
      pitfall: 'Cấp `anyuid` SCC cho mọi ServiceAccount thay vì sửa Dockerfile chạy non-root port >= 1024.',
    },
    {
      name: 'OLM & OperatorHub',
      category: 'Operator Lifecycle',
      whenToUse: 'Cài đặt và tự động nâng cấp các hệ thống phức tạp (Postgres, Kafka, Tekton).',
      usage: `oc get csv,subscription -A`,
      pitfall: 'Chọn sai kênh cập nhật (`Approval: Automatic` vs `Manual`) cho môi trường production.',
    },
    {
      name: 'OpenShift Pipelines (Tekton) & GitOps',
      category: 'Cloud-Native CI/CD',
      whenToUse: 'Chạy pipeline CI hoàn toàn bằng Pod và đồng bộ CD bằng ArgoCD tích hợp SSO.',
      usage: `tkn pipeline list`,
      pitfall: 'Không dọn dẹp các `PipelineRun` cũ làm đầy danh sách Pod hoàn thành.',
    },
  ],

  'kubernetes-openshift:k8s-openshift-capstone-3tier': [
    {
      name: 'Kustomize Multi-Platform Overlays',
      category: 'Configuration',
      whenToUse: 'Dùng chung `base/` cho cả `kind` (Ingress) và `OpenShift` (Route TLS).',
      usage: `kubectl apply -k overlays/kind/\noc apply -k overlays/openshift/`,
      pitfall: 'Nhân bản toàn bộ YAML thành 2 thư mục rời rạc gây lệch cấu hình.',
    },
    {
      name: 'nginx-unprivileged',
      category: 'Non-root Web Server',
      whenToUse: 'Chạy Nginx ở port 8080 không cần quyền root, tương thích 100% OpenShift `restricted-v2`.',
      usage: `image: nginxinc/nginx-unprivileged:1.27-alpine`,
      pitfall: 'Dùng `nginx:latest` (port 80, root) gây `Permission Denied` trên OpenShift.',
    },
    {
      name: 'Chaos & Rollback Verification',
      category: 'Production Readiness',
      whenToUse: 'Kiểm chứng xóa Pod DB không mất dữ liệu, xóa Pod API không 502 và test `NetworkPolicy`.',
      usage: `kubectl delete pod -l app=order-api\nkubectl rollout undo deploy/order-api`,
      pitfall: 'Chỉ kiểm tra `kubectl get pods` thấy `Running` mà không test kịch bản sự cố thực tế.',
    },
  ],

  'kubernetes-openshift:k8s-cluster-admin-etcd-pki': [
    {
      name: 'etcdctl snapshot & defrag',
      category: 'Control Plane Backup',
      whenToUse: 'Sao lưu định kỳ trạng thái cluster và khôi phục khi mất quorum.',
      usage: `ETCDCTL_API=3 etcdctl snapshot save /backup/snap.db`,
      pitfall: 'Restore vào đúng `--data-dir` cũ đang chạy hoặc chạy cụm `etcd` số chẵn node.',
    },
    {
      name: 'oc-mirror (Disconnected)',
      category: 'Air-gapped Registry',
      whenToUse: 'Đồng bộ OpenShift Release và OperatorHub catalog vào registry nội bộ không có Internet.',
      usage: `oc-mirror --config imageset-config.yaml docker://registry.internal:5000`,
      pitfall: 'Quên mirror các Operator dependency khiến `Subscription` bị kẹt.',
    },
    {
      name: 'MachineConfigOperator (MCO)',
      category: 'OS Lifecycle',
      whenToUse: 'Quản lý cấu hình RHCOS và nâng cấp cluster OpenShift khai báo từng Node.',
      usage: `oc get mcp,clusterversion`,
      pitfall: 'SSH vào Node sửa tay làm `MachineConfigPool` chuyển sang `Degraded`.',
    },
  ],

  'kubernetes-openshift:k8s-networking-cni-ebpf-ovn': [
    {
      name: 'Cilium & Hubble (eBPF)',
      category: 'eBPF CNI',
      whenToUse: 'Thay thế `kube-proxy` iptables bằng eBPF O(1) và quan sát luồng mạng L3/L4/L7.',
      usage: `cilium status && hubble observe`,
      pitfall: 'Không kiểm tra tương thích phiên bản Linux kernel trên Node trước khi bật tính năng eBPF mới.',
    },
    {
      name: 'OVN-Kubernetes EgressIP & Multus',
      category: 'Enterprise Networking',
      whenToUse: 'Cố định IP chiều ra cho đối tác whitelist hoặc gắn nhiều card mạng VLAN/SR-IOV cho Pod.',
      usage: `oc get egressips,net-attach-def -A`,
      pitfall: 'Gắn cùng 1 `EgressIP` trùng với IP của Node hoặc dải DHCP.',
    },
    {
      name: 'NodeLocal DNSCache',
      category: 'DNS Optimization',
      whenToUse: 'Giảm tải CoreDNS và loại bỏ lỗi `conntrack` race condition trên cluster tải cao.',
      usage: `kubectl get ds node-local-dns -n kube-system`,
      pitfall: 'Để mặc định `ndots:5` khiến app gọi API ngoài tốn 5 lần DNS lookup.',
    },
  ],

  'kubernetes-openshift:k8s-operators-crd-kubebuilder': [
    {
      name: 'Kubebuilder / Operator SDK',
      category: 'Operator Framework',
      whenToUse: 'Xây dựng Custom Controller/Operator bằng Go với `Informer`, `Workqueue` và `Reconciler`.',
      usage: `kubebuilder create api --group apps --version v1 --kind TenantWorkspace`,
      pitfall: 'Cập nhật `.spec` trong `Reconcile` gây vòng lặp reconcile vô tận.',
    },
    {
      name: 'ValidatingAdmissionPolicy (CEL)',
      category: 'Built-in Admission',
      whenToUse: 'Chặn manifest vi phạm quy chuẩn ngay tại `kube-apiserver` không cần host Webhook server.',
      usage: `kubectl get validatingadmissionpolicies`,
      pitfall: 'Viết biểu thức CEL quá phức tạp hoặc quên đặt `failurePolicy` phù hợp.',
    },
    {
      name: 'Finalizers & OwnerReferences',
      category: 'Lifecycle Cleanup',
      whenToUse: 'Dọn dẹp tự động resource con trong cluster (`OwnerReference`) và ngoài cluster (`Finalizer`).',
      usage: `controllerutil.RemoveFinalizer(cr, finalizerName)`,
      pitfall: 'Xóa Operator trước khi xóa CR có `Finalizer` khiến CR kẹt `Terminating`.',
    },
  ],

  'kubernetes-openshift:k8s-security-cks-selinux-falco': [
    {
      name: 'Falco / Tetragon (eBPF)',
      category: 'Runtime Security',
      whenToUse: 'Phát hiện và chặn hành vi bất thường lúc runtime (mở shell, đọc `/etc/shadow`).',
      usage: `kubectl logs -l app.kubernetes.io/name=falco -n falco`,
      pitfall: 'Không tinh chỉnh rule gây quá nhiều cảnh báo giả (alert fatigue).',
    },
    {
      name: 'kube-bench (CIS Benchmark)',
      category: 'Compliance Audit',
      whenToUse: 'Kiểm tra cấu hình APIServer, etcd, kubelet theo chuẩn bảo mật CIS Kubernetes.',
      usage: `kube-bench run --targets master,node`,
      pitfall: 'Chạy 1 lần rồi bỏ quên không đưa vào quy trình kiểm tra định kỳ.',
    },
    {
      name: 'Hosted Control Planes (HyperShift)',
      category: 'Hard Multi-Tenancy',
      whenToUse: 'Cung cấp APIServer/etcd riêng cho từng tenant dưới dạng Pod trên management cluster.',
      usage: `hypershift create cluster ...`,
      pitfall: 'Dùng chung 1 Control Plane cho các khách hàng không tin cậy lẫn nhau.',
    },
  ],

  'kubernetes-openshift:k8s-stateful-operators-dr-multicluster': [
    {
      name: 'CloudNativePG (CNPG)',
      category: 'PostgreSQL Operator',
      whenToUse: 'Vận hành PostgreSQL HA tự động failover, rolling upgrade và backup WAL lên S3.',
      usage: `kubectl cnpg status my-pg-cluster`,
      pitfall: 'Tự viết bash script failover PostgreSQL trong StatefulSet.',
    },
    {
      name: 'Velero / OADP',
      category: 'Backup & DR',
      whenToUse: 'Backup/Restore theo Namespace hoặc Label gồm cả YAML manifest và dữ liệu PVC.',
      usage: `velero restore create --from-backup prod-hourly`,
      pitfall: 'Chỉ backup YAML mà quên bật `snapshotVolumes: true` hoặc không test restore.',
    },
    {
      name: 'ArgoCD ApplicationSet / Red Hat ACM',
      category: 'Multi-Cluster Fleet',
      whenToUse: 'Đồng bộ ứng dụng và chính sách bảo mật ra hàng chục cluster ở nhiều Region.',
      usage: `kubectl get applicationsets -n argocd`,
      pitfall: 'Quản lý từng cluster thủ công gây lệch cấu hình giữa các Region.',
    },
  ],

  'kubernetes-openshift:k8s-high-scale-karpenter-gpu-tuning': [
    {
      name: 'Karpenter',
      category: 'Node Autoscaling',
      whenToUse: 'Cấp phát VM tối ưu theo Pod Pending và tự động consolidation tắt Node rảnh.',
      usage: `kubectl get nodepools,nodeclaims`,
      pitfall: 'Không đặt `consolidationPolicy` hoặc `limits` trên NodePool gây tăng chi phí đột biến.',
    },
    {
      name: 'NVIDIA GPU Operator (MIG)',
      category: 'AI / GPU Sharing',
      whenToUse: 'Chia cứng GPU A100/H100 thành nhiều phân vùng VRAM độc lập cho nhiều model AI.',
      usage: `nvidia-smi mig -lgi`,
      pitfall: 'Cấp nguyên 1 GPU 80GB cho model nhỏ chỉ dùng 8GB VRAM.',
    },
    {
      name: 'Node Tuning Operator (Tuned)',
      category: 'Kernel Tuning',
      whenToUse: 'Cấu hình `sysctl` (`vm.max_map_count`, `somaxconn`) khai báo cho Node.',
      usage: `oc get tuned,profiles -n openshift-cluster-node-tuning-operator`,
      pitfall: 'SSH vào Node chạy `sysctl -w` tạm thời, mất sạch khi reboot.',
    },
  ],

  'kubernetes-openshift:k8s-openshift-master-capstone': [
    {
      name: 'GitOps Platform Bootstrap',
      category: 'Day-1 Automation',
      whenToUse: 'Khởi tạo toàn bộ add-on nền tảng (CNI, Mesh, Falco, OADP, Karpenter) qua ArgoCD.',
      usage: `argocd app sync platform-bootstrap`,
      pitfall: 'Cài đặt add-on bằng tay khiến không thể tái lập cluster mới khi có thảm họa.',
    },
    {
      name: 'GameDay & Chaos Drills',
      category: 'Day-2 Resilience',
      whenToUse: 'Diễn tập mất quorum etcd, runtime alert và Velero/OADP restore định kỳ.',
      usage: `velero backup describe prod-hourly --details`,
      pitfall: 'Chỉ viết tài liệu DR trên giấy mà chưa từng chạy thử để đo RPO/RTO.',
    },
    {
      name: 'ADR (Architecture Decision Record)',
      category: 'Platform Governance',
      whenToUse: 'Ghi lại lý do và trade-off khi chọn CNI, Service Mesh, Storage và DR.',
      usage: `docs/adr/001-platform-architecture.md`,
      pitfall: 'Chọn công nghệ phức tạp theo phong trào mà không gắn với nhu cầu thực tế.',
    },
  ],
}
