import { Box, Flex, Heading, Text, useColorModeValue } from "@chakra-ui/react";
import { TITLE } from "./habilidadesContent";

/**
 * Encabezado compartido de "02 · Habilidades": mismo lenguaje que el Perfil
 * (punto amarillo + número, h2 grande en mayúsculas, segunda línea en acento).
 */
const HabilidadesHeader = ({ number = "02", id = "habilidades-title", children, size = "lg", ...props }) => {
  const accent = useColorModeValue("green", "yellow");
  return (
    <Box {...props}>
      <Flex align="center" gap={4} mb={6}>
        <Box w={3} h={3} bg="yellow" borderRadius="full" aria-hidden="true" />
        <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
          {number}
        </Text>
      </Flex>
      <Heading
        as="h2"
        id={id}
        fontSize={size === "lg" ? { base: "4xl", md: "5xl", xl: "6xl" } : { base: "4xl", md: "5xl" }}
        fontWeight="700"
        textTransform="uppercase"
        lineHeight="0.95"
        letterSpacing="-0.02em"
      >
        {TITLE[0]}
        <br />
        <Box as="span" color={accent}>{TITLE[1]}</Box>
      </Heading>
      {children}
    </Box>
  );
};

export default HabilidadesHeader;
