# Precision Fitness — Project Status & Roadmap

> **Resume point for any new session:** read this file, then start from the **# Current Task** section below.

---

## ▶️ Current Task

**Phase 0 — Project setup & Supabase MCP connection** *(in progress)*

Next actions:
1. `git init` the project (verify `.gitignore`).
2. Add the **Supabase MCP server** to `~/.config/opencode/opencode.jsonc` as a remote server (`https://mcp.supabase.com/mcp`).
3. **User must quit & restart opencode**, then authenticate Supabase MCP (OAuth browser flow / access token).
4. Once MCP is live, create/verify the Supabase project; put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` into `.env.local` (copy from `.env.example`).
5. Mark Phase 0 complete here and move on to Phase 1.

**Blockers / notes:** Nothing yet.

---

## 📌 Project Overview

**Precision Fitness** is a high-performance, editorial fitness & personal coaching web application built with React 19, TypeScript, and Vite, styled with Tailwind CSS v4 and Motion. It follows a **"Dark Luxury"** aesthetic: deep obsidian backdrop (`#050505`), crisp white typography, Playfair Display serif + Inter sans, and persistent white neo-ambiance glassmorphism.

The platform distinguishes two audiences:
- **Members / visitors** — calculate BMI, get a recommended course (or browse freely), enroll (mock purchase), and consume course content in a clean dashboard.
- **Admins** — manage courses and their content (PDFs, diet plans, videos) entirely in-platform, plus view analytics (revenue, user growth, course completion).

---

## 🏗️ Confirmed Architecture Decisions

- **Frontend**: Keep React 19 + TypeScript + Vite. Split the monolithic `src/App.tsx` into `src/components/` + `src/pages/`. Add React Router.
- **Platform layer**: **Supabase** (Auth + Postgres + Storage + RLS). Connected via the Supabase MCP server.
- **Storage**: Supabase Storage buckets for course media — PDFs, diet-plan docs, videos, cover images.
- **Access control**: **Paid enrollment / purchase** gates course content. PDFs are **only accessible through the website** after enrollment (enrolled users get signed URLs).
- **Payments**: **Mock checkout now**, swap in real Stripe/Razorpay later.
- **Routing**: `/` (landing), `/dashboard` (member), `/admin` (admin). Replaces the current fullscreen-modal dashboard.
- **Roles**: Admin determined via `app_metadata.role = 'admin'` (not `user_metadata` — unsafe). First admin created manually/seed.
- **Persistence**: This file is the canonical project doc. Every session ends by updating it and resumes from **# Current Task**.

**Stack additions (to install):** `@supabase/supabase-js`, `react-router-dom`, `recharts`, `@supabase/ssr` (only if SSR is needed later).

---

## ✅ What Has Been Done (pre-plan baseline)

### Visual Identity & Design System
- Dark Luxury palette, editorial typography, `.glass-card` white neo-ambiance glassmorphism, luminous `.btn-primary` / `.btn-outline` / `.input-field`.

### Landing Page (all currently in `src/App.tsx`)
- `Navbar` (fixed header — links currently dead `href="#"`), `Hero`, `BMICalculator` (rule-based classification + recommendation), `Programs` (3 mock tiers), `TransformationGallery`, `SuccessStories`, `FooterCTA`, footer.
- `Dashboard` — fullscreen modal hub (to be migrated to routes).

### Other
- `main.tsx`, `index.css` (design system), `vite.config.ts`, `.env.example` (Gemini/APP_URL placeholders).

---

## 🗺️ Roadmap (by handoff to build)

### Phase 0 — Setup & Supabase MCP
- [ ] `git init` + verify `.gitignore`
- [ ] Configure Supabase MCP in opencode config; restart + authenticate
- [ ] Create/verify Supabase project; wire `.env.local` with URL + anon key

### Phase 1 — Foundation & codebase refactor
- [ ] Split `App.tsx` into `src/components/` + `src/pages/`
- [ ] Add React Router: `/`, `/dashboard`, `/admin`
- [ ] `src/lib/supabase.ts` client from env vars
- [ ] Auth context/provider (session + role)

### Phase 2 — Supabase schema + RLS (via MCP)
- [ ] Tables: `profiles`, `courses`, `course_content`, `enrollments`, `user_progress`, `orders`
- [ ] Storage buckets: `course-files`, `course-videos`, `course-images`
- [ ] RLS policies: public = published course metadata; enrolled users = content URLs; admins = full CRUD; users = own progress

### Phase 3 — Public site flow
- [ ] BMI → course recommendation (map category → course) + browse all
- [ ] Course detail view (syllabus, schedule, equipment, audience)
- [ ] Mock checkout / enrollment
- [ ] Smooth anchor scrolling (fix dead navbar links)

### Phase 4 — Member dashboard
- [ ] Enrolled courses list (from `enrollments`)
- [ ] Per-course: diet plan view, protected PDF viewer/download (enrolled-only), video library + player modal
- [ ] Lesson check-off → progress %; overall progress ring
- [ ] PR / weight tracking (Recharts)

### Phase 5 — Admin dashboard
- [ ] Admin role guard on `/admin`
- [ ] Course CMS (create/edit/delete courses, upload covers)
- [ ] Per-course content manager (PDF / diet plan / video uploads to Storage)
- [ ] Analytics: revenue, user growth, per-course enrollments, per-user completion (Recharts)
- [ ] User list with completion breakdown

### Phase 6 — Polish, security & later
- [ ] Supabase security checklist pass (RLS everywhere, admin via `app_metadata`, signed URLs)
- [ ] Real payments (Stripe/Razorpay) replacing mock
- [ ] Marketing features (stories, etc.) — deferred

---

## 🛠️ Technical Stack (current)
- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Custom Neo-Glassmorphism CSS
- **Animation**: `motion` (`motion/react`)
- **Icons**: `lucide-react`
- **Support deps present**: `express`, `dotenv`, `tsx`, `@google/genai`

**Planned additions**: `@supabase/supabase-js`, `react-router-dom`, `recharts`

---

## 🔒 Security Notes (Supabase)
Per Supabase best practices:
- Enable RLS on every exposed table.
- Never use `user_metadata` in RLS/auth decisions — use `app_metadata` for admin role.
- Views: use `security_invoker = true` (Postgres 15+) to avoid RLS bypass.
- UPDATE requires a SELECT policy; a missing SELECT makes updates silently no-op.
- Storage upsert requires `INSERT + SELECT + UPDATE`.
- Never expose `service_role` key in client code.
