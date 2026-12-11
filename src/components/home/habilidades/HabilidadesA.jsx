import { Box, Flex, Grid, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { MotionConfig, useMotionTemplate, useMotionValue } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import HabilidadesHeader from "./HabilidadesHeader";
import { EASE, GROUPS, LEAD, TOTAL } from "./habilidadesContent";

/**
 * Opción A · "Bento".
 *
 * El stack como una grilla bento: una tarjeta por grupo, con tamaños distintos
 * según el peso del grupo. Front-End es la tarjeta protagonista (verde de
 * marca, igual que la tarjeta del hero). Cada herramienta es una baldosa: al
 * pasar el mouse (o enfocarla con teclado) se levanta el ícono y aparece para
 * qué se usa. En pantallas táctiles el "para qué" se ve siempre.
 *
 * Las tarjetas entran en cascada y tienen un brillo que sigue al cursor.
 */

const AREAS = {
  frontend: "front",
  backend: "back",
  herramientas: "tools",
  diseno: "design",
};

/** Columnas de baldosas por tarjeta según el ancho de la tarjeta. */
const TILE_COLS = {
  frontend: { base: 3, md: 5 },
  backend: { base: 3, md: 5, lg: 2 },
  herramientas: { base: 3, md: 5, lg: 3 },
  diseno: { base: 2, sm: 4, lg: 2 },
};

/** Separación entre baldosas (px) y base flex por breakpoint: la última fila se estira y no quedan huecos. */
const GAP = "10px";
const basis = (cols) =>
  Object.fromEntries(Object.entries(cols).map(([bp, n]) => [bp, `1 1 calc(${100 / n}% - ${GAP})`]));

const Tile = ({ item, featured, tileBg, tileBorder, useColor }) => (
  <Box
    role="group"
    tabIndex={0}
    position="relative"
    w="100%"
    borderRadius="xl"
    bg={tileBg}
    border="1px solid"
    borderColor={tileBorder}
    px={2}
    pt={{ base: 4, md: 5 }}
    pb={{ base: 3, md: 4 }}
    minH={{ base: "132px", md: "148px" }}
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    textAlign="center"
    overflow="hidden"
    transition="border-color 0.25s ease, background-color 0.25s ease"
    _hover={{ borderColor: featured ? "yellow" : "greenSoft" }}
    _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}
    sx={{
      "& .tile-main": { transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)" },
      "& .tile-use": { transition: "opacity 0.3s ease, transform 0.35s cubic-bezier(0.22,1,0.36,1)" },
      "@media (hover: hover)": {
        "& .tile-use": { opacity: 0, transform: "translateY(8px)", position: "absolute", left: "6px", right: "6px", bottom: "12px" },
        "&:hover .tile-main, &:focus-visible .tile-main": { transform: "translateY(-18px)" },
        "&:hover .tile-use, &:focus-visible .tile-use": { opacity: 1, transform: "translateY(0)" },
      },
      "@media (prefers-reduced-motion: reduce)": {
        "& .tile-main, & .tile-use": { transition: "none" },
      },
    }}
  >
    <Flex className="tile-main" direction="column" align="center">
    <Image
      src={item.icon}
      alt=""
      w={{ base: "36px", md: "44px" }}
      h={{ base: "36px", md: "44px" }}
      objectFit="contain"
      decoding="async"
    />
    <Text fontFamily="space" fontWeight="600" fontSize={{ base: "sm", md: "md" }} mt={3} lineHeight="1.2">
      {item.name}
    </Text>
    </Flex>
    <Text className="tile-use" fontFamily="space" fontSize="xs" color={useColor} mt={1} lineHeight="1.3">
      {item.use}
    </Text>
  </Box>
);

const GroupCard = ({ group, index }) => {
  const featured = group.id === "frontend";
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);

  const cardBg = useColorModeValue("white", "surface");
  const cardBorder = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const tileBgN = useColorModeValue("claro", "whiteAlpha.50");
  const tileBorderN = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const mutedN = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const labelN = useColorModeValue("green", "greenSoft");
  const glowN = useColorModeValue("rgba(45,90,71,0.10)", "rgba(125,179,154,0.10)");

  const glow = featured ? "rgba(232,213,163,0.16)" : glowN;
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, ${glow}, transparent 70%)`;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <MotionBox
      as="article"
      aria-labelledby={`hab-a-${group.id}`}
      gridArea={{ lg: AREAS[group.id] }}
      position="relative"
      borderRadius={{ base: "2xl", md: "3xl" }}
      bg={featured ? "green" : cardBg}
      color={featured ? "beige" : undefined}
      border="1px solid"
      borderColor={featured ? "transparent" : cardBorder}
      p={{ base: 5, md: 7 }}
      overflow="hidden"
      display="flex"
      flexDirection="column"
      onMouseMove={onMove}
      onMouseLeave={() => { mx.set(-400); my.set(-400); }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.08 * index }}
    >
      <MotionBox position="absolute" inset={0} pointerEvents="none" style={{ background: spotlight }} aria-hidden="true" />

      <Flex position="relative" align="flex-start" justify="space-between" gap={4} mb={{ base: 5, md: 6 }}>
        <Box>
          <Text fontFamily="mono" fontSize="xs" letterSpacing="0.15em" color={featured ? "yellow" : labelN} mb={2}>
            0{index + 1} / 0{GROUPS.length}
          </Text>
          <Text
            as="h3"
            id={`hab-a-${group.id}`}
            fontFamily="heading"
            fontWeight="700"
            textTransform="uppercase"
            fontSize={{ base: "2xl", md: featured ? "4xl" : "2xl" }}
            lineHeight="1"
            letterSpacing="-0.01em"
          >
            {group.title}
          </Text>
          <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={featured ? "whiteAlpha.800" : mutedN} mt={3} maxW="38ch">
            {group.blurb}
          </Text>
        </Box>
        <Text
          fontFamily="heading"
          fontWeight="700"
          fontSize={{ base: "4xl", md: featured ? "7xl" : "5xl" }}
          lineHeight="0.8"
          color={featured ? "yellow" : labelN}
          opacity={featured ? 1 : 0.9}
          aria-label={`${group.items.length} herramientas`}
        >
          {String(group.items.length).padStart(2, "0")}
        </Text>
      </Flex>

      <Flex as="ul" listStyleType="none" position="relative" wrap="wrap" gap={GAP} flex="1" alignContent="stretch">
        {group.items.map((item) => (
          <Flex as="li" key={item.id} flex={basis(TILE_COLS[group.id])} minW={0}>
            <Tile
              item={item}
              featured={featured}
              tileBg={featured ? "blackAlpha.300" : tileBgN}
              tileBorder={featured ? "whiteAlpha.200" : tileBorderN}
              useColor={featured ? "yellow" : labelN}
            />
          </Flex>
        ))}
      </Flex>
    </MotionBox>
  );
};

const HabilidadesA = ({ number = "02" }) => {
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const accent = useColorModeValue("green", "yellow");

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="habilidades"
        aria-labelledby="habilidades-title"
        position="relative"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
      >
        <Box maxW="7xl" mx="auto">
          <Flex
            direction={{ base: "column", lg: "row" }}
            justify="space-between"
            align={{ base: "flex-start", lg: "flex-end" }}
            gap={{ base: 6, lg: 12 }}
            mb={{ base: 10, md: 14 }}
            px={{ base: 2, md: 0 }}
          >
            <HabilidadesHeader number={number} />
            <Box maxW={{ lg: "26rem" }}>
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted}>
                {LEAD}
              </Text>
              <Text fontFamily="mono" fontSize="sm" color={accent} mt={3}>
                {TOTAL} herramientas · {GROUPS.length} áreas
              </Text>
            </Box>
          </Flex>

          <Grid
            gap={{ base: 3, md: 4 }}
            templateColumns={{ base: "1fr", lg: "repeat(12, minmax(0, 1fr))" }}
            templateAreas={{
              lg: `"front front front front front front front front back back back back"
                   "tools tools tools tools design design design design back back back back"`,
            }}
          >
            {GROUPS.map((g, i) => (
              <GroupCard key={g.id} group={g} index={i} />
            ))}
          </Grid>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HabilidadesA;
