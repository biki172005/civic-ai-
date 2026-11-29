# Technical Verification Screenshot & Evidence Index

**Folder:** `technical-verification/`  
**Generated On:** 2026-11-27  

---

## Verification Screenshots (`screenshots/`)

| Code | File | What It Verifies | Status |
|---|---|---|---|
| **TV01** | [TV01_Gemini_AI.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV01_Gemini_AI.png) | All 6 triage categories (`6/6 MATCHED`), department & legal act routing, private ISP redirect, and EN/HI draft output (`GEMINI_API_KEY` unset fallback vs live key error) | PARTIAL (Fallback PASS) |
| **TV02** | [TV02_Database.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV02_Database.png) | `9/9` local JSON repository CRUD checks, server-restart recovery, and cross-user isolation (`User B` blocked `0/403/404`) | PARTIAL (Local JSON PASS) |
| **TV03** | [TV03_Google_Maps.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV03_Google_Maps.png) | Graceful *Secret Key Pending* fallback and 13-point geospatial ward density matrix when `GOOGLE_MAPS_PLATFORM_KEY` is unset | PARTIAL (Fallback PASS) |
| **TV04** | [TV04_Registration.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV04_Registration.png) | Register UI validation (`"Password must be at least 6 characters."`) and session reload test | PARTIAL |
| **TV05** | [TV05_Authentication.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV05_Authentication.png) | Sign-In modal, Google SSO trigger, and Guest Sandbox access gate | PARTIAL |
| **TV06** | [TV06_Evidence_Storage.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV06_Evidence_Storage.png) | Uploaded Evidence Files preview (`PNG`, `JPG`, `PDF`) after `>5MB` rejection and `.txt` removal check | PARTIAL |
| **TV07** | [TV07_QR_Sharing.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV07_QR_Sharing.png) | Share Complaint & QR Code modal (both Web URL & Inspector Offline JSON verified decodable via `jsQR`) | PASS |
| **TV08** | [TV08_CSV_Export.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV08_CSV_Export.png) | Tabular inspection of exported `CivicAI_Grievance_Dossier_List.csv` (`4` rows, UTF-8, clean RFC-4180 quoting) | PASS |
| **TV09** | [TV09_Complete_Lifecycle.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV09_Complete_Lifecycle.png) | Full 6-stage lifecycle (`Draft` to `Resolved`), `100% Resolved & Closed` badge, post-reload persistence, and 4-star feedback log | PASS |
| **TV10** | [TV10_English_PDF.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV10_English_PDF.png) | Downloaded `CivicAI_English_Dossier.pdf` rendered in Chrome PDF viewer with draft dossier disclaimers | PASS |
| **TV11** | [TV11_Hindi_PDF.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV11_Hindi_PDF.png) | Downloaded `CivicAI_Hindi_Dossier.pdf` rendered via local `Hind-Regular.ttf` in Chrome PDF viewer | PARTIAL |
| **TV12** | [TV12_Service_Worker.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV12_Service_Worker.png) | Active production Service Worker `civicai-cache-v3` with `6` cached URLs (`index.html`, font, CSS, JS, SVG) | PASS |
| **TV13** | [TV13_Offline_Queue.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV13_Offline_Queue.png) | Portal served **after reloading while offline**, preserving `"OFFLINE MODE"` & `"1 grievance(s) saved in local storage queue"` | PASS |
| **TV14** | [TV14_Successful_Sync.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV14_Successful_Sync.png) | Automatic online queue flush banner (`Successfully synced 1 queued grievance(s) with central portal!`) | PASS |
| **TV15** | [TV15_Security_Privacy.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV15_Security_Privacy.png) | JWT auth, ownership isolation, rate limit (`429`), PII masking, Helmet headers, bundle scan, and `npm audit` findings | PARTIAL |
| **TV16** | [TV16_Build_Quality.png](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/screenshots/TV16_Build_Quality.png) | Consolidated browser & build verification JSON (`0` unexpected errors, mobile responsiveness, Hindi + theme reload persistence) | PASS |

---

## Supporting Evidence Artifacts

- **Generated PDFs (`generated-pdfs/`):**
  - [CivicAI_English_Dossier.pdf](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/generated-pdfs/CivicAI_English_Dossier.pdf)
  - [CivicAI_Hindi_Dossier.pdf](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/generated-pdfs/CivicAI_Hindi_Dossier.pdf)
- **Exported CSV (`exported-files/`):**
  - [CivicAI_Grievance_Dossier_List.csv](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/exported-files/CivicAI_Grievance_Dossier_List.csv)
- **Sanitized Logs (`test-logs/`):**
  - [ai-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/ai-verification.json)
  - [db-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/db-verification.json)
  - [security-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/security-verification.json)
  - [browser-production-verification.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/browser-production-verification.json)
  - [npm-audit.json](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/npm-audit.json)
  - [backend-server-sanitized.log](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/backend-server-sanitized.log)
  - [prod-server-sanitized.log](file:///c:/Users/btwit/Downloads/civicai-%E2%80%94-ai-powered-citizen-assistance-platform/technical-verification/test-logs/prod-server-sanitized.log)
