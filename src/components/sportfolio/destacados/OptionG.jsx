import { Box, Text } from "@chakra-ui/react";
import { AnimatePresence, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import PremiumPhone, { ScreenCover, StaticPremiumPhone } from "./PremiumPhone";
import { DestacadosScroller, PlainButton } from "./stage";
import { CASES, N, ease, pad2 } from "./cases";

/** Pose de reposo: el teléfono apoyado y recostado, como en una foto de producto. */
const REST = { rotateX: 48, rotateZ: -30 };
/** Capas del canto: dan espesor real al girar (≈ 5 % del ancho). */
const EDGE = Array.from({ length: 12 }, (_, i) => i + 1);

/** Canto del teléfono: copias de la silueta, apiladas hacia atrás en Z. */
const Edge = () =>
  EDGE.map((i) => (
    <Box
      key={i}
      position="absolute"
      inset={0}
      borderRadius="calc(var(--ph) * 0.165)"
      bg={i === EDGE.length ? "#0d0d0e" : "linear-gradient(155deg, #8d8d92 0%, #3a3a3d 20%, #1e1e20 55%, #4a4a4e 100%)"}
      style={{ transform: `translateZ(calc(var(--ph) * ${-0.0055 * i}))` }}
      aria-hidden="true"
    />
  ));

/**
 * Teléfono recostado en perspectiva, por delante de las piernas del jugador.
 * Al cambiar de caso la pantalla se apaga un instante y se enciende con el
 * sitio siguiente; la luz del club en el piso acompaña el encendido.
 */
const Encendido = ({ deal, active, pick }) => {
  const c = CASES[active];
  // Entrada sobria: fundido y un leve asentamiento (se recuesta 8°)
  const opacity = useTransform(deal, [0, 1], [0, 1]);
  const rotateX = useTransform(deal, [0, 1], [REST.rotateX - 8, REST.rotateX]);
  const y = useTransform(deal, [0, 1], [14, 0]);

  return (
    <MotionBox
      position="absolute"
      right={{ base: "9%", md: "10%", lg: "7%" }}
      bottom={{ base: "2%", lg: "11%" }}
      w="var(--ph)"
      zIndex={5}
      style={{ opacity, y }}
      sx={{ perspective: "1300px", perspectiveOrigin: "50% 0%" }}
    >
      {/* Luz del club sobre el piso: se aviva cuando la pantalla se enciende */}
      <AnimatePresence initial={false}>
        <MotionBox
          key={c.slug}
          position="absolute"
          left="-55%"
          right="-55%"
          bottom="-14%"
          h="46%"
          borderRadius="50%"
          bg={c.glow}
          filter="blur(42px)"
          pointerEvents="none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0.45] }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          transition={{ duration: 1.1, times: [0, 0.35, 1], ease }}
        />
      </AnimatePresence>
      {/* Sombra de apoyo, aplastada como si el teléfono estuviera sobre el piso */}
      <Box
        position="absolute"
        left="-4%"
        right="-14%"
        bottom="-2%"
        h="34%"
        borderRadius="50%"
        bg="radial-gradient(closest-side, rgba(0,0,0,0.9), rgba(0,0,0,0.4) 60%, transparent 100%)"
        filter="blur(10px)"
        transform="rotate(-24deg) skewX(20deg)"
        pointerEvents="none"
      />

      <MotionBox style={{ rotateX, rotateZ: REST.rotateZ }} sx={{ transformStyle: "preserve-3d" }}>
        {/* Al pasar el mouse el teléfono se incorpora un poco (capa aparte: no pisa la entrada) */}
        <MotionBox
          sx={{ transformStyle: "preserve-3d" }}
          whileHover={{ rotateX: -10, y: -8 }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
        >
          <PlainButton
            onClick={() => pick(active)}
            aria-label={`Ver el caso de ${c.info.name}`}
            display="block"
            position="relative"
            w="100%"
            borderRadius="calc(var(--ph) * 0.165)"
            sx={{ transformStyle: "preserve-3d" }}
            _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "6px" }}
          >
            <Edge />
            <PremiumPhone w="var(--ph)" rim={`${c.glow}80`} style={{ transform: "translateZ(0.1px)" }}>
              <AnimatePresence initial={false}>
                <MotionBox
                  key={c.slug}
                  position="absolute"
                  inset={0}
                  initial={{ opacity: 0, scale: 1.05, filter: "brightness(2.2) saturate(0.4)" }}
                  animate={{ opacity: 1, scale: 1, filter: "brightness(1) saturate(1)" }}
                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.55, delay: 0.16, ease }}
                >
                  <ScreenCover player={c} />
                </MotionBox>
              </AnimatePresence>
            </PremiumPhone>
          </PlainButton>
        </MotionBox>
      </MotionBox>

      {/* Rótulo al pie, como una ficha de museo */}
      <Text
        position="absolute"
        bottom="-9%"
        right="-40%"
        fontFamily="space"
        fontSize={{ base: "9px", md: "10px" }}
        letterSpacing="0.18em"
        textTransform="uppercase"
        color="whiteAlpha.700"
        whiteSpace="nowrap"
        aria-hidden="true"
        display={{ base: "none", md: "block" }}
      >
        <Box as="span" color="yellow">{pad2(active + 1)}</Box> / {pad2(N)} · {c.domain}
      </Text>
    </MotionBox>
  );
};

const STAGE_VARS = {
  "--ph": { base: "100px", md: "140px", lg: "min(22vh, 190px)" },
};

/**
 * Opción G · Encendido
 *
 * Un teléfono recostado en perspectiva (foto de producto), con canto de
 * titanio con espesor real, apoyado delante de las piernas del jugador sobre
 * la luz del club. Sin mazo ni abanico: al cambiar de caso la pantalla se
 * apaga y se enciende con el sitio siguiente. Entrada: fundido y un leve
 * asentamiento del teléfono.
 */
const OptionG = () => (
  <DestacadosScroller
    p0={0.06}
    stageVars={STAGE_VARS}
    staticPhone={StaticPremiumPhone}
    phones={Encendido}
  />
);

export default OptionG;
