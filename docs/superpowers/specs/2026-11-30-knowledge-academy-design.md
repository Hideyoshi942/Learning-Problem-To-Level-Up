# LevelUp Academy — Design Specification

**Date:** 2026-11-30
**Status:** Approved
**Target:** 100% Static Offline-First PWA Knowledge, Practice & Interview Platform (No Backend, No AI API)

## 1. Intent & Why
Transform `Learning-Problem-To-Level-Up` (currently 38 Backend topics in a single flat bundle) into **LevelUp Academy**, a comprehensive self-paced learning, spaced-repetition review, hands-on practice, and bilingual interview preparation platform covering the full career ladder:
`Backend Engineer (Junior → Middle → Senior)` → `Software Engineer` → `Solution Architect` → `Product Manager`, plus parallel mastery tracks in `AI Engineering` and `AI Security & AppSec`.

## 2. Architecture (Approach A — Catalog + Lazy Chunks + PWA)
- **Framework:** React 19 + Vite 8 + React Router 7 + Zustand 5 + CSS Modules.
- **GitHub Pages Compatible:** Preserves `base: process.env.GITHUB_ACTIONS ? '/Learning-Problem-To-Level-Up/' : '/'` and `dist/404.html` SPA fallback.
- **Data Splitting:**
  - Keep all 38 existing Backend topics in `src/data/level1/`..`src/data/level7/` untouched in location.
  - Add 28 new deep topics under `src/data/tracks/<trackId>/` and 6 bilingual interview banks under `src/data/interviews/<trackId>.js`.
  - Build-time generator (`scripts/generate-catalog.mjs`) produces lightweight `src/data/generated/catalog.json` + per-track flashcard decks `src/data/generated/decks/<trackId>.json`.
  - `src/data/registry.js` serves synchronous metadata from `catalog.json` and lazy-loads full topics/interviews/decks via dynamic `import()`.
- **Offline-First PWA:** `vite-plugin-pwa@2.0.0` (Workbox `generateSW`) precaches all JS/CSS/HTML/JSON/PNG/SVG assets for 100% offline usage.

## 3. Curriculum Map (6 Tracks, 66 Topics)
1. **Backend Engineering (`backend`, 38 topics):** Junior (L1 + L6: 10), Middle (L2 + L3: 10), Senior (L4 + L7 + L5: 18).
2. **Software Engineering (`software-engineering`, 6 topics):** `dsa-patterns`, `os-concurrency`, `networking-http`, `clean-code-patterns`, `engineering-craft`, `web-frontend-foundations`.
3. **Solution Architecture (`solution-architect`, 5 topics):** `architecture-styles`, `nfr-capacity-tradeoffs`, `cloud-infra-architecture`, `adr-rfc-tech-spec`, `legacy-migration`.
4. **Product Management (`product-management`, 5 topics):** `product-discovery`, `prd-prioritization`, `product-metrics-ab-testing`, `roadmapping-delivery`, `stakeholder-tech-tradeoffs`.
5. **AI Engineering (`ai-engineering`, 6 topics):** `llm-context-engineering`, `rag-retrieval`, `ai-agents-mcp`, `ai-evals-observability`, `model-routing-cost-latency`, `production-ai-architecture`.
6. **AI Security & AppSec (`ai-security`, 6 topics):** `owasp-llm-agentic`, `prompt-injection-defense`, `data-privacy-pii-leakage`, `agentic-sandboxing-guardrails`, `ai-supply-chain-rag-security`, `securing-ai-generated-code`.

## 4. Four Learning Pillars
1. **Learn (`/learn`, `/track/:trackId`, `/track/:trackId/topic/:slug`):** Problems, Concepts accordion, Diagrams, Runnable JS Demos, Interactive calculators, Templates, Callouts, Quiz.
2. **Review Hub (`/review`):** SM-2 Spaced Repetition flashcards auto-derived from concepts, wrong quiz questions, and weak interview questions.
3. **Practice Lab (`/practice`):** Multi-testcase `CodingChallenge` (`runTestSuite`), `DebugExercise`, `DesignChallenge` (persisted notes + rubric), and `CaseStudyLab`.
4. **Interview Arena (`/interview`):** Bilingual (Vi + En) Question Bank + Timed Mock Interview Simulator (`15/30/45` min) + History & weak-area SRS enqueueing.

## 5. Store v2, Migration & Backup
- Zustand store persisted under `levelup-academy-v2` using JSON-safe arrays/plain objects.
- Automatic one-time non-destructive migration from legacy `backend-hub-progress` (`"1:sql"` → `"backend:sql"`).
- Export/Import JSON backup with strict schema validation (`app: 'levelup-academy'`, `schemaVersion: 2`) and Merge/Replace modes.

## 6. Verification Criteria
- `npm run verify`: `generate-catalog.mjs` + `verify-content.mjs` (6 tracks, 66 topics, >=110 bilingual interview Qs, 100% demos/debug/coding solutions executed) + `npm test` + `npm run lint` → 0 errors.
- `npm run build` (both `/` and `/Learning-Problem-To-Level-Up/`) → clean `dist/sw.js`, `dist/manifest.webmanifest`, `dist/404.html`.
