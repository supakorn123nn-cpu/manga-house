# Manga House

A Next.js + Supabase starter for a free manga reader and admin upload panel.

## 1. Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the Supabase **publishable** key only. Never put a secret/service_role key in browser code.

## 2. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 3. Admin

Sign in using the email/password for the Supabase Auth user that was added to `public.admin_users`. If the account has no password yet, set/reset it through Supabase Auth.

## 4. Supabase requirements

- Tables: `admin_users`, `manga`, `chapters`, `pages` as created in the SQL Editor.
- Storage bucket: `manga-images`, public read enabled.
- Storage INSERT/UPDATE/DELETE policies for authenticated users whose id exists in `public.admin_users`.
- Table RLS policies should allow public SELECT of published manga/chapters/pages and admin writes.

The app uploads images to the public bucket and stores their public URLs in `cover_url` / `image_url`.

## 5. Deploy on Vercel

Push this folder to a GitHub repository, import it in Vercel, then add the two environment variables above under Project Settings → Environment Variables. Deploy.
