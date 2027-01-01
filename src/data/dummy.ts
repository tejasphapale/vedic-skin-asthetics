import type { SiteData } from '../types'

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const DUMMY_DATA: SiteData = {
  settings: {
    id: 'default',
    clinic_name: 'Vedic Skin Aesthetics',
    tagline: 'Reveal Your Natural Beauty. Rediscover Your Confidence.',
    phone: '+91 73504 50278',
    whatsapp: '917350450278',
    email: 'vedicskinaesthetics@gmail.com',
    address:
      'Vedic Skin Aesthetics,\nVishvanirmal Complex,\nSadashiv Nagar,\nNear Pachore Hospital,\nSecond Floor,\nSangamner, Maharashtra, India.',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(
        'Vedic Skin Aesthetics, Vishvanirmal Complex, Sadashiv Nagar, Near Pachore Hospital, Second Floor, Sangamner, Maharashtra, India',
      ),
    instagram: 'https://www.instagram.com/vedic_skin_aesthetics/',
    facebook: 'https://facebook.com/',
    youtube: 'https://youtube.com/',
    timings: 'Mon – Sat: 10:00 AM – 7:00 PM\nSunday: Closed',
    seo_title: 'Vedic Skin Aesthetics | Skin, Hair & Wellness Clinic',
    seo_description:
      'Vedic Skin Aesthetics offers personalised skin care, hair care, cosmetology and nutrition consultations led by Drx. Samiksha Godge.',
    show_price_list: false,
    announcement: '',
  },
  doctor: {
    id: 'default-doctor',
    name: 'Drx. Samiksha Godge',
    credentials: ['B.Pharmacy', 'Cosmetologist', 'Trichologist', 'Nutritionist'],
    photo_url: img('photo-1559839734-2b71ea197ec2', 900),
    bio: 'Drx. Samiksha Godge leads Vedic Skin Aesthetics with a personalised, wellness-first approach to skin, hair and nutrition care. With qualifications spanning pharmacy, cosmetology, trichology and nutrition, she believes every client deserves care designed around their unique skin, hair and lifestyle.',
    expertise: [
      'Personalised skin assessment and care planning',
      'Hair and scalp wellness',
      'Trichology consultations',
      'Nutrition-guided skin and hair support',
      'Cosmetology and aesthetic guidance',
    ],
    philosophy:
      'Beautiful skin begins with understanding. Every consultation is unhurried, every recommendation is individual, and every plan is built around the client — not a template.',
    experience_text: 'Experience details — update via admin dashboard.',
    published: true,
  },
  treatments: [
    {
      id: 't1',
      category: 'skin',
      title: 'Skin Assessment & Consultation',
      slug: 'skin-assessment-consultation',
      description:
        'A detailed, unhurried consultation to understand your skin concerns, lifestyle and goals, followed by a personalised care roadmap.',
      image_url: img('photo-1570172619644-dfd03ed5d881'),
      price: null,
      published: true,
      sort_order: 1,
    },
    {
      id: 't2',
      category: 'skin',
      title: 'Personalised Skin Care Plans',
      slug: 'personalised-skin-care-plans',
      description:
        'Tailored skincare routines and guidance designed around your skin type, concerns and environment — no one-size-fits-all advice.',
      image_url: img('photo-1556228578-0d85b1a4d571'),
      price: null,
      published: true,
      sort_order: 2,
    },
    {
      id: 't3',
      category: 'hair',
      title: 'Hair & Scalp Analysis',
      slug: 'hair-scalp-analysis',
      description:
        'A focused look at scalp health, hair texture and shedding patterns to understand what your hair truly needs.',
      image_url: img('photo-1560066984-138dadb4c035'),
      price: null,
      published: true,
      sort_order: 1,
    },
    {
      id: 't4',
      category: 'hair',
      title: 'Trichology Consultation',
      slug: 'trichology-consultation',
      description:
        'Expert guidance on hair loss, scalp conditions and hair wellness from a qualified trichologist.',
      image_url: img('photo-1522337360788-8b13dee7a37e'),
      price: null,
      published: true,
      sort_order: 2,
    },
    {
      id: 't5',
      category: 'cosmetology',
      title: 'Cosmetology Services',
      slug: 'cosmetology-services',
      description:
        'Professional cosmetology guidance and treatments tailored to enhance your natural features and confidence.',
      image_url: img('photo-1487412947147-5cebf100ffc2'),
      price: null,
      published: true,
      sort_order: 1,
    },
    {
      id: 't6',
      category: 'nutrition',
      title: 'Nutrition Consultation',
      slug: 'nutrition-consultation',
      description:
        'Holistic nutrition guidance recognising the link between what you eat and how your skin and hair look and feel.',
      image_url: img('photo-1490645935967-10de6ba17061'),
      price: null,
      published: true,
      sort_order: 1,
    },
    {
      id: 't7',
      category: 'nutrition',
      title: 'Wellness & Lifestyle Coaching',
      slug: 'wellness-lifestyle-coaching',
      description:
        'Sustainable lifestyle and wellness habits that support healthy skin, hair and overall wellbeing.',
      image_url: img('photo-1544367567-0f2fcb009e0b'),
      price: null,
      published: true,
      sort_order: 2,
    },
  ],
  team: [
    {
      id: 'tm1',
      name: 'Drx. Samiksha Godge',
      qualification: 'B.Pharmacy, Cosmetologist, Trichologist, Nutritionist',
      designation: 'Founder & Lead Consultant',
      bio: 'Leads the clinic with a personalised, wellness-first approach to skin, hair and nutrition care.',
      photo_url: img('photo-1559839734-2b71ea197ec2', 700),
      published: true,
    },
    {
      id: 'tm2',
      name: 'Team Member',
      qualification: '—',
      designation: 'Care Coordinator',
      bio: 'Placeholder — update team details via the admin dashboard.',
      photo_url: img('photo-1573496359142-b8d87734a5a2', 700),
      published: true,
    },
  ],
  testimonials: [
    {
      id: 'r1',
      client_name: 'A Client',
      review:
        'Placeholder review — genuine client testimonials will appear here once added through the admin dashboard.',
      rating: 5,
      image_url: null,
      source: null,
      published: true,
    },
  ],
  gallery: [
    { id: 'g1', title: 'Clinic Interior', category: 'Clinic Interior', image_url: img('photo-1629909613654-28e377c37b09'), published: true },
    { id: 'g2', title: 'Relaxation Corner', category: 'Clinic Environment', image_url: img('photo-1540555700478-4be289fbecef'), published: true },
    { id: 'g3', title: 'Consultation', category: 'Clinic Environment', image_url: img('photo-1573497019940-1c28c88b4f3e'), published: true },
    { id: 'g4', title: 'Wellness Space', category: 'Clinic Environment', image_url: img('photo-1600334129128-685c5582fd35'), published: true },
  ],
  awards: [],
  offers: [],
}
