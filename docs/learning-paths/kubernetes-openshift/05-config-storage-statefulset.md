# Bài 05: ConfigMap, Secret, Volume & StatefulSet

**Cấp:** Trung cấp · **Thời lượng:** 5-6 giờ · **Yêu cầu trước:** Bài 04.

## Mục tiêu
- Tách biệt cấu hình và thông tin nhạy cảm khỏi container image bằng `ConfigMap` và `Secret`.
- Hiểu cơ chế lưu trữ bền vững qua `Volume`, `PersistentVolume` (PV), `PersistentVolumeClaim` (PVC) và `StorageClass`.
- Triển khai ứng dụng có trạng thái (database, queue) bằng `StatefulSet`.

## Thứ cần nắm
- [ ] Truyền `ConfigMap` và `Secret` qua biến môi trường (`envFrom`) hoặc mount thành file.
- [ ] Hiểu `Secret` chỉ mã hóa base64, cần Encryption at Rest hoặc External Secrets.
- [ ] Phân biệt `emptyDir`, `hostPath`, `PV`, `PVC`, `StorageClass` (dynamic provisioning).
- [ ] Hiểu Access Modes: `ReadWriteOnce` (RWO), `ReadOnlyMany` (ROX), `ReadWriteMany` (RWX).
- [ ] Phân biệt `Deployment` vs `StatefulSet` (tên Pod ổn định, headless service, volumeClaimTemplates).

## Kiến thức chính
1. **ConfigMap**: lưu cấu hình không nhạy cảm (port, feature flags, file `application.yaml`). Mount thành file sẽ tự cập nhật sau vài chục giây, nhưng `env` thì không tự đổi nếu không restart Pod.
2. **Secret**: lưu mật khẩu, token, TLS cert. Mặc định chỉ là `base64` trong `etcd`, không phải mã hóa.
3. **Volume & PVC**: `emptyDir` mất khi Pod bị xóa. Để dữ liệu sống sót qua các lần restart/reschedule Pod, app tạo `PVC` yêu cầu dung lượng, `StorageClass` tự động tạo `PV` tương ứng.
4. **StatefulSet**: dành cho workload cần định danh mạng ổn định (`db-0`, `db-1`), thứ tự khởi tạo/tắt tuần tự, và mỗi Pod có `PVC` riêng qua `volumeClaimTemplates`.
5. **Reclaim Policy**: `Delete` (xóa PVC thì xóa luôn PV/disk) vs `Retain` (giữ lại dữ liệu để khôi phục thủ công).

## Kiến thức bổ trợ
- **CSI (Container Storage Interface)**: chuẩn kết nối K8s với AWS EBS, GCP PD, Ceph, Longhorn.
- **External Secrets Operator (ESO)** / **Sealed Secrets**: đồng bộ secret từ Vault, AWS Secrets Manager vào K8s an toàn khi dùng GitOps.
- **Reloader** (Stakater): tự động rolling restart Pod khi `ConfigMap`/`Secret` thay đổi.

## Lab
1. Tạo `ConfigMap` chứa `APP_ENV=staging` và `Secret` chứa `DB_PASS=s3cr3t`, inject vào Pod và kiểm tra bằng `kubectl exec ... -- env`.
2. Tạo `PVC` 1Gi với `StorageClass` mặc định của `kind` (`standard`), mount vào `/data` của Pod, ghi file, xóa Pod và tạo lại để kiểm chứng dữ liệu còn nguyên.
3. Tạo `StatefulSet` 2 replica kèm headless `Service` (`clusterIP: None`), quan sát tên Pod `web-0`, `web-1` và 2 `PVC` riêng biệt.

## Lỗi thường gặp
- Commit `Secret` YAML lên Git công khai vì nghĩ base64 là đã mã hóa.
- Dùng `Deployment` với 1 `PVC` `RWO` cho nhiều replica → Pod thứ 2 bị kẹt `ContainerCreating` vì disk chỉ gắn được vào 1 node.
- Quên `StorageClass` mặc định khiến `PVC` mãi ở trạng thái `Pending`.

## Tự kiểm tra
1. Khi nào `ConfigMap` thay đổi mà app không nhận được giá trị mới?
2. Tại sao database thường dùng `StatefulSet` thay vì `Deployment`?
3. `ReadWriteOnce` khác `ReadWriteMany` ở điểm nào?
