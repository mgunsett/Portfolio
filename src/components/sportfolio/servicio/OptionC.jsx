import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { PlansButton, ServicioShell } from "./shared";
import { STEPS, SUBTITLE } from "./steps";

/*
 * C · Jugada
 *
 * El proceso como una jugada preparada en la pizarra: cuatro toques de la
 * salida al arco. Cuando la sección entra en pantalla, la pelota recorre los
 * cuatro pasos —el pase se dibuja detrás— y cada estación se enciende al
 * recibirla; el último toque termina en la red: la web en vivo. Se ve una vez,
 * dura menos de cuatro segundos y después queda quieta para leer.
 *
 * Desktop: cancha horizontal con los textos en columnas, alineados con cada
 * estación. Mobile: la cancha se para y corre al costado de la lista.
 * Con prefers-reduced-motion arranca terminada.
 */

const MotionPath = motion.path;
const BALL_EASE = [0.65, 0, 0.35, 1];

/**
 * Arma la línea de tiempo de la jugada: la pelota va a velocidad pareja
 * (cada pase dura según su largo) y frena un instante en cada estación.
 */
const buildPlay = (pts, { start = 0.35, move = 2.6, hold = 0.26 } = {}) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((s, v) => s + v, 0);
  const keys = [0, 0];
  const secs = [0, start];
  const arrive = [start * 0.4];
  let t = start;
  seg.forEach((len, i) => {
    t += (len / total) * move;
    keys.push(i + 1);
    secs.push(t);
    if (i + 1 < STEPS.length) arrive.push(t);
    if (i < seg.length - 1) {
      t += hold;
      keys.push(i + 1);
      secs.push(t);
    }
  });
  let acc = 0;
  const cum = [0];
  seg.forEach((len) => {
    acc += len;
    cum.push(acc / total);
  });
  return {
    duration: t,
    times: secs.map((s) => s / t),
    keys,
    drawn: keys.map((k) => cum[k]),
    ease: keys.slice(1).map((k, i) => (k === keys[i] ? "linear" : BALL_EASE)),
    arrive,
    goalAt: t,
  };
};

/* Cancha horizontal (desktop): viewBox 1000 × 300. Estaciones en el centro de cada columna. */
const H_PTS = [
  [125, 92],
  [375, 208],
  [625, 92],
  [875, 150],
  [982, 150],
];
const H_PLAY = buildPlay(H_PTS);

/* Cancha vertical (mobile): posiciones en % del alto de la tira. */
const V_PTS = [
  [0, 12.5],
  [0, 37.5],
  [0, 62.5],
  [0, 87.5],
  [0, 102.5],
];
const V_PLAY = buildPlay(V_PTS);

const LINE = "rgba(248,246,241,0.38)";
const TURF = "repeating-linear-gradient(90deg, #2D5A47 0 10%, #29523F 10% 20%)";
const TURF_V = "repeating-linear-gradient(180deg, #2D5A47 0 12.5%, #29523F 12.5% 25%)";

const Ball = ({ size = "18px" }) => (
  <Box
    w={size}
    h={size}
    borderRadius="full"
    transform="translate(-50%, -50%)"
    bg="radial-gradient(circle at 35% 30%, #ffffff 0%, #f1ede4 45%, #bdb6a6 100%)"
    boxShadow="0 4px 10px rgba(0,0,0,0.45)"
    position="relative"
    _after={{
      content: '""',
      position: "absolute",
      inset: "30%",
      borderRadius: "30%",
      bg: "#1a1a1a",
      transform: "rotate(18deg)",
      opacity: 0.85,
    }}
  />
);

/** Estación de la jugada: círculo con el número, se enciende al recibir la pelota. */
const Station = ({ n, lit, play, delay, size = "46px" }) => (
  <MotionBox
    w={size}
    h={size}
    borderRadius="full"
    display="flex"
    alignItems="center"
    justifyContent="center"
    border="2px solid"
    fontFamily="space"
    fontWeight="bold"
    fontSize="sm"
    letterSpacing="0.05em"
    initial={false}
    animate={
      lit
        ? { backgroundColor: "#E8D5A3", borderColor: "#E8D5A3", color: "#0B0B0B", scale: play ? [1, 1.14, 1] : 1 }
        : { backgroundColor: "#2D5A47", borderColor: "rgba(248,246,241,0.7)", color: "#f8f6f1", scale: 1 }
    }
    transition={{ duration: 0.45, delay: lit && play ? delay : 0, ease: [0.22, 1, 0.36, 1] }}
    boxShadow="0 6px 16px rgba(0,0,0,0.3)"
    aria-hidden="true"
  >
    {n}
  </MotionBox>
);

/** Arco con red: titila cuando entra la pelota. */
const Goal = ({ scored, play, delay, vertical }) => (
  <MotionBox
    position="absolute"
    {...(vertical
      ? { left: "50%", top: "100%", w: "56%", h: "18px", ml: "-28%", borderTop: "none", borderRadius: "0 0 6px 6px" }
      : { left: "96.4%", top: "33%", w: "3%", h: "34%", borderLeft: "none", borderRadius: "0 6px 6px 0" })}
    border="2px solid"
    borderColor={LINE}
    sx={{
      backgroundImage:
        "repeating-linear-gradient(45deg, rgba(248,246,241,0.18) 0 1px, transparent 1px 6px), repeating-linear-gradient(-45deg, rgba(248,246,241,0.18) 0 1px, transparent 1px 6px)",
    }}
    initial={false}
    animate={scored ? { backgroundColor: ["rgba(232,213,163,0)", "rgba(232,213,163,0.55)", "rgba(232,213,163,0.15)"] } : { backgroundColor: "rgba(232,213,163,0)" }}
    transition={{ duration: 0.8, delay: scored && play ? delay : 0 }}
    aria-hidden="true"
  />
);

/** Sello "en vivo" que aparece cuando entra la pelota. */
const LiveTag = ({ scored, play, delay, ...props }) => (
  <MotionBox
    position="absolute"
    initial={false}
    animate={scored ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 6, scale: 0.95 }}
    transition={{ duration: 0.35, delay: scored && play ? delay : 0, ease: [0.22, 1, 0.36, 1] }}
    aria-hidden="true"
    {...props}
  >
    <Flex align="center" gap={1.5} px={2.5} py={1} borderRadius="full" bg="beige" color="background" boxShadow="0 6px 16px rgba(0,0,0,0.3)" whiteSpace="nowrap">
      <Box w="6px" h="6px" borderRadius="full" bg="#1E9E5A" />
      <Text fontFamily="space" fontSize="10px" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
        En vivo
      </Text>
    </Flex>
  </MotionBox>
);

/* ---------- Desktop: cancha horizontal ---------- */

const PitchH = ({ run, play }) => {
  const P = H_PLAY;
  const go = run && play;
  const done = !play;
  const at = (k) => H_PTS[k];
  const xs = P.keys.map((k) => `${at(k)[0] / 10}%`);
  const ys = P.keys.map((k) => `${(at(k)[1] / 300) * 100}%`);
  const d = `M${H_PTS.map((p) => p.join(" ")).join(" L")}`;
  const tr = { duration: P.duration, times: P.times, ease: P.ease };

  return (
    <Box position="relative" sx={{ aspectRatio: "1000 / 300" }} borderRadius="2xl" overflow="hidden" bg={TURF} boxShadow="0 30px 60px -24px rgba(0,0,0,0.55)">
      <Box as="svg" viewBox="0 0 1000 300" position="absolute" inset={0} w="100%" h="100%" aria-hidden="true">
        <g fill="none" stroke={LINE} strokeWidth="2">
          <rect x="18" y="16" width="946" height="268" rx="4" />
          <line x1="500" y1="16" x2="500" y2="284" />
          <circle cx="500" cy="150" r="48" />
          <rect x="18" y="80" width="110" height="140" />
          <rect x="854" y="80" width="110" height="140" />
          <rect x="18" y="118" width="40" height="64" />
          <rect x="924" y="118" width="40" height="64" />
        </g>
        <circle cx="500" cy="150" r="4" fill={LINE} />
        {/* Recorrido previsto y pase dibujado */}
        <path d={d} fill="none" stroke="rgba(248,246,241,0.4)" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        <MotionPath
          d={d}
          fill="none"
          stroke="#E8D5A3"
          strokeWidth="3"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: go ? P.drawn : done ? 1 : 0 }}
          transition={go ? tr : { duration: 0 }}
        />
      </Box>

      <Goal scored={go || done} play={go} delay={P.goalAt} />

      {/* Estaciones */}
      {STEPS.map((s, i) => (
        <Box key={s.n} position="absolute" left={`${H_PTS[i][0] / 10}%`} top={`${(H_PTS[i][1] / 300) * 100}%`} transform="translate(-50%, -50%)" zIndex={2}>
          <Station n={s.n} lit={go || done} play={go} delay={P.arrive[i]} />
        </Box>
      ))}

      <LiveTag scored={go || done} play={go} delay={P.goalAt} right="7%" top="calc(50% - 72px)" zIndex={3} />

      {/* Pelota: x e y en % de la cancha (las capas ocupan toda la cancha) */}
      <MotionBox position="absolute" inset={0} initial={false} animate={{ x: go ? xs : done ? xs.at(-1) : xs[0] }} transition={go ? tr : { duration: 0 }} pointerEvents="none" zIndex={4}>
        <MotionBox position="absolute" inset={0} initial={false} animate={{ y: go ? ys : done ? ys.at(-1) : ys[0] }} transition={go ? tr : { duration: 0 }}>
          <Ball />
        </MotionBox>
      </MotionBox>
    </Box>
  );
};

/* ---------- Mobile: cancha vertical al costado de la lista ---------- */

const PitchV = ({ run, play }) => {
  const P = V_PLAY;
  const go = run && play;
  const done = !play;
  const ys = P.keys.map((k) => `${V_PTS[k][1]}%`);
  const lens = P.keys.map((k) => (V_PTS[k][1] - V_PTS[0][1]) / (V_PTS.at(-1)[1] - V_PTS[0][1]));
  const tr = { duration: P.duration, times: P.times, ease: P.ease };
  return (
    <Box position="relative" h="100%" w="100%" borderRadius="xl" bg={TURF_V} border="2px solid" borderColor={LINE}>
      <Box position="absolute" left="50%" top="12.5%" bottom="12.5%" w="0" borderLeft="2px dashed" borderColor="rgba(248,246,241,0.4)" ml="-1px" />
      <MotionBox
        position="absolute"
        left="50%"
        top={`${V_PTS[0][1]}%`}
        h={`${V_PTS.at(-1)[1] - V_PTS[0][1]}%`}
        w="3px"
        ml="-1.5px"
        bg="yellow"
        borderRadius="full"
        initial={false}
        animate={{ scaleY: go ? lens : done ? 1 : lens[0] }}
        transition={go ? tr : { duration: 0 }}
        style={{ transformOrigin: "50% 0%" }}
      />
      <Box position="absolute" left="50%" top="50%" w="40px" h="40px" mt="-20px" ml="-20px" borderRadius="full" border="2px solid" borderColor={LINE} />
      <Goal scored={go || done} play={go} delay={P.goalAt} vertical />
      {STEPS.map((s, i) => (
        <Box key={s.n} position="absolute" left="50%" top={`${V_PTS[i][1]}%`} transform="translate(-50%, -50%)" zIndex={2}>
          <Station n={s.n} lit={go || done} play={go} delay={P.arrive[i]} size="40px" />
        </Box>
      ))}
      <MotionBox position="absolute" inset={0} initial={false} animate={{ y: go ? ys : done ? ys.at(-1) : ys[0] }} transition={go ? tr : { duration: 0 }} pointerEvents="none" zIndex={4}>
        <Box position="absolute" left="50%" top={0}>
          <Ball size="16px" />
        </Box>
      </MotionBox>
    </Box>
  );
};

/** Texto de un paso; se enciende cuando la pelota llega a su estación. */
const StepText = ({ s, lit, play, delay, t, ...props }) => (
  <MotionBox
    initial={false}
    animate={{ opacity: lit ? 1 : 0.35 }}
    transition={{ duration: 0.4, delay: lit && play ? delay : 0 }}
    {...props}
  >
    <Text as="h3" fontWeight="800" textTransform="uppercase" fontSize={{ base: "lg", md: "xl" }} letterSpacing="0.02em" lineHeight="1.1">
      {s.title}
    </Text>
    <Text mt={2} fontFamily="space" fontSize={{ base: "sm", md: "15px" }} color={t.muted} lineHeight="1.6">
      {s.text}
    </Text>
  </MotionBox>
);

const OptionC = () => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const hRef = useRef(null);
  const vRef = useRef(null);
  const hIn = useInView(hRef, { once: true, amount: 0.5 });
  const vIn = useInView(vRef, { once: true, amount: 0.35 });
  const play = !reduced;

  return (
    <ServicioShell>
      <Flex direction={{ base: "column", lg: "row" }} align={{ base: "stretch", lg: "flex-end" }} justify="space-between" gap={{ base: 4, lg: 12 }}>
        <Box maxW="2xl">
          <SectionHeader number="03" title="Desarrollo" subtitle={SUBTITLE} />
        </Box>
        <Box display={{ base: "none", lg: "block" }} flexShrink={0}>
          <PlansButton />
        </Box>
      </Flex>

      {/* Desktop */}
      <Box ref={hRef} display={{ base: "none", md: "block" }} mt={{ md: 12, lg: 14 }}>
        <PitchH run={hIn} play={play} />
        <Grid as="ol" listStyleType="none" templateColumns="repeat(4, 1fr)" gap={{ md: 5, lg: 8 }} mt={8}>
          {STEPS.map((s, i) => (
            <Box as="li" key={s.n} borderTop="2px solid" borderColor={t.line} pt={4} position="relative">
              <MotionBox
                position="absolute"
                top="-2px"
                left={0}
                right={0}
                h="2px"
                bg={t.accent === "yellow" ? "yellow" : "green"}
                initial={false}
                animate={{ scaleX: hIn || !play ? 1 : 0 }}
                transition={{ duration: 0.5, delay: hIn && play ? H_PLAY.arrive[i] : 0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left" }}
              />
              <Text fontFamily="space" fontSize="xs" fontWeight="bold" letterSpacing="0.2em" color={t.accent} mb={2}>
                {s.n}
              </Text>
              <StepText s={s} lit={hIn || !play} play={play} delay={H_PLAY.arrive[i]} t={t} />
            </Box>
          ))}
        </Grid>
      </Box>

      {/* Mobile */}
      <Grid ref={vRef} display={{ base: "grid", md: "none" }} templateColumns="64px 1fr" columnGap={5} mt={10} pb="28px">
        <Box gridRow="1 / span 4" gridColumn="1" position="relative">
          <PitchV run={vIn} play={play} />
        </Box>
        {STEPS.map((s, i) => (
          <Box key={s.n} gridColumn="2" gridRow={i + 1} py={5} display="flex" alignItems="center">
            <StepText s={s} lit={vIn || !play} play={play} delay={V_PLAY.arrive[i]} t={t} />
          </Box>
        ))}
      </Grid>

      <Box display={{ base: "block", lg: "none" }} mt={8}>
        <PlansButton />
      </Box>
    </ServicioShell>
  );
};

export default OptionC;
