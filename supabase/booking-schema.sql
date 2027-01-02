-- Wutke Media shoot booking schema, RLS, and RPCs.
-- Idempotent: safe to re-run. Matches the live project schema.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Weekly availability rules (0=Sunday .. 6=Saturday)
CREATE TABLE IF NOT EXISTS public.availability_rules (
  day_of_week int PRIMARY KEY CHECK (day_of_week BETWEEN 0 AND 6),
  enabled boolean NOT NULL DEFAULT false,
  slots text[] NOT NULL DEFAULT '{}',
  duration_minutes int NOT NULL DEFAULT 60 CHECK (duration_minutes > 0 AND duration_minutes <= 480),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.availability_rules (day_of_week, enabled, slots, duration_minutes) VALUES
  (0, false, '{}', 60),
  (1, true, ARRAY['17:30'], 60),
  (2, true, ARRAY['17:30'], 60),
  (3, true, ARRAY['17:30'], 60),
  (4, true, ARRAY['17:30'], 60),
  (5, true, ARRAY['17:30'], 60),
  (6, false, '{}', 60)
ON CONFLICT (day_of_week) DO NOTHING;

-- 2. Global booking settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.booking_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  timezone text NOT NULL DEFAULT 'America/Vancouver',
  min_notice_hours int NOT NULL DEFAULT 24 CHECK (min_notice_hours >= 0),
  max_days_ahead int NOT NULL DEFAULT 30 CHECK (max_days_ahead >= 1 AND max_days_ahead <= 365),
  default_duration_minutes int NOT NULL DEFAULT 60 CHECK (default_duration_minutes > 0 AND default_duration_minutes <= 480),
  home_city text NOT NULL DEFAULT 'Port Alberni',
  travel_fee_cents int NOT NULL DEFAULT 7500 CHECK (travel_fee_cents >= 0),
  calendar_token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.booking_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 3. Blocked dates (full day if slot_time IS NULL, or a specific slot)
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blocked_date date NOT NULL,
  slot_time text,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blocked_dates_date_idx ON public.blocked_dates (blocked_date);

-- 4. Shoot bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_date date NOT NULL,
  start_time text NOT NULL,
  duration_minutes int NOT NULL DEFAULT 60 CHECK (duration_minutes > 0 AND duration_minutes <= 480),
  timezone text NOT NULL DEFAULT 'America/Vancouver',
  package_id text NOT NULL,
  package_name text NOT NULL,
  base_price_cents int NOT NULL CHECK (base_price_cents >= 0),
  city text NOT NULL,
  travel_fee_cents int NOT NULL DEFAULT 0 CHECK (travel_fee_cents >= 0),
  total_price_cents int NOT NULL CHECK (total_price_cents >= 0),
  client_name text NOT NULL,
  client_email text NOT NULL,
  client_phone text NOT NULL,
  property_address text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS bookings_unique_active_slot
  ON public.bookings (booking_date, start_time)
  WHERE status = 'confirmed';

CREATE INDEX IF NOT EXISTS bookings_date_status_idx
  ON public.bookings (booking_date, status);

ALTER TABLE public.availability_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_wutke_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(lower(auth.jwt() ->> 'email'), '') = 'nicholaswutke@gmail.com';
$$;

GRANT EXECUTE ON FUNCTION public.is_wutke_admin() TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read availability rules" ON public.availability_rules;
CREATE POLICY "Public can read availability rules"
  ON public.availability_rules FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can manage availability rules" ON public.availability_rules;
CREATE POLICY "Admin can manage availability rules"
  ON public.availability_rules FOR ALL
  TO authenticated
  USING (public.is_wutke_admin())
  WITH CHECK (public.is_wutke_admin());

DROP POLICY IF EXISTS "Admin can manage booking settings" ON public.booking_settings;
CREATE POLICY "Admin can manage booking settings"
  ON public.booking_settings FOR ALL
  TO authenticated
  USING (public.is_wutke_admin())
  WITH CHECK (public.is_wutke_admin());

DROP POLICY IF EXISTS "Public can read blocked dates" ON public.blocked_dates;
CREATE POLICY "Public can read blocked dates"
  ON public.blocked_dates FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can manage blocked dates" ON public.blocked_dates;
CREATE POLICY "Admin can manage blocked dates"
  ON public.blocked_dates FOR ALL
  TO authenticated
  USING (public.is_wutke_admin())
  WITH CHECK (public.is_wutke_admin());

DROP POLICY IF EXISTS "Admin can manage bookings" ON public.bookings;
CREATE POLICY "Admin can manage bookings"
  ON public.bookings FOR ALL
  TO authenticated
  USING (public.is_wutke_admin())
  WITH CHECK (public.is_wutke_admin());

DROP POLICY IF EXISTS "Public can insert confirmed bookings" ON public.bookings;
CREATE POLICY "Public can insert confirmed bookings"
  ON public.bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'confirmed');

CREATE OR REPLACE FUNCTION public.get_public_booking_settings()
RETURNS TABLE (
  timezone text,
  min_notice_hours int,
  max_days_ahead int,
  default_duration_minutes int,
  home_city text,
  travel_fee_cents int
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT timezone, min_notice_hours, max_days_ahead, default_duration_minutes, home_city, travel_fee_cents
  FROM public.booking_settings
  WHERE id = 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_booking_settings() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_booked_slots(p_from date, p_to date)
RETURNS TABLE (
  booking_date date,
  start_time text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT booking_date, start_time
  FROM public.bookings
  WHERE status = 'confirmed'
    AND booking_date >= p_from
    AND booking_date <= p_to;
$$;

GRANT EXECUTE ON FUNCTION public.get_booked_slots(date, date) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_calendar_feed_bookings(p_token text)
RETURNS TABLE (
  id uuid,
  booking_date date,
  start_time text,
  duration_minutes int,
  timezone text,
  package_name text,
  city text,
  travel_fee_cents int,
  total_price_cents int,
  client_name text,
  client_email text,
  client_phone text,
  property_address text,
  notes text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_token text;
BEGIN
  SELECT s.calendar_token INTO v_token FROM public.booking_settings s WHERE s.id = 1;
  IF v_token IS NULL OR p_token IS NULL OR p_token <> v_token THEN
    RAISE EXCEPTION 'Invalid calendar feed token' USING ERRCODE = '28000';
  END IF;

  RETURN QUERY
  SELECT
    b.id, b.booking_date, b.start_time, b.duration_minutes, b.timezone,
    b.package_name, b.city, b.travel_fee_cents, b.total_price_cents,
    b.client_name, b.client_email, b.client_phone, b.property_address,
    b.notes, b.created_at
  FROM public.bookings b
  WHERE b.status = 'confirmed'
  ORDER BY b.booking_date ASC, b.start_time ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_calendar_feed_bookings(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.rotate_calendar_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_token text;
BEGIN
  IF NOT public.is_wutke_admin() THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  v_new_token := encode(extensions.gen_random_bytes(24), 'hex');
  UPDATE public.booking_settings
  SET calendar_token = v_new_token, updated_at = now()
  WHERE id = 1;
  RETURN v_new_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.rotate_calendar_token() TO anon, authenticated;
