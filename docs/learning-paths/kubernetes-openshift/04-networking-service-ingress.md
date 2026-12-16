# Bài 04: Networking — Service, DNS, Ingress, NetworkPolicy

**Cấp:** Trung cấp · **Thời lượng:** 5-6 giờ · **Yêu cầu trước:** Bài 03.

## Mục tiêu
- Hiểu mô hình mạng phẳng của K8s và cách Pod giao tiếp với nhau.
- Phơi bày ứng dụng ra trong/ngoài cluster đúng cách.
- Kiểm soát lưu lượng bằng NetworkPolicy.

## Thứ cần nắm
- [ ] Mỗi Pod có IP riêng; Pod nói chuyện trực tiếp được với Pod khác.
- [ ] Service: `ClusterIP`, `NodePort`, `LoadBalancer`, `ExternalName`, headless.
- [ ] DNS nội bộ: `<svc>.<ns>.svc.cluster.local`.
- [ ] Ingress, Ingress Controller và Gateway API.
- [ ] NetworkPolicy mặc định cho phép tất cả, cần CNI hỗ trợ.

## Kiến thức chính
1. **Service**: địa chỉ ổn định và cân bằng tải tới tập Pod chọn bằng label. Danh sách Pod thực nằm trong `EndpointSlice`.
2. **Các loại Service**: `ClusterIP` (trong cluster), `NodePort` (mở cổng trên mọi node), `LoadBalancer` (nhờ cloud cấp LB), headless (`clusterIP: None`, cho StatefulSet).
3. **CoreDNS**: phân giải tên Service; Pod cùng namespace gọi nhau bằng tên ngắn.
4. **Ingress**: định tuyến HTTP/HTTPS theo host/path vào Service; cần **Ingress Controller** (NGINX, Traefik, HAProxy...) mới hoạt động.
5. **TLS**: lưu cert trong Secret loại `kubernetes.io/tls`; cert-manager tự động cấp/gia hạn (Let's Encrypt).
6. **Gateway API**: thế hệ kế tiếp của Ingress, tách vai trò hạ tầng và ứng dụng.
7. **NetworkPolicy**: danh sách cho phép ingress/egress theo label/namespace/CIDR; thường bắt đầu bằng "deny all" rồi mở dần.

## Kiến thức bổ trợ
- CNI plugin: Calico, Cilium (eBPF), Flannel; OpenShift dùng OVN-Kubernetes.
- `kube-proxy` mode iptables/IPVS; Service mesh (Istio, Linkerd) khi cần mTLS, retry, tracing.
- Debug mạng: Pod `curl`/`busybox`, `kubectl port-forward`, `nslookup`, `kubectl get endpointslices`.
- Với `kind`: cần cấu hình `extraPortMappings` để Ingress truy cập được từ máy host.

## Lab
1. Tạo Deployment + Service `ClusterIP`; gọi nó từ Pod khác bằng tên DNS.
2. `kubectl port-forward svc/<tên> 8080:80`.
3. Cài ingress-nginx lên `kind`, tạo Ingress theo host/path cho 2 app.
4. Áp NetworkPolicy "deny all" cho một namespace, rồi chỉ mở cho app frontend.

## Lỗi thường gặp
- Service không có endpoint do selector sai label (`kubectl get endpoints`).
- Tạo Ingress nhưng chưa cài controller nên không có gì xảy ra.
- `targetPort` sai so với cổng app thật sự lắng nghe.
- Viết NetworkPolicy nhưng CNI không hỗ trợ nên không có tác dụng.

## Tự kiểm tra
1. Vì sao không nên gọi Pod bằng IP mà phải qua Service?
2. Ingress khác Service `LoadBalancer` ở điểm nào?
3. NetworkPolicy "deny all ingress" được viết thế nào?
