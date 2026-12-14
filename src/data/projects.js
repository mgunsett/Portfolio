import ledsports from "../assets/proyects/ledsports.webp";
import gonzaloPiovi from "../assets/proyects/gonzalopiovi.webp";
import moonSports from "../assets/proyects/moonsports.webp";
import guidoMainero from "../assets/proyects/guidomainero.webp";
import luisRamos from "../assets/proyects/luisramos.webp";
import ronaldoMartinez from "../assets/proyects/ronaldomartinez.webp";
import vilanova from "../assets/proyects/vilanova.webp";
import bereal from "../assets/proyects/bereal.webp";
import balenza from "../assets/proyects/balenza.webp";

export const projects = [
  {
    slug: "ledsports",
    name: "LedSports",
    category: "Marketing Deportivo",
    title: "Agencia de Marketing Deportivo" ,
    year: "2025",
    description:
       `Sitio corporativo de servicios, ficha de jugadores personalizada, 
        estrategias de patrocinio orientadas a marcas y entidades deportivas.`,
    tech: ["React", "Firebase", "Chakra UI", "Framer Motion", "Vite", "React Router"],
    cover: ledsports,
    url: "https://ledsportsmarketing.com/"
  },
  {
    slug: "gonzalo_piovi",
    name: "Gonzalo Piovi",
    category: "Sportfolio Profesional",
    title: "Portfolio Profesional de Gonzalo Piovi",
    year: "2026",
    description:
      "Sitio oficial del defensor central argentino de Cruz Azul: estadísticas, carrera, galería y contacto con representantes.",
    tech: ["React", "Chakra UI", "Framer Motion", "GSAP", "Firebase", "Vite", "React Router"],
    cover: gonzaloPiovi,
    url: "https://gonzalopiovi.com/"
  },
  {
    // TODO: año estimado (repo clonado superficial, solo se ve el último commit).
    slug: "moon_sports_group",
    name: "Moon Sports Group",
    category: "Agencia de Representación",
    title: "Agencia de Representación de Futbolistas",
    year: "2026",
    description:
      "Sitio institucional de una agencia que representa futbolistas y técnicos en Sudamérica: contratos, transferencias, asesoría legal y gestión de imagen.",
    tech: ["React", "Chakra UI", "Framer Motion", "GSAP", "Firebase", "Vite", "React Router"],
    cover: moonSports,
    url: "https://moonsports-group.com/"
  },
  {
    // TODO: año estimado (repo clonado superficial, solo se ve el último commit).
    slug: "guido_mainero",
    name: "Guido Mainero",
    category: "Sportfolio Profesional",
    title: "Portfolio Profesional de Guido Mainero",
    year: "2026",
    description:
      "Sitio personal del mediocampista profesional con estadísticas, videos, galería de fotos, prensa y contacto.",
    tech: ["React", "Chakra UI", "Framer Motion", "GSAP", "Firebase", "Vite", "React Router"],
    cover: guidoMainero,
    url: "https://guidomainero.com/"
  },
  {
    // TODO: año estimado (repo clonado superficial, solo se ve el último commit).
    slug: "luis_ramos",
    name: "Luis Ramos",
    category: "Sportfolio Profesional",
    title: "Portfolio Profesional de Luis Ramos",
    year: "2026",
    description:
      "Sitio oficial del delantero con estadísticas, trayectoria, goles en video, fotos, prensa y contacto.",
    tech: ["React", "Chakra UI", "Framer Motion", "GSAP", "Firebase", "Vite", "React Router"],
    cover: luisRamos,
    url: "https://luisramos9.com/"
  },
  {
    // TODO: año estimado (repo clonado superficial, solo se ve el último commit).
    slug: "ronaldo_martinez",
    name: "Ronaldo Martínez",
    category: "Sportfolio Profesional",
    title: "Portfolio Profesional de Ronaldo Martínez",
    year: "2026",
    description:
      "Sitio oficial del delantero paraguayo de Vélez Sarsfield con estadísticas, videos, prensa y contacto profesional.",
    tech: ["React", "Chakra UI", "Framer Motion", "GSAP", "Firebase", "Vite", "React Router"],
    cover: ronaldoMartinez,
    url: "https://ronaldomartinez.com/"
  },
  {
    slug: "vilanova_sf",
    name: "Vilanova Sf",
    category: "Tienda Online",
    title: "Tienda Online Indumentaria Surfwear",
    year: "2025",
    description:
      "Base de datos de productos, catálogo, carrito, autenticación, pasarela de pago y panel de administración para gestión de inventario y pedidos.",
    tech: ["React", "Framer Motion", "Vite", "Chakra UI", "Firebase", "Mercado Pago", "React Router", "Claude AI"],
    cover: vilanova,
    url: "https://vilanovasf.netlify.app/"
  },
  {
    slug: "be_real_clothes",
    name: "Be Real Clothes",
    category: "Tienda Online",
    title: "Tienda Online Indumentaria Urbana",
    year: "2024",
    description:
      "E-commerce con base de datos de productos, catálogo, carrito, autenticación y pasarela de pago.",
    tech: ["React", "Framer Motion", "Vite", "Chakra UI", "Firebase", "Mercado Pago"],
    cover: bereal,
    url: "https://berealclothes.com/"
  },
  {
    // TODO: `year` y `tech` quedaron estimados. El año se ve en la card.
    slug: "balenza_studio",
    name: "Balenza Studio",
    category: "Tienda Online",
    title: "Tienda Online Indumentaria Femenina",
    year: "2025",
    description:
      "E-commerce de indumentaria con catálogo por categorías, carrito, cuenta de usuario, envíos a todo el país y descuento por transferencia o efectivo.",
    tech: ["React"],
    cover: balenza,
    url: "https://balenzastudio.netlify.app/"
  },
];
