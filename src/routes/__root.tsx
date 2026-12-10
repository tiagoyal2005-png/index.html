import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactElement, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "@/lib/store";
import { GA_MEASUREMENT_ID } from "@/lib/ga-id";
import { site } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { readPublishedSnapshot, seoPages, type SeoPage, type SeoValues } from "@/lib/seo";

function setMetaTag(attribute: "name" | "property", key: string, value: string) {
  const tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!value) {
    tag?.remove();
    return;
  }

  const nextTag = tag ?? document.createElement("meta");
  if (!tag) {
    nextTag.setAttribute(attribute, key);
    document.head.append(nextTag);
  }
  nextTag.content = value;
}

function setCanonical(url: string) {
  const tag = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) {
    tag?.remove();
    return;
  }

  const nextTag = tag ?? document.createElement("link");
  if (!tag) {
    nextTag.rel = "canonical";
    document.head.append(nextTag);
  }
  nextTag.href = url;
}

function applySeoValues(page: SeoPage, values: SeoValues) {
  const canonical = values.is_indexable
    ? values.canonical_url || page.defaults.canonical_url
    : "";
  const image = values.og_image;
  let validImage = "";
  if (image) {
    try {
      const parsed = new URL(image);
      if (parsed.protocol === "https:") validImage = image;
    } catch {
      validImage = "";
    }
  }

  document.title = values.title || page.defaults.title;
  setMetaTag("name", "description", values.description);
  setMetaTag("name", "robots", `${values.is_indexable ? "index" : "noindex"}, ${values.is_followable ? "follow" : "nofollow"}`);
  setMetaTag("property", "og:site_name", "Kota Doria");
  setMetaTag("property", "og:title", values.og_title || values.title);
  setMetaTag("property", "og:description", values.og_description || values.description);
  setMetaTag("property", "og:url", canonical);
  setMetaTag("property", "og:type", page.page_type === "product" ? "product" : page.page_type === "article" ? "article" : "website");
  setMetaTag("property", "og:image", validImage);
  setMetaTag("property", "og:image:alt", validImage ? values.image_alt : "");
  setMetaTag("name", "twitter:card", validImage ? "summary_large_image" : "summary");
  setMetaTag("name", "twitter:title", values.og_title || values.title);
  setMetaTag("name", "twitter:description", values.og_description || values.description);
  setMetaTag("name", "twitter:image", validImage);
  setMetaTag("name", "twitter:image:alt", validImage ? values.image_alt : "");
  setCanonical(canonical);
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-6xl font-light">404</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          This page has been moved or never existed.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-block bg-primary px-8 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground"
        >
          Shop sarees
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps): ReactElement {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl font-light">This page didn't load</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Something went wrong on our end. Try again, or return to the shop.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="bg-primary px-8 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground"
          >
            Try again
          </button>
          <a
            href="/"
            className="border border-foreground/25 px-8 py-3 text-xs uppercase tracking-[0.2em]"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kota Doria — Handwoven Sarees & Suits from Rajasthan" },
      { name: "description", content: site.statement },
      { property: "og:site_name", content: "Kota Doria" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "google-site-verification", content: "k6E_M__7GvdGowDh-hgZg5qvf_COspp58YEB-be1Okw" },
      { name: "theme-color", content: "#F5EBDD" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300&family=Jost:wght@300;400;500&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Kota Doria",
          description: site.statement,
          ...(site.contact.email ? { email: `mailto:${site.contact.email}` } : {}),
          ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
          url: `https://${site.domain}`,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Kota",
            addressRegion: "Rajasthan",
            addressCountry: "IN",
          },
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager (head) — GTM-5TKM4W4V */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\nnew Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\nj=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n})(window,document,'script','dataLayer','GTM-5TKM4W4V');`,
          }}
        />
        {/* End Google Tag Manager */}
        {/* Microsoft Clarity — ym4v1ke1nw */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "ym4v1ke1nw");`,
          }}
        />
        {/* End Microsoft Clarity */}
        {/* Meta Pixel Code — 969928856126967 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)\n{if(f.fbq)return;n=f.fbq=function(){n.callMethod?\nn.callMethod.apply(n,arguments):n.queue.push(arguments)};\nif(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';\nn.queue=[];t=b.createElement(e);t.async=!0;\nt.src=v;s=b.getElementsByTagName(e)[0];\ns.parentNode.insertBefore(t,s)}(window, document,'script',\n'https://connect.facebook.net/en_US/fbevents.js');\nfbq('init', '969928856126967');\nfbq('track', 'PageView');`,
          }}
        />
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=969928856126967&ev=PageView&noscript=1" />`,
          }}
        />
        {/* End Meta Pixel Code */}
        {/* Google tag (gtag.js) — GOOGLE_ANALYTICS_MEASUREMENT_ID */}
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', '${GA_MEASUREMENT_ID}');`,
          }}
        />
        {/* End Google tag (gtag.js) */}
        <HeadContent />
      </head>
      <body>
        {/* Google Tag Manager (noscript) — GTM-5TKM4W4V */}
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5TKM4W4V" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          }}
        />
        {/* End Google Tag Manager (noscript) */}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
    const page = seoPages.find((entry) => entry.page_path === normalizedPath);
    if (!page) return;

    applySeoValues(page, page.defaults);
    let cancelled = false;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from("page_seo_settings")
          .select("page_key, published_snapshot")
          .eq("page_key", page.page_key)
          .not("published_snapshot", "is", null)
          .maybeSingle();
        if (cancelled || error || !data) return;
        const published = readPublishedSnapshot(data.published_snapshot);
        if (published) applySeoValues(page, published);
      } catch {
        // The static page metadata remains the fallback if the public settings read fails.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, pathname]);

  if (isAdmin) {
    // Admin CRM is kept separate from the storefront chrome.
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <Toaster />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main id="main" className="flex-1">
            {/* Required: nested routes render here. */}
            <Outlet />
          </main>
          <Footer />
          <WhatsAppButton />
          <Toaster />
        </div>
      </StoreProvider>
    </QueryClientProvider>
  );
}
