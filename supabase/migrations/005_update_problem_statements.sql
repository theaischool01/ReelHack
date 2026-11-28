-- Migration 005: Update Problem Statements for ReelHack Season 01
-- Organizers: UpShift | THE AI SCHOOL
-- Challenges: PS01 to PS10
-- PS01: Restaurant
-- PS02: Coffee & Tea Café
-- PS03: Car Decors
-- PS04: Sneaker & Footwear Store
-- PS05: Beauty Salon
-- PS06: Furniture Store
-- PS07: Clothing Boutique
-- PS08: Solar Solutions
-- PS09: Gym & Fitness Centre
-- PS10: Laundry Services

-- 1. Update CHECK constraint on public.participants table to support PS01 through PS10
ALTER TABLE public.participants DROP CONSTRAINT IF EXISTS participants_problem_statement_check;
ALTER TABLE public.participants ADD CONSTRAINT participants_problem_statement_check
    CHECK (problem_statement IN (
        'PS01', 'PS02', 'PS03', 'PS04', 'PS05', 'PS06', 'PS07', 'PS08', 'PS09', 'PS10',
        '01 Restaurant', '02 Coffee & Tea Café', '03 Car Decors', '04 Sneaker & Footwear Store',
        '05 Beauty Salon', '06 Furniture Store', '07 Clothing Boutique', '08 Solar Solutions',
        '09 Gym & Fitness Centre', '10 Laundry Services'
    ) OR length(trim(problem_statement)) > 0);

-- 2. Update public.register_participant RPC function to validate PS01-PS10
CREATE OR REPLACE FUNCTION public.register_participant(
    name text,
    email text,
    phone text,
    category text,
    organisation text DEFAULT NULL,
    participation_type text DEFAULT 'Individual',
    team_name text DEFAULT NULL,
    problem_statement text DEFAULT 'PS01',
    terms_accepted boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    clean_name text := trim(name);
    clean_email text := lower(trim(email));
    clean_phone text := regexp_replace(phone, '[\s-]', '', 'g');
    clean_team text := trim(team_name);
    clean_cat text := trim(category);
    clean_org text := nullif(trim(organisation), '');
    clean_ps text := trim(problem_statement);
    clean_type text := trim(participation_type);
    new_reg_id text;
    new_participant_id uuid;
BEGIN
    -- Validations
    IF clean_name IS NULL OR length(clean_name) < 2 THEN
        RAISE EXCEPTION 'Full name is required (at least 2 characters)';
    END IF;

    IF clean_email IS NULL OR clean_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'A valid email address is required';
    END IF;

    -- Indian 10-digit mobile validation (allowing +91, 91, or 0 prefixes)
    IF clean_phone IS NULL OR clean_phone !~* '^(\+91|91|0)?[6-9][0-9]{9}$' THEN
        RAISE EXCEPTION 'Please enter a valid 10-digit Indian mobile number';
    END IF;

    IF clean_cat NOT IN ('Student', 'Content Creator', 'AI Enthusiast', 'Working Professional', 'Other') THEN
        RAISE EXCEPTION 'Please select a valid participant category';
    END IF;

    IF clean_type NOT IN ('Individual', 'Team') THEN
        RAISE EXCEPTION 'Participation type must be Individual or Team';
    END IF;

    IF clean_type = 'Team' AND (clean_team IS NULL OR length(clean_team) < 2) THEN
        RAISE EXCEPTION 'Team name is required for team participation';
    END IF;

    -- Normalize problem statement code if full title was passed
    IF clean_ps ~* '^01' OR clean_ps ~* 'restaurant' THEN
        clean_ps := 'PS01';
    ELSIF clean_ps ~* '^02' OR clean_ps ~* 'coffee' OR clean_ps ~* 'caf[eé]' THEN
        clean_ps := 'PS02';
    ELSIF clean_ps ~* '^03' OR clean_ps ~* 'car' OR clean_ps ~* 'd[eé]cor' THEN
        clean_ps := 'PS03';
    ELSIF clean_ps ~* '^04' OR clean_ps ~* 'sneaker' OR clean_ps ~* 'footwear' THEN
        clean_ps := 'PS04';
    ELSIF clean_ps ~* '^05' OR clean_ps ~* 'beauty' OR clean_ps ~* 'salon' THEN
        clean_ps := 'PS05';
    ELSIF clean_ps ~* '^06' OR clean_ps ~* 'furniture' THEN
        clean_ps := 'PS06';
    ELSIF clean_ps ~* '^07' OR clean_ps ~* 'boutique' OR clean_ps ~* 'clothing' THEN
        clean_ps := 'PS07';
    ELSIF clean_ps ~* '^08' OR clean_ps ~* 'solar' THEN
        clean_ps := 'PS08';
    ELSIF clean_ps ~* '^09' OR clean_ps ~* 'gym' OR clean_ps ~* 'fitness' THEN
        clean_ps := 'PS09';
    ELSIF clean_ps ~* '^10' OR clean_ps ~* 'laundry' THEN
        clean_ps := 'PS10';
    END IF;

    IF clean_ps NOT IN ('PS01', 'PS02', 'PS03', 'PS04', 'PS05', 'PS06', 'PS07', 'PS08', 'PS09', 'PS10') THEN
        RAISE EXCEPTION 'Please select a valid problem statement (PS01 - PS10)';
    END IF;

    IF terms_accepted IS NOT TRUE THEN
        RAISE EXCEPTION 'You must accept the terms and conditions to register';
    END IF;

    -- Duplicate email check
    IF EXISTS (SELECT 1 FROM public.participants p WHERE lower(p.email) = clean_email) THEN
        RAISE EXCEPTION 'This email address is already registered. If you registered previously, please use your existing Registration ID.';
    END IF;

    -- Generate Registration ID (TAS-XXXXXX)
    new_reg_id := public.generate_registration_id();

    INSERT INTO public.participants (
        registration_id,
        name,
        email,
        phone,
        category,
        organisation,
        participation_type,
        team_name,
        problem_statement,
        terms_accepted,
        status
    ) VALUES (
        new_reg_id,
        clean_name,
        clean_email,
        clean_phone,
        clean_cat,
        clean_org,
        clean_type,
        CASE WHEN clean_type = 'Team' THEN clean_team ELSE NULL END,
        clean_ps,
        true,
        'registered'
    ) RETURNING id INTO new_participant_id;

    RETURN json_build_object(
        'registrationId', new_reg_id,
        'participantId', new_participant_id
    );
END;
$$;
