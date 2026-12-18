/**
 * SEO del sitio: fuente única de títulos, descripciones, imágenes para redes y
 * datos estructurados de cada ruta.
 *
 * La usan dos lados:
 * - `SeoHead.jsx`, que reescribe el <head> al navegar dentro de la SPA.
 * - El plugin `seoPages` de vite.config.js, que escribe estas mismas etiquetas
 *   en el HTML estático de cada ruta (dist/index.html y dist/sportfolio.html).
 *   Es lo que leen WhatsApp, LinkedIn, X, Facebook y Slack: sus scrapers no
 *   ejecutan JavaScript, así que sin HTML propio /sportfolio mostraría la
 *   tarjeta del portfolio.
 *
 * Por eso este archivo no importa nada de React ni assets: solo datos.
 */
import { BRAND } from "./brand.js";
import { PLANS } from "../components/sportfolio/planes/plans.js";

export const SITE_URL = BRAND.siteUrl;
export const LOCALE = "es_AR";
export const LANG = "es-AR";
export const THEME_COLOR = "#0B0B0B";

/** Tamaño de las imágenes OG: 1200×630 es el formato que todas las redes recortan bien. */
export const OG_SIZE = { width: 1200, height: 630 };

/** URL absoluta sin barra final (la home queda como el dominio pelado). */
export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path === "/" ? "/" : path.replace(/\/+$/, "")}`;

export const PAGES = {
  "/": {
    path: "/",
    // <title>: lo que muestra Google. Corto, con las palabras que se buscan.
    title: "Matías Gunsett · Desarrollador Front-End React | Webs a medida",
    description:
      "Desarrollador Front-End en Argentina especializado en React: landing pages y aplicaciones web a medida, rápidas y optimizadas para buscadores. Creador de SportFolio.",
    // og:title: lo que se ve al compartir el link; puede ser más humano.
    ogTitle: "Matías Gunsett — Desarrollador Front-End React",
    ogDescription:
      "Landing pages y aplicaciones web a medida, rápidas y pensadas para el usuario final. Mirá proyectos, stack y cómo trabajo.",
    image: "/og/portfolio.jpg",
    imageAlt:
      "Matías Gunsett, desarrollador Front-End React: landing pages y aplicaciones web a medida",
    siteName: BRAND.person,
    changefreq: "monthly",
    priority: "1.0",
  },
  "/sportfolio": {
    path: "/sportfolio",
    title: "SportFolio | Páginas web para futbolistas profesionales",
    description:
      "Landing pages y sitios web para jugadores de fútbol: perfil, estadísticas, trayectoria y videos en una web propia para clubes y representantes. Por Matías Gunsett y LED Sports.",
    ogTitle: "SportFolio — La web profesional de cada futbolista",
    ogDescription:
      "Diseñamos la landing page de jugadores profesionales: trayectoria, estadísticas y highlights en un sitio propio, listo para clubes y representantes.",
    image: "/og/sportfolio.jpg",
    imageAlt:
      "SportFolio: landing pages para futbolistas profesionales, por Matías Gunsett",
    siteName: `${BRAND.service} · ${BRAND.person}`,
    changefreq: "weekly",
    priority: "0.9",
  },
};

/** Normaliza "/sportfolio/" → "/sportfolio" y cae en la home si la ruta no existe. */
export const pageFor = (pathname = "/") => {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PAGES[clean] ?? PAGES["/"];
};

/* ------------------------------------------------------------------ */
/* Datos estructurados (schema.org, JSON-LD)                           */
/* ------------------------------------------------------------------ */

const ID = {
  person: `${SITE_URL}/#person`,
  website: `${SITE_URL}/#website`,
  service: `${SITE_URL}/sportfolio#service`,
};

const person = () => ({
  "@type": "Person",
  "@id": ID.person,
  name: BRAND.person,
  url: absoluteUrl("/"),
  image: absoluteUrl(PAGES["/"].image),
  jobTitle: "Desarrollador Front-End React",
  description: BRAND.claimDev,
  email: `mailto:${BRAND.email}`,
  address: { "@type": "PostalAddress", addressCountry: "AR" },
  knowsLanguage: ["es", "en"],
  knowsAbout: [
    "React",
    "JavaScript",
    "Chakra UI",
    "Vite",
    "Framer Motion",
    "GSAP",
    "Diseño web",
    "Landing pages",
    "SEO técnico",
    "Pasarelas de pago",
  ],
  sameAs: [
    BRAND.social.linkedin,
    BRAND.social.github,
    BRAND.social.instagram,
    BRAND.social.threads,
  ].filter(Boolean),
});

const website = () => ({
  "@type": "WebSite",
  "@id": ID.website,
  url: absoluteUrl("/"),
  name: BRAND.person,
  alternateName: ["Matías Gunsett Portfolio", BRAND.service].filter(Boolean),
  inLanguage: LANG,
  publisher: { "@id": ID.person },
});

const sportfolioService = (page) => ({
  "@type": "Service",
  "@id": ID.service,
  name: BRAND.service,
  url: absoluteUrl(page.path),
  serviceType: "Diseño y desarrollo de páginas web para futbolistas",
  description: page.description,
  image: absoluteUrl(page.image),
  brand: { "@type": "Brand", name: BRAND.service },
  provider: { "@id": ID.person },
  areaServed: [
    { "@type": "Country", name: "Argentina" },
    { "@type": "Place", name: "Latinoamérica" },
  ],
  audience: {
    "@type": "Audience",
    audienceType: "Futbolistas profesionales, representantes y clubes",
  },
  sameAs: [BRAND.social.instagramService].filter(Boolean),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: `Planes ${BRAND.service}`,
    itemListElement: PLANS.map((plan) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: plan.name,
        description: `${plan.audience} ${plan.features.join(". ")}.`,
      },
    })),
  },
});

const breadcrumbs = (page) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Portfolio", item: absoluteUrl("/") },
    ...(page.path === "/"
      ? []
      : [{ "@type": "ListItem", position: 2, name: BRAND.service, item: absoluteUrl(page.path) }]),
  ],
});

/** El grafo completo de una ruta: persona y sitio siempre, más lo propio de la página. */
export const buildJsonLd = (pathname) => {
  const page = pageFor(pathname);
  const url = absoluteUrl(page.path);
  const isHome = page.path === "/";

  const webPage = {
    "@type": isHome ? "ProfilePage" : "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: LANG,
    isPartOf: { "@id": ID.website },
    primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(page.image), ...OG_SIZE },
    breadcrumb: breadcrumbs(page),
    ...(isHome ? { mainEntity: { "@id": ID.person } } : { about: { "@id": ID.service } }),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [person(), website(), webPage, ...(isHome ? [] : [sportfolioService(page)])],
  };
};

/* ------------------------------------------------------------------ */
/* Etiquetas del <head>                                                */
/* ------------------------------------------------------------------ */

/**
 * Lista de etiquetas de una ruta, en formato neutro: la convierte a HTML el
 * plugin de build y la aplica sobre el DOM SeoHead. Así ambos escriben lo mismo.
 */
export const headTags = (pathname) => {
  const page = pageFor(pathname);
  const url = absoluteUrl(page.path);
  const image = absoluteUrl(page.image);

  return {
    title: page.title,
    canonical: url,
    meta: [
      ["name", "description", page.description],
      ["name", "author", BRAND.person],
      ["name", "robots", "index, follow, max-image-preview:large, max-snippet:-1"],
      ["name", "theme-color", THEME_COLOR],

      ["property", "og:type", "website"],
      ["property", "og:site_name", page.siteName],
      ["property", "og:locale", LOCALE],
      ["property", "og:url", url],
      ["property", "og:title", page.ogTitle],
      ["property", "og:description", page.ogDescription],
      ["property", "og:image", image],
      ["property", "og:image:secure_url", image],
      ["property", "og:image:type", "image/jpeg"],
      ["property", "og:image:width", String(OG_SIZE.width)],
      ["property", "og:image:height", String(OG_SIZE.height)],
      ["property", "og:image:alt", page.imageAlt],

      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", page.ogTitle],
      ["name", "twitter:description", page.ogDescription],
      ["name", "twitter:image", image],
      ["name", "twitter:image:alt", page.imageAlt],
    ],
    jsonLd: buildJsonLd(page.path),
  };
};
