import html from "../../../assets/icono-html.webp";
import css from "../../../assets/icono-css.webp";
import js from "../../../assets/icono-js.webp";
import react from "../../../assets/icono-react.webp";
import chakra from "../../../assets/icono-chakra.webp";
import node from "../../../assets/icono-node.webp";
import api from "../../../assets/icono-api.webp";
import postgre from "../../../assets/icono-postgre.webp";
import firebase from "../../../assets/icono-firebase.webp";
import auth from "../../../assets/icono-auth.webp";
import git from "../../../assets/icono-git.webp";
import github from "../../../assets/icono-github.webp";
import vite from "../../../assets/icono-vite.webp";
import hostinger from "../../../assets/icono-hostinger.webp";
import figma from "../../../assets/icono-figma.webp";
import canva from "../../../assets/icono-canva.webp";
import wireframes from "../../../assets/icono-wireframes.webp";
import responsive from "../../../assets/icono-responsive.webp";
import claude from "../../../assets/icono-claude.webp";

/**
 * Contenido común a las variantes de "02 · Habilidades".
 *
 * Es la ÚNICA sección donde aparece el stack (el Perfil lo deriva acá con el
 * comando `stack`). Grupos, orden, nombres e íconos son los del original.
 * Lo marcado con «NUEVO» es redacción nueva para validar: el `use` de cada
 * herramienta es una descripción genérica de para qué sirve (sin niveles,
 * porcentajes ni años).
 */

export const TITLE = ["Habilidades", "& Tecnologías"];

/** Bajada corta (NUEVO). */
export const LEAD = "Las herramientas con las que diseño, construyo y publico cada proyecto.";

export const GROUPS = [
  {
    id: "frontend",
    title: "Front-End",
    blurb: "Interfaces rápidas, accesibles y pensadas para el celular.", // NUEVO
    items: [
      { id: "html", name: "HTML", icon: html, alt: "HTML", use: "Estructura semántica" }, // NUEVO (use)
      { id: "css", name: "CSS", icon: css, alt: "CSS", use: "Estilos y layout" },
      { id: "js", name: "JavaScript", icon: js, alt: "JavaScript", use: "Lógica e interacción" },
      { id: "react", name: "React.js", icon: react, alt: "React", use: "Interfaces por componentes" },
      { id: "chakra", name: "Chakra UI", icon: chakra, alt: "Chakra UI", use: "Sistema de diseño y temas" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    blurb: "Datos, usuarios e integraciones detrás de la interfaz.", // NUEVO
    items: [
      { id: "node", name: "Node.js", icon: node, alt: "Node.js", use: "Servidor y APIs" },
      { id: "auth", name: "Auth", icon: auth, alt: "Autenticación de usuarios", use: "Registro e inicio de sesión" },
      { id: "api", name: "API Rest", icon: api, alt: "Integración de APIs", use: "Integración con servicios" },
      { id: "postgre", name: "PostgreSQL", icon: postgre, alt: "PostgreSQL", use: "Base de datos relacional" },
      { id: "firebase", name: "Firebase", icon: firebase, alt: "Firebase", use: "Datos y servicios en la nube" },
    ],
  },
  {
    id: "herramientas",
    title: "Herramientas",
    blurb: "Versionado, build, publicación y asistencia en el código.", // NUEVO
    items: [
      { id: "git", name: "Git", icon: git, alt: "Git", use: "Control de versiones" },
      { id: "github", name: "GitHub", icon: github, alt: "GitHub", use: "Repositorios y colaboración" },
      { id: "vite", name: "Vite", icon: vite, alt: "Vite", use: "Entorno de desarrollo y build" },
      { id: "hostinger", name: "Hostinger", icon: hostinger, alt: "Hostinger", use: "Hosting y dominios" },
      { id: "claude", name: "Claude", icon: claude, alt: "Claude", use: "Asistente de IA para el código" },
    ],
  },
  {
    id: "diseno",
    title: "UX/UI Design",
    blurb: "De la idea al prototipo, antes de escribir código.", // NUEVO
    items: [
      { id: "figma", name: "Figma", icon: figma, alt: "Figma", use: "Diseño de interfaces" },
      { id: "canva", name: "Canva", icon: canva, alt: "Canva", use: "Piezas gráficas" },
      { id: "wireframes", name: "Wireframes", icon: wireframes, alt: "Wireframes y prototipado", use: "Estructura y prototipos" },
      { id: "responsive", name: "Responsive", icon: responsive, alt: "Diseño responsive", use: "Adaptado a cada pantalla" },
    ],
  },
];

export const ALL_ITEMS = GROUPS.flatMap((g) => g.items.map((it) => ({ ...it, group: g.id, groupTitle: g.title })));

export const TOTAL = ALL_ITEMS.length;

/** Curva de easing compartida con el Perfil. */
export const EASE = [0.22, 1, 0.36, 1];
