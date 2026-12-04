# LevelUp Academy — Migration & Verification Log

## Đã hoàn thành (2026-11-30)
- **Kiến trúc & PWA:** Chuyển sang mô hình Catalog + Lazy Chunks (`scripts/generate-catalog.mjs`, `src/data/registry.js`, `src/data/normalize.js`) + `vite-plugin-pwa@2.0.0` (Workbox offline-first, 4 icon PNG trong `public/`).
- **Nội dung:** 6 Tracks · **66 Topics** (38 Backend + 28 mới) · **52 Practice Items** · **108 Bilingual Interview Questions** · 6 Flashcard Decks (`concept` + `quiz`).
- **4 Trụ cột:** `Home`, `LearnCatalogPage`, `TrackPage`, `TopicPage`, `ReviewHubPage` (SM-2), `PracticeLabPage` (`CodingChallenge`, `DebugExercise`, `DesignChallenge`, `CaseStudyLab`), `InterviewArenaPage` (Bank + Timed Mock + History), `RoadmapPage`.
- **Store & Backup:** `useLearningStore.js` (tự migrate từ `backend-hub-progress`), `BackupModal.jsx` (Export/Import JSON), `SearchModal.jsx` (`Ctrl+K`).

## Đợt mở rộng 2–4 (2026-12-01)
- **Nội dung:** Mở rộng từ 66 → **94 Topics** (Backend 42 có Java/Spring Boot Production, SE 13 có 4 bài DSA Mastery, SA 10, PM 9 có AI PM, AI Engineering 10, AI Security 10) và **~220 Bilingual Interview Questions**.
- **Thực hành song ngữ Java / Spring Boot + JS:** Thêm `src/utils/javaChecker.js`, `src/data/javaChallenges.js`, tab chuyển ngôn ngữ mặc định Java trong `CodingChallenge` & `DebugExercise`, nút `Copy + JUnit 5`, và Java syntax highlighting trong `CodeRunner`.

## Đợt mở rộng Spring Framework & Spring Boot Mastery (2026-12-04)
- **Track thứ 7 (`spring-boot`):** Thêm trọn bộ 16 chuyên đề (00–15 Capstone) từ Java Platform (Reflection, Dynamic Proxy, ThreadLocal, Virtual Threads) & Spring Framework Core (IoC/DI, AOP Proxies, Web MVC) đến Spring Boot 3.4+/4, Data/JPA, Testing/Testcontainers, Security 6/7, Async/Outbox, Observability, Reactive/WebFlux, Spring Modulith, Spring Cloud, Batch/GraphQL/AI, Spring Internals (`refresh()`, 3-Level Cache, AOT) & Senior Flash-Sale Capstone.
- **Tổng quy mô:** 7 Tracks · **142 Topics** · **142 Deep Textbook Lessons** · **426 Production Tech Stack Guides** · **380 Bilingual Interview Questions** + 3 Spring Simulators (`SpringProxyLifecycleSimulator`, `SpringSecurityMvcSimulator`, `JpaTransactionSimulator`) + tối ưu `catalog.json` (`search-concepts.json` lazy).
