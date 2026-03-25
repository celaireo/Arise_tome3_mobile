-- Remove the old check constraint and add a new one that includes "Après"
ALTER TABLE public.sub_elements DROP CONSTRAINT IF EXISTS sub_elements_phase_check;
ALTER TABLE public.sub_elements ADD CONSTRAINT sub_elements_phase_check CHECK (phase IN ('Avant', 'Pendant', 'Après'));