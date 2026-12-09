import { Box, Flex, Grid, Heading, Image, Link, Text } from "@chakra-ui/react";
import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { scrollToSection } from "../../../utils/scrollToSection";
import matiBust from "../../../assets/mati_avatar3.webp";
import ledWordmark from "../../../assets/partners/led_wordmark.webp";
import { BRAND } from "../../../config/brand";
import { JOINT_CASES, PARTNER, PLAN_NOTE, SIDES, domainOf } from "./alliance";
import { Eyebrow, PartnerLink } from "./shared";

/*
 * C · Credencial
 * La alianza como una acreditación de partido: la emite LED Sports y la lleva
 * Matías. Cuelga de una cinta naranja, entra balanceándose y responde al
 * puntero con inclinación 3D y un reflejo que sigue al cursor (micro-
 * interacción protagonista). Todo lo que dice la credencial es real: el reparto
 * de tareas y los casos que LED Sports presenta como trabajo conjunto.
 */

const INK = "background";
const ease = [0.22, 1, 0.36, 1];

/** Cinta del cuello con el nombre del partner repetido. */
const Lanyard = () => (
  <Box position="relative" w="36px" h={{ base: "120px", md: "200px" }} mx="auto" aria-hidden="true">
    <Box
      position="absolute"
      inset={0}
      bg="ledOrange"
      sx={{ maskImage: "linear-gradient(to bottom, transparent, #000 45%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 45%)" }}
      borderRadius="2px"
      boxShadow="inset -6px 0 10px rgba(0,0,0,0.18)"
      overflow="hidden"
      display="flex"
      justifyContent="center"
    >
      <Text
        fontFamily="heading"
        fontWeight="800"
        fontSize="11px"
        letterSpacing="0.3em"
        color={INK}
        whiteSpace="nowrap"
        sx={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        LED SPORTS · LED SPORTS · LED SPORTS · LED SPORTS
      </Text>
    </Box>
    {/* Mosquetón */}
    <Box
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
    />
  </Box>
);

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
            Las webs de los jugadores{" "}
            <Box as="span" color={t.accent}>
              de LED Sports.
            </Box>
          </Heading>
          <Text mt={5} fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={t.muted} lineHeight="1.65" maxW="52ch">
            <Box as="span" fontWeight="600" color={t.accent === "yellow" ? "beige" : "black"}>
              {PARTNER.name}
            </Box>
            , {PARTNER.role.toLowerCase()}, representa a sus jugadores, produce su contenido y cuida su marca personal. SportFolio
            diseña y desarrolla sus webs con ese material: cada landing de esta página se hizo para LED Sports.
          </Text>

          <Flex mt={6} align="flex-start" gap={3} p={4} borderRadius="xl" border="1px solid" borderColor={t.line} bg={t.panel} maxW="52ch">
            <Box w={2} h={2} mt="7px" borderRadius="full" bg="ledOrange" flexShrink={0} />
            <Text fontFamily="space" fontSize="sm" color={t.muted} lineHeight="1.55">
              {PLAN_NOTE}{" "}
              <Link
                href="#planes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("planes");
                }}
                color={t.accent}
                fontWeight="600"
                textDecoration="underline"
                textUnderlineOffset="3px"
                display="inline-block"
                py={1}
                _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px" }}
              >
                Ver planes
              </Link>
            </Text>
          </Flex>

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
            <Lanyard />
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
