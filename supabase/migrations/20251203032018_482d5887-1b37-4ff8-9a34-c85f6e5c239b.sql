-- Drop existing check constraint and add new one with red
ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_color_check;
ALTER TABLE categories ADD CONSTRAINT categories_color_check CHECK (color IN ('primary', 'secondary', 'accent', 'success', 'orange', 'violet', 'green', 'blue', 'red', 'bonus'));