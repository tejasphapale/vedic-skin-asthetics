export type TreatmentCategory = 'skin' | 'hair' | 'cosmetology' | 'nutrition'

export type AppointmentStatus = 'pending' | 'confirmed' | 'rejected' | 'completed'

export interface ClinicSettings {
  id: string
  clinic_name: string
  tagline: string
  phone: string
  whatsapp: string
  email: string
  address: string
  maps_url: string
  instagram: string
  facebook: string
  youtube: string
  timings: string
  seo_title: string
  seo_description: string
  show_price_list: boolean
  announcement: string
}

export interface DoctorProfile {
  id: string
  name: string
  credentials: string[]
  photo_url: string
  bio: string
  expertise: string[]
  philosophy: string
  experience_text: string
  published: boolean
}

export interface Treatment {
  id: string
  category: TreatmentCategory
  title: string
  slug: string
  description: string
  image_url: string
  price: string | null
  published: boolean
  sort_order: number
}

export interface TeamMember {
  id: string
  name: string
  qualification: string
  designation: string
  bio: string
  photo_url: string
  published: boolean
}

export interface Appointment {
  id: string
  full_name: string
  mobile: string
  email: string
  treatment_type: string
  preferred_doctor?: string
  preferred_date: string
  preferred_time: string
  message: string
  status: AppointmentStatus
  notes: string
  booking_ref?: string
  company?: string
  created_at: string
}

export interface Testimonial {
  id: string
  client_name: string
  review: string
  rating: number
  image_url: string | null
  source: string | null
  published: boolean
}

export interface GalleryImage {
  id: string
  title: string
  category: string
  image_url: string
  published: boolean
}

export interface Award {
  id: string
  title: string
  description: string
  year: string | null
  image_url: string | null
  published: boolean
}

export interface Offer {
  id: string
  title: string
  description: string
  valid_until: string | null
  image_url: string | null
  published: boolean
}

export interface SiteData {
  settings: ClinicSettings | null
  doctor: DoctorProfile | null
  treatments: Treatment[]
  team: TeamMember[]
  testimonials: Testimonial[]
  gallery: GalleryImage[]
  awards: Award[]
  offers: Offer[]
}
