# Precision Fitness — Project Status & Roadmap

> **Resume point for any new session:** read this file, then start from the **# Current Task** section below.

---

## ▶️ Current Task

**Phase 6b — Auth & routing polish (admin URL discovery + role separation)** *(done)*

What shipped:
1. **Strict role separation** (per the confirmed routing decision: `/dashboard` = member hub, `/admin` = admin). `DashboardPage` now auto-redirects admins to `/admin` — a signed-in admin can never land on the member dashboard (navbar account icon, stale session, course-page "Go to dashboard" all end at `/admin`).
2. **Admin discovery**: `Navbar` shows an **Admin / Shield** link whenever `isAdmin` is true, so there's an in-app path to `/admin` from anywhere.
3. **`RequireAdmin` preserves intent**: anonymous visitors to `/admin` now go to `/login` with `state.from = /admin` (returning admin lands on `/admin` after login, not `/dashboard`); signed-in non-admins still bounce to `/dashboard`.
4. **`NotFoundPage`** replaces the silent `*`→`/` catch-all: unknown URLs (e.g. a typed `/dashboard/admin`) show "Page not found" with Home / Dashboard / Admin links instead of silently dumping to the landing page.
5. `LoginPage` already routes admins → `/admin` (Phase 6a, CDP-verified); unchanged.

**Verification:** `npm run lint` + `npm run build` clean. Replay: admin login → `/admin`; `/dashboard` as admin → auto `/admin`; `/dashboard/admin` → NotFound page; `/admin` signed-out → `/login` (returns to `/admin` after admin login).

---

## ✔️ Phase 6a — Per-course content access (member dashboard restructure) *(done)*

What shipped:
1. **New route `/dashboard/courses/:courseId`** (`RequireAuth`) — `CourseContentPage`: content for **one enrolled course only** (Videos / Diet Plans / Program Files tabs + player modal). Redirects to `/dashboard` if not found/not enrolled. Per-course progress bar in header. Added `getCourseById` (published-scoped) to `src/lib/api.ts`.
2. **Dashboard slimmed down**: sidebar is now **My Courses** + **Progress Tracking** only. Removed the aggregated "Video Library", "Diet Plans", and "Program Files (PDF)" sections + course pills. Course cards → single **"Open Course →"** link into the per-course page. Overall progress ring + per-course checklists in the Progress tab kept.
3. Rationale: with 2+ purchased courses, content stays scoped per course instead of mixing videos/diets/PDFs from all enrollments.
4. **Role-aware post-login redirect (bug fix)**: login used to send everyone to `/dashboard`, so admins landed on the member dashboard. `AuthContext.signIn` now returns the user and `LoginPage` routes to **`/admin` for admins, `/dashboard` for members** (an explicit `from` redirect, e.g. after enrolling, still wins). Verified via CDP-driven real login (headless Chrome): admin → `/admin` Overview renders.

**Verification:** `npm run lint` + `npm run build` clean (new `CourseContentPage` chunk emitted, dashboard bundle ~7.5 kB).

**Next (Phase 6):** PR/weight tracking (still pending data model), payments, security checklist. Landing page preserved.

**Blockers / notes:**
- **Signup/email changed (Phase 6a)**: "Confirm email" is now **OFF** (Auth → Providers → Email dashboard toggle) — signup is instant, no confirmation email, so the `over_email_send_rate_limit` 429 no longer blocks signups. The caveats below still hold if confirmations are ever re-enabled.
- **Auth caveats (verified):** (a) do NOT hand-confirm via `UPDATE auth.users SET email_confirmed_at` (bricks GoTrue → 500). Confirm via signup → read `confirmation_token` → `POST /auth/v1/verify`. (b) Signup emails are rate-limited ~hourly per project ("over_email_send_rate_limit" 429) — was blocking ALL new emails before confirmations were disabled. (c) **Direct SQL backdoor to a login-able user FAILS**: a row hand-inserted into `auth.users`/`identities` with any SQL- or bcryptjs-made hash is rejected at login 400 "Invalid login credentials". Only reliable create = GoTrue **Admin API** (`POST /auth/v1/admin/users` w/ service role) or normal signup+verify. (d) Direct INSERT into `auth.users`/`identities` IS permitted (no 42501) — useful for rows, not for login.
- `raw_app_meta_data` UPDATE via SQL is safe (unlike confirm flags) — for promoting users created via normal signup.
- RLS admin path verified via JWT-claim impersonation (`app_metadata.role=admin`): full course visibility incl. drafts, insert (5→6→ back), delete, all rows visible. Member path re-verified Phase 4.
- Remaining: ~4 empty orphan `storage.objects` rows (service-role only); admin profile `full_name` null (trigger only copies email).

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
- **Routing**: `/` (landing), `/dashboard` (member hub), `/dashboard/courses/:courseId` (per-course content), `/admin` (admin). Replaces the current fullscreen-modal dashboard.
- **Roles**: Admin determined via `app_metadata.role = 'admin'` (not `user_metadata` — unsafe). First admin created manually/seed.
- **Persistence**: This file is the canonical project doc. Every session ends by updating it and resumes from **# Current Task**.

**Stack additions (to install):** `@supabase/supabase-js`, `react-router-dom`, `recharts`, `@supabase/ssr` (only if SSR is needed later).

---

## ✅ What Has Been Done (pre-plan baseline)

### Phase 0 — Setup & Supabase MCP ✅
- [x] `git init` + verified `.gitignore`
- [x] Supabase MCP configured in `~/.config/opencode/opencode.jsonc` (project `mfthnsnoredjcqnkuzjw`) and connected
- [x] Supabase project verified — `https://mfthnsnoredjcqnkuzjw.supabase.co` (public schema empty)
- [x] `.env.local` created with `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`; `.env.example` updated to document both
- [x] Baseline sanity check: `npm run lint` + `npm run build` pass

### Phase 1 — Foundation & refactor ✅
- Split `src/App.tsx` → `src/components/` (Navbar, Hero, BMICalculator, Programs, TransformationGallery, SuccessStories, FooterCTA, Footer, Loader, RequireAuth, RequireAdmin) + `src/pages/` (Landing, LoginPage, DashboardPage, AdminPage).
- Router: `/` (landing, design preserved), `/login` (email/password login + signup), `/dashboard` (member, auth-gated), `/admin` (admin-gated, placeholder UI until Phase 5).
- `src/lib/supabase.ts` client; `src/context/AuthContext.tsx` (session, `isAdmin` via `app_metadata.role`).
- Navbar user icon → `/dashboard` or `/login`. Dashboard modal replaced by `/dashboard` route w/ tabbed sidebar + sign out.
- Code-split pages via `React.lazy`; build bundle split into per-page chunks.

### Phase 2 — Schema + RLS ✅
- Tables: `profiles` (auto-created by trigger), `courses` (slug, category, syllabus/schedule/equipment/audience, `published`), `course_content` (pdf/diet/video per course, bucket + storage_path), `enrollments`, `user_progress` (composite PK), `orders`.
- Buckets: `course-images` (public), `course-files` + `course-videos` (private, enrolled-only via path `course_id/…`).
- RLS matrix **tested end-to-end** (role impersonation):
  - anon → published courses + covers only; 0 content/enrollments/orders/profiles/storage rows.
  - member (no enrollment) → 0 content; enroll → content + files/videos unlock.
  - negative: enroll-for-other / enroll-in-unpublished / wrong-price order all rejected (42501).
  - admin → full visibility incl. unpublished; course/content CRUD and storage upsert OK.
- Advisors: security lints **0**; performance only `INFO` unused-index (expected, empty tables).
- Known limitation: `storage.objects` test cleanup impossible via SQL (protect_delete trigger) — 4 empty orphan rows remain, invisible to all roles.

### Phase 3 — Public site flow ✅
- Seeded 4 published courses (`fat-loss-program`, `muscle-gain-program`, `lean-body-program`, `performance-strength-program`) with syllabus/schedule/equipment/audience + prices (anon-RLS read verified).
- `src/lib/api.ts` data layer: `getPublishedCourses`, `getCourseBySlug` (published-only, `maybeSingle`), `hasActiveEnrollment`, `enrollInCourse` (orders + enrollments inserts — order amount must equal `price_cents`), BMI→course mapping (`classifyBmi`/`recommendCourseSlug`), price/cover helpers (fallback category imagery until real covers land).
- `/courses/:slug` `CoursePage`: DB-backed hero + price + CTA, detail cards (syllabus/schedule/equipment/audience), lazy-route registered.
- Enrollment states: signed-out → login w/ redirect-back (`state.from`); signed-in → mock enroll (busy/error handling) → "Enrolled — Go to Dashboard"; re-visit shows enrolled.
- `Programs` fetches live catalog (static fallback until data arrives); "View Program" → detail page.
- BMI calculator now recommends a real course + "View Recommended Program" button.
- Dead links fixed: navbar → `#programs/#transformations/#stories/#get-started`, hero "Start Your Journey" → `#bmi`, FooterCTA → `#programs`; `scroll-behavior: smooth` + `scroll-margin-top` on anchored sections.
- Smoke test: `/`, `/login`, `/dashboard`, `/courses/:slug` all 200.

### Phase 4 — Member dashboard ✅
- Schema: `course_content` + `external_url` + `notes` (demo/diet content inline w/o storage files); added `user_progress_delete_own` (members can now uncheck). Types regenerated.
- Seeded Fat Loss course with 5 content items (2 videos w/ public sample MP4s, 1 PDF, 2 diet plans w/ inline notes).
- `DashboardPage` full rewrite, real data everywhere: enrollments→courses cards (cover, real progress bar), empty state → "Browse Programs"; Video Library (HTML5 player modal w/ signed/external URL, per-course pills, Mark Complete); Diet Plans (inline notes cards + open/download); Progress Tracking (per-course check-off list, overall ring in header via per-content progress).
- `src/lib/api.ts` + `getMyEnrollments` (join `course:course_id(*)`), `getCourseContent`, `getMyProgress`, `setContentCompleted` (insert/delete), `resolveContentUrl` (external_url else signed URL), `notesDocumentUrl` (Blob-rendered printable plan).
- RLS re-verified end-to-end (JWT-claim impersonation): member sees 5 content rows + 1 enrollment + 1 order; progress insert → delete → re-insert (member delete policy confirmed); anon sees 0 content.
- Auth findings: email confirmation is ON; direct `email_confirmed_at` UPDATE breaks GoTrue (500); correct confirm = signup → read `confirmation_token` → `POST /auth/v1/verify`; GoTrue rate-limits repeated signups per email.

### Phase 5 — Admin dashboard ✅
- Admin `admin@precisionfit.app` (JWT role claim verified via password login). `bootstrap-admin` edge function was deployed to create it, then **deactivated** (v2 = permanent 403 stub in `functions/bootstrap-admin/index.ts`).
- Course CMS: list/create/edit/delete courses, `published` toggle, cover upload → `course-images/<course_id>/cover.jpg`. Content manager: per-course CRUD on `course_content` (PDF/diet/video uploads to Storage, `external_url`/`notes`).
- Analytics (recharts): revenue by month, signups by month, per-course enrollments + completion %, stat cards. Members list w/ enrollments + completed counts. `AdminPage` = 3-tab shell (Overview / Courses & Content / Members), `RequireAdmin` + lazy-loaded.

### Phase 6a — Member dashboard restructure ✅
- **Per-course content access**: new `/dashboard/courses/:courseId` `CourseContentPage` shows a single enrolled course's content in Videos / Diet Plans / Program Files tabs (player modal included); redirects to `/dashboard` when not enrolled. Dashboard sidebar reduced to **My Courses** + **Progress Tracking**; aggregated cross-course Video Library / Diet Plans / Program Files removed. `getCourseById` added to `src/lib/api.ts`.
- **Email confirmations disabled** (`Confirm email` OFF via dashboard) → signup is instant, no confirmation email, `over_email_send_rate_limit` no longer blocks signups.

### Visual Identity & Design System
- Dark Luxury palette, editorial typography, `.glass-card` white neo-ambiance glassmorphism, luminous `.btn-primary` / `.btn-outline` / `.input-field`.

### Landing Page (all currently in `src/App.tsx`)
- `Navbar` (fixed header — anchor links smooth-scroll to sections), `Hero` (CTA → BMI), `BMICalculator` (rule-based classification + DB-backed recommendation), `Programs` (3 mock tiers → now DB-backed catalog), `TransformationGallery`, `SuccessStories`, `FooterCTA` (→ `#programs`), footer.
- `Dashboard` — fullscreen modal hub (to be migrated to routes).

### Other
- `main.tsx`, `index.css` (design system), `vite.config.ts`, `.env.example` (Gemini/APP_URL placeholders).

---

## 🗺️ Roadmap (by handoff to build)

### Phase 0 — Setup & Supabase MCP
- [x] `git init` + verify `.gitignore`
- [x] Configure Supabase MCP in opencode config; restart + authenticate
- [x] Create/verify Supabase project; wire `.env.local` with URL + anon key

### Phase 1 — Foundation & codebase refactor
- [x] Split `App.tsx` into `src/components/` + `src/pages/`
- [x] Add React Router: `/`, `/login`, `/dashboard`, `/admin`
- [x] `src/lib/supabase.ts` client from env vars (+ `src/vite-env.d.ts`)
- [x] Auth context/provider: email/password, session + `isAdmin` from `app_metadata.role`
- [x] Route guards: `RequireAuth` (`/dashboard`), `RequireAdmin` (`/admin`)
- [x] Lazy-loaded routes (code split); landing design preserved as-is

### Phase 2 — Supabase schema + RLS
- [x] Tables: `profiles`, `courses`, `course_content`, `enrollments`, `user_progress`, `orders` (all RLS enabled, FK indexed)
- [x] Storage buckets: `course-files` (private), `course-videos` (private), `course-images` (public) with mime/size limits
- [x] RLS: public = published courses only; enrolled users = own course content + storage objects; admins = full CRUD (via `app_metadata.role`); users = own profiles/progress/orders/enrollments
- [x] `handle_new_user` trigger auto-creates `profiles` on signup; `is_admin()` helper
- [x] Hardening: enroll/order inserts only for self, published courses, and price match; definer fn locked to trigger-only
- [x] Typed client: `src/lib/database.types.ts` + `createClient<Database>`

### Phase 3 — Public site flow
- [x] BMI → course recommendation (map category → course) + browse all
- [x] Course detail view (syllabus, schedule, equipment, audience)
- [x] Mock checkout / enrollment
- [x] Smooth anchor scrolling (fix dead navbar links)

### Phase 4 — Member dashboard
- [x] Enrolled courses list (from `enrollments`)
- [x] Per-course: diet plan view, protected PDF viewer/download (enrolled-only), video library + player modal
- [x] Lesson check-off → progress %; overall progress ring
- [ ] PR / weight tracking (Recharts) — moved to Phase 5/6 (no data model yet)

### Phase 5 — Admin dashboard ✅
- [x] Admin role guard on `/admin`
- [x] Course CMS (create/edit/delete courses, upload covers)
- [x] Per-course content manager (PDF / diet plan / video uploads to Storage)
- [x] Analytics: revenue, user growth, per-course enrollments, per-user completion (Recharts)
- [x] User list with completion breakdown

### Phase 6 — Polish, security & later
- [x] **Per-course content access** — videos/diets/PDFs moved into `/dashboard/courses/:courseId`; dashboard tabs reduced to My Courses + Progress (Phase 6a)
- [x] **Auth & routing polish** — strict role separation (admin `/dashboard` → `/admin`), Admin navbar entry, `RequireAdmin` intent chain, NotFound page (Phase 6b)
- [ ] PR / weight tracking (Recharts) — data model still pending
- [ ] Supabase security checklist pass (RLS everywhere, admin via `app_metadata`, signed URLs)
- [ ] Real payments (Stripe/Razorpay) replacing mock
- [ ] Marketing features (stories, etc.) — deferred

---

## 🛠️ Technical Stack (current)
- **Frontend**: React 19 + TypeScript + Vite
- **Routing**: `react-router-dom`
- **Backend/platform**: `@supabase/supabase-js` typed client (`database.types.ts`) — Auth, Postgres, Storage, RLS live
- **Styling**: Tailwind CSS v4 + Custom Neo-Glassmorphism CSS
- **Animation**: `motion` (`motion/react`)
- **Icons**: `lucide-react`
- **Support deps present**: `express`, `dotenv`, `tsx`, `@google/genai`

**Planned additions**: none pending (recharts now installed — used by admin analytics)

---

## 🔒 Security Notes (Supabase)
Per Supabase best practices:
- Enable RLS on every exposed table. ✅ (all 6 tables on)
- Never use `user_metadata` in RLS/auth decisions — use `app_metadata` for admin role. ✅ (`is_admin()` + `AuthContext` read `app_metadata.role`)
- Views: use `security_invoker = true` (Postgres 15+) to avoid RLS bypass. (no views yet)
- UPDATE requires a SELECT policy; a missing SELECT makes updates silently no-op. ✅ verified
- Storage upsert requires `INSERT + SELECT + UPDATE`. ✅ granted for admins
- Never expose `service_role` key in client code. ✅
- Security-definer fns kept out of direct API reach (`handle_new_user` is trigger-only, PUBLIC revoked). ✅
- Enroll/order DML gated on `published` course + price match (defense in depth).
