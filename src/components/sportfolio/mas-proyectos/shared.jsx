import { Box, Flex, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import SectionDivider from "../../ui/SectionDivider";
import PlayerCaseModal from "../../casos/PlayerCaseModal";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { ALL } from "./constants";

const PlainButton = chakra("button");

/**
 * Marco de la sección: mismo id (#mas-proyectos) y divisor que la original.
 * El modal del caso vive acá para que las tres opciones lo abran igual.
 */
export const MasProyectosShell = ({ children, modal, maxW = "6xl", ...rest }) => (
  <Box id="mas-proyectos" position="relative" overflowX="clip">
    <SectionDivider mt={10} mb={12} />
    <Box as="section" aria-label="Más proyectos" py={{ base: 16, md: 24 }} px={{ base: 6, md: 12, lg: 24 }} {...rest}>
      <Box maxW={maxW} mx="auto">
        {children}
      </Box>
    </Box>
    <PlayerCaseModal {...modal} />
  </Box>
);

/** Rótulo chico en Space Grotesk (el de Partners/Desarrollo). */
export const Eyebrow = ({ children, ...props }) => {
  const t = useLpTokens();
  return (
    <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={t.muted} {...props}>
      {children}
    </Text>
  );
};

/**
 * Filtro por posición. Son toggles (aria-pressed) y no tabs: no cambian de
 * panel, achican la misma lista. Área táctil de 44px aunque la píldora se vea
 * más chica.
 */
export const PositionFilter = ({ positions, value, onChange, counts, ...props }) => {
  const t = useLpTokens();
  // Texto del chip activo: beige sobre verde (claro), negro sobre amarillo (oscuro).
  const onInk = useColorModeValue("beige", "background");
  return (
    <Flex
      role="group"
      aria-label="Filtrar casos por posición"
      gap={1.5}
      overflowX="auto"
      mx={{ base: -6, md: 0 }}
      px={{ base: 6, md: 0 }}
      sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
      {...props}
    >
      {[ALL, ...positions].map((label) => {
        const on = value === label;
        return (
          <PlainButton
            key={label}
            type="button"
            onClick={() => onChange(label)}
            aria-pressed={on}
            flexShrink={0}
            minH="44px"
            display="inline-flex"
            alignItems="center"
            px={1}
            _focusVisible={{ outline: "none" }}
            sx={{ "&:focus-visible > span": { outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px" } }}
          >
            <Box
              as="span"
              display="inline-flex"
              alignItems="center"
              gap={1.5}
              px={3.5}
              py={1.5}
              borderRadius="full"
              border="1px solid"
              borderColor={on ? t.accent : t.line}
              bg={on ? t.accent : "transparent"}
              color={on ? onInk : "inherit"}
              fontFamily="space"
              fontSize="xs"
              fontWeight="600"
              letterSpacing="0.08em"
              textTransform="uppercase"
              whiteSpace="nowrap"
              transition="background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease"
              _hover={on ? undefined : { borderColor: t.accent }}
            >
              {label}
              {counts && (
                <Box as="span" opacity={0.6} fontWeight="500">
                  {label === ALL ? counts.total : counts.by[label]}
                </Box>
              )}
            </Box>
          </PlainButton>
        );
      })}
    </Flex>
  );
};

/** Aviso para lectores de pantalla cuando el filtro cambia la lista. */
export const LiveCount = ({ n, filter }) => (
  <Box aria-live="polite" position="absolute" w="1px" h="1px" overflow="hidden" sx={{ clip: "rect(0 0 0 0)" }}>
    {filter === ALL ? `Mostrando los ${n} casos` : `Mostrando ${n} ${n === 1 ? "caso" : "casos"}: ${filter}`}
  </Box>
);
