import { Box, Flex, Grid, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Text, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import matiAvatar from "../../../assets/mati_avatar.webp";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox, MotionImage } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { Bubble } from "../servicio/shared";
import { EASE, FEATURED_INDEX, PLANS, pad2, totalFeatures } from "./plans";
import { Badge, CheckDot, FirstTalk, PartnerNote, PartnerSeal, PlanCta, PlanesHeader, PlanesShell } from "./shared";

/*
 * C · Mostrador
 *
 * Matías atiende el mostrador: está apoyado sobre el panel de planes y te
 * recomienda según lo que elijas. Arriba, las tres pestañas sirven de tabla
 * resumida (nombre, alcance y cuántas prestaciones trae cada uno) y abajo el
 * detalle del plan elegido con su CTA. Arranca en la Pro, la más elegida.
 *
 * Las pestañas son las de Chakra (role="tablist"): flechas para moverse,
 * Tab para entrar al panel. Con prefers-reduced-motion no hay transiciones.
 */

/** Lo que dice Matías según el plan elegido (sale del "para quién es" de cada uno). */
const SAYS = {
  basica: "¿Todavía no tenés sitio propio? Arrancá por acá.",
  pro: "La que más se elige: muestra tu presente, no solo tu historia.",
  premium: "Para un sitio completo, con secciones propias y en inglés.",
};

/*
 * Geometría del avatar (mati_avatar.webp, 537×1267): el codo apoya a un 26 %
 * del alto y la mano cuelga desde un 72 % del ancho. Con esos números el
 * antebrazo queda sobre el borde superior del panel.
 */
const AV_H = 600;
const AV_W = Math.round((AV_H * 537) / 1267);
const ELBOW = Math.round(AV_H * 0.29);
const HAND = Math.round(AV_W * 0.7);

const usePanelTokens = () => ({
  panelBg: useColorModeValue("rgba(255,255,255,0.78)", "rgba(17,17,17,0.9)"),
  border: useColorModeValue("rgba(11,11,11,0.14)", "rgba(255,255,255,0.12)"),
  tabOn: useColorModeValue("rgba(45,90,71,0.12)", "rgba(45,90,71,0.32)"),
  tabHover: useColorModeValue("blackAlpha.50", "whiteAlpha.50"),
});

/* ---------- Pestaña: resumen comparable de un plan ---------- */

const PlanTab = ({ plan, index }) => {
  const t = useLpTokens();
  const k = usePanelTokens();
  return (
    <Tab
      flex="1"
      minW={0}
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
      justifyContent="flex-start"
      textAlign="left"
      gap={1}
      px={{ base: 2, md: 4, lg: 5 }}
      py={{ base: 3, lg: 4 }}
      minH="44px"
      borderRadius="12px"
      border="1px solid"
      borderColor="transparent"
      position="relative"
      transition="background 0.2s ease, border-color 0.2s ease"
      _hover={{ bg: k.tabHover }}
      _selected={{ bg: k.tabOn, borderColor: "green" }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px" }}
      sx={{ "@media (prefers-reduced-motion: reduce)": { transition: "none" } }}
    >
      <Flex align="center" justify="space-between" w="100%" gap={2} minH="20px">
        <Text as="span" fontFamily="space" fontSize="10px" fontWeight="700" letterSpacing="0.18em" color={t.accent}>
          {pad2(index + 1)}
        </Text>
        {plan.badge && (
          <Badge display={{ base: "none", md: "inline-block" }} fontSize="8px" px={2} py={0.5}>
            {plan.badge}
          </Badge>
        )}
        {plan.badge && (
          <Box as="span" display={{ base: "inline-block", md: "none" }} w="8px" h="8px" borderRadius="full" bg="yellow" aria-hidden="true" />
        )}
      </Flex>
      <Text as="span" fontFamily={{ base: "space", md: "heading" }} fontWeight={{ base: "700", md: "800" }} textTransform="uppercase" letterSpacing={{ base: "0.04em", md: "normal" }} fontSize={{ base: "14px", md: "md", lg: "lg" }} lineHeight="1.1" maxW="100%">
        <Box as="span" display={{ base: "inline", md: "none" }}>
          {plan.short}
        </Box>
        <Box as="span" display={{ base: "none", md: "inline" }}>
          {plan.name}
        </Box>
      </Text>
      <Text as="span" fontFamily="space" fontSize={{ base: "10px", md: "11px" }} letterSpacing="0.06em" color={t.muted}>
        {totalFeatures(index)}
        <Box as="span" display={{ base: "none", md: "inline" }}>
          {" "}prestaciones
        </Box>
        <Box as="span" display={{ base: "inline", md: "none" }}>
          {" "}ítems
        </Box>
      </Text>
    </Tab>
  );
};

/* ---------- Detalle del plan elegido ---------- */

const PlanDetail = ({ plan, index }) => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const inherited = index > 0 ? totalFeatures(index - 1) : 0;
  const prev = PLANS[index - 1];

  return (
    <MotionBox
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <Grid templateColumns={{ base: "1fr", md: "minmax(0, 0.9fr) minmax(0, 1.1fr)" }} gap={{ base: 6, md: 10 }}>
        <Flex direction="column" align="flex-start" minW={0}>
          <Text as="h3" fontWeight="800" textTransform="uppercase" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1.05">
            {plan.name}
          </Text>
          {plan.scope && (
            <Text mt={2} fontFamily="space" fontSize="xs" fontWeight="600" letterSpacing="0.1em" textTransform="uppercase" color={t.accent}>
              {plan.scope}
            </Text>
          )}
          <Text mt={4} fontFamily="space" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6" color={t.muted}>
            {plan.audience}
          </Text>
          {plan.withPartner && <PartnerSeal mt={4} />}
          <Box w="100%" mt={{ base: 6, md: "auto" }} pt={{ md: 8 }}>
            <PlanCta plan={plan} solid>
              Consultar por la {plan.short} →
            </PlanCta>
          </Box>
        </Flex>

        <Box minW={0}>
          {index > 0 ? (
            <Flex
              align="center"
              gap={3}
              mb={4}
              px={3}
              py={2.5}
              borderRadius="10px"
              border="1px dashed"
              borderColor={t.line}
            >
              <Text fontFamily="space" fontWeight="700" fontSize="xl" lineHeight="1" color={t.accent} sx={{ fontVariantNumeric: "tabular-nums" }}>
                {pad2(inherited)}
              </Text>
              <Text fontFamily="space" fontSize="xs" lineHeight="1.4" color={t.muted}>
                {plan.inherits.replace(" +", "")}
                <Box as="span" display="block" fontSize="10px" letterSpacing="0.12em" textTransform="uppercase" color={t.dim}>
                  ya incluido · y suma:
                </Box>
                <Box as="span" srOnly>
                  {` (${inherited} prestaciones de la ${prev.name})`}
                </Box>
              </Text>
            </Flex>
          ) : (
            <Text mb={4} fontFamily="space" fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color={t.dim}>
              Todo lo que incluye
            </Text>
          )}
          <Flex as="ul" direction="column" gap={3} pl={0} listStyleType="none">
            {plan.features.map((f) => (
              <Flex as="li" key={f} gap={3} align="flex-start">
                <CheckDot color={t.accent} mt="2px" />
                <Text fontFamily="space" fontSize="sm" lineHeight="1.5" opacity={0.9}>
                  {f}
                </Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      </Grid>
    </MotionBox>
  );
};

/* ---------- Globo que cambia con el plan ---------- */

const SaysBubble = ({ plan, tail }) => {
  const reduced = useReducedMotion();
  return (
    <Box aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={plan.id}
          initial={reduced ? false : { opacity: 0, scale: 0.92, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.22, ease: EASE }}
          sx={{ transformOrigin: tail === "left" ? "0% 50%" : "20% 100%" }}
        >
          <Bubble tail={tail}>{SAYS[plan.id]}</Bubble>
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

/* ---------- Sección ---------- */

const OptionC = ({ number = "05" }) => {
  const k = usePanelTokens();
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(FEATURED_INDEX);
  const plan = PLANS[index];

  return (
    <PlanesShell>
      <PlanesHeader number={number} aside={false} mb={{ base: 8, lg: 4 }} />

      {/* Mobile / tablet: Matías en busto con el globo, arriba de las pestañas */}
      <Flex display={{ base: "flex", lg: "none" }} align="center" gap={3} mb={5}>
        <Box
          w="64px"
          h="64px"
          flexShrink={0}
          borderRadius="full"
          overflow="hidden"
          position="relative"
          bgGradient="radial(circle at 50% 30%, #3c7a60, #2D5A47 60%, #183326)"
        >
          <Image src={matiBust} alt="Matías Gunsett" position="absolute" top="8%" left={0} w="100%" h="100%" objectFit="cover" objectPosition="50% 0%" />
        </Box>
        <Box flex="1" minW={0}>
          <SaysBubble plan={plan} tail="left" />
        </Box>
      </Flex>

      {/* Desktop: lugar para la cabeza y el globo, encima del mostrador */}
      <Flex display={{ base: "none", lg: "flex" }} h={`${ELBOW + 24}px`} align="flex-start" justify="space-between" pl={`${Math.round(AV_W * 0.74)}px`} pt="56px">
        <Box maxW="330px">
          <SaysBubble plan={plan} tail="left" />
        </Box>
        <FirstTalk color={t.accent} mt="auto" pb={6} />
      </Flex>

      <Box position="relative" ml={{ lg: `${HAND}px` }}>
        {/* Matías apoyado sobre el mostrador */}
        <MotionImage
          src={matiAvatar}
          alt=""
          aria-hidden="true"
          display={{ base: "none", lg: "block" }}
          position="absolute"
          top={`-${ELBOW}px`}
          left={`-${HAND}px`}
          h={`${AV_H}px`}
          w="auto"
          maxW="none"
          zIndex={2}
          pointerEvents="none"
          filter="drop-shadow(0 18px 30px rgba(0,0,0,0.4))"
          draggable={false}
          initial={reduced ? false : { opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASE }}
        />

        <Box
          position="relative"
          zIndex={1}
          borderRadius="22px"
          border="1px solid"
          borderColor={k.border}
          bg={k.panelBg}
          backdropFilter="blur(6px)"
          boxShadow="0 30px 70px -30px rgba(0,0,0,0.55)"
          p={{ base: 2, md: 3 }}
          pl={{ lg: `${AV_W - HAND + 24}px` }}
          minH={{ lg: `${AV_H - ELBOW + 40}px` }}
        >
          <Tabs index={index} onChange={setIndex} variant="unstyled" isLazy>
            <TabList gap={{ base: 1, md: 2 }} aria-label="Planes">
              {PLANS.map((p, i) => (
                <PlanTab key={p.id} plan={p} index={i} />
              ))}
            </TabList>
            <Box h="1px" bg={k.border} mx={{ base: 1, md: 2 }} my={{ base: 2, md: 3 }} />
            <TabPanels>
              {PLANS.map((p, i) => (
                <TabPanel key={p.id} px={{ base: 3, md: 5, lg: 6 }} pt={{ base: 4, md: 6 }} pb={{ base: 4, md: 6 }} _focusVisible={{ outline: "2px solid", outlineColor: "green", outlineOffset: "-2px", borderRadius: "12px" }}>
                  <PlanDetail plan={p} index={i} />
                </TabPanel>
              ))}
            </TabPanels>
          </Tabs>
        </Box>
      </Box>

      <FirstTalk display={{ base: "flex", lg: "none" }} justifyContent="center" mt={6} color={t.accent} />
      <PartnerNote mt={{ base: 8, md: 12 }} />
    </PlanesShell>
  );
};

export default OptionC;
