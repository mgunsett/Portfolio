import { useRef, useState } from "react";
import { Box, Flex, Grid, Image, Text, VisuallyHidden, chakra, useBreakpointValue, useColorModeValue } from "@chakra-ui/react";
import {
  AnimatePresence, MotionConfig, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import HabilidadesHeader from "./HabilidadesHeader";
import { ALL_ITEMS, EASE, GROUPS, LEAD, TOTAL } from "./habilidadesContent";


const ChakraButton = chakra.button;

/** Nombre de cada herramienta como identificador de JS. */
const IDENT = { node: "Node", js: "JavaScript", react: "React", chakra: "ChakraUI", api: "ApiRest" };
const ident = (item) => IDENT[item.id] ?? item.name.replace(/[^A-Za-z0-9]/g, "");

/** Módulo de cada área (como paquete con scope). */
const MODULE = { frontend: "front-end", backend: "backend", herramientas: "herramientas", diseno: "ux-ui" };

// Tramo del progreso en el que se importan las 19 herramientas.
const START = 0.05;
const END = 0.88;
const DONE = 0.93;

// Alto que tapa la barra de navegación flotante (px, se compara con getBoundingClientRect).
const NAV_CLEARANCE = 80;

const countFrom = (p) => {
  if (p < START) return 0;
  if (p >= END) return TOTAL;
  return Math.min(TOTAL, Math.floor(((p - START) / (END - START)) * TOTAL) + 1);
};

/* Colores del editor (siempre oscuro, como la terminal del Perfil). */
const C = {
  bg: "surface",
  bar: "#161616",
  line: "whiteAlpha.200",
  text: "beige",
  dim: "whiteAlpha.700",
  comment: "whiteAlpha.600",
  kw: "greenSoft",
  str: "yellow",
};

// Índice global de la primera herramienta de cada grupo.
const GROUP_START = GROUPS.reduce((acc, g, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + GROUPS[i - 1].items.length);
  return acc;
}, []);

/** Línea del editor: número + contenido. `active` marca la línea actual. */
const CodeLine = ({ n, active, children, dim }) => (
  <Flex
    align="flex-start"
    bg={active ? "whiteAlpha.100" : "transparent"}
    transition="background-color 0.3s ease"
    opacity={dim ? 0.38 : 1}
  >
    <Box
      as="span"
      w={{ base: "2.2em", md: "2.8em" }}
      flexShrink={0}
      textAlign="right"
      pr={{ base: 2.5, md: 4 }}
      color={active ? C.text : "whiteAlpha.500"}
      userSelect="none"
    >
      {n}
    </Box>
    <Box as="span" flex="1" minW={0} whiteSpace="pre-wrap" pr={3} sx={{ textIndent: "-2ch", pl: "2ch" }}>
      {children}
    </Box>
  </Flex>
);

/** Cursor de texto parpadeante. */
const Caret = () => (
  <MotionBox
    as="span"
    display="inline-block"
    w="0.55em"
    h="1.1em"
    ml="1px"
    verticalAlign="text-bottom"
    bg="yellow"
    animate={{ opacity: [1, 1, 0, 0] }}
    transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
  />
);

/** Una herramienta "tipeada" dentro de las llaves del import. */
const Token = ({ children, last, animate }) => (
  <MotionBox
    as="span"
    display="inline"
    initial={animate ? { opacity: 0, filter: "blur(4px)" } : false}
    animate={{ opacity: 1, filter: "blur(0px)" }}
    transition={{ duration: 0.3, ease: EASE }}
  >
    <Text as="span" color={C.text}>{children}</Text>
    {!last && <Text as="span" color={C.dim}>, </Text>}
  </MotionBox>
);

/** Editor con `stack.js`: un import por área que se completa con el progreso. */
const Editor = ({ count, done, animate }) => {
  const current = count === 0 ? -1 : ALL_ITEMS[Math.min(count, TOTAL) - 1].group;
  const currentGroup = GROUPS.find((g) => g.id === current);
  // Numeración: 2 líneas de cabecera y 3 por área (blanco, comentario, import).
  const last = 1 + GROUPS.length * 3;

  return (
    <Flex
      direction="column"
      h="100%"
      borderRadius={{ base: "xl", md: "2xl" }}
      bg={C.bg}
      color={C.text}
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      boxShadow="0 30px 80px -30px rgba(0,0,0,0.85)"
    >
      {/* Barra de la ventana + pestaña */}
      <Flex align="stretch" h={{ base: "38px", md: "42px" }} bg={C.bar} borderBottom="1px solid" borderColor={C.line} flexShrink={0}>
        <Flex gap={1.5} align="center" px={4}>
          <Box w="11px" h="11px" borderRadius="full" bg="#FF5F57" />
          <Box w="11px" h="11px" borderRadius="full" bg="yellow" />
          <Box w="11px" h="11px" borderRadius="full" bg="greenSoft" />
        </Flex>
        <Flex
          align="center"
          gap={2}
          px={4}
          bg={C.bg}
          borderX="1px solid"
          borderColor={C.line}
          position="relative"
          fontFamily="mono"
          fontSize="xs"
          color={C.text}
        >
          <Box as="span" color="yellow" fontWeight="700">JS</Box>
          stack.js
          <Box position="absolute" left={0} right={0} top={0} h="2px" bg="yellow" />
        </Flex>
        <Flex align="center" px={4} fontFamily="mono" fontSize="xs" color="whiteAlpha.600" display={{ base: "none", sm: "flex" }}>
          package.json
        </Flex>
      </Flex>

      {/* Código */}
      <Box
        flex="1"
        minH={0}
        overflow="hidden"
        py={{ base: 3, md: 4 }}
        fontFamily="mono"
        fontSize={{ base: "12px", md: "13px", "2xl": "14px" }}
        lineHeight={{ base: "1.75", md: "1.85" }}
        sx={{ "@media (min-width: 62em) and (max-height: 820px)": { lineHeight: "1.62" } }}
      >
        <CodeLine n={1}>
          <Text as="span" color={C.comment}>{"// 02 · Habilidades: el stack, área por área"}</Text>
        </CodeLine>
        <CodeLine n={2}>{" "}</CodeLine>
        {GROUPS.map((g, gi) => {
          const start = GROUP_START[gi];
          const shown = Math.max(0, Math.min(g.items.length, count - start));
          const isCurrent = current === g.id && !done;
          const pending = shown === 0;
          return (
            <Box key={g.id}>
              {gi > 0 && <CodeLine n={2 + gi * 3}>{" "}</CodeLine>}
              <CodeLine n={3 + gi * 3} dim={pending}>
                <Text as="span" color={C.comment}>{`// 0${gi + 1} · ${g.title}`}</Text>
              </CodeLine>
              <CodeLine n={4 + gi * 3} active={isCurrent} dim={pending}>
                <Text as="span" color={C.kw}>import</Text>
                <Text as="span" color={C.dim}>{" { "}</Text>
                {g.items.slice(0, shown).map((it, i) => (
                  <Token key={it.id} last={i === shown - 1} animate={animate}>{ident(it)}</Token>
                ))}
                {isCurrent && shown < g.items.length && <Caret />}
                <Text as="span" color={C.dim}>{" } "}</Text>
                <Text as="span" color={C.kw}>from</Text>{" "}
                <Text as="span" color={C.str} whiteSpace="nowrap">{`"@stack/${MODULE[g.id]}"`}</Text>
                <Text as="span" color={C.dim}>;</Text>
              </CodeLine>
            </Box>
          );
        })}
        <CodeLine n={last + 1}>{" "}</CodeLine>
        <CodeLine n={last + 2} active={done} dim={!done}>
          {done ? (
            <MotionBox as="span" display="inline" initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }}>
              <Text as="span" color={C.comment}>{`// ✓ ${TOTAL} herramientas listas · ${GROUPS.length} áreas`}</Text>
              {animate && <Caret />}
            </MotionBox>
          ) : (
            <Text as="span" color={C.comment}>{"// …"}</Text>
          )}
        </CodeLine>
      </Box>

      {/* Barra de estado: progreso tipo "pnpm add" */}
      <Box flexShrink={0} position="relative">
        <Box h="2px" bg="whiteAlpha.200">
          <Box
            h="100%"
            bg="yellow"
            transformOrigin="0% 50%"
            transform={`scaleX(${count / TOTAL})`}
            transition="transform 0.35s cubic-bezier(0.22,1,0.36,1)"
          />
        </Box>
        <Flex
          align="center"
          justify="space-between"
          gap={3}
          px={4}
          h={{ base: "32px", md: "34px" }}
          bg="green"
          color="beige"
          fontFamily="mono"
          fontSize={{ base: "11px", md: "xs" }}
        >
          <Text as="span" noOfLines={1}>
            {done
              ? "✓ listo · sin errores"
              : count === 0
                ? "pnpm add · esperando…"
                : `pnpm add · ${currentGroup?.title ?? ""}`}
          </Text>
          <Text as="span" flexShrink={0} color="yellow" fontWeight="700">
            {String(count).padStart(2, "0")}/{TOTAL}
          </Text>
        </Flex>
      </Box>
    </Flex>
  );
};

/**
 * Baldosa de una herramienta en la tarjeta verde: apagada hasta importarse.
 * Con el stack completo (`ready`) es un botón que muestra su detalle arriba.
 */
const Tile = ({ item, on, current, ready, onSelect }) => (
  <ChakraButton
    type="button"
    disabled={!ready}
    aria-pressed={ready ? current : undefined}
    onClick={() => onSelect(item.id)}
    display="flex"
    flexDirection="column"
    alignItems="center"
    gap={1.5}
    minW={0}
    borderRadius="xl"
    cursor={ready ? "pointer" : "default"}
    sx={{ touchAction: "manipulation" }}
    _hover={ready ? { "& > [data-tile]": { transform: "translateY(-3px)" } } : undefined}
    _active={ready ? { "& > [data-tile]": { transform: "scale(0.95)" } } : undefined}
    _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "4px" }}
  >
    <Flex
      as="span"
      data-tile=""
      align="center"
      justify="center"
      w="100%"
      aspectRatio="1"
      maxW={{ base: "56px", lg: "min(58px, 6.4vh)" }}
      borderRadius="xl"
      bg={on ? "rgba(248,246,241,0.94)" : "rgba(248,246,241,0.06)"}
      border="1px dashed"
      borderColor={on ? "transparent" : "rgba(248,246,241,0.28)"}
      boxShadow={current ? "0 0 0 2px #E8D5A3, 0 10px 24px -8px rgba(0,0,0,0.5)" : "none"}
      transform={current ? "translateY(-3px)" : "none"}
      transition="all 0.35s cubic-bezier(0.22,1,0.36,1)"
      p="18%"
    >
      <Image
        src={item.icon}
        alt=""
        maxW="100%"
        maxH="100%"
        objectFit="contain"
        decoding="async"
        loading="lazy"
        opacity={on ? 1 : 0.22}
        filter={on ? "none" : "grayscale(1)"}
        transition="opacity 0.35s ease, filter 0.35s ease"
      />
    </Flex>
    <Text
      as="span"
      fontFamily="space"
      fontSize={{ base: "10px", md: "11px" }}
      lineHeight="1.15"
      textAlign="center"
      color={on ? "beige" : "rgba(248,246,241,0.55)"}
      noOfLines={1}
      w="100%"
    >
      {item.name}
    </Text>
  </ChakraButton>
);

/**
 * Tarjeta verde: el "render" del archivo. Arriba muestra la última herramienta
 * importada o, con el stack completo, la que se elige en la grilla.
 */
const RenderCard = ({ count, done, animate, selectedId, onSelect }) => {
  const detailRef = useRef(null);
  const ready = count === TOTAL;
  const picked = ready ? ALL_ITEMS.findIndex((it) => it.id === selectedId) : -1;
  const index = picked >= 0 ? picked : count - 1;
  const latest = index >= 0 ? ALL_ITEMS[index] : null;

  const select = (id) => {
    onSelect(id);
    // En el celular la tarjeta puede ser más alta que la pantalla: se sube hasta el detalle.
    const el = detailRef.current;
    if (el && el.getBoundingClientRect().top < NAV_CLEARANCE) {
      el.scrollIntoView({ block: "start", behavior: animate ? "smooth" : "auto" });
    }
  };

  return (
    <Flex
      aria-hidden={ready ? undefined : true}
      direction="column"
      h="100%"
      borderRadius={{ base: "2xl", md: "3xl" }}
      bgGradient="radial(circle at 22% 18%, #3E7660 0%, green 55%, #1E3F31 100%)"
      color="beige"
      p={{ base: 5, md: 6, xl: 7 }}
      position="relative"
      overflow="hidden"
    >
      {/* Cabecera */}
      <Flex position="relative" justify="space-between" align="center" fontFamily="mono" fontSize="xs" mb={{ base: 4, lg: "2.2vh" }}>
        <Text as="span" color="yellow">{"<Stack />"}</Text>
        <Text as="span" color="rgba(248,246,241,0.8)">{done ? "✓ tocá una herramienta" : "render"}</Text>
      </Flex>

      {/* Detalle: última importada o elegida */}
      <Box ref={detailRef} scrollMarginTop={24} aria-live={selectedId ? "polite" : "off"} position="relative" minH={{ base: "84px", lg: "min(96px, 11vh)" }} mb={{ base: 4, lg: "2.4vh" }}>
        <AnimatePresence mode="wait" initial={false}>
          {latest ? (
            <MotionBox
              key={latest.id}
              display="flex"
              alignItems="center"
              gap={{ base: 4, md: 5 }}
              initial={animate ? { opacity: 0, y: 14 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={animate ? { opacity: 0, y: -10, transition: { duration: 0.15 } } : undefined}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Flex
                w={{ base: "68px", lg: "min(84px, 9.5vh)" }}
                h={{ base: "68px", lg: "min(84px, 9.5vh)" }}
                flexShrink={0}
                borderRadius="2xl"
                bg="beige"
                align="center"
                justify="center"
                p={3}
              >
                <Image src={latest.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" />
              </Flex>
              <Box minW={0}>
                <Text fontFamily="mono" fontSize="xs" color="yellow" mb={1}>
                  {String(index + 1).padStart(2, "0")} · {latest.groupTitle}
                </Text>
                <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1" letterSpacing="-0.01em">
                  {latest.name}
                </Text>
                <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color="rgba(248,246,241,0.85)" mt={1}>
                  {latest.use}
                </Text>
              </Box>
            </MotionBox>
          ) : (
            <MotionBox key="empty" initial={false} exit={{ opacity: 0 }}>
              <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1">
                {TOTAL} herramientas
              </Text>
              <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color="rgba(248,246,241,0.85)" mt={2}>
                Bajá para importarlas al proyecto.
              </Text>
            </MotionBox>
          )}
        </AnimatePresence>
      </Box>

      {/* Bajada del área en curso */}
      <Box position="relative" minH="1.5em" mb={{ base: 5, lg: "3vh" }}>
        <AnimatePresence mode="wait" initial={false}>
          {latest && (
            <MotionBox
              key={latest.group}
              initial={animate ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={animate ? { opacity: 0, transition: { duration: 0.15 } } : undefined}
              transition={{ duration: 0.4 }}
            >
              <Text fontFamily="mono" fontSize={{ base: "xs", md: "sm" }} color="rgba(248,246,241,0.85)" maxW="40ch">
                {"// "}{GROUPS.find((g) => g.id === latest.group).blurb}
              </Text>
            </MotionBox>
          )}
        </AnimatePresence>
      </Box>

      {/* Grilla por área */}
      <Flex position="relative" direction="column" gap={{ base: 4, lg: "1.8vh" }} mt="auto">
        {GROUPS.map((g, gi) => {
          const start = GROUP_START[gi];
          const shown = Math.max(0, Math.min(g.items.length, count - start));
          return (
            <Box key={g.id}>
              <Flex justify="space-between" fontFamily="mono" fontSize={{ base: "10px", md: "11px" }} letterSpacing="0.12em" textTransform="uppercase" mb={2} color={shown ? "beige" : "rgba(248,246,241,0.55)"}>
                <Text as="span">0{gi + 1} {g.title}</Text>
                <Text as="span" color={shown === g.items.length ? "yellow" : undefined}>
                  {shown}/{g.items.length}
                </Text>
              </Flex>
              <Grid templateColumns="repeat(5, 1fr)" gap={{ base: 2, md: 3 }}>
                {g.items.map((it, i) => (
                  <Tile
                    key={it.id}
                    item={it}
                    on={i < shown}
                    current={latest?.id === it.id}
                    ready={ready}
                    onSelect={select}
                  />
                ))}
              </Grid>
            </Box>
          );
        })}
      </Flex>
    </Flex>
  );
};

const CARD_REVEAL = {
  hidden: { clipPath: "inset(100% 0% 0% 0% round 24px)" },
  show: { clipPath: "inset(0% 0% 0% 0% round 24px)" },
};

/** Lista completa para lectores de pantalla (el editor es decorativo). */
const A11yList = () => (
  <VisuallyHidden as="div">
    {GROUPS.map((g) => (
      <Box key={g.id}>
        <h3>{g.title}</h3>
        <p>{g.blurb}</p>
        <ul>
          {g.items.map((it) => (
            <li key={it.id}>{it.name}: {it.use}</li>
          ))}
        </ul>
      </Box>
    ))}
  </VisuallyHidden>
);

const HabilidadesD = ({ number = "02" }) => {
  const reduce = useReducedMotion();
  const isDesktop = useBreakpointValue({ base: false, lg: true }, { ssr: false });
  const pinned = Boolean(isDesktop) && !reduce;

  const trackRef = useRef(null);
  const flowRef = useRef(null);

  // Desktop: recorrido de la escena fijada. Mobile: el paso de editor + tarjeta por la pantalla.
  const { scrollYProgress: pinProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const { scrollYProgress: flowProgress } = useScroll({ target: flowRef, offset: ["start 45%", "end end"] });
  const progress = pinned ? pinProgress : flowProgress;
  const bar = useSpring(progress, { stiffness: 160, damping: 30, mass: 0.4 });
  const barScale = useTransform(bar, [0, 1], [0, 1]);

  const [step, setStep] = useState(0);
  const [doneState, setDoneState] = useState(false);
  const [latched, setLatched] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  useMotionValueEvent(progress, "change", (v) => {
    const c = countFrom(v);
    setStep((prev) => (prev === c ? prev : c));
    setDoneState(v >= DONE);
    if (pinned) {
      // Al volver hacia atrás el scroll retoma el control del detalle.
      if (c < TOTAL) setSelectedId(null);
    } else if (v >= DONE) {
      setLatched(true);
    }
  });

  // Sin escena fijada, una vez completo queda completo: si no, subir a ver el detalle lo desarmaría.
  const complete = reduce || (!pinned && latched);
  const count = complete ? TOTAL : step;
  const done = complete || (doneState && count === TOTAL);
  const animate = !reduce;

  // Tarjeta verde: se "abre" de abajo hacia arriba mientras la escena llega a fijarse (como la del hero C).
  const { scrollYProgress: enter } = useScroll({ target: trackRef, offset: ["start 75%", "start start"] });
  const clip = useTransform(enter, [0, 1], [100, 0], { clamp: true });
  const clipPath = useTransform(clip, (v) => `inset(${v.toFixed(1)}% 0% 0% 0% round 28px)`);

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const track = useColorModeValue("blackAlpha.200", "whiteAlpha.200");

  const intro = (
    <Box flexShrink={0}>
      <HabilidadesHeader number={number} size="md" />
      <Text
        fontFamily="space"
        fontSize={{ base: "md", md: "lg" }}
        color={muted}
        mt={{ base: 5, lg: 4 }}
        maxW="44ch"
        sx={pinned ? { "@media (max-height: 820px)": { display: "none" } } : undefined}
      >
        {LEAD}
      </Text>
    </Box>
  );

  if (!pinned) {
    return (
      <MotionConfig reducedMotion="user">
        <Box as="section" id="habilidades" aria-labelledby="habilidades-title" px={{ base: 4, md: 12 }} py={{ base: 20, md: 28 }}>
          <Box maxW="3xl" mx="auto">
            <Box px={{ base: 2, md: 0 }} mb={{ base: 8, md: 10 }}>{intro}</Box>
            <A11yList />
            <Flex ref={flowRef} direction="column" gap={{ base: 4, md: 5 }}>
              <MotionBox
                aria-hidden="true"
                initial={animate ? { opacity: 0, y: 30 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <Editor count={count} done={done} animate={animate} />
              </MotionBox>
              {/* El observer va en el contenedor: con clip-path el propio elemento no "intersecta". */}
              <MotionBox initial={animate ? "hidden" : false} whileInView="show" viewport={{ once: true, amount: 0.1 }}>
                <MotionBox variants={CARD_REVEAL} transition={{ duration: 0.9, ease: EASE }}>
                  <RenderCard count={count} done={done} animate={animate} selectedId={selectedId} onSelect={setSelectedId} />
                </MotionBox>
              </MotionBox>
            </Flex>
          </Box>
        </Box>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="habilidades" aria-labelledby="habilidades-title" position="relative">
        <A11yList />
        <Box ref={trackRef} position="relative" h="380vh">
          <Box position="sticky" top={0} h="100vh" minH="640px" overflow="hidden" pt="84px" pb={{ lg: 6, xl: 8 }} px={{ lg: 12, xl: 24 }}>
            <Grid
              maxW="7xl"
              mx="auto"
              h="100%"
              templateColumns="7fr 5fr"
              gap={{ lg: 8, xl: 10 }}
            >
              <Flex direction="column" gap={{ lg: 5, xl: 6 }} minH={0}>
                {intro}
                <Box flex="1" minH={0} aria-hidden="true">
                  <Editor count={count} done={done} animate={animate} />
                </Box>
              </Flex>
              <MotionBox h="100%" minH={0} style={{ clipPath, WebkitClipPath: clipPath }}>
                <RenderCard count={count} done={done} animate={animate} selectedId={selectedId} onSelect={setSelectedId} />
              </MotionBox>
            </Grid>

            {/* Barra de progreso del recorrido (como en el hero) */}
            <Box aria-hidden="true" position="absolute" right={{ lg: 4, xl: 8 }} top="30%" h="40%" w="2px" bg={track}>
              <MotionBox w="100%" h="100%" bg={accent} style={{ scaleY: barScale, transformOrigin: "50% 0%" }} />
            </Box>
          </Box>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HabilidadesD;
