import { Box, Flex, Grid, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Text, useBreakpointValue, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import matiSenala from "../../../assets/mati_avatar_senala.webp";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { Bubble } from "../servicio/shared";
import { EASE, FEATURED_INDEX, PLANS, pad2, totalFeatures } from "./plans";
import { Badge, CheckDot, FirstTalk, PartnerNote, PartnerSeal, PlanCta, PlanesHeader, PlanesShell } from "./shared";

/*
 * C · Mostrador
 *
 * Matías está detrás del mostrador: asoma por encima del borde superior del
 * panel, apoya las manos en ese borde y con el índice señala hacia abajo, al
 * detalle del plan elegido. El globo al costado de la cabeza cambia con el
 * plan. Arranca en la Pro, la más elegida.
 *
 * Desktop: el panel tiene dos columnas, las pestañas en vertical a la
 * izquierda (↑/↓) y el detalle a la derecha, justo debajo del dedo.
 * Mobile / tablet: las pestañas van arriba (←/→) como un selector, Matías
 * abajo asomado sobre el panel y el dedo apunta al nombre del plan.
 *
 * Una sola TabList de Chakra (role="tablist") que cambia de lugar por grid.
 * Con prefers-reduced-motion no hay entrada ni transiciones.
 */

/** Lo que dice Matías según el plan elegido (sale del "para quién es" de cada uno). */
const SAYS = {
  basica: "¿Todavía no tenés sitio propio? Arrancá por acá.",
  pro: "La que más se elige: muestra tu presente, no solo tu historia.",
  premium: "Para un sitio completo, con secciones propias y en inglés.",
};

/*
 * Geometría de mati_avatar_senala.webp (1027×791, medida sobre el alfa):
 * el torso se corta en y = 694 (87,7 %), que es la línea donde apoyan los
 * antebrazos; los dedos y el índice cuelgan por debajo hasta y ≈ 789. La
 * punta del índice está en x ≈ 766 (74,6 %) y la oreja derecha de la
 * imagen termina en x ≈ 692 (67 %).
 */
const IMG_W = 1027;
const IMG_H = 791;
const EDGE = 694 / IMG_H;
const geo = (w) => ({
  w: `${w}px`,
  h: (w * IMG_H) / IMG_W,
  edge: `${((w * 694) / IMG_W).toFixed(2)}px`,
  finger: (w * 766) / IMG_W,
  ear: (w * 692) / IMG_W,
});
/* Ancho del avatar por breakpoint y dónde arranca dentro del escenario. */
const AV = { base: geo(230), md: geo(340), lg: geo(460) };
const AV_LEFT = { base: 14, md: 24, lg: 52 };
/* Columna de las pestañas en desktop: el dedo cae sobre el arranque del detalle. */
const TABS_COL = 300;
const by = (fn) => ({ base: fn("base"), md: fn("md"), lg: fn("lg") });

const usePanelTokens = () => ({
  panelBg: useColorModeValue("rgba(255,255,255,0.78)", "rgba(17,17,17,0.9)"),
  border: useColorModeValue("rgba(11,11,11,0.14)", "rgba(255,255,255,0.12)"),
  tabOn: useColorModeValue("rgba(45,90,71,0.12)", "rgba(45,90,71,0.32)"),
  tabHover: useColorModeValue("blackAlpha.50", "whiteAlpha.50"),
  shadow: useColorModeValue("drop-shadow(0 10px 14px rgba(11,11,11,0.22))", "drop-shadow(0 12px 18px rgba(0,0,0,0.5))"),
});

/* ---------- Pestaña: resumen comparable de un plan ---------- */

const PlanTab = ({ plan, index }) => {
  const t = useLpTokens();
  const k = usePanelTokens();
  return (
    <Tab
      flex={{ base: "1", lg: "0 0 auto" }}
      w={{ lg: "100%" }}
      minW={0}
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
      justifyContent="flex-start"
      textAlign="left"
      gap={1}
      px={{ base: 2, md: 4, lg: 4 }}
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

const SaysBubble = ({ plan, ...props }) => {
  const reduced = useReducedMotion();
  return (
    <Box aria-live="polite" aria-atomic="true" {...props}>
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={plan.id}
          initial={reduced ? false : { opacity: 0, scale: 0.92, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.22, ease: EASE }}
          sx={{ transformOrigin: "0% 80%" }}
        >
          <Bubble tail="left">{SAYS[plan.id]}</Bubble>
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

/* ---------- Matías asomado sobre el mostrador ---------- */

/*
 * Entrada: el recorte deja ver solo lo que está por encima del borde
 * (inset inferior = 1 − EDGE) mientras el avatar sube desde atrás; después
 * el recorte se abre hacia abajo y aparecen las manos apoyadas y el dedo.
 */
const HIDE_BELOW = `${((1 - EDGE) * 100).toFixed(2)}%`;
const PEEK = {
  clip: {
    hidden: { clipPath: `inset(-30% -30% ${HIDE_BELOW} -30%)` },
    shown: {
      clipPath: "inset(-30% -30% -20% -30%)",
      transition: { delay: 0.5, duration: 0.3, ease: EASE },
    },
  },
  body: {
    hidden: { y: "38%" },
    shown: { y: "0%", transition: { duration: 0.6, ease: EASE } },
  },
};

const Peeking = () => {
  const k = usePanelTokens();
  const reduced = useReducedMotion();
  return (
    <MotionBox
      position="absolute"
      top={0}
      left={by((b) => `${AV_LEFT[b]}px`)}
      w={by((b) => AV[b].w)}
      zIndex={3}
      pointerEvents="none"
      variants={PEEK.clip}
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
      style={reduced ? { clipPath: "none" } : undefined}
    >
      <MotionBox variants={PEEK.body}>
        <Image
          src={matiSenala}
          alt=""
          aria-hidden="true"
          display="block"
          w="100%"
          h="auto"
          maxW="none"
          filter={k.shadow}
          draggable={false}
          loading="lazy"
          decoding="async"
        />
      </MotionBox>
    </MotionBox>
  );
};

/* ---------- Sección ---------- */

const OptionC = ({ number = "05" }) => {
  const k = usePanelTokens();
  const t = useLpTokens();
  const [index, setIndex] = useState(FEATURED_INDEX);
  const orientation = useBreakpointValue({ base: "horizontal", lg: "vertical" }, { ssr: false });
  const plan = PLANS[index];

  return (
    <PlanesShell>
      <PlanesHeader number={number} aside={false} mb={{ base: 8, md: 10 }} />

      <Tabs
        index={index}
        onChange={setIndex}
        variant="unstyled"
        orientation={orientation}
        isLazy
        display="grid"
        gridTemplateColumns={{ base: "minmax(0, 1fr)", lg: `${TABS_COL}px minmax(0, 1fr)` }}
        position="relative"
      >
        {/* Selector de planes: arriba en mobile, columna izquierda del panel en desktop */}
        <TabList
          aria-label="Planes"
          gridRow={{ base: 1, lg: 2 }}
          gridColumn={{ base: 1, lg: 1 }}
          zIndex={1}
          gap={{ base: 1, md: 2 }}
          p={{ base: 1.5, md: 2, lg: 0 }}
          pt={{ lg: "72px" }}
          pb={{ lg: 8 }}
          pl={{ lg: 5 }}
          pr={{ lg: 5 }}
          mb={{ base: 4, lg: 0 }}
          bg={{ base: k.panelBg, lg: "transparent" }}
          border={{ base: "1px solid", lg: "none" }}
          borderColor={k.border}
          borderRadius={{ base: "16px", lg: 0 }}
          borderRight={{ lg: "1px solid" }}
          borderRightColor={{ lg: k.border }}
        >
          {PLANS.map((p, i) => (
            <PlanTab key={p.id} plan={p} index={i} />
          ))}
        </TabList>

        {/* Escenario: la altura es exactamente la del avatar hasta la línea de los antebrazos */}
        <Box gridRow={{ base: 2, lg: 1 }} gridColumn={{ base: 1, lg: "1 / -1" }} position="relative" h={by((b) => AV[b].edge)} zIndex={2}>
          <Peeking />
          <SaysBubble
            plan={plan}
            position="absolute"
            left={by((b) => `${Math.round(AV_LEFT[b] + AV[b].ear + 10)}px`)}
            right={{ base: 0, lg: "auto" }}
            top={{ base: "4px", md: "14px", lg: "88px" }}
            maxW={{ base: "none", md: "300px", lg: "320px" }}
            zIndex={4}
          />
          <FirstTalk display={{ base: "none", lg: "flex" }} position="absolute" right={0} bottom={0} pb={5} color={t.accent} />
        </Box>

        {/* Fondo del mostrador: ocupa las dos columnas en desktop */}
        <Box
          gridRow={{ base: 3, lg: 2 }}
          gridColumn={{ base: 1, lg: "1 / -1" }}
          borderRadius={{ base: "18px", lg: "22px" }}
          border="1px solid"
          borderColor={k.border}
          bg={k.panelBg}
          backdropFilter="blur(6px)"
          boxShadow="0 30px 70px -30px rgba(0,0,0,0.55)"
          aria-hidden="true"
        />

        <TabPanels gridRow={{ base: 3, lg: 2 }} gridColumn={{ base: 1, lg: 2 }} zIndex={1} minW={0}>
          {PLANS.map((p, i) => (
            <TabPanel
              key={p.id}
              px={{ base: 5, md: 8, lg: 10 }}
              pt={{ base: "44px", md: "56px", lg: "72px" }}
              pb={{ base: 6, md: 8, lg: 10 }}
              _focusVisible={{ outline: "2px solid", outlineColor: "green", outlineOffset: "-2px", borderRadius: "12px" }}
            >
              <PlanDetail plan={p} index={i} />
            </TabPanel>
          ))}
        </TabPanels>
      </Tabs>

      <FirstTalk display={{ base: "flex", lg: "none" }} justifyContent="center" mt={6} color={t.accent} />
      <PartnerNote mt={{ base: 8, md: 12 }} />
    </PlanesShell>
  );
};

export default OptionC;
