# Vedic Skin Aesthetics — Setup Guide for vercel

## 1. Install & run

```bash
npm install
npm run dev      # development server
npm run build    # production build → dist/
npm run preview  # preview production build
```

## 2. Supabase backend

1. Create a project at https://supabase.com
2. Open **SQL Editor** and run, in order:
   - `supabase/migrations/0001_init.sql` — schema, RLS policies, storage bucket
   - `supabase/seed.sql` — dummy/placeholder content
3. Copy **Project Settings → API** values into `.env`:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

   Optionally set `VITE_CLINIC_PHONE`, `VITE_CLINIC_WHATSAPP`, `VITE_CLINIC_EMAIL`, `VITE_CLINIC_ADDRESS`, `VITE_CLINIC_MAPS_URL` as fallbacks.

4. Create the first admin user:
   - **Authentication → Users → Add user** (email + password)
   - Then in SQL Editor run:

   ```sql
   insert into public.admin_profiles (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

5. Log in at `/admin` (e.g. `http://localhost:5173/admin`).

Without Supabase configured, the public site renders with built-in placeholder data and appointment submissions are logged to the console (demo mode). The admin dashboard requires Supabase.

## 3. Logo & images

- Replace `public/images/vedic-skin-aesthetics-logo.png` with the official logo (keep the same filename).
- Upload real clinic photos via **Admin → Gallery Management** (stored in the `website-images` Supabase bucket).
- Replace Unsplash placeholder image URLs in the admin wherever real photography is preferred.

## 4. Notes

- Appointment form submissions are stored with status `pending`; admins confirm/reject/complete them. Nothing is auto-confirmed.
- Prices are hidden unless `show_price_list` is enabled in Website Settings.
- Offers and Awards sections hide automatically when empty.
- Update `public/robots.txt` and `public/sitemap.xml` with the real domain before deploying.
