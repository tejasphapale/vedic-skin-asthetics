import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DUMMY_DATA } from '../data/dummy'
import type {
  Appointment,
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

  return {
    settings: settings ?? DUMMY_DATA.settings,
    doctor: doctor ?? DUMMY_DATA.doctor,
    treatments: treatments.length ? treatments : DUMMY_DATA.treatments,
    team: team.length ? team : DUMMY_DATA.team,
    testimonials: testimonials.length ? testimonials : DUMMY_DATA.testimonials,
    gallery: gallery.length ? gallery : DUMMY_DATA.gallery,
    awards,
    offers,
  }
}

export async function submitAppointment(payload: Omit<Appointment, 'id' | 'status' | 'notes' | 'created_at'>) {
  if (!supabase) {
    // Demo mode: pretend success, log locally.
    console.info('[demo] appointment enquiry:', payload)
    return { ok: true as const }
  }
  const { error } = await supabase.from('appointments').insert({
    ...payload,
    preferred_date: payload.preferred_date || null,
    status: 'pending',
  })
  return error ? { ok: false as const, error: error.message } : { ok: true as const }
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
