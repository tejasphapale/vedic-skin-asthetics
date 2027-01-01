-- ============================================================
-- Official contact information update
-- Run in the Supabase SQL Editor (dashboard).
-- Updates the single clinic_settings row with the clinic's
-- official email, full address, Google Maps search URL and
-- Instagram profile. These values remain editable afterwards
-- via the website admin dashboard (/admin → Settings).
-- ============================================================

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
