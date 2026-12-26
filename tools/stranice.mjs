/* Pokrenite nakon promjene index.html, naslova/opisa ili adrese: node tools/stranice.mjs
   index.html je izvor i engleska (glavna) stranica. Iz njega nastaju hr.html, de.html i it.html,
   a kad je siteUrl upisan, i sitemap.xml i robots.txt. Cijene i zauzetost ne trebaju ovo. */
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import vm from "node:vm";
process.chdir(new URL("..", import.meta.url).pathname);
const window = {}; vm.runInNewContext(readFileSync("content.js", "utf8"), { window });
const S = window.SITE, T = window.I18N, base = S.siteUrl.replace(/\/+$/, "");
if (base && !/^https:\/\/[^/]+$/.test(base)) throw new Error('siteUrl mora biti oblika "https://domena.com"');
const LANGS = { en: "en_GB", hr: "hr_HR", de: "de_DE", it: "it_IT" };
const url = l => `${base}/${l === "en" ? "" : l}`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const src = readFileSync("index.html", "utf8");

function seo(l) {
  const t = k => T[l][k], f = S.facts;
  const ld = {
    "@context": "https://schema.org", "@type": "VacationRental", name: "Villa Maria Nives", identifier: "villa-maria-nives-rovinj",
    description: t("meta.desc"), ...(base && { url: url(l), image: S.photos.slice(0, 10).map(p => `${base}/${p.src}`) }),
    address: { "@type": "PostalAddress", streetAddress: "Cocaletto 93b", postalCode: "52210", addressLocality: "Rovinj", addressRegion: "Istra", addressCountry: "HR" },
    geo: { "@type": "GeoCoordinates", latitude: 45.05698, longitude: 13.6945 },
    telephone: S.phone, knowsLanguage: ["hr", "en", "de", "it"], sameAs: [S.bookingUrl],
    containsPlace: { "@type": "Accommodation", additionalType: "EntirePlace", occupancy: { "@type": "QuantitativeValue", value: f.guests },
      numberOfBedrooms: f.bedrooms, numberOfBathroomsTotal: f.bathrooms, floorSize: { "@type": "QuantitativeValue", value: f.size, unitCode: "MTK" },
      amenityFeature: [["wifi", true], ["parkingType", "Free"], ["ac", true], ["kitchen", true]].map(([name, value]) => ({ "@type": "LocationFeatureSpecification", name, value })) },
  };
  return [
    `<title>${esc(t("meta.title"))}</title>`,
    `<meta name="description" content="${esc(t("meta.desc"))}">`,
    ...(base ? [`<link rel="canonical" href="${url(l)}">`, ...Object.keys(LANGS).map(x => `<link rel="alternate" hreflang="${x}" href="${url(x)}">`), `<link rel="alternate" hreflang="x-default" href="${url("en")}">`] : []),
    `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="Villa Maria Nives">`,
    `<meta property="og:title" content="${esc(t("meta.title"))}">`, `<meta property="og:description" content="${esc(t("meta.desc"))}">`, `<meta property="og:locale" content="${LANGS[l]}">`,
    ...(base ? [`<meta property="og:url" content="${url(l)}">`, `<meta property="og:image" content="${base}/images/dijeljenje.jpg">`, `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`] : []),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
  ].map(x => "  " + x).join("\n");
}
for (const l of Object.keys(LANGS)) {
  let n = 0;
  const out = src
    .replace(/<html [^>]*>/, l === "en" ? '<html lang="en">' : `<html lang="${l}" data-lang="${l}">`)
    .replace(/(<!-- SEO:.*?-->\n)[\s\S]*?( *<!-- \/SEO -->)/, (_, a, b) => { n++; return `${a}${seo(l)}\n${b}`; })
    .replace(/(<(\w+)[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(?=<\/\2>)/g, (_, open, tag, k) => { const v = T[l][k] ?? T.en[k]; if (typeof v !== "string") throw new Error(`${l}: nema teksta ${k}`); return open + esc(v); });
  if (n !== 1) throw new Error("SEO oznake nisu nađene u index.html");
  writeFileSync(l === "en" ? "index.html" : `${l}.html`, out);
}
if (base) {
  const alts = Object.keys(LANGS).map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${url(x)}"/>`).join("");
  writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${Object.keys(LANGS).map(l => `<url><loc>${url(l)}</loc>${alts}</url>`).join("\n")}\n</urlset>\n`);
  writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
} else for (const f of ["sitemap.xml", "robots.txt"]) rmSync(f, { force: true });
console.log(base ? `Gotovo za ${base}` : "Gotovo. siteUrl je prazan, pa adrese, sitemap i slika za dijeljenje još nisu upisane.");
