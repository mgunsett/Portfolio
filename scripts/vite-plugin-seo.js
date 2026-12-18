/**
 * Plugin de Vite que le da a cada ruta su propio HTML estático con SEO.
 *
 * La web es una SPA: Netlify devuelve el mismo index.html para cualquier ruta.
 * Google ejecuta JS y termina viendo lo que escribe SeoHead, pero WhatsApp,
 * LinkedIn, X, Facebook o Slack leen el HTML tal como llega. Sin esto, un link
 * a /sportfolio mostraría la tarjeta (título e imagen) del portfolio.
 *
 * Qué hace:
 * - En dev y en build, reemplaza `<!-- seo:head -->` y `<!-- seo:noscript -->`
 *   de index.html con las etiquetas de la home.
 * - Al terminar el build, copia dist/index.html a dist/sportfolio.html con las
 *   etiquetas de /sportfolio (mismo bundle, solo cambia el <head>).
 * - Genera dist/sitemap.xml con la fecha del build.
 *
 * Los textos salen de src/config/seo.js, igual que en SeoHead.
 */
import fs from "node:fs";
import path from "node:path";
import { PAGES, headTags, absoluteUrl } from "../src/config/seo.js";
import { BRAND } from "../src/config/brand.js";

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const START = "<!-- seo:start -->";
const END = "<!-- seo:end -->";
const NS_START = "<!-- seo-noscript:start -->";
const NS_END = "<!-- seo-noscript:end -->";

const headHtml = (route) => {
  const { title, canonical, meta, jsonLd } = headTags(route);
  const lines = [
    `<title>${esc(title)}</title>`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    ...meta.map(([attr, key, content]) => `<meta ${attr}="${key}" content="${esc(content)}" />`),
    // "</" dentro del JSON cortaría el <script>: se escapa por las dudas.
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ];
  return `${START}\n    ${lines.join("\n    ")}\n    ${END}`;
};

/**
 * Contenido para quien llega sin JavaScript (algunos buscadores y lectores):
 * qué es la página y los links a la otra ruta y al contacto.
 */
const noscriptHtml = (route) => {
  const page = PAGES[route];
  const other = route === "/" ? PAGES["/sportfolio"] : PAGES["/"];
  const otherLabel = route === "/" ? `${BRAND.service}: webs para futbolistas` : "Portfolio de Matías Gunsett";
  return `${NS_START}
    <noscript>
      <main style="font-family:sans-serif;max-width:720px;margin:4rem auto;padding:0 1.5rem;color:#F5F0E6;background:#0B0B0B">
        <h1>${esc(page.ogTitle)}</h1>
        <p>${esc(page.description)}</p>
        <p>
          <a href="${esc(absoluteUrl(other.path))}" style="color:#E8D5A3">${esc(otherLabel)}</a> ·
          <a href="mailto:${esc(BRAND.email)}" style="color:#E8D5A3">${esc(BRAND.email)}</a> ·
          <a href="${esc(BRAND.social.linkedin)}" style="color:#E8D5A3">LinkedIn</a>
        </p>
      </main>
    </noscript>
    ${NS_END}`;
};

const replaceBlock = (html, start, end, replacement) => {
  const from = html.indexOf(start);
  const to = html.indexOf(end);
  if (from === -1 || to === -1) throw new Error(`[seo] Falta el bloque ${start} en index.html`);
  return html.slice(0, from) + replacement + html.slice(to + end.length);
};

const sitemapXml = () => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.values(PAGES)
    .map(
      (page) => `  <url>
    <loc>${absoluteUrl(page.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <image:image>
      <image:loc>${absoluteUrl(page.image)}</image:loc>
    </image:image>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
};

export default function seoPages() {
  let outDir = "dist";

  return {
    name: "seo-pages",

    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },

    transformIndexHtml: {
      order: "pre",
      handler: (html) =>
        html
          .replace("<!-- seo:head -->", headHtml("/"))
          .replace("<!-- seo:noscript -->", noscriptHtml("/")),
    },

    closeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return; // dev o build fallido

      const home = fs.readFileSync(indexPath, "utf8");
      for (const route of Object.keys(PAGES)) {
        if (route === "/") continue;
        let html = replaceBlock(home, START, END, headHtml(route));
        html = replaceBlock(html, NS_START, NS_END, noscriptHtml(route));
        fs.writeFileSync(path.join(outDir, `${route.slice(1)}.html`), html);
      }

      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml());
    },
  };
}
