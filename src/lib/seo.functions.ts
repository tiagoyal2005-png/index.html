import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { isSeoPageType, seoPages, type SeoPage, type SeoValues } from "@/lib/seo";

type SaveSeoInput = {
  page_key: string;
  values: SeoValues;
};

function requirePage(pageKey: string): SeoPage {
  const page = seoPages.find((entry) => entry.page_key === pageKey);
  if (!page) throw new Error("This page is not in the current site inventory.");
  return page;
}

function validateValues(value: SeoValues): SeoValues {
  if (!value || typeof value !== "object") throw new Error("SEO details are incomplete.");
  const limits: Record<keyof Omit<SeoValues, "is_indexable" | "is_followable">, number> = {
    title: 200,
    description: 1000,
    slug: 120,
    canonical_url: 500,
    focus_keyword: 120,
    secondary_keywords: 500,
    image_alt: 500,
    og_title: 200,
    og_description: 1000,
    og_image: 1000,
  };
  for (const [field, limit] of Object.entries(limits)) {
    const text = value[field as keyof typeof limits];
    if (typeof text !== "string" || text.length > limit) {
      throw new Error(`Please check the ${field.replaceAll("_", " ")} field.`);
    }
  }
  if (typeof value.is_indexable !== "boolean" || typeof value.is_followable !== "boolean") {
    throw new Error("Please check the indexing settings.");
  }
  if (value.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)) {
    throw new Error("Use lowercase letters, numbers, and single hyphens for the URL slug.");
  }
  for (const [label, candidate] of [
    ["Canonical URL", value.canonical_url],
    ["Open Graph image", value.og_image],
  ] as const) {
    if (!candidate) continue;
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      throw new Error(`${label} must be a complete HTTPS URL.`);
    }
    if (url.protocol !== "https:") throw new Error(`${label} must use HTTPS.`);
  }
  return value;
}

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Administrator access is required.");
}

export const getAdminSeoSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("page_seo_settings")
      .select("*")
      .order("page_path", { ascending: true });
    if (error) throw new Error("Could not load SEO settings.");
    return data;
  });

export const saveSeoDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: SaveSeoInput) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const page = requirePage(data.page_key);
    const values = validateValues(data.values);
    if (!isSeoPageType(page.page_type)) throw new Error("Invalid page type.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: previous, error: previousError } = await supabaseAdmin
      .from("page_seo_settings")
      .select("published_snapshot")
      .eq("page_key", page.page_key)
      .maybeSingle();
    if (previousError) throw new Error("Could not save SEO draft.");

    const { error } = await supabaseAdmin.from("page_seo_settings").upsert(
      {
        page_key: page.page_key,
        page_type: page.page_type,
        page_path: page.page_path,
        ...values,
        status: "draft",
        published_snapshot: previous?.published_snapshot ?? null,
        updated_by: context.userId,
      },
      { onConflict: "page_key" },
    );
    if (error) throw new Error("Could not save SEO draft.");
    return { ok: true };
  });

export const publishSeoSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: SaveSeoInput) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const page = requirePage(data.page_key);
    const values = validateValues(data.values);
    if (!isSeoPageType(page.page_type)) throw new Error("Invalid page type.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { error } = await supabaseAdmin.from("page_seo_settings").upsert(
      {
        page_key: page.page_key,
        page_type: page.page_type,
        page_path: page.page_path,
        ...values,
        status: "published",
        published_snapshot: values,
        updated_by: context.userId,
      },
      { onConflict: "page_key" },
    );
    if (error) throw new Error("Could not publish SEO settings.");
    return { ok: true };
  });

export const restoreSeoDefaults = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { page_key: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const page = requirePage(data.page_key);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("page_seo_settings")
      .delete()
      .eq("page_key", page.page_key);
    if (error) throw new Error("Could not restore page defaults.");
    return { ok: true };
  });