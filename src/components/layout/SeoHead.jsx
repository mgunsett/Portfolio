import { useEffect } from "react";
import { headTags } from "../../config/seo";

/** Crea o actualiza un <meta> por name o property. */
const setMeta = (attr, key, content) => {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
};

/** Crea o actualiza un <link> por rel. */
const setLink = (rel, href) => {
  let tag = document.head.querySelector(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute("href", href);
};

/**
 * Sincroniza el <head> con la ruta al navegar dentro de la SPA.
 *
 * Los textos salen de config/seo.js, la misma fuente con la que el build
 * escribe el HTML estático de cada ruta: lo que ve Google al renderizar y lo
 * que ven los scrapers de redes (que no ejecutan JS) es idéntico.
 */
const SeoHead = ({ path = "/" }) => {
  useEffect(() => {
    const { title, canonical, meta, jsonLd } = headTags(path);

    document.title = title;
    meta.forEach(([attr, key, content]) => setMeta(attr, key, content));
    setLink("canonical", canonical);

    // Reescribe el <script> que ya viene en el HTML en vez de sumar un segundo.
    let script = document.head.querySelector('script[type="application/ld+json"]');
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [path]);

  return null;
};

export default SeoHead;
