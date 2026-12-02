import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Check, CircleAlert, Eye, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getAdminSeoSettings,
  publishSeoSettings,
  restoreSeoDefaults,
  saveSeoDraft,
} from "@/lib/seo.functions";
import {
  mergeSeoValues,
  readPublishedSnapshot,
  seoPages,
  type SeoPage,
  type SeoSettings,
  type SeoValues,
} from "@/lib/seo";

export const Route = createFileRoute("/admin/seo/")({
  head: () => ({
    meta: [
      { title: "SEO Management — Kota Doria" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SeoManagementPage,
});

type AuditFilter = "all" | "complete" | "attention" | "missing";

function cleanText(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function SeoManagementPage() {
  const queryClient = useQueryClient();
  const getSettings = useServerFn(getAdminSeoSettings);
  const saveDraft = useServerFn(saveSeoDraft);
  const publishSettings = useServerFn(publishSeoSettings);
  const restoreDefaults = useServerFn(restoreSeoDefaults);
  const [activeKey, setActiveKey] = useState(seoPages[0]?.page_key ?? "page:/");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AuditFilter>("all");
  const [edits, setEdits] = useState<Record<string, SeoValues>>({});

  const settingsQuery = useQuery({
    queryKey: ["admin", "seo", "settings"],
    queryFn: () => getSettings(),
    retry: false,
  });
  const settings = settingsQuery.data ?? [];
  const rowByKey = useMemo(() => new Map(settings.map((row) => [row.page_key, row])), [settings]);
  const activePage = seoPages.find((page) => page.page_key === activeKey) ?? seoPages[0];

  const duplicateValues = useMemo(() => {
    const titles = new Map<string, number>();
    const descriptions = new Map<string, number>();
    for (const page of seoPages) {
      const values = mergeSeoValues(page, rowByKey.get(page.page_key));
      const title = cleanText(values.title);
      const description = cleanText(values.description);
      if (title) titles.set(title, (titles.get(title) ?? 0) + 1);
      if (description) descriptions.set(description, (descriptions.get(description) ?? 0) + 1);
    }
    return { titles, descriptions };
  }, [rowByKey]);

  const auditRows = useMemo(
    () =>
      seoPages.map((page) => {
        const values = mergeSeoValues(page, rowByKey.get(page.page_key));
        const title = cleanText(values.title);
        const description = cleanText(values.description);
        const duplicate = Boolean(
          (title && (duplicateValues.titles.get(title) ?? 0) > 1) ||
            (description && (duplicateValues.descriptions.get(description) ?? 0) > 1),
        );
        const missing = !title || !description;
        const attention = duplicate || values.title.length > 60 || values.description.length > 160 || (page.imagePage && !values.image_alt.trim());
        return { page, values, duplicate, missing, attention };
      }),
    [duplicateValues, rowByKey],
  );

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return auditRows.filter(({ page, missing, attention }) => {
      if (filter === "complete" && (missing || attention)) return false;
      if (filter === "attention" && (!attention || missing)) return false;
      if (filter === "missing" && !missing) return false;
      if (!term) return true;
      return `${page.label} ${page.page_path} ${page.page_type}`.toLowerCase().includes(term);
    });
  }, [auditRows, filter, search]);

  const currentRow = activePage ? rowByKey.get(activePage.page_key) : undefined;
  const values = activePage
    ? edits[activePage.page_key] ?? mergeSeoValues(activePage, currentRow)
    : undefined;
  const published = currentRow ? readPublishedSnapshot(currentRow.published_snapshot) : null;

  const mutationOptions = {
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "seo", "settings"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not update SEO settings."),
  };

  const saveMutation = useMutation({
    ...mutationOptions,
    mutationFn: (input: { page: SeoPage; values: SeoValues }) =>
      saveDraft({ data: { page_key: input.page.page_key, values: input.values } }),
    onSuccess: async () => {
      await mutationOptions.onSuccess();
      toast.success("Draft saved");
    },
  });

  const publishMutation = useMutation({
    ...mutationOptions,
    mutationFn: (input: { page: SeoPage; values: SeoValues }) =>
      publishSettings({ data: { page_key: input.page.page_key, values: input.values } }),
    onSuccess: async () => {
      await mutationOptions.onSuccess();
      toast.success("SEO settings published");
    },
  });

  const restoreMutation = useMutation({
    ...mutationOptions,
    mutationFn: (pageKey: string) => restoreDefaults({ data: { page_key: pageKey } }),
    onSuccess: async () => {
      await mutationOptions.onSuccess();
      setEdits((current) => {
        const next = { ...current };
        delete next[activeKey];
        return next;
      });
      toast.success("Page defaults restored");
    },
  });

  const change = <K extends keyof SeoValues>(key: K, nextValue: SeoValues[K]) => {
    if (!activePage || !values) return;
    setEdits((current) => ({
      ...current,
      [activePage.page_key]: { ...values, [key]: nextValue },
    }));
  };

  const searchSummary = useMemo(() => {
    const missingTitles = auditRows.filter(({ values }) => !values.title.trim()).length;
    const missingDescriptions = auditRows.filter(({ values }) => !values.description.trim()).length;
    const duplicateCount = auditRows.filter((row) => row.duplicate).length;
    const missingAlt = auditRows.filter(({ page, values }) => page.imagePage && !values.image_alt.trim()).length;
    const complete = auditRows.filter(({ missing, attention }) => !missing && !attention).length;
    return { missingTitles, missingDescriptions, duplicateCount, missingAlt, complete };
  }, [auditRows]);

  if (settingsQuery.isLoading) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading page settings…</p>;
  }

  if (settingsQuery.error) {
    return (
      <section className="border border-border bg-card p-6" role="alert">
        <h1 className="font-serif text-3xl">SEO management</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          SEO settings could not be loaded. Confirm that you are signed in with administrator access, then try again.
        </p>
        <Button className="mt-5" onClick={() => void settingsQuery.refetch()}>Try again</Button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow">Store administration</p>
          <h1 className="mt-2 font-serif text-4xl">SEO management</h1>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>{seoPages.length} pages in the site inventory</p>
          <p className="mt-1">SEO settings are separate from storefront content.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
        <Summary label="Total pages" value={seoPages.length} />
        <Summary label="SEO complete" value={searchSummary.complete} />
        <Summary label="Missing titles" value={searchSummary.missingTitles} />
        <Summary label="Missing descriptions" value={searchSummary.missingDescriptions} />
        <Summary label="Duplicate metadata" value={searchSummary.duplicateCount} />
        <Summary label="Images missing alt" value={searchSummary.missingAlt} />
      </div>

      <div className="border-l-2 border-primary bg-secondary/50 px-4 py-3 text-sm leading-relaxed">
        <p className="font-medium">GitHub Pages publishing</p>
        <p className="mt-1 text-muted-foreground">
          Published settings update metadata in visitors’ browsers. GitHub Pages serves static HTML to search and social crawlers, so those files stay unchanged until the saved values are included in a new static build.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.78fr)_minmax(0,1.7fr)]">
        <section className="min-w-0 border border-border bg-card" aria-label="Page inventory">
          <div className="border-b border-border p-4">
            <h2 className="font-serif text-2xl">Page inventory</h2>
            <label className="relative mt-4 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pages, products…" aria-label="Search SEO pages" className="pl-9" />
            </label>
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Filter pages">
              {([
                ["all", "All"],
                ["attention", "Needs attention"],
                ["missing", "Missing metadata"],
                ["complete", "Complete"],
              ] as const).map(([value, label]) => (
                <Button
                  key={value}
                  variant={filter === value ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className="px-2.5"
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <ul className="max-h-[780px] divide-y divide-border overflow-y-auto">
            {visibleRows.map(({ page, missing, attention, duplicate }) => {
              const row = rowByKey.get(page.page_key);
              const active = activeKey === page.page_key;
              const status = missing ? "Missing metadata" : attention ? "Needs attention" : "Complete";
              return (
                <li key={page.page_key}>
                  <button
                    type="button"
                    onClick={() => setActiveKey(page.page_key)}
                    aria-current={active ? "page" : undefined}
                    className={`w-full border-l-2 px-4 py-3 text-left transition-colors ${active ? "border-primary bg-secondary/70" : "border-transparent hover:bg-secondary/40"}`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium">{page.label}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{row?.status === "published" ? "Published" : row ? "Draft" : "Defaults"}</span>
                    </span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">{page.page_path}</span>
                    <span className="mt-2 flex items-center gap-1.5 text-xs">
                      {missing || attention ? <CircleAlert className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> : <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
                      <span className="text-muted-foreground">{duplicate ? "Duplicate metadata" : status}</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {visibleRows.length === 0 ? <li className="p-6 text-center text-sm text-muted-foreground">No matching pages.</li> : null}
          </ul>
        </section>

        {activePage && values ? (
          <div className="min-w-0 space-y-6">
            <section className="border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="eyebrow">{activePage.page_type} · {activePage.page_path}</p>
                  <h2 className="mt-2 font-serif text-3xl">{activePage.label}</h2>
                </div>
                <span className="border border-border px-2.5 py-1 text-xs text-muted-foreground">
                  {currentRow?.status === "published" ? "Published" : currentRow ? "Draft saved" : "Using page defaults"}
                </span>
              </div>

              <div className="mt-5 grid gap-x-5 gap-y-4 md:grid-cols-2">
                <Field label="SEO title" hint={`${values.title.length} / 60 characters (recommended)`} className="md:col-span-2">
                  <Input value={values.title} maxLength={200} onChange={(event) => change("title", event.target.value)} />
                </Field>
                <Field label="Meta description" hint={`${values.description.length} / 160 characters (recommended)`} className="md:col-span-2">
                  <Textarea value={values.description} maxLength={1000} rows={3} onChange={(event) => change("description", event.target.value)} />
                </Field>
                <Field label="URL slug" hint="Changing the saved slug does not rename the static page URL.">
                  <Input value={values.slug} maxLength={120} onChange={(event) => change("slug", event.target.value)} />
                </Field>
                <Field label="Canonical URL" hint="Use the preferred HTTPS page address.">
                  <Input value={values.canonical_url} maxLength={500} onChange={(event) => change("canonical_url", event.target.value)} />
                </Field>
                <Field label="Focus keyword">
                  <Input value={values.focus_keyword} maxLength={120} onChange={(event) => change("focus_keyword", event.target.value)} />
                </Field>
                <Field label="Secondary keywords" hint="Separate phrases with commas.">
                  <Input value={values.secondary_keywords} maxLength={500} onChange={(event) => change("secondary_keywords", event.target.value)} />
                </Field>
                <Field label="Image alt text" hint={activePage.imagePage ? "Describe the image shown on this page." : "Optional unless the page has a key image."} className="md:col-span-2">
                  <Textarea value={values.image_alt} maxLength={500} rows={2} onChange={(event) => change("image_alt", event.target.value)} />
                </Field>
                <Field label="Open Graph title">
                  <Input value={values.og_title} maxLength={200} onChange={(event) => change("og_title", event.target.value)} />
                </Field>
                <Field label="Open Graph image URL" hint="Use the same page image, hosted at an absolute HTTPS address.">
                  <Input value={values.og_image} maxLength={1000} onChange={(event) => change("og_image", event.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Open Graph description" className="md:col-span-2">
                  <Textarea value={values.og_description} maxLength={1000} rows={3} onChange={(event) => change("og_description", event.target.value)} />
                </Field>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={values.is_indexable} onChange={(event) => change("is_indexable", event.target.checked)} className="h-4 w-4 accent-primary" />
                  Allow search indexing
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={values.is_followable} onChange={(event) => change("is_followable", event.target.checked)} className="h-4 w-4 accent-primary" />
                  Allow links to be followed
                </label>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button disabled={saveMutation.isPending || publishMutation.isPending} onClick={() => saveMutation.mutate({ page: activePage, values })}>
                  Save draft
                </Button>
                <Button variant="secondary" disabled={saveMutation.isPending || publishMutation.isPending} onClick={() => publishMutation.mutate({ page: activePage, values })}>
                  Publish metadata
                </Button>
                <Button variant="outline" disabled={restoreMutation.isPending} onClick={() => {
                  if (window.confirm(`Restore the original SEO defaults for ${activePage.label}?`)) restoreMutation.mutate(activePage.page_key);
                }}>
                  Restore defaults
                </Button>
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <PreviewCard title="Google search preview" icon={<Search className="h-4 w-4" aria-hidden="true" />}>
                <p className="truncate text-xs text-muted-foreground">{values.canonical_url || `https://kotadoriasarees.shop${activePage.page_path}`}</p>
                <p className="mt-1 line-clamp-1 text-lg text-sky-800 dark:text-sky-300">{values.title || "Page title"}</p>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{values.description || "Add a clear page description."}</p>
              </PreviewCard>
              <PreviewCard title="Social sharing preview" icon={<Eye className="h-4 w-4" aria-hidden="true" />}>
                {values.og_image ? <img src={values.og_image} alt={values.image_alt || "Social sharing preview"} className="mb-3 aspect-[1.91/1] w-full border border-border object-cover" /> : null}
                <p className="text-xs uppercase text-muted-foreground">Kota Doria</p>
                <p className="mt-1 line-clamp-1 font-medium">{values.og_title || values.title || "Page title"}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{values.og_description || values.description || "Add a social sharing description."}</p>
              </PreviewCard>
            </div>

            <section className="border border-border bg-card p-5">
              <h3 className="flex items-center gap-2 font-serif text-xl"><Sparkles className="h-4 w-4 text-accent" aria-hidden="true" /> Review suggestions</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {values.title.length > 60 ? <Suggestion>Consider shortening the title so it is less likely to be clipped in search results.</Suggestion> : null}
                {values.description.length > 160 ? <Suggestion>Consider trimming the description to keep its main message visible in search results.</Suggestion> : null}
                {!values.focus_keyword.trim() ? <Suggestion>Choose a focus phrase that matches the real page content; it will not be inserted automatically.</Suggestion> : null}
                {auditRows.find((row) => row.page.page_key === activeKey)?.duplicate ? <Suggestion>This title or description matches another page. Make the page-specific wording distinct.</Suggestion> : null}
                {activePage.imagePage && !values.image_alt.trim() ? <Suggestion>Add alt text that describes the actual image on this page.</Suggestion> : null}
                {values.slug !== activePage.defaults.slug ? <Suggestion>The saved slug differs from the route. A route and static-site redeployment are needed to change the actual page address.</Suggestion> : null}
                {!values.is_indexable ? <Suggestion>This page is set to noindex. Keep that only if search exclusion is intentional.</Suggestion> : null}
                {values.canonical_url && !values.canonical_url.startsWith("https://kotadoriasarees.shop/") && values.canonical_url !== "https://kotadoriasarees.shop" ? <Suggestion>Check that the canonical URL points to this site's preferred page address.</Suggestion> : null}
                {!values.title.length || !values.description.length ? <Suggestion>Both a title and description are needed for a complete page listing.</Suggestion> : null}
                {values.title.length <= 60 && values.description.length <= 160 && values.focus_keyword.trim() && !auditRows.find((row) => row.page.page_key === activeKey)?.duplicate ? <Suggestion>Keep the page title, description and image text specific to this page.</Suggestion> : null}
              </ul>
            </section>
            {published ? (
              <p className="text-xs text-muted-foreground">
                A published version is available to the public site. {currentRow?.status === "draft" ? "Your current draft has not replaced that published version." : ""}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-h-24 bg-card px-4 py-4">
      <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-serif text-3xl">{value}</p>
    </div>
  );
}

function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block min-w-0 space-y-1.5 ${className ?? ""}`}>
      <span className="block text-sm font-medium">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function PreviewCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="min-w-0 border border-border bg-card p-4">
      <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted-foreground">{icon}{title}</h3>
      {children}
    </section>
  );
}

function Suggestion({ children }: { children: React.ReactNode }) {
  return <li className="flex gap-2"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span>{children}</span></li>;
}