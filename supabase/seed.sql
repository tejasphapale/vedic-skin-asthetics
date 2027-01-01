-- ============================================================
-- Vedic Skin Aesthetics — Dummy / seed data
-- Run AFTER 0001_init.sql in the Supabase SQL Editor.
-- All content below is editable placeholder content.
-- ============================================================

insert into public.clinic_settings (clinic_name, tagline, phone, whatsapp, email, address, maps_url, instagram, timings, seo_title, seo_description, show_price_list, announcement)
values (
  'Vedic Skin Aesthetics',
  'Reveal Your Natural Beauty. Rediscover Your Confidence.',
  '+91 00000 00000',
  '910000000000',
  'vedicskinaesthetics@gmail.com',
  'Vedic Skin Aesthetics,' || E'\n' || 'Vishvanirmal Complex,' || E'\n' || 'Sadashiv Nagar,' || E'\n' || 'Near Pachore Hospital,' || E'\n' || 'Second Floor,' || E'\n' || 'Sangamner, Maharashtra, India.',
  'https://www.google.com/maps/search/?api=1&query=' ||
    'Vedic%20Skin%20Aesthetics%2C%20Vishvanirmal%20Complex%2C%20Sadashiv%20Nagar%2C%20Near%20Pachore%20Hospital%2C%20Second%20Floor%2C%20Sangamner%2C%20Maharashtra%2C%20India',
  'https://www.instagram.com/vedic_skin_aesthetics/',
  'Mon – Sat: 10:00 AM – 7:00 PM' || E'\n' || 'Sunday: Closed',
  'Vedic Skin Aesthetics | Skin, Hair & Wellness Clinic',
  'Vedic Skin Aesthetics offers personalised skin care, hair care, cosmetology and nutrition consultations led by Drx Samiksha Godge.',
  false,
  ''
);

insert into public.doctor_profiles (name, credentials, photo_url, bio, expertise, philosophy, experience_text, published)
values (
  'Drx Samiksha Godge',
  array['B.Pharmacy','Cosmetologist','Trichologist','Nutritionist'],
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80',
  'Drx Samiksha Godge leads Vedic Skin Aesthetics with a personalised, wellness-first approach to skin, hair and nutrition care. With qualifications spanning pharmacy, cosmetology, trichology and nutrition, she believes every client deserves care designed around their unique skin, hair and lifestyle.',
  array[
    'Personalised skin assessment and care planning',
    'Hair and scalp wellness',
    'Trichology consultations',
    'Nutrition-guided skin and hair support',
    'Cosmetology and aesthetic guidance'
  ],
  'Beautiful skin begins with understanding. Every consultation is unhurried, every recommendation is individual, and every plan is built around the client — not a template.',
  'Experience details — update via admin dashboard.',
  true
);

insert into public.treatments (category, title, slug, description, image_url, price, published, sort_order) values
('skin','Skin Assessment & Consultation','skin-assessment-consultation','A detailed, unhurried consultation to understand your skin concerns, lifestyle and goals, followed by a personalised care roadmap.','https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=80',null,true,1),
('skin','Personalised Skin Care Plans','personalised-skin-care-plans','Tailored skincare routines and guidance designed around your skin type, concerns and environment — no one-size-fits-all advice.','https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=80',null,true,2),
('hair','Hair & Scalp Analysis','hair-scalp-analysis','A focused look at scalp health, hair texture and shedding patterns to understand what your hair truly needs.','https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',null,true,1),
('hair','Trichology Consultation','trichology-consultation','Expert guidance on hair loss, scalp conditions and hair wellness from a qualified trichologist.','https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',null,true,2),
('cosmetology','Cosmetology Services','cosmetology-services','Professional cosmetology guidance and treatments tailored to enhance your natural features and confidence.','https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=1200&q=80',null,true,1),
('nutrition','Nutrition Consultation','nutrition-consultation','Holistic nutrition guidance recognising the link between what you eat and how your skin and hair look and feel.','https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80',null,true,1),
('nutrition','Wellness & Lifestyle Coaching','wellness-lifestyle-coaching','Sustainable lifestyle and wellness habits that support healthy skin, hair and overall wellbeing.','https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',null,true,2);

insert into public.team_members (name, qualification, designation, bio, photo_url, published) values
('Drx Samiksha Godge','B.Pharmacy, Cosmetologist, Trichologist, Nutritionist','Founder & Lead Consultant','Leads the clinic with a personalised, wellness-first approach to skin, hair and nutrition care.','https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=80',true),
('Team Member','—','Care Coordinator','Placeholder — update team details via the admin dashboard.','https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',true);

insert into public.testimonials (client_name, review, rating, published) values
('A Client','Placeholder review — genuine client testimonials will appear here once added through the admin dashboard.',5,true);

insert into public.gallery_images (title, category, image_url, published) values
('Clinic Interior','Clinic Interior','https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',true),
('Relaxation Corner','Clinic Environment','https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',true),
('Consultation','Clinic Environment','https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1200&q=80',true),
('Wellness Space','Clinic Environment','https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1200&q=80',true);

-- Awards, offers and appointments start empty — manage via admin dashboard.
