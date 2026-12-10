import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { seoOverrides } from "../src/data/seo-overrides.js";

const siteOrigin = "https://kotadoriasarees.shop";
const outputDirectory = path.resolve("dist/client");
const manifestPath = path.join(outputDirectory, "pages.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

if (!Array.isArray(manifest.pages)) {
  throw new Error("Static route manifest does not contain a pages list.");
}

function normalizePath(value) {
  const withoutTrailingSlashes = value.replace(/\/+$/, "");
  if (!withoutTrailingSlashes || withoutTrailingSlashes === "/") return "/";
  return `/${withoutTrailingSlashes.split("/").filter(Boolean).join("/")}`;
}

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeText(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function getAttribute(tag, attribute) {
  const pattern = new RegExp(`\\b${attribute}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = tag.match(pattern);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
}

function setAttribute(tag, attribute, value) {
  const pattern = new RegExp(`\\b${attribute}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+)`, "i");
  const replacement = `${attribute}="${escapeAttribute(value)}"`;
  if (pattern.test(tag)) return tag.replace(pattern, replacement);
  return tag.replace(/\/?\s*>$/, (closing) => ` ${replacement}${closing}`);
}

function insertIntoHead(html, markup) {
  if (!/<\/head>/i.test(html)) throw new Error("A prerendered page has no closing head tag.");
  return html.replace(/<\/head>/i, `${markup}\n</head>`);
}

function setTitle(html, title) {
  const titleTag = `<title>${escapeText(title)}</title>`;
  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(html)) {
    return html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, titleTag);
  }
  return insertIntoHead(html, titleTag);
}

function setMeta(html, attribute, key, content) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]);
  let inserted = false;

  for (const tag of tags) {
    if (getAttribute(tag, attribute) !== key) continue;
    if (inserted) {
      html = html.replace(tag, "");
      continue;
    }
    html = html.replace(tag, setAttribute(tag, "content", content));
    inserted = true;
  }

  if (!inserted) {
    html = insertIntoHead(
      html,
      `<meta ${attribute}="${escapeAttribute(key)}" content="${escapeAttribute(content)}">`,
    );
  }
  return html;
}

function setCanonical(html, canonicalUrl) {
  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    const relValues = getAttribute(tag, "rel").toLowerCase().split(/\s+/);
    return relValues.includes("canonical") ? "" : tag;
  });
  return insertIntoHead(
    html,
    `<link rel="canonical" href="${escapeAttribute(canonicalUrl)}">`,
  );
}

function htmlPathFor(routePath) {
  const segments = routePath.split("/").filter(Boolean);
  const candidate = path.resolve(outputDirectory, ...segments, "index.html");
  if (!candidate.startsWith(`${outputDirectory}${path.sep}`)) {
    throw new Error(`Route path escaped the static output directory: ${routePath}`);
  }
  return candidate;
}

function xmlEscape(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const includedPaths = new Set();
const sitemapUrls = [];

for (const page of manifest.pages) {
  if (typeof page.path !== "string" || page.sitemap?.exclude === true) continue;
  if (page.path.includes("?") || page.path.includes("#")) continue;

  const routePath = normalizePath(page.path);
  if (includedPaths.has(routePath)) continue;
  includedPaths.add(routePath);

  const htmlPath = htmlPathFor(routePath);
  let html = await readFile(htmlPath, "utf8");
  const canonicalUrl = `${siteOrigin}${routePath === "/" ? "/" : routePath}`;
  const override = seoOverrides[routePath];

  if (override) {
    html = setTitle(html, override.title);
    html = setMeta(html, "name", "description", override.description);
    html = setMeta(html, "property", "og:title", override.title);
    html = setMeta(html, "property", "og:description", override.description);
    html = setMeta(html, "name", "twitter:title", override.title);
    html = setMeta(html, "name", "twitter:description", override.description);
  }

  html = setMeta(html, "property", "og:url", canonicalUrl);
  html = setCanonical(html, canonicalUrl);
  await writeFile(htmlPath, html);
  sitemapUrls.push(canonicalUrl);
}

for (const routePath of Object.keys(seoOverrides)) {
  if (!includedPaths.has(normalizePath(routePath))) {
    throw new Error(`Spreadsheet SEO page is missing from static routes: ${routePath}`);
  }
}

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`),
  "</urlset>",
  "",
].join("\n");

await writeFile(path.join(outputDirectory, "sitemap.xml"), sitemapXml);
console.log(`Generated ${sitemapUrls.length} static sitemap URLs and canonical links.`);