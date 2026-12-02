import { useLayoutEffect, useState } from "react";
import {
  Box,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  DrawerCloseButton,
  Flex,
  Portal,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import ClubCard from "./ClubCard";
import ClubJersey from "./ClubJersey";

const MotionDiv = motion.div;
const MotionButton = motion.button;

const CARD_W = 320;

/**
 * Ficha flotante anclada a la camiseta activa.
 * placement "side": al costado (variante A). "below": debajo, sobre el banco (B).
 */
export const FloatingClubCard = ({ club, anchor, onEnter, onLeave, placement = "side", dark = true }) => {
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    if (!anchor) return;
    const update = () => {
      const r = anchor.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left;
      let top;
      if (placement === "below") {
        left = r.left + r.width / 2 - CARD_W / 2;
        top = r.bottom + 8;
      } else {
        const rightSide = r.right + 12 + CARD_W < vw - 16;
        left = rightSide ? r.right + 12 : r.left - 12 - CARD_W;
        top = r.top + r.height * 0.22;
      }
      left = Math.min(Math.max(16, left), vw - CARD_W - 16);
      top = Math.min(Math.max(80, top), vh - 300);
      setPos({ left, top });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [anchor, placement]);

  return (
    <Portal>
      <AnimatePresence>
        {club && pos && (
          <MotionDiv
            key={club.id}
            initial={{ opacity: 0, y: placement === "below" ? -10 : 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            style={{ position: "fixed", left: pos.left, top: pos.top, width: CARD_W, zIndex: 1400 }}
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
          >
            <Box
              p={4}
              borderRadius="2xl"
              bg={dark ? "rgba(14,14,14,0.88)" : "rgba(248,246,241,0.94)"}
              color={dark ? "beige" : "black"}
              border="1px solid"
              borderColor={dark ? "whiteAlpha.200" : "blackAlpha.200"}
              boxShadow="0 24px 60px -12px rgba(0,0,0,0.7)"
              sx={{ backdropFilter: "blur(14px)" }}
            >
              <ClubCard club={club} dark={dark} />
            </Box>
          </MotionDiv>
        )}
      </AnimatePresence>
    </Portal>
  );
};

/** Chips con los 8 clubes (variante B): reemplazan el strip de metadatos. */
export const ClubChips = ({ clubs, activeId, onEnter, onLeave, jerseyRefs, dark = true }) => (
  <Flex wrap="wrap" gap={2} maxW="560px">
    {clubs.map((c) => {
      const active = activeId === c.id;
      return (
        <Flex
          key={c.id}
          as="button"
          type="button"
          align="center"
          gap={2}
          px={3}
          py={1.5}
          borderRadius="full"
          border="1px solid"
          borderColor={active ? "yellow" : dark ? "whiteAlpha.300" : "blackAlpha.300"}
          bg={active ? (dark ? "whiteAlpha.150" : "blackAlpha.100") : "transparent"}
          fontSize="xs"
          letterSpacing="0.06em"
          transition="all 0.2s ease"
          onMouseEnter={() => onEnter(c.id, jerseyRefs.current[c.id])}
          onMouseLeave={onLeave}
          onFocus={() => onEnter(c.id, jerseyRefs.current[c.id])}
          onBlur={onLeave}
        >
          <Box w="10px" h="10px" borderRadius="full" bg={c.kit.base} boxShadow={`inset -5px 0 0 ${c.kit.accent}`} border="1px solid rgba(255,255,255,0.3)" />
          {c.short ?? c.name}
        </Flex>
      );
    })}
  </Flex>
);

/**
 * Mobile: no hay hover. Tira horizontal de camisetas; al tocar una se abre un
 * bottom sheet con los jugadores de ese club.
 */
export const MobileJerseyStrip = ({ clubs, dark = true }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [current, setCurrent] = useState(null);

  return (
    <>
      <Box w="100vw" mx={-6} overflowX="auto" pb={2} sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
        <Flex gap={3} px={6} w="max-content" pt={4}>
          {clubs.map((c, i) => (
            <MotionButton
              key={c.id}
              type="button"
              onClick={() => {
                setCurrent(c);
                onOpen();
              }}
              initial={{ y: -12, opacity: 0, rotate: -4 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.4 + i * 0.06, type: "spring", stiffness: 160, damping: 14 }}
              whileTap={{ scale: 0.94, rotate: -3 }}
              style={{ width: 78, transformOrigin: "50% 0%", background: "transparent", border: 0, padding: 0 }}
              aria-label={`${c.name}: ver jugadores`}
            >
              <ClubJersey club={c} />
              <Text fontSize="10px" mt={1} letterSpacing="0.08em" textTransform="uppercase" opacity={0.75} noOfLines={1}>
                {c.short ?? c.name}
              </Text>
            </MotionButton>
          ))}
        </Flex>
      </Box>

      <Drawer isOpen={isOpen} placement="bottom" onClose={onClose}>
        <DrawerOverlay backdropFilter="blur(4px)" />
        <DrawerContent
          borderTopRadius="2xl"
          bg={dark ? "#111111" : "#f8f6f1"}
          color={dark ? "beige" : "black"}
          pb={6}
        >
          <Box w="40px" h="4px" borderRadius="full" bg="whiteAlpha.400" mx="auto" mt={3} />
          <DrawerCloseButton top={4} />
          <DrawerBody pt={5}>{current && <ClubCard club={current} dark={dark} origen="hero_camisetas_mobile" />}</DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};
