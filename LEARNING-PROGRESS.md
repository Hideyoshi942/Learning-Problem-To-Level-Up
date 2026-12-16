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

## Đợt mở rộng Java Core & JVM Internals (2026-12-04)
- **Track thứ 8 (`java-mastery`):** Thêm trọn bộ 6 chuyên đề Java Core -> JVM Internals & NIO.2/Build (Pass-by-Value/BigDecimal/java.time, HashMap Treeify/ConcurrentHashMap/ArrayDeque/LRU, Lambdas/Streams/Optional Traps, Generics PECS/Serialization Security/Modern Java 17->25, ClassLoader/JIT C1-C2 Escape Analysis/JMH, NIO.2/Direct ByteBuffer/Zero-Copy/Maven-Gradle-JPMS).
- **Tổng quy mô:** 8 Tracks · **148 Topics** · **148 Deep Textbook Lessons** · **444 Production Tech Stack Guides** · **402 Bilingual Interview Questions** + `JavaCoreInternalsSimulator` + bổ sung Spring WebSocket/OpenAPI, JPA Specification/SoftDelete/MultiTenancy, Spring Data Redis/Session, GraalVM/CRaC/OpenRewrite.

## Đợt mở rộng Kubernetes & OpenShift Mastery (2026-12-16)
- **Track thứ 9 (`kubernetes-openshift`):** Trọn bộ **18 chuyên đề** từ cơ bản đến Master (Linux/Container, Dockerfile, K8s Core/Networking/Storage/Probes/GitOps, RBAC/Observability, OpenShift Route/S2I/SCC/OLM/Tekton, và 7 chuyên đề Mastery: etcd/PKI/MCO, eBPF/OVN/Mesh, Kubebuilder Operators/CEL, SELinux MCS/Falco, Velero/OADP DR, Karpenter/GPU MIG & Master Capstone) kèm 19 file Markdown tại `docs/learning-paths/kubernetes-openshift/`.
- **Tổng quy mô:** 9 Tracks · **166 Topics** · **166 Deep Textbook Lessons** · **498 Production Tech Stack Guides** · **438 Bilingual Interview Questions**.
