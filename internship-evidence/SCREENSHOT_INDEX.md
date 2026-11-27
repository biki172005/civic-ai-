# CivicAI — Internship Evidence Screenshot Index

**Project:** CivicAI — AI-Powered Citizen Assistance Platform  
**Application URL Tested:** `http://localhost:3000` (started via `npm run dev` / `tsx server.ts`)  
**Database Mode Observed:** Local Storage JSON fallback (`server/database/db.json`, since `SUPABASE_URL` is not configured)  
**AI Mode Observed:** Local Rule-Based Sub-Engines & Offline Advisor Fallback (since `GEMINI_API_KEY` is not configured in `.env`, Gemini API returned `400 API_KEY_INVALID` and the backend automatically engaged its fallback engines)  
**Desktop Viewport:** `1440 × 900` (Mobile test in `Task14.png` at `390 × 844`)

---

## Screenshot Inventory & Verification Log

### Task 1 — CivicAI Landing / Home Page
- **Task Number:** Task 1
- **Screenshot Filename:** `Task1.png`
- **Feature / Module Name:** Landing Page (`src/components/LandingPage.tsx`)
- **What the Screenshot Demonstrates:** Full-page overview of the CivicAI public landing page, including top navigation (`Sign In`, `Launch Portal`), hero banner (*Empowering Citizens With Intelligent AI*), 4-step workflow (*How CivicAI Works*), 6 supported government department cards, key features grid, citizen success stories, and FAQ accordion.
- **Steps Performed:**
  1. Started the server using `npm run dev`.
  2. Navigated to `http://localhost:3000` at `1440 × 900` viewport.
  3. Waited for `#landing-container` and animations to settle and captured full-page screenshot.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** Minor browser console `404` on `/favicon.ico` (no impact on page rendering).

![Task 1 — CivicAI Landing / Home Page](./Task1.png)

---

### Task 2 — Login or Guest Access Page
- **Task Number:** Task 2
- **Screenshot Filename:** `Task2.png`
- **Feature / Module Name:** Authentication Gate (`src/App.tsx` + `src/context/AuthContext.tsx`)
- **What the Screenshot Demonstrates:** Multi-modal login gate offering Email/Password sign-in & registration, `Continue with Google` (Firebase OAuth), and `Continue as Guest (Sandbox Mode)`.
- **Steps Performed:**
  1. Clicked the `Sign In` button (`#landing-signin-btn`) from the Landing Page header.
  2. Waited for the centered authentication card (`Sign In to CivicAI`) to render.
- **Successfully Tested:** Yes (Guest access and login gate UI verified; Google OAuth popup flow was not executed with a live Google account to avoid using real personal credentials).
- **Errors / Limitations Encountered:** None on the login gate itself.

![Task 2 — Login or Guest Access Page](./Task2.png)

---

### Task 3 — Main Dashboard
- **Task Number:** Task 3
- **Screenshot Filename:** `Task3.png`
- **Feature / Module Name:** Dashboard Overview (`src/components/DashboardOverview.tsx`, `Civic3DGlobe.tsx`, `CivicHeatmapMap.tsx`)
- **What the Screenshot Demonstrates:** Authenticated Guest Citizen dashboard showing personalized greeting, critical emergency bulletin, hero workspace banner, 4 KPI metric cards (`3` Registered Grievances, `2` Active Pending, `1` Resolved, `4.8 Days` Avg. Resolution), interactive Three.js 3D Civic Globe, Geospatial Ward Density Matrix / Heatmap card, Recharts analytics panels, active complaints list, AI insights, quick actions, and pinned departments.
- **Steps Performed:**
  1. Clicked `Continue as Guest (Sandbox Mode)` on the login gate.
  2. Waited for the Dashboard Overview and Three.js / Recharts components to render.
- **Successfully Tested:** Partially / Mostly (core dashboard, KPIs, 3D Globe, active complaints, and insights loaded cleanly).
- **Errors / Limitations Encountered:**
  - `GOOGLE_MAPS_PLATFORM_KEY` is not configured in `.env`, so the Google Maps + Deck.gl canvas displayed its built-in *Google Maps API Key Integration Active — Secret Key Pending* notice alongside the *Live Geospatial Ward Density Matrix*.
  - In the `30-Day Category & Status Distribution` chart, seeded sample complaints had July 2026 timestamps (>30 days prior to the test date), so 0 bars appeared initially before filing a new complaint.

![Task 3 — Main Dashboard](./Task3.png)

---

### Task 4 — AI Assistant / Complaint Submission Form
- **Task Number:** Task 4
- **Screenshot Filename:** `Task4.png`
- **Feature / Module Name:** AI Citizen Assistant — Multi-Step Wizard (`src/components/AiAssistant.tsx`)
- **What the Screenshot Demonstrates:** Step 2 (*Describe*) of the grievance submission wizard displaying the fictional complaint description, `Voice-to-Text` button, preset civic templates, and the live debounced **Gemini AI Smart Triage** panel suggesting category and `HIGH` priority.
- **Steps Performed:**
  1. Clicked `AI Assistant` in the sidebar.
  2. In Step 1 (*Category*), entered fictional location `Sector 14, Block B, Main Market Road, Civil Lines` and clicked `Continue to Description`.
  3. Entered a fictional sanitation complaint description (>100 characters) and waited for `/api/suggest-category-priority` to populate the Smart Triage box.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** Because `GEMINI_API_KEY` is not set in `.env`, `/api/suggest-category-priority` automatically fell back to the backend's local heuristic classifier (`AiEngine`), which returned `Roads & Infrastructure` / `HIGH` for that phrasing before Step 4 analysis routed it to `Solid Waste Management & Sanitation Division`.

![Task 4 — AI Assistant / Complaint Submission Form](./Task4.png)

---

### Task 5 — AI Issue Analysis Result
- **Task Number:** Task 5
- **Screenshot Filename:** `Task5.png`
- **Feature / Module Name:** AI Orchestration Analysis Output (`src/components/AiAssistant.tsx` + `server/ai/orchestrator.ts`)
- **What the Screenshot Demonstrates:** Complete AI analysis output panel including the 4 Bento KPI cards (`Solid Waste Management & Sanitation Division`, `88%` Confidence, `~ 3-5 Days`, `80/100` Quality), Duplicate Check (`Unique`), Interactive Severity Index, Clarifying Follow-up Questions, AI Explainability Engine, Predicted Risks, SVG AI Knowledge Graph Map, Legal Guide & Rights (*Municipal Corporation Act Section 290*), AI Action Timeline, AI Escalation Advisor, Suggested Government Schemes (*Swachh Bharat Abhiyan*), and Draft Letter panel.
- **Steps Performed:**
  1. Continued to Step 3 (*Evidence*), attached 2 fictional sample PNG files (`site_photo_sector14.png`, `landmark_reference.png`).
  2. Clicked `Analyze Grievance` (`#btn-analyze-complaint`) triggering `POST /api/analyze-issue`.
  3. Waited for Step 3 skeleton loaders to complete and `#analysis-output-panel` to render.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** Backend logged `GEMINI_API_KEY is not defined` and automatically deployed `AIOrchestrator.buildFallbackResponse()`, producing complete structured analysis via rule-based sub-engines.

![Task 5 — AI Issue Analysis Result](./Task5.png)

---

### Task 6 — Complaint Letter Generation
- **Task Number:** Task 6
- **Screenshot Filename:** `Task6.png`
- **Feature / Module Name:** Bilingual Formal Complaint Letter Generator (`src/components/AiAssistant.tsx`)
- **What the Screenshot Demonstrates:** Focused view of the generated **Formal Complaint Letter Draft** switched to **हिन्दी (Hindi)** (Devanagari script — `सेवा में, आयुक्त महोदय...`), alongside the `English / हिन्दी (Hindi)` toggle, letter subject line, severity slider, and clarifying follow-up controls.
- **Steps Performed:**
  1. On the AI Analysis Result screen, clicked the `हिन्दी (Hindi)` language toggle inside the Formal Complaint Letter Draft card.
  2. Entered fictional complainant name `Aarav Sharma` and scrolled to frame the bilingual letter editor.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None; both English and Devanagari Hindi drafts rendered cleanly.

![Task 6 — Complaint Letter Generation](./Task6.png)

---

### Task 7 — Generated Complaint PDF or PDF Preview
- **Task Number:** Task 7
- **Screenshot Filename:** `Task7.png`
- **Feature / Module Name:** Official A4 PDF Dossier Generator (`src/utils/pdfGenerator.ts`)
- **What the Screenshot Demonstrates:** Actual generated 2-page PDF (`3,918 bytes`) opened in Google Chrome's native PDF viewer, showing the formal header (`FORMAL ADMINISTRATIVE GRIEVANCE — OFFICIAL CITIZEN DISPATCH RECORD`), metadata grid (`Aarav Sharma`, `Sanitation`, `11/27/2026`, `SUBMITTED`, `MEDIUM`), statutory applicability box (`Municipal Corporation Act Section 290`), addressee, subject, and full formal grievance letter body.
- **Steps Performed:**
  1. With `100 / 100` Quality Score unlocked (description + location + 2 evidence files), clicked `Download Official Complaint PDF`.
  2. Saved the downloaded `.pdf` file and opened it directly in Chrome (`1440 × 900`) to capture the live PDF preview.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** Notice in the PDF metadata grid box that the long department name (`Solid Waste Management & Sanitation Division`) slightly overlaps the adjacent `SUBMITTED` status value in `pdfGenerator.ts`'s fixed-column layout.

![Task 7 — Generated Complaint PDF Preview](./Task7.png)

---

### Task 8 — Grievance Tracker / Complaint History
- **Task Number:** Task 8
- **Screenshot Filename:** `Task8.png`
- **Feature / Module Name:** Registered Grievance Tracker (`src/components/ComplaintHistory.tsx`)
- **What the Screenshot Demonstrates:** Searchable, filterable complaint list displaying the newly registered fictional grievance (`#CIVIC-151562`, `Citizen: Aarav Sharma`, `20% Complete`, `Submitted`) alongside existing seeded complaints (`Resolved`, `Submitted`, `Under Review`), progress bars, CSV export button, and quick actions (Share QR, Pin, Duplicate, Examine).
- **Steps Performed:**
  1. Clicked `Register & Track Progress` at the bottom of the AI Assistant results panel.
  2. Waited for automatic navigation to `#complaints-history-page` (`Grievance Tracker`).
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 8 — Grievance Tracker / Complaint History](./Task8.png)

---

### Task 9 — Complaint Status Timeline
- **Task Number:** Task 9
- **Screenshot Filename:** `Task9.png`
- **Feature / Module Name:** Complaint Dossier & Timeline Audit Log (`src/components/ComplaintHistory.tsx`)
- **What the Screenshot Demonstrates:** Detailed view of complaint `#CIVIC-151562` showing the `40%` Overall Completion progress bar, 5-stage lifecycle stepper (`Submitted` → `Under Review` → `Assigned` → `Inspection` → `Resolved`), vertical `Timeline Audit & History Log` (`DRAFT`, `SUBMITTED`, `UNDER REVIEW`), `Admin Sandbox Controller`, bilingual letter viewer, Dossier Evidence Vault (`site_photo_sector14.png`, `landmark_reference.png`), Department Office Branch, and Statutory Legislation.
- **Steps Performed:**
  1. Clicked the top complaint card (`#CIVIC-151562`) in the Grievance Tracker.
  2. Clicked `Promote Complaint Stage` (`#btn-simulate-promote`) to advance the status from `Submitted` to `Under Review` and verify live timeline updating.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 9 — Complaint Status Timeline](./Task9.png)

---

### Task 10 — Public Offices Directory
- **Task Number:** Task 10
- **Screenshot Filename:** `Task10.png`
- **Feature / Module Name:** Administrative Office Directory (`src/components/NearbyOffices.tsx`)
- **What the Screenshot Demonstrates:** Searchable and sector-filterable directory of 6 administrative offices (*Municipal Corporation HQ*, *PWD Divisional Roads*, *Central Electricity Distribution Substation*, *District Cyber Crime Police Station*, etc.), interactive **City Administrative Sectors Map** SVG, and Selected Branch panel with toll-free contact, office timings, and `Copy Full Address` / `Direct` route controls.
- **Steps Performed:**
  1. Clicked `Public Offices` in the left sidebar.
  2. Waited for `#nearby-offices-page` to render.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 10 — Public Offices Directory](./Task10.png)

---

### Task 11 — Knowledge Center / Civic Assistant
- **Task Number:** Task 11
- **Screenshot Filename:** `Task11.png`
- **Feature / Module Name:** Civic Knowledge Center & AI Chat (`src/components/KnowledgeCenter.tsx` + `/api/chat`)
- **What the Screenshot Demonstrates:** Conversational AI legal/civic assistant displaying Common Citizen Guides, Administrative Helpline Codes (`112`, `1930`, `1915`, `1091`), and a structured Markdown response (*Consumer Rights & Private Dispute Advisory* citing the *Consumer Protection Act, 2019* and National Consumer Helpline `1915`).
- **Steps Performed:**
  1. Clicked `Knowledge Center` in the left sidebar.
  2. Clicked the `Consumer Dispute Steps` quick guide button, triggering `POST /api/chat`.
  3. Waited for `#knowledge-loading-skeleton` to detach and the rendered Markdown response to appear.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** With `GEMINI_API_KEY` unconfigured, `/api/chat` automatically switched to `AiEngine.chatAdvisor`'s local advisory fallback system.

![Task 11 — Knowledge Center / Civic Assistant](./Task11.png)

---

### Task 12 — Notification Center
- **Task Number:** Task 12
- **Screenshot Filename:** `Task12.png`
- **Feature / Module Name:** Notification Hub Slide-Over Drawer (`src/components/NotificationCenter.tsx`)
- **What the Screenshot Demonstrates:** Slide-over Notification Hub drawer displaying search input, category filter pills (`All`, `Unread`, `AI Alerts`, `Complaint Updates`, `System`, `Reminders`), `Mark all read` action, unread indicator bars, and individual alert cards.
- **Steps Performed:**
  1. Clicked the bell icon (`button[title="Notifications"]`) in the top header bar.
  2. Waited for `#notification-center-drawer` slide-in animation to complete.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 12 — Notification Center](./Task12.png)

---

### Task 13 — User Settings / Language Options
- **Task Number:** Task 13
- **Screenshot Filename:** `Task13.png`
- **Feature / Module Name:** Portal Settings, Citizen Gamification & Preferences (`src/components/SettingsProfile.tsx`)
- **What the Screenshot Demonstrates:** Settings & Profile view featuring the gamified **Citizen Score & Badges** card (`220 PTS`, `Level 3: Civic Champion`, 2 of 6 badges unlocked), Google/Guest Account Status, Citizen Profile Details form, Notification Channels toggles, Verification Credentials, Danger Zone, and **System Preferences** (`Default System Language`: `English` / `हिन्दी`, `System Visual Palette`: `SaaS Slate` / `Classic Emerald`).
- **Steps Performed:**
  1. Closed Notification Center and clicked `Settings & Profile` in the left sidebar.
  2. Waited for `#settings-profile-page` to render completely.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 13 — User Settings / Language Options](./Task13.png)

---

### Task 14 — Responsive Mobile Interface
- **Task Number:** Task 14
- **Screenshot Filename:** `Task14.png`
- **Feature / Module Name:** Mobile Responsive Layout (`390 × 844` viewport)
- **What the Screenshot Demonstrates:** Mobile-adapted CivicAI Portal showing the hamburger menu trigger, compact top bar, stacked critical emergency bulletin, responsive CivicAI Intelligent Workspace banner with full-width action buttons, and 2-column KPI cards without horizontal overflow.
- **Steps Performed:**
  1. Resized browser viewport to `390 × 844`.
  2. Opened the mobile slide-out navigation drawer via the header menu button and navigated to `Overview Hub`.
- **Successfully Tested:** Yes
- **Errors / Limitations Encountered:** None.

![Task 14 — Responsive Mobile Interface](./Task14.png)

---

### Task 15 — Offline Feature / Offline Queue
- **Task Number:** Task 15
- **Screenshot Filename:** `Task15.png`
- **Feature / Module Name:** Offline Mode Detection & Local Sync Queue (`src/App.tsx` + `localStorage` queue)
- **What the Screenshot Demonstrates:** Live offline state after disconnecting the browser network (`Offline Mode` pill in header, amber/blue `OFFLINE MODE` banner: *"Offline Mode: Grievance CIVIC-158909 saved locally. Will auto-sync when connection is restored."* with `Sync Now` button) and the queued grievance (`#CIVIC-158909`, `Citizen: Priya Nair`) persisted in the Grievance Tracker.
- **Steps Performed:**
  1. Restored desktop `1440 × 900` viewport and analyzed a fictional water supply leak issue while online.
  2. Switched the browser context offline (`context.setOffline(true)` + `offline` event).
  3. Entered fictional complainant name `Priya Nair` and clicked `Register & Track Progress`.
  4. Verified the grievance was queued locally and scrolled to top to capture the Offline Mode header & sync banner.
- **Successfully Tested:** Yes (with expected limitation noted below).
- **Errors / Limitations Encountered:**
  - Local queueing (`Pending Sync` queue + `Offline Mode` banner + auto-sync when online) works while offline after an analysis has been generated; however, running `/api/analyze-issue` *while already offline* requires server connectivity (and `public/sw.js` only registers in `NODE_ENV === "production"`, not in `vite` dev mode).

![Task 15 — Offline Feature / Offline Queue](./Task15.png)
