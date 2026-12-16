# Bài 01: Linux & Container nền tảng

**Cấp:** Cơ bản · **Thời lượng:** 3-4 giờ · **Yêu cầu trước:** biết dùng terminal cơ bản.

## Mục tiêu
- Giải thích container là gì và khác máy ảo (VM) ở đâu.
- Hiểu container thực chất là tiến trình Linux bị cô lập bằng **namespace** và giới hạn bằng **cgroup**.
- Chạy, xem log, vào trong và xóa container bằng Docker CLI.

## Thứ cần nắm
- [ ] Phân biệt image và container.
- [ ] Biết container dùng chung kernel với host.
- [ ] Nêu được các loại namespace: PID, NET, MNT, UTS, IPC, USER.
- [ ] Biết cgroup giới hạn CPU/RAM.
- [ ] Dùng được `docker run/ps/logs/exec/stop/rm`.

## Kiến thức chính
1. **VM vs Container**: VM ảo hóa phần cứng, mỗi VM có kernel riêng (nặng, khởi động chậm). Container ảo hóa ở tầng hệ điều hành, chung kernel (nhẹ, khởi động trong giây).
2. **Namespace**: cô lập những gì tiến trình "nhìn thấy" (PID riêng, mạng riêng, filesystem riêng, hostname riêng).
3. **cgroup**: giới hạn và đo tài nguyên (CPU, bộ nhớ, I/O). Vượt giới hạn RAM sẽ bị OOM kill.
4. **Union filesystem / layer**: image gồm nhiều layer chỉ đọc, container thêm một layer ghi mỏng phía trên.
5. **Vòng đời container**: created → running → stopped → removed. Dữ liệu trong layer ghi mất khi xóa container.
6. **Lệnh cơ bản**: `docker run -d -p 8080:80 nginx`, `docker ps -a`, `docker logs -f <id>`, `docker exec -it <id> sh`.

## Kiến thức bổ trợ
- Linux: quyền file (`chmod`, `chown`), tiến trình (`ps`, `top`), mạng (`ip`, `ss`, `curl`), `systemd`.
- OCI (Open Container Initiative): chuẩn image và runtime; vì vậy image Docker chạy được trên containerd, CRI-O, Podman.
- Container runtime: `containerd`, `CRI-O`, `runc`. Kubernetes không phụ thuộc Docker Engine.
- Rootless container, capabilities, seccomp (đọc thêm ở bài 08).

## Lab
1. `docker run --rm alpine ps` rồi so với `ps` trên host: thấy PID 1 trong container.
2. `docker run -d --memory=64m --name mem alpine sleep 3600`, rồi `docker stats --no-stream`.
3. Chạy `nginx`, map cổng, mở trình duyệt; ghi một file bên trong, `docker rm -f`, chạy lại và xác nhận file đã mất.

## Lỗi thường gặp
- Nhầm "container = VM nhỏ" nên cố cài `ssh`, `systemd` vào container.
- Quên `-p` nên không truy cập được từ ngoài.
- Lưu dữ liệu quan trọng trong container mà không dùng volume.

## Tự kiểm tra
1. Tại sao container khởi động nhanh hơn VM?
2. Hai container chạy trên cùng host có dùng chung kernel không? Hệ quả bảo mật là gì?
3. Điều gì xảy ra khi container vượt giới hạn bộ nhớ?
