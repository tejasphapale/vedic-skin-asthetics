# Vercel Environment Setup — Website

Project: `vedic-skin-asthetic.vercel.app` → Supabase `zzomtqilkcobdrijeipm`

## Required environment variables

In Vercel → Project → **Settings → Environment Variables**, add for **Production** (and Preview if desired):

| Variable | Value | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://zzomtqilkcobdrijeipm.supabase.co` | Project URL only |
| `VITE_SUPABASE_ANON_KEY` | `sb_publishable_…` (publishable/anon key) | From Supabase → Project Settings → API Keys. **NEVER** the `service_role`/secret key — it bypasses RLS and must stay server-side only. |

Get the exact key: Supabase Dashboard → Project `zzomtqilkcobdrijeipm` → **Project Settings → API Keys** → copy the **publishable** key (`sb_publishable_…`).

## Why the chatbot previously "succeeded" silently

`src/services/api.ts` returned a demo success when Supabase wasn't configured. **Fixed** — `submitAppointment` now returns a real error (`'Booking service is not configured'`) and the chatbot shows a failure message instead of a fake confirmation. After this change + redeploy, an unconfigured site fails loudly rather than losing bookings.

## Deploy steps

1. Set both env vars in Vercel.
2. Push the code changes (`src/services/api.ts`, `src/components/Chatbot.tsx`) and redeploy — Vite inlines `VITE_*` vars at **build time**, so changing env vars requires a redeploy to take effect.
3. Verify: open the site → chatbot → book a test slot → you should get a real `BK-…` reference, and the booking appears in Supabase `public.appointments` with `status='pending'`, `booking_source='website_chatbot'`.

## Verify the live site uses the right project

Browser DevTools → Network → any `/rest/v1/` call should hit `zzomtqilkcobdrijeipm.supabase.co`. The anon key is public by design (RLS protects the data) — it is safe in frontend code.
