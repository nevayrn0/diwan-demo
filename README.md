# Diwan Al-Tarikh: Demo (نسخة ديمو)

Demo version of the Diwan Al-Tarikh website, a static Arabic (RTL) newspaper-style site for a history initiative: article feed, volunteer application form, publishing page, and an admin dashboard.

This repo is a demo. It has no real data, keys, or accounts. The production site and its code are kept private.

- Frontend: plain HTML, CSS, JS (no build step)
- Backend (optional): Supabase (SQL files included), Cloudflare Turnstile, Vercel serverless function in `api/`
- Articles shown on the home page are sample (mock) data in `js/articles-data.js`

## Screenshot
![Landing page](docs/landing.jpg)

## Run locally

    npx serve .

## Connect your own backend (optional)

1. Create a Supabase project and run the `supabase-*.sql` files in the SQL Editor.
2. Replace `YOUR-PROJECT` and `YOUR_SUPABASE_PUBLISHABLE_KEY` in `js/*.js`.
3. Put your admin user's UID in `supabase-newspaper-migration.sql` before running it.
4. Set `TURNSTILE_SECRET`, `SUPABASE_URL`, `SUPABASE_KEY` as Vercel env vars. The Turnstile site key in `tatawwu3.html` is Cloudflare's public test key.

Content and logo belong to Diwan Al-Tarikh. Shared for portfolio viewing only.
