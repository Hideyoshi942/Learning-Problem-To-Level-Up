# Bài 06: Resources, Probes, Scheduling, HPA & Rollout

**Cấp:** Trung cấp · **Thời lượng:** 5-6 giờ · **Yêu cầu trước:** Bài 05.

## Mục tiêu
- Cấu hình CPU/Memory `requests` và `limits` đúng chuẩn để tránh `OOMKilled` và `CFS Throttling`.
- Thiết lập `startupProbe`, `readinessProbe`, `livenessProbe` an toàn cho production.
- Điều khiển lịch đặt Pod (`Affinity`, `Taints/Tolerations`, `TopologySpreadConstraints`) và tự động scale (`HPA`, `PDB`).

## Thứ cần nắm
- [ ] Phân biệt `requests` (scheduler dùng để chọn node) và `limits` (trần tài nguyên).
- [ ] 3 lớp QoS: `Guaranteed`, `Burstable`, `BestEffort` và thứ tự bị evict khi node thiếu RAM.
- [ ] Khác nhau giữa `startupProbe`, `readinessProbe`, `livenessProbe`.
- [ ] `HorizontalPodAutoscaler` (HPA) và `PodDisruptionBudget` (PDB).
- [ ] Graceful shutdown với `preStop` + `terminationGracePeriodSeconds`.

## Kiến thức chính
1. **CPU vs Memory**: Vượt `memory.limit` → Linux kernel kill ngay (`OOMKilled`, exit code 137). Vượt `cpu.limit` → Linux CFS bóp băng thông (throttling), làm tăng p99 latency.
2. **Probes**:
   - `startupProbe`: bảo vệ app khởi động chậm (JVM/Spring Boot).
   - `readinessProbe`: quyết định Pod có nhận traffic từ Service không (có thể check DB/Redis).
   - `livenessProbe`: quyết định kubelet có restart Pod không — **không** check downstream DB để tránh restart dây chuyền.
3. **Scheduling**: `nodeSelector`, `nodeAffinity`, `taints` & `tolerations` (dành riêng node GPU/infra), `topologySpreadConstraints` (rải đều Pod qua các AZ/node).
4. **HPA & PDB**: `HPA` scale số replica theo CPU/Memory/Custom Metrics (cần `metrics-server`). `PDB` (`minAvailable` / `maxUnavailable`) bảo vệ app khi drain/bảo trì node.
5. **Graceful Shutdown**: Khi xóa Pod, K8s gửi `SIGTERM` và gỡ Pod khỏi Endpoints bất đồng bộ. Cần `preStop: sleep 5` để `kube-proxy` kịp cập nhật trước khi app đóng port.

## Kiến thức bổ trợ
- **VPA (Vertical Pod Autoscaler)**: tự đề xuất/điều chỉnh `requests/limits`.
- **KEDA**: event-driven autoscaling theo độ dài queue Kafka, RabbitMQ, Prometheus metric.
- **LimitRange & ResourceQuota**: đặt mặc định và trần tài nguyên cho từng Namespace.

## Lab
1. Tạo Pod có `limits.memory: 64Mi` chạy stress test vượt 64Mi → quan sát `OOMKilled (137)` trong `kubectl describe pod`.
2. Thêm `readinessProbe` và `livenessProbe` cho Deployment `nginx`, thử làm fail readiness và kiểm tra `kubectl get endpoints`.
3. Tạo `PodDisruptionBudget` với `minAvailable: 2` cho Deployment 3 replica.

## Lỗi thường gặp
- Đặt `livenessProbe` gọi `/health` có check DB → DB chập chờn khiến toàn bộ cluster restart liên tục.
- Đặt `cpu.limit` quá thấp cho app đa luồng (JVM/Go) gây throttling nặng dù CPU trung bình thấp.
- Quên `requests` nên scheduler dồn hết Pod vào 1 node.

## Tự kiểm tra
1. Sự khác biệt lớn nhất khi vượt Memory Limit so với CPU Limit là gì?
2. Tại sao không nên check database trong `livenessProbe`?
3. `preStop` hook giải quyết race condition nào khi rolling update?
