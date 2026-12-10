import { useEffect, useMemo, useState } from "react";
import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { HeroActions } from "../../hero/HeroKit";
import { useHeroParallax } from "../../../hooks/useHeroParallax";
import avatarLaptop from "../../../assets/mati_avatar4.png";
import {
  ACTIONS, AVATAR_ALT, CLAIM, FIRST_NAME, LAST_NAME, SPECIALTY, SPECIALTY_BRAND, STATS,
} from "./heroContent";

/**
 * Opción B · "Live code".
 *
 * El hero se escribe a sí mismo: a la derecha, un editor tipea el JSX del
 * componente <Hero /> (Matías está sentado arriba de la ventana con su
 * notebook) y a la izquierda el "render" va apareciendo prop por prop a
 * medida que se escribe cada línea.
 *
 * Interacción: al pasar el mouse por una línea de código se marca el elemento
 * que renderiza (como el inspector de React DevTools) y viceversa. Con
 * prefers-reduced-motion el código aparece completo, sin tipeo.
 */

const EASE = [0.22, 1, 0.36, 1];
const CHARS_PER_SECOND = 190;
const TYPE_DELAY = 450; // ms antes de empezar a tipear

// Tokens: [tipo, texto]. `key` vincula la línea con el elemento del render.
const CODE = [
  { tokens: [["kw", "import"], ["p", " { "], ["comp", "Hero"], ["p", " } "], ["kw", "from"], ["str", ' "./portfolio"'], ["p", ";"]] },
  { tokens: [] },
  { tokens: [["kw", "export default"], ["p", " () => ("]] },
  { tokens: [["p", "  <"], ["comp", "Hero"]] },
  { key: "name", tokens: [["attr", "    name"], ["p", "="], ["str", '"Matías Gunsett"']] },
  { key: "role", tokens: [["attr", "    role"], ["p", "="], ["str", `"${CLAIM}"`]] },
  { key: "specialty", tokens: [["attr", "    specialty"], ["p", "="], ["str", `"${SPECIALTY}"`]] },
  { key: "specialty", tokens: [["attr", "    brand"], ["p", "="], ["str", `"${SPECIALTY_BRAND}"`]] },
  { key: "stats", tokens: [["attr", "    stats"], ["p", "={["], ["str", STATS.map((s) => `"${s.value}"`).join(", ")], ["p", "]}"]] },
  { key: "actions", tokens: [["attr", "    cta"], ["p", "={["], ["str", ACTIONS.map((a) => `"${a.label}"`).join(", ")], ["p", "]}"]] },
  { tokens: [["p", "  />"]] },
  { tokens: [["p", ");"]] },
];

const TOKEN_COLOR = {
  kw: "yellow",
  comp: "greenSoft",
  attr: "whiteAlpha.700",
  str: "claro",
  p: "whiteAlpha.600",
};

// Posición (en caracteres acumulados) donde termina cada línea.
const LINE_ENDS = CODE.reduce((acc, line, i) => {
  const len = line.tokens.reduce((n, [, t]) => n + t.length, 0) + 1; // +1 = salto de línea
  acc.push((acc[i - 1] ?? 0) + len);
  return acc;
}, []);
const TOTAL_CHARS = LINE_ENDS[LINE_ENDS.length - 1];

// Primer caracter a partir del cual cada elemento del render ya "existe".
const REVEAL_AT = CODE.reduce((acc, line, i) => {
  if (line.key && acc[line.key] === undefined) acc[line.key] = LINE_ENDS[i];
  return acc;
}, {});

const TAG_LABEL = {
  name: "<Name />",
  role: "<Role />",
  specialty: "<Specialty />",
  stats: "<Stats />",
  actions: "<Actions />",
};

/** Contador de caracteres tipeados (completo de entrada si se pidió menos movimiento). */
const useTyping = () => {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? TOTAL_CHARS : 0);

  useEffect(() => {
    if (reduce) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      if (start === undefined) start = now + TYPE_DELAY;
      const elapsed = Math.max(0, now - start);
      const next = Math.min(TOTAL_CHARS, Math.floor((elapsed / 1000) * CHARS_PER_SECOND));
      setTyped(next);
      if (next < TOTAL_CHARS) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduce]);

  return reduce ? TOTAL_CHARS : typed;
};

/** Caret parpadeante. */
const Caret = ({ color = "yellow", h = "1em" }) => (
  <MotionBox
    as="span"
    display="inline-block"
    w="0.5em"
    h={h}
    bg={color}
    verticalAlign="text-bottom"
    ml="1px"
    animate={{ opacity: [1, 1, 0, 0] }}
    transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
  />
);

/** Ventana de editor con el JSX tipeándose. Decorativa: el contenido real es el render. */
const Editor = ({ typed, active, onHover, compact }) => {
  const done = typed >= TOTAL_CHARS;

  return (
    <Box
      aria-hidden="true"
      bg="surface"
      borderRadius="2xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      boxShadow="0 40px 80px -30px rgba(0,0,0,0.7), 0 0 0 1px rgba(232,213,163,0.06) inset"
      overflow="hidden"
      position="relative"
      color="beige"
    >
      {/* Barra de título */}
      <Flex align="center" gap={2} px={4} h={compact ? 9 : 11} borderBottom="1px solid" borderColor="whiteAlpha.100" bg="whiteAlpha.50">
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <Box key={c} w="10px" h="10px" borderRadius="full" bg={c} opacity={0.85} />
        ))}
        <Flex ml={4} gap={1} fontFamily="mono" fontSize={compact ? "2xs" : "xs"}>
          <Box px={3} py={1} borderRadius="md" bg="whiteAlpha.100" color="beige">Hero.jsx</Box>
          <Box px={3} py={1} color="whiteAlpha.500" display={compact ? "none" : "block"}>portfolio.js</Box>
        </Flex>
      </Flex>

      {/* Código */}
      <Box
        as="pre"
        fontFamily="mono"
        fontSize={compact ? "11px" : { md: "12px", lg: "13.5px" }}
        lineHeight={compact ? "1.75" : "1.9"}
        py={compact ? 3 : 4}
        m={0}
        whiteSpace="pre"
        overflow="hidden"
      >
        {CODE.map((line, i) => {
          const lineStart = LINE_ENDS[i - 1] ?? 0;
          const consumed = LINE_ENDS[i];
          const visible = Math.max(0, Math.min(typed - lineStart, consumed - lineStart - 1));
          const isCaretLine = !done && typed >= lineStart && typed < consumed;
          const highlighted = line.key && active === line.key;

          let left = visible;
          return (
            <Flex
              key={i}
              px={compact ? 3 : 4}
              bg={highlighted ? "rgba(232,213,163,0.09)" : "transparent"}
              borderLeft="2px solid"
              borderColor={highlighted ? "yellow" : "transparent"}
              transition="background 0.2s"
              onMouseEnter={line.key ? () => onHover(line.key) : undefined}
              onMouseLeave={line.key ? () => onHover(null) : undefined}
              cursor={line.key ? "pointer" : "default"}
            >
              <Box as="span" w={compact ? 5 : 7} flexShrink={0} color="whiteAlpha.400" textAlign="right" mr={compact ? 3 : 5} userSelect="none">
                {i + 1}
              </Box>
              <Box as="span" minH="1em">
                {line.tokens.map(([type, text], t) => {
                  const shown = text.slice(0, Math.max(0, left));
                  left -= text.length;
                  return shown ? (
                    <Box as="span" key={t} color={TOKEN_COLOR[type]} fontWeight={type === "comp" ? "bold" : "normal"}>
                      {shown}
                    </Box>
                  ) : null;
                })}
                {isCaretLine && <Caret h="1.1em" />}
              </Box>
            </Flex>
          );
        })}
      </Box>

      {/* Barra de estado */}
      <Flex
        justify="space-between"
        px={4}
        py={2}
        borderTop="1px solid"
        borderColor="whiteAlpha.100"
        fontFamily="mono"
        fontSize="2xs"
        color="whiteAlpha.600"
      >
        <Flex align="center" gap={2}>
          <Box w="7px" h="7px" borderRadius="full" bg={done ? "greenSoft" : "yellow"} />
          {done ? "compilado ✓ listo" : "escribiendo…"}
        </Flex>
        <Text display={compact ? "none" : "block"}>React · Vite · Chakra UI</Text>
        <Text>UTF-8 · JSX</Text>
      </Flex>
    </Box>
  );
};

/** Elemento del render: aparece cuando se tipea su prop y se marca al inspeccionarlo. */
const Rendered = ({ id, typed, active, onHover, accent, children, ...props }) => {
  const ready = typed >= REVEAL_AT[id];
  const on = active === id;

  return (
    <MotionBox
      position="relative"
      initial={false}
      animate={{ opacity: ready ? 1 : 0.08, y: ready ? 0 : 10, filter: ready ? "blur(0px)" : "blur(6px)" }}
      transition={{ duration: 0.6, ease: EASE }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      {...props}
    >
      {children}
      {/* Overlay estilo inspector */}
      <Box
        aria-hidden="true"
        position="absolute"
        inset="-8px -10px"
        border="1px dashed"
        borderColor={accent}
        borderRadius="md"
        bg={on ? "rgba(232,213,163,0.05)" : "transparent"}
        opacity={on ? 1 : 0}
        transition="opacity 0.2s"
        pointerEvents="none"
      >
        <Box
          position="absolute"
          top="-11px"
          left="8px"
          px={2}
          fontFamily="mono"
          fontSize="2xs"
          lineHeight="20px"
          bg={accent}
          color={accent === "yellow" ? "background" : "beige"}
          borderRadius="sm"
          transform="translateY(-50%)"
        >
          {TAG_LABEL[id]}
        </Box>
      </Box>
    </MotionBox>
  );
};

/** El avatar sentado arriba del editor. */
const EditorWithAvatar = ({ typed, active, onHover, compact, parallax }) => (
  <Box position="relative" pt={compact ? "180px" : { md: "210px", lg: "250px" }}>
    <MotionBox
      position="absolute"
      right={compact ? "4%" : "7%"}
      bottom={compact ? "calc(100% - 186px)" : { md: "calc(100% - 218px)", lg: "calc(100% - 258px)" }}
      w={compact ? "170px" : { md: "200px", lg: "240px" }}
      zIndex={2}
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      style={parallax}
    >
      <Image src={avatarLaptop} alt={AVATAR_ALT} w="100%" h="auto" fetchPriority="high" decoding="async" draggable={false} />
    </MotionBox>
    <MotionBox
      position="relative"
      zIndex={1}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <Editor typed={typed} active={active} onHover={onHover} compact={compact} />
    </MotionBox>
  </Box>
);

const HeroPortfolioB = () => {
  const typed = useTyping();
  const [active, setActive] = useState(null);
  const { x, y } = useHeroParallax();
  const parallax = useMemo(() => ({ x, y }), [x, y]);

  const text = useColorModeValue("background", "beige");
  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const chipBg = useColorModeValue("blackAlpha.50", "whiteAlpha.100");
  const chipBorder = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const grid = useColorModeValue("rgba(11,11,11,0.06)", "rgba(245,240,230,0.05)");

  const shared = { typed, active, onHover: setActive, accent };
  const nameDone = typed >= REVEAL_AT.name;

  const renderBlock = (mobile) => (
    <Flex direction="column" gap={mobile ? 6 : { md: 6, xl: 7 }} align="flex-start">
      <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
        <Flex
          align="center"
          gap={2}
          fontFamily="mono"
          fontSize="xs"
          color={muted}
          border="1px solid"
          borderColor={chipBorder}
          borderRadius="full"
          px={3}
          py={1.5}
        >
          <Box w="7px" h="7px" borderRadius="full" bg={accent} />
          localhost:5173 / portfolio
        </Flex>
      </MotionBox>

      <Rendered id="name" {...shared}>
        <Heading
          as="p"
          fontSize={mobile ? "15vw" : { md: "6.2vw", xl: "min(6.6vw, 6.4rem)" }}
          lineHeight="0.92"
          letterSpacing="-0.03em"
          color={text}
        >
          {FIRST_NAME}
          <br />
          <Box as="span" color={accent}>{LAST_NAME}</Box>
          {!nameDone && <Caret color={accent} h="0.8em" />}
        </Heading>
      </Rendered>

      <Rendered id="role" {...shared}>
        <Text fontSize={mobile ? "lg" : { md: "lg", xl: "xl" }} fontWeight="semibold" letterSpacing="0.1em" textTransform="uppercase">
          {CLAIM}
        </Text>
      </Rendered>

      <Rendered id="specialty" {...shared}>
        <Flex align="center" gap={3} wrap="wrap">
          <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={muted} w={mobile ? "100%" : "auto"}>
            Especialidad
          </Text>
          <Box px={3} py={1} borderRadius="full" bg={chipBg} border="1px solid" borderColor={chipBorder} fontSize="sm" fontWeight="semibold">
            {SPECIALTY}
          </Box>
          <Box px={3} py={1} borderRadius="full" bg={accent} color={accent === "yellow" ? "background" : "beige"} fontSize="sm" fontWeight="bold">
            {SPECIALTY_BRAND}
          </Box>
        </Flex>
      </Rendered>

      {!mobile && (
        <>
          <Rendered id="stats" {...shared}>
            <Flex gap={{ md: 6, xl: 10 }}>
              {STATS.map(({ value, label }) => (
                <Box key={label}>
                  <Text fontSize={{ md: "3xl", xl: "4xl" }} fontWeight="bold" lineHeight="1" color={accent}>{value}</Text>
                  <Text fontFamily="space" fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color={muted} mt={1} maxW="120px">
                    {label}
                  </Text>
                </Box>
              ))}
            </Flex>
          </Rendered>
          <Rendered id="actions" {...shared}>
            <HeroActions actions={ACTIONS} />
          </Rendered>
        </>
      )}
    </Flex>
  );

  return (
    <MotionConfig reducedMotion="user">
      <Box
        id="home"
        position="relative"
        minH="100svh"
        display="flex"
        alignItems="center"
        overflow="hidden"
        pt={{ base: 24, md: 28 }}
        pb={{ base: 12, md: 16 }}
        color={text}
      >
        {/* Grilla tipo "canvas" de fondo */}
        <Box
          aria-hidden="true"
          position="absolute"
          inset={0}
          bgImage={`linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`}
          bgSize="48px 48px"
          sx={{
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, #000 30%, transparent 80%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, #000 30%, transparent 80%)",
          }}
          pointerEvents="none"
        />

        <Box w="100%" maxW="1320px" mx="auto" px={{ base: 6, md: 10, xl: 14 }} position="relative">
          {/* Desktop */}
          <Grid
            display={{ base: "none", md: "grid" }}
            templateColumns="minmax(0, 1.05fr) minmax(0, 1fr)"
            gap={{ md: 10, xl: 16 }}
            alignItems="center"
          >
            {renderBlock(false)}
            <EditorWithAvatar {...shared} parallax={parallax} />
          </Grid>

          {/* Mobile */}
          <Flex display={{ base: "flex", md: "none" }} direction="column" gap={8}>
            {renderBlock(true)}
            <EditorWithAvatar {...shared} compact parallax={undefined} />
            <Rendered id="stats" {...shared}>
              <Grid templateColumns="repeat(3, 1fr)" gap={3}>
                {STATS.map(({ value, label }) => (
                  <Box key={label}>
                    <Text fontSize="3xl" fontWeight="bold" lineHeight="1" color={accent}>{value}</Text>
                    <Text fontFamily="space" fontSize="2xs" textTransform="uppercase" letterSpacing="0.06em" color={muted} mt={1}>
                      {label}
                    </Text>
                  </Box>
                ))}
              </Grid>
            </Rendered>
            <Rendered id="actions" {...shared}>
              <HeroActions actions={ACTIONS} full />
            </Rendered>
          </Flex>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HeroPortfolioB;
