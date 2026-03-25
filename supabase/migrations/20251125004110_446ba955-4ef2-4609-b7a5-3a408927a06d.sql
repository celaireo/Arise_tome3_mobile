-- Create categories table
CREATE TABLE public.categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  color TEXT NOT NULL CHECK (color IN ('primary', 'secondary', 'accent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create sub_elements table
CREATE TABLE public.sub_elements (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  youtube_link TEXT,
  phase TEXT NOT NULL CHECK (phase IN ('Avant', 'Pendant')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_elements ENABLE ROW LEVEL SECURITY;

-- Public read access for all users
CREATE POLICY "Anyone can view categories"
  ON public.categories
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view sub_elements"
  ON public.sub_elements
  FOR SELECT
  USING (true);

-- Only admins can modify categories
CREATE POLICY "Only admins can insert categories"
  ON public.categories
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can update categories"
  ON public.categories
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can delete categories"
  ON public.categories
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Only admins can modify sub_elements
CREATE POLICY "Only admins can insert sub_elements"
  ON public.sub_elements
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can update sub_elements"
  ON public.sub_elements
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can delete sub_elements"
  ON public.sub_elements
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Create indexes for better performance
CREATE INDEX idx_sub_elements_category_id ON public.sub_elements(category_id);

-- Create trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_sub_elements_updated_at
  BEFORE UPDATE ON public.sub_elements
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert initial data
INSERT INTO public.categories (id, title, subtitle, color) VALUES
  ('cat1', 'Catégorie 1', 'Description de la catégorie 1', 'primary'),
  ('cat2', 'Catégorie 2', 'Description de la catégorie 2', 'secondary'),
  ('cat3', 'Catégorie 3', 'Description de la catégorie 3', 'accent');

INSERT INTO public.sub_elements (id, category_id, title, description, youtube_link, phase) VALUES
  ('el1', 'cat1', 'Élément 1.1', 'Description détaillée de l''élément 1.1', null, 'Avant'),
  ('el2', 'cat1', 'Élément 1.2', 'Description détaillée de l''élément 1.2', null, 'Pendant'),
  ('el3', 'cat2', 'Élément 2.1', 'Description détaillée de l''élément 2.1', null, 'Avant'),
  ('el4', 'cat2', 'Élément 2.2', 'Description détaillée de l''élément 2.2', null, 'Pendant'),
  ('el5', 'cat3', 'Élément 3.1', 'Description détaillée de l''élément 3.1', null, 'Avant'),
  ('el6', 'cat3', 'Élément 3.2', 'Description détaillée de l''élément 3.2', null, 'Pendant');