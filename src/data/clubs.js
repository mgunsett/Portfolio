import { livePlayers } from "./players";

/**
 * Clubes que cuelgan en el vestuario del Hero.
 *
 * Colores y patrón de cada camiseta + escudo real (CDN de football-logos.cc,
 * PNG 512x512). `aliases` mapea el texto libre de `player.club` en players.js
 * al club, así no hay que duplicar jugadores acá.
 *
 * pattern: "solid" | "stripes" | "v" | "band" | "halves"
 */
const crest = (country, file) =>
  `https://assets.football-logos.cc/logos/${country}/512x512/${file}.png`;

export const CLUBS = [
  {
    id: "universitario",
    crest: crest("peru", "universitario.44477a49"),
    name: "Universitario",
    country: "Perú",
    aliases: ["Universitario"],
    kit: { pattern: "solid", base: "#F1E6CC", accent: "#7E1A2B", trim: "#7E1A2B", ink: "#7E1A2B" },
  },
  {
    id: "cruz-azul",
    crest: crest("mexico", "cruz-azul.362dd0d8"),
    name: "Cruz Azul",
    country: "México",
    aliases: ["Cruz Azul"],
    kit: { pattern: "solid", base: "#1446A0", accent: "#0B2E6E", trim: "#F5F5F5", ink: "#F5F5F5" },
  },
  {
    id: "cusco",
    crest: crest("peru", "cusco.1a6f0822"),
    name: "Cusco FC",
    country: "Perú",
    aliases: ["Cusco FC", "Cusco"],
    kit: { pattern: "solid", base: "#6EC1EA", accent: "#F2C230", trim: "#13325B", ink: "#13325B" },
  },
  {
    id: "alianza",
    crest: crest("peru", "alianza-lima.bf26e02b"),
    name: "Alianza Lima",
    country: "Perú",
    aliases: ["Alianza Lima"],
    kit: { pattern: "stripes", base: "#F5F5F5", accent: "#0F2557", trim: "#0F2557", ink: "#F5F5F5", inkStroke: "#0F2557" },
  },
  {
    id: "velez",
    crest: crest("argentina", "velez-sarsfield.1f962690"),
    name: "Vélez Sarsfield",
    short: "Vélez",
    country: "Argentina",
    aliases: ["Vélez Sarsfield", "Velez Sarsfield", "Vélez", "Velez"],
    kit: { pattern: "v", base: "#F7F7F5", accent: "#1C47A3", trim: "#1C47A3", ink: "#1C47A3" },
  },
  {
    id: "platense",
    crest: crest("argentina", "platense.4062422d"),
    name: "Platense",
    country: "Argentina",
    aliases: ["Platense"],
    kit: { pattern: "band", base: "#F7F5F0", accent: "#5B3A22", trim: "#5B3A22", ink: "#5B3A22" },
  },
  {
    id: "estudiantes",
    crest: crest("argentina", "estudiantes-de-la-plata.51f54156"),
    name: "Estudiantes LP",
    short: "Estudiantes",
    country: "Argentina",
    aliases: ["Estudiantes LP", "Estudiantes", "Estudiantes de La Plata"],
    kit: { pattern: "stripes", base: "#F5F5F5", accent: "#D0202E", trim: "#D0202E", ink: "#111111", inkStroke: "#F5F5F5" },
  },
  {
    id: "melgar",
    crest: crest("peru", "melgar.8445d24d"),
    name: "FBC Melgar",
    short: "Melgar",
    country: "Perú",
    aliases: ["FBC Melgar", "Melgar"],
    kit: { pattern: "halves", base: "#C8102E", accent: "#111111", trim: "#111111", ink: "#F5F5F5" },
  },
  {
    id: "la-serena",
    crest: crest("chile", "la-serena.f307ab72"),
    name: "Deportes La Serena",
    short: "La Serena",
    country: "Chile",
    aliases: ["Dep la Serena", "Deportes La Serena", "La Serena"],
    kit: { pattern: "solid", base: "#B3122E", accent: "#8E0E24", trim: "#F5F5F5", ink: "#F5F5F5" },
  },
  {
    id: "junior",
    crest: crest("colombia", "atletico-junior.b791a857"),
    name: "Junior de Barranquilla",
    short: "Junior",
    country: "Colombia",
    aliases: ["Juniors Barranquilla", "Junior Barranquilla", "Junior", "Atlético Junior"],
    kit: { pattern: "stripes", base: "#F5F5F5", accent: "#D11F2D", trim: "#1B2F6B", ink: "#1B2F6B" },
  },
];

const normalize = (s = "") =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Cada club con sus jugadores "live" ya resueltos. */
export const clubsWithPlayers = CLUBS.map((club) => {
  const keys = club.aliases.map(normalize);
  return {
    ...club,
    players: livePlayers.filter((p) => keys.includes(normalize(p.player.club))),
  };
});
