ALTER TABLE public.page_seo_settings
  ADD COLUMN published_snapshot jsonb;
GRANT SELECT (page_key, page_path, published_snapshot) ON public.page_seo_settings TO anon;
CREATE POLICY "Public can read published SEO snapshots" ON public.page_seo_settings
  FOR SELECT TO anon USING (published_snapshot IS NOT NULL);