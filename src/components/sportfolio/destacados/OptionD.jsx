import { Box, useBreakpointValue } from "@chakra-ui/react";
import { useEffect } from "react";
import { useMotionValue, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { CoverPhone } from "./shared";
import { DestacadosScroller, PlainButton } from "./stage";
import { CASES, N } from "./cases";

const lerp = (a, b, t) => a + (b - a) * t;

/*
 * Abanico fijo: tres lugares que no se mueven (el frente y dos detrás, abiertos
 * hacia la derecha). Al pasar de caso, el celular del frente se baraja al fondo
 * y el siguiente sube al frente; el conjunto nunca se corre de lugar.
 */
const SLOT_POSE = (s) => ({ x: s * 22, y: s * 4, r: s * 6, s: 1 - s * 0.09, dim: Math.min(s, 1) * 0.45 });
const fanPose = (index, av) => {
  const d = index - av;
  if (d < 0 && d > -1) {
    // El que sale del frente: baja en arco y se acomoda al fondo, por detrás
    const t = -d;
    const from = SLOT_POSE(0);
    const to = SLOT_POSE(N - 1);
    const arc = Math.sin(Math.PI * t);
    return {
      x: lerp(from.x, to.x, t) + arc * 8,
      y: lerp(from.y, to.y, t) + arc * 14,
      r: lerp(from.r, to.r, t) + arc * 4,
      s: lerp(from.s, to.s, t) - arc * 0.06,
      z: t < 0.22 ? 30 : 1,
      dim: lerp(from.dim, to.dim, t),
    };
  }
  const slot = d < 0 ? d + N : d;
  return { ...SLOT_POSE(slot), z: 30 - Math.round(slot * 6) };
};

/** Un celular del abanico: sale del mazo (junto al avatar) y toma su lugar en el abanico. */
const FanPhone = ({ c, index, a, deal, deckX, deckY, onPick }) => {
  const useCalc = (fn) => useTransform([a, deal, deckX, deckY], fn);
  const x = useCalc(([av, dv, dx]) => `${lerp(dx, fanPose(index, av).x, dv)}%`);
  const y = useCalc(([av, dv, , dy]) => `${lerp(dy, fanPose(index, av).y, dv)}%`);
  const rotate = useCalc(([av, dv]) => lerp(-22 + index * 6, fanPose(index, av).r, dv));
  const scale = useCalc(([av, dv]) => lerp(0.42, fanPose(index, av).s, dv));
  const zIndex = useCalc(([av]) => fanPose(index, av).z);
  const dim = useCalc(([av, dv]) => lerp(0, fanPose(index, av).dim, dv));

  return (
    <MotionBox position="absolute" inset={0} style={{ x, y, rotate, scale, zIndex }} sx={{ transformOrigin: "50% 100%" }}>
      <PlainButton
        onClick={() => onPick(index)}
        aria-label={`Ver el caso de ${c.info.name}`}
        display="block"
        w="100%"
        borderRadius="40px"
        _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "6px" }}
      >
        <CoverPhone player={c} w="100%" filter="drop-shadow(0 24px 36px rgba(0,0,0,0.5))" />
        <MotionBox position="absolute" inset={0} borderRadius="40px" bg="#0B0B0B" style={{ opacity: dim }} pointerEvents="none" zIndex={2} />
      </PlainButton>
    </MotionBox>
  );
};

/** El mazo completo: arranca en la mano del avatar (a la izquierda en desktop, abajo en mobile). */
const FanDeck = ({ a, deal, pick }) => {
  const deck = useBreakpointValue({ base: { x: -220, y: 95 }, lg: { x: -540, y: -50 } }) ?? { x: -220, y: 95 };
  const deckX = useMotionValue(deck.x);
  const deckY = useMotionValue(deck.y);
  useEffect(() => {
    deckX.set(deck.x);
    deckY.set(deck.y);
  }, [deck.x, deck.y, deckX, deckY]);

  return (
    <Box position="absolute" right="5%" bottom={{ base: "2%", lg: "4%" }} w="var(--ph)" sx={{ aspectRatio: "9 / 19.5" }}>
      {CASES.map((cs, i) => (
        <FanPhone key={cs.slug} c={cs} index={i} a={a} deal={deal} deckX={deckX} deckY={deckY} onPick={pick} />
      ))}
    </Box>
  );
};

const STAGE_VARS = {
  // --ph: ancho del celular · --fan-r: hueco a la derecha del frente para las cartas de atrás
  "--ph": { base: "104px", md: "140px", lg: "min(19vh, 176px)" },
  "--fan-r": { base: "calc(var(--ph) * 0.92 - 20px)", md: "calc(var(--ph) * 0.92)", lg: "calc(var(--ph) * 0.92 - 56px)" },
  "--player-r": "calc(var(--fan-r) + var(--ph) + 12px)",
};

/**
 * Opción D · Abanico (animación de scroll)
 *
 * El avatar, acodado sobre un mostrador, reparte los celulares como una baraja.
 * Al bajar, el mazo sale de su mano y se abre en abanico; después cada caso
 * pasa al frente: el jugador sube detrás, el apellido gigante cruza, el fondo
 * toma el color del club y el avatar lo presenta en su globo. Sin pasillo
 * horizontal: todo ocurre en el mismo escenario.
 *
 * Con prefers-reduced-motion no hay pin: avatar con la lista y los celulares.
 */
const OptionD = () => (
  <DestacadosScroller
    p0={0.16}
    avatarDeal
    stageVars={STAGE_VARS}
    phones={FanDeck}
  />
);

export default OptionD;
