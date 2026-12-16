# Bài 18: Master Platform Capstone — Thiết Kế & Vận Hành Nền Tảng Multi-Tenant

**Cấp:** Mastery · **Thời lượng:** 10-14 giờ · **Yêu cầu trước:** Bài 01-17.

## Mục tiêu
- Tổng hợp toàn bộ kiến thức từ **Day-0 (Kiến trúc)** → **Day-1 (Triển khai)** → **Day-2 (Vận hành, Bảo mật, DR, FinOps)** cho một nền tảng Kubernetes/OpenShift quy mô doanh nghiệp.
- Diễn tập các kịch bản sự cố cấp Master: mất quorum `etcd`, tấn công runtime trong container, chuyển đổi DR sang cluster dự phòng.

## Thứ cần nắm
- [ ] Bootstrap cluster khai báo (GitOps + ArgoCD ApplicationSet) cho nhiều môi trường.
- [ ] Diễn tập Backup & Restore `etcd` + OADP/Velero cho stateful workload.
- [ ] Thiết kế bảo mật đầu-cuối: OVN `EgressFirewall` + Istio mTLS + SELinux MCS/SCC + Falco/Tetragon.
- [ ] Tự động hóa Day-2 bằng Custom Operator (CRD + Reconciler + Finalizer) và `ValidatingAdmissionPolicy`.
- [ ] Tối ưu chi phí & hiệu năng: Karpenter/MCO, CoreDNS `NodeLocal DNSCache`, GPU MIG.

## Kiến thức chính (Kiến trúc Nền tảng Master)
1. **Control Plane & GitOps Bootstrap**: Cluster cài đặt theo chuẩn IPI/UPI, quản lý Node bằng MCO/Karpenter, toàn bộ add-on (CNI, Ingress/Mesh, Monitoring, Policy) được bootstrap tự động qua **ArgoCD ApplicationSet**.
2. **Zero-Trust Network & Runtime Security**: `OVN-Kubernetes` (`EgressIP`, `EgressFirewall`) + **Service Mesh mTLS** + **SCC `restricted-v2` / SELinux MCS** + **Falco/Tetragon** giám sát syscall + **ValidatingAdmissionPolicy (CEL)** chặn manifest sai chuẩn.
3. **Stateful & Disaster Recovery**: PostgreSQL chạy bằng **CloudNativePG**, backup định kỳ qua **OADP/Velero** + **CSI VolumeSnapshot** sang S3 khác Region, đảm bảo RPO <= 15 phút, RTO <= 30 phút.
4. **Extensibility & Scale**: Custom Operator xử lý nghiệp vụ nội bộ với `Finalizer` dọn tài nguyên ngoài; `NodeLocal DNSCache` giảm tải CoreDNS; GPU dùng `MIG` cho AI workload.

## Kiến thức bổ trợ
- Tài liệu hóa quyết định kiến trúc bằng **ADR (Architecture Decision Record)** cho từng lựa chọn (CNI, Mesh, Storage, DR).
- Thiết lập **GameDay / Chaos Engineering** định kỳ để kiểm chứng quy trình on-call.

## Lab (Diễn tập Day-2 Master)
1. **Diễn tập 1 (Control Plane)**: Mô phỏng mất 1/3 node `etcd` (vẫn sống) vs mất 2/3 node → thực hành quy trình restore snapshot.
2. **Diễn tập 2 (Security)**: Chạy thử lệnh mở shell lạ trong Pod → kiểm tra alert từ Falco/Tetragon và xác nhận `EgressFirewall` chặn gọi ra IP ngoài.
3. **Diễn tập 3 (DR)**: Xóa toàn bộ namespace `prod-app` và khôi phục lại cả YAML lẫn dữ liệu PVC từ bản backup Velero/OADP.

## Checklist Nghiệm thu Master
- [ ] Có sơ đồ kiến trúc đầy đủ từ tầng Network, Security, Storage đến Multi-Cluster GitOps.
- [ ] Đã diễn tập thành công kịch bản `etcd` backup/restore và OADP/Velero restore.
- [ ] Chứng minh được Zero-Trust (mTLS + NetworkPolicy/EgressFirewall + Non-root + SELinux/SCC).
- [ ] Có runbook xử lý sự cố cho `APIServer`, `etcd`, `CoreDNS`, và `OOMKilled/CFS Throttling`.
