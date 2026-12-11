import { Flex, Button, Text } from "@chakra-ui/react";
import { useSearchParams } from "react-router-dom";

/** Comparador de variantes del Hero de la home. Aparece solo con ?hero=<id>. */
const HOME_HERO_OPTIONS = [
  { id: "c", label: "C · Scroll (oficial)" },
  { id: "original", label: "Original" },
  { id: "a", label: "A · Editorial" },
  { id: "b", label: "B · Código" },
  ];

const HomeHeroSwitcher = ({ current }) => {
  const [, setParams] = useSearchParams();
  if (!current) return null;

  return (
    <Flex
      as="nav"
      aria-label="Comparar variantes del hero"
      position="fixed"
      bottom={4}
      left={{ base: 3, md: "50%" }}
      transform={{ base: "none", md: "translateX(-50%)" }}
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
      {HOME_HERO_OPTIONS.map((o) => {
        const active = current === o.id;
        return (
          <Button
            key={o.id}
            size={{ base: "xs", md: "sm" }}
            borderRadius="full"
            aria-pressed={active}
            bg={active ? "yellow" : "transparent"}
            color={active ? "black" : "beige"}
            _hover={{ bg: active ? "yellow" : "whiteAlpha.200" }}
            onClick={() => setParams({ hero: o.id }, { replace: true })}
          >
            <Text as="span" display={{ base: "none", md: "inline" }}>{o.label}</Text>
            <Text as="span" display={{ base: "inline", md: "none" }}>{o.label.split(" · ")[0]}</Text>
          </Button>
        );
      })}
    </Flex>
  );
};

export default HomeHeroSwitcher;
