import { Box, Button, Flex, Image, Link, Text } from "@chakra-ui/react";
import { ArrowForwardIcon, ExternalLinkIcon } from "@chakra-ui/icons";
import { N, pad2 } from "./cases";

/*
 * Propuestas de rediseño de la ficha del jugador (el mostrador donde se acoda
 * el avatar). Se eligen con ?ficha=a | ?ficha=b; sin parámetro queda la actual.
 *   A · Cromo premium: ficha técnica con número en marca de agua y grilla de stats.
 *   B · Placa de vidrio: panel translúcido con borde dorado, sello y cinta de logro.
 */

/** Variante pedida por URL (solo para comparar opciones). */
export const getFichaVariant = () => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("ficha");
  return v === "a" || v === "b" ? v : null;
};

// Tokens del tema como variables CSS (Chakra v2 las expone en :root).
const GOLD = "var(--chakra-colors-yellow)";
const BRONZE = "var(--chakra-colors-bronze)";
const goldA = (pct) => `color-mix(in srgb, ${GOLD} ${pct}%, transparent)`;
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** Degradé del apellido: el mismo dorado → bronce del título gigante de fondo. */
const nameGradient = {
  color: "transparent",
  backgroundImage: `linear-gradient(180deg, ${GOLD} 0%, ${BRONZE} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
};

/**
 * Tamaño del apellido según su largo, para que entre en el ancho útil de la
 * ficha sin cortarse (Syne 800 en mayúsculas mide ~1.15em por letra).
 */
const lastSize = (last, width, max) => `${Math.min(max, Math.floor(width / (last.length * 1.15)))}px`;

const focusRing = { outline: "3px solid", outlineColor: "beige", outlineOffset: "3px" };

const CtaButton = ({ c, onOpen, ...rest }) => (
  <Button
    onClick={() => onOpen(c)}
    minH="44px"
    px={5}
    borderRadius="full"
    bg="yellow"
    color="background"
    fontFamily="space"
    fontWeight="bold"
    rightIcon={<ArrowForwardIcon />}
    _hover={{ bg: "beige", transform: "translateY(-1px)" }}
    _active={{ transform: "translateY(0)" }}
    transition="background 0.2s, transform 0.2s"
    _focusVisible={focusRing}
    aria-label={`Ver el caso de ${c.info.name}`}
    {...rest}
  >
    Ver caso
  </Button>
);

/* ------------------------------------------------------------------ */
/* Pieles del mostrador (Podium): fondo, borde y padding de cada opción */
/* ------------------------------------------------------------------ */

export const podiumSkin = (variant, tone) => {
  if (variant === "a") {
    return {
      bg: "surface",
      border: "1px solid",
      borderColor: goldA(22),
      borderRadius: "2xl",
      boxShadow: `0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 ${goldA(18)}`,
      pl: { base: 6, lg: 12 },
      pr: { base: 4, lg: 7 },
      py: { base: 4, lg: 6 },
      sx: {
        // Cartulina de cromo: luz cálida arriba + trama diagonal muy sutil.
        backgroundImage: `radial-gradient(120% 70% at 100% 0%, ${tint(tone, 22)} 0%, transparent 60%),
          repeating-linear-gradient(135deg, ${goldA(3)} 0 1px, transparent 1px 9px),
          linear-gradient(170deg, #17130F 0%, #101010 55%, #0C0C0C 100%)`,
        transition: "background-image 0.5s ease",
      },
    };
  }
  if (variant === "b") {
    return {
      borderRadius: "3xl",
      border: "1px solid transparent",
      boxShadow: `0 30px 70px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)`,
      pl: { base: 6, lg: 12 },
      pr: { base: 4, lg: 7 },
      py: { base: 4, lg: 7 },
      sx: {
        // Vidrio oscuro (padding-box) + borde en degradé dorado (border-box).
        background: `radial-gradient(90% 60% at 95% 0%, ${tint(tone, 30)} 0%, transparent 70%) padding-box,
          linear-gradient(165deg, rgba(30,26,22,0.72) 0%, rgba(12,12,12,0.86) 100%) padding-box,
          linear-gradient(140deg, ${goldA(70)} 0%, ${goldA(8)} 38%, ${goldA(6)} 62%, ${tint(BRONZE, 60)} 100%) border-box`,
        backdropFilter: "blur(18px) saturate(140%)",
        WebkitBackdropFilter: "blur(18px) saturate(140%)",
      },
    };
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* Opción A · Cromo premium / ficha técnica                            */
/* ------------------------------------------------------------------ */

const Stat = ({ label, value, first }) => (
  <Box flex="1" minW={0} pl={first ? 0 : 3} borderLeft={first ? "none" : "1px solid"} borderColor={goldA(20)}>
    <Text fontFamily="space" fontSize="10px" letterSpacing="0.18em" textTransform="uppercase" color="whiteAlpha.700" mb={1}>
      {label}
    </Text>
    <Text fontFamily="space" fontWeight="bold" fontSize="sm" color="beige" lineHeight="1.2" noOfLines={2}>
      {value}
    </Text>
  </Box>
);

const Watermark = ({ number, compact }) =>
  number == null ? null : (
    <Text
      aria-hidden="true"
      position="absolute"
      right={compact ? "-6px" : "-14px"}
      bottom={compact ? "-28px" : "-56px"}
      fontWeight="800"
      fontSize={compact ? "150px" : String(number).length > 1 ? "220px" : "300px"}
      lineHeight="1"
      letterSpacing="-0.04em"
      color="transparent"
      pointerEvents="none"
      userSelect="none"
      sx={{
        // Relleno dorado que se desvanece hacia abajo (marca de agua del dorsal).
        backgroundImage: `linear-gradient(180deg, ${goldA(compact ? 13 : 11)} 0%, ${goldA(2)} 80%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
      }}
    >
      {number}
    </Text>
  );

export const CaseInfoA = ({ c, index, onOpen, compact }) => {
  const num = c.info.number;
  const crest = (
    <Box
      flexShrink={0}
      display="grid"
      placeItems="center"
      w={compact ? "48px" : "68px"}
      h={compact ? "48px" : "68px"}
      borderRadius="xl"
      border="1px solid"
      borderColor={goldA(22)}
      bgImage={`radial-gradient(closest-side, ${tint(c.glow, 30)} 0%, transparent 100%)`}
      bgColor="whiteAlpha.50"
    >
      <Image
        src={c.crest}
        alt={`Escudo de ${c.info.club}`}
        h={compact ? "34px" : "50px"}
        w="auto"
        filter="drop-shadow(0 6px 12px rgba(0,0,0,0.5))"
        draggable={false}
      />
    </Box>
  );

  if (compact) {
    return (
      <Flex direction="column" h="100%" justify="space-between" position="relative">
        <Watermark number={num} compact />
        <Flex align="center" justify="space-between" gap={3} position="relative">
          <Box minW={0}>
            <Text fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color="yellow">
              Caso {pad2(index + 1)} / {pad2(N)}
            </Text>
            <Text fontFamily="space" fontSize="xs" color="whiteAlpha.800" noOfLines={1}>
              {c.info.position} · {c.info.club}
            </Text>
          </Box>
          {crest}
        </Flex>
        <Box position="relative">
          <Text fontWeight="bold" fontSize="xs" textTransform="uppercase" color="whiteAlpha.800" lineHeight="1.1">
            {c.first}
          </Text>
          <Text fontWeight="800" fontSize={lastSize(c.last, 210, 24)} textTransform="uppercase" color="beige" lineHeight="1" whiteSpace="nowrap">
            {c.last}
          </Text>
        </Box>
        <Flex align="center" gap={3} position="relative">
          <CtaButton c={c} onOpen={onOpen} size="sm" />
          {num != null && (
            <Text fontFamily="space" fontWeight="bold" fontSize="sm" color="yellow">#{num}</Text>
          )}
        </Flex>
        <Text srOnly>{`Caso ${index + 1} de ${N}`}</Text>
      </Flex>
    );
  }

  return (
    <Flex direction="column" h="100%" justify="space-between" position="relative" gap={3}>
      <Watermark number={num} />

      {/* Cabecera del cromo: número de caso + escudo integrado */}
      <Box position="relative">
        <Flex align="center" justify="space-between" gap={4} pb={4}>
          <Box>
            <Text fontFamily="space" fontSize="11px" letterSpacing="0.22em" textTransform="uppercase" color="yellow">
              Caso {pad2(index + 1)} / {pad2(N)}
            </Text>
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.12em" textTransform="uppercase" color="whiteAlpha.700" mt={1}>
              Landing oficial
            </Text>
          </Box>
          {crest}
        </Flex>
        <Box h="1px" bgImage={`linear-gradient(90deg, ${goldA(55)} 0%, ${goldA(10)} 100%)`} />
      </Box>

      <Box position="relative">
        <Text fontWeight="bold" fontSize="md" textTransform="uppercase" color="whiteAlpha.800" lineHeight="1.1" letterSpacing="0.04em">
          {c.first}
        </Text>
        <Text fontWeight="800" fontSize={lastSize(c.last, 310, 38)} textTransform="uppercase" color="beige" lineHeight="1" whiteSpace="nowrap">
          {c.last}
        </Text>
      </Box>

      {/* Grilla de datos tipo stat */}
      <Flex position="relative" py={3} borderTop="1px solid" borderBottom="1px solid" borderColor={goldA(20)}>
        <Stat first label="Posición" value={c.info.position} />
        <Stat label="Club" value={c.info.club} />
        <Stat label="Dorsal" value={num != null ? `#${num}` : "—"} />
      </Flex>

      {/* Logro con presencia */}
      <Flex
        position="relative"
        align="center"
        gap={3}
        alignSelf="flex-start"
        pl={1.5}
        pr={4}
        py={1.5}
        borderRadius="full"
        border="1px solid"
        borderColor={goldA(35)}
        bg={goldA(8)}
      >
        <Box display="grid" placeItems="center" w="28px" h="28px" borderRadius="full" bgImage={`linear-gradient(160deg, ${GOLD}, ${BRONZE})`} color="background" fontSize="13px" aria-hidden="true">
          ★
        </Box>
        <Text fontFamily="space" fontWeight="bold" fontSize="13px" color="yellow">
          {c.tag}
        </Text>
      </Flex>

      <Flex position="relative" align="center" justify="space-between" gap={4}>
        <CtaButton c={c} onOpen={onOpen} />
        <Text fontFamily="space" fontSize="xs" color="whiteAlpha.700">
          {c.domain}
        </Text>
      </Flex>
      <Text srOnly>{`Caso ${index + 1} de ${N}`}</Text>
    </Flex>
  );
};

/* ------------------------------------------------------------------ */
/* Opción B · Placa editorial de vidrio                                */
/* ------------------------------------------------------------------ */

const Seal = ({ c, size }) => (
  <Box position="relative" flexShrink={0} w={`${size}px`} h={`${size}px`}>
    {/* Halo del club detrás del sello */}
    <Box
      position="absolute"
      inset="-40%"
      borderRadius="full"
      bgImage={`radial-gradient(closest-side, ${tint(c.glow, 45)} 0%, transparent 100%)`}
      pointerEvents="none"
    />
    <Box
      position="relative"
      w="100%"
      h="100%"
      borderRadius="full"
      display="grid"
      placeItems="center"
      bg="rgba(11,11,11,0.6)"
      sx={{
        border: "1px solid transparent",
        background: `radial-gradient(circle at 50% 35%, rgba(40,34,28,0.95), rgba(11,11,11,0.95)) padding-box,
          conic-gradient(from 210deg, ${GOLD}, ${BRONZE}, ${goldA(15)}, ${GOLD}) border-box`,
      }}
      boxShadow={`0 0 0 5px ${goldA(6)}, 0 14px 28px rgba(0,0,0,0.5)`}
    >
      <Image src={c.crest} alt={`Escudo de ${c.info.club}`} h={`${Math.round(size * 0.6)}px`} w="auto" maxW={`${Math.round(size * 0.66)}px`} objectFit="contain" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.5))" draggable={false} />
    </Box>
  </Box>
);

/** Cinta de logro: banda dorada con la punta recortada. */
const Ribbon = ({ children, compact }) => (
  <Flex
    align="center"
    gap={2}
    alignSelf="flex-start"
    pl={compact ? 2.5 : 3}
    pr={compact ? 5 : 6}
    py={compact ? 1 : 1.5}
    bgImage={`linear-gradient(100deg, ${GOLD} 0%, ${BRONZE} 100%)`}
    color="background"
    fontFamily="space"
    fontWeight="bold"
    fontSize={compact ? "11px" : "13px"}
    borderRadius="4px 0 0 4px"
    sx={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 10px) 50%, 100% 100%, 0 100%)" }}
    boxShadow="0 8px 20px rgba(0,0,0,0.35)"
  >
    <Box as="span" aria-hidden="true">★</Box>
    {children}
  </Flex>
);

export const CaseInfoB = ({ c, index, onOpen, compact }) => {
  const meta = [c.info.position, c.info.club, c.info.number != null ? `#${c.info.number}` : null].filter(Boolean);

  if (compact) {
    return (
      <Flex direction="column" h="100%" justify="space-between">
        <Flex justify="space-between" align="flex-start" gap={3}>
          <Box minW={0} pt={1}>
            <Text fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color="yellow" mb={1}>
              {pad2(index + 1)} · Destacado
            </Text>
            <Text fontFamily="space" fontSize="xs" color="whiteAlpha.800" noOfLines={1}>
              {meta.slice(1).join(" · ")}
            </Text>
          </Box>
          <Seal c={c} size={50} />
        </Flex>
        <Box>
          <Text fontWeight="bold" fontSize="xs" textTransform="uppercase" color="whiteAlpha.800" lineHeight="1.1">
            {c.first}
          </Text>
          <Text fontWeight="800" fontSize={lastSize(c.last, 210, 26)} textTransform="uppercase" lineHeight="1.05" whiteSpace="nowrap" sx={nameGradient}>
            {c.last}
          </Text>
        </Box>
        <CtaButton c={c} onOpen={onOpen} size="sm" alignSelf="flex-start" />
        <Text srOnly>{`Caso ${index + 1} de ${N}`}</Text>
      </Flex>
    );
  }

  return (
    <Flex direction="column" h="100%" justify="space-between" gap={3}>
      <Flex justify="space-between" align="flex-start" gap={4}>
        <Box pt={2}>
          <Text fontFamily="space" fontSize="11px" letterSpacing="0.24em" textTransform="uppercase" color="yellow">
            {pad2(index + 1)} — Caso destacado
          </Text>
          <Box mt={3} w="36px" h="2px" bgImage={`linear-gradient(90deg, ${GOLD}, transparent)`} />
        </Box>
        <Seal c={c} size={92} />
      </Flex>

      <Box>
        <Text fontFamily="space" fontWeight="medium" fontSize="lg" letterSpacing="0.06em" color="whiteAlpha.900" lineHeight="1.1">
          {c.first}
        </Text>
        <Text fontWeight="800" fontSize={lastSize(c.last, 310, 44)} textTransform="uppercase" lineHeight="1.05" whiteSpace="nowrap" sx={nameGradient}>
          {c.last}
        </Text>
        <Flex mt={3} gap={2} wrap="wrap" fontFamily="space" fontSize="sm" color="whiteAlpha.800" align="center">
          {meta.map((m, i) => (
            <Flex key={m} align="center" gap={2}>
              {i > 0 && <Box w="4px" h="4px" borderRadius="full" bg="yellow" opacity={0.7} aria-hidden="true" />}
              <Text as="span">{m}</Text>
            </Flex>
          ))}
        </Flex>
      </Box>

      <Ribbon>{c.tag}</Ribbon>

      <Box>
        <Box h="1px" mb={5} bgImage={`linear-gradient(90deg, ${goldA(40)}, ${goldA(5)})`} />
        <Flex align="center" justify="space-between" gap={3}>
          <CtaButton c={c} onOpen={onOpen} />
          <Link
            href={`https://${c.domain}`}
            isExternal
            display="inline-flex"
            alignItems="center"
            gap={1.5}
            minH="44px"
            fontFamily="space"
            fontSize="xs"
            color="whiteAlpha.800"
            _hover={{ color: "yellow", textDecoration: "none" }}
            _focusVisible={{ ...focusRing, borderRadius: "md" }}
            aria-label={`Abrir ${c.domain} en una pestaña nueva`}
          >
            {c.domain}
            <ExternalLinkIcon boxSize="12px" />
          </Link>
        </Flex>
      </Box>
      <Text srOnly>{`Caso ${index + 1} de ${N}`}</Text>
    </Flex>
  );
};
