-- Modifier la contrainte de vérification pour inclure 'success'
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_color_check;

ALTER TABLE public.categories ADD CONSTRAINT categories_color_check 
CHECK (color IN ('primary', 'secondary', 'accent', 'success', 'bonus'));