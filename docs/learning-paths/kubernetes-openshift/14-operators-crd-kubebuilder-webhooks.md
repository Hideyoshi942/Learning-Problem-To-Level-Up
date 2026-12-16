# Bài 14: Extensibility — CRD, Viết Operator (Kubebuilder) & Webhooks

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 10, 12.

## Mục tiêu
- Thiết kế **CustomResourceDefinition (CRD)** chuẩn (OpenAPI v3 schema, versioning, status subresource).
- Hiểu kiến trúc bên trong của một **Operator** viết bằng Go (`Kubebuilder` / `Operator SDK`): `Informer`, `Cache`, `Workqueue`, `Reconciler` idempotent, `Finalizer` và `OwnerReference`.
- Viết **Admission Webhook** (Mutating/Validating) và **ValidatingAdmissionPolicy (CEL)**.

## Thứ cần nắm
- [ ] Cấu trúc `CRD`: `group`, `version` (`v1alpha1`, `v1`), `scope` (`Namespaced`/`Cluster`), `subresources.status`.
- [ ] Vòng đời Controller: `Reflector` → `Informer` (SharedIndexInformer) → `Workqueue` → `Reconcile(ctx, req)`.
- [ ] **Idempotency**: hàm `Reconcile` chạy lại 100 lần vẫn cho cùng 1 kết quả.
- [ ] **Finalizer**: chặn xóa resource cho đến khi Operator dọn xong tài nguyên ngoài (AWS RDS, DNS record).
- [ ] `ValidatingAdmissionPolicy` (CEL) thay thế Webhook nhẹ nhàng không cần host server riêng.

## Kiến thức chính
1. **CRD & Subresources**: Bật `subresources.status` để cập nhật `.status` độc lập với `.spec` (tránh kích hoạt vòng lặp reconcile vô tận).
2. **Informer & Workqueue**: Operator không poll APIServer liên tục; nó dùng `ListWatch` lưu vào local cache (`Informer`) và đẩy key `namespace/name` vào `Workqueue` để `Reconcile` xử lý bất đồng bộ.
3. **OwnerReference & Finalizer**: Gắn `OwnerReference` lên Pod/Service do Operator tạo để K8s tự dọn (Garbage Collection) khi xóa CR cha. Dùng `Finalizer` khi cần dọn tài nguyên *bên ngoài* cluster trước khi CR biến mất.
4. **Admission Webhooks & CEL**: Mutating Webhook tự động tiêm sidecar/label; Validating Webhook (hoặc `ValidatingAdmissionPolicy` dùng biểu thức CEL tích hợp sẵn trong APIServer) chặn manifest sai chuẩn.

## Kiến thức bổ trợ
- **Operator SDK** hỗ trợ thêm Ansible và Helm-based Operator (nhưng Go/Kubebuilder linh hoạt và mạnh nhất).
- **Level-triggered vs Edge-triggered**: K8s Controller luôn thiết kế theo level-triggered (đọc trạng thái hiện tại, không phụ thuộc event đơn lẻ).

## Lab
1. Tạo 1 CRD đơn giản (ví dụ `AppBackup`) với `openAPIV3Schema` và `kubectl apply -f`.
2. Tạo instance của CRD đó và kiểm tra bằng `kubectl get appbackups`.
3. Viết một `ValidatingAdmissionPolicy` (CEL) chặn Deployment có `replicas > 10` trong namespace `dev`.

## Lỗi thường gặp
- Cập nhật `.spec` bên trong `Reconcile` hoặc quên tách `status` subresource gây vòng lặp reconcile vô tận.
- Thêm `Finalizer` nhưng quên gỡ bỏ sau khi dọn xong khiến CR bị kẹt `Terminating` mãi mãi.

## Tự kiểm tra
1. `Finalizer` khác `OwnerReference` ở điểm nào?
2. Tại sao hàm `Reconcile` trong Operator bắt buộc phải có tính **idempotent**?
3. `ValidatingAdmissionPolicy` (CEL) có ưu điểm gì so với Validating Webhook truyền thống?
