import { Flex, Button, Text } from "@chakra-ui/react";
import { useSearchParams } from "react-router-dom";

/**
 * Comparador flotante de variantes, controlado por un parámetro de la URL
 * (?hero=, ?perfil=, …). Solo aparece si el parámetro está presente.
 *
 * - Cambiar de opción conserva los demás parámetros (se pueden combinar).
 * - `level` apila varios comparadores sin que se superpongan (0 = abajo).
 */
const LEVEL_GAP = { base: 52, md: 60 };

const VariantSwitcher = ({ param, label, options, current, level = 0 }) => {
  const [, setParams] = useSearchParams();
  if (!current) return null;

  const select = (id) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(param, id);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  return (
    <Flex
      as="nav"
      aria-label={`Comparar variantes: ${label}`}
      position="fixed"
      bottom={{ base: `${16 + level * LEVEL_GAP.base}px`, md: `${16 + level * LEVEL_GAP.md}px` }}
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
      <Text fontSize="10px" letterSpacing="0.2em" color="whiteAlpha.600" px={3} display={{ base: "none", md: "block" }} textTransform="uppercase">
        {label}
      </Text>
      {options.map((o) => {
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
            onClick={() => select(o.id)}
          >
            <Text as="span" display={{ base: "none", md: "inline" }}>{o.label}</Text>
            <Text as="span" display={{ base: "inline", md: "none" }}>{o.label.split(" · ")[0]}</Text>
          </Button>
        );
      })}
    </Flex>
  );
};

export default VariantSwitcher;
