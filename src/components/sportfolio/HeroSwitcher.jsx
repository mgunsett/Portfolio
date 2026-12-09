import { Flex, Button, Text } from "@chakra-ui/react";
import { useSearchParams } from "react-router-dom";

/** Comparador de heros (temporal). Aparece solo con ?hero=original | 1 | 2 | 3 | a | b. */
const OPTIONS = [
  { id: "original", label: "Original" },
  { id: "1", label: "1 · Firma" },
  { id: "2", label: "2 · Sello" },
  { id: "3", label: "3 · Póster" },
  { id: "a", label: "A" },
  { id: "b", label: "B" },
];

const HeroSwitcher = ({ current }) => {
  const [, setParams] = useSearchParams();
  if (!current) return null;

  return (
    <Flex
      position="fixed"
      bottom={4}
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
    >
      <Text fontSize="10px" letterSpacing="0.2em" color="whiteAlpha.600" px={3} display={{ base: "none", md: "block" }}>
        HERO
      </Text>
      {OPTIONS.map((o) => (
        <Button
          key={o.id}
          size={{ base: "xs", md: "sm" }}
          borderRadius="full"
          bg={current === o.id ? "yellow" : "transparent"}
          color={current === o.id ? "black" : "beige"}
          _hover={{ bg: current === o.id ? "yellow" : "whiteAlpha.200" }}
          onClick={() => setParams({ hero: o.id }, { replace: true })}
        >
          {o.label}
        </Button>
      ))}
    </Flex>
  );
};

export default HeroSwitcher;
