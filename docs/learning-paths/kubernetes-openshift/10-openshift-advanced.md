# Bài 10: OpenShift Nâng Cao — SCC, Operators, Pipelines & GitOps

**Cấp:** OpenShift · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 09.

## Mục tiêu
- Hiểu và xử lý lỗi liên quan đến **SCC (Security Context Constraints)** — đặc sản bảo mật của OpenShift.
- Hiểu kiến trúc **Operator**, **OLM (Operator Lifecycle Manager)** và cách vận hành tự động trên OpenShift.
- Nắm quy trình CI/CD chuẩn OpenShift với **OpenShift Pipelines (Tekton)** và **OpenShift GitOps (ArgoCD)**.

## Thứ cần nắm
- [ ] SCC là gì và tại sao `restricted-v2` ép container chạy với **random UID** (không phải root).
- [ ] Cách sửa Dockerfile để image chạy được trên OpenShift (chgrp 0, chmod g=u, không bind port < 1024).
- [ ] Lệnh kiểm tra SCC: `oc get scc`, `oc adm policy add-scc-to-user`.
- [ ] OLM: `Subscription`, `InstallPlan`, `ClusterServiceVersion` (CSV), `OperatorGroup`.
- [ ] OpenShift Pipelines (Tekton: `Task`, `Pipeline`, `PipelineRun`) & OpenShift GitOps (ArgoCD).

## Kiến thức chính
1. **SCC & Random UID**: mặc định mọi Pod trên OpenShift chạy dưới SCC `restricted-v2`. OpenShift cấp một UID ngẫu nhiên (thuộc group `0` / `root`) từ dải của Project. Nếu image Docker thường đòi chạy bằng `root` hoặc ghi vào thư mục chỉ `user` sở hữu (`chown appuser` mà không mở quyền cho group `0`), Pod sẽ lỗi `Permission Denied`.
2. **Sửa image cho OpenShift**:
   - Lắng nghe cổng `>= 1024` (ví dụ `8080` thay vì `80`).
   - `chgrp -R 0 /app && chmod -R g=u /app` để bất kỳ random UID nào thuộc group `0` đều đọc/ghi được.
3. **OLM & Operator**: Operator = `CRD` + `Controller` đóng gói tri thức vận hành (backup, upgrade, failover). OLM quản lý cài đặt và nâng cấp Operator từ **OperatorHub**.
4. **OpenShift Pipelines (Tekton)**: CI/CD cloud-native chạy hoàn toàn bằng Pod trên cluster (không cần server Jenkins riêng).
5. **OpenShift GitOps**: bản ArgoCD được Red Hat tích hợp sẵn SSO và RBAC của OpenShift.
6. **MachineConfigOperator (MCO)**: quản lý cấu hình hệ điều hành RHCOS của từng node và nâng cấp toàn bộ cluster (OTA) một cách khai báo.

## Kiến thức bổ trợ
- **anyuid SCC**: chỉ cấp cho third-party legacy image thực sự không thể sửa, không lạm dụng.
- **OpenShift Service Mesh** (dựa trên Istio) và **OpenShift Serverless** (Knative).

## Lab
1. Chạy image `nginx:latest` (lắng nghe port 80, chạy root) trên OpenShift Sandbox → quan sát lỗi permission do `restricted-v2`.
2. Đổi sang `nginxinc/nginx-unprivileged:alpine` (port 8080, non-root) → chạy thành công và `oc expose`.
3. Kiểm tra `oc describe pod <tên>` hoặc `oc get pod -o yaml` để xem annotation `openshift.io/scc` và `runAsUser` được cấp.

## Lỗi thường gặp
- Image chạy ngon trên Docker Desktop và `kind`, nhưng lên OpenShift chết ngay với `Permission denied` trên `/var/cache/nginx` hoặc `bind: permission denied` ở port 80.
- Lạm dụng cấp quyền `anyuid` hoặc `privileged` cho mọi ServiceAccount thay vì sửa Dockerfile.

## Tự kiểm tra
1. Tại sao `nginx:latest` hay lỗi khi chạy mặc định trên OpenShift?
2. Làm thế nào để một Dockerfile vừa chạy được trên K8s thường vừa chạy được trên OpenShift `restricted-v2`?
3. OLM giải quyết bài toán gì khi cài đặt và nâng cấp Operator?
