CREATE TABLE public.page_seo_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL UNIQUE,
  page_type text NOT NULL,
  page_path text NOT NULL,
  title text,
  description text,
  slug text,
  canonical_url text,
  focus_keyword text,
  secondary_keywords text,
  image_alt text,
  og_title text,
  og_description text,
  og_image text,
  is_indexable boolean NOT NULL DEFAULT true,
  is_followable boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'draft',
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT page_seo_settings_type_valid CHECK (page_type IN ('page', 'product', 'collection', 'article')),
  CONSTRAINT page_seo_settings_status_valid CHECK (status IN ('draft', 'published')),
  CONSTRAINT page_seo_settings_slug_valid CHECK (slug IS NULL OR slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_seo_settings TO authenticated;
GRANT ALL ON public.page_seo_settings TO service_role;
ALTER TABLE public.page_seo_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage SEO settings" ON public.page_seo_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER page_seo_settings_touch BEFORE UPDATE ON public.page_seo_settings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX page_seo_settings_path_idx ON public.page_seo_settings (page_path);
CREATE INDEX page_seo_settings_status_idx ON public.page_seo_settings (status);