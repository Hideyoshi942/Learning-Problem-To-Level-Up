# Bài 15: Security (CKS) — SELinux MCS, Falco/Tetragon, Audit & Multi-Tenancy

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 08, 10.

## Mục tiêu
- Hiểu **SELinux MCS** (lớp bảo vệ kernel đi kèm SCC trên OpenShift), **Seccomp** và **AppArmor**.
- Phát hiện xâm nhập runtime bằng **Falco** / **Tetragon (eBPF)** và phân tích **Kubernetes Audit Log**.
- Thiết kế **Hard Multi-Tenancy** và hiểu kiến trúc **Hosted Control Planes (HyperShift)**.

## Thứ cần nắm
- [ ] SELinux MCS: mỗi Project/Pod được gán cặp category riêng (`s0:c25,c10`) để chặn container thoát ra đọc file Pod khác.
- [ ] Seccomp (`RuntimeDefault` / custom profile) lọc syscall gửi xuống Linux kernel.
- [ ] Runtime Security: Falco/Tetragon phát hiện hành vi lạ (mở `/bin/sh`, đọc `/etc/shadow`, kết nối IP lạ).
- [ ] Kubernetes Audit Policy (`Metadata`, `Request`, `RequestResponse`) và CIS Kubernetes Benchmark.
- [ ] Soft Multi-tenancy (Namespace + NetworkPolicy + RBAC) vs Hard Multi-tenancy (vCluster / HyperShift / Dedicated Cluster).

## Kiến thức chính
1. **SELinux MCS & Seccomp**: Trên OpenShift/RHEL, ngoài UID non-root của SCC, SELinux gắn nhãn `container_t` và cặp MCS ngẫu nhiên cho từng Pod. Dù container có thoát được UID, kernel vẫn chặn truy cập chéo volume. Seccomp chặn các syscall nguy hiểm (`ptrace`, `mount`).
2. **Runtime Threat Detection (Falco / Tetragon)**: Quan sát syscall/eBPF event theo thời gian thực để cảnh báo hoặc kill ngay tiến trình mở shell bất thường trong container production.
3. **Audit Logging & CIS Benchmark**: Ghi lại mọi truy vấn vào `kube-apiserver` (ai, làm gì, lúc nào, từ IP nào). Dùng `kube-bench` kiểm tra tuân thủ CIS Benchmark.
4. **Hard Multi-Tenancy**: Namespace chỉ là ranh giới logic (dùng chung Control Plane/APIServer/etcd). Với SaaS hoặc nhiều tổ chức độc lập, dùng **Hosted Control Planes (HyperShift)** hoặc **vCluster** để mỗi tenant có APIServer riêng.

## Kiến thức bổ trợ
- **SBOM (Syft)** & **SLSA Provenance**: minh bạch toàn bộ thành phần phần mềm trong image.
- **Immutable Infrastructure**: kết hợp `readOnlyRootFilesystem: true` + không có shell (`distroless`) để vô hiệu hóa phần lớn payload tấn công.

## Lab
1. Kiểm tra nhãn SELinux/SCC của một Pod trên OpenShift hoặc kiểm tra `seccompProfile: RuntimeDefault` trên `kind`.
2. Viết một rule Falco mẫu phát hiện khi có tiến trình chạy `/bin/sh` hoặc `cat /etc/shadow` trong container.
3. Xem cấu hình `AuditPolicy` mẫu chỉ log `RequestResponse` cho `secrets` và `Metadata` cho các resource khác.

## Lỗi thường gặp
- Tắt SELinux (`setenforce 0`) trên Node RHEL/OpenShift khi gặp lỗi mount volume thay vì gắn đúng nhãn `:Z` / `seLinuxOptions`.
- Bật Audit Log mức `RequestResponse` cho toàn bộ resource làm đầy ổ cứng Control Plane và chậm APIServer.

## Tự kiểm tra
1. SELinux MCS bổ sung lớp bảo vệ gì so với `runAsNonRoot`?
2. Tại sao cần công cụ runtime như Falco/Tetragon khi đã quét CVE lúc build image?
3. Khi nào `Namespace` là chưa đủ và cần đến `vCluster` hoặc `HyperShift`?
