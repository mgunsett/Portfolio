import { Box, Flex, Image, Text } from "@chakra-ui/react";

/*
 * iPhone "de estudio" para Destacados (opciones E y F). Todo se mide contra
 * --pw (ancho del teléfono), así el bisel, los radios, la isla y la barra de
 * estado mantienen la proporción en 110 px o en 230 px.
 */
const PW = (k) => `calc(var(--pw) * ${k})`;
const RADIUS = 0.165;
const BAND = 0.014;
const BEZEL = 0.026;
const SCREEN_R = RADIUS - BAND - BEZEL;
/** Alto de la barra de estado (zona de la isla): el contenido arranca debajo. */
export const SAFE_TOP = PW(0.125);

const TITANIUM =
  "linear-gradient(155deg, #d4d4d9 0%, #77777c 5%, #2e2e31 16%, #1b1b1d 48%, #2b2b2e 80%, #75757a 94%, #c8c8cd 100%)";

/** Botón físico del canto (titanio con brillo propio). */
const SideButton = ({ side, top, h }) => (
  <Box
    position="absolute"
    top={top}
    h={h}
    w={PW(0.018)}
    minW="2px"
    borderRadius="2px"
    pointerEvents="none"
    bg={side === "left" ? "linear-gradient(90deg, #8a8a90, #2a2a2d)" : "linear-gradient(270deg, #8a8a90, #2a2a2d)"}
    {...(side === "left" ? { left: PW(-0.011) } : { right: PW(-0.011) })}
  />
);

/** Barra de estado de iOS: hora a la izquierda; señal, wifi y batería a la derecha. */
const StatusBar = () => (
  <Flex
    position="absolute"
    top={0}
    left={0}
    right={0}
    h={SAFE_TOP}
    px={PW(0.085)}
    align="center"
    justify="space-between"
    zIndex={3}
    pointerEvents="none"
    color="white"
    aria-hidden="true"
  >
    <Text fontFamily="space" fontWeight="bold" lineHeight="1" style={{ fontSize: PW(0.048) }} pl={PW(0.02)}>
      9:41
    </Text>
    <Flex align="flex-end" gap={PW(0.014)} h={PW(0.036)}>
      {[0.4, 0.6, 0.8, 1].map((k) => (
        <Box key={k} w={PW(0.009)} h={`${k * 100}%`} bg="white" borderRadius="1px" />
      ))}
      <Box
        ml={PW(0.014)}
        w={PW(0.058)}
        h="100%"
        border="1px solid"
        borderColor="whiteAlpha.600"
        borderRadius={PW(0.012)}
        p="1px"
        position="relative"
      >
        <Box w="78%" h="100%" bg="white" borderRadius="1px" />
      </Box>
    </Flex>
  </Flex>
);

/** Barra inferior de Safari con el dominio del caso (le da contexto de "sitio real"). */
export const SafariBar = ({ domain }) => (
  <Flex
    position="absolute"
    left={0}
    right={0}
    bottom={0}
    h={PW(0.2)}
    pt={PW(0.03)}
    justify="center"
    zIndex={3}
    pointerEvents="none"
    bg="linear-gradient(180deg, rgba(20,20,20,0.55) 0%, rgba(20,20,20,0.92) 40%)"
    sx={{ backdropFilter: "blur(8px)" }}
    aria-hidden="true"
  >
    <Flex
      h={PW(0.09)}
      w="84%"
      align="center"
      justify="center"
      gap={PW(0.02)}
      borderRadius="full"
      bg="whiteAlpha.200"
      color="whiteAlpha.900"
    >
      {/* candado */}
      <Box position="relative" w={PW(0.026)} h={PW(0.03)} mt={PW(0.008)} bg="whiteAlpha.800" borderRadius="1px">
        <Box
          position="absolute"
          left="15%"
          right="15%"
          bottom="80%"
          h="70%"
          border="1px solid"
          borderColor="whiteAlpha.800"
          borderBottom="none"
          borderTopRadius="full"
        />
      </Box>
      <Text fontFamily="space" lineHeight="1" whiteSpace="nowrap" style={{ fontSize: PW(0.048) }}>
        {domain}
      </Text>
    </Flex>
  </Flex>
);

/**
 * Carcasa: banda de titanio con biselado (inset), bisel negro, pantalla con
 * reflejo de vidrio, isla con lente y barra de gesto. `children` ocupa la zona
 * de contenido (debajo de la barra de estado); `overlay` va sobre todo.
 */
const PremiumPhone = ({ w = "220px", rim, children, overlay, ...rest }) => (
  <Box position="relative" w="var(--pw)" sx={{ "--pw": w }} {...rest}>
    <SideButton side="left" top="17%" h="3.5%" />
    <SideButton side="left" top="24.5%" h="7%" />
    <SideButton side="left" top="33%" h="7%" />
    <SideButton side="right" top="27%" h="11%" />

    <Box
      position="relative"
      w="100%"
      sx={{ aspectRatio: "9 / 19.5" }}
      borderRadius={PW(RADIUS)}
      p={PW(BAND)}
      bg={TITANIUM}
      boxShadow={[
        "inset 0 0 0 0.5px rgba(255,255,255,0.35)",
        "inset 0 1px 1px rgba(255,255,255,0.45)",
        "0 1px 0 rgba(255,255,255,0.05)",
        "0 40px 60px -28px rgba(0,0,0,0.95)",
        "0 16px 24px -12px rgba(0,0,0,0.6)",
        rim ? `0 0 70px -14px ${rim}` : null,
      ]
        .filter(Boolean)
        .join(", ")}
      transition="box-shadow 0.6s ease"
    >
      <Box
        w="100%"
        h="100%"
        borderRadius={PW(RADIUS - BAND)}
        bg="#050505"
        p={PW(BEZEL)}
        boxShadow="inset 0 0 0 1px rgba(255,255,255,0.06)"
      >
        <Box
          position="relative"
          w="100%"
          h="100%"
          borderRadius={PW(SCREEN_R)}
          overflow="hidden"
          bg="#0B0B0B"
          sx={{ isolation: "isolate" }}
        >
          <StatusBar />
          <Box position="absolute" top={SAFE_TOP} left={0} right={0} bottom={0} overflow="hidden">
            {children}
          </Box>
          {overlay}

          {/* Vidrio: reflejo diagonal + brillo de canto superior */}
          <Box
            position="absolute"
            inset={0}
            zIndex={4}
            pointerEvents="none"
            bg="linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 24%, transparent 40%, transparent 78%, rgba(255,255,255,0.04) 100%)"
            boxShadow="inset 0 1px 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.04)"
            borderRadius="inherit"
          />

          {/* Dynamic Island con lente */}
          <Box
            position="absolute"
            top={PW(0.03)}
            left="50%"
            transform="translateX(-50%)"
            w="30%"
            h={PW(0.08)}
            bg="#000"
            borderRadius="full"
            zIndex={5}
          >
            <Box
              position="absolute"
              right="12%"
              top="50%"
              transform="translateY(-50%)"
              w={PW(0.034)}
              h={PW(0.034)}
              borderRadius="full"
              bg="radial-gradient(circle at 35% 35%, #3a4a6b 0%, #10131c 55%, #000 100%)"
            />
          </Box>

          {/* Barra de gesto */}
          <Box
            position="absolute"
            bottom={PW(0.022)}
            left="50%"
            transform="translateX(-50%)"
            w="34%"
            h={PW(0.014)}
            minH="2px"
            bg="whiteAlpha.800"
            borderRadius="full"
            zIndex={5}
          />
        </Box>
      </Box>
    </Box>
  </Box>
);

/** Captura de la portada mobile del caso, encuadrada desde arriba. */
export const ScreenCover = ({ player, ...rest }) => (
  <Image
    src={player.cover}
    alt={`Portada mobile de la landing de ${player.info.name}`}
    position="absolute"
    inset={0}
    w="100%"
    h="100%"
    objectFit="cover"
    objectPosition="top"
    draggable={false}
    {...rest}
  />
);

/** Sombra de contacto: elipse difusa donde el teléfono "apoya". */
export const ContactShadow = (props) => (
  <Box
    position="absolute"
    left="6%"
    right="6%"
    bottom="-3.5%"
    h="7%"
    borderRadius="50%"
    bg="radial-gradient(closest-side, rgba(0,0,0,0.85), rgba(0,0,0,0.35) 55%, transparent 100%)"
    filter="blur(4px)"
    pointerEvents="none"
    {...props}
  />
);

/** Versión estática (prefers-reduced-motion): mismo teléfono con la portada. Ancho propio: --pw no admite %. */
export const StaticPremiumPhone = ({ player }) => (
  <PremiumPhone w={{ base: "26vw", md: "170px" }}>
    <ScreenCover player={player} loading="lazy" />
  </PremiumPhone>
);

export default PremiumPhone;
