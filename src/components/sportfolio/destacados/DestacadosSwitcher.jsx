import { Flex, Button, Text } from "@chakra-ui/react";
import { useSearchParams } from "react-router-dom";

/** Comparador de la sección Destacados. Aparece solo con ?destacados=<id>. */
const OPTIONS = [
  { id: "d", label: "D · Abanico (oficial)" },
  { id: "e", label: "E · Vitrina" },
  { id: "f", label: "F · Galería" },
  { id: "g", label: "G · Encendido" },
];

const DestacadosSwitcher = ({ current }) => {
  const [params, setParams] = useSearchParams();
  if (!current) return null;
  // Si el comparador del hero también está activo, este se apila por encima
  const stacked = params.has("hero");

  const choose = (id) => {
    const next = new URLSearchParams(params);
    next.set("destacados", id);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <Flex
      position="fixed"
      bottom={stacked ? { base: "56px", md: "68px" } : 4}
      left="50%"
      transform="translateX(-50%)"
      zIndex={1350}
      align="center"
      gap={1}
      p={1}
      borderRadius="full"
      bg="rgba(17,17,17,0.9)"
      border="1px solid"
      borderColor="whiteAlpha.300"
      boxShadow="0 10px 30px rgba(0,0,0,0.5)"
      sx={{ backdropFilter: "blur(10px)" }}
      maxW="calc(100vw - 16px)"
    >
      <Text fontSize="10px" letterSpacing="0.2em" color="whiteAlpha.600" px={3} display={{ base: "none", md: "block" }}>
        DESTACADOS
      </Text>
      {OPTIONS.map((o) => (
        <Button
          key={o.id}
          size={{ base: "xs", md: "sm" }}
          borderRadius="full"
          whiteSpace="nowrap"
          bg={current === o.id ? "yellow" : "transparent"}
          color={current === o.id ? "black" : "beige"}
          _hover={{ bg: current === o.id ? "yellow" : "whiteAlpha.200" }}
          onClick={() => choose(o.id)}
        >
          {o.label}
        </Button>
      ))}
    </Flex>
  );
};

export default DestacadosSwitcher;
