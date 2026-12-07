import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { forwardRef } from "react";
import { CAREER, IMAGES } from "./modules";
import { DESKTOP_SECTIONS, DESKTOP_W, MOBILE_SECTIONS, MOBILE_W } from "./fakeLandingLayout";

/**
 * Reconstrucción de la landing de Gonzalo Piovi para meter dentro de los
 * dispositivos de la Opción B. Se dibuja a tamaño "real" (1280 px desktop,
 * 390 px mobile) y el contenedor la escala; por eso las medidas son fijas.
 *
 * Los colores de acá adentro NO son tokens del sitio: son la identidad del
 * jugador (azul Cruz Azul sobre navy), es contenido, no interfaz.
 */
const INK = "#0A0E16";
const BLUE = "#3D7BFF";

const Kicker = ({ children, size = 14 }) => (
  <Text fontFamily="space" fontSize={`${size}px`} letterSpacing="0.3em" textTransform="uppercase" color={BLUE} fontWeight="bold">
    {children}
  </Text>
);

const Title = ({ children, size = 64 }) => (
  <Text fontFamily="space" fontSize={`${size}px`} fontWeight="bold" lineHeight="1" textTransform="uppercase" color="white" letterSpacing="-0.01em">
    {children}
  </Text>
);

/** Fotos de galería: recortes de las capturas reales del jugador. */
const GALLERY = [
  { src: IMAGES.highlights, pos: "2% 50%", size: "auto 100%" },
  { src: IMAGES.heroMobile, pos: "50% 45%", size: "cover" },
  { src: IMAGES.highlights, pos: "50% 50%", size: "auto 100%" },
  { src: IMAGES.highlights, pos: "98% 50%", size: "auto 100%" },
  { src: IMAGES.heroDesktop, pos: "48% 40%", size: "auto 140%" },
];

const GalleryGrid = ({ gap, rows }) => (
  <Grid templateColumns="repeat(6, 1fr)" templateRows={rows} gap={gap} h="100%">
    {GALLERY.map((g, i) => (
      <Box
        key={i}
        gridColumn={i < 2 ? "span 3" : "span 2"}
        bgImage={`url(${g.src})`}
        bgPos={g.pos}
        bgSize={g.size}
        bgRepeat="no-repeat"
        bgColor="#111826"
        borderRadius="6px"
      />
    ))}
  </Grid>
);

const Timeline = ({ vertical }) => (
  <Flex direction={vertical ? "column" : "row"} gap={vertical ? 5 : 0} position="relative">
    {CAREER.map((c, i) => (
      <Flex
        key={c.club}
        flex="1"
        direction={vertical ? "row" : "column"}
        align={vertical ? "center" : "flex-start"}
        gap={vertical ? 4 : 5}
        position="relative"
      >
        <Box
          w="14px"
          h="14px"
          borderRadius="full"
          bg={i === CAREER.length - 1 ? BLUE : INK}
          border="2px solid"
          borderColor={BLUE}
          flexShrink={0}
          zIndex={1}
        />
        {!vertical && i < CAREER.length - 1 && (
          <Box position="absolute" top="6px" left="14px" right={0} h="2px" bg="rgba(61,123,255,0.35)" />
        )}
        <Box>
          <Text fontFamily="space" fontSize={vertical ? "11px" : "13px"} letterSpacing="0.25em" textTransform="uppercase" color="whiteAlpha.600">
            {c.stage}
          </Text>
          <Text fontFamily="space" fontSize={vertical ? "20px" : "26px"} fontWeight="bold" color="white" textTransform="uppercase">
            {c.club}
          </Text>
        </Box>
      </Flex>
    ))}
  </Flex>
);

export const FakeLandingDesktop = forwardRef(function FakeLandingDesktop(props, ref) {
  const h = Object.fromEntries(DESKTOP_SECTIONS.map((s) => [s.id, s.h]));
  return (
    <Box ref={ref} w={`${DESKTOP_W}px`} bg={INK} color="white" {...props}>
      <Image src={IMAGES.heroDesktop} alt="" w="100%" h={`${h.portada}px`} objectFit="cover" draggable={false} />

      <Flex h={`${h.resultados}px`} px="120px" align="center" justify="space-between" gap="80px">
        <Box>
          <Kicker>Temporada 25/26</Kicker>
          <Box mt={4}>
            <Title size={88}>Partido</Title>
            <Title size={88}>a partido</Title>
          </Box>
          <Text mt={6} fontFamily="space" fontSize="20px" color="whiteAlpha.700" maxW="420px">
            Último resultado y próximo rival, actualizados después de cada fecha.
          </Text>
        </Box>
        <Image src={IMAGES.results} alt="" h="420px" borderRadius="14px" border="1px solid rgba(255,255,255,0.08)" />
      </Flex>

      <Flex h={`${h.estadisticas}px`} direction="column" justify="center" px="120px" bg="#0C121C">
        <Kicker>Datos</Kicker>
        <Image src={IMAGES.stats} alt="" mt={6} w="100%" borderRadius="14px" border="1px solid rgba(255,255,255,0.08)" />
      </Flex>

      <Flex h={`${h.highlights}px`} direction="column" justify="center" px="120px">
        <Flex justify="space-between" align="flex-end" mb={8}>
          <Box>
            <Kicker>Videos</Kicker>
            <Title size={72}>Highlights</Title>
          </Box>
          <Text fontFamily="space" fontSize="16px" color="whiteAlpha.600">3 temporadas</Text>
        </Flex>
        <Image src={IMAGES.highlights} alt="" w="100%" borderRadius="14px" />
      </Flex>

      <Flex h={`${h.galeria}px`} direction="column" justify="center" px="120px" bg="#0C121C">
        <Kicker>Galería</Kicker>
        <Box mt={6} h="400px">
          <GalleryGrid gap="12px" rows="1fr 1fr" />
        </Box>
      </Flex>

      <Flex h={`${h.trayectoria}px`} direction="column" justify="center" px="120px">
        <Kicker>Trayectoria</Kicker>
        <Box mt={12}>
          <Timeline />
        </Box>
      </Flex>

      <Flex h={`${h.contacto}px`} align="center" justify="space-between" px="120px" borderTop="1px solid rgba(255,255,255,0.08)">
        <Title size={56}>Contacto</Title>
        <Box px={8} py={4} border="2px solid #D63447" borderRadius="8px" fontFamily="space" fontWeight="bold" letterSpacing="0.2em" fontSize="16px">
          ESCRIBIME
        </Box>
      </Flex>
    </Box>
  );
});

export const FakeLandingMobile = forwardRef(function FakeLandingMobile(props, ref) {
  const h = Object.fromEntries(MOBILE_SECTIONS.map((s) => [s.id, s.h]));
  return (
    <Box ref={ref} w={`${MOBILE_W}px`} bg={INK} color="white" {...props}>
      <Image src={IMAGES.heroMobile} alt="" w="100%" h={`${h.portada}px`} objectFit="cover" objectPosition="top" draggable={false} />
      <Flex h={`${h.resultados}px`} direction="column" justify="center" px="20px">
        <Kicker size={11}>Temporada 25/26</Kicker>
        <Box mt={2} mb={5}>
          <Title size={36}>Partido a partido</Title>
        </Box>
        <Image src={IMAGES.results} alt="" w="100%" borderRadius="12px" />
      </Flex>
      <Flex h={`${h.estadisticas}px`} direction="column" justify="center" px="20px" bg="#0C121C">
        <Kicker size={11}>Datos</Kicker>
        <Image src={IMAGES.stats} alt="" mt={4} w="100%" borderRadius="12px" />
      </Flex>
      <Flex h={`${h.highlights}px`} direction="column" justify="center" px="20px">
        <Title size={36}>Highlights</Title>
        <Image src={IMAGES.highlights} alt="" mt={4} w="100%" borderRadius="12px" />
      </Flex>
      <Flex h={`${h.galeria}px`} direction="column" justify="center" px="20px" bg="#0C121C">
        <Kicker size={11}>Galería</Kicker>
        <Box mt={4} h="300px">
          <GalleryGrid gap="8px" rows="1.2fr 1fr" />
        </Box>
      </Flex>
      <Flex h={`${h.trayectoria}px`} direction="column" justify="center" px="20px">
        <Kicker size={11}>Trayectoria</Kicker>
        <Box mt={6}>
          <Timeline vertical />
        </Box>
      </Flex>
      <Flex h={`${h.contacto}px`} direction="column" align="center" justify="center" gap={5} borderTop="1px solid rgba(255,255,255,0.08)">
        <Title size={36}>Contacto</Title>
        <Box px={6} py={3} border="2px solid #D63447" borderRadius="8px" fontFamily="space" fontWeight="bold" letterSpacing="0.2em" fontSize="13px">
          ESCRIBIME
        </Box>
      </Flex>
    </Box>
  );
});
