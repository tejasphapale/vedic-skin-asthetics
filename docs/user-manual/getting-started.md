# User Manual — Getting Started (Phase 1)

## Install / launch (development)

```bash
cd software
npm install
npm run dev
```

## First sign-in

1. The splash screen appears, then the **owner sign-in** card.
2. Enter `owner@vedicskin.local` / `vedic@123` (local demo credentials).
3. You land on the **Dashboard**.

## Session & security (Phase 2)

- Login sessions persist across restarts, encrypted via Windows DPAPI
  (`session.bin` in the app data folder). Sign out from the profile menu to
  clear it.
- **Settings → Account security** lets you change your password.
- The header shows an **Online/Offline** badge; the app keeps working fully
  offline — records are written to local SQLite and will sync in Phase 6.

## Settings module

- **Supabase cloud connection** — project URL + publishable anon key, with a
  live "Test connection" button (green = reachable and key accepted).
- **Synchronization** — queue counters, last successful sync, failed and
  conflict counts. Full controls live on **Cloud & Sync**.
- **Backup & restore** — create timestamped snapshots, **Verify** (opens the
  file and runs SQLite `integrity_check` — a backup only counts when it
  passes), restore history with per-backup integrity badges. Automatic
  pre-migration backups run before schema upgrades.

## Cloud & Sync (Phase 6)

- **Cloud & Sync** page — Supabase URL/anon-key config, cloud sign-in
  (Supabase Auth), sync on/off, **Sync now**, open-conflict review
  (keep local / use cloud / ignore), registered devices, run history and
  the sync queue. Works fully offline — sync simply pauses without a
  session.
- **Booking Requests** (Clinic Operations) — website appointment
  enquiries pulled from the cloud. Review each request, approve (choose
  date/time, doctor, catalog treatment; links or creates the patient and
  creates the appointment) or reject with a reason. Nothing is confirmed
  automatically.
- **Notifications** — WhatsApp/email/SMS delivery log, channel status,
  relay-endpoint configuration, test send, queue dispatch and retry.
  Channels show "not configured" until a provider relay is set — nothing
  is marked sent without a real provider response.

## Dashboard

- Top row: live counts from the local database — total patients, today's
  appointments, completed today, revenue today.
- Second row: pending payment balance and low-stock count.
- **Recent patient registrations** and **Upcoming appointments** are live
  local data.
- **Cloud, bookings & backup** widget — sync state (active / local-only),
  pending website bookings, last verified backup with integrity status.

## Navigation

The left sidebar lists all clinic modules: Clinic Operations (incl.
Booking Requests), Finance, Inventory & Resources, and System
(Cloud & Sync, Notifications, Settings).

## Window controls

Minimize / maximize / close buttons are in the header's right edge.

## Data & privacy

All records stay in a local SQLite file on this PC
(`%APPDATA%\vedic-skin-asthetics-clinic\clinic.db`). Cloud sync is off by
default and only uploads when explicitly enabled **and** signed in on the
Cloud & Sync page. Patient clinical records are additionally protected by
row-level security on the cloud side.
