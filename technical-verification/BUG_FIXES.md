# CivicAI – Bugs Found & Fixed During Technical Verification

This log documents **9 genuine engineering, security, offline PWA, and PDF rendering bugs** discovered and resolved during verification, along with exact modified file paths and retest evidence.

---

## Bug 1 — AI Triage Misclassification & Address Substring Collisions
- **Affected Files:**
  - `server/ai/gemini.ts` (lines 148–178)
  - `server/ai/engines/subEngines.ts` (`inferCategory`, lines 79–106)
- **Root Cause:**
  1. The original local triage rules in `server/ai/gemini.ts` lacked `"garbage"` / `"waste"` keywords and checked `"road"` before domain terms, causing *"Garbage overflowing near Main Market Road"* to be classified as **Roads & Infrastructure**.
  2. Subsequent triage testing with *"drinking water pipe leaking near Ward 8 footpath"* revealed a substring bug: `lower.includes("otp")` matched inside **`"fo[otp]ath"`**, misclassifying the Water Supply complaint as **Cyber Crime**.
- **Fix Applied:**
  - Replaced substring `.includes(...)` keyword checks with word-boundary regexes (`/\b(scam|upi|otp|cyber|phishing)\b|bank fraud/i`, `/\b(electricity|wire|streetlight|transformer|pole|voltage)\b|street light|power cut/i`, `/\b(water|pipe|valve|drain|sewer|sewage|leak|leakage)\b/i`, etc.) and checked domain-specific terms before generic address words like `road` or `footpath`.
- **Retest Result:** **PASS** — Verified in [TV01_Gemini_AI.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV01_Gemini_AI.png) and [ai-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/ai-verification.json): **6/6 triage categories matched** accurately.

---

## Bug 2 — Water Supply Complaints Routed to Sanitation Department
- **Affected Files:**
  - `src/components/AiAssistant.tsx` (lines 410–420)
  - `server/ai/engines/subEngines.ts` (`predictDepartment`, `inferCategory`)
- **Root Cause:**
  1. `AiAssistant.tsx` omitted `category` and `language` from its `POST /api/analyze-issue` request body, causing `AIOrchestrator` to default `category` to `"Sanitation"`.
  2. In `subEngines.ts`, `predictDepartment` evaluated `|| category.includes("Sanitation")` before inspecting water-related keywords in the complaint text.
- **Fix Applied:**
  - Passed `category`, `language`, and `title` explicitly from `AiAssistant.tsx` (`handleAnalyze`) and added `AiSubEngines.inferCategory(...)` inside `subEngines.ts` so `predictDepartment` resolves the domain accurately before falling back to `"Sanitation"`.
- **Retest Result:** **PASS** — Water pipeline complaints route consistently to **Municipal Water Supply & Sewerage Board**.

---

## Bug 3 — Hindi Complaint PDF Completely Broken (`404` Font + `regeneratorRuntime` + GPOS Null Anchor Crash)
- **Affected Files:**
  - `src/utils/pdfGenerator.ts` (lines 1, 62–79, 211–215, 366–400, 467)
  - `public/fonts/Hind-Regular.ttf` (newly added static OFL font, 190,960 bytes)
  - `package.json` (`regenerator-runtime` dependency added)
- **Root Cause (3 chained failures):**
  1. The configured CDN URL (`https://cdn.jsdelivr.net/npm/@canvas-fonts/noto-sans-devanagari@1.0.1/NotoSansDevanagari-Regular.ttf`) returned **`HTTP 404 Not Found`**, falling back to Helvetica and immediately throwing a WinAnsi encoding error on Devanagari characters in `wrapText()` / `"भवदीय,"`.
  2. When embedding a valid Devanagari `.ttf`, `@pdf-lib/fontkit@1.1.1` threw **`ReferenceError: regeneratorRuntime is not defined`** inside `StateMachine.match` during OpenType Indic syllable shaping.
  3. After adding `regenerator-runtime`, `NotoSansDevanagari-Regular.ttf` still threw **`TypeError: Cannot read properties of null (reading 'xCoordinate')`** inside `@pdf-lib/fontkit` `GPOSProcessor.getAnchor` on conjunct/matra combinations (such as `"मैं इस पत्र के माध्यम से..."`).
- **Fix Applied:**
  - Installed `regenerator-runtime` and imported `"regenerator-runtime/runtime"` before `@pdf-lib/fontkit`.
  - Bundled `public/fonts/Hind-Regular.ttf` locally (`@expo-google-fonts/hind@0.2.3`) with matching CDN fallback, cached it in `public/sw.js`, and added `safeText(..., !isCustomFont)` guards across `wrapText`, metadata cells, closing salutation, and timeline log rendering.
- **Retest Result:** **PARTIAL / Download PASS** — Verified in [TV11_Hindi_PDF.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV11_Hindi_PDF.png) and [CivicAI_Hindi_Dossier.pdf](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/generated-pdfs/CivicAI_Hindi_Dossier.pdf): Hindi PDF downloads reliably without errors; minor visual `ि`-matra glyph reordering limitation remains due to `pdf-lib`/`@pdf-lib/fontkit`.

---

## Bug 4 — Service Worker Offline Reload Served Blank Page
- **Affected Files:**
  - `public/sw.js` (lines 1–65)
- **Root Cause:**
  1. Original `ASSETS_TO_CACHE` referenced development-mode Vite paths (`/src/*`) rather than production routes.
  2. In `fetch`, non-precached hashed production assets (`/assets/index-*.js`, `/assets/index-*.css`) returned `fetch(event.request)` **without saving a clone into Cache Storage**. Reloading offline returned cached `/index.html` whose `<script>` and `<link>` bundle requests failed with `net::ERR_FAILED`.
- **Fix Applied:**
  - Upgraded `CACHE_NAME` to `'civicai-cache-v3'`, pre-cached `['/', '/index.html', '/favicon.svg', '/fonts/Hind-Regular.ttf']`, and cached same-origin `200 OK` GET responses (`responseClone`) inside the `fetch` handler.
- **Retest Result:** **PASS** — Verified in [TV12_Service_Worker.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV12_Service_Worker.png) & [TV13_Offline_Queue.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV13_Offline_Queue.png): offline reload loads the full application and preserves the queued offline grievance.

---

## Bug 5 — Missing Ownership Checks in Complaint & Notification Controllers
- **Affected Files:**
  - `server/controllers/complaintController.ts` (`updateStatus`)
  - `server/controllers/notificationController.ts` (`markAsRead`)
- **Root Cause:** Any authenticated JWT user knowing another user's UUID could mutate that complaint's status or mark another user's notification as read.
- **Fix Applied:** Enforced `existing.userId !== req.user.id` (`403 Forbidden`) in `ComplaintController.updateStatus` and scoped `markAsRead` to `req.user.id` (`404 Not Found` otherwise).
- **Retest Result:** **PASS** — Verified in [TV02_Database.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV02_Database.png) & [TV15_Security_Privacy.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV15_Security_Privacy.png): User B cross-access returns `GET:403, PUT:403, DELETE:403, Notif:404`.

---

## Bug 6 — Missing API Rate Limiting & Raw 500 Error Exposure
- **Affected Files:**
  - `server/middleware/rateLimit.ts` (new file)
  - `server/app.ts`
  - `server/middleware/error.ts`
- **Root Cause:** `/api` routes lacked request rate limiting, and `errorHandler` leaked `err.message` on `status >= 500`.
- **Fix Applied:** Added in-memory sliding-window `apiRateLimiter(60_000, 120)` returning `X-RateLimit-*` headers and HTTP `429`, and sanitized `status >= 500` responses to `"Internal Server Error"`.
- **Retest Result:** **PASS** — Confirmed HTTP `429` trigger after 120 req/min burst in [security-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/security-verification.json).

---

## Bug 7 — Simulated Email Session Wiped on Page Reload
- **Affected Files:**
  - `src/context/AuthContext.tsx` (lines 150–159)
- **Root Cause:** `onAuthStateChanged(auth, ...)` saw `firebaseUser === null` on reload for client-simulated `custom_user_*` accounts, checked only `if (!isGuest)`, and cleared `localStorage`, logging out registered email users on refresh.
- **Fix Applied:** Preserved `storedUid.startsWith("custom_user_")` sessions in `onAuthStateChanged` while continuing to clear `localStorage` in `logout()`.
- **Retest Result:** **PASS** — Verified in `browser-production-verification.json` (`sessionPersistedAfterReload: true`).

---

## Bug 8 — Console `/favicon.ico` 404 Error & Generic Page Title
- **Affected Files:**
  - `public/favicon.svg` (added)
  - `index.html`
- **Root Cause:** `index.html` referenced no favicon icon, causing a 404 console error on every page load in Chromium.
- **Fix Applied:** Added `public/favicon.svg` and linked `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` in `index.html`.
- **Retest Result:** **PASS** — `favicon404Present: false` and `unexpectedConsoleErrorsCount: 0` in [browser-production-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/browser-production-verification.json).

---

## Bug 9 — Fabricated GoI Schemes, Unsupported Landing Claims & Overstated PDF Authority Labels
- **Affected Files:**
  - `server/ai/engines/subEngines.ts`
  - `src/utils/pdfGenerator.ts`
  - `src/components/LandingPage.tsx`
  - `src/components/NearbyOffices.tsx`
- **Root Cause:** Fallback rules cited nonexistent schemes (*"Clean Neighbourhood Cooperative Scheme"*, *"Srinivasa Ramanujan Citizen Digital Empower Fund"*), the landing page displayed unsupported claims (*"14K+"*, *"99.2%"*, *"ISO 27001 Certified"*), and PDF headers stated *"OFFICIAL STATE COMPLAINT DOSSIER"* / *"AUTHENTICATED SUBMISSION RECORD"*.
- **Fix Applied:** Replaced with verified GoI schemes/portals (`Swachh Bharat Mission – Urban (SBM-U 2.0)`, `AMRUT 2.0`, `1930 / cybercrime.gov.in`, `1915 / consumerhelpline.gov.in`), added informational/demo disclaimers on `LandingPage.tsx` and `NearbyOffices.tsx`, and relabeled generated PDFs as citizen-prepared draft dossiers.
- **Retest Result:** **PASS** — Verified in [TV01_Gemini_AI.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV01_Gemini_AI.png) and [TV10_English_PDF.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV10_English_PDF.png).
