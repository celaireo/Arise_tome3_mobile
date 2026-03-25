-- Drop the existing check constraint and add a new one with the new color values
ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_color_check;
ALTER TABLE categories ADD CONSTRAINT categories_color_check CHECK (color IN ('primary', 'secondary', 'accent', 'success', 'bonus', 'orange', 'violet', 'green', 'blue'));