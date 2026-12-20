/* Tokens y piel del mostrador de la ficha del jugador (estilo cromo premium). */

// Tokens del tema como variables CSS (Chakra v2 las expone en :root).
export const GOLD = "var(--chakra-colors-yellow)";
export const BRONZE = "var(--chakra-colors-bronze)";
export const goldA = (pct) => `color-mix(in srgb, ${GOLD} ${pct}%, transparent)`;
export const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/* ------------------------------------------------------------------ */
/* Piel del mostrador (Podium): fondo, borde y padding                  */
/* ------------------------------------------------------------------ */

export const podiumSkin = (tone = GOLD) => ({
  bg: "surface",
  border: "1px solid",
  borderColor: goldA(22),
  borderRadius: "2xl",
  boxShadow: `0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 ${goldA(18)}`,
  pl: { base: 6, lg: 12 },
  pr: { base: 4, lg: 7 },
  py: { base: 4, lg: 6 },
  sx: {
    // Cartulina de cromo: luz cálida del club arriba + trama diagonal muy sutil.
    backgroundImage: `radial-gradient(120% 70% at 100% 0%, ${tint(tone, 22)} 0%, transparent 60%),
      repeating-linear-gradient(135deg, ${goldA(3)} 0 1px, transparent 1px 9px),
      linear-gradient(170deg, #17130F 0%, #101010 55%, #0C0C0C 100%)`,
    transition: "background-image 0.5s ease",
  },
});
