# Website ↔ Desktop Integration

This folder documents and (where useful) implements the contract between the
public website and the Windows desktop management app.

## Contents (planned)

- `appointment-payload.md` — field-by-field contract for appointment records
  flowing website → Supabase → desktop (Phase 7).
- `src/` — optional shared payload builders/validators used by both apps.

## Current state

The website inserts appointment enquiries into `public.appointments` with
`status = 'pending'` (see `src/services/api.ts → submitAppointment`). The
desktop app will sync these rows via Supabase and push status updates back.
See `docs/MONOREPO_ARCHITECTURE.md` §3 for the data-flow diagram.
