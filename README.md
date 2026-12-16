# ⚡ LevelUp Academy

> Kho học thuật toàn diện **100% Web tĩnh + Offline-First PWA** dành cho kỹ sư phần mềm: từ **Backend Engineer (Junior → Middle → Senior)** → **Software Engineer** → **Solution Architect** → **Product Manager**, kèm trục song song **AI Engineering** và **AI Security & AppSec**.

---

## ✨ 4 Trụ cột học tập

1. **📚 Học (`/learn`, `/track/:trackId`, `/track/:trackId/topic/:slug`):** **166 chủ đề** chuyên sâu across **9 mảng** (bao gồm **Kubernetes & OpenShift Mastery** 18 chuyên đề, **Java Core & JVM Internals**, **Spring Framework & Spring Boot Mastery** 16 chuyên đề, **Java & Spring Boot Production**, **DSA Mastery**, **AI Engineering** & **AI Security**), kèm sơ đồ kiến trúc, code demo chạy trực tiếp trong sandbox, máy tính tương tác và template ADR/RFC/PRD/AI Threat Model. Tài liệu lộ trình Markdown xem tại [`docs/learning-paths/kubernetes-openshift/README.md`](docs/learning-paths/kubernetes-openshift/README.md).
2. **🧠 Ôn Tập SRS (`/review`):** Thuật toán lặp lại ngắt quãng **SM-2** tự động tổng hợp flashcard từ khái niệm bài học, câu quiz từng sai và câu phỏng vấn tự chấm ≤ 2 điểm.
3. **💻 Phòng Thực Hành (`/practice`):** Hơn **170 bài thực hành** gồm Coding/DSA Challenges (chế độ song ngữ **☕ Java / Spring Boot** kiểm tra cấu trúc + JUnit 5 & **⚡ JS Auto-Grader**), Debug Lab, System Design Studio (tự lưu ghi chú + rubric) và Case Study thực chiến.
4. **🎤 Phỏng Vấn Song Ngữ (`/interview`):** **438 câu hỏi Việt–Anh** theo Role × Level × Round, kèm chế độ **Mock Interview** bấm giờ (15/30/45 phút) và lịch sử luyện tập.

---

## 🚀 Cài đặt & Chạy

```bash
npm install
npm run dev          # Chạy dev server (HMR)
npm run verify       # Sinh catalog + kiểm chứng 166 bài, 438 câu PV, unit tests & ESLint
npm run build        # Build production + PWA Service Worker vào dist/
npm run preview      # Xem thử bản production PWA
```

---

## 💾 Sao lưu & Offline PWA

- Toàn bộ tiến độ học, thẻ SRS, bài tập đã giải và lịch sử phỏng vấn được lưu cục bộ (`levelup-academy-v2`) và tự động migrate từ key cũ `backend-hub-progress`.
- Hỗ trợ **Export / Import JSON** (Merge hoặc Replace) ngay trong nút **💾 Sao lưu** ở thanh bên.
- Hỗ trợ cài đặt thành **PWA** trên máy tính / điện thoại và học **100% offline**.
