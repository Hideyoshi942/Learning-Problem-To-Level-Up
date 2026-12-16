# Bài 16: Stateful Production, CSI Snapshots, Velero/OADP DR & Multi-Cluster

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 05, 12.

## Mục tiêu
- Nắm sâu **CSI Internals** (`VolumeAttachment`, `VolumeSnapshot`, Clone, Online Resize).
- Vận hành Stateful Workload bằng Operator chuẩn production (**CloudNativePG**, **Strimzi Kafka**, **OpenShift Data Foundation / Rook-Ceph**).
- Thiết kế **Backup & Disaster Recovery (DR)** bằng **Velero / OADP** và quản lý nhiều cluster (**Red Hat ACM / ArgoCD ApplicationSet**).

## Thứ cần nắm
- [ ] CSI `VolumeSnapshot` & `VolumeSnapshotClass` để backup/clone nhanh ổ đĩa PVC.
- [ ] Stateful Operator: **CloudNativePG** (PostgreSQL HA, failover, WAL archiving) & **Strimzi** (Kafka).
- [ ] **Velero / OADP (OpenShift API for Data Protection)**: backup cả Kubernetes manifest (YAML) lẫn dữ liệu PVC (qua CSI Snapshot hoặc Restic/Kopia).
- [ ] **RPO** (mất dữ liệu tối đa chấp nhận được) vs **RTO** (thời gian khôi phục tối đa).
- [ ] Multi-Cluster: **ArgoCD ApplicationSet** & **Red Hat ACM** (Advanced Cluster Management).

## Kiến thức chính
1. **CSI Internals & Snapshots**: `VolumeAttachment` theo dõi PV đang gắn vào Node nào. `VolumeSnapshot` tạo bản chụp tức thời của PVC, dùng để khôi phục hoặc clone sang môi trường staging test.
2. **Stateful Operators**: Không tự viết script bash quản lý PostgreSQL hay Kafka trên K8s. Dùng **CloudNativePG** (tự động bầu Primary/Replica, backup WAL lên S3) hoặc **Strimzi** (quản lý Kafka/KRaft, Topic, User).
3. **Velero & OADP**: Backup `etcd` chỉ cứu được cả cluster; **Velero/OADP** cho phép backup/restore theo từng **Namespace/Label** (cả YAML + PVC) và di chuyển workload sang cluster khác.
4. **Multi-Cluster Fleet**: Dùng `ArgoCD ApplicationSet` (Cluster Generator) hoặc **Red Hat ACM** để đẩy cấu hình, chính sách bảo mật (Kyverno/Gatekeeper) đồng bộ ra hàng chục cluster ở nhiều Region.

## Kiến thức bổ trợ
- **OpenShift Data Foundation (ODF / Rook-Ceph)**: biến ổ đĩa local của các Worker Node thành hệ thống lưu trữ phân tán hỗ trợ cả Block (`RWO`), File (`RWX`) và Object (`S3`).
- **Active-Active vs Active-Passive DR**: cân bằng giữa chi phí hạ tầng và mục tiêu RPO/RTO.

## Lab
1. Viết manifest `VolumeSnapshot` từ một `PVC` đang chạy và tạo `PVC` mới từ snapshot đó (`dataSource`).
2. Viết manifest `Backup` của Velero/OADP cho namespace `prod-app` kèm `snapshotVolumes: true`.
3. Viết `ApplicationSet` (ArgoCD) tự động deploy một app lên danh sách các cluster có label `env: prod`.

## Lỗi thường gặp
- Chỉ backup YAML bằng Velero mà quên backup dữ liệu PVC (hoặc ngược lại).
- Không bao giờ diễn tập restore sang một namespace/cluster mới để đo RTO thực tế.

## Tự kiểm tra
1. `Velero/OADP` khác `etcd snapshot` ở điểm nào?
2. `RPO` và `RTO` quyết định kiến trúc DR như thế nào?
3. Tại sao nên dùng `CloudNativePG` thay vì `StatefulSet` tự chế cho PostgreSQL production?
