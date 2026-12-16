# Lộ trình Container → Kubernetes → OpenShift (Zero to Master)

Học từ cơ bản đến Master, **18 bài**, mỗi bài có cùng cấu trúc: **Mục tiêu → Thứ cần nắm → Kiến thức chính → Kiến thức bổ trợ → Lab → Lỗi thường gặp → Tự kiểm tra**.

## Bản đồ bài học

| Cấp | Bài | Chủ đề | Thời lượng gợi ý |
|---|---|---|---|
| Cơ bản | [01](01-linux-container-foundations.md) | Linux & Container nền tảng | 3-4 giờ |
| Cơ bản | [02](02-docker-images-build.md) | Docker, Image, Dockerfile, Registry | 4-5 giờ |
| Cơ bản | [03](03-kubernetes-architecture-core-objects.md) | Kiến trúc K8s & object lõi (Pod, Deployment) | 5-6 giờ |
| Trung cấp | [04](04-networking-service-ingress.md) | Service, DNS, Ingress, NetworkPolicy | 5-6 giờ |
| Trung cấp | [05](05-config-storage-statefulset.md) | ConfigMap, Secret, Volume, StatefulSet | 5-6 giờ |
| Trung cấp | [06](06-scheduling-resources-probes-autoscaling.md) | Resources, Probe, Scheduling, HPA, Rollout | 5-6 giờ |
| Trung cấp | [07](07-helm-kustomize-gitops.md) | Helm, Kustomize, GitOps (ArgoCD) | 4-5 giờ |
| Nâng cao | [08](08-security-rbac-observability.md) | RBAC, Pod Security, Observability | 6-8 giờ |
| OpenShift | [09](09-openshift-fundamentals.md) | OpenShift cơ bản: Project, Route, S2I, `oc` | 5-6 giờ |
| OpenShift | [10](10-openshift-advanced.md) | SCC, Operator, Pipelines, GitOps, vận hành | 6-8 giờ |
| Tổng hợp | [11](11-capstone-project.md) | Dự án cuối: triển khai app 3 tầng end-to-end | 8-12 giờ |
| Mastery | [12](12-cluster-admin-etcd-pki-upgrades.md) | Cluster Admin: `etcd`, PKI, IPI/UPI & MCO Upgrades | 6-8 giờ |
| Mastery | [13](13-networking-cni-ebpf-ovn-servicemesh.md) | Networking Internals: CNI/eBPF, OVN-K8s & Service Mesh | 6-8 giờ |
| Mastery | [14](14-operators-crd-kubebuilder-webhooks.md) | Extensibility: CRD, Viết Operator (Kubebuilder) & Webhooks | 6-8 giờ |
| Mastery | [15](15-security-cks-selinux-falco-multitenancy.md) | Security (CKS): SELinux MCS, Falco/Tetragon & Multi-Tenancy | 6-8 giờ |
| Mastery | [16](16-stateful-operators-dr-multicluster.md) | Stateful Operators, CSI Snapshots, Velero/OADP DR & Multi-Cluster | 6-8 giờ |
| Mastery | [17](17-high-scale-autoscaling-gpu-troubleshooting.md) | High Scale: Karpenter, KEDA, GPU (MIG) & Deep Troubleshooting | 6-8 giờ |
| Master Capstone | [18](18-master-capstone-platform-architecture.md) | Master Platform Capstone: Kiến trúc & Diễn tập Day-2 | 10-14 giờ |

## Môi trường học (đã cài trên máy)

| Công cụ | Vai trò |
|---|---|
| Docker Desktop | Build/chạy container |
| `kubectl` | CLI Kubernetes |
| `kind` | Cluster K8s local chạy trong Docker |
| `helm` | Package manager cho K8s |
| `oc` | CLI OpenShift (tương thích `kubectl`) |

Tạo cluster học: `kind create cluster --name hoc`. Với OpenShift, dùng Red Hat Developer Sandbox (cloud, miễn phí, có giới hạn) hoặc OpenShift Local (cần RAM lớn; xem yêu cầu hiện tại trên trang Red Hat).

## Cách học
1. Đọc **Mục tiêu** và **Thứ cần nắm** trước, rồi làm **Lab** ngay, đừng chỉ đọc.
2. Chỉ qua bài kế tiếp khi trả lời được phần **Tự kiểm tra** mà không nhìn tài liệu.
3. Phần **Kiến thức bổ trợ** đọc khi đã xong phần chính, hoặc khi gặp vướng mắc.
4. Ghi lỗi gặp phải vào sổ tay riêng; lỗi tự gặp nhớ lâu nhất.

## Lộ trình tắt theo mục tiêu
- **Dev / DevOps triển khai app (CKAD)**: bài 01–07, 11.
- **Quản trị Cluster (CKA)**: bài 03–08, 12, 13, 16, 17.
- **Bảo mật chuyên sâu (CKS)**: bài 08, 10, 15.
- **OpenShift (EX280 / EX380)**: bài 03–06, 09, 10, 12, 13, 15, 16.
- **Platform Engineer (Master)**: học trọn bộ 01–18.
