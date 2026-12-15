import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { AnimatePresence, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import PremiumPhone, { ContactShadow, SafariBar, ScreenCover, StaticPremiumPhone } from "./PremiumPhone";
import { DestacadosScroller, PlainButton } from "./stage";
import { CASES, ease, pad2 } from "./cases";

/** Miniatura de un caso en el riel: pantalla sola, recortada desde arriba. */
const Thumb = ({ c, index, on, onPick, t }) => (
  <PlainButton
    onClick={() => onPick(index)}
    aria-label={on ? `Ver el caso de ${c.info.name}` : `Mostrar el caso de ${c.info.name}`}
    aria-current={on ? "true" : undefined}
    display="flex"
    flexDirection="column"
    alignItems="center"
    gap={1.5}
    minW="44px"
    borderRadius="md"
    _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" }}
    role="group"
  >
    <Box
      position="relative"
      w="var(--th)"
      sx={{ aspectRatio: "9 / 16" }}
      borderRadius="calc(var(--th) * 0.2)"
      overflow="hidden"
      bg="#0B0B0B"
      border="1px solid"
      borderColor={on ? "yellow" : "whiteAlpha.300"}
      boxShadow={on ? "0 0 0 2px rgba(232,213,163,0.25), 0 10px 20px -8px rgba(0,0,0,0.8)" : "0 8px 16px -8px rgba(0,0,0,0.8)"}
      opacity={on ? 1 : 0.5}
      transform={on ? "scale(1)" : "scale(0.92)"}
      transition="opacity 0.35s ease, transform 0.35s ease, border-color 0.35s ease"
      _groupHover={{ opacity: 1 }}
    >
      <Image src={c.cover} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" draggable={false} loading="lazy" />
    </Box>
    <Text fontFamily="space" fontSize="10px" letterSpacing="0.15em" lineHeight="1" color={on ? t.accent : t.dim} display={{ base: "none", md: "block" }}>
      {pad2(index + 1)}
    </Text>
  </PlainButton>
);

/**
 * Teléfono de frente, plano y quieto, con Safari mostrando el dominio. A su
 * lado, un riel con las miniaturas de los otros casos (también sirven para
 * saltar). Al cambiar de caso la pantalla funde al sitio siguiente.
 */
const Galeria = ({ deal, active, pick }) => {
  const t = useLpTokens();
  const c = CASES[active];
  const opacity = useTransform(deal, [0, 1], [0, 1]);
  const y = useTransform(deal, [0, 1], [16, 0]);

  return (
    <MotionBox
      position="absolute"
      right={{ base: "-3%", md: 0, lg: "-1%" }}
      bottom={{ base: "4%", lg: "6%" }}
      zIndex={5}
      style={{ opacity, y }}
    >
      <Flex align="center" gap={{ base: 0.5, md: 3, lg: 4 }}>
        <Box position="relative" w="var(--ph)">
          {/* Halo del club, bajo y contenido: luz de estudio, no reflector */}
          <MotionBox
            position="absolute"
            left="-18%"
            right="-18%"
            top="20%"
            bottom="-4%"
            borderRadius="50%"
            filter="blur(40px)"
            opacity={0.4}
            pointerEvents="none"
            initial={false}
            animate={{ backgroundColor: c.glow }}
            transition={{ duration: 0.6, ease }}
          />
          <ContactShadow />
          <PlainButton
            onClick={() => pick(active)}
            aria-label={`Ver el caso de ${c.info.name}`}
            display="block"
            position="relative"
            w="100%"
            borderRadius="calc(var(--ph) * 0.165)"
            transition="transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
            _hover={{ transform: "translateY(-4px)" }}
            _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "6px" }}
          >
            <PremiumPhone w="var(--ph)" overlay={<SafariBar domain={c.domain} />}>
              <AnimatePresence initial={false}>
                <MotionBox
                  key={c.slug}
                  position="absolute"
                  inset={0}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                >
                  <ScreenCover player={c} />
                </MotionBox>
              </AnimatePresence>
            </PremiumPhone>
          </PlainButton>
        </Box>

        {/* Riel de casos */}
        <Flex direction="column" gap={{ base: 2, lg: 3 }} aria-label="Otros casos">
          {CASES.map((cs, i) => (
            <Thumb key={cs.slug} c={cs} index={i} on={i === active} onPick={pick} t={t} />
          ))}
        </Flex>
      </Flex>
    </MotionBox>
  );
};

const STAGE_VARS = {
  "--ph": { base: "106px", md: "146px", lg: "min(23vh, 204px)" },
  "--th": { base: "30px", md: "42px", lg: "min(6vh, 52px)" },
};

/**
 * Opción F · Galería
 *
 * Teléfono de frente, sin perspectiva, con barra de estado y Safari con el
 * dominio del caso: se lee como "el sitio real". Los otros casos no se apilan
 * ni se abren: viven en un riel de miniaturas al costado, que también sirve
 * para saltar. Entrada: un fundido corto; cambio de caso: fundido de pantalla.
 */
const OptionF = () => (
  <DestacadosScroller
    p0={0.06}
    stageVars={STAGE_VARS}
    staticPhone={StaticPremiumPhone}
    phones={Galeria}
  />
);

export default OptionF;
