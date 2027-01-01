-- ============================================================
-- Official contact information update
-- Run in the Supabase SQL Editor (dashboard).
--
-- 1) Grants SELECT on the public marketing-content tables to the
--    anon role. The "public read" RLS policies already exist
--    (0001_init.sql); 0007_rls.sql revoked the table-level grant,
--    which silently forced the website onto bundled fallback data.
--    appointments is intentionally NOT granted — patient PII stays
--    behind the submit_booking/booking_status RPCs.
-- 2) Updates the clinic_settings row with the clinic's official
--    email, full address, Google Maps search URL and Instagram.
--    Values remain editable via the admin dashboard (/admin).
-- ============================================================

grant select on
  public.clinic_settings,
  public.doctor_profiles,
  public.treatments,
  public.team_members,
  public.testimonials,
  public.gallery_images,
  public.awards,
  public.offers
  to anon;

update public.clinic_settings
set
  email = 'vedicskinaesthetics@gmail.com',
  address = 'Vedic Skin Aesthetics,' || E'\n' ||
            'Vishvanirmal Complex,' || E'\n' ||
            'Sadashiv Nagar,' || E'\n' ||
            'Near Pachore Hospital,' || E'\n' ||
            'Second Floor,' || E'\n' ||
            'Sangamner, Maharashtra, India.',
  maps_url = 'https://www.google.com/maps/search/?api=1&query=' ||
             'Vedic%20Skin%20Aesthetics%2C%20Vishvanirmal%20Complex%2C%20Sadashiv%20Nagar%2C%20Near%20Pachore%20Hospital%2C%20Second%20Floor%2C%20Sangamner%2C%20Maharashtra%2C%20India',
  instagram = 'https://www.instagram.com/vedic_skin_aesthetics/'
where true;
