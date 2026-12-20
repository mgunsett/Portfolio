import { Box, Flex, Image, Text } from "@chakra-ui/react";
import escudoColon from "../../../assets/escudos/colon.webp";
import { Out, Row } from "./TerminalParts";
import { T } from "./terminalTheme";

const COLON_ROWS = [
  ["estadio", "Brigadier López · El Cementerio de los Elefantes"],
  ["campeón", "Copa de la Liga Profesional · 4/6/2021"],
  ["la final", "Colón 3 – 0 Racing · San Juan"],
  ["fundación", "5 de mayo de 1905"],
  ["apodos", "Sabalero · El Negro · La Raza"],
];

/** Mismo formato que `whoami`, con el escudo en lugar del avatar. */
export const ColonOut = ({ d }) => (
  <Box>
    <Out delay={d}>
      <Flex align="center" gap={4} mb={5}>
        {/* Fondo claro: el borde del escudo es negro y se perdería en la terminal. */}
        <Flex w={{ base: 20, md: 24 }} h={{ base: 20, md: 24 }} p={2} align="center" justify="center" borderRadius="xl" bg="beige" flexShrink={0}>
          <Image src={escudoColon} alt="Escudo del Club Atlético Colón" w="100%" h="100%" objectFit="contain" decoding="async" />
        </Flex>
        <Box>
          <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "xl", md: "2xl" }} color={T.text} lineHeight="1.1">
            Hincha de Colón de Sta Fe
          </Text>
          <Text fontFamily="mono" fontSize="sm" color={T.dim} mt={1}>Sabalero · de la Cuna</Text>
        </Box>
      </Flex>
    </Out>
    {COLON_ROWS.map(([k, v], i) => (
      <Out key={k} delay={d + 0.08 * (i + 1)}>
        <Row k={k}>{v}</Row>
      </Out>
    ))}
  </Box>
);

/** Declaración, versículo y cierre: entra más pausado que el resto. */
export const DiosOut = ({ d }) => (
  <Box pt={{ base: 2, md: 4 }}>
    <Out delay={d}>
      <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} color={T.text} lineHeight="1.25" maxW="24ch" sx={{ textWrap: "balance" }}>
        Hijo de Dios, y fiel seguidor de su amor incondicional y eterno.
      </Text>
    </Out>
    <Out delay={d + 0.4}>
      <Box as="figure" mt={6} pt={6} borderTop="1px dashed" borderColor={T.line}>
        <Text as="blockquote" fontFamily="space" fontSize={{ base: "lg", md: "xl" }} color={T.text} lineHeight="1.6">
          « Con amor eterno te he amado ».
        </Text>
        <Text as="figcaption" fontFamily="mono" fontSize="sm" color={T.key} mt={2}>
          Jeremías 31:3
        </Text>
      </Box>
    </Out>
    <Out delay={d + 0.8}>
      <Text mt={8} fontFamily="heading" fontWeight="700" fontSize={{ base: "xl", md: "2xl" }} color={T.str}>
        Jesús te ama, no importa lo que pase. 🙌
      </Text>
    </Out>
  </Box>
);
