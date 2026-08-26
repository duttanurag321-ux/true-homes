# True Homes — Website, Admin Panel & Lead Management System

This repository contains the full True Homes platform:

- **Public website** — homepage, projects listing, dynamic project pages, admin-editable
  CMS pages, contact/about/legal pages.
- **Admin panel** (`/admin`) — dashboard, project management, lead/enquiry management,
  a section-based page builder, media library, testimonials, and settings.

Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Supabase**
(Postgres, Auth, Storage).

This guide assumes no prior programming experience. Follow it top to bottom.

---

## ⚠️ Before you start: this codebase has not been `npm install`-ed or built yet

This project was generated in an environment with no internet access, so dependencies
were never installed and `npm run build` was never run here. That means:

- Do a full read-through of **§2 Local Development** below and run the build locally —
  treat this as "code that needs its first build," not "code that's been tested."
- TypeScript/lint errors are possible on the first build (usually trivial — a missing
  import or a type mismatch) and should be fixed before deploying. If you hit one you
  can't resolve, that's a normal and expected next step, not a sign something is
  fundamentally broken.

---

## 1. Required Accounts

| Service | Purpose | Cost |
|---|---|---|
| [GitHub](https://github.com) | Stores your code, connects to hosting for auto-deploys | Free |
| [Supabase](https://supabase.com) | Database, authentication, file storage | Free tier is enough to start; paid tiers begin around $25/mo as you grow |
| [Vercel](https://vercel.com) | Hosting (recommended — see §6 for why) | Free "Hobby" tier works for launch; "Pro" ($20/mo) recommended once you have real traffic/team members |
| GoDaddy | You already own the domain — used only for DNS | You already pay for this |

You do **not** need a Cloudflare account for this specific stack (see §6 for why).

---

## 2. Local Development

### Required software
1. **Node.js 20 or later** — download from [nodejs.org](https://nodejs.org) (LTS version).
2. **Git** — download from [git-scm.com](https://git-scm.com).
3. A code editor — [VS Code](https://code.visualstudio.com) is recommended.

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template and fill in your Supabase values (see §3)
cp .env.example .env.local

# 3. Run the development server
npm run dev
```

Visit `http://localhost:3000` for the public site and `http://localhost:3000/admin`
for the admin panel.

Useful commands:

```bash
npm run dev        # start local dev server
npm run build      # production build — run this before every deploy
npm run typecheck  # check for TypeScript errors without building
npm run lint       # check for lint errors
```

---

## 3. Supabase Setup

### 3.1 Create a project
1. Go to [supabase.com](https://supabase.com) → **New Project**.
2. Choose a name (e.g. `true-homes`), a strong database password (save it somewhere
   safe), and the region closest to your users.
3. Wait ~2 minutes for provisioning.

### 3.2 Get your API keys
In your Supabase project: **Settings → API**.

- **Project URL** → copy into `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → copy into `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role key** → copy into `SUPABASE_SERVICE_ROLE_KEY`
  **Never** put this one in a `NEXT_PUBLIC_` variable or commit it — it bypasses all
  security rules.

### 3.3 Run the database migrations
The SQL files that build your entire database live in `supabase/migrations/`. Run them
**in order** using the Supabase SQL Editor (simplest option, no CLI install needed):

1. In Supabase: **SQL Editor → New Query**.
2. Open `supabase/migrations/0001_core_schema.sql` in this repo, copy its full contents,
   paste into the SQL editor, click **Run**.
3. Repeat for `0002_rls_policies.sql`.
4. Repeat for `0003_storage.sql`.

(Alternative: install the [Supabase CLI](https://supabase.com/docs/guides/cli) and run
`supabase db push` — better for ongoing development, but the manual method above is
fine for initial setup.)

### 3.4 Create your first admin user
1. In Supabase: **Authentication → Users → Add User → Create new user**.
2. Enter your email and a password. Confirm the email if prompted (or toggle
   "Auto Confirm User" so you can log in immediately).
3. This is now your login for `/admin/login`.

The **first user ever created automatically becomes Super Admin** (handled by a
database trigger in `0001_core_schema.sql`). Every user after that starts as
`sales_executive` — change roles later from the `profiles` table in Supabase's
Table Editor (a dedicated role-management UI can be added later; see §"Future
Improvements").

### 3.5 Verify storage buckets
Migration `0003_storage.sql` already created two public buckets: `project-media`
(images/floor plans) and `brochures` (PDFs), with policies that let any signed-in
staff member upload/delete and let the public read. Check **Storage** in the Supabase
dashboard to confirm both exist.

---

## 4. Environment Variables

All variables are documented in `.env.example`. Summary:

| Variable | Public/Secret | Where it comes from | Where to set it |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase → Settings → API | `.env.local` + Vercel env vars |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase → Settings → API | `.env.local` + Vercel env vars |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Supabase → Settings → API | `.env.local` + Vercel env vars (server-only) |
| `NEXT_PUBLIC_SITE_URL` | Public | Your live domain | `.env.local` (localhost) + Vercel (your real domain) |
| `NEXT_PUBLIC_SITE_NAME` | Public | You choose | Either |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Your WhatsApp Business number, digits only with country code (e.g. `919876543210`) | Either |
| `NEXT_PUBLIC_CONTACT_PHONE` / `_EMAIL` | Public | Your business contact info | Either |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | Google Analytics, once created | Either, optional |
| `NEXT_PUBLIC_META_PIXEL_ID` | Public | Meta Business Suite, once created | Either, optional |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Public | Google Ads, once created | Either, optional |

**Never commit `.env.local`** (it's already in `.gitignore`). Set the real values
directly in Vercel's dashboard for production.

---

## 5. GitHub

```bash
git init
git add .
git commit -m "Initial commit: True Homes platform"
```

Create a new empty repository on GitHub (no README/license — you already have files),
then:

```bash
git remote add origin https://github.com/YOUR-USERNAME/true-homes.git
git branch -M main
git push -u origin main
```

For future changes:

```bash
git add .
git commit -m "Describe what changed"
git push
```

If you're using **Claude Code**, point it at this repository and it can read
`supabase/migrations/`, `src/`, and this README directly — the codebase is organized
so each concern (auth, data access, validation, UI) lives in its own file rather than
a few giant files, which makes targeted edits safer.

---

## 6. Deployment

### Why Vercel (not Cloudflare Workers) for this project

This app uses Next.js Server Components, Server Actions, and cookie-based auth
sessions throughout the admin panel — this is exactly what Vercel's platform is built
to run natively. Deploying the same app to Cloudflare Workers would require rewriting
significant parts of the data layer to the Edge Runtime and is not a good fit for an
app this data/auth-heavy. Vercel's free tier comfortably covers a site at True Homes'
current scale, so this keeps both cost and complexity low.

### Steps

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Vercel auto-detects Next.js — leave build settings as default
   (`next build` / `.next`).
3. Add all environment variables from §4 under **Settings → Environment Variables**
   (set them for the "Production" environment; add a separate set for "Preview" if
   you want staging deploys to use a different Supabase project).
4. Click **Deploy**.
5. Once deployed, visit `your-project.vercel.app` to confirm the site loads, and
   `your-project.vercel.app/admin/login` to confirm you can log in.

### Production testing checklist (do this before connecting your domain)
- [ ] Homepage loads and shows featured projects (or the empty state if none yet)
- [ ] `/admin/login` works with the admin user you created
- [ ] Create a test project, publish it, confirm it appears on `/projects`
- [ ] Submit a test enquiry from the public site, confirm it appears in `/admin/leads`
- [ ] Upload an image in `/admin/media`, confirm it appears and the URL loads

---

## 7. Connecting Your GoDaddy Domain

⚠️ **Before touching DNS**: log into GoDaddy → your domain → **DNS Management** and
screenshot or note down your **existing MX, SPF, DKIM/DMARC (TXT) records**. These
control your business email — do not delete them. You are only adding/changing
**A** and **CNAME** records for the website; leave everything email-related alone.

### Steps (Vercel + GoDaddy)

1. In Vercel: your project → **Settings → Domains** → add `truehomes.example` (your
   real domain) and `www.truehomes.example`.
2. Vercel will show you the exact DNS records to add. Typically:
   - Root domain (`truehomes.example`): an **A record** pointing to `76.76.21.21`
   - `www` subdomain: a **CNAME record** pointing to `cname.vercel-dns.com`
   (Vercel shows the current exact values on the Domains screen — use those, they
   occasionally change.)
3. In GoDaddy → DNS Management, add/edit those two records. Do **not** touch any
   `MX`, `TXT` (SPF/DKIM), or other existing records.
4. Vercel automatically issues a free SSL certificate once DNS propagates (can take
   a few minutes to a few hours). HTTPS will just start working — no extra steps.
5. Decide whether `www` or the root domain is canonical, and set the other to
   redirect to it — Vercel's Domains screen has a toggle for this.
6. Update `NEXT_PUBLIC_SITE_URL` in Vercel's environment variables to your real
   domain (`https://truehomes.example`) and redeploy, so sitemap/SEO metadata use
   the correct URL.

---

## 8. Production Checklist

- [ ] All environment variables set in Vercel (§4)
- [ ] All three migrations run in Supabase (§3.3)
- [ ] Admin user created and login tested (§3.4)
- [ ] Image upload tested end-to-end (Media Library → appears → usable as a project cover)
- [ ] Enquiry form tested end-to-end (submit on site → appears in `/admin/leads`)
- [ ] At least one project created, published, and confirmed visible on `/projects`
- [ ] A draft project confirmed **not** visible on the public site or in its direct URL
- [ ] SEO metadata checked (view page source on a project page — title/description present)
- [ ] `/sitemap.xml` and `/robots.txt` load correctly on your live domain
- [ ] Domain connected, HTTPS padlock showing
- [ ] Site tested on an actual phone (not just a resized browser window)
- [ ] Analytics/Meta Pixel IDs added if you have them (see below)
- [ ] Real branding, contact info, and WhatsApp number replacing the placeholders

---

## What You Still Need to Provide

The system ships with clearly-marked placeholder content so nothing is silently fake:

- **Logo** — upload via `/admin/media`, paste the URL into `/admin/settings`
- **Brand colors** — edit `tailwind.config.ts` (`colors.brand` / `colors.accent`)
- **Real contact info, WhatsApp number, address, social links** — `/admin/settings`
- **About Us, Privacy Policy, Terms & Conditions real copy** — currently placeholder
  text in `src/app/(public)/about|privacy-policy|terms-and-conditions/page.tsx`
- **Your 3 current projects' real content** — add via `/admin/projects/new`
- **Real testimonials** — add via `/admin/testimonials` (only add ones you've actually collected)
- **Analytics/Meta Pixel/Google Ads IDs**, once you've created those accounts

## Wiring Up Analytics (once you have the IDs)

IDs entered in `/admin/settings` are stored for reference, but actually firing GA /
Meta Pixel / Google Ads requires adding their script snippets to
`src/app/layout.tsx`. This is intentionally left as a manual step so you're never
running tracking scripts you haven't explicitly reviewed and approved.

---

## Recommended Future Improvements

- A dedicated "Team Members" screen for changing staff roles from the UI
  (currently: edit the `profiles` table directly in Supabase)
- Drag-and-drop reordering for CMS sections and gallery images (currently: up/down
  buttons and manual sort order)
- A direct file-picker inside the Project/Page forms instead of copy-pasting Media
  Library URLs
- A brochure lead-gating flow (require phone number before download) — the schema
  already supports this cleanly since brochures are stored as documents linked to leads
- CRM/ad-platform integrations for lead sources beyond manual entry
