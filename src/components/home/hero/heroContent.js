import { BRAND } from "../../../config/brand";

/**
 * Contenido común a todas las variantes del Hero de la home. Las opciones
 * cambian la puesta en escena, no el mensaje: nombre, claim, especialidad,
 * métricas y CTAs salen siempre de acá (y las métricas, de BRAND).
 */
export const FIRST_NAME = "MATÍAS";
export const LAST_NAME = "GUNSETT";
export const CLAIM = "Front-End Dev · React.js";
export const SPECIALTY = BRAND.role; // "Landing Deportiva"
export const SPECIALTY_BRAND = BRAND.service; // "SportFolio"
export const STATS = BRAND.stats;

export const ACTIONS = [
  { label: "Ver proyectos", sectionId: "proyectos", variant: "primary" },
  { label: "Contacto", sectionId: "contacto", variant: "secondary" },
];

export const STACK = ["React", "Vite", "Chakra UI", "Framer Motion", "Node.js", "Firebase", "PostgreSQL", "Figma"];

export const AVATAR_ALT = "Ilustración 3D de Matías Gunsett";
