CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service text NOT NULL,
  property_type text NOT NULL,
  booking_date date NOT NULL,
  time_slot text NOT NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_property_type_check CHECK (property_type IN ('home', 'business')),
  CONSTRAINT bookings_lengths_check CHECK (
    char_length(service) BETWEEN 1 AND 80
    AND char_length(time_slot) BETWEEN 1 AND 20
    AND char_length(full_name) BETWEEN 2 AND 120
    AND char_length(email) BETWEEN 5 AND 200
    AND char_length(phone) BETWEEN 6 AND 40
    AND char_length(address) BETWEEN 5 AND 300
    AND (notes IS NULL OR char_length(notes) <= 1000)
  )
);

CREATE INDEX bookings_booking_date_idx ON public.bookings (booking_date);

GRANT INSERT ON public.bookings TO anon, authenticated;
GRANT ALL ON public.bookings TO service_role;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can create pending bookings"
ON public.bookings
FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'pending');

CREATE OR REPLACE FUNCTION public.validate_booking_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.booking_date < (now() AT TIME ZONE 'utc')::date THEN
    RAISE EXCEPTION 'Booking date cannot be in the past';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER bookings_validate_date
BEFORE INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.validate_booking_date();