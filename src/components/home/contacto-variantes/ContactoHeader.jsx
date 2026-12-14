import { Box, Flex, Heading, Text, useColorModeValue } from "@chakra-ui/react";
import { TITLE } from "./contactoContent";

/**
 * Encabezado de "04 · Contacto": mismo lenguaje que Perfil, Habilidades y
 * Proyectos (punto amarillo + número, h2 grande en mayúsculas, segunda línea en acento).
 */
const ContactoHeader = ({ number = "04", id = "contacto-title", size = "lg", children, ...props }) => {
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
        <Box as="span" color={accent} whiteSpace="nowrap">{TITLE[1]}</Box>
      </Heading>
      {children}
    </Box>
  );
};

export default ContactoHeader;
