# CivicAI – Remaining Pending Tasks & Production Gaps

This document separates verified local/sandbox features from work that remains **blocked**, **partially implemented**, or **pending production integration**.

---

## 1. Environment & Third-Party Service Credentials Needed (Currently Unset -> `BLOCKED`)

| Environment Variable | Impact While Unset | Action Required |
|---|---|---|
| `GEMINI_API_KEY` | Live Gemini (`gemini-3.5-flash`, `gemini-3.6-flash`) calls fail with `400 API_KEY_INVALID` and use rule-based sub-engines. | Provision Gemini API key in `.env` / Vercel Env and re-run live AI latency & classification validation. |
| `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` | Cloud PostgreSQL (`PostgresRepositories`) is disabled; backend falls back to local `db.json` (ephemeral `/tmp` on Vercel). | Create Supabase project, execute schema migrations, set env vars, and verify cloud CRUD persistence. |
| `GOOGLE_MAPS_PLATFORM_KEY` | Google Maps tiles and geocoding display *Secret Key Pending* fallback + Ward Density Matrix. | Configure Maps JavaScript API key and retest interactive vector map, markers, and Deck.gl heatmap overlay. |
| `RESEND_API_KEY` | Outbound email dispatch (`EmailNotificationService`) is inactive. | Configure Resend domain & API key if real citizen email notifications are required. |

---

## 2. Authentication, Storage & Sync Gaps (`PARTIAL`)

1. **Email/Password Authentication (`src/context/AuthContext.tsx` / `src/App.tsx`):**
   - Currently simulated client-side via `localStorage` with a `1000ms` delay and no password hashing or server token issuance.
   - Needs real Firebase Email/Password (`createUserWithEmailAndPassword` / `signInWithEmailAndPassword`) or backend `/api/v1/auth/register` & `/api/v1/auth/login` endpoints.
2. **Evidence Binary Storage (`src/components/AiAssistant.tsx`):**
   - Selected evidence files only generate temporary `URL.createObjectURL` previews during composition and store **filename strings only** in `localStorage`.
   - File type validation relies solely on `<input accept="image/*,application/pdf,video/*">` without explicit JavaScript MIME checking (`txt` passes if forced).
   - Production requires backend `multipart/form-data` upload to object storage (e.g., Supabase Storage / S3) plus server MIME & size verification.
3. **Offline Sync Integration (`src/App.tsx`):**
   - On reconnection, `triggerAutoSync()` calls `POST /api/v1/complaints/suggest` rather than creating persistent grievance records via `POST /api/v1/complaints` with a valid user JWT.
4. **QR Verification Public Route:**
   - QR codes encode `https://civicai.app/verify/<ticketId>`, which does not resolve to a live hosted `/verify/:id` route in this app.

---

## 3. UI & Settings Controls Not Persisted (`PARTIAL`)

- **`src/components/SettingsProfile.tsx`:**
  - Displays a static placeholder developer token string (`mock live key placeholder`). Remove before public release or load authenticated session metadata cleanly.
  - *Notification Channels* checkboxes (`Email Progress Alerts`, `SMS Direct Reminders`, `Periodic Escalation Reminders`) reset on reload because they are kept in component React state rather than saved to `localStorage` / backend.

---

## 4. Hindi PDF Shaping, Security & Bundle Optimization

1. **Devanagari `ि`-Matra Shaping (`src/utils/pdfGenerator.ts`):**
   - While Hindi PDF download works without crashing via `Hind-Regular.ttf` + `regenerator-runtime`, `pdf-lib` / `@pdf-lib/fontkit` lacks full OpenType `GSUB` left-matra (`ि`) glyph reordering. Switch Hindi PDF generation to HTML-to-PDF or a HarfBuzz-backed renderer for publish-grade Devanagari typography.
2. **Dependency Audit (`npm audit --json`):**
   - Observed **13 vulnerabilities** (`1` critical, `10` high, `2` moderate), largely from transitive dependencies (`@firebase/firestore`, `@grpc/grpc-js`, `vite <= 6.4.3`, etc.). Run controlled dependency upgrades and re-verify builds.
3. **Helmet CSP & Client Bundle Splitting:**
   - `server/app.ts` sets `contentSecurityPolicy: false` for iframe previews — enable a strict CSP whitelist (`self`, Google Maps, Firebase, Gemini/fonts) for production deployment.
   - `vite build` produces a `4.65 MB` (`1.48 MB` gzip) main JS chunk because `three`, `pdf-lib`, `recharts`, and `firebase` load eagerly. Apply dynamic `React.lazy()` route/component splitting.
