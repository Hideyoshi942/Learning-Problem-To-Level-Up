# LevelUp Academy — Migration & Verification Log

## Đã hoàn thành (2026-11-30)
- **Kiến trúc & PWA:** Chuyển sang mô hình Catalog + Lazy Chunks (`scripts/generate-catalog.mjs`, `src/data/registry.js`, `src/data/normalize.js`) + `vite-plugin-pwa@2.0.0` (Workbox offline-first, 4 icon PNG trong `public/`).
- **Nội dung:** 6 Tracks · **66 Topics** (38 Backend + 28 mới) · **52 Practice Items** · **108 Bilingual Interview Questions** · 6 Flashcard Decks (`concept` + `quiz`).
- **4 Trụ cột:** `Home`, `LearnCatalogPage`, `TrackPage`, `TopicPage`, `ReviewHubPage` (SM-2), `PracticeLabPage` (`CodingChallenge`, `DebugExercise`, `DesignChallenge`, `CaseStudyLab`), `InterviewArenaPage` (Bank + Timed Mock + History), `RoadmapPage`.
- **Store & Backup:** `useLearningStore.js` (tự migrate từ `backend-hub-progress`), `BackupModal.jsx` (Export/Import JSON), `SearchModal.jsx` (`Ctrl+K`).

## Đợt mở rộng 2–4 (2026-12-01)
- **Nội dung:** Mở rộng từ 66 → **94 Topics** (Backend 42 có Java/Spring Boot Production, SE 13 có 4 bài DSA Mastery, SA 10, PM 9 có AI PM, AI Engineering 10, AI Security 10) và **~220 Bilingual Interview Questions**.
- **Thực hành song ngữ Java / Spring Boot + JS:** Thêm `src/utils/javaChecker.js`, `src/data/javaChallenges.js`, tab chuyển ngôn ngữ mặc định Java trong `CodingChallenge` & `DebugExercise`, nút `Copy + JUnit 5`, và Java syntax highlighting trong `CodeRunner`.
