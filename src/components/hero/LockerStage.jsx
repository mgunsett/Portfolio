import { useLayoutEffect, useRef, useState } from "react";
import { Box } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { MotionBox } from "../ui/Motion";
import ClubJersey from "./ClubJersey";
import fondoVestuario from "../../assets/fondo_vestuario_vacio.webp";

const MotionDiv = motion.div;

/** Tamaño real de la imagen: todas las posiciones de abajo están en sus píxeles. */
const IMG = { w: 1448, h: 1086 };
const OBJECT_Y = 0.42;

/**
 * Lugar de cada camiseta en el vestuario (px de la imagen):
 * left/width = ancho de manga a manga, shoulder = altura del hombro.
 */
const SLOTS = {
  "la-serena": { left: 150, width: 112, shoulder: 290 },
  junior: { left: 268, width: 128, shoulder: 280 },
  "cruz-azul": { left: 405, width: 140, shoulder: 262 },
  alianza: { left: 796, width: 108, shoulder: 244 },
  // Locker ancho del medio-derecha: tres camisetas en el mismo caño
  estudiantes: { left: 912, width: 118, shoulder: 236 },
  velez: { left: 990, width: 118, shoulder: 230 },
  platense: { left: 1068, width: 118, shoulder: 236 },
  // Último locker: los clubes con más jugadores, al frente de la vista
  universitario: { left: 1160, width: 126, shoulder: 222 },
  cusco: { left: 1240, width: 126, shoulder: 216 },
  melgar: { left: 1318, width: 126, shoulder: 222 },
};

// Caja del SVG: el hombro cae 70 unidades (de 356) debajo del borde superior.
const slotBox = ({ left, width, shoulder }) => {
  const s = width / 200;
  return {
    left: `${(left / IMG.w) * 100}%`,
    top: `${((shoulder - 70 * s) / IMG.h) * 100}%`,
    width: `${(width / IMG.w) * 100}%`,
  };
};

/** Calcula el encuadre de la foto a mano para poder posicionar capas encima. */
const useCoverBox = () => {
  const ref = useRef(null);
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: pw, height: ph } = entry.contentRect;
      // Prioriza ver el ancho completo (todas las camisetas); solo recorta a los
      // costados si el panel es mucho más alto que la foto. El borde vertical
      // que pueda quedar lo disimula la máscara de fade.
      const scale = Math.max(pw / IMG.w, (ph * 0.84) / IMG.h);
      const w = IMG.w * scale;
      const h = IMG.h * scale;
      setBox({ w, h, x: (pw - w) / 2, y: (ph - h) * OBJECT_Y });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, box];
};

const FADE_VERTICAL =
  "linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%)";
// Fade sobre la foto misma: así nunca se ve su borde superior/inferior.
const FADE_STAGE =
  "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)";
// Más corto que el original: el vestuario se ve desde antes.
const FADE_HORIZONTAL =
  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 6%, rgba(0,0,0,0.85) 16%, #000 34%)";

/** Cono de luz del foco de cada locker. */
const LockerLight = ({ on }) => (
  <MotionBox
    position="absolute"
    left="-35%"
    right="-35%"
    top="-25%"
    h="110%"
    pointerEvents="none"
    initial={false}
    animate={{ opacity: on ? 1 : 0 }}
    transition={{ duration: 0.35 }}
    bg="radial-gradient(ellipse 42% 40% at 50% 38%, rgba(255,214,150,0.45), transparent 100%)"
    style={{ mixBlendMode: "screen" }}
  />
);

/**
 * Vestuario con las camisetas interactivas.
 *
 * variant "a" (Vestuario vivo): el hover balancea la camiseta en la percha y
 *   enciende el foco del locker.
 * variant "b" (Foco en el vestuario): el hover saca la camiseta del locker
 *   hacia adelante y apaga el resto del vestuario.
 */
const LockerStage = ({ clubs, activeId, onEnter, onLeave, onSelect, jerseyRefs, variant = "a", style }) => {
  const [ref, box] = useCoverBox();
  const reduce = useReducedMotion();
  const anyActive = Boolean(activeId);

  return (
    <Box
      display={{ base: "none", md: "block" }}
      position="absolute"
      top={0}
      bottom={0}
      right={0}
      w={{ md: "60%", lg: "66%" }}
      zIndex={0}
      overflow="hidden"
      sx={{ maskImage: FADE_VERTICAL, WebkitMaskImage: FADE_VERTICAL }}
    >
      <Box
        ref={ref}
        position="absolute"
        inset={0}
        overflow="hidden"
        sx={{ maskImage: FADE_HORIZONTAL, WebkitMaskImage: FADE_HORIZONTAL }}
      >
        {box && (
          <MotionDiv
            style={{
              position: "absolute",
              left: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
              maskImage: FADE_STAGE,
              WebkitMaskImage: FADE_STAGE,
              ...style,
            }}
            transition={{ type: "spring", stiffness: 80, damping: 20 }}
          >
            <img
              src={fondoVestuario}
              alt="Matías Gunsett trabajando en un vestuario de fútbol"
              fetchpriority="high"
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                filter: variant === "b" ? "brightness(1.2) contrast(1.05) saturate(1.08)" : "brightness(1.12) saturate(1.05)",
              }}
            />

            {/* Velo para la variante B: oscurece todo salvo la camiseta activa */}
            {variant === "b" && (
              <MotionBox
                position="absolute"
                inset={0}
                bg="rgba(5,5,5,0.55)"
                pointerEvents="none"
                initial={false}
                animate={{ opacity: anyActive ? 1 : 0 }}
                transition={{ duration: 0.35 }}
                zIndex={1}
              />
            )}

            {clubs.map((club, i) => {
              const slot = SLOTS[club.id];
              if (!slot) return null;
              const active = activeId === club.id;

              return (
                <Box
                  key={club.id}
                  ref={(el) => {
                    if (jerseyRefs) jerseyRefs.current[club.id] = el;
                  }}
                  as="button"
                  type="button"
                  aria-label={`${club.name}: ver jugadores`}
                  aria-expanded={active}
                  position="absolute"
                  {...slotBox(slot)}
                  zIndex={active ? 3 : 2}
                  cursor="pointer"
                  bg="transparent"
                  p={0}
                  border="none"
                  outline="none"
                  _focusVisible={{ filter: "drop-shadow(0 0 0 2px #E8D5A3)" }}
                  onMouseEnter={(e) => onEnter(club.id, e.currentTarget)}
                  onMouseLeave={onLeave}
                  onFocus={(e) => onEnter(club.id, e.currentTarget)}
                  onBlur={onLeave}
                  onClick={(e) => onSelect?.(club.id, e.currentTarget)}
                  style={{ perspective: 900 }}
                >
                  {variant === "a" && <LockerLight on={active} />}

                  {variant === "a" ? (
                    <MotionDiv
                      style={{ transformOrigin: "50% 1%" }}
                      initial={reduce ? false : { rotate: 0, y: -8, opacity: 0 }}
                      animate={
                        active && !reduce
                          ? { rotate: [0, -7, 5, -3, 1.5, 0], y: 0, opacity: 1, transition: { duration: 1.1, ease: "easeOut" } }
                          : { rotate: 0, y: 0, opacity: 1, transition: { delay: reduce ? 0 : 0.5 + i * 0.06, duration: 0.5 } }
                      }
                    >
                      <MotionDiv
                        animate={{
                          filter: active
                            ? "brightness(1.18) drop-shadow(0 14px 18px rgba(0,0,0,0.6))"
                            : "brightness(0.85) drop-shadow(0 8px 10px rgba(0,0,0,0.55))",
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <ClubJersey club={club} />
                      </MotionDiv>
                    </MotionDiv>
                  ) : (
                    <MotionDiv
                      style={{ transformOrigin: "50% 4%" }}
                      initial={reduce ? false : { y: -10, opacity: 0 }}
                      animate={
                        active
                          ? { y: reduce ? 0 : -10, scale: reduce ? 1 : 1.32, opacity: 1, filter: "brightness(1.15) drop-shadow(0 22px 26px rgba(0,0,0,0.75))" }
                          : { y: 0, scale: 1, opacity: anyActive ? 0.5 : 1, filter: "brightness(0.88) drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }
                      }
                      transition={{ type: "spring", stiffness: 170, damping: 17, delay: active || anyActive || reduce ? 0 : 0.5 + i * 0.06 }}
                    >
                      <ClubJersey club={club} />
                    </MotionDiv>
                  )}
                </Box>
              );
            })}
          </MotionDiv>
        )}
      </Box>
    </Box>
  );
};

export default LockerStage;
