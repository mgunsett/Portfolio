import { useEffect, useId } from "react";
import { Box, Flex, Grid, Heading, Image, Link, Text, useBreakpointValue } from "@chakra-ui/react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { scrollToSection } from "../../../utils/scrollToSection";
import matiBust from "../../../assets/mati_avatar3.webp";
import ledWordmark from "../../../assets/partners/led_wordmark.webp";
import { BRAND } from "../../../config/brand";
import { JOINT_CASES, PARTNER, PLAN_NOTE, SIDES, domainOf } from "./alliance";
import { Eyebrow, PartnerLink } from "./shared";


const INK = "background";
const ease = [0.22, 1, 0.36, 1];

/**
 * Cinta del cuello con el nombre del partner repetido.
 * Se dibuja en SVG para poder curvarla: arriba queda anclada (se desvanece con la máscara)
 * y abajo sigue a la credencial. Recibe los springs de inclinación de la card (sin modificarlos)
 * y deriva los suyos: torsión con retraso, comba lateral por inercia y sombreado que gira.
 */
const MotionPath = motion.path;
const MotionRect = motion.rect;
const STRIP_W = 36;
const CX = STRIP_W / 2;
const LANYARD_TEXT = "LED SPORTS · LED SPORTS · LED SPORTS · LED SPORTS · LED SPORTS";

const Lanyard = ({ rotateX, rotateY, still }) => {
  const uid = useId().replace(/:/g, "");
  const H = useBreakpointValue({ base: 120, md: 200 }, { fallback: "md" }) ?? 200;
  const h = useMotionValue(H);
  useEffect(() => {
    h.set(H);
  }, [H, h]);

  // Torsión: misma dirección que la card pero con un spring más blando (la tela llega tarde).
  const twist = useSpring(rotateY, { stiffness: 70, damping: 12, mass: 0.9 });
  // Comba: la velocidad del giro empuja la mitad de la cinta y vuelve con un leve rebote.
  const vel = useVelocity(rotateY);
  const bowTarget = useTransform(vel, (v) => Math.max(-14, Math.min(14, v * 0.09)));
  const bow = useSpring(bowTarget, { stiffness: 110, damping: 7, mass: 0.7 });

  // Contorno: bordes que siguen una curva cuadrática; abajo se angosta según la torsión.
  const strip = useTransform([bow, twist, h], ([b, t, hh]) => {
    const half = CX;
    const bottomHalf = half * (1 - Math.min(Math.abs(t) / 14, 1) * 0.3);
    const midHalf = (half + bottomHalf) / 2;
    const my = hh / 2;
    return `M ${CX - half} 0 Q ${CX + b - midHalf} ${my} ${CX - bottomHalf} ${hh} L ${CX + bottomHalf} ${hh} Q ${CX + b + midHalf} ${my} ${CX + half} 0 Z`;
  });
  // Eje central de abajo hacia arriba: el texto se lee subiendo, como la cinta original.
  const spine = useTransform([bow, h], ([b, hh]) => `M ${CX} ${hh - 6} Q ${CX + b} ${hh / 2} ${CX} 0`);

  // Sombreado: el lado que se aleja se oscurece; un brillo especular se corre hacia el lado cercano.
  const shadeRight = useTransform(twist, [0, 14], [0, 0.55], { clamp: true });
  const shadeLeft = useTransform(twist, [-14, 0], [0.55, 0], { clamp: true });
  const glintX = useTransform(twist, [-14, 14], [CX + 9, CX - 15]);
  const glintOpacity = useTransform(twist, (t) => 0.1 + Math.min(Math.abs(t) / 14, 1) * 0.45);

  // Mosquetón: gira con la card (mismos springs), anclado por arriba a la cinta.
  const clipRotX = useTransform(rotateX, (v) => v * 0.6);

  const clipId = `lny-clip-${uid}`;
  const fadeId = `lny-fade-${uid}`;
  const fadeMaskId = `lny-fmask-${uid}`;
  const darkL = `lny-dl-${uid}`;
  const darkR = `lny-dr-${uid}`;
  const glintId = `lny-gl-${uid}`;
  const spineId = `lny-sp-${uid}`;

  const staticStrip = `M 0 0 L 0 ${H} L ${STRIP_W} ${H} L ${STRIP_W} 0 Z`;
  const staticSpine = `M ${CX} ${H - 6} L ${CX} 0`;

  return (
    <Box position="relative" w={`${STRIP_W}px`} h={`${H}px`} mx="auto" aria-hidden="true">
      <Box
        as="svg"
        position="absolute"
        top={0}
        left={0}
        width={`${STRIP_W}px`}
        height={`${H}px`}
        viewBox={`0 0 ${STRIP_W} ${H}`}
        overflow="visible"
        color={INK}
        sx={{ maskImage: "linear-gradient(to bottom, transparent, #000 45%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 45%)" }}
      >
        <defs>
          <clipPath id={clipId}>
            <MotionPath d={still ? staticStrip : strip} />
          </clipPath>
          {/* La torsión se nota más cerca del mosquetón que arriba. */}
          <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id={fadeMaskId} maskUnits="userSpaceOnUse" x={-40} y={0} width={STRIP_W + 80} height={H}>
            <rect x={-40} y={0} width={STRIP_W + 80} height={H} fill={`url(#${fadeId})`} />
          </mask>
          <linearGradient id={darkL} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.7" />
            <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={darkR} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.3" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={glintId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <MotionPath id={spineId} d={still ? staticSpine : spine} fill="none" />
        </defs>

        <MotionPath d={still ? staticStrip : strip} fill="var(--chakra-colors-ledOrange)" />

        <g clipPath={`url(#${clipId})`}>
          <text
            fill="currentColor"
            fontFamily="var(--chakra-fonts-heading)"
            fontWeight="800"
            fontSize="11"
            letterSpacing="0.3em"
            dominantBaseline="central"
          >
            <textPath href={`#${spineId}`}>{LANYARD_TEXT}</textPath>
          </text>
          {/* Sombra interna fija del borde derecho (la que tenía la cinta plana). */}
          <rect x={STRIP_W - 10} y={0} width={10} height={H} fill={`url(#${darkR})`} opacity={0.3} />
          <g mask={`url(#${fadeMaskId})`}>
            <MotionRect x={-12} y={0} width={STRIP_W + 24} height={H} fill={`url(#${darkL})`} style={{ opacity: still ? 0 : shadeLeft }} />
            <MotionRect x={-12} y={0} width={STRIP_W + 24} height={H} fill={`url(#${darkR})`} style={{ opacity: still ? 0 : shadeRight }} />
            <MotionRect x={still ? CX - 3 : glintX} y={0} width={6} height={H} fill={`url(#${glintId})`} style={{ opacity: still ? 0.1 : glintOpacity }} />
          </g>
        </g>
      </Box>

      {/* Mosquetón: cuelga del extremo de la cinta y gira con la credencial. */}
      <MotionBox
        position="absolute"
        bottom="-18px"
        left="50%"
        ml="-13px"
        w="26px"
        h="30px"
        borderRadius="8px 8px 12px 12px"
        border="4px solid"
        borderColor="#b9b9b9"
        bgGradient="linear(to-b, #e6e6e6, #8a8a8a)"
        bgClip="border-box"
        boxShadow="0 4px 8px rgba(0,0,0,0.35)"
        style={still ? undefined : { rotateY, rotateX: clipRotX, transformPerspective: 500, originX: 0.5, originY: 0 }}
      />
    </Box>
  );
};

/** Código de barras decorativo (barras de ancho variable, fijo). */
const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1];
const Barcode = () => (
  <Flex h="34px" gap="2px" align="stretch" aria-hidden="true">
    {BARS.map((w, i) => (
      <Box key={i} w={`${w}px`} bg={INK} opacity={i % 7 === 0 ? 0.5 : 1} />
    ))}
  </Flex>
);

/** La credencial en sí. Recibe los valores de inclinación y reflejo. */
const Credential = ({ rotateX, rotateY, glare, foil }) => (
  <MotionBox
    position="relative"
    w={{ base: "292px", md: "340px" }}
    borderRadius="22px"
    bg="claro"
    color={INK}
    overflow="hidden"
    boxShadow="0 30px 60px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.08)"
    style={{ rotateX, rotateY, transformPerspective: 900 }}
  >
    {/* Banda superior: el emisor */}
    <Box bg={INK} px={6} pt={7} pb={5} position="relative">
      <Box position="absolute" top="10px" left="50%" ml="-24px" w="48px" h="9px" borderRadius="full" bg="claro" opacity={0.9} />
      <Flex align="center" justify="space-between" gap={3}>
        <Image src={ledWordmark} alt={PARTNER.name} h={{ base: "20px", md: "24px" }} w="auto" />
        <Text fontFamily="space" fontSize="9px" letterSpacing="0.22em" textTransform="uppercase" color="whiteAlpha.800" textAlign="right" lineHeight="1.4">
          Acreditación
          <br />
          SportFolio
        </Text>
      </Flex>
    </Box>

    {/* Titular de la credencial */}
    <Flex px={6} pt={5} gap={4} align="center">
      <Box
        w={{ base: "84px", md: "96px" }}
        h={{ base: "84px", md: "96px" }}
        borderRadius="14px"
        overflow="hidden"
        flexShrink={0}
        bgGradient="radial(circle at 50% 30%, #3c7a60, #2D5A47 60%, #183326)"
        position="relative"
      >
        <Image src={matiBust} alt="Avatar de Matías Gunsett" position="absolute" top="10%" left={0} w="100%" h="100%" objectFit="cover" objectPosition="50% 0%" />
      </Box>
      <Box minW={0}>
        <Text fontFamily="space" fontSize="9px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.75}>
          {SIDES[0].role}
        </Text>
        <Text fontFamily="heading" fontWeight="800" fontSize={{ base: "md", md: "xl" }} textTransform="uppercase" lineHeight="1.05" mt={1}>
          {BRAND.person}
        </Text>
        <Box display="inline-block" mt={2} px={2} py={0.5} borderRadius="md" bg="green" color="beige" fontFamily="space" fontSize="10px" fontWeight="600" letterSpacing="0.08em">
          {BRAND.service}
        </Box>
      </Box>
    </Flex>

    {/* Reparto: qué pone cada parte */}
    <Grid templateColumns="1fr 1fr" mx={6} mt={5} border="1px solid" borderColor="blackAlpha.300" borderRadius="12px" overflow="hidden">
      {SIDES.map((s, i) => (
        <Box key={s.id} p={3} bg={i === 1 ? "blackAlpha.100" : "transparent"} borderLeft={i === 1 ? "1px solid" : "none"} borderColor="blackAlpha.300">
          <Text fontFamily="space" fontSize="9px" letterSpacing="0.16em" textTransform="uppercase" fontWeight="700" color={i === 1 ? "ledOrangeDark" : "green"}>
            {s.id === "led" ? PARTNER.name : "Web"}
          </Text>
          {s.items.map((it) => (
            <Text key={it.title} fontSize="xs" fontWeight="700" lineHeight="1.35" mt={1}>
              {it.title}
            </Text>
          ))}
        </Box>
      ))}
    </Grid>

    {/* Casos hechos para LED Sports */}
    <Box px={6} mt={4}>
      <Text fontFamily="space" fontSize="9px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.75}>
        Casos para LED Sports
      </Text>
      <Flex wrap="wrap" gap={1.5} mt={2}>
        {JOINT_CASES.map((c) => (
          <Box key={c.slug} px={2} py={1} borderRadius="md" border="1px solid" borderColor="blackAlpha.400" fontFamily="space" fontSize="10px" fontWeight="600" lineHeight="1.2">
            {c.name}
          </Box>
        ))}
      </Flex>
    </Box>

    {/* Pie: código, sello holográfico y dominio */}
    <Flex px={6} pt={5} pb={6} align="flex-end" justify="space-between" gap={3}>
      <Barcode />
      <Flex direction="column" align="flex-end" gap={2}>
        <MotionBox
          w="38px"
          h="38px"
          borderRadius="full"
          style={{ backgroundImage: foil }}
          boxShadow="inset 0 0 0 1px rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.2)"
          aria-hidden="true"
        />
        <Text fontFamily="space" fontSize="10px" fontWeight="600" opacity={0.8}>
          {domainOf(PARTNER.url)}
        </Text>
      </Flex>
    </Flex>

    {/* Reflejo que sigue al puntero */}
    <MotionBox position="absolute" inset={0} pointerEvents="none" style={{ backgroundImage: glare }} sx={{ mixBlendMode: "soft-light" }} aria-hidden="true" />
  </MotionBox>
);

const PartnersC = () => {
  const t = useLpTokens();
  const reduce = useReducedMotion();

  // Posición del puntero sobre la credencial, normalizada a 0..1.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const hue = useTransform(px, [0, 1], [0, 300]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.75), rgba(255,255,255,0) 55%)`;
  const foil = useMotionTemplate`conic-gradient(from ${hue}deg, #f5a00f, #e8d5a3, #86c0a2, #7aa7ff, #d58cff, #f5a00f)`;

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <Box as="section" aria-labelledby="partners-c-title" position="relative" py={{ base: 16, md: 20 }} px={{ base: 6, md: 12, lg: 24 }} overflowX="clip">
      <Grid maxW="6xl" mx="auto" templateColumns={{ base: "1fr", md: "1.15fr 0.85fr" }} gap={{ base: 12, md: 16 }} alignItems="center">
        {/* Texto */}
        <MotionBox
          order={{ base: 2, md: 1 }}
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease }}
        >
          <Eyebrow>SportFolio for LED Sports</Eyebrow>
          <Heading id="partners-c-title" as="h2" mt={4} fontSize={{ base: "2xl", md: "4xl" }} fontWeight="700" textTransform="uppercase" lineHeight="1.12">
            Web profesional para jugadores{" "}
            <Box as="span" color={t.accent}>
              by LED Sports.
            </Box>
          </Heading>
          <Text mt={5} fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={t.muted} lineHeight="1.65" maxW="52ch">
            <Box as="span" fontWeight="600" color={t.accent === "yellow" ? "beige" : "black"}>
              {PARTNER.name}
            </Box>
            , la {PARTNER.role.toLowerCase()}, que representa a sus jugadores, produce su contenido y cuida su marca personal. SportFolio
            nace diseñando y desarrollando la web profesional de cada jugador.
          </Text>

          <Flex mt={8} gap={{ base: 4, md: 6 }} align="center" wrap="wrap">
            <PartnerLink />
            <PartnerLink variant="ghost" />
          </Flex>
        </MotionBox>

        {/* Credencial colgada */}
        <Flex order={{ base: 1, md: 2 }} justify="center" alignSelf="start" mt={{ base: -16, md: -20 }} sx={{ perspective: "1000px" }}>
          <MotionBox
            initial={reduce ? false : { rotate: -16, y: -40, opacity: 0 }}
            whileInView={{ rotate: 0, y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 7, mass: 0.9 }}
            sx={{ transformOrigin: "50% 0%" }}
          >
            <Lanyard rotateX={rotateX} rotateY={rotateY} still={reduce} />
            <Box onPointerMove={onMove} onPointerLeave={onLeave} mt="10px" role="img" aria-label={`Credencial de SportFolio: ${BRAND.person}, ${SIDES[0].role.toLowerCase()}, acreditado por ${PARTNER.name}. Casos para LED Sports: ${JOINT_CASES.map((c) => c.name).join(", ")}.`}>
              <Credential rotateX={reduce ? 0 : rotateX} rotateY={reduce ? 0 : rotateY} glare={glare} foil={foil} />
            </Box>
          </MotionBox>
        </Flex>
      </Grid>
    </Box>
  );
};

export default PartnersC;
