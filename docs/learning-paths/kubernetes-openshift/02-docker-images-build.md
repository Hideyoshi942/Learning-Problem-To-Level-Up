# Bài 02: Docker, Image, Dockerfile & Registry

**Cấp:** Cơ bản · **Thời lượng:** 4-5 giờ · **Yêu cầu trước:** Bài 01.

## Mục tiêu
- Viết Dockerfile chuẩn production cho một ứng dụng thật.
- Tối ưu kích thước và tốc độ build bằng cache layer và multi-stage build.
- Đẩy/kéo image với registry; quản lý tag.

## Thứ cần nắm
- [ ] Các lệnh `FROM`, `WORKDIR`, `COPY`, `RUN`, `ENV`, `EXPOSE`, `CMD`, `ENTRYPOINT`, `USER`.
- [ ] Khác nhau giữa `CMD` và `ENTRYPOINT`.
- [ ] Thứ tự lệnh ảnh hưởng cache layer.
- [ ] Multi-stage build và `.dockerignore`.
- [ ] Chạy container bằng user không phải root.
- [ ] `docker build/tag/push/pull`, volume, network, `docker compose`.

## Kiến thức chính
1. **Dockerfile & layer cache**: copy file ít đổi (`package.json`, `pom.xml`) và cài dependency trước, copy source sau để tái dùng cache.
2. **Multi-stage build**: stage build có đủ công cụ; stage cuối chỉ chứa artifact chạy (image nhỏ, ít lỗ hổng).
3. **Base image**: `alpine`, `slim`, `distroless`; cân nhắc glibc vs musl khi gặp lỗi tương thích.
4. **Tag**: tránh `latest` ở production; dùng version hoặc digest (`image@sha256:...`) để tái lập.
5. **Registry**: Docker Hub, GHCR, ECR, Harbor (tự host), Quay. Image private cần credential.
6. **Volume vs bind mount**: volume do Docker quản lý (dữ liệu bền); bind mount ánh xạ thư mục host (tiện khi dev).
7. **Network**: mạng bridge mặc định, user-defined bridge có DNS theo tên container.
8. **Compose**: mô tả nhiều service trong một file `compose.yaml`; dùng cho dev/test, không thay K8s.

## Kiến thức bổ trợ
- Podman và Buildah (không cần daemon, hay dùng với OpenShift/RHEL), `buildx` cho multi-arch.
- Quét lỗ hổng image: Trivy, Grype. Ký image: cosign.
- `HEALTHCHECK` trong Dockerfile (K8s dùng probe riêng, xem bài 06).
- Logging: ghi ra stdout/stderr, đừng ghi file log trong container.

## Lab
1. Container hóa một app nhỏ (Node/Go/Java tùy bạn). Đo kích thước image trước và sau khi dùng multi-stage.
2. Đảo thứ tự `COPY` rồi build lại hai lần để thấy sự khác biệt cache.
3. Thêm `USER` không phải root; xác nhận app vẫn chạy.
4. Dựng app + database bằng `compose.yaml`.

## Lỗi thường gặp
- `COPY . .` đặt trước khi cài dependency khiến mọi lần build đều tải lại.
- Đưa secret vào image qua `ENV` hoặc `COPY` (còn lại trong layer lịch sử).
- Dùng `latest` rồi không biết bản nào đang chạy.
- Quên `.dockerignore` làm image chứa `node_modules`, `.git`.

## Tự kiểm tra
1. Vì sao multi-stage giảm kích thước image?
2. `CMD` và `ENTRYPOINT` kết hợp với nhau thế nào?
3. Vì sao không nên chạy container bằng root?
