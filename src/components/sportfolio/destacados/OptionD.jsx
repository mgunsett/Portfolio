import { Box, Button, Flex, Image, Text, chakra, useBreakpointValue } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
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

/** Recortes anchos (festejo con brazos abiertos): van más a la derecha para no pisar el mostrador. */
const WIDE = { ronaldo_martinez: { base: "40%", lg: "47%" } };

/** Un celular del abanico: sale del mazo (junto al avatar) y se abre en abanico. */
const FanPhone = ({ c, index, a, deal, deckX, deckY, onPick }) => {
  const useCalc = (fn) => useTransform([a, deal, deckX, deckY], fn);
  const fan = (av) => {
    const d = index - av;
    const ad = Math.min(Math.abs(d), 2);
    return { x: d * 34, y: ad * 7, r: d * 9, s: 1 - ad * 0.13 };
  };
  const x = useCalc(([av, dv, dx]) => `${lerp(dx, fan(av).x, dv)}%`);
  const y = useCalc(([av, dv, , dy]) => `${lerp(dy, fan(av).y, dv)}%`);
  const rotate = useCalc(([av, dv]) => lerp(-22 + index * 6, fan(av).r, dv));
  const scale = useCalc(([av, dv]) => lerp(0.42, fan(av).s, dv));
  const zIndex = useCalc(([av]) => 10 - Math.round(Math.abs(index - av) * 3));
  const dim = useCalc(([av, dv]) => lerp(0, Math.min(Math.abs(index - av), 1) * 0.5, dv));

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

/** Recorte del jugador y apellido en contorno: aparecen cuando su caso está al frente. */
const StageLayer = ({ c, index, a, deal }) => {
  const useNear = (from, at, to) => useTransform(a, [index - 1, index, index + 1], [from, at, to]);
  const vis = useTransform([a, deal], ([av, dv]) => Math.max(0, 1 - Math.abs(index - av) * 1.7) * Math.min(1, dv * 1.6));
  const cutY = useNear("16%", "0%", "-8%");
  const nameX = useNear("18%", "0%", "-18%");

  return (
    <>
      <MotionBox
        position="absolute"
        top={{ base: "3%", lg: "4%" }}
        left={0}
        right={0}
        textAlign="center"
        style={{ opacity: vis, x: nameX }}
        aria-hidden="true"
        pointerEvents="none"
      >
        <Text
          fontWeight="800"
          textTransform="uppercase"
          lineHeight="0.8"
          fontSize={{ base: "23vw", md: "15vw", lg: "9vw", xl: "128px" }}
          color="transparent"
          whiteSpace="nowrap"
          sx={{ WebkitTextStroke: `2px ${c.glow}` }}
          opacity={0.55}
        >
          {c.last}
        </Text>
      </MotionBox>
      <MotionBox
        position="absolute"
        left={WIDE[c.slug] ?? { base: "30%", lg: "33%" }}
        bottom={0}
        h={{ base: `${74 * c.cutScale}%`, lg: `${88 * c.cutScale}%` }}
        style={{ opacity: vis, y: cutY, x: "-50%" }}
        filter="drop-shadow(0 30px 40px rgba(0,0,0,0.5))"
        pointerEvents="none"
      >
        <Image
          src={c.cutout}
          alt={c.cutoutAlt}
          h="100%"
          maxW="none"
          sx={{
            // Funde abajo y a los costados: los recortes de medio cuerpo tienen bordes rectos
            maskImage: "linear-gradient(to bottom, #000 72%, transparent 97%), linear-gradient(to right, transparent 0%, #000 9%, #000 91%, transparent 100%)",
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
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
      {c.info.position} · {c.info.club} · #{c.info.number}
    </Text>
    <Box>
      <Text fontWeight="bold" fontSize={{ base: "sm", lg: "md" }} textTransform="uppercase" color="whiteAlpha.800" lineHeight="1">
        {c.first}
      </Text>
      <Text fontWeight="800" fontSize={{ base: "26px", lg: "32px" }} textTransform="uppercase" color="beige" lineHeight="1" whiteSpace="nowrap">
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
const Podium = ({ children, bubble, avatarStyle, counter }) => (
  <Box
    position="relative"
    flexShrink={0}
    sx={{ "--av-h": { base: "236px", md: "300px", lg: "min(58vh, 520px)" } }}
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
      <Box position="absolute" top={3} right={4} zIndex={1}>
        {counter}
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
  const deck = useBreakpointValue({ base: { x: -150, y: 85 }, lg: { x: -470, y: -50 } }) ?? { x: -150, y: 85 };
  const deckX = useMotionValue(deck.x);
  const deckY = useMotionValue(deck.y);
  useEffect(() => {
    deckX.set(deck.x);
    deckY.set(deck.y);
  }, [deck.x, deck.y, deckX, deckY]);

  const glowColor = useTransform(a, IDX, CASES.map((c) => c.color));
  const glow = useMotionTemplate`radial-gradient(closest-side at 55% 62%, ${glowColor} 0%, transparent 100%)`;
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
            counter={
              <Flex align="baseline" gap={1.5} aria-hidden="true">
                <AnimatePresence mode="popLayout" initial={false}>
                  <MotionBox
                    key={active}
                    initial={{ y: "60%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-60%", opacity: 0 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <Text
                      fontWeight="800"
                      lineHeight="0.9"
                      fontSize={{ base: "34px", lg: "84px" }}
                      color="transparent"
                      sx={{ WebkitTextStroke: "1.5px #E8D5A3" }}
                    >
                      {pad2(active + 1)}
                    </Text>
                  </MotionBox>
                </AnimatePresence>
                <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" color="whiteAlpha.600">
                  / {pad2(N)}
                </Text>
              </Flex>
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
          <Box position="relative" flex="1" minH={0} h={{ base: "auto", lg: "min(80vh, 700px)" }}>
            <MotionBox position="absolute" inset={{ base: "0 -24px", lg: "0 -40px 0 -40px" }} style={{ backgroundImage: glow }} opacity={0.9} pointerEvents="none" />
            {CASES.map((cs, i) => (
              <StageLayer key={cs.slug} c={cs} index={i} a={a} deal={deal} />
            ))}
            <Box
              position="absolute"
              left={{ base: "72%", lg: "71%" }}
              bottom={{ base: "2%", lg: "4%" }}
              w={{ base: "108px", md: "150px", lg: "min(19vh, 180px)" }}
              transform="translateX(-50%)"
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
