# Bài 07: Helm, Kustomize & GitOps (ArgoCD)

**Cấp:** Trung cấp · **Thời lượng:** 4-5 giờ · **Yêu cầu trước:** Bài 06.

## Mục tiêu
- Đóng gói, cài đặt, nâng cấp và rollback ứng dụng trên Kubernetes bằng **Helm**.
- Tùy biến manifest theo từng môi trường (dev/staging/prod) bằng **Kustomize** không cần template phức tạp.
- Hiểu mô hình **GitOps** và cách **ArgoCD** tự động đồng bộ từ Git vào cluster.

## Thứ cần nắm
- [ ] Cấu trúc Helm Chart (`Chart.yaml`, `values.yaml`, `templates/`).
- [ ] Lệnh Helm: `helm repo`, `helm install/upgrade --install`, `helm rollback`, `helm template`.
- [ ] Kustomize: `base/` + `overlays/dev|prod/`, `kustomization.yaml`, `kubectl apply -k`.
- [ ] Nguyên lý GitOps: Git là Single Source of Truth, Pull-based vs Push-based CI/CD.
- [ ] ArgoCD: `Application`, trạng thái `Synced / OutOfSync`, `Self-Heal`, `Prune`.

## Kiến thức chính
1. **Helm**: là package manager cho K8s, dùng Go template kết hợp `values.yaml`. Rất mạnh để cài third-party stack (ingress-nginx, Prometheus, Redis) và tái sử dụng chart chuẩn.
2. **Kustomize**: tích hợp sẵn trong `kubectl` (`-k`). Không dùng biến/template mà dùng patch YAML lên bản `base`, giữ YAML thuần dễ đọc và dễ review.
3. **GitOps**: thay vì CI pipeline chạy `kubectl apply` (Push), một agent trong cluster (ArgoCD/Flux) chủ động kéo cấu hình từ Git (Pull) và giữ cluster luôn khớp với Git.
4. **Drift Detection & Self-Heal**: nếu ai đó sửa tay trên cluster (`kubectl edit`), ArgoCD phát hiện lệch (`OutOfSync`) và tự khôi phục về đúng trạng thái trên Git.

## Kiến thức bổ trợ
- **Helmfile**: quản lý nhiều Helm release và environment trong một file khai báo.
- **ArgoCD App-of-Apps / ApplicationSet**: tự động sinh nhiều `Application` cho nhiều cluster hoặc nhiều microservice.
- **Argo Rollouts**: hỗ trợ Canary và Blue-Green deployment tự động dựa trên metric.

## Lab
1. Dùng `helm` cài một chart mẫu (ví dụ `bitnami/nginx` hoặc chart tự tạo) với `--set` hoặc `-f values-dev.yaml`, sau đó `helm history` và `helm rollback`.
2. Tạo thư mục `base/` (Deployment + Service) và `overlays/prod/` (tăng replicas lên 3), chạy `kubectl kustomize overlays/prod/` để xem kết quả render.
3. Cài ArgoCD lên `kind` (namespace `argocd`) hoặc mô phỏng manifest `Application` trỏ vào repo Git.

## Lỗi thường gặp
- Sửa trực tiếp bằng `kubectl edit` trên cluster đang chạy GitOps → bị ArgoCD ghi đè lại hoặc kẹt `OutOfSync`.
- Lưu secret dạng plaintext vào Git repo dùng cho ArgoCD.
- Dùng Helm nhưng không ghim version chart và image tag.

## Tự kiểm tra
1. Khi nào nên chọn Helm và khi nào nên chọn Kustomize?
2. GitOps Pull-based an toàn hơn CI Push-based ở điểm nào?
3. `Prune` và `Self-Heal` trong ArgoCD làm gì?
