REVOKE ALL ON TABLE public.page_seo_settings FROM anon, authenticated;
GRANT SELECT (page_key, published_snapshot) ON TABLE public.page_seo_settings TO anon, authenticated;
DROP POLICY IF EXISTS "Public can read published SEO snapshots" ON public.page_seo_settings;
CREATE POLICY "Public can read published SEO snapshots"
  ON public.page_seo_settings
  FOR SELECT
  TO anon, authenticated
  USING (published_snapshot IS NOT NULL);