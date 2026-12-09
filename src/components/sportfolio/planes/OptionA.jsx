import { Box, Flex, Icon, Text, VisuallyHidden, chakra, useColorModeValue } from "@chakra-ui/react";
import { useReducedMotion } from "framer-motion";
import { MdCheck, MdRemove } from "react-icons/md";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { EASE, FEATURED_INDEX, PLANS, totalFeatures } from "./plans";
import { Badge, PartnerNote, PartnerSeal, PlanCta, PlanesHeader, PlanesShell } from "./shared";

/*
 * A · Tabla
 *
 * Los planes son acumulativos, así que la forma más honesta de mostrarlos es
 * una tabla de comparación real (<table>): una fila por prestación, una
 * columna por plan, agrupadas por lo que suma cada uno. La columna de la Pro
 * va resaltada de arriba abajo, como el líder en una tabla de posiciones.
 *
 * Mobile: cada fila se parte en dos —el texto ocupa todo el ancho y debajo
 * van las tres marcas alineadas con la cabecera, que queda fija arriba—.
 * Así se sigue comparando columna contra columna sin scroll horizontal.
 */

const Table = chakra("table");
const Thead = chakra("thead");
const Tbody = chakra("tbody");
const Tfoot = chakra("tfoot");
const Tr = chakra("tr");
const Th = chakra("th");
const Td = chakra("td");

/** En mobile, cada fila es una grilla de 3 columnas con el rótulo arriba a todo el ancho. */
const ROW_GRID = { base: "grid", lg: "table-row" };
const COLS = "repeat(3, minmax(0, 1fr))";

const useTableTokens = () => {
  const t = useLpTokens();
  return {
    ...t,
    tint: useColorModeValue("rgba(45,90,71,0.13)", "rgba(45,90,71,0.24)"),
    headBg: useColorModeValue("#F5F0E6", "#0B0B0B"),
    rowLine: useColorModeValue("blackAlpha.100", "whiteAlpha.100"),
    edge: useColorModeValue("rgba(45,90,71,0.55)", "rgba(45,90,71,0.9)"),
    groupInk: useColorModeValue("green", "yellow"),
  };
};

/** Estilo de una celda según su columna: la destacada lleva tinte y bordes laterales. */
const colCell = (ci, k, { top = false, bottom = false } = {}) => {
  if (ci !== FEATURED_INDEX) return {};
  // El color va dentro del shorthand: un `borderColor` aparte lo pisa la media query.
  const line = `1px solid ${k.edge}`;
  return {
    bg: k.tint,
    borderLeft: { lg: line },
    borderRight: { lg: line },
    borderTop: top ? { lg: line } : undefined,
    borderBottom: bottom ? { lg: line } : undefined,
    borderTopRadius: top ? { base: "10px", lg: "18px" } : undefined,
    borderBottomRadius: bottom ? { base: "10px", lg: "18px" } : undefined,
  };
};

/** Cabecera completa de un plan (desktop). */
const PlanHead = ({ plan, index }) => {
  const k = useTableTokens();
  return (
    <Flex direction="column" align="flex-start" textAlign="left" h="100%" gap={3}>
      {plan.badge && <Badge position="absolute" top="-11px" left="50%" transform="translateX(-50%)">{plan.badge}</Badge>}
      <Text fontFamily="space" fontSize="11px" letterSpacing="0.18em" color={k.dim} fontWeight="600" minH="22px">
        {totalFeatures(index)} PRESTACIONES
      </Text>
      <Text as="span" display="block" fontFamily="heading" fontWeight="800" textTransform="uppercase" fontSize={{ lg: "lg", xl: "xl" }} lineHeight="1.05">
        {plan.name}
      </Text>
      <Text as="span" display="block" minH="2.6em" fontFamily="space" fontSize="xs" fontWeight="600" letterSpacing="0.1em" textTransform="uppercase" color={k.accent} lineHeight="1.3">
        {plan.scope}
      </Text>
      <Text as="span" display="block" minH="4.8em" fontFamily="space" fontSize="sm" fontWeight="400" lineHeight="1.6" color={k.muted}>
        {plan.audience}
      </Text>
      <Box minH="32px">{plan.withPartner && <PartnerSeal />}</Box>
      <PlanCta plan={plan} mt={1} />
    </Flex>
  );
};

/** Marca de la celda: check si el plan lo incluye, guion si no. */
const Mark = ({ on, featured, delay }) => {
  const k = useTableTokens();
  const reduced = useReducedMotion();
  const ink = useColorModeValue("claro", "background");
  return (
    <MotionBox
      display="flex"
      justifyContent="center"
      initial={reduced || !on ? false : { opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.35, ease: EASE, delay }}
    >
      {on ? (
        <Flex
          align="center"
          justify="center"
          w="22px"
          h="22px"
          borderRadius="full"
          bg={featured ? k.groupInk : "transparent"}
          color={featured ? ink : k.accent}
          border="1.5px solid"
          borderColor={k.accent}
          aria-hidden="true"
        >
          <Icon as={MdCheck} boxSize="14px" />
        </Flex>
      ) : (
        <Icon as={MdRemove} boxSize="16px" color={k.dim} opacity={0.6} aria-hidden="true" />
      )}
      <VisuallyHidden>{on ? "Incluido" : "No incluido"}</VisuallyHidden>
    </MotionBox>
  );
};

const OptionA = ({ number = "05" }) => {
  const k = useTableTokens();

  return (
    <PlanesShell>
      <PlanesHeader number={number} mb={{ base: 10, md: 14 }} />

      {/* Mobile: para quién es cada plan, antes de la tabla (en desktop va en la cabecera). */}
      <Box as="dl" display={{ base: "block", lg: "none" }} mb={8}>
        {PLANS.map((plan) => (
          <Box key={plan.id} py={3.5} borderTop="1px solid" borderColor={k.line}>
            <Flex as="dt" align="center" gap={2} wrap="wrap">
              <Text as="span" fontWeight="800" textTransform="uppercase" fontSize="md">
                {plan.name}
              </Text>
              {plan.badge && <Badge>{plan.badge}</Badge>}
            </Flex>
            <Text as="dd" mt={1} fontFamily="space" fontSize="sm" lineHeight="1.55" color={k.muted}>
              {plan.scope && (
                <Text as="span" color={k.accent} fontWeight="600">
                  {plan.scope}.{" "}
                </Text>
              )}
              {plan.audience}
            </Text>
            {plan.withPartner && <PartnerSeal mt={2.5} />}
          </Box>
        ))}
      </Box>

      <Table w="100%" sx={{ borderCollapse: "separate", borderSpacing: 0, tableLayout: { lg: "fixed" } }} fontFamily="space">
        <VisuallyHidden as="caption">Qué incluye cada plan: Landing Básica, Landing Pro y Web Premium</VisuallyHidden>
        <Box as="colgroup" display={{ base: "none", lg: "table-column-group" }}>
          <Box as="col" w="31%" />
          <Box as="col" />
          <Box as="col" />
          <Box as="col" />
        </Box>

        <Thead position={{ base: "sticky", lg: "static" }} top={{ base: "64px", lg: "auto" }} zIndex={2}>
          <Tr display={ROW_GRID} gridTemplateColumns={COLS} bg={{ base: k.headBg, lg: "transparent" }} borderBottom={{ base: "1px solid", lg: "none" }} borderColor={k.line}>
            <Td display={{ base: "none", lg: "table-cell" }} verticalAlign="bottom" pb={6} pr={6}>
              <Text fontSize="sm" lineHeight="1.6" color={k.muted} maxW="26ch">
                Cada plan suma lo del anterior. Marcado, lo que incluye.
              </Text>
            </Td>
            {PLANS.map((plan, ci) => (
              <Th
                key={plan.id}
                scope="col"
                verticalAlign="top"
                fontWeight="inherit"
                position="relative"
                px={{ base: 1, lg: 5, xl: 6 }}
                pt={{ base: 3, lg: 7 }}
                pb={{ base: 3, lg: 6 }}
                {...colCell(ci, k, { top: true })}
                borderBottomRadius={{ base: ci === FEATURED_INDEX ? "10px" : undefined, lg: 0 }}
              >
                <Box display={{ base: "block", lg: "none" }} textAlign="center">
                  <Text as="span" display="block" fontFamily="heading" fontWeight="800" textTransform="uppercase" fontSize="12px" lineHeight="1.1">
                    {plan.short}
                  </Text>
                  <Text as="span" display="block" mt={1} fontSize="10px" letterSpacing="0.12em" color={ci === FEATURED_INDEX ? k.groupInk : k.dim}>
                    {totalFeatures(ci)} ítems
                  </Text>
                </Box>
                <Box display={{ base: "none", lg: "block" }} h="100%">
                  <PlanHead plan={plan} index={ci} />
                </Box>
              </Th>
            ))}
          </Tr>
        </Thead>

        {PLANS.map((group, gi) => (
          <Tbody key={group.id}>
            <Tr display={ROW_GRID} gridTemplateColumns={COLS}>
              <Th
                scope="colgroup"
                colSpan={1}
                gridColumn="1 / -1"
                textAlign="left"
                fontWeight="inherit"
                pt={{ base: 7, lg: 8 }}
                pb={3}
                px={0}
                verticalAlign="bottom"
              >
                <Flex align="center" gap={3}>
                  <Text as="span" fontSize="11px" fontWeight="700" letterSpacing="0.2em" textTransform="uppercase" color={k.groupInk}>
                    {gi === 0 ? `La base · ${group.name}` : `Suma la ${group.name}`}
                  </Text>
                  <Text as="span" fontSize="11px" letterSpacing="0.12em" color={k.dim}>
                    +{group.features.length}
                  </Text>
                  <Box flex="1" h="1px" bg={k.line} display={{ base: "block", lg: "none" }} />
                </Flex>
              </Th>
              {PLANS.map((plan, ci) => (
                <Td key={plan.id} display={{ base: "none", lg: "table-cell" }} {...colCell(ci, k)} />
              ))}
            </Tr>
            {group.features.map((feature, ri) => (
              <Tr key={feature} display={ROW_GRID} gridTemplateColumns={COLS}>
                <Th
                  scope="row"
                  gridColumn="1 / -1"
                  textAlign="left"
                  fontWeight="400"
                  fontSize={{ base: "sm", lg: "sm" }}
                  lineHeight="1.5"
                  pt={{ base: 3, lg: 3.5 }}
                  pb={{ base: 1.5, lg: 3.5 }}
                  pr={{ base: 0, lg: 6 }}
                  borderTop={{ base: ri === 0 ? "none" : "1px solid", lg: "1px solid" }}
                  borderColor={{ base: k.rowLine, lg: k.rowLine }}
                  sx={{ textWrap: "pretty" }}
                >
                  {feature}
                </Th>
                {PLANS.map((plan, ci) => (
                  <Td
                    key={plan.id}
                    verticalAlign="middle"
                    py={{ base: 1.5, lg: 3.5 }}
                    borderTop={{ lg: "1px solid" }}
                    borderTopColor={{ lg: k.rowLine }}
                    {...colCell(ci, k)}
                    borderRadius={{ base: ci === FEATURED_INDEX ? "8px" : undefined, lg: 0 }}
                  >
                    <Mark on={ci >= gi} featured={ci === FEATURED_INDEX} delay={ci * 0.05 + ri * 0.03} />
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        ))}

        <Tfoot>
          <Tr display={ROW_GRID} gridTemplateColumns={COLS} columnGap={{ base: 2, lg: 0 }}>
            <Td display={{ base: "none", lg: "table-cell" }} />
            {PLANS.map((plan, ci) => (
              <Td
                key={plan.id}
                px={{ base: 0, lg: 5, xl: 6 }}
                pt={{ base: 6, lg: 6 }}
                pb={{ base: 0, lg: 6 }}
                {...colCell(ci, k, { bottom: true })}
                bg={{ base: "transparent", lg: ci === FEATURED_INDEX ? k.tint : "transparent" }}
              >
                <PlanCta
                  plan={plan}
                  minH={{ base: "52px", lg: "48px" }}
                  fontSize={{ base: "11px", lg: "sm" }}
                  letterSpacing={{ base: "0.06em", lg: "0.12em" }}
                  px={{ base: 1, lg: 3 }}
                >
                  <Box as="span" display={{ base: "flex", lg: "none" }} flexDirection="column" alignItems="center" lineHeight="1.15">
                    <Box as="span" fontSize="9px" fontWeight="600" opacity={0.85}>
                      Consultar
                    </Box>
                    <Box as="span" fontSize="12px">
                      {plan.short} →
                    </Box>
                  </Box>
                  <Box as="span" display={{ base: "none", lg: "inline" }}>
                    Consultar {plan.short} →
                  </Box>
                </PlanCta>
              </Td>
            ))}
          </Tr>
        </Tfoot>
      </Table>

      <PartnerNote mt={{ base: 10, md: 12 }} />
    </PlanesShell>
  );
};

export default OptionA;
