<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# CivicAI — AI-Powered Citizen Assistance Platform

Full-stack bilingual (English & Hindi) citizen grievance analysis, legal guidance, PDF dossier generation, and complaint tracking platform built with React 19, Vite, Tailwind CSS v4, Express, TypeScript, and Google Gemini AI.

## Run Locally

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` (optional — built-in fallback engines work out-of-the-box without external keys; add `GEMINI_API_KEY`, `GOOGLE_MAPS_PLATFORM_KEY`, `SUPABASE_URL`, etc. for live cloud services).
3. Run the development server:
   `npm run dev`
4. Open `http://localhost:3000`.

## Deploy on Vercel

This repository is pre-configured for zero-config deployment on **Vercel** via [`vercel.json`](vercel.json) and [`api/index.ts`](api/index.ts):

1. Import this GitHub repository in the [Vercel Dashboard](https://vercel.com/new).
2. Vercel automatically detects `vercel.json`:
   - **Build Command:** `vite build`
   - **Output Directory:** `dist`
   - **API Serverless Handler:** `/api/*` routes to `api/index.ts` (Express app).
3. Add any optional Environment Variables in **Project Settings → Environment Variables** (see [`.env.example`](.env.example)), such as:
   - `GEMINI_API_KEY` (for live Google Gemini AI analysis & chat)
   - `GOOGLE_MAPS_PLATFORM_KEY` (for interactive Google Maps + Deck.gl heatmap)
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` (for persistent PostgreSQL storage; otherwise uses `/tmp` JSON fallback)
   - `JWT_SECRET` & `JWT_REFRESH_SECRET`
4. Click **Deploy**.
