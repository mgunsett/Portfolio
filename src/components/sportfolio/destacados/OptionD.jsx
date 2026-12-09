import { Box, Button, Flex, Image, Text, chakra, useBreakpointValue } from "@chakra-ui/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import matiAvatar from "../../../assets/mati_avatar.webp";
import { MotionBox, MotionImage } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { CoverPhone, DestacadosShell } from "./shared";
import { useCaseModal } from "./useCaseModal";
import { CASES, pad2 } from "./cases";

const PlainButton = chakra("button");
const ease = [0.22, 1, 0.36, 1];
const N = CASES.length;
const IDX = CASES.map((_, i) => i);

/*
 * Geometría del avatar (mati_avatar.webp, 537×1267): el antebrazo apoya a un
 * 26 % del alto y la mano cuelga sobre el borde desde un 72 % del ancho. Con
 * esos dos números el mostrador queda justo debajo del codo, como en la
 * sección original.
 */
const AV_RATIO = 537 / 1267;
const ELBOW_Y = 0.26;
const HAND_X = 0.72;

/*
 * Línea de tiempo del scroll (0 → 1 dentro del pin):
 * 0 – P0: el avatar reparte los celulares desde el mazo y se abre el abanico.
 * P0 – P1: un tramo por caso; cada tramo tiene una pausa (el caso quieto) y
 * después el paso al siguiente.
 */
const P0 = 0.16;
const P1 = 0.94;
const SLOT = (P1 - P0) / N;
const HOLD = 0.55;
const A_IN = [];
const A_OUT = [];
IDX.forEach((i) => {
  A_IN.push(P0 + i * SLOT, P0 + i * SLOT + SLOT * HOLD);
  A_OUT.push(i, i);
});

const BUBBLE = ["Te presento la de", "Esta es la de", "Y esta, la de"];

const lerp = (a, b, t) => a + (b - a) * t;

/*
 * Abanico fijo: tres lugares que no se mueven (el frente y dos detrás, abiertos
 * hacia la derecha). Al pasar de caso, el celular del frente se baraja al fondo
 * y el siguiente sube al frente; el conjunto nunca se corre de lugar.
 */
const SLOT_POSE = (s) => ({ x: s * 22, y: s * 4, r: s * 6, s: 1 - s * 0.09, dim: Math.min(s, 1) * 0.45 });
const fanPose = (index, av) => {
  const d = index - av;
  if (d < 0 && d > -1) {
    // El que sale del frente: baja en arco y se acomoda al fondo, por detrás
    const t = -d;
    const from = SLOT_POSE(0);
    const to = SLOT_POSE(N - 1);
    const arc = Math.sin(Math.PI * t);
    return {
      x: lerp(from.x, to.x, t) + arc * 8,
      y: lerp(from.y, to.y, t) + arc * 14,
      r: lerp(from.r, to.r, t) + arc * 4,
      s: lerp(from.s, to.s, t) - arc * 0.06,
      z: t < 0.22 ? 30 : 1,
      dim: lerp(from.dim, to.dim, t),
    };
  }
  const slot = d < 0 ? d + N : d;
  return { ...SLOT_POSE(slot), z: 30 - Math.round(slot * 6) };
};

/** Un celular del abanico: sale del mazo (junto al avatar) y toma su lugar en el abanico. */
const FanPhone = ({ c, index, a, deal, deckX, deckY, onPick }) => {
  const useCalc = (fn) => useTransform([a, deal, deckX, deckY], fn);
  const x = useCalc(([av, dv, dx]) => `${lerp(dx, fanPose(index, av).x, dv)}%`);
  const y = useCalc(([av, dv, , dy]) => `${lerp(dy, fanPose(index, av).y, dv)}%`);
  const rotate = useCalc(([av, dv]) => lerp(-22 + index * 6, fanPose(index, av).r, dv));
  const scale = useCalc(([av, dv]) => lerp(0.42, fanPose(index, av).s, dv));
  const zIndex = useCalc(([av]) => fanPose(index, av).z);
  const dim = useCalc(([av, dv]) => lerp(0, fanPose(index, av).dim, dv));

  return (
    <MotionBox position="absolute" inset={0} style={{ x, y, rotate, scale, zIndex }} sx={{ transformOrigin: "50% 100%" }}>
      <PlainButton
        onClick={() => onPick(index)}
        aria-label={`Ver el caso de ${c.info.name}`}
        display="block"
        w="100%"
        borderRadius="40px"
        _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "6px" }}
      >
        <CoverPhone player={c} w="100%" filter="drop-shadow(0 24px 36px rgba(0,0,0,0.5))" />
        <MotionBox position="absolute" inset={0} borderRadius="40px" bg="#0B0B0B" style={{ opacity: dim }} pointerEvents="none" zIndex={2} />
      </PlainButton>
    </MotionBox>
  );
};

/** Ajusta el tamaño del apellido para que entre entero en el ancho del escenario. */
const useFitText = (max) => {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return undefined;
    const fit = () => {
      const prev = el.style.fontSize;
      el.style.fontSize = "100px";
      const w = el.scrollWidth;
      el.style.fontSize = prev;
      if (w > 0) setSize(Math.min(max, (box.clientWidth * 0.98 * 100) / w));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [max]);
  return [ref, size];
};

/** Apellido gigante con relleno (detrás del recorte) y recorte del jugador: aparecen cuando su caso está al frente. */
const StageLayer = ({ c, index, a, deal }) => {
  const useNear = (from, at, to) => useTransform(a, [index - 1, index, index + 1], [from, at, to]);
  const vis = useTransform([a, deal], ([av, dv]) => Math.max(0, 1 - Math.abs(index - av) * 1.7) * Math.min(1, dv * 1.6));
  const cutY = useNear("16%", "0%", "-8%");
  const nameX = useNear("8%", "0%", "-8%");
  const maxName = useBreakpointValue({ base: 120, lg: 150 }) ?? 120;
  const [nameRef, nameSize] = useFitText(maxName);

  return (
    <>
      <MotionBox
        position="absolute"
        top={{ base: "9%", lg: "3%" }}
        left={0}
        right={0}
        textAlign="center"
        style={{ opacity: vis, x: nameX }}
        aria-hidden="true"
        pointerEvents="none"
      >
        <Text
          ref={nameRef}
          as="span"
          display="inline-block"
          fontWeight="800"
          textTransform="uppercase"
          lineHeight="0.9"
          letterSpacing="-0.01em"
          style={{ fontSize: nameSize ? `${nameSize}px` : "11vw" }}
          whiteSpace="nowrap"
          color="transparent"
          sx={{
            backgroundImage: `linear-gradient(180deg, ${c.glow} 0%, ${c.glow} 45%, ${c.glow}59 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }}
          opacity={0.55}
        >
          {c.last}
        </Text>
      </MotionBox>
      {/* El recorte vive a la izquierda del abanico: nunca queda debajo de los celulares */}
      <MotionBox
        position="absolute"
        left={{ base: "-20px", lg: "-16px" }}
        right="var(--player-r)"
        bottom={0}
        h={{ base: `${78 * c.cutScale}%`, lg: `${88 * c.cutScale}%` }}
        display="flex"
        alignItems="flex-end"
        justifyContent="center"
        style={{ opacity: vis, y: cutY }}
        filter="drop-shadow(0 30px 40px rgba(0,0,0,0.5))"
        pointerEvents="none"
      >
        <Image
          src={c.cutout}
          alt={c.cutoutAlt}
          maxH="100%"
          maxW="100%"
          w="auto"
          h="auto"
          sx={{ maskImage: "linear-gradient(to bottom, #000 80%, transparent 99%)" }}
          loading="lazy"
          draggable={false}
        />
      </MotionBox>
    </>
  );
};

/** Ficha del caso al frente (va sobre el mostrador donde se acoda el avatar). */
const CaseInfo = ({ c, index, onOpen, compact }) => (
  <Flex direction="column" h="100%" justify="flex-end" gap={compact ? 1.5 : 2.5}>
    <Text fontFamily="space" fontSize="xs" letterSpacing="0.15em" textTransform="uppercase" color="whiteAlpha.700" noOfLines={1}>
      {compact ? `${c.info.club} · #${c.info.number}` : `${c.info.position} · ${c.info.club} · #${c.info.number}`}
    </Text>
    <Box>
      <Text fontWeight="bold" fontSize={{ base: "sm", lg: "md" }} textTransform="uppercase" color="whiteAlpha.800" lineHeight="1">
        {c.first}
      </Text>
      <Text fontWeight="800" fontSize={{ base: "22px", md: "26px", lg: "32px" }} textTransform="uppercase" color="beige" lineHeight="1" whiteSpace="nowrap">
        {c.last}
      </Text>
    </Box>
    {!compact && (
      <Text alignSelf="flex-start" fontFamily="space" fontSize="11px" px={2.5} py={1} borderRadius="full" bg="rgba(232,213,163,0.14)" color="yellow">
        ★ {c.tag}
      </Text>
    )}
    <Flex align="center" gap={4} mt={compact ? 1 : 2}>
      <Button
        onClick={() => onOpen(c)}
        minH="44px"
        px={6}
        borderRadius="full"
        bg="yellow"
        color="background"
        fontFamily="space"
        fontWeight="bold"
        _hover={{ bg: "beige" }}
        _focusVisible={{ outline: "3px solid", outlineColor: "beige", outlineOffset: "3px" }}
        aria-label={`Ver el caso de ${c.info.name}`}
      >
        Ver caso
      </Button>
      <Text fontFamily="space" fontSize="xs" color="whiteAlpha.600" display={{ base: "none", lg: "block" }}>
        {c.domain}
      </Text>
    </Flex>
    <Text srOnly>{`Caso ${index + 1} de ${N}`}</Text>
  </Flex>
);

/**
 * El avatar acodado sobre el mostrador. `--av-h` fija el alto del avatar y de
 * ahí sale todo: el mostrador empieza debajo del codo y termina en sus pies.
 */
const Podium = ({ children, bubble, avatarStyle, badge }) => (
  <Box
    position="relative"
    flexShrink={0}
    sx={{ "--av-h": { base: "264px", md: "336px", lg: "min(65vh, 580px)" } }}
    h="var(--av-h)"
    w={{ base: "100%", lg: "calc(var(--av-h) * 0.3051 + 390px)" }}
    pl={`calc(var(--av-h) * ${AV_RATIO * HAND_X})`}
  >
    {/* Globo de diálogo: el avatar presenta cada caso */}
    <Box position="absolute" top={0} left={`calc(var(--av-h) * ${AV_RATIO * 0.86})`} right={0} h={`calc(var(--av-h) * ${ELBOW_Y} - 10px)`} display="flex" alignItems="center" zIndex={4}>
      {bubble}
    </Box>
    <MotionImage
      src={matiAvatar}
      alt=""
      aria-hidden="true"
      position="absolute"
      left={0}
      bottom={0}
      h="100%"
      w="auto"
      maxW="none"
      zIndex={3}
      pointerEvents="none"
      filter="drop-shadow(0 18px 30px rgba(0,0,0,0.55))"
      style={avatarStyle}
      sx={{ transformOrigin: "40% 100%" }}
      draggable={false}
    />
    <Box
      position="relative"
      mt={`calc(var(--av-h) * ${ELBOW_Y})`}
      h={`calc(var(--av-h) * ${1 - ELBOW_Y})`}
      borderRadius="2xl"
      bg="surface"
      border="1px solid"
      borderColor="whiteAlpha.200"
      boxShadow="0 30px 60px rgba(0,0,0,0.35)"
      overflow="hidden"
      pl={{ base: 6, lg: 10 }}
      pr={{ base: 4, lg: 6 }}
      py={{ base: 4, lg: 6 }}
    >
      <Box position="absolute" top={{ base: 3, lg: 5 }} right={{ base: 4, lg: 6 }} zIndex={1}>
        {badge}
      </Box>
      {children}
    </Box>
  </Box>
);

const Bubble = ({ text }) => (
  <Box
    position="relative"
    bg="beige"
    color="background"
    fontFamily="space"
    fontWeight="bold"
    fontSize={{ base: "xs", lg: "sm" }}
    px={{ base: 3, lg: 4 }}
    py={{ base: 2, lg: 2.5 }}
    borderRadius="xl"
    boxShadow="0 10px 30px rgba(0,0,0,0.3)"
    _before={{
      content: '""',
      position: "absolute",
      left: "-6px",
      bottom: "10px",
      w: "12px",
      h: "12px",
      bg: "beige",
      transform: "rotate(45deg)",
      borderRadius: "2px",
    }}
  >
    {text}
  </Box>
);

/** Versión sin movimiento: sin pin; el avatar acodado sobre una lista de los casos. */
const StaticVersion = ({ onOpen }) => {
  const t = useLpTokens();
  return (
    <Flex mt={{ base: 10, md: 14 }} direction={{ base: "column", lg: "row" }} gap={{ base: 10, lg: 12 }} align={{ base: "stretch", lg: "flex-end" }}>
      <Podium bubble={<Bubble text="Estas son algunas de las mías." />}>
        <Flex direction="column" h="100%" justify="flex-end" gap={2}>
          {CASES.map((c, i) => (
            <PlainButton
              key={c.slug}
              onClick={() => onOpen(c)}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              minH="44px"
              textAlign="left"
              borderBottom="1px solid"
              borderColor="whiteAlpha.200"
              _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}
            >
              <Text fontWeight="800" textTransform="uppercase" color="beige" fontSize={{ base: "sm", lg: "md" }} whiteSpace="nowrap">
                <Box as="span" fontFamily="space" fontSize="xs" color="yellow" mr={3}>{pad2(i + 1)}</Box>
                {c.first} {c.last}
              </Text>
              <Text fontFamily="space" fontSize="xs" color="whiteAlpha.700" whiteSpace="nowrap" ml={3}>Ver caso →</Text>
            </PlainButton>
          ))}
        </Flex>
      </Podium>
      <Flex flex="1" justify="center" gap={{ base: 3, md: 6 }}>
        {CASES.map((c) => (
          <Box key={c.slug} w={{ base: "30%", md: "170px" }}>
            <CoverPhone player={c} w="100%" />
            <Text mt={3} fontFamily="space" fontSize="xs" color={t.muted} textAlign="center">{c.domain}</Text>
          </Box>
        ))}
      </Flex>
    </Flex>
  );
};

/**
 * Opción D · Abanico (animación de scroll)
 *
 * El avatar, acodado sobre un mostrador, reparte los celulares como una baraja.
 * Al bajar, el mazo sale de su mano y se abre en abanico; después cada caso
 * pasa al frente: el jugador sube detrás, el apellido gigante cruza, el fondo
 * toma el color del club y el avatar lo presenta en su globo. Sin pasillo
 * horizontal: todo ocurre en el mismo escenario.
 *
 * Con prefers-reduced-motion no hay pin: avatar con la lista y los celulares.
 */
const OptionD = () => {
  const reduced = useReducedMotion();
  const t = useLpTokens();
  const { open, modal } = useCaseModal();
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const compact = useBreakpointValue({ base: true, lg: false }) ?? true;

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const deal = useTransform(progress, [0.02, P0], [0, 1], { clamp: true });
  const a = useTransform(progress, A_IN, A_OUT, { clamp: true });
  useMotionValueEvent(a, "change", (v) => setActive(Math.min(N - 1, Math.max(0, Math.round(v)))));

  // El mazo arranca en la mano del avatar: a la izquierda en desktop, abajo en mobile
  const deck = useBreakpointValue({ base: { x: -220, y: 95 }, lg: { x: -540, y: -50 } }) ?? { x: -220, y: 95 };
  const deckX = useMotionValue(deck.x);
  const deckY = useMotionValue(deck.y);
  useEffect(() => {
    deckX.set(deck.x);
    deckY.set(deck.y);
  }, [deck.x, deck.y, deckX, deckY]);

  const glowColor = useTransform(a, IDX, CASES.map((c) => c.color));
  const glow = useMotionTemplate`radial-gradient(closest-side at 42% 62%, ${glowColor} 0%, transparent 100%)`;
  const avatarRotate = useTransform(deal, [0, 0.45, 1], [0, -4, 0]);
  const avatarY = useTransform(deal, [0, 0.45, 1], [0, -6, 0]);

  const scrollToCase = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + run * (P0 + i * SLOT + SLOT * HOLD * 0.5), behavior: "smooth" });
  };
  const pick = (i) => (i === active ? open(CASES[i]) : scrollToCase(i));

  if (reduced) {
    return (
      <DestacadosShell subtitle="Algunas de las landings más visitadas hoy, hechas para LED Sports. Tocá un caso para verlo completo." modal={modal}>
        <StaticVersion onOpen={open} />
      </DestacadosShell>
    );
  }

  const c = CASES[active];

  return (
    <DestacadosShell subtitle="Algunas de las landings más visitadas hoy, hechas para LED Sports. Bajá y te las presento una por una." modal={modal}>
      <Box ref={trackRef} data-dest-track="" position="relative" h={`${(N + 1) * 100}vh`} mt={{ base: 4, md: 6 }}>
        <Flex
          position="sticky"
          top={0}
          h="100vh"
          pt={{ base: "76px", lg: "84px" }}
          pb={{ base: 4, lg: 8 }}
          direction={{ base: "column-reverse", lg: "row" }}
          align={{ base: "stretch", lg: "flex-end" }}
          gap={{ base: 3, lg: 10 }}
        >
          <Podium
            avatarStyle={{ rotate: avatarRotate, y: avatarY }}
            badge={
              <AnimatePresence mode="popLayout" initial={false}>
                <MotionImage
                  key={c.slug}
                  src={c.crest}
                  alt={`Escudo de ${c.info.club}`}
                  h={{ base: "44px", md: "60px", lg: "calc(var(--av-h) * 0.19)" }}
                  w="auto"
                  maxW="none"
                  filter="drop-shadow(0 8px 18px rgba(0,0,0,0.45))"
                  initial={{ opacity: 0, scale: 0.7, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.85, rotate: 8 }}
                  transition={{ duration: 0.38, ease }}
                  draggable={false}
                />
              </AnimatePresence>
            }
            bubble={
              <AnimatePresence mode="wait" initial={false}>
                <MotionBox
                  key={c.slug}
                  initial={{ opacity: 0, scale: 0.8, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -6 }}
                  transition={{ duration: 0.28, ease }}
                  sx={{ transformOrigin: "0% 100%" }}
                >
                  <Bubble text={`${BUBBLE[active] ?? "Esta es la de"} ${c.first}.`} />
                </MotionBox>
              </AnimatePresence>
            }
          >
            <Box aria-live="polite" h="100%">
              <AnimatePresence mode="wait" initial={false}>
                <MotionBox
                  key={c.slug}
                  h="100%"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease }}
                >
                  <CaseInfo c={c} index={active} onOpen={open} compact={compact} />
                </MotionBox>
              </AnimatePresence>
            </Box>
          </Podium>

          {/* Marcador: un tramo por caso, también sirve para saltar */}
          <Flex position="absolute" top="92px" left={0} gap={1} zIndex={12} display={{ base: "none", lg: "flex" }}>
            {CASES.map((cs, i) => (
              <Segment key={cs.slug} c={cs} index={i} a={a} deal={deal} on={i === active} onClick={() => scrollToCase(i)} t={t} />
            ))}
          </Flex>

          {/* Escenario */}
          <Box
            position="relative"
            flex="1"
            minH={0}
            h={{ base: "auto", lg: "min(80vh, 700px)" }}
            sx={{
              // --ph: ancho del celular · --fan-r: hueco a la derecha del frente para las cartas de atrás
              "--ph": { base: "104px", md: "140px", lg: "min(19vh, 176px)" },
              "--fan-r": { base: "calc(var(--ph) * 0.92 - 20px)", md: "calc(var(--ph) * 0.92)", lg: "calc(var(--ph) * 0.92 - 56px)" },
              "--player-r": "calc(var(--fan-r) + var(--ph) + 12px)",
            }}
          >
            <MotionBox position="absolute" inset={{ base: "0 -24px", lg: "0 -40px 0 -40px" }} style={{ backgroundImage: glow }} opacity={0.9} pointerEvents="none" />
            {CASES.map((cs, i) => (
              <StageLayer key={cs.slug} c={cs} index={i} a={a} deal={deal} />
            ))}
            <Box
              position="absolute"
              right="var(--fan-r)"
              bottom={{ base: "2%", lg: "4%" }}
              w="var(--ph)"
              sx={{ aspectRatio: "9 / 19.5" }}
            >
              {CASES.map((cs, i) => (
                <FanPhone key={cs.slug} c={cs} index={i} a={a} deal={deal} deckX={deckX} deckY={deckY} onPick={pick} />
              ))}
            </Box>

          </Box>
        </Flex>
      </Box>
    </DestacadosShell>
  );
};

const Segment = ({ c, index, a, deal, on, onClick, t }) => {
  const fill = useTransform([a, deal], ([av, dv]) => (index === 0 ? dv : Math.min(1, Math.max(0, av - index + 1))));
  return (
    <PlainButton
      onClick={onClick}
      aria-label={`Ir al caso de ${c.info.name}`}
      aria-current={on ? "step" : undefined}
      minH="44px"
      px={2}
      textAlign="left"
      _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px", borderRadius: "md" }}
    >
      <Text fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color={on ? t.accent : t.dim} mb={1.5}>
        {pad2(index + 1)} {c.last}
      </Text>
      <Box w="96px" h="2px" bg={t.line} position="relative" overflow="hidden">
        <MotionBox position="absolute" inset={0} bg={t.accent} style={{ scaleX: fill, transformOrigin: "left" }} />
      </Box>
    </PlainButton>
  );
};

export default OptionD;
