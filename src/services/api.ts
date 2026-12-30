import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DUMMY_DATA } from '../data/dummy'
import type {
  Award,
  ClinicSettings,
  DoctorProfile,
  GalleryImage,
  Offer,
  SiteData,
  TeamMember,
  Testimonial,
  Treatment,
} from '../types'

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!supabase) return fallback
  try {
    const result = await fn()
    return result ?? fallback
  } catch {
    return fallback
  }
}

async function first<T>(query: PromiseLike<{ data: T | null; error: unknown }>): Promise<T | null> {
  const { data, error } = await query
  return error ? null : (data as T | null)
}

async function many<T>(query: PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const { data, error } = await query
  return error || !data ? [] : data
}

export async function fetchSiteData(): Promise<SiteData> {
  if (!supabase) return DUMMY_DATA

  const [settings, doctor, treatments, team, testimonials, gallery, awards, offers] =
    await Promise.all([
      safe(
        () => first<ClinicSettings>(supabase!.from('clinic_settings').select('*').limit(1).single()),
        DUMMY_DATA.settings,
      ),
      safe(
        () =>
          first<DoctorProfile>(
            supabase!.from('doctor_profiles').select('*').eq('published', true).limit(1).single(),
          ),
        DUMMY_DATA.doctor,
      ),
      safe(
        () => many<Treatment>(supabase!.from('treatments').select('*').eq('published', true).order('sort_order')),
        DUMMY_DATA.treatments,
      ),
      safe(
        () => many<TeamMember>(supabase!.from('team_members').select('*').eq('published', true)),
        DUMMY_DATA.team,
      ),
      safe(
        () => many<Testimonial>(supabase!.from('testimonials').select('*').eq('published', true)),
        DUMMY_DATA.testimonials,
      ),
      safe(
        () => many<GalleryImage>(supabase!.from('gallery_images').select('*').eq('published', true)),
        DUMMY_DATA.gallery,
      ),
      safe(
        () => many<Award>(supabase!.from('awards').select('*').eq('published', true)),
        [],
      ),
      safe(
        () => many<Offer>(supabase!.from('offers').select('*').eq('published', true)),
        [],
      ),
    ])

  // Standard title is "Drx." — normalise any "Dr." prefix from the database
  // so every public surface shows the professional spelling consistently.
  const drx = (name: string) => name.replace(/^Drx?\.?\s+/i, 'Drx. ')
  const resolvedDoctor = doctor ?? DUMMY_DATA.doctor
  const resolvedTeam = team.length ? team : DUMMY_DATA.team

  return {
    settings: settings ?? DUMMY_DATA.settings,
    doctor: resolvedDoctor ? { ...resolvedDoctor, name: drx(resolvedDoctor.name) } : resolvedDoctor,
    treatments: treatments.length ? treatments : DUMMY_DATA.treatments,
    team: resolvedTeam.map((m) => ({ ...m, name: drx(m.name) })),
    testimonials: testimonials.length ? testimonials : DUMMY_DATA.testimonials,
    gallery: gallery.length ? gallery : DUMMY_DATA.gallery,
    awards,
    offers,
  }
}

export interface BookingPayload {
  full_name: string
  mobile: string
  email: string
  treatment_type: string
  preferred_doctor?: string
  preferred_date: string
  preferred_time: string
  message: string
  /** Intake channel — 'website_form' (default) or 'website_chatbot'. */
  source?: string
  /** Required true for chatbot bookings; the RPC enforces it server-side. */
  consent?: boolean
  /** Honeypot — must stay empty; bots that fill it are silently discarded. */
  company?: string
}

export interface BookingResult {
  ok: boolean
  bookingRef?: string
  error?: string
}

export async function submitAppointment(payload: BookingPayload): Promise<BookingResult> {
  if (!supabase) {
    // Never fake a successful booking — the patient must see a real error.
    return { ok: false, error: 'Booking service is not configured' }
  }

  // Preferred path: SECURITY DEFINER RPC — validates server-side, applies
  // the honeypot rule and returns the booking reference without exposing
  // SELECT on appointments to the anon role.
  const { data: ref, error: rpcError } = await supabase.rpc('submit_booking', {
    p_full_name: payload.full_name,
    p_mobile: payload.mobile.replace(/\s/g, ''),
    p_email: payload.email || '',
    p_treatment_type: payload.treatment_type,
    p_preferred_date: payload.preferred_date || null,
    p_preferred_time: payload.preferred_time || '',
    p_message: payload.message || '',
    p_preferred_doctor: payload.preferred_doctor || '',
    p_honeypot: payload.company || '',
    p_source: payload.source || 'website_form',
    p_consent: payload.consent === true,
  })
  if (!rpcError) {
    return { ok: true, bookingRef: typeof ref === 'string' ? ref : undefined }
  }
  // Function missing (migrations not yet applied) → legacy direct insert.
  if (rpcError.code !== 'PGRST202') {
    return { ok: false, error: rpcError.message }
  }
  const { error } = await supabase.from('appointments').insert({
    full_name: payload.full_name,
    mobile: payload.mobile,
    email: payload.email || '',
    treatment_type: payload.treatment_type,
    preferred_doctor: payload.preferred_doctor || '',
    preferred_date: payload.preferred_date || null,
    preferred_time: payload.preferred_time || '',
    message: payload.message || '',
    company: '',
    booking_source: payload.source || 'website_form',
    status: 'pending',
  })
  return error ? { ok: false, error: error.message } : { ok: true }
}

// ---------- Booking status lookup (chatbot contract) ----------

export interface BookingStatus {
  found: boolean
  booking_ref?: string
  status?: 'pending' | 'confirmed' | 'rejected' | 'completed' | 'alternative_proposed' | 'cancelled'
  treatment_type?: string
  preferred_doctor?: string
  preferred_date?: string | null
  preferred_time?: string | null
  proposed_date?: string | null
  proposed_time?: string | null
  booking_source?: string
  updated_at?: string
}

/**
 * Look up a booking's clinic-side status. Requires BOTH the booking
 * reference and the patient's mobile number — the RPC returns only a
 * sanitized subset, never internal notes or staff data.
 */
export async function getBookingStatus(bookingRef: string, mobile: string): Promise<BookingStatus> {
  if (!supabase) return { found: false }
  const { data, error } = await supabase.rpc('booking_status', {
    p_ref: bookingRef,
    p_mobile: mobile.replace(/\s/g, ''),
  })
  if (error || !data) return { found: false }
  return data as BookingStatus
}

// ---------- Admin helpers ----------

export { isSupabaseConfigured }
export { supabase }

export async function adminList<T>(table: string): Promise<T[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from(table).select('*')
  if (error) throw new Error(error.message)
  return (data as T[]) ?? []
}

export async function adminInsert(table: string, row: Record<string, unknown>) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from(table).insert(row)
  if (error) throw new Error(error.message)
}

export async function adminUpdate(table: string, id: string, row: Record<string, unknown>) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from(table).update(row).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminDelete(table: string, id: string) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminUploadImage(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured')
  const ext = file.name.split('.').pop()
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('website-images').upload(path, file, { upsert: true })
  if (error) throw new Error(error.message)
  const { data } = supabase.storage.from('website-images').getPublicUrl(path)
  return data.publicUrl
}
