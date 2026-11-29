# CivicAI – Internship Report Update Summary

**Project:** CivicAI – AI-Powered Citizen Assistance Platform  
**Verification Date:** 2026-11-27  
**Scope:** Backend AI/DB/Security Audit + Production Build (`NODE_ENV=production`) Browser Testing (`TV01`–`TV16`)

---

## Successfully Verified
- **Backend REST API & Local JSON Database (`TV02`):** `9/9` checks passed — Guest JWT issuance, Complaint CRUD (`201`/`200`/`404`), Status timeline persistence, Saved drafts, Chat history, Notifications, **persistence across server restart**, and strict cross-user data isolation (`403`/`404`).
- **Rule-Based AI Fallback Classification (`TV01`):** `6/6` grievance categories (Sanitation with `"Main Market Road"`, Water Supply with `"footpath"`, Roads, Electricity, Cyber Crime, Consumer Dispute) classified accurately; private corporate complaints redirected (`isGovIssue: false`); bilingual English/Hindi complaint letters generated.
- **QR Code Generation & Decoding (`TV07`):** Verified via `jsQR` decode on both *Web Verification URL* (`https://civicai.app/verify/...`) and *Inspector Offline Payload* JSON QR SVGs.
- **CSV Export (`TV08`):** Verified sanitized UTF-8 export (`CivicAI_Grievance_Dossier_List.csv`, `4` rows, proper quoting, zero secrets/PII exposed).
- **6-Stage Grievance Lifecycle & Feedback (`TV09`):** Verified progression (`Draft -> Submitted -> Under Review -> Assigned -> Inspection -> Resolved`), browser reload persistence, and citizen rating/comment logging.
- **English Complaint PDF (`TV10`):** Verified crisp 2-page PDF (`CivicAI_English_Dossier.pdf`) labeled cleanly as a citizen-prepared draft dossier.
- **Production Service Worker, Offline Reload, Queue & Re-Sync (`TV12`, `TV13`, `TV14`):** `civicai-cache-v3` cached `6` core production assets, served the portal offline on full page reload, retained queued complaints across offline refresh, blocked offline AI fetches cleanly, and auto-synced upon reconnection.
- **Runtime Security Controls (`TV15`):** Verified `401` (missing JWT), `403` (forged JWT & cross-user isolation), `400` input validation, `429` API rate limiting (`120` req/min threshold), Aadhaar/PAN/Card PII masking, Helmet `nosniff`/`SAMEORIGIN` headers, and zero secrets in `dist/assets`.
- **Production Build & Responsive UI (`TV16`):** `npm run lint` (`tsc --noEmit`) and `npm run build` exited `0`; Hindi & Classic Emerald preferences persisted across reload; zero `/favicon.ico` 404s; zero unexpected console errors; zero horizontal overflow on `390x844` mobile layout.

---

## Partially Verified
- **Live Gemini AI (`TV01`):** `GEMINI_API_KEY` is unset (`400 API_KEY_INVALID` logged cleanly), so live LLM responses remain `BLOCKED` while fallback routing passed `6/6`.
- **Supabase Cloud Database (`TV02`):** `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` are unset (`BLOCKED`), so live PostgreSQL remains unverified while Local JSON fallback passed `9/9`.
- **Google Maps (`TV03`):** `GOOGLE_MAPS_PLATFORM_KEY` is unset (`BLOCKED` for live tiles); graceful *Secret Key Pending* card + 13-point ward density matrix passed.
- **Authentication & Registration (`TV04`, `TV05`):** UI validation, reload session persistence, and Guest/JWT gates passed; Email/Password auth is client-simulated (`localStorage`) without backend password hashing, and live Google OAuth popup cannot execute unattended.
- **Evidence File Storage (`TV06`):** `>5MB` limit alert and file removal passed; PNG preview rendered cleanly; however `localStorage` stores filenames only (`actualFileBytesStored: false`) and HTML `accept` alone does not block forced `.txt` extensions in JS.
- **Hindi Complaint PDF (`TV11`):** Hindi PDF now downloads reliably without crashing using bundled `Hind-Regular.ttf`, but `pdf-lib`/`@pdf-lib/fontkit` exhibits minor Devanagari `ि`-matra visual glyph ordering limits.
- **Dependency Audit (`TV15`):** `npm audit --json` reported `13` vulnerabilities (`1` critical, `10` high, `2` moderate).

---

## Remaining Pending Work
- Configure `.env` / deployment secrets (`GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_MAPS_PLATFORM_KEY`, `RESEND_API_KEY`) and test live external integrations.
- Replace client-simulated Email/Password signup/login with real Firebase Auth or hashed backend endpoints.
- Implement server-side multipart evidence upload (`Supabase Storage` / S3) + explicit JavaScript/backend MIME checks.
- Upgrade Hindi PDF rendering to a HarfBuzz/HTML-to-PDF pipeline if publish-grade Devanagari ligature shaping is required.
- Persist notification preference toggles and remove placeholder token display in `SettingsProfile.tsx`; audit/upgrade vulnerable transitive npm packages and apply `React.lazy()` code splitting.

---

## Corrected Bugs
1. Word-boundary regex triage + road/sanitation precedence + UI category/language forwarding (`server/ai/gemini.ts`, `server/ai/engines/subEngines.ts`, `src/components/AiAssistant.tsx`).
2. Hindi PDF fixes: bundled local `Hind-Regular.ttf`, added `regenerator-runtime`, removed broken `404` jsDelivr Noto font & avoided GPOS null-anchor crash, added WinAnsi safety guards (`src/utils/pdfGenerator.ts`, `package.json`).
3. Production Service Worker (`public/sw.js` `civicai-cache-v3`) fixed to cache same-origin hashed `/assets/*.js` & `/assets/*.css` bundles so offline reloads render properly instead of blank pages.
4. Enforced user ownership checks in `ComplaintController.updateStatus` and `NotificationController.markAsRead`.
5. Added `/api` rate limiter (`429`), sanitized `>=500` server errors (`server/middleware/rateLimit.ts`, `server/middleware/error.ts`, `server/app.ts`).
6. Preserved simulated `custom_user_` sessions across reload (`src/context/AuthContext.tsx`).
7. Added `public/favicon.svg` & title in `index.html` to eliminate 404 console errors.
8. Replaced fabricated GoI schemes, unsupported landing statistics, and official-certificate PDF labels with verified Indian statutory references and transparent draft/demo disclaimers.

---

## Important Screenshots
All 16 verification captures (`TV01_Gemini_AI.png` through `TV16_Build_Quality.png`) are stored in `technical-verification/screenshots/` alongside downloaded PDFs in `generated-pdfs/`, CSV export in `exported-files/`, and sanitized logs in `test-logs/`.

---

## Final Project Assessment

| Assessment Target | Readiness Level | Rationale |
|---|---|---|
| **BCA Summer Internship Academic Demo** | **READY (Strong Pass)** | Complete end-to-end UI & Express backend, verified 6-category fallback AI routing, persisted JSON DB across restarts, security/PII controls, working offline PWA queue/reload, QR decoding, CSV export, bilingual EN/HI PDF dossiers, verified Indian legal citations, and clean production build (`tsc --noEmit` + Vite + esbuild). |
| **Live Public Production Deployment** | **NOT READY YET (Needs Env Secrets & Auth/Upload Hardening)** | Requires live API credentials (`GEMINI_API_KEY`, `SUPABASE_*`, `GOOGLE_MAPS_PLATFORM_KEY`), real password auth instead of simulated email login, binary file upload storage, dependency vulnerability remediation, CSP policy hardening, and HarfBuzz/HTML Hindi PDF rendering for flawless Devanagari ligatures. |
