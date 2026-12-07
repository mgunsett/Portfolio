import { useRef } from "react";
import { Box, Flex, Grid, Heading, Image, Text, useBreakpointValue, useColorModeValue } from "@chakra-ui/react";
import { useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import matiBust from "../../../assets/mati_avatar3.webp";
import led3d from "../../../assets/partners/led_3d.webp";
import { PARTNER, PLAN_NOTE, SIDES, TAGLINE } from "./alliance";
import { Eyebrow, PartnerLink } from "./shared";

/*
 * B · Alianza
 * Matías y LED Sports enfrentados, cada uno con lo que pone. El scroll hace el
 * apretón de manos: mientras la sección entra, las dos columnas se acercan
 * desde los costados, el conector se dibuja desde el centro y el "×" gira
 * hasta quedar en su lugar. No se fija: termina cuando la sección llega al
 * centro de la pantalla, y en adelante queda quieta.
 */

const pad2 = (n) => String(n).padStart(2, "0");

/** Medallón redondo: el avatar de un lado, el logo 3D del otro. */
const Medallion = ({ side, rotate, style, size = "148px", ...props }) => {
  const isLed = side === "led";
  return (
    <MotionBox
      style={{ rotate, ...style }}
      w={size}
      h={size}
      borderRadius="full"
      overflow="hidden"
      flexShrink={0}
      position="relative"
      bg={isLed ? "background" : "green"}
      bgGradient={
        isLed
          ? "radial(circle at 50% 35%, rgba(245,160,15,0.28), #0B0B0B 70%)"
          : "radial(circle at 50% 30%, #3c7a60, #2D5A47 55%, #183326)"
      }
      boxShadow={isLed ? "0 0 0 1px rgba(245,160,15,0.45), 0 18px 40px rgba(0,0,0,0.35)" : "0 0 0 1px rgba(232,213,163,0.5), 0 18px 40px rgba(0,0,0,0.35)"}
      {...props}
    >
      {isLed ? (
        <Image src={led3d} alt={`Logo de ${PARTNER.name}`} position="absolute" inset="18%" w="64%" h="64%" objectFit="contain" loading="lazy" decoding="async" />
      ) : (
        <Image src={matiBust} alt="Avatar de Matías Gunsett" position="absolute" left="0" top="8%" w="100%" h="100%" objectFit="cover" objectPosition="50% 0%" loading="lazy" decoding="async" />
      )}
    </MotionBox>
  );
};

/** Columna de una de las partes: medallón, nombre, rol y sus tres aportes. */
const SideCard = ({ side, style, rotate, align }) => {
  const t = useLpTokens();
  const isLed = side.id === "led";
  const ledInk = useColorModeValue("ledOrangeDark", "ledOrange");
  const accent = isLed ? ledInk : t.accent;
  return (
    <MotionBox
      style={style}
      bg={t.panel}
      border="1px solid"
      borderColor={t.line}
      borderRadius="3xl"
      p={{ base: 6, md: 8 }}
      position="relative"
    >
      <Flex direction="column" align={{ base: "center", md: align }} textAlign={{ base: "center", md: align === "flex-end" ? "right" : "left" }}>
        <Medallion side={side.id} rotate={rotate} display={{ base: "none", md: "block" }} mb={5} />
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={accent} fontWeight="600">
          {side.role}
        </Text>
        <Heading as="h3" mt={1.5} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" textTransform="uppercase" lineHeight="1.1">
          {side.who}
        </Heading>
      </Flex>

      <Box as="ol" listStyleType="none" mt={{ base: 4, md: 6 }}>
        {side.items.map((it, i) => (
          <Flex
            as="li"
            key={it.title}
            gap={4}
            py={3}
            borderTop="1px solid"
            borderColor={t.line}
            direction={{ base: "row", md: align === "flex-end" ? "row-reverse" : "row" }}
            textAlign={{ base: "left", md: align === "flex-end" ? "right" : "left" }}
          >
            <Text fontFamily="space" fontSize="xs" fontWeight="700" color={accent} pt="3px" flexShrink={0}>
              {pad2(i + 1)}
            </Text>
            <Box>
              <Text fontWeight="700" fontSize={{ base: "md", md: "lg" }} lineHeight="1.25">
                {it.title}
              </Text>
              <Text mt={1} fontFamily="space" fontSize="sm" color={t.muted} lineHeight="1.5">
                {it.text}
              </Text>
            </Box>
          </Flex>
        ))}
      </Box>
    </MotionBox>
  );
};

/**
 * El nudo del medio. En desktop es una columna angosta entre las dos tarjetas:
 * la línea sale de ella hasta tocar el borde de cada medallón. En mobile es un
 * tramo vertical entre las tarjetas apiladas.
 */
const Connector = ({ line, nodeScale, nodeRotate }) => {
  const t = useLpTokens();
  const from = t.accent === "yellow" ? "yellow" : "green";
  return (
    <Box position="relative" display={{ base: "none", md: "block" }} aria-hidden="true" pointerEvents="none">
      <Box
        position="absolute"
        left={{ base: "50%", md: "-32px" }}
        right={{ base: "auto", md: "-32px" }}
        top={{ base: 0, md: "105px" }}
        bottom={{ base: 0, md: "auto" }}
        w={{ base: "2px", md: "auto" }}
        h={{ base: "auto", md: "2px" }}
        ml={{ base: "-1px", md: 0 }}
      >
        {/* Riel punteado */}
        <Box
          position="absolute"
          inset={0}
          color={t.line}
          sx={{
            backgroundImage: {
              base: "linear-gradient(to bottom, currentColor 50%, transparent 50%)",
              md: "linear-gradient(to right, currentColor 50%, transparent 50%)",
            },
            backgroundSize: { base: "2px 10px", md: "10px 2px" },
          }}
        />
        {/* Trazo que se dibuja desde el centro hacia las dos partes */}
        <MotionBox
          position="absolute"
          inset={0}
          display={{ base: "none", md: "block" }}
          style={{ scaleX: line }}
          bgGradient={`linear(to-r, ${from}, ledOrange)`}
        />
        <MotionBox
          position="absolute"
          inset={0}
          display={{ base: "block", md: "none" }}
          style={{ scaleY: line }}
          bgGradient={`linear(to-b, ${from}, ledOrange)`}
        />
        {/* Nudo */}
        <MotionBox
          position="absolute"
          left="50%"
          top="50%"
          w={{ base: "56px", md: "72px" }}
          h={{ base: "56px", md: "72px" }}
          mt={{ base: "-28px", md: "-36px" }}
          ml={{ base: "-28px", md: "-36px" }}
          borderRadius="full"
          bg="background"
          border="1px solid"
          borderColor="whiteAlpha.300"
          display="flex"
          alignItems="center"
          justifyContent="center"
          boxShadow="0 10px 30px rgba(0,0,0,0.35)"
          style={{ scale: nodeScale, rotate: nodeRotate }}
        >
          <Text fontFamily="heading" fontWeight="800" fontSize={{ base: "2xl", md: "3xl" }} color="beige" lineHeight="1">
            ×
          </Text>
        </MotionBox>
      </Box>
    </Box>
  );
};

/** Mobile: los dos medallones enfrentados en una fila, con el nudo en el medio. */
const FaceOff = ({ lx, rx, rotL, rotR, line, nodeScale, nodeRotate }) => {
  const t = useLpTokens();
  const from = t.accent === "yellow" ? "yellow" : "green";
  return (
    <Flex display={{ base: "flex", md: "none" }} align="center" justify="center" mt={8} mb={8} position="relative">
      <Medallion side="mg" size="104px" rotate={rotL} style={{ x: lx }} />
      <Box position="relative" w="88px" h="2px" aria-hidden="true">
        <Box position="absolute" inset={0} color={t.line} sx={{ backgroundImage: "linear-gradient(to right, currentColor 50%, transparent 50%)", backgroundSize: "10px 2px" }} />
        <MotionBox position="absolute" inset={0} style={{ scaleX: line }} bgGradient={`linear(to-r, ${from}, ledOrange)`} />
        <MotionBox
          position="absolute"
          left="50%"
          top="50%"
          w="52px"
          h="52px"
          mt="-26px"
          ml="-26px"
          borderRadius="full"
          bg="background"
          border="1px solid"
          borderColor="whiteAlpha.300"
          display="flex"
          alignItems="center"
          justifyContent="center"
          style={{ scale: nodeScale, rotate: nodeRotate }}
        >
          <Text fontFamily="heading" fontWeight="800" fontSize="2xl" color="beige" lineHeight="1">
            ×
          </Text>
        </MotionBox>
      </Box>
      <Medallion side="led" size="104px" rotate={rotR} style={{ x: rx }} />
    </Flex>
  );
};

const PartnersB = () => {
  const t = useLpTokens();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const desktop = useBreakpointValue({ base: false, md: true }, { ssr: false });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });

  // Las dos columnas se acercan (de costado en desktop, desde arriba/abajo en mobile).
  const far = desktop ? 90 : 36;
  const lx = useTransform(p, [0, 0.85], [-far, 0]);
  const rx = useTransform(p, [0, 0.85], [far, 0]);
  const fade = useTransform(p, [0, 0.5], [0, 1]);
  const rotL = useTransform(p, [0, 0.85], [-14, 0]);
  const rotR = useTransform(p, [0, 0.85], [14, 0]);
  const line = useTransform(p, [0.35, 0.95], [0, 1]);
  const nodeScale = useTransform(p, [0.45, 1], [0.3, 1]);
  const nodeRotate = useTransform(p, [0.45, 1], [-180, 0]);

  const still = reduce;
  const leftStyle = still ? undefined : desktop ? { x: lx, opacity: fade } : { opacity: fade };
  const rightStyle = still ? undefined : desktop ? { x: rx, opacity: fade } : { opacity: fade };

  return (
    <Box as="section" aria-labelledby="partners-b-title" position="relative" py={{ base: 16, md: 20 }} px={{ base: 6, md: 12, lg: 24 }} overflowX="clip">
      {/* Halo de fondo: verde de un lado, naranja del otro */}
      <Box
        position="absolute"
        inset={0}
        pointerEvents="none"
        aria-hidden="true"
        bgImage="radial-gradient(40% 50% at 18% 55%, rgba(45,90,71,0.22), transparent 70%), radial-gradient(40% 50% at 82% 55%, rgba(245,160,15,0.10), transparent 70%)"
      />

      <Box ref={ref} maxW="6xl" mx="auto" position="relative">
        <Flex direction="column" align="center" textAlign="center">
          <Eyebrow>En colaboración con {PARTNER.name}</Eyebrow>
          <Heading
            id="partners-b-title"
            as="h2"
            mt={4}
            fontSize={{ base: "2xl", md: "4xl" }}
            fontWeight="700"
            textTransform="uppercase"
            lineHeight="1.15"
            maxW="22ch"
          >
            {TAGLINE.replace(", un solo equipo.", ",")}{" "}
            <Box as="span" color={t.accent}>
              un solo equipo.
            </Box>
          </Heading>
        </Flex>

        <FaceOff
          lx={still ? 0 : lx}
          rx={still ? 0 : rx}
          rotL={still ? 0 : rotL}
          rotR={still ? 0 : rotR}
          line={still ? 1 : line}
          nodeScale={still ? 1 : nodeScale}
          nodeRotate={still ? 0 : nodeRotate}
        />

        <Grid mt={{ base: 0, md: 14 }} templateColumns={{ base: "1fr", md: "1fr 112px 1fr" }} gap={{ base: 4, md: 0 }} alignItems="stretch">
          <SideCard side={SIDES[0]} style={leftStyle} rotate={still ? 0 : rotL} align="flex-end" />
          <Connector line={still ? 1 : line} nodeScale={still ? 1 : nodeScale} nodeRotate={still ? 0 : nodeRotate} />
          <SideCard side={SIDES[1]} style={rightStyle} rotate={still ? 0 : rotR} align="flex-start" />
        </Grid>

        <Flex
          mt={{ base: 10, md: 12 }}
          direction={{ base: "column", md: "row" }}
          align="center"
          justify="center"
          gap={{ base: 4, md: 8 }}
          textAlign="center"
        >
          <Text fontFamily="space" fontSize="sm" color={t.muted} maxW="48ch">
            {PLAN_NOTE}
          </Text>
          <PartnerLink />
        </Flex>
      </Box>
    </Box>
  );
};

export default PartnersB;
