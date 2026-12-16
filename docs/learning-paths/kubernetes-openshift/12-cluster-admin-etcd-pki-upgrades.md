# Bài 12: Cluster Admin, etcd Internals, PKI & OpenShift Upgrades

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 01-11.

## Mục tiêu
- Hiểu cơ chế Raft quorum của `etcd`, thực hành backup/restore snapshot và defrag khi cluster gặp sự cố.
- Nắm kiến trúc PKI (CA, client/server cert) và quy trình gia hạn chứng chỉ giữa APIServer, kubelet, etcd.
- Phân biệt cài đặt cluster (`kubeadm`, OpenShift IPI vs UPI, Disconnected/Air-gapped) và cơ chế nâng cấp Node bằng `MachineConfigOperator` (MCO).

## Thứ cần nắm
- [ ] Công thức Raft quorum `floor(N/2) + 1` và lý do cluster etcd luôn dùng số lẻ (3 hoặc 5 node).
- [ ] Lệnh `etcdctl snapshot save` và `etcdctl snapshot restore` kèm `--data-dir`.
- [ ] Vai trò của `kubeadm certs check-expiration` / `renew` và cơ chế auto-rotate của OpenShift.
- [ ] Phân biệt OpenShift IPI (Installer-Provisioned) vs UPI (User-Provisioned) vs Disconnected (`oc-mirror`).
- [ ] Cơ chế `MachineConfigOperator` (MCO) & `MachineConfigPool` (MCP) khi nâng cấp RHCOS từng node.

## Kiến thức chính
1. **etcd & Raft Quorum**: mọi trạng thái cluster nằm trong `etcd`. Cluster 3 node chịu được mất 1 node; 5 node chịu được mất 2 node. Mất quorum → APIServer chuyển sang read-only hoặc từ chối ghi.
2. **etcd Backup/Restore & Encryption**: luôn backup snapshot định kỳ ra ngoài cluster; khi restore phải trỏ `--data-dir` mới và khởi động lại `etcd` static pod. Bật `EncryptionConfiguration` (AES-CBC/KMS) để mã hóa `Secret` trong `etcd`.
3. **PKI & Certificate Rotation**: K8s dùng nhiều CA (cluster CA, etcd CA, front-proxy CA). Nếu cert APIServer hoặc kubelet hết hạn, `kubectl` và Node đều mất kết nối.
4. **OpenShift IPI vs UPI & Air-gapped**: IPI tự tạo cả hạ tầng cloud/VM (Terraform ngầm); UPI dùng khi doanh nghiệp tự cấp VM/LB/DNS sẵn. Môi trường không Internet dùng `oc-mirror` đồng bộ Operator & Release image vào registry nội bộ (Quay/Harbor).
5. **MCO & Cluster Upgrade**: OpenShift nâng cấp từ bản X lên Y theo kênh (`stable-4.x`) qua `ClusterVersionOperator` (CVO) và `MCO`: cordon → drain → cập nhật RHCOS/kubelet → reboot → uncordon từng node.

## Kiến thức bổ trợ
- **etcd defrag & disk latency**: `etcd` rất nhạy với disk IOPS (`fsync` chậm > 10ms gây leader election liên tục); cần SSD/NVMe riêng cho `/var/lib/etcd`.
- **Hosted Control Planes (HyperShift)**: tách Control Plane thành các Pod chạy trên management cluster, giảm chi phí và thời gian tạo cluster mới.

## Lab
1. Kiểm tra static pod `etcd` trên control plane (hoặc mô phỏng với container `etcd` local): chạy `etcdctl endpoint health` và `etcdctl snapshot save /tmp/snap.db`.
2. Kiểm tra hạn chứng chỉ cluster bằng `kubeadm certs check-expiration` (hoặc `openssl x509 -in ... -noout -dates`).
3. Trên OpenShift, kiểm tra `oc get clusterversion`, `oc get mcp` (MachineConfigPool) để xem trạng thái `UPDATED / UPDATING / DEGRADED`.

## Lỗi thường gặp
- Chạy `etcd` 2 node: mất 1 node là mất quorum (2/2 + 1 = 2), tệ hơn cả chạy 1 node.
- Restore `etcd` snapshot vào đúng `data-dir` cũ đang chạy mà không dọn hoặc không đổi thư mục.
- Nâng cấp vượt quá 1 minor version (ví dụ 1.28 thẳng lên 1.30) làm gãy API deprecated.

## Tự kiểm tra
1. Cluster `etcd` 5 node chịu được tối đa bao nhiêu node chết mà vẫn ghi được?
2. Tại sao OpenShift không cho phép SSH vào Node sửa `/etc/sysctl.conf` trực tiếp?
3. Khi nào doanh nghiệp chọn OpenShift UPI hoặc Disconnected thay vì IPI?
