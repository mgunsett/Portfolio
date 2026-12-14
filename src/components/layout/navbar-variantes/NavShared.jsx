import { Box, Flex, Link } from "@chakra-ui/react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { BsFillThreadsFill } from "react-icons/bs";
import { MotionBox } from "../../ui/Motion";
import { BRAND } from "../../../config/brand";
import { trackEmail, trackSocial } from "../../../lib/analytics";

const SOCIALS = [
  { key: "instagram", href: BRAND.social.instagram, label: "Instagram", Icon: FaInstagram },
  { key: "threads", href: BRAND.social.threads, label: "Threads", Icon: BsFillThreadsFill },
  { key: "github", href: BRAND.social.github, label: "GitHub", Icon: FaGithub },
  { key: "linkedin", href: BRAND.social.linkedin, label: "LinkedIn", Icon: FaLinkedin },
];

/** Mail + redes del pie del menú. Mismo tracking que NavMenuPanel (origen "menu"). */
export const NavContactRow = ({ t, mono = false, ...props }) => (
  <Flex
    direction={{ base: "column", sm: "row" }}
    align={{ base: "flex-start", sm: "center" }}
    justify="space-between"
    gap={3}
    {...props}
  >
    <Link
      href={`mailto:${BRAND.email}`}
      onClick={() => trackEmail("menu")}
      fontFamily={mono ? "mono" : "space"}
      fontSize="sm"
      color={t.muted}
      minH="44px"
      display="inline-flex"
      alignItems="center"
      _hover={{ textDecoration: "none", color: t.hot }}
    >
      {BRAND.email}
    </Link>
    <Flex gap={1} ml={{ base: -3, sm: 0 }}>
      {SOCIALS.map((s) => (
        <Link
          key={s.key}
          href={s.href}
          isExternal
          aria-label={s.label}
          onClick={() => trackSocial({ red: s.key, origen: "menu" })}
          w="44px"
          h="44px"
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="md"
          color={t.muted}
          _hover={{ color: t.hot }}
        >
          <s.Icon size={18} />
        </Link>
      ))}
    </Flex>
  </Flex>
);

/** Dos barras que se cruzan en X. */
export const MenuGlyph = ({ open, w = 20 }) => {
  const bar = { position: "absolute", left: 0, width: `${w}px`, height: "2px", borderRadius: "2px", background: "currentColor" };
  return (
    <Box position="relative" w={`${w}px`} h="10px" aria-hidden="true">
      <MotionBox style={{ ...bar, top: 0 }} animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} transition={{ duration: 0.25 }} />
      <MotionBox style={{ ...bar, top: "8px" }} animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} transition={{ duration: 0.25 }} />
    </Box>
  );
};
