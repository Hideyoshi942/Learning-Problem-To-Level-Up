# Bài 03: Kiến trúc Kubernetes & Object lõi

**Cấp:** Cơ bản · **Thời lượng:** 5-6 giờ · **Yêu cầu trước:** Bài 01-02, cluster `kind` chạy được.

## Mục tiêu
- Hiểu các thành phần của cluster và cách chúng phối hợp.
- Hiểu mô hình **khai báo (declarative)** và vòng lặp **reconcile**.
- Triển khai, scale, cập nhật và rollback một ứng dụng bằng Deployment.

## Thứ cần nắm
- [ ] Control plane: `kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`.
- [ ] Node: `kubelet`, `kube-proxy`, container runtime.
- [ ] Pod, ReplicaSet, Deployment, Namespace, Label/Selector.
- [ ] Đọc và viết YAML manifest (`apiVersion`, `kind`, `metadata`, `spec`).
- [ ] `kubectl get/describe/apply/delete/logs/exec/rollout`.

## Kiến thức chính
1. **Declarative & reconcile**: bạn khai báo trạng thái mong muốn; controller liên tục so sánh với trạng thái thực và sửa cho khớp.
2. **API Server là cổng duy nhất**: mọi thành phần và `kubectl` đều đi qua nó; trạng thái lưu trong `etcd`.
3. **Pod**: đơn vị nhỏ nhất, gồm 1+ container dùng chung network và volume. Pod là tạm thời, IP đổi khi tạo lại.
4. **ReplicaSet**: giữ đúng số bản sao Pod. Thường không tạo trực tiếp.
5. **Deployment**: quản lý ReplicaSet, hỗ trợ rolling update và rollback (`kubectl rollout undo`).
6. **Label & Selector**: cách K8s liên kết object với nhau (Service chọn Pod bằng label).
7. **Namespace**: tách biệt logic theo nhóm/môi trường; là ranh giới cho quota và RBAC.
8. **Các workload khác (giới thiệu)**: `Job`, `CronJob`, `DaemonSet`, `StatefulSet`.

## Kiến thức bổ trợ
- `kubectl explain <resource>.spec` để tra schema ngay trong terminal.
- `kubectl config` và context khi làm việc với nhiều cluster.
- Phân biệt imperative (`kubectl create`) và declarative (`kubectl apply -f`); ưu tiên declarative.
- Annotation, finalizer, ownerReference, garbage collection.
- CRD (Custom Resource Definition): mở rộng API, nền tảng của Operator (bài 10).

## Lab
1. `kind create cluster --name hoc`; `kubectl get nodes -o wide`; `kubectl get pods -A`.
2. Viết Deployment 3 replica chạy `nginx`; xóa một Pod và quan sát nó được tạo lại.
3. Đổi image sang phiên bản khác, theo dõi `kubectl rollout status`, sau đó `rollout undo`.
4. Tạo hai Namespace và chạy cùng một app ở cả hai.

## Lỗi thường gặp
- Pod `ImagePullBackOff`: sai tên/tag image hoặc thiếu credential registry.
- Pod `CrashLoopBackOff`: app thoát liên tục; xem `kubectl logs --previous`.
- Selector không khớp label nên Deployment không quản lý được Pod.
- Image local không có trong `kind`: cần `kind load docker-image <tên>`.

## Tự kiểm tra
1. Chuyện gì xảy ra từ lúc chạy `kubectl apply` đến lúc Pod chạy?
2. Vì sao không nên tạo Pod "trần" cho ứng dụng thật?
3. Rolling update đảm bảo không downtime bằng cách nào?
