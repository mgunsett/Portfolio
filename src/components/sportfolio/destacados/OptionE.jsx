import { Box } from "@chakra-ui/react";
import { useState } from "react";
import { AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import PremiumPhone, { ContactShadow, ScreenCover, StaticPremiumPhone } from "./PremiumPhone";
import { DestacadosScroller, PlainButton } from "./stage";
import { CASES, ease } from "./cases";

/** Giro de reposo: la pantalla mira apenas hacia el jugador. */
const REST_Y = -14;
const REST_X = 4;

/** La pantalla "scrollea" al sitio siguiente (o al anterior si se vuelve). */
const screenVariants = {
  enter: (dir) => ({ y: dir > 0 ? "100%" : "-100%", zIndex: 2 }),
  center: { y: "0%", opacity: 1, zIndex: 2 },
  exit: (dir) => ({ y: dir > 0 ? "-28%" : "28%", opacity: 0.25, zIndex: 1 }),
};

/**
 * Un solo teléfono, de estudio: leve perspectiva, luz del club detrás, sombra
 * de contacto. Al cambiar de caso no se mueve el teléfono, cambia la pantalla.
 */
const Vitrina = ({ deal, active, pick }) => {
  const c = CASES[active];
  const [prev, setPrev] = useState(active);
  const [dir, setDir] = useState(1);
  if (prev !== active) {
    setDir(active > prev ? 1 : -1);
    setPrev(active);
  }

  // Entrada sobria: aparece y sube 20px mientras entra la sección
  const opacity = useTransform(deal, [0, 1], [0, 1]);
  const y = useTransform(deal, [0, 1], [20, 0]);

  // Micro-interacción: el puntero inclina el teléfono un par de grados
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [REST_Y - 4, REST_Y + 4]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [REST_X + 3, REST_X - 3]), spring);
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <MotionBox
      position="absolute"
      right={{ base: "3%", lg: "5%" }}
      bottom={{ base: "4%", lg: "6%" }}
      w="var(--ph)"
      zIndex={5}
      style={{ opacity, y }}
      willChange="transform, opacity"
      sx={{ perspective: "1600px" }}
    >
      {/* Luz del club detrás del teléfono */}
      <MotionBox
        position="absolute"
        left="-30%"
        right="-30%"
        top="8%"
        bottom="8%"
        borderRadius="50%"
        // Desktop: mancha desenfocada. Mobile: degradé radial (un blur grande es caro de pintar en el celular).
        filter={{ base: "none", lg: "blur(48px)" }}
        color={c.glow}
        bgImage={{ base: "radial-gradient(closest-side, currentColor 0%, transparent 100%)", lg: "none" }}
        bg={{ lg: c.glow }}
        transition="color 0.6s ease, background-color 0.6s ease"
        opacity={0.55}
        pointerEvents="none"
      />
      <ContactShadow bottom="-4%" left="10%" right="2%" />

      <MotionBox style={{ rotateY, rotateX }} sx={{ transformStyle: "preserve-3d" }} onPointerMove={onMove} onPointerLeave={onLeave}>
        <PlainButton
          onClick={() => pick(active)}
          aria-label={`Ver el caso de ${c.info.name}`}
          display="block"
          w="100%"
          borderRadius="calc(var(--ph) * 0.165)"
          _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "6px" }}
        >
          <PremiumPhone w="var(--ph)" rim={`${c.glow}99`}>
            <AnimatePresence initial={false} custom={dir}>
              <MotionBox
                key={c.slug}
                position="absolute"
                inset={0}
                custom={dir}
                variants={screenVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease }}
              >
                <ScreenCover player={c} />
              </MotionBox>
            </AnimatePresence>
          </PremiumPhone>
        </PlainButton>
      </MotionBox>
    </MotionBox>
  );
};

const STAGE_VARS = {
  "--ph": { base: "124px", md: "158px", lg: "min(25vh, 224px)" },
};

/**
 * Opción E · Vitrina
 *
 * Un único teléfono de estudio (titanio, vidrio, isla, barra de estado) con
 * leve perspectiva hacia el jugador, la luz del club detrás y sombra de
 * contacto. Sin mazo ni abanico: al cambiar de caso la pantalla pasa al sitio
 * siguiente como si se scrolleara. La entrada es un fundido corto.
 */
const OptionE = () => (
  <DestacadosScroller
    p0={0.06}
    stageVars={STAGE_VARS}
    staticPhone={StaticPremiumPhone}
    phones={Vitrina}
  />
);

export default OptionE;
