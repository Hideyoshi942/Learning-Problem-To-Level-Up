# Bài 11: Capstone Project — Triển Khai Ứng Dụng 3 Tầng Chuẩn Production

**Cấp:** Tổng hợp · **Thời lượng:** 8-12 giờ · **Yêu cầu trước:** Bài 01-10.

## Mục tiêu
- Tự tay đóng gói và triển khai hoàn chỉnh một hệ thống 3 tầng (**Frontend + Backend API + PostgreSQL**) từ local (`kind`) đến **OpenShift**.
- Áp dụng đầy đủ các tiêu chuẩn production: bảo mật, probes, autoscaling, networking, storage bền vững và GitOps.

## Thứ cần nắm
- [ ] Multi-stage Dockerfile non-root, tương thích cả K8s và OpenShift `restricted-v2` (port >= 1024, group `0`).
- [ ] PostgreSQL chạy bằng `StatefulSet` + `PVC` + `Secret`.
- [ ] Backend API có `ConfigMap`, `Secret`, `resources`, 3 loại Probes, `preStop`, `HPA`, `PDB`.
- [ ] `NetworkPolicy` chỉ cho phép Backend gọi DB, Ingress/Router gọi Frontend & Backend.
- [ ] Đóng gói bằng Kustomize hoặc Helm, sẵn sàng đồng bộ qua ArgoCD.

## Kiến thức chính (Kiến trúc hệ thống)
1. **Tầng Data (`postgres`)**: `StatefulSet` (1-3 replica) + Headless Service + `PVC` lưu dữ liệu + `Secret` chứa user/password.
2. **Tầng Backend (`api`)**: `Deployment` (>= 2 replica) + `ClusterIP` Service + `ConfigMap` (`DB_HOST`, `PORT=8080`) + `startup/readiness/liveness` Probe + `HPA` (min 2, max 6) + `PDB` (`minAvailable: 1`).
3. **Tầng Frontend (`web`)**: `Deployment` non-root (`nginx-unprivileged`, port 8080) + `ClusterIP` Service.
4. **Tầng Biên (Edge)**:
   - Trên `kind` / K8s thuần: `Ingress` (TLS) định tuyến `/` → `web`, `/api` → `api`.
   - Trên OpenShift: `Route` (Edge TLS) trỏ vào `web` và `api`.
5. **Tầng Bảo mật**: `NetworkPolicy` chặn mặc định, chỉ mở luồng `Router/Ingress -> web/api` và `api -> postgres:5432`.

## Kiến thức bổ trợ
- Chạy `trivy image <tên>` kiểm tra lỗ hổng trước khi push.
- Viết README hướng dẫn `helm upgrade --install` hoặc `kubectl apply -k overlays/prod` và lệnh rollback.

## Lab (Quy trình thực hiện)
1. **Giai đoạn 1 — Container**: Viết multi-stage Dockerfile non-root cho Backend & Frontend (port 8080, group `0`), build và test bằng `docker compose`.
2. **Giai đoạn 2 — Kubernetes (`kind`)**: Tạo cluster `kind`, load image, triển khai `postgres` StatefulSet, `api` Deployment (đủ Probe, HPA, PDB), `web` Deployment, `Ingress` và `NetworkPolicy`.
3. **Giai đoạn 3 — Kiểm thử sự cố**: Xóa 1 Pod DB → kiểm tra dữ liệu còn nguyên; xóa 1 Pod API → kiểm tra không rớt request; test `kubectl rollout undo`.
4. **Giai đoạn 4 — OpenShift**: Chuyển overlay sang OpenShift Sandbox, tạo `Route` TLS, xác nhận chạy dưới SCC `restricted-v2` không cần `anyuid`.

## Checklist nghiệm thu
- [ ] Không có container nào chạy bằng `root` (UID 0).
- [ ] Không có `Secret` plaintext commit lên Git.
- [ ] Xóa Pod DB dữ liệu vẫn còn; xóa Pod API không bị 502.
- [ ] `NetworkPolicy` chặn được kết nối trái phép từ Pod khác tới DB.
- [ ] Có tài liệu hướng dẫn deploy và rollback rõ ràng.
