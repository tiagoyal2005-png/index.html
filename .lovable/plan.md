# SEO Management Panel

## Build
- Add an admin-only SEO section alongside the existing CRM without changing the storefront design or customer flows.
- Create an additive, administrator-only database table for page SEO drafts and published values, including titles, descriptions, slugs, canonicals, keywords, image alt text, social metadata, and index/follow controls.
- Build a page inventory from the actual site routes and current catalog, collections, and journal entries; include search, filters, status summaries, missing/duplicate warnings, and page-level editing.
- Provide Google/social previews, character counts, non-destructive suggestions, draft save, publish/apply, restore-defaults, and clear success/error feedback.
- Connect published values to public page metadata, plus maintain canonical/robots/schema/sitemap behavior without introducing duplicate markup or fabricated details.

## Verification
- Validate administrator-only database access, SEO page access, editor operations, and existing CRM/storefront behavior.
- Inspect generated static pages and confirm what reaches crawlers under the selected hosting setup.

## Hosting dependency
- GitHub Pages serves static files, so database edits cannot directly rewrite deployed HTML. The user is choosing between preserving GitHub Pages (SEO edits require a rebuild/redeploy) and moving to Lovable hosting (server-rendered metadata can update with database changes). Hold only the hosting-dependent publishing mechanism until that choice is answered.

## Technical details
- Use TanStack Start, the existing Lovable Cloud database and authenticated Supabase client, existing admin role checks, and explicit grants plus RLS. Keep private database operations behind authenticated server functions where required. Do not modify the existing storefront design or route structure beyond global SEO metadata behavior.