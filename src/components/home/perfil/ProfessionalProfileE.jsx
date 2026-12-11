import { useEffect, useId, useRef, useState } from "react";
import { Box, Flex, Grid, Heading, Image, Text, chakra, useBreakpointValue, useColorModeValue } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import ledLogo from "../../../assets/led_horizontal.png";
import avatarPoint from "../../../assets/mati_avatar_senala.webp";
import { ALLIANCE_SPLIT, ALLIANCE_TAGLINE, AUDIENCE, EASE, INTRO, PARTNER, PILLARS, ROLE, TITLE } from "./perfilContent";

const ChakraButton = chakra.button;

/**
 * Opción E · "Pizarra".
 *
 * El perfil como una jugada en la pizarra táctica: cada forma de trabajar es
 * una posición en la cancha y la pelota viaja de una a otra hasta el arco,
 * que es a quién llega el trabajo (jugadores, representantes y clubes).
 *
 * Al entrar en pantalla la jugada se reproduce sola (se puede pausar); al
 * tocar una posición, la pelota recorre el trazo hasta ahí y el panel muestra
 * el detalle. En escritorio la cancha es horizontal; en el celular, vertical
 * (se ataca hacia arriba). Con prefers-reduced-motion no hay reproducción
 * automática ni recorrido animado.
 */

const PLAYS = [
  { ...PILLARS[0], short: "Deporte" }, // NUEVO (etiquetas cortas)
  { ...PILLARS[1], short: "React" },
  { ...PILLARS[2], short: "Rendimiento" },
  { ...PILLARS[3], short: "Identidad" },
  { id: "alianza", short: PARTNER.name, title: `Junto a ${PARTNER.name}`, text: ALLIANCE_TAGLINE, partner: true },
  {
    id: "arco",
    short: "Arco",
    title: "Para quién", // NUEVO
    text: "Cada jugada termina en el mismo lugar: jugadores, representantes y clubes con una web propia.", // NUEVO
    audience: true,
  },
];

/* Cancha horizontal: viewBox 160×100, se ataca hacia la derecha. */
const H_POINTS = [
  [24, 30], [50, 70], [78, 32], [104, 68], [128, 30], [148, 50],
];
const H = { w: 160, h: 100 };
const V = { w: 100, h: 150 };
/* Cancha vertical (celular): misma jugada rotada, se ataca hacia arriba. */
const V_POINTS = H_POINTS.map(([x, y]) => [y, ((H.w - x) * V.h) / H.w]);

const segLengths = (pts) => pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
const cumulative = (pts) => {
  const segs = segLengths(pts);
  const total = segs.reduce((a, b) => a + b, 0);
  let acc = 0;
  return [0, ...segs.map((s) => (acc += s) / total)];
};

const AUTOPLAY_MS = 2200;
const CHALK = "rgba(248,246,241,0.42)";
const MotionPath = motion.path;

/** Líneas de la cancha (genéricas para ambas orientaciones). */
const Field = ({ vertical }) => {
  const { w, h } = vertical ? V : H;
  const m = 4;
  const boxDepth = 18;
  const boxWidth = 46;
  const smallDepth = 7;
  const smallWidth = 22;
  const goalHalf = 7;
  const rect = (depth, width, atEnd) => {
    // Área pegada a un arco (atEnd = el arco rival). Devuelve un rect del SVG.
    if (!vertical) {
      const x = atEnd ? w - m - depth : m;
      return { x, y: h / 2 - width / 2, width: depth, height: width };
    }
    const y = atEnd ? m : h - m - depth;
    return { x: w / 2 - width / 2, y, width, height: depth };
  };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <g fill="none" stroke={CHALK} strokeWidth="0.5">
        <rect x={m} y={m} width={w - m * 2} height={h - m * 2} rx="1" />
        {vertical ? <line x1={m} y1={h / 2} x2={w - m} y2={h / 2} /> : <line x1={w / 2} y1={m} x2={w / 2} y2={h - m} />}
        <circle cx={w / 2} cy={h / 2} r="11" />
        <circle cx={w / 2} cy={h / 2} r="0.9" fill={CHALK} />
        {[false, true].map((end) => (
          <g key={String(end)}>
            <rect {...rect(boxDepth, boxWidth, end)} />
            <rect {...rect(smallDepth, smallWidth, end)} />
          </g>
        ))}
      </g>
      {/* Arco rival, marcado en amarillo */}
      {vertical ? (
        <line x1={w / 2 - goalHalf} y1={m} x2={w / 2 + goalHalf} y2={m} stroke="#E8D5A3" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <line x1={w - m} y1={h / 2 - goalHalf} x2={w - m} y2={h / 2 + goalHalf} stroke="#E8D5A3" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
};

/** Trazo de la jugada: punteado completo + tramo recorrido hasta la posición activa. */
const PlayPath = ({ vertical, at, reduce }) => {
  const { w, h } = vertical ? V : H;
  const pts = vertical ? V_POINTS : H_POINTS;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const cum = cumulative(pts);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <path d={d} fill="none" stroke="rgba(248,246,241,0.35)" strokeWidth="0.6" strokeDasharray="1.6 1.6" strokeLinejoin="round" />
      <MotionPath
        d={d}
        fill="none"
        stroke="#E8D5A3"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: Math.max(cum[at], 0.0001) }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
      />
    </svg>
  );
};

/** Puntos intermedios para que la pelota siga el trazo y no corte en diagonal. */
const pathBetween = (from, to) => {
  if (from === to) return [to];
  const step = from < to ? 1 : -1;
  const out = [];
  for (let i = from; i !== to + step; i += step) out.push(i);
  return out;
};

const ProfessionalProfileE = ({ number = "01" }) => {
  const reduce = useReducedMotion();
  const uid = useId();
  const vertical = useBreakpointValue({ base: true, md: false }, { fallback: "md" }) ?? false;
  const [{ at, from }, setPos] = useState({ at: 0, from: 0 });
  const [stopped, setStopped] = useState(false);
  const boardRef = useRef(null);
  const tabRefs = useRef([]);
  const inView = useInView(boardRef, { amount: 0.55, once: true });

  const autoplay = inView && !reduce && !stopped;

  useEffect(() => {
    if (!autoplay) return undefined;
    const id = setInterval(() => {
      setPos((p) => {
        if (p.at >= PLAYS.length - 1) {
          setStopped(true);
          return p;
        }
        return { at: p.at + 1, from: p.at };
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [autoplay]);

  const go = (i, { user = true } = {}) => {
    if (user) setStopped(true);
    setPos((p) => ({ at: i, from: p.at }));
  };

  const togglePlay = () => {
    if (autoplay) {
      setStopped(true);
      return;
    }
    if (at >= PLAYS.length - 1) setPos({ at: 0, from: at });
    setStopped(false);
  };

  const onKey = (e, i) => {
    const fwd = ["ArrowRight", "ArrowDown"].includes(e.key);
    const back = ["ArrowLeft", "ArrowUp"].includes(e.key);
    if (!fwd && !back && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? PLAYS.length - 1 : (i + (fwd ? 1 : -1) + PLAYS.length) % PLAYS.length;
    go(next);
    tabRefs.current[next]?.focus();
  };

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const panelBg = useColorModeValue("#FBF8F1", "surface");
  const chipBg = useColorModeValue("blackAlpha.50", "whiteAlpha.50");

  const pts = vertical ? V_POINTS : H_POINTS;
  const dims = vertical ? V : H;
  const pct = ([x, y]) => [(x / dims.w) * 100, (y / dims.h) * 100];
  const route = pathBetween(from, at).map((i) => pct(pts[i]));
  const current = PLAYS[at];
  const panelId = `${uid}-panel`;

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="perfil"
        aria-labelledby="perfil-title"
        position="relative"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
      >
        <Box maxW="7xl" mx="auto">
          {/* Encabezado */}
          <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={{ base: 6, lg: 16 }} alignItems="end" mb={{ base: 10, md: 14 }} px={{ base: 2, md: 0 }}>
            <Box>
              <Flex align="center" gap={4} mb={6}>
                <Box w={3} h={3} bg="yellow" borderRadius="full" />
                <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
                  {number}
                </Text>
              </Flex>
              <Heading
                as="h2"
                id="perfil-title"
                fontSize={{ base: "4xl", md: "5xl", xl: "6xl" }}
                fontWeight="700"
                textTransform="uppercase"
                lineHeight="0.95"
                letterSpacing="-0.02em"
              >
                {TITLE[0]}
                <br />
                <Box as="span" color={accent}>{TITLE[1]}</Box>
              </Heading>
            </Box>
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.7" color={muted} maxW="54ch">
              {INTRO}
            </Text>
          </Grid>

          <Grid templateColumns={{ base: "1fr", lg: "8fr 4fr" }} gap={{ base: 4, md: 5 }} alignItems="stretch">
            {/* Pizarra */}
            <MotionBox
              ref={boardRef}
              position="relative"
              borderRadius={{ base: "2xl", md: "3xl" }}
              overflow="hidden"
              bgGradient="radial(circle at 30% 25%, #3E7660 0%, green 55%, #1E3F31 100%)"
              color="beige"
              p={{ base: 3, md: 5 }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              {/* Franjas del césped */}
              <Box
                aria-hidden="true"
                position="absolute"
                inset={0}
                opacity={0.1}
                bgImage={
                  vertical
                    ? "repeating-linear-gradient(180deg, transparent 0 48px, rgba(0,0,0,0.6) 48px 96px)"
                    : "repeating-linear-gradient(90deg, transparent 0 64px, rgba(0,0,0,0.6) 64px 128px)"
                }
              />

              <Flex position="relative" zIndex={1} justify="space-between" align="center" gap={3} mb={{ base: 2, md: 3 }} px={1}>
                <Text fontFamily="space" fontSize="2xs" letterSpacing="0.22em" textTransform="uppercase" color="whiteAlpha.800">
                  La jugada
                  <Box as="span" display={{ base: "none", md: "inline" }}> · {ROLE}</Box>
                </Text>
                {!reduce && (
                  <ChakraButton
                    type="button"
                    onClick={togglePlay}
                    aria-label={autoplay ? "Pausar la jugada" : "Ver la jugada"}
                    display="inline-flex"
                    alignItems="center"
                    gap={2}
                    minH="44px"
                    px={4}
                    borderRadius="full"
                    border="1px solid"
                    borderColor="whiteAlpha.400"
                    fontFamily="space"
                    fontSize="xs"
                    fontWeight="600"
                    color="beige"
                    flexShrink={0}
                    _hover={{ bg: "whiteAlpha.200" }}
                    _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}
                  >
                    <Box as="span" aria-hidden="true">{autoplay ? "❚❚" : "▶"}</Box>
                    {autoplay ? "Pausar" : "Ver la jugada"}
                  </ChakraButton>
                )}
              </Flex>

              {/* Cancha */}
              <Box position="relative" w="100%" sx={{ aspectRatio: `${dims.w} / ${dims.h}` }}>
                <Field vertical={vertical} />
                <PlayPath vertical={vertical} at={at} reduce={reduce} />

                {/* Pelota: una capa del tamaño de la cancha que se traslada en % */}
                <MotionBox
                  aria-hidden="true"
                  position="absolute"
                  inset={0}
                  pointerEvents="none"
                  zIndex={3}
                  initial={false}
                  animate={{ x: route.map((p) => `${p[0]}%`), y: route.map((p) => `${p[1]}%`) }}
                  transition={reduce ? { duration: 0 } : { duration: 0.35 + 0.35 * (route.length - 1), ease: "easeInOut" }}
                >
                  <Box
                    position="absolute"
                    left={0}
                    top={0}
                    w={{ base: "12px", md: "14px" }}
                    h={{ base: "12px", md: "14px" }}
                    ml={{ base: "10px", md: "14px" }}
                    mt={{ base: "-20px", md: "-24px" }}
                    borderRadius="full"
                    bg="beige"
                    boxShadow="0 4px 10px rgba(0,0,0,0.45)"
                    border="2px solid"
                    borderColor="background"
                  />
                </MotionBox>

                {/* Posiciones */}
                <Box role="tablist" aria-label="Posiciones de la jugada" aria-orientation={vertical ? "vertical" : "horizontal"}>
                  {PLAYS.map((p, i) => {
                    const [x, y] = pct(pts[i]);
                    const on = i === at;
                    const done = i < at;
                    const goal = p.id === "arco";
                    return (
                      <ChakraButton
                        key={p.id}
                        ref={(el) => (tabRefs.current[i] = el)}
                        type="button"
                        role="tab"
                        id={`${uid}-tab-${p.id}`}
                        aria-selected={on}
                        aria-controls={panelId}
                        aria-label={`${i + 1}. ${p.title}`}
                        tabIndex={on ? 0 : -1}
                        onClick={() => go(i)}
                        onKeyDown={(e) => onKey(e, i)}
                        position="absolute"
                        left={`${x}%`}
                        top={`${y}%`}
                        transform="translate(-50%, -50%)"
                        zIndex={on ? 2 : 1}
                        w="48px"
                        h="48px"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        borderRadius="full"
                        _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}
                        sx={{ "&:hover .dot": { transform: "scale(1.12)" } }}
                      >
                        {on && !reduce && (
                          <MotionBox
                            aria-hidden="true"
                            position="absolute"
                            inset="4px"
                            borderRadius="full"
                            border="2px solid"
                            borderColor="yellow"
                            initial={{ scale: 0.9, opacity: 0.9 }}
                            animate={{ scale: 1.7, opacity: 0 }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                          />
                        )}
                        <Flex
                          className="dot"
                          aria-hidden="true"
                          w={{ base: "34px", md: "40px" }}
                          h={{ base: "34px", md: "40px" }}
                          borderRadius={goal ? "md" : "full"}
                          align="center"
                          justify="center"
                          fontFamily="space"
                          fontWeight="700"
                          fontSize={{ base: "sm", md: "md" }}
                          bg={on ? "yellow" : done ? "beige" : "rgba(11,11,11,0.35)"}
                          color={on || done ? "background" : "beige"}
                          border="2px solid"
                          borderColor={on ? "yellow" : "beige"}
                          boxShadow={on ? "0 6px 18px rgba(0,0,0,0.35)" : "none"}
                          transition="transform 0.25s ease, background-color 0.3s ease, color 0.3s ease"
                        >
                          {goal ? "⚑" : i + 1}
                        </Flex>
                        <Text
                          aria-hidden="true"
                          position="absolute"
                          top="100%"
                          left="50%"
                          transform="translateX(-50%)"
                          mt={{ base: "-2px", md: 0 }}
                          whiteSpace="nowrap"
                          fontFamily="space"
                          fontSize={{ base: "2xs", md: "xs" }}
                          fontWeight={on ? "700" : "500"}
                          letterSpacing="0.06em"
                          textTransform="uppercase"
                          color={on ? "yellow" : "beige"}
                          px={1.5}
                          borderRadius="sm"
                          bg="rgba(30,63,49,0.75)"
                        >
                          {p.short}
                        </Text>
                      </ChakraButton>
                    );
                  })}
                </Box>
              </Box>
            </MotionBox>

            {/* Panel de la posición activa */}
            <Flex
              id={panelId}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${current.id}`}
              direction="column"
              borderRadius={{ base: "2xl", md: "3xl" }}
              border="1px solid"
              borderColor={line}
              bg={panelBg}
              p={{ base: 6, md: 8 }}
              minH={{ base: "300px", lg: "auto" }}
              position="relative"
              overflow="hidden"
            >
              {/* El "DT": Matías asomado al borde del panel, señalando la jugada (solo escritorio) */}
              <Image
                src={avatarPoint}
                alt=""
                aria-hidden="true"
                display={{ base: "none", lg: "block" }}
                position="absolute"
                right="-4%"
                bottom="-7%"
                w="58%"
                h="auto"
                pointerEvents="none"
                loading="lazy"
                decoding="async"
                draggable={false}
                opacity={current.partner || current.audience ? 0 : 1}
                transform={current.partner || current.audience ? "translateY(24px)" : "none"}
                transition="opacity 0.4s ease, transform 0.5s cubic-bezier(0.22,1,0.36,1)"
              />
              <Flex align="center" justify="space-between" mb={6}>
                <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={muted}>
                  Posición {String(at + 1).padStart(2, "0")} / {String(PLAYS.length).padStart(2, "0")}
                </Text>
                <Flex gap={1} aria-hidden="true">
                  {PLAYS.map((p, i) => (
                    <Box key={p.id} h="4px" w={i === at ? "22px" : "8px"} borderRadius="full" bg={i <= at ? accent : line} transition="width 0.35s ease, background-color 0.35s ease" />
                  ))}
                </Flex>
              </Flex>

              <Box flex="1" aria-live="polite" position="relative" zIndex={1}>
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox
                    key={current.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <Heading as="h3" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="700" lineHeight="1.1" letterSpacing="-0.01em" mb={4}>
                      {current.title}
                    </Heading>
                    <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.65" color={muted}>
                      {current.text}
                    </Text>

                    {current.partner && (
                      <Box mt={6} p={4} borderRadius="xl" bg="background" border="1px solid" borderColor="whiteAlpha.200">
                        <Image src={ledLogo} alt={`${PARTNER.name}, ${PARTNER.role.toLowerCase()}`} h="22px" w="auto" mb={4} loading="lazy" decoding="async" />
                        <Grid templateColumns="1fr 1fr" gap={3}>
                          {ALLIANCE_SPLIT.map((s) => (
                            <Box key={s.who}>
                              <Text fontFamily="space" fontSize="2xs" letterSpacing="0.16em" textTransform="uppercase" color="whiteAlpha.700">
                                {s.who}
                              </Text>
                              <Text fontWeight="700" fontSize="sm" color={s.who === PARTNER.name ? "ledOrange" : "yellow"}>
                                {s.role}
                              </Text>
                            </Box>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {current.audience && (
                      <Flex as="ul" listStyleType="none" gap={2} wrap="wrap" mt={6}>
                        {AUDIENCE.map((a) => (
                          <Box as="li" key={a} px={4} py={2} borderRadius="full" border="1px solid" borderColor={line} bg={chipBg} fontFamily="space" fontSize="sm" fontWeight="500">
                            {a}
                          </Box>
                        ))}
                      </Flex>
                    )}
                  </MotionBox>
                </AnimatePresence>
              </Box>

              {/* Anterior / siguiente */}
              <Flex gap={2} mt={8} position="relative" zIndex={1}>
                {[
                  { label: "Posición anterior", glyph: "←", to: at - 1 },
                  { label: "Posición siguiente", glyph: "→", to: at + 1 },
                ].map((b) => (
                  <ChakraButton
                    key={b.label}
                    type="button"
                    aria-label={b.label}
                    disabled={b.to < 0 || b.to >= PLAYS.length}
                    onClick={() => go(b.to)}
                    w="48px"
                    h="48px"
                    borderRadius="full"
                    border="1px solid"
                    borderColor={line}
                    fontSize="lg"
                    transition="background-color 0.2s ease, border-color 0.2s ease"
                    _hover={{ borderColor: accent }}
                    _disabled={{ opacity: 0.35, cursor: "not-allowed" }}
                    _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "2px" }}
                  >
                    <span aria-hidden="true">{b.glyph}</span>
                  </ChakraButton>
                ))}
              </Flex>
            </Flex>
          </Grid>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default ProfessionalProfileE;
