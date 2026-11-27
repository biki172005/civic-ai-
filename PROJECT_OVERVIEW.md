# CivicAI — AI-Powered Citizen Assistance Platform (Complete Project Documentation)

**CivicAI** is a full-stack, bilingual (English & Hindi), AI-powered citizen grievance redressal and civic assistance platform. It helps citizens describe civic or consumer issues in plain language, automatically identifies the responsible government department and legal framework, drafts formal complaint letters (including downloadable A4 PDF dossiers), locates nearby administrative offices, and tracks complaint progress from submission to resolution.

> **Note:** As stated in the application's FAQ ([`src/components/LandingPage.tsx`](src/components/LandingPage.tsx)), CivicAI is a **citizen facilitation sandbox** rather than an official government portal—designed to empower citizens with AI triage, legal awareness, and ready-to-submit documentation.

---

## 1. Main Purpose & Why This Project Was Built

Navigating municipal and public grievance systems is often difficult for ordinary citizens. People frequently struggle with:
1. **Department Confusion:** Not knowing whether an issue belongs to the Municipal Corporation, PWD, State Electricity Board, Water Board, Cyber Crime Cell, or Consumer Forum.
2. **Formal Drafting Barriers:** Writing legally sound, properly formatted grievance letters in official English or Devanagari Hindi.
3. **Lack of Legal & SLA Awareness:** Not knowing which statutory acts protect their rights, what evidence to collect, or how to escalate unresolved complaints.
4. **Fragmented Tracking & Offline Access:** Losing track of complaint timelines or being unable to log urgent issues when internet connectivity is poor.

### Core Objectives of CivicAI
- **AI-First Issue Triage:** Convert raw citizen descriptions into structured grievance dossiers with category, responsible department, priority (`Low`, `Medium`, `High`, `Emergency`), severity score (1–10), and estimated resolution time.
- **Bilingual Accessibility:** Full UI and formal letter generation in both **English** and **Hindi (Devanagari)**.
- **Government vs. Private Issue Filtering:** Automatically distinguish municipal/public issues from private commercial disputes (e.g., ISP/broadband, e-commerce, ride-hailing) and route private disputes to consumer redressal guidance.
- **Privacy & Safety Shield:** Automatically mask sensitive personal identifiers (Aadhaar numbers, PAN cards, and credit card numbers) before AI processing or storage.
- **Resilient Operation:** Built-in rule-based fallback engines on the backend (so the app still works without a live Gemini API key or PostgreSQL database) and Service Worker + `localStorage` offline queuing on the frontend.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client ["Frontend (React 19 + Vite + Tailwind CSS v4)"]
        UI["Landing & Portal Views\n(Dashboard, AI Wizard, Tracker, Offices, Knowledge, Settings)"]
        AuthCtx["AuthContext\n(Firebase Google Auth, Email, Guest Mode)"]
        Visuals["3D Globe (Three.js) & Heatmap (Deck.gl + Google Maps)"]
        PDF["PDF Generator (pdf-lib + fontkit + Noto Sans Devanagari)"]
        SW["PWA Service Worker (sw.js) & Offline Sync Queue"]
    end

    subgraph Server ["Backend (Node.js + Express + TypeScript)"]
        API["Express API Router (/api/* & /api/v1/*)"]
        MW["Middleware: Helmet, Request Logger, JWT Auth, Error Handler"]
        Services["Services: AuthService, ComplaintService, NotificationService, EmailService"]
        AI["AI Orchestrator & Sub-Engines\n(Intent, Decision, ContextMemory, SubEngines, Gemini SDK)"]
        Repo["RepositoryFactory\n(Abstract Interfaces)"]
    end

    subgraph Storage ["Persistence & External Services"]
        PG["PostgreSQL / Supabase"]
        JSONDB["Local JSON Fallback (server/database/db.json)"]
        Gemini["Google Gemini API (@google/genai)"]
        Firebase["Firebase Auth"]
        Resend["Resend Email API"]
    end

    UI --> AuthCtx
    UI --> Visuals
    UI --> PDF
    UI --> SW
    AuthCtx --> Firebase
    UI -->|HTTP/JSON| API
    API --> MW --> Services
    API --> AI
    AI --> Gemini
    Services --> Repo
    AI --> Repo
    Services --> Resend
    Repo -->|When SUPABASE_URL configured| PG
    Repo -->|Default fallback| JSONDB
```

---

## 3. Tech Stack Summary

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend Framework** | React 19 (`^19.0.1`), TypeScript (`~5.8.2`), Vite (`^6.2.3`) |
| **Styling & Motion** | Tailwind CSS v4 (`@tailwindcss/vite`), `motion` (`^12.23.24`), `lucide-react` |
| **3D & Geospatial** | `three` (3D interactive globe), `@vis.gl/react-google-maps`, `@deck.gl/google-maps`, `@deck.gl/aggregation-layers` |
| **Data Visualization** | `recharts` (bar/line charts for department workload & trends) |
| **PDF & QR Tools** | `pdf-lib`, `@pdf-lib/fontkit`, `qrcode.react` (QR generation), `html5-qrcode` (camera & image QR scanning) |
| **Markdown & i18n** | `react-markdown`, `remark-gfm`, custom `TRANSLATIONS` dictionary (`english` / `hindi`) |
| **Backend Server** | Node.js, Express (`^4.21.2`), `tsx`, `esbuild`, `helmet`, `dotenv` |
| **Authentication** | Firebase Authentication (Client Google Sign-In) + `jsonwebtoken` (JWT Access & Refresh tokens) |
| **AI Engine** | `@google/genai` (`gemini-3.5-flash`, `gemini-3.6-flash`) + deterministic heuristic fallback engines |
| **Databases** | PostgreSQL / Supabase (`pg`) with automatic fallback to file-based `server/database/db.json` |
| **Notifications / Email** | In-app notification store + Resend API (`https://api.resend.com/emails`) with sandbox log fallback |

---

## 4. Frontend Architecture (`src/` & `public/`)

The frontend is a Single-Page Application (SPA) bootstrapped in [`src/main.tsx`](src/main.tsx) wrapped in `AuthProvider`, with [`public/sw.js`](public/sw.js) registered in production for offline PWA caching and background sync triggers.

### 4.1 Core Application Shell & State (`src/App.tsx`)
- **Navigation Tabs:** Manages switching between `landing`, `dashboard`, `assistant`, `history`, `offices`, `knowledge`, and `settings`.
- **Login Gate:** Supports Google Sign-In (via Firebase), Email/Password login/sign-up UI, and one-click **Guest (Sandbox Mode)** access.
- **Themes & Language:** Persists `language` (`english` | `hindi`) and `theme` (`slate` | `emerald`) in `localStorage`.
- **Per-User Local Persistence & Offline Sync Queue:** Stores user complaints under `civicai_complaints_<uid>` and pending offline submissions under `civicai_offline_queue_<uid>`. Listens to browser `online`/`offline` events and Service Worker `TRIGGER_OFFLINE_SYNC` messages to sync queued grievances automatically.
- **Responsive Mobile Shell:** Includes a collapsible sidebar with touch swipe-to-close gesture support on mobile devices.

### 4.2 Frontend Pages & Components (`src/components/`)

| Component | File | Purpose & Key Features |
| :--- | :--- | :--- |
| **Landing Page** | [`LandingPage.tsx`](src/components/LandingPage.tsx) | Hero section, 4-step workflow overview, supported departments directory cards, feature highlights, citizen success stories, and bilingual FAQ accordion. |
| **Dashboard Overview** | [`DashboardOverview.tsx`](src/components/DashboardOverview.tsx) | Personalized time-based greeting, KPI cards, emergency alerts banner, Recharts department distribution chart, active complaint filters, **3D Civic Globe**, **Google Maps + Deck.gl Heatmap**, and **QR Code Scanner** (camera, file upload, and sample QR verification). |
| **AI Assistant Wizard** | [`AiAssistant.tsx`](src/components/AiAssistant.tsx) | Multi-step grievance submission wizard: category & location selection, preset issue templates, voice-to-text dictation (`SpeechRecognition`), debounced real-time AI category & priority auto-suggestion (`/api/suggest-category-priority`), guided follow-up questions, evidence file attachment, severity slider, and full AI analysis output (bilingual drafts, legal act, nearby office, quality score, risks, recommended schemes, and PDF download). |
| **Grievance Tracker** | [`ComplaintHistory.tsx`](src/components/ComplaintHistory.tsx) | Searchable, filterable, paginated complaint history (`5` items/page). Opens a detailed complaint dossier with status progression timeline, bilingual letter switcher, PDF dossier download, evidence attachment, complaint duplication, bookmarking, post-resolution star rating & voice-dictated feedback, and QR code / share modal. |
| **Public Offices Directory** | [`NearbyOffices.tsx`](src/components/NearbyOffices.tsx) | Searchable and sector-filterable directory of local administrative offices (Municipal HQ, PWD, Electricity Substation, Cyber Crime Station, Water Works, Consumer Forum) with an interactive sector schematic map, timings, helplines, and one-click address copy. |
| **Knowledge Center** | [`KnowledgeCenter.tsx`](src/components/KnowledgeCenter.tsx) | Interactive conversational AI legal & civic policy assistant backed by `/api/chat`. Includes quick prompt templates for RTI filing, loudspeaker noise laws, consumer disputes, and UPI fraud security, rendered with `react-markdown` and `remark-gfm`. |
| **Settings & Profile** | [`SettingsProfile.tsx`](src/components/SettingsProfile.tsx) | User profile editor, language & theme switcher, notification preferences, and a **gamified Citizen Score & Badge system** (points and levels from *Civic Novice* to *Civic Legend* based on reported and resolved issues). |
| **Notification Center** | [`NotificationCenter.tsx`](src/components/NotificationCenter.tsx) | Slide-over notification drawer with category filters (`AI Alerts`, `Complaint Updates`, `System`, `Reminders`), search, pagination, mark-as-read, and `localStorage` sync. |
| **3D Civic Globe** | [`Civic3DGlobe.tsx`](src/components/Civic3DGlobe.tsx) | Interactive Three.js WebGL 3D globe plotting complaint nodes by coordinates and priority color, featuring `globe` / `hologram` / `grid` modes, exploded-pin view, drag rotation, and raycast hover/click inspection. |
| **Geospatial Heatmap** | [`CivicHeatmapMap.tsx`](src/components/CivicHeatmapMap.tsx) | Google Maps (`@vis.gl/react-google-maps`) combined with a `deck.gl` `HeatmapLayer` and priority-colored `AdvancedMarker` pins with `InfoWindow` popups. |
| **Department Directory** | [`DepartmentDirectory.tsx`](src/components/DepartmentDirectory.tsx) | Standalone searchable department cards component with Hindi/English labels, escalation officers, resolution stats, and favorite pinning. |
| **3D Tilt Card** | [`Tilt3DCard.tsx`](src/components/Tilt3DCard.tsx) | Reusable Framer Motion (`motion/react`) 3D perspective tilt + glare spotlight card wrapper. |

### 4.3 Frontend Utilities & Context
- [`src/context/AuthContext.tsx`](src/context/AuthContext.tsx) & [`src/lib/firebase.ts`](src/lib/firebase.ts): Manages Firebase Auth state (`onAuthStateChanged`, `signInWithPopup`, `signOut`), email login profile creation, guest sessions, and `localStorage` session hydration.
- [`src/utils/pdfGenerator.ts`](src/utils/pdfGenerator.ts): Generates formatted A4 official grievance dossier PDFs using `pdf-lib` and `fontkit`. Dynamically fetches `NotoSansDevanagari-Regular.ttf` from jsDelivr CDN when generating Hindi PDFs, with safe WinAnsi sanitization fallbacks.
- [`src/utils/translations.ts`](src/utils/translations.ts): Centralized English and Hindi UI translation strings.

---

## 5. Backend Architecture (`server.ts` & `server/`)

The backend runs on **Express** (`server.ts`) and serves both the API and the frontend:
- In **development** (`NODE_ENV !== "production"`), it embeds **Vite middleware** (`middlewareMode: true`) so frontend and backend run together on a single port (`3000` by default).
- In **production**, it serves static files from `dist/` and falls back to `dist/index.html` for SPA routing.
- Security & observability middleware include `helmet` (with CSP disabled for iframe/external API compatibility), `express.json({ limit: "10mb" })`, [`requestLogger`](server/middleware/logger.ts), and global [`errorHandler`](server/middleware/error.ts).

### 5.1 API Endpoints (`server/routes/api.ts`)

#### Legacy / Direct Compatibility Endpoints (No JWT Required)
| Method | Endpoint | Controller Handler | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/analyze-issue` | `ChatController.legacyAnalyzeIssue` | Runs full `AIOrchestrator.analyze()` pipeline on a civic issue. |
| `POST` | `/api/chat` | `ChatController.legacyChat` | Conversational legal/civic advisor (`AiEngine.chatAdvisor`). |
| `POST` | `/api/suggest-category-priority` | `ChatController.suggestCategoryPriority` | Fast category & priority auto-triage while typing. |
| `POST` | `/api/v1/complaints/suggest` | `ChatController.suggestCategoryPriority` | v1 alias for auto-triage & offline sync pings. |

#### Secure REST API v1 Endpoints (Protected by `authenticateJwt`)
| Domain | Method & Route | Purpose |
| :--- | :--- | :--- |
| **Auth** | `POST /api/v1/auth/sync` | Syncs Firebase user to DB, runs onboarding/login alerts, issues JWT access (1d) & refresh (7d) tokens. |
| **Auth** | `POST /api/v1/auth/guest` | Creates a guest citizen record & returns JWT tokens. |
| **Auth** | `GET /api/v1/auth/me` | Returns authenticated user's profile from repository. |
| **Complaints** | `POST /api/v1/complaints` | Creates complaint, initial timeline entry, audit log, and notification. |
| **Complaints** | `GET /api/v1/complaints` | Lists complaints belonging to the authenticated user. |
| **Complaints** | `GET /api/v1/complaints/:id` | Gets single complaint details (owner-verified). |
| **Complaints** | `PUT /api/v1/complaints/:id/status` | Updates status, appends timeline entry, audit log, and notification. |
| **Complaints** | `DELETE /api/v1/complaints/:id` | Deletes a complaint (owner-verified). |
| **Complaints** | `GET /api/v1/complaints/:id/timeline` | Retrieves status history for a complaint. |
| **AI Chat** | `POST /api/v1/chat` | Authenticated advisor chat; loads & persists conversation history in DB. |
| **AI Chat** | `GET /api/v1/chat/history` | Fetches persisted chat history for the user. |
| **Notifications** | `GET /api/v1/notifications` | Lists user notifications. |
| **Notifications** | `PUT /api/v1/notifications/:id/read` | Marks a notification as read. |
| **Notifications** | `GET /api/v1/notifications/unread-count` | Returns unread notification count. |
| **Drafts** | `GET /api/v1/drafts` / `POST /api/v1/drafts` | Loads or saves work-in-progress complaint drafts. |
| **Analytics** | `GET /api/v1/analytics/overview` | Aggregates complaint counts, draft status, unread notifications, chat interactions, and recent audit logs. |

### 5.2 Services & Data Layer (`server/services/`, `server/repositories/`, `server/database/`)
- **Repository Pattern ([`server/repositories/factory.ts`](server/repositories/factory.ts)):** Automatically switches between **PostgreSQL/Supabase** (`Postgres*Repository` using `pg.Pool` when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set) and **Local JSON Storage** (`Local*Repository` backed by `server/database/db.json` via [`LocalDb`](server/database/localDb.ts)).
- **Core Data Entities ([`server/models/index.ts`](server/models/index.ts)):** `User`, `Complaint`, `ComplaintTimeline`, `ChatHistory`, `Department`, `Notification`, `Feedback`, `AuditLog`, and `SavedDraft`.
- **Business Services:**
  - [`AuthService`](server/services/authService.ts): JWT token generation/verification, Firebase user onboarding/login tracking, guest access, audit logging, and welcome/login email triggers.
  - [`ComplaintService`](server/services/complaintService.ts): Manages complaint creation/status updates alongside timeline events, audit logs, and user notifications.
  - [`NotificationService`](server/services/notificationService.ts): Creates and manages in-app notifications.
  - [`EmailService`](server/services/emailService.ts): Sends user & admin emails via Resend API when `RESEND_API_KEY` is configured, or safely logs simulated emails in sandbox mode.

---

## 6. AI Orchestration Pipeline (`server/ai/`)

The backend's intelligence is organized as a multi-engine pipeline centered in [`AIOrchestrator`](server/ai/orchestrator.ts) and [`AiEngine`](server/ai/gemini.ts):

1. **Safety Engine (`maskSensitiveData`):** Detects and masks Aadhaar (12-digit), PAN, and credit card numbers before sending data to Gemini or saving drafts.
2. **Context & Memory Engine ([`ContextMemory`](server/ai/engines/contextMemory.ts)):** Loads the user's profile, past complaints, chat history, saved drafts, preferred language, and frequently used departments.
3. **Intent Engine ([`IntentEngine`](server/ai/engines/intentEngine.ts)):** Classifies the input into intents such as `Emergency`, `Cyber Crime`, `RTI Help`, `Government Scheme`, `Consumer Rights`, `Electricity`, `Water`, `Garbage`, or general `Complaint`.
4. **Decision Engine ([`DecisionEngine`](server/ai/engines/decisionEngine.ts)):** Evaluates whether the issue is a **Government/Civic issue** or a **Private Corporate issue** (e.g., broadband/WiFi, Swiggy/Zomato, Amazon/Flipkart, Uber/Ola). Private issues are redirected immediately with Consumer Protection Act 2019 guidance and National Consumer Helpline (`1915`) steps without invoking public-letter generation.
5. **Heuristic Sub-Engines ([`SubEngines`](server/ai/engines/subEngines.ts)):**
   - **Clarification Engine:** Flags missing details (exact location, landmark, duration, safety specifics).
   - **Department Engine:** Predicts primary/alternative departments, helpline numbers, and nearby offices.
   - **Priority & Risk Engine:** Assigns priority (`Low` / `Medium` / `High` / `Emergency`), severity (1–10), affected population estimate, and safety precautions.
   - **Evidence & Legal Engines:** Lists required proof (photos, GPS, bill/meter IDs) and maps applicable Indian laws (e.g., *Municipal Corporation Act*, *Electricity Act 2003*, *Water Supply & Drainage Acts*, *Consumer Protection Act 2019*).
   - **Timeline, Escalation & Scheme Engines:** Generates expected SLA steps, 3-level escalation paths, and relevant public welfare schemes (e.g., *Swachh Bharat Abhiyan*, *AMRUT*).
   - **Duplicate Engine:** Compares the new description against the user's past complaints to warn if a similar ticket already exists.
6. **LLM Generation (`@google/genai`) + Fallback:**
   - Uses `gemini-3.5-flash` (and `gemini-3.6-flash` for instant category/priority suggestions) with structured JSON output to generate formal English & Hindi (`कार्यालयीन हिंदी`) letters, explainability reasoning, quality scores, and risk analysis.
   - If `GEMINI_API_KEY` is missing or an API call fails, `AIOrchestrator` and `AiEngine` seamlessly fall back to rich, domain-specific rule-based templates so the application remains 100% functional offline or in sandbox environments.

---

## 7. Running & Building the Project

### Available Scripts ([`package.json`](package.json))
- `npm run dev` — Starts the unified Express + Vite development server via `tsx server.ts` (default: `http://localhost:3000`).
- `npm run build` — Builds the Vite frontend into `dist/` and bundles `server.ts` into `dist/server.cjs` via `esbuild`.
- `npm start` — Runs the production bundle (`node dist/server.cjs`).
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`).

### Key Environment Variables ([`.env.example`](.env.example))
- **Core & Auth:** `PORT`, `NODE_ENV`, `APP_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`
- **AI:** `GEMINI_API_KEY` (optional fallback engages if absent)
- **Database (Optional):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (falls back to `server/database/db.json` if omitted)
- **Firebase Admin (Optional):** `FIREBASE_PROJECT_ID`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`
- **Maps & Email (Optional):** `GOOGLE_MAPS_PLATFORM_KEY`, `MAP_API_CONFIG`, `ADMIN_EMAIL`, `RESEND_API_KEY`

