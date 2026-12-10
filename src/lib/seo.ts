import {
  collections,
  journalPosts,
  products,
  type Product,
} from "@/data/catalog";
import { seoOverrides } from "@/data/seo-overrides.js";
import type { Tables } from "@/integrations/supabase/types";

export type SeoSettings = Tables<"page_seo_settings">;
export type SeoPageType = "page" | "product" | "collection" | "article";

type SeoTextKey =
  | "title"
  | "description"
  | "slug"
  | "canonical_url"
  | "focus_keyword"
  | "secondary_keywords"
  | "image_alt"
  | "og_title"
  | "og_description"
  | "og_image";

export type SeoValues = {
  [Key in SeoTextKey]: NonNullable<SeoSettings[Key]>;
} & {
  is_indexable: SeoSettings["is_indexable"];
  is_followable: SeoSettings["is_followable"];
};

export type SeoPage = {
  page_key: string;
  page_type: SeoPageType;
  page_path: string;
  label: string;
  imagePage: boolean;
  defaults: SeoValues;
};

const seoBase = "https://kotadoriasarees.shop";

export function seoCanonicalHead(pagePath: string) {
  const url = `${seoBase}${pagePath}`;
  return {
    meta: [{ property: "og:url" as const, content: url }],
    links: [{ rel: "canonical" as const, href: url }],
  };
}

function page(
  page_key: string,
  page_path: string,
  label: string,
  title: string,
  description: string,
  options: {
    page_type?: SeoPageType;
    image_alt?: string;
    imagePage?: boolean;
    indexable?: boolean;
    og_title?: string;
    og_description?: string;
  } = {},
): SeoPage {
  const slug = page_path.split("/").filter(Boolean).at(-1) ?? "";
  return {
    page_key,
    page_type: options.page_type ?? "page",
    page_path,
    label,
    imagePage: options.imagePage ?? Boolean(options.image_alt),
    defaults: {
      title,
      description,
      slug,
      canonical_url: `${seoBase}${page_path}`,
      focus_keyword: "",
      secondary_keywords: "",
      image_alt: options.image_alt ?? "",
      og_title: options.og_title ?? title,
      og_description: options.og_description ?? description,
      og_image: "",
      is_indexable: options.indexable ?? true,
      is_followable: true,
    },
  };
}

const staticPages: SeoPage[] = [
  page(
    "page:/",
    "/",
    "Home",
    "Kota Doria — Handwoven Sarees & Suits from Kota, Rajasthan",
    "Handwoven Kota Doria sarees and suit sets made by artisans of Kota, Rajasthan. Traditional khat weave, real zari, and a heritage textile house you can buy from directly.",
    {
      image_alt: "Woman wearing a cream Kota Doria saree with a maroon border in a sunlit Rajasthani courtyard",
      og_title: "Kota Doria — Handwoven Sarees & Suits from Rajasthan",
      og_description: "A heritage textile house working with artisans of Kota to weave sarees and suits for modern life.",
    },
  ),
  page(
    "page:/shop",
    "/shop",
    "Shop / All Sarees & Suits",
    "Shop Handwoven Kota Doria Sarees & Suits — Kota Doria",
    "Browse handwoven Kota Doria sarees and suits: everyday cotton, festive zari, bridal and contemporary. Filter by category, price and colour.",
    { og_title: "Shop Handwoven Kota Doria Sarees & Suits", og_description: "Handwoven Kota Doria sarees and suits, made by artisans of Kota, Rajasthan." },
  ),
  page(
    "page:/suits",
    "/suits",
    "Kota Doria Suit Sets",
    "Kota Doria Suits — Handwoven Suit Sets from Kota | Kota Doria",
    "Handwoven Kota Doria suit sets — kurta, pants and dupatta woven on the same warp by artisans of Kota, Rajasthan. Everyday cotton, festive zari and contemporary shades.",
    { og_title: "Kota Doria Suits — Handwoven Suit Sets from Kota", og_description: "Kurta, pants and dupatta, handwoven in Kota Doria by artisans of Kota, Rajasthan." },
  ),
  page(
    "page:/collections",
    "/collections",
    "Collections",
    "Collections — Handwoven Kota Doria Sarees & Suits",
    "Five collections of handwoven Kota Doria: Aranya festive weaves, Kshara everyday cotton, Vana restrained zari, Dhun contemporary drapes and Anant bridal.",
    { og_title: "Collections — Kota Doria", og_description: "Festive, everyday, zari, contemporary and bridal Kota Doria collections." },
  ),
  page(
    "page:/heritage",
    "/heritage",
    "Our Heritage",
    "Our Heritage — The Weave of Kota, Rajasthan | Kota Doria",
    "The story of Kota Doria: the khat weave, the weaving families of Kota, and how Kota Doria works with them today.",
    { image_alt: "Wooden pit looms and hanging dyed thread inside a Kota weaving workshop", og_title: "Our Heritage — The Weave of Kota, Rajasthan | Kota Doria", og_description: "The khat weave, Kota, and the weavers we buy from directly." },
  ),
  page(
    "page:/craft",
    "/craft",
    "Craft & Process",
    "Craft & Process — Thread to Finish | Kota Doria",
    "Thread, weave, craft, finish: the five stages behind every handwoven Kota Doria saree, from warping the yarn to the final fold.",
    { image_alt: "Artisans weaving Kota Doria on a wooden pit loom", og_title: "Craft & Process — Thread to Finish | Kota Doria", og_description: "The five stages behind every handwoven Kota Doria saree." },
  ),
  page(
    "page:/journal",
    "/journal",
    "Journal",
    "The Journal — Heritage, Artisans & Styling | Kota Doria",
    "A journal of Kota Doria heritage, artisan stories, craftsmanship, styling notes, new collections and festive inspiration.",
    { image_alt: "Stories and styling from the Kota Doria journal", og_title: "The Journal — Kota Doria", og_description: "Heritage, artisan stories, craftsmanship and styling from the Kota Doria studio." },
  ),
  page(
    "page:/contact",
    "/contact",
    "Contact & Client Care",
    "Contact & Client Care — Kota Doria",
    "Talk to Kota Doria client care about choosing a saree, an existing order, made-to-order bridal pieces, or care and repair.",
    { og_title: "Contact & Client Care — Kota Doria", og_description: "Client care for sizing, orders, bridal commissions and saree care." },
  ),
  page(
    "page:/privacy-policy",
    "/privacy-policy",
    "Privacy Policy",
    "Privacy Policy — Kota Doria Sarees",
    "How Kota Doria Sarees handles contact enquiries, local shopping data, cookies, analytics and third-party services.",
  ),
  page("page:/account", "/account", "Customer Account", "Your Account — Kota Doria", "Manage your Kota Doria customer account.", { indexable: false }),
  page("page:/bag", "/bag", "Shopping Bag", "Your Bag — Kota Doria", "Review the pieces in your shopping bag.", { indexable: false }),
  page("page:/checkout", "/checkout", "Checkout", "Checkout — Kota Doria", "Complete your Kota Doria order.", { indexable: false }),
  page("page:/wishlist", "/wishlist", "Wishlist", "Your Wishlist — Kota Doria", "Your saved Kota Doria pieces.", { indexable: false }),
];

function productPage(product: Product): SeoPage {
  const title = `${product.name} — Kota Doria`;
  return page(
    `product:${product.slug}`,
    `/product/${product.slug}`,
    product.name,
    title,
    product.shortDescription,
    {
      page_type: "product",
      image_alt: product.images[0]?.alt ?? "",
      og_title: title,
      og_description: product.shortDescription,
    },
  );
}

const allSeoPages: SeoPage[] = [
  ...staticPages,
  ...collections.map((collection) =>
    page(
      `collection:${collection.slug}`,
      `/collections/${collection.slug}`,
      `${collection.name} collection`,
      `${collection.name} — ${collection.subtitle} | Kota Doria`,
      collection.description,
      {
        page_type: "collection",
        image_alt: collection.imageAlt,
        og_title: `${collection.name} — ${collection.subtitle} | Kota Doria`,
        og_description: collection.description,
      },
    ),
  ),
  ...products.map(productPage),
  ...journalPosts.map((post) =>
    page(
      `article:${post.slug}`,
      `/journal/${post.slug}`,
      post.title,
      `${post.title} — Kota Doria Journal`,
      post.excerpt,
      {
        page_type: "article",
        image_alt: post.imageAlt,
        og_title: post.title,
        og_description: post.excerpt,
      },
    ),
  ),
];

export const seoPages: SeoPage[] = allSeoPages.map((pageInfo) => {
  const override = seoOverrides[pageInfo.page_path];
  if (!override) return pageInfo;

  return {
    ...pageInfo,
    defaults: {
      ...pageInfo.defaults,
      title: override.title,
      description: override.description,
      og_title: override.title,
      og_description: override.description,
    },
  };
});

export function isSeoPageType(value: string): value is SeoPageType {
  return value === "page" || value === "product" || value === "collection" || value === "article";
}

export function mergeSeoValues(pageInfo: SeoPage, saved?: Partial<SeoSettings> | null): SeoValues {
  const savedText = (key: SeoTextKey) => {
    const value = saved?.[key];
    return typeof value === "string" ? value : pageInfo.defaults[key];
  };

  return {
    title: savedText("title"),
    description: savedText("description"),
    slug: savedText("slug"),
    canonical_url: savedText("canonical_url"),
    focus_keyword: savedText("focus_keyword"),
    secondary_keywords: savedText("secondary_keywords"),
    image_alt: savedText("image_alt"),
    og_title: savedText("og_title"),
    og_description: savedText("og_description"),
    og_image: savedText("og_image"),
    is_indexable: saved?.is_indexable ?? pageInfo.defaults.is_indexable,
    is_followable: saved?.is_followable ?? pageInfo.defaults.is_followable,
  };
}

export function readPublishedSnapshot(value: SeoSettings["published_snapshot"]): SeoValues | null {
  if (value === null || Array.isArray(value) || typeof value !== "object") return null;
  const source = value;
  const stringValue = (key: keyof SeoValues) => {
    const item = source[key];
    return typeof item === "string" ? item : "";
  };
  return {
    title: stringValue("title"),
    description: stringValue("description"),
    slug: stringValue("slug"),
    canonical_url: stringValue("canonical_url"),
    focus_keyword: stringValue("focus_keyword"),
    secondary_keywords: stringValue("secondary_keywords"),
    image_alt: stringValue("image_alt"),
    og_title: stringValue("og_title"),
    og_description: stringValue("og_description"),
    og_image: stringValue("og_image"),
    is_indexable: typeof source["is_indexable"] === "boolean" ? source["is_indexable"] : true,
    is_followable: typeof source["is_followable"] === "boolean" ? source["is_followable"] : true,
  };
}