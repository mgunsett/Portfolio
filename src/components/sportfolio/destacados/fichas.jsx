import { Box, Button, Flex, Image, Text } from "@chakra-ui/react";
import { ArrowForwardIcon } from "@chakra-ui/icons";
import { N, pad2 } from "./cases";
import { BRONZE, GOLD, goldA, tint } from "./fichaSkin";

/*
 * Ficha del jugador (el mostrador donde se acoda el avatar), estilo cromo
 * premium: cabecera con escudo, grilla de datos, medalla de logro y el dorsal
 * como marca de agua.
 */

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
/* Contenido de la ficha                                               */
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
      right={compact ? "-6px" : "-10px"}
      bottom={compact ? "-28px" : "-34px"}
      fontWeight="800"
      fontSize={compact ? "150px" : String(number).length > 1 ? "170px" : "210px"}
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

export const CaseInfo = ({ c, index, onOpen, compact }) => {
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
