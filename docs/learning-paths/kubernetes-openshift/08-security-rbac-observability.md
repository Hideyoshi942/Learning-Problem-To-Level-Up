# Bài 08: Security, RBAC & Observability

**Cấp:** Nâng cao · **Thời lượng:** 6-8 giờ · **Yêu cầu trước:** Bài 07.

## Mục tiêu
- Phân quyền tối thiểu (Least Privilege) trong cluster bằng **RBAC** và **ServiceAccount**.
- Bảo vệ workload bằng **Pod Security Standards**, Admission Policy và quét lỗ hổng image.
- Xây dựng bộ 3 trụ cột **Observability** (Metrics, Logs, Traces) và nắm quy trình debug sự cố.

## Thứ cần nắm
- [ ] RBAC: `ServiceAccount`, `Role`, `ClusterRole`, `RoleBinding`, `ClusterRoleBinding`.
- [ ] Kiểm tra quyền bằng `kubectl auth can-i`.
- [ ] Pod Security Standards: `Privileged`, `Baseline`, `Restricted`.
- [ ] `securityContext`: `runAsNonRoot`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem`, drop `ALL` capabilities.
- [ ] 3 trụ cột Observability: Prometheus (Metrics), Loki/EFK (Logs), OpenTelemetry/Jaeger (Traces).

## Kiến thức chính
1. **RBAC**: `Role` giới hạn trong 1 Namespace; `ClusterRole` áp dụng toàn cluster. Nguyên tắc: cấp quyền hẹp nhất cho `ServiceAccount` của từng app, không dùng `cluster-admin` cho app.
2. **Pod Security**: luôn đặt `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`. Tránh `privileged: true` và `hostPath`.
3. **Supply Chain & Admission**: quét image trước khi deploy (Trivy), ký image (cosign), chặn manifest sai chuẩn ngay tại `kube-apiserver` bằng **Kyverno** hoặc **OPA Gatekeeper**.
4. **Observability**: Prometheus scrape `/metrics`; Loki/FluentBit thu thập stdout/stderr của container; OpenTelemetry gom distributed trace qua các microservice.
5. **Debug Runbook**: `kubectl get events --sort-by=.lastTimestamp`, `kubectl describe pod`, `kubectl logs --previous`, `kubectl debug -it <pod> --image=busybox` (ephemeral container cho distroless).

## Kiến thức bổ trợ
- **Falco**: phát hiện hành vi bất thường ở runtime (eBPF) như mở shell lạ trong container.
- **External Secrets / Vault**: quản lý vòng đời secret và rotation tự động.
- **Service Mesh (Istio/Linkerd)**: tự động mTLS giữa các Pod trong cluster.

## Lab
1. Tạo `ServiceAccount` `pod-reader`, `Role` chỉ cho `get, list` Pods trong namespace `dev`, gắn `RoleBinding` và kiểm tra bằng `kubectl auth can-i delete pods --as=system:serviceaccount:dev:pod-reader -n dev`.
2. Áp label `pod-security.kubernetes.io/enforce=restricted` lên namespace `secure-ns` và thử deploy Pod chạy root để thấy Admission từ chối.
3. Dùng `kubectl debug` gắn ephemeral container vào một Pod đang chạy để kiểm tra mạng.

## Lỗi thường gặp
- Gắn `ClusterRole` `cluster-admin` cho CI/CD hoặc app vì ngại cấu hình RBAC chi tiết.
- Không tắt `automountServiceAccountToken: false` cho Pod không cần gọi K8s API.
- Ghi log vào file trong container thay vì `stdout/stderr` nên hệ thống log không thu thập được.

## Tự kiểm tra
1. `Role` khác `ClusterRole` ở điểm nào?
2. Làm sao debug một container `distroless` không có `/bin/sh` hay `curl`?
3. Kể tên 3 thiết lập `securityContext` quan trọng nhất cho container production.
