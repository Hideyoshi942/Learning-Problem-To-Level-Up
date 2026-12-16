# Bài 13: Networking Internals — CNI/eBPF, OVN-Kubernetes & Service Mesh

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 04, 12.

## Mục tiêu
- Hiểu cách CNI nối mạng cho Pod ở tầng Linux (`veth pair`, `bridge`, BGP của Calico, **eBPF** của Cilium).
- Nắm kiến trúc **OVN-Kubernetes** trên OpenShift (`Geneve` overlay, `EgressIP`, `EgressFirewall`, `Multus`).
- Thiết kế **Service Mesh** (Istio / OpenShift Service Mesh) và tối ưu DNS (`ndots:5`, `NodeLocal DNSCache`, `conntrack`).

## Thứ cần nắm
- [ ] Đường đi gói tin từ `eth0` trong Pod qua `veth` ra Node và sang Node khác.
- [ ] Khác nhau giữa `iptables`, `IPVS` và `eBPF` (Cilium) trong `kube-proxy` replacement.
- [ ] OVN-Kubernetes: `EgressIP` (cố định IP ra ngoài cho namespace) và `EgressFirewall`.
- [ ] **Multus CNI**: gắn nhiều interface mạng (ví dụ SR-IOV/VLAN telco) cho 1 Pod.
- [ ] CoreDNS `ndots:5` trap và cách giảm tải DNS bằng `NodeLocal DNSCache` hoặc trailing dot `.`.

## Kiến thức chính
1. **Linux & CNI Internals**: Mỗi Pod có network namespace riêng nối với host qua cặp `veth`. CNI (Calico/Cilium/OVN) cấp IP từ Pod CIDR và lập trình bảng định tuyến. **Cilium eBPF** bỏ qua `iptables` chậm chạp để xử lý gói tin ngay trong kernel hook.
2. **OVN-Kubernetes (OpenShift)**: Dùng Geneve encapsulation giữa các Node. Hỗ trợ `EgressIP` (firewall đối tác chỉ whitelist 1 IP cố định cho cả app nhiều Pod) và `EgressFirewall` (chặn Pod gọi ra domain/IP lạ).
3. **Service Mesh (Istio / OSSM)**: Tiêm Envoy sidecar (hoặc Ambient mode) để có **mTLS tự động**, Canary traffic splitting (90%/10%), retry/timeout/circuit breaker và distributed tracing mà không sửa code app.
4. **CoreDNS `ndots:5` & `conntrack`**: Mặc định K8s đặt `ndots:5` trong `/etc/resolv.conf`. Khi app gọi `api.stripe.com` (chỉ có 2 dấu chấm < 5), nó thử nối thêm 4 search domain nội bộ trước khi query thật → tăng gấp 5 lần DNS query!

## Kiến thức bổ trợ
- **BGP Peering (Calico/MetalLB)**: Quảng bá Pod/LoadBalancer IP trực tiếp ra router vật lý trong datacenter không cần overlay.
- **conntrack table full**: Khi traffic lớn, bảng `nf_conntrack` đầy gây drop packet âm thầm; cần theo dõi `node_nf_conntrack_entries`.

## Lab
1. Vào một Pod bất kỳ chạy `cat /etc/resolv.conf` để thấy `options ndots:5` và `search ...`.
2. So sánh số lượng DNS query khi `nslookup google.com` vs `nslookup google.com.` (có dấu chấm cuối).
3. Viết manifest `VirtualService` (Istio) chia 90% traffic vào `v1` và 10% vào `v2`.

## Lỗi thường gặp
- Đặt `ndots:5` cho app gọi API ngoài liên tục gây nghẽn CoreDNS và tăng p99 latency.
- Chạy Service Mesh sidecar cho mọi namespace nhỏ gây tốn thêm 20-30% RAM/CPU không cần thiết.

## Tự kiểm tra
1. Tại sao `ebpf` (Cilium) nhanh hơn `kube-proxy` chế độ `iptables` khi cluster có hàng nghìn Service?
2. `EgressIP` trên OpenShift giải quyết bài toán gì khi tích hợp với hệ thống đối tác có firewall whitelist?
3. Giải thích cơ chế gây tăng tải DNS của `ndots:5`.
