import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Flex,
  Grid,
  Text,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { useRef } from "react";
import { useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { FEATURED_INDEX, PLANS, listLabel, pad2, totalFeatures } from "./plans";
import { Badge, CheckDot, PartnerNote, PartnerSeal, PlanCta, PlanesHeader, PlanesShell } from "./shared";

/*
 * B · Escalera (animación de scroll)
 *
 * Los planes son escalones: cada uno apoya sobre lo que incluye el anterior.
 * Debajo de cada card hay una barra apilada que mide lo que trae el plan
 * (6 · 11 · 16 prestaciones) con un tramo de color por plan de origen: se lee
 * de un vistazo que la Pro es la Básica + 5. Al bajar, las barras crecen desde
 * el piso y suben las cards con ellas hasta formar la escalera. No hay pin: se
 * mueve solo la escalera, el texto nunca deja de verse.
 *
 * Mobile: las cards apiladas, cada una con su barra horizontal que se llena al
 * pasar. Con prefers-reduced-motion todo queda en su lugar final.
 */

const UNIT = 7; // px de barra por prestación (desktop)
const GAP = 3; // px entre tramos de la barra
const TOTALS = PLANS.map((_, i) => totalFeatures(i));
const barHeight = (i) => TOTALS[i] * UNIT + i * GAP;
const MAX_BAR = barHeight(PLANS.length - 1);

/** Color de cada tramo según el plan que lo aporta. */
const useSegmentColors = () => [
  useColorModeValue("blackAlpha.400", "whiteAlpha.500"),
  "green",
  useColorModeValue("#B89B55", "yellow"),
];

const useCardTokens = () => ({
  bg: useColorModeValue("rgba(255,255,255,0.7)", "rgba(17,17,17,0.85)"),
  featuredBg: useColorModeValue(
    "linear(to-b, rgba(45,90,71,0.16), rgba(248,246,241,0.96))",
    "linear(to-b, rgba(45,90,71,0.34), rgba(17,17,17,0.96))",
  ),
  border: useColorModeValue("rgba(11,11,11,0.14)", "rgba(255,255,255,0.12)"),
});

/* ---------- Barra apilada (vertical en desktop, horizontal en mobile) ---------- */

const StackedBar = ({ index, horizontal = false }) => {
  const colors = useSegmentColors();
  return (
    <Flex direction={horizontal ? "row" : "column-reverse"} gap={`${GAP}px`} w="100%" h="100%" aria-hidden="true">
      {PLANS.slice(0, index + 1).map((p, si) => (
        <Box
          key={p.id}
          flex={p.features.length}
          bg={colors[si]}
          borderRadius={horizontal ? "full" : "6px"}
        />
      ))}
    </Flex>
  );
};

/* ---------- Lista de prestaciones ---------- */

const FeatureList = ({ plan, accent }) => (
  <Flex as="ul" direction="column" gap={3} pl={0} listStyleType="none">
    {plan.features.map((f) => (
      <Flex as="li" key={f} gap={3} align="flex-start">
        <CheckDot color={accent} mt="2px" />
        <Text fontFamily="space" fontSize="sm" lineHeight="1.5" opacity={0.88}>
          {f}
        </Text>
      </Flex>
    ))}
  </Flex>
);

/* ---------- Card ---------- */

const PlanCard = ({ plan, index, compact, meter }) => {
  const t = useLpTokens();
  const c = useCardTokens();
  const reduced = useReducedMotion();
  const featured = plan.featured;

  return (
    <Flex
      direction="column"
      position="relative"
      h="100%"
      borderRadius="18px"
      border="1px solid"
      borderColor={featured ? "green" : c.border}
      bg={featured ? undefined : c.bg}
      bgGradient={featured ? c.featuredBg : undefined}
      boxShadow={featured ? "0 24px 60px -20px rgba(0,0,0,0.5)" : "none"}
      px={{ base: 5, md: 6, lg: 6, xl: 7 }}
      py={{ base: 6, lg: 7 }}
    >
      <Flex align="center" justify="space-between" gap={3} mb={3}>
        <Text fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.2em" color={t.accent}>
          ESCALÓN {pad2(index + 1)}
        </Text>
        {plan.badge && <Badge>{plan.badge}</Badge>}
      </Flex>

      <Text as="h3" fontWeight="800" textTransform="uppercase" fontSize={{ base: "xl", xl: "2xl" }} lineHeight="1.1">
        {plan.name}
      </Text>
      {plan.scope && (
        <Text mt={2} fontFamily="space" fontSize="xs" fontWeight="600" letterSpacing="0.1em" textTransform="uppercase" color={t.accent}>
          {plan.scope}
        </Text>
      )}
      {plan.withPartner && (
        <Box mt={3}>
          <PartnerSeal />
        </Box>
      )}
      <Text mt={3} fontFamily="space" fontSize="sm" lineHeight="1.6" color={t.muted}>
        {plan.audience}
      </Text>

      {meter}

      <Box h="1px" bg={t.line} my={5} />

      {compact ? (
        <Accordion allowToggle mb={5} reduceMotion={Boolean(reduced)}>
          <AccordionItem border="none">
            <AccordionButton px={0} py={3} minH="44px" borderRadius="6px" _hover={{ bg: "transparent" }} _focusVisible={{ boxShadow: "outline" }}>
              <Box as="span" flex="1" textAlign="left" fontFamily="space" fontSize="11px" letterSpacing="0.16em" textTransform="uppercase" color={t.muted}>
                {listLabel(plan)}{" "}
                <Box as="span" color={t.accent}>
                  ({plan.features.length})
                </Box>
              </Box>
              <AccordionIcon color={t.accent} />
            </AccordionButton>
            <AccordionPanel px={0} pt={3} pb={0}>
              <FeatureList plan={plan} accent={t.accent} />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      ) : (
        <Box mb={7}>
          <Text mb={4} fontFamily="space" fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color={t.dim}>
            {listLabel(plan)}
          </Text>
          <FeatureList plan={plan} accent={t.accent} />
        </Box>
      )}

      <PlanCta plan={plan} mt="auto" />
    </Flex>
  );
};

/* ---------- Desktop: la escalera ---------- */

const StairColumn = ({ plan, index, progress }) => {
  const t = useLpTokens();
  const h = barHeight(index);
  // Cada escalón arranca un poco después que el anterior.
  const p = useTransform(progress, [index * 0.12, 0.62 + index * 0.16], [0, 1], { clamp: true });
  const y = useTransform(p, (v) => (1 - v) * h);

  return (
    <Flex direction="column" h="100%">
      <Box h={`${MAX_BAR - h}px`} flexShrink={0} />
      <MotionBox flex="1" position="relative" zIndex={1} style={{ y }}>
        <PlanCard plan={plan} index={index} />
      </MotionBox>
      <Box h={`${h}px`} mt={3} flexShrink={0} position="relative">
        <MotionBox position="absolute" inset={0} style={{ scaleY: p, transformOrigin: "50% 100%" }}>
          <StackedBar index={index} />
        </MotionBox>
      </Box>
      {/* Piso: lo que trae el plan en números */}
      <Flex borderTop="1px solid" borderColor={t.line} pt={3} mt={0} align="baseline" gap={2}>
        <Text fontFamily="space" fontWeight="700" fontSize="3xl" lineHeight="1" color={index === FEATURED_INDEX ? t.accent : undefined} sx={{ fontVariantNumeric: "tabular-nums" }}>
          {pad2(TOTALS[index])}
        </Text>
        <Text fontFamily="space" fontSize="11px" letterSpacing="0.16em" textTransform="uppercase" color={t.muted}>
          prestaciones
        </Text>
      </Flex>
    </Flex>
  );
};

const Legend = (props) => {
  const t = useLpTokens();
  const colors = useSegmentColors();
  return (
    <Flex gap={{ base: 4, md: 6 }} wrap="wrap" aria-hidden="true" {...props}>
      {PLANS.map((p, i) => (
        <Flex key={p.id} align="center" gap={2}>
          <Box w="14px" h="8px" borderRadius="2px" bg={colors[i]} />
          <Text fontFamily="space" fontSize="11px" letterSpacing="0.14em" textTransform="uppercase" color={t.muted}>
            {i === 0 ? `Base · ${p.short}` : `Suma ${p.short}`}
          </Text>
        </Flex>
      ))}
    </Flex>
  );
};

/* ---------- Mobile: barra horizontal que se llena al pasar ---------- */

const MobileMeter = ({ index }) => {
  const t = useLpTokens();
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 55%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0, 1]);
  const pct = (TOTALS[index] / TOTALS[TOTALS.length - 1]) * 100;
  return (
    <Box ref={ref} mt={4}>
      <Flex justify="space-between" align="baseline" mb={2}>
        <Text fontFamily="space" fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color={t.muted}>
          Alcance
        </Text>
        <Text fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.1em" color={t.accent}>
          {pad2(TOTALS[index])} / {pad2(TOTALS[TOTALS.length - 1])} prestaciones
        </Text>
      </Flex>
      <Box h="8px" borderRadius="full" bg={t.panel} border="1px solid" borderColor={t.line} overflow="hidden" p="1px">
        <MotionBox h="100%" w={`${pct}%`} style={{ scaleX: fill, transformOrigin: "0% 50%" }}>
          <StackedBar index={index} horizontal />
        </MotionBox>
      </Box>
    </Box>
  );
};

/** La escalera: dueña de su propio useScroll (solo se monta en desktop). */
const Stairs = () => {
  const reduced = useReducedMotion();
  const gridRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start end", "center center"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const still = useMotionValue(1);
  const progress = reduced ? still : smooth;

  return (
    <Grid ref={gridRef} data-stairs="" templateColumns="repeat(3, minmax(0, 1fr))" gap={{ lg: 5, xl: 7 }} alignItems="stretch">
      {PLANS.map((plan, i) => (
        <StairColumn key={plan.id} plan={plan} index={i} progress={progress} />
      ))}
    </Grid>
  );
};

/* ---------- Sección ---------- */

const OptionB = ({ number = "05" }) => {
  const stairs = useBreakpointValue({ base: false, lg: true }, { ssr: false }) ?? false;

  return (
    <PlanesShell>
      <PlanesHeader
        number={number}
        subtitle="Tres alcances posibles, y cada uno sube un escalón sobre el anterior. Elegís hasta dónde llega el sitio y el presupuesto se arma sobre eso."
        mb={{ base: 8, md: 10 }}
      />
      <Legend mb={{ base: 8, lg: 6 }} display={{ base: "none", lg: "flex" }} />

      {stairs ? (
        <Stairs />
      ) : (
        <Flex data-stairs="" direction="column" gap={5} maxW="md" mx="auto">
          {PLANS.map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} index={i} compact meter={<MobileMeter index={i} />} />
          ))}
          <Legend justify="center" mt={2} />
        </Flex>
      )}

      <PartnerNote mt={{ base: 10, md: 12 }} />
    </PlanesShell>
  );
};

export default OptionB;
