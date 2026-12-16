# Bài 09: OpenShift Cơ Bản — Project, Route, S2I & `oc` CLI

**Cấp:** OpenShift · **Thời lượng:** 5-6 giờ · **Yêu cầu trước:** Bài 03-06.

## Mục tiêu
- Hiểu OpenShift là gì: Kubernetes doanh nghiệp + lớp bảo mật, CI/CD, registry và UI tích hợp sẵn.
- Thành thạo `oc` CLI và các khái niệm đặc trưng: **Project**, **Route**, **ImageStream**, **BuildConfig / S2I**.
- Triển khai ứng dụng đầu tiên lên **Red Hat Developer Sandbox** (hoặc OpenShift Local).

## Thứ cần nắm
- [ ] OpenShift = Kubernetes + RHCOS + CRI-O + OVN-Kubernetes + Registry + Console + Operators.
- [ ] `oc` tương thích `kubectl`, cộng thêm `oc login`, `oc new-project`, `oc new-app`, `oc expose`.
- [ ] `Project` là K8s `Namespace` có thêm annotation quản lý và RBAC mặc định.
- [ ] `Route` vs `Ingress`: Edge, Passthrough, Re-encrypt TLS termination.
- [ ] `ImageStream` & `BuildConfig` (Source-to-Image - S2I): build trực tiếp từ Git repo thành image.

## Kiến thức chính
1. **OpenShift vs Kubernetes thuần**: K8s thuần chỉ là lõi điều phối; OpenShift đóng gói sẵn hệ điều hành (RHCOS), mạng (OVN), Ingress/Route (HAProxy), Internal Registry, Web Console, Monitoring và OperatorHub.
2. **`oc` CLI**: mọi lệnh `kubectl` đều chạy được với `oc` (`oc get pods`), nhưng `oc` có thêm workflow thân thiện cho developer (`oc new-app`, `oc logs bc/<name>`, `oc rsh <pod>`).
3. **Project**: khi tạo `oc new-project my-app`, OpenShift tự cấp Namespace, gán dải UID ngẫu nhiên và quyền cho user hiện tại.
4. **Route**: đối tượng đặc trưng của OpenShift (tương đương Ingress) dùng HAProxy router. Hỗ trợ 3 kiểu TLS:
   - `Edge`: kết thúc TLS tại Router, gửi HTTP vào Pod.
   - `Passthrough`: đẩy thẳng TLS xuống Pod.
   - `Re-encrypt`: Router giải mã rồi mã hóa lại bằng cert nội bộ tới Pod.
5. **ImageStream & S2I**: `ImageStream` theo dõi các tag image và kích hoạt deploy khi có bản mới. `S2I` lấy source code từ Git, ghép với builder image (Java, Node, Python) để tạo ra image chạy ngay mà không cần viết Dockerfile.

## Kiến thức bổ trợ
- **Red Hat Developer Sandbox**: môi trường OpenShift miễn phí trên cloud (dùng tài khoản Red Hat, gia hạn theo chu kỳ), rất tiện để thực hành không tốn RAM máy cá nhân.
- **OpenShift Web Console**: chuyển đổi giữa góc nhìn **Administrator** và **Developer** (Topology view).

## Lab
1. Đăng nhập Red Hat Developer Sandbox, copy lệnh `oc login --token=... --server=...` và chạy trên terminal.
2. Tạo app mẫu bằng `oc new-app` từ một repo Git hoặc image, sau đó `oc expose svc/<tên>` để tạo `Route` và mở URL trên trình duyệt.
3. Kiểm tra `oc get route,is,bc,dc,deploy` để thấy các resource OpenShift tạo ra.

## Lỗi thường gặp
- Nhầm `Route` với `Ingress` khi viết manifest cho K8s thuần (K8s thuần không có `kind: Route`).
- Quên `oc expose` nên app chạy rồi nhưng không có URL truy cập từ ngoài.
- Token `oc login` hết hạn sau 24h trên Sandbox (chỉ cần lấy lại token mới).

## Tự kiểm tra
1. OpenShift bổ sung những gì so với Kubernetes thuần?
2. Phân biệt 3 chế độ TLS của OpenShift `Route` (Edge, Passthrough, Re-encrypt).
3. `S2I` và `ImageStream` giúp ích gì cho developer?
