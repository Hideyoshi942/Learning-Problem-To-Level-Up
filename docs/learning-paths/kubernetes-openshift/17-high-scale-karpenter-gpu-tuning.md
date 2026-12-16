# Bài 17: High Scale — Karpenter, KEDA, GPU (MIG) & Deep Troubleshooting

**Cấp:** Mastery · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 06, 12, 13.

## Mục tiêu
- Tối ưu co giãn hạ tầng Node với **Cluster Autoscaler** vs **Karpenter** (bin-packing & consolidation), **VPA** và **PriorityClass/Preemption**.
- Triển khai workload **GPU/AI** trên K8s/OpenShift (**NVIDIA GPU Operator**, **MIG**, **Time-Slicing**).
- Xử lý sự cố production cấp hệ thống: `APIServer` quá tải, `etcd` chậm, Node Memory Pressure và Linux `sysctl` tuning.

## Thứ cần nắm
- [ ] **Cluster Autoscaler** (dựa trên NodeGroup cố định) vs **Karpenter** (chọn thẳng loại VM tối ưu nhất trong vài chục giây, tự động gộp Node rảnh).
- [ ] `PriorityClass` & **Preemption**: đẩy Pod ít quan trọng ra để nhường chỗ cho Pod quan trọng khi cluster đầy.
- [ ] **GPU Sharing**: **MIG** (chia cứng VRAM/SM trên A100/H100) vs **Time-Slicing** (chia sẻ theo thời gian).
- [ ] **Descheduler**: cân bằng lại Pod khi cluster bị lệch tải sau thời gian dài.
- [ ] Debug cấp Node: `kubelet` logs (`journalctl -u kubelet`), `vm.max_map_count`, `fs.inotify.max_user_watches`, `somaxconn`.

## Kiến thức chính
1. **Karpenter & FinOps**: Khi có Pod `Pending`, Karpenter tính toán tổng `requests` và gọi Cloud API tạo đúng loại instance rẻ nhất (hỗ trợ Spot), sau đó tự động **Consolidation** (gộp các Pod từ Node vắng sang Node khác để tắt Node thừa).
2. **PriorityClass & Preemption**: Gắn `PriorityClass` cao cho hệ thống thanh toán/ingress; khi thiếu tài nguyên, Scheduler tự động evict Pod ưu tiên thấp (batch/dev).
3. **GPU trên K8s/OpenShift**: Cài **NVIDIA GPU Operator** để tự động cài driver, device plugin và DCGM metrics. Dùng **MIG** để cô lập cứng tài nguyên GPU cho nhiều model AI, hoặc **Time-Slicing** cho môi trường dev.
4. **Deep Troubleshooting**: Khi `APIServer` chậm → kiểm tra `etcd` disk `fsync` latency và số lượng `List` request nặng từ Controller/Client. Khi Elasticsearch/Kafka lỗi → chỉnh `sysctl` trên Node (qua `MachineConfig` trên OpenShift).

## Kiến thức bổ trợ
- **VPA (Vertical Pod Autoscaler)**: tự động điều chỉnh `requests/limits` dựa trên lịch sử sử dụng thực tế (tránh đặt chung với HPA cùng metric CPU).
- **PodTopologySpread**: kết hợp với Karpenter để rải Pod đều qua các Availability Zone.

## Lab
1. Tạo `PriorityClass` `high-priority` (value: 1000000) và gắn vào Deployment quan trọng.
2. Mô phỏng cấu hình `NodePool` của Karpenter cho phép dùng Spot + On-Demand và bật `consolidationPolicy: WhenEmptyOrUnderutilized`.
3. Kiểm tra các thông số kernel Node cần tune cho workload lớn (`sysctl net.core.somaxconn`, `vm.max_map_count`).

## Lỗi thường gặp
- Dùng chung HPA và VPA cùng scale theo CPU khiến chúng đánh nhau.
- Cấp nguyên 1 GPU A100 cho 1 Pod inference nhỏ chỉ dùng 10% VRAM mà không bật MIG/Time-Slicing.

## Tự kiểm tra
1. Karpenter tối ưu chi phí và tốc độ scale hơn Cluster Autoscaler ở điểm nào?
2. `MIG` khác `Time-Slicing` khi chia sẻ GPU như thế nào?
3. Khi `etcd` có `fsync` latency cao, triệu chứng gì xảy ra trên toàn cluster?
