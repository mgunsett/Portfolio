import { Box, Flex, Image, Text, VisuallyHidden, chakra, useBreakpointValue, useToken } from "@chakra-ui/react";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import matiDesk from "../../../assets/mati_avatar2.webp";
import { MotionBox, MotionImage } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import PhoneFrame, { ISLAND_SAFE_TOP } from "../../mockups/PhoneFrame";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { CASES } from "../destacados/cases";
import { Bubble, PlansButton, ServicioShell } from "./shared";
import { EASE, N_STEPS, STEPS, SUBTITLE, clamp01 } from "./steps";

/*
 * A · En obra (animación de scroll)
 *
 * La sección se fija y, al bajar, Matías —sentado con la notebook— arma una
 * landing de verdad delante del visitante: el brief es un boceto en gris, el
 * diseño lo llena de color, el desarrollo "renderiza" la portada real de una
 * landing publicada y la publicación la pone en vivo con sus piezas para
 * redes. Cada paso tiene su tramo del scroll, con una pausa para leerlo.
 *
 * Con prefers-reduced-motion no hay pin: el avatar, los cuatro pasos en lista
 * y la landing terminada.
 */

const PlainButton = chakra("button");
const CASE = CASES.find((c) => c.slug === "ronaldo_martinez") ?? CASES[0];

/*
 * Línea de tiempo del scroll (0 → 1 dentro del pin). `a` va de 0 a 3 (paso
 * activo, continuo): cada paso queda quieto un tramo y después pasa al
 * siguiente.
 */
const A_IN = [0.16, 0.28, 0.42, 0.54, 0.68, 0.8];
const A_OUT = [0, 1, 1, 2, 2, 3];
/** Punto del scroll donde cada paso está quieto (para saltar desde el riel). */
const STEP_AT = [0.08, 0.35, 0.61, 0.9];

/* ---------- Pantalla del celular: el mismo esqueleto, vacío o lleno ---------- */

const Mock = ({ filled }) => {
  const line = filled ? "whiteAlpha.500" : "whiteAlpha.300";
  const dashed = filled ? "none" : "1.5px dashed";
  return (
    <Flex direction="column" position="absolute" inset={0} top={`${ISLAND_SAFE_TOP}px`} px="8%" pt="5%" gap="4%" bg={filled ? "#0f0f0f" : "#161616"}>
      <Flex justify="space-between" align="center">
        <Box w="30%" h="7px" borderRadius="full" bg={filled ? "yellow" : line} />
        <Flex gap="6px">
          {[0, 1, 2].map((i) => (
            <Box key={i} w="12px" h="4px" borderRadius="full" bg={line} />
          ))}
        </Flex>
      </Flex>
      <Box
        position="relative"
        h="44%"
        borderRadius="14px"
        border={dashed}
        borderColor="whiteAlpha.400"
        bg={filled ? `linear-gradient(160deg, ${CASE.glow} 0%, ${CASE.color} 55%, #0b0b0b 100%)` : "transparent"}
        overflow="hidden"
      >
        {!filled && (
          <Box as="svg" viewBox="0 0 100 100" preserveAspectRatio="none" position="absolute" inset={0} w="100%" h="100%" aria-hidden="true">
            <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
            <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
          </Box>
        )}
        <Box position="absolute" left="8%" bottom="10%" w="62%">
          <Box h="8px" w="45%" borderRadius="full" bg={filled ? "beige" : line} mb="8px" />
          <Box h="16px" w="100%" borderRadius="4px" bg={filled ? "yellow" : line} />
        </Box>
      </Box>
      <Box>
        <Box h="5px" w="90%" borderRadius="full" bg={line} mb="6px" />
        <Box h="5px" w="70%" borderRadius="full" bg={line} />
      </Box>
      <Box h="22px" w="48%" borderRadius="full" border={dashed} borderColor="whiteAlpha.400" bg={filled ? "yellow" : "transparent"} />
      <Flex gap="6%">
        {[0, 1, 2].map((i) => (
          <Box key={i} flex="1" h="44px" borderRadius="10px" border={dashed} borderColor="whiteAlpha.400" bg={filled ? (i === 1 ? CASE.color : "whiteAlpha.200") : "transparent"} />
        ))}
      </Flex>
    </Flex>
  );
};

/** El celular que se va armando, con la portada real que "renderiza" en el paso 03. */
const BuildPhone = ({ a }) => {
  const colorIn = useTransform(a, [0.3, 0.95], [0, 1]);
  const reveal = useTransform(a, [1.15, 1.9], [100, 0]);
  const clip = useMotionTemplate`inset(0 0 ${reveal}% 0)`;
  const scanY = useTransform(reveal, (v) => `${100 - v}%`);
  const scanOn = useTransform(a, [1.1, 1.2, 1.85, 1.95], [0, 1, 1, 0]);
  const liveOn = useTransform(a, [2.35, 2.8], [0, 1]);

  return (
    <PhoneFrame maxW="none" w="100%">
      <Mock />
      <MotionBox position="absolute" inset={0} style={{ opacity: colorIn }}>
        <Mock filled />
      </MotionBox>
      <MotionBox position="absolute" inset={0} top={`${ISLAND_SAFE_TOP}px`} style={{ clipPath: clip, WebkitClipPath: clip }}>
        <Image src={CASE.cover} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" draggable={false} />
      </MotionBox>
      {/* Línea de "render" que baja con la portada */}
      <MotionBox position="absolute" inset={0} top={`${ISLAND_SAFE_TOP}px`} style={{ y: scanY, opacity: scanOn }} pointerEvents="none">
        <Box h="2px" bg="yellow" boxShadow="0 0 14px 3px rgba(232,213,163,0.7)" />
      </MotionBox>
      {/* Sello "en vivo" dentro de la pantalla */}
      <MotionBox position="absolute" top="44px" right="10px" zIndex={3} style={{ opacity: liveOn }}>
        <Flex align="center" gap="5px" px="8px" py="3px" borderRadius="full" bg="rgba(11,11,11,0.75)" sx={{ backdropFilter: "blur(6px)" }}>
          <Box w="6px" h="6px" borderRadius="full" bg="#3DDC84" />
          <Text fontFamily="space" fontSize="9px" fontWeight="bold" color="beige" letterSpacing="0.1em" textTransform="uppercase">
            En vivo
          </Text>
        </Flex>
      </MotionBox>
    </PhoneFrame>
  );
};

/* ---------- Piezas que acompañan cada paso, al costado del celular ---------- */

const ChipCard = ({ children, light, ...props }) => (
  <Box
    borderRadius="16px"
    p={{ base: 3, xl: 4 }}
    bg={light ? "claro" : "surface"}
    color={light ? "background" : "beige"}
    border="1px solid"
    borderColor={light ? "blackAlpha.200" : "whiteAlpha.200"}
    boxShadow="0 20px 40px rgba(0,0,0,0.35)"
    {...props}
  >
    {children}
  </Box>
);

const ChipLabel = ({ children, color = "whiteAlpha.700" }) => (
  <Text fontFamily="space" fontSize="9px" letterSpacing="0.2em" textTransform="uppercase" color={color} mb={2}>
    {children}
  </Text>
);

const BriefChip = () => (
  <ChipCard light transform="rotate(-3deg)">
    <ChipLabel color="blackAlpha.700">Brief · notas</ChipLabel>
    {STEPS[0].checklist.map((item) => (
      <Flex key={item} align="center" gap={2} mt={1.5}>
        <Flex w="16px" h="16px" borderRadius="4px" bg="green" color="beige" align="center" justify="center" fontSize="10px" flexShrink={0}>
          ✓
        </Flex>
        <Text fontFamily="space" fontSize={{ base: "11px", xl: "13px" }} fontWeight="600" lineHeight="1.2">
          {item}
        </Text>
      </Flex>
    ))}
  </ChipCard>
);

const DesignChip = () => (
  <ChipCard>
    <ChipLabel>Identidad</ChipLabel>
    <Flex gap={1.5}>
      {[CASE.color, CASE.glow, "#E8D5A3", "#f8f6f1"].map((c) => (
        <Box key={c} w={{ base: "22px", xl: "28px" }} h={{ base: "22px", xl: "28px" }} borderRadius="full" bg={c} boxShadow="inset 0 0 0 1px rgba(255,255,255,0.25)" />
      ))}
    </Flex>
    <Flex align="baseline" gap={2} mt={3}>
      <Text fontWeight="800" fontSize={{ base: "22px", xl: "30px" }} lineHeight="1">
        Aa
      </Text>
      <Text fontFamily="space" fontSize="10px" color="whiteAlpha.700" lineHeight="1.3">
        Syne
        <br />
        Space Grotesk
      </Text>
    </Flex>
  </ChipCard>
);

const CodeChip = () => (
  <ChipCard>
    <ChipLabel>A medida</ChipLabel>
    <Box fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize={{ base: "10px", xl: "12px" }} lineHeight="1.7" color="whiteAlpha.800">
      <Text>
        <Box as="span" color="yellow">{"<Portada"}</Box> /&gt;
      </Text>
      <Text>
        <Box as="span" color="yellow">{"<Trayectoria"}</Box> /&gt;
      </Text>
      <Text>
        <Box as="span" color="yellow">{"<Videos"}</Box> /&gt;
      </Text>
    </Box>
    <Flex mt={2.5} gap={1.5} wrap="wrap">
      {["Carga rápida", "Mobile first"].map((tag) => (
        <Text key={tag} fontFamily="space" fontSize="9px" fontWeight="600" px={2} py={0.5} borderRadius="full" bg="rgba(232,213,163,0.14)" color="yellow">
          {tag}
        </Text>
      ))}
    </Flex>
  </ChipCard>
);

const CHIPS = [BriefChip, DesignChip, CodeChip];

/** Una pieza por paso: aparece mientras su paso está activo. */
const StepChip = ({ index, a, children }) => {
  const opacity = useTransform(a, [index - 0.6, index - 0.2, index + 0.2, index + 0.6], [0, 1, 1, 0]);
  const y = useTransform(a, [index - 0.6, index, index + 0.6], [18, 0, -18]);
  return (
    <MotionBox position="absolute" inset={0} style={{ opacity, y }}>
      {children}
    </MotionBox>
  );
};

/** Piezas para redes: salen de atrás del celular en el paso 04. */
const SocialCards = ({ a, dir }) => {
  const out = useTransform(a, [2.3, 2.95], [0, 1]);
  const opacity = useTransform(a, [2.3, 2.6], [0, 1]);
  // Desktop: se apilan a la derecha del celular. Mobile: salen hacia la izquierda, arriba del avatar.
  const right = dir > 0;
  const x1 = useTransform(out, (v) => `${v * (right ? 116 : -120)}%`);
  const x2 = useTransform(out, (v) => `${v * 108}%`);
  const r1 = useTransform(out, (v) => v * (right ? 7 : -8));
  const r2 = useTransform(out, (v) => v * (right ? 3 : -3));
  const card = (label, ratio, x, rotate, top) => (
    <MotionBox position="absolute" top={top} left="24%" w={right ? "54%" : "46%"} style={{ x, rotate, opacity }} sx={{ transformOrigin: "50% 100%" }}>
      <Box position="relative" sx={{ aspectRatio: ratio }} borderRadius="14px" overflow="hidden" border="3px solid" borderColor="beige" boxShadow="0 20px 40px rgba(0,0,0,0.4)">
        <Image src={CASE.cover} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" draggable={false} />
        <Text position="absolute" {...(right ? { right: "8px" } : { left: "8px" })} bottom="8px" fontFamily="space" fontSize="9px" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase" px={2} py={0.5} borderRadius="full" bg="beige" color="background">
          {label}
        </Text>
      </Box>
    </MotionBox>
  );
  return (
    <Box position="absolute" inset={0} aria-hidden="true">
      {card("Story", "9 / 16", x1, r1, right ? "2%" : "-2%")}
      {/* En mobile no hay lugar para la segunda pieza sin tapar al avatar */}
      {right && card("Post", "4 / 5", x2, r2, "52%")}
    </Box>
  );
};

/** Barra de dirección con el dominio real: aparece cuando la web sale. */
const UrlPill = ({ a }) => {
  const opacity = useTransform(a, [2.35, 2.75], [0, 1]);
  const y = useTransform(a, [2.35, 2.75], [10, 0]);
  return (
    <MotionBox position="absolute" bottom="calc(100% + 12px)" left="50%" style={{ opacity, y, x: "-50%" }} zIndex={4}>
      <Flex align="center" gap={2} px={3} py={1.5} borderRadius="full" bg="beige" color="background" boxShadow="0 10px 24px rgba(0,0,0,0.3)" whiteSpace="nowrap">
        <Box w="7px" h="7px" borderRadius="full" bg="#1E9E5A" />
        <Text fontFamily="space" fontSize={{ base: "10px", xl: "12px" }} fontWeight="bold">
          {CASE.domain}
        </Text>
      </Flex>
    </MotionBox>
  );
};

/* ---------- Escenario: avatar + celular + piezas ---------- */

const Stage = ({ a, active, bubbleOn }) => {
  const dir = useBreakpointValue({ base: -1, xl: 1 }) ?? -1;
  const glowColor = useTransform(a, [0, 1, 2, 3], ["#2D5A47", "#E8D5A3", CASE.glow, "#2D5A47"]);
  const glow = useMotionTemplate`radial-gradient(closest-side at 50% 55%, ${glowColor} 0%, transparent 100%)`;
  const avatarY = useTransform(a, [0, 0.5, 1, 1.5, 2, 2.5, 3], [0, -4, 0, -4, 0, -4, 0]);

  return (
    <Box
      position="relative"
      w="100%"
      flexShrink={0}
      sx={{ "--H": { base: "clamp(280px, 56vh, 480px)", xl: "min(72vh, 620px)" } }}
      h="var(--H)"
      maxW={{ base: "420px", xl: "calc(var(--H) * 0.8 + 200px)" }}
      mx={{ base: "auto", xl: 0 }}
    >
      <MotionBox position="absolute" inset="-10% -14%" style={{ backgroundImage: glow }} opacity={0.35} pointerEvents="none" />

      {/* Matías trabajando */}
      <MotionImage
        src={matiDesk}
        alt=""
        aria-hidden="true"
        position="absolute"
        left={{ base: "-4%", xl: 0 }}
        bottom={0}
        h={{ base: "calc(var(--H) * 0.64)", xl: "calc(var(--H) * 0.72)" }}
        w="auto"
        maxW="none"
        zIndex={1}
        filter="drop-shadow(0 18px 30px rgba(0,0,0,0.45))"
        style={{ y: avatarY }}
        draggable={false}
      />

      {/* Globo: lo que dice en cada paso (desktop) */}
      {bubbleOn && (
        <Box position="absolute" top="calc(var(--H) * 0.1)" left={0} w="calc(var(--H) * 0.42)" zIndex={5} aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <MotionBox
              key={active}
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
              sx={{ transformOrigin: "20% 100%" }}
            >
              <Bubble tail="bottom">{STEPS[active].say}</Bubble>
            </MotionBox>
          </AnimatePresence>
        </Box>
      )}

      {/* Celular + piezas */}
      <Box
        position="absolute"
        bottom={0}
        right={{ base: 0, xl: "auto" }}
        left={{ base: "auto", xl: "calc(var(--H) * 0.4)" }}
        w={{ base: "calc(var(--H) * 0.43)", xl: "calc(var(--H) * 0.4)" }}
        zIndex={2}
      >
        <SocialCards a={a} dir={dir} />
        <Box position="relative" zIndex={2}>
          <BuildPhone a={a} />
          <UrlPill a={a} />
        </Box>
      </Box>

      <Box
        position="absolute"
        top={{ base: 0, xl: "18%" }}
        left={{ base: 0, xl: "calc(var(--H) * 0.8 + 28px)" }}
        w={{ base: "calc(100% - var(--H) * 0.43 - 16px)", xl: "172px" }}
        maxW="172px"
        h="150px"
        zIndex={3}
        aria-hidden="true"
      >
        {CHIPS.map((Chip, i) => (
          <StepChip key={i} index={i} a={a}>
            <Chip />
          </StepChip>
        ))}
      </Box>
    </Box>
  );
};

/* ---------- Riel de pasos (también sirve para saltar) ---------- */

const RailSegment = ({ step, index, a, intro, on, onClick, t }) => {
  const fill = useTransform([a, intro], ([av, iv]) => (index === 0 ? iv : clamp01(av - index + 1)));
  return (
    <PlainButton
      onClick={onClick}
      flex="1"
      minH="44px"
      textAlign="left"
      aria-label={`Ir al paso ${step.n}: ${step.title}`}
      aria-current={on ? "step" : undefined}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px", borderRadius: "md" }}
    >
      <Text fontFamily="space" fontSize="10px" letterSpacing="0.14em" textTransform="uppercase" color={on ? t.accent : t.dim} mb={1.5} whiteSpace="nowrap">
        {step.n}
        <Box as="span" display={{ base: "none", md: "inline" }}>
          {" "}
          {step.title}
        </Box>
      </Text>
      <Box h="2px" bg={t.line} position="relative" overflow="hidden">
        <MotionBox position="absolute" inset={0} bg={t.accent} style={{ scaleX: fill, transformOrigin: "left" }} />
      </Box>
    </PlainButton>
  );
};

/* ---------- Texto del paso activo ---------- */

const StepCopy = ({ step, stroke, t }) => (
  <Box>
    <Flex align={{ base: "center", xl: "flex-end" }} gap={{ base: 3, xl: 0 }} direction={{ base: "row", xl: "column" }} alignItems={{ base: "center", xl: "flex-start" }}>
      <Text fontWeight="800" lineHeight="0.85" fontSize={{ base: "38px", xl: "120px" }} color="transparent" sx={{ WebkitTextStroke: `1.5px ${stroke}` }}>
        {step.n}
      </Text>
      <Text fontWeight="800" textTransform="uppercase" fontSize={{ base: "xl", sm: "2xl", xl: "4xl" }} lineHeight="1.05" mt={{ base: 0, xl: 3 }}>
        {step.title}
      </Text>
    </Flex>
    <Text mt={{ base: 3, xl: 5 }} fontFamily="space" fontSize={{ base: "md", xl: "lg" }} lineHeight="1.6" color={t.muted} maxW="38ch">
      {step.text}
    </Text>
  </Box>
);

/* ---------- Versión sin movimiento ---------- */

const StaticVersion = () => {
  const t = useLpTokens();
  return (
    <Flex mt={{ base: 10, md: 14 }} direction={{ base: "column", lg: "row" }} gap={{ base: 10, lg: 16 }} align={{ base: "stretch", lg: "center" }}>
      <Box as="ol" listStyleType="none" flex="1">
        {STEPS.map((s) => (
          <Flex as="li" key={s.n} gap={5} py={5} borderTop="1px solid" borderColor={t.line}>
            <Text fontFamily="space" fontSize="sm" fontWeight="bold" color={t.accent} letterSpacing="0.2em" pt={1}>
              {s.n}
            </Text>
            <Box>
              <Text as="h3" fontWeight="800" textTransform="uppercase" fontSize="xl">
                {s.title}
              </Text>
              <Text mt={1.5} fontFamily="space" color={t.muted} lineHeight="1.6">
                {s.text}
              </Text>
            </Box>
          </Flex>
        ))}
        <PlansButton mt={4} />
      </Box>
      <Flex align="flex-end" justify="center" gap={2}>
        <Image src={matiDesk} alt="" aria-hidden="true" h={{ base: "220px", md: "300px" }} w="auto" />
        <Box w={{ base: "130px", md: "170px" }}>
          <PhoneFrame maxW="none" w="100%">
            <Image src={CASE.cover} alt={`Portada mobile de la landing de ${CASE.info.name}`} position="absolute" top={`${ISLAND_SAFE_TOP}px`} left={0} w="100%" h={`calc(100% - ${ISLAND_SAFE_TOP}px)`} objectFit="cover" objectPosition="top" />
          </PhoneFrame>
        </Box>
      </Flex>
    </Flex>
  );
};

/* ---------- Sección ---------- */

const OptionA = () => {
  const reduced = useReducedMotion();
  const t = useLpTokens();
  const [stroke] = useToken("colors", [t.accent]);
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const bubbleOn = useBreakpointValue({ base: false, xl: true }) ?? false;

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const a = useTransform(progress, A_IN, A_OUT, { clamp: true });
  const intro = useTransform(progress, [0, A_IN[0]], [0, 1], { clamp: true });
  useMotionValueEvent(a, "change", (v) => setActive(Math.min(N_STEPS - 1, Math.max(0, Math.round(v)))));

  const goTo = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + run * STEP_AT[i], behavior: "smooth" });
  };

  const header = <SectionHeader number="03" title="Desarrollo" subtitle={reduced ? SUBTITLE : `${SUBTITLE} Bajá y mirá cómo se arma.`} />;

  if (reduced) {
    return (
      <ServicioShell>
        {header}
        <StaticVersion />
      </ServicioShell>
    );
  }

  const step = STEPS[active];

  return (
    <ServicioShell pb={{ base: 8, md: 12 }}>
      <Box maxW="2xl">{header}</Box>

      {/* Para lectores de pantalla: los cuatro pasos de una, sin depender del scroll */}
      <VisuallyHidden as="ol">
        {STEPS.map((s) => (
          <li key={s.n}>
            <h3>{`${s.n}. ${s.title}`}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </VisuallyHidden>

      <Box ref={trackRef} data-servicio-track="" position="relative" h={`${(N_STEPS + 1) * 100}vh`} mt={{ base: 6, md: 8 }}>
        <Flex
          position="sticky"
          top={0}
          h="100vh"
          pt={{ base: "84px", xl: "120px" }}
          pb={{ base: 5, xl: 10 }}
          direction={{ base: "column", xl: "row" }}
          align={{ base: "stretch", xl: "flex-start" }}
          justify={{ base: "space-between", xl: "space-between" }}
          gap={{ base: 4, xl: 12 }}
        >
          <Flex direction="column" w={{ base: "100%", xl: "380px" }} flexShrink={0}>
            <Flex gap={1.5} mb={{ base: 4, xl: 10 }}>
              {STEPS.map((s, i) => (
                <RailSegment key={s.n} step={s} index={i} a={a} intro={intro} on={i === active} onClick={() => goTo(i)} t={t} />
              ))}
            </Flex>
            <Box minH={{ base: "150px", xl: "330px" }} aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <MotionBox
                  key={step.n}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <StepCopy step={step} stroke={stroke} t={t} />
                </MotionBox>
              </AnimatePresence>
            </Box>
            <Box display={{ base: "none", xl: "block" }} mt={6}>
              <PlansButton />
            </Box>
          </Flex>

          <Flex flex={{ base: "0 0 auto", xl: "1" }} justify={{ base: "center", xl: "flex-end" }}>
            <Stage a={a} active={active} bubbleOn={bubbleOn} />
          </Flex>
        </Flex>
      </Box>

      <Flex justify={{ base: "flex-start", xl: "flex-end" }} display={{ base: "flex", xl: "none" }} mt={2}>
        <PlansButton />
      </Flex>
    </ServicioShell>
  );
};

export default OptionA;
