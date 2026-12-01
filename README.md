# Hire a DevRel

A curated DevRel talent collective at [hireadevrel.com](https://hireadevrel.com). Companies browse vetted DevRel people, filter by where they'll work, and request intros. Candidates say yes or no.

## What's here

- `src/` — the Next.js app (App Router, TypeScript, plain CSS with the brand tokens).
- `supabase/migrations/0001_init.sql` — Postgres schema, row-level security and the masked directory view.
- `design/project/` — the v1 design source: one `.dc.html` per screen plus `canvas.json`.

## Stack

- **App:** Next.js on Vercel.
- **Data and login:** Supabase. Postgres, email magic links, row-level security so only approved companies can read profiles.
- **Email:** Resend for decisions, intro requests and intro emails.

## P0 features

| # | Feature | Where |
|---|---------|-------|
| 1 | Landing page with live counts | `/` |
| 2 | Candidate application, magic-link login to edit | `/apply`, `/me/edit` |
| 3 | Curator review queue: approve, waitlist, decline, tier, tags, private notes, automatic decision email | `/curator` |
| 4 | Company access request, curator approval, magic-link login | `/companies`, `/curator?kind=companies` |
| 5 | Gated talent directory with filters, newest first | `/directory` |
| 6 | Profile page with proof-of-work links and Request intro | `/directory/[id]` |
| 7 | Intro requests: role + note, candidate accepts or declines by email, intro email on accept, per-company cap, 7-day expiry | `/intros/[token]`, `/me`, `/company` |
| 8 | Candidate controls: edit, pause, anonymous mode, availability, delete | `/me` |
| 9 | Admin view of all intro requests with CSV export | `/curator/intros` |

## Setup

1. **Supabase.** Create a project. In the SQL editor, run `supabase/migrations/0001_init.sql`.
   Then add yourself as curator:
   ```sql
   insert into public.curators (email) values ('you@example.com');
   ```
   In Authentication → URL configuration, set the site URL to your domain and add
   `https://<your domain>/auth/callback` to the redirect URLs (and `http://localhost:3000/auth/callback` for local dev).
   Optionally point Supabase's auth emails at Resend under Authentication → SMTP settings so magic links come from your domain.

2. **Resend.** Create an API key and verify the sending domain for `EMAIL_FROM`.

3. **Env.** Copy `.env.example` to `.env.local` and fill it in.

4. **Run.**
   ```bash
   npm install
   npm run dev
   ```

5. **Deploy.** Import the repo into Vercel, add the same env vars, deploy. Point `hireadevrel.com` at it and set `NEXT_PUBLIC_SITE_URL` to `https://hireadevrel.com`.

## How access works

- Applications and access requests are inserted server-side with the service role, so nothing requires an account up front.
- Everyone logs in by magic link. On first login the user is linked to their candidate or company row by email.
- Candidates can only read and change their own row. Companies never read the `candidates` table directly: they read `directory_profiles`, a view that only returns approved, listed, consenting profiles to approved companies, and masks name, company, title and socials for anyone in anonymous mode.
- Curators are the emails in `public.curators`. Curator pages use the service role after checking that.
- Intro requests are written server-side after checking the company is approved, the profile is visible to them, they're under their cap, and there's no open request already. The candidate's email is only used to send them the request; the company never sees it until the candidate accepts.
- Nothing is public: `/directory`, `/me`, `/company`, `/curator` and `/intros` are disallowed in `robots.txt` and need a session (or, for `/intros`, the token from the email).

## Not in v1

Job posts, weekly drops, saved searches, vouches, payments. See the feature plan.
