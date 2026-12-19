import {
    Box,
    Flex,
    Heading,
    Text,
    Link,
    useColorMode,
    List,
    ListItem,
    Image,
} from "@chakra-ui/react";
import logoOscuro from "../../assets/logo-oscuro.webp";
import logoClaro3 from "../../assets/logo-claro3.webp";
import { FaInstagram, FaThreads, FaGithub } from "react-icons/fa6";
import { Link as RouterLink } from "react-router-dom";
import { BRAND, displayName } from "../../config/brand";
import ledHorizontal from "../../assets/led_horizontal.webp";
import matiAvatar5 from "../../assets/mati_avatar5.webp";
import { useSiteNav } from "../../hooks/useSiteNav";
import { scrollToSection } from "../../utils/scrollToSection";
import { trackSocial } from "../../lib/analytics";

/** Hover y foco se apagan (sin desplazamientos) con prefers-reduced-motion. */
const NO_MOTION = {
    "@media (prefers-reduced-motion: reduce)": {
        transition: "none !important",
        transform: "none !important",
    },
};

/** Redes: mismo ícono monocromo en un botón redondo de 44px para todas. */
const SOCIALS = [
    { red: "instagram", label: "Instagram", icon: FaInstagram },
    { red: "threads", label: "Threads", icon: FaThreads },
    { red: "github", label: "GitHub", icon: FaGithub },
];

const Footer = () => {

    const currentYear = new Date().getFullYear();
    const { colorMode } = useColorMode();
    const { links, switchTo } = useSiteNav();

    const isDark = colorMode === "dark";
    const bg = isDark ? "surface" : "modalbg";
    const color = isDark ? "beige" : "background";
    const logo = isDark ? logoClaro3 : logoOscuro;
    const hoverColor = isDark ? "yellow" : "green";
    const hairline = isDark ? "whiteAlpha.200" : "blackAlpha.200";
    const muted = isDark ? "whiteAlpha.700" : "blackAlpha.700";

    // Foco de teclado visible y consistente en todos los links del footer.
    const focusRing = {
        outline: "2px solid",
        outlineColor: hoverColor,
        outlineOffset: "4px",
        boxShadow: "none",
    };

    // Link de texto: cambia de color y el punto que lo acompaña se agranda.
    const navLinkStyles = {
        py: 1,
        borderRadius: "sm",
        transition: "color 0.2s ease",
        _hover: { textDecoration: "none", color: hoverColor },
        _focusVisible: focusRing,
    };

    const dotStyles = (dotColor) => ({
        w: 2.5,
        h: 2.5,
        bg: dotColor,
        borderRadius: "full",
        flexShrink: 0,
        transition: "transform 0.2s ease",
    });

    const columnHeading = {
        as: "h2",
        fontSize: { base: "xl", md: "2xl" },
        letterSpacing: "-0.01em",
    };

    return (
        <Box
            as="footer"
            bg={bg}
            color={color}
            position="relative"
            overflow="hidden"
            borderTop="1px solid"
            borderColor={hairline}
        >
            {/* Avatar de fondo: centrado y anclado al borde inferior */}
            <Box
                position="absolute"
                bottom={0}
                left="50%"
                transform="translateX(-50%)"
                h={{ base: "170px", md: "300px", lg: "360px" }}
                zIndex={0}
                pointerEvents="none"
                aria-hidden="true"
            >
                <Image
                    loading="lazy"
                    decoding="async"
                    src={matiAvatar5}
                    alt=""
                    h="100%"
                    w="auto"
                    objectFit="contain"
                    objectPosition="bottom center"
                />
            </Box>

            <Flex
                position="relative"
                zIndex={1}
                direction={{ base: "column", md: "row" }}
                justify="space-between"
                align={{ base: "stretch", md: "flex-start" }}
                gap={{ base: 12, md: 8 }}
                pt={{ base: 16, md: 20 }}
                // En mobile el avatar va debajo del contenido: se le reserva su alto.
                pb={{ base: "200px", md: 24, lg: 28 }}
                px={{ base: 6, md: 20, lg: 40 }}
            >
                <Box textAlign={{ base: "center", md: "left" }}>
                    <Image
                        loading="lazy"
                        decoding="async"
                        src={logo}
                        alt={displayName()}
                        boxSize={{ base: "128px", md: "180px" }}
                        mx={{ base: "auto", md: 0 }}
                    />
                    <Text
                        fontFamily="space"
                        fontSize={{ base: "xs", md: "sm" }}
                        color={muted}
                        mt={5}
                        maxW={{ base: "30ch", md: "none" }}
                        mx={{ base: "auto", md: 0 }}
                    >
                        &copy; {currentYear} {displayName()}. Todos los derechos reservados.
                    </Text>
                </Box>

                {/* Links y redes: visibles en todos los breakpoints */}
                <Flex
                    direction="row"
                    justify={{ base: "space-between", md: "center" }}
                    gap={{ base: 6, md: 16, lg: 20 }}
                    pt={{ base: 10, md: 0 }}
                    borderTop={{ base: "1px solid", md: "none" }}
                    borderColor={hairline}
                >
                    <Box>
                        <Heading {...columnHeading}>Links</Heading>
                        <List mt={4} spacing={1}>
                            {links.map((link) => (
                                <ListItem
                                    key={link.id}
                                    display="flex"
                                    alignItems="center"
                                    gap={3}
                                    role="group"
                                >
                                    <Box
                                        {...dotStyles(link.id === "home" ? hoverColor : "green")}
                                        _groupHover={{ transform: "scale(1.35)" }}
                                        sx={NO_MOTION}
                                        aria-hidden="true"
                                    />
                                    <Link
                                        href={`#${link.id}`}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            scrollToSection(link.id);
                                        }}
                                        {...navLinkStyles}
                                    >
                                        {link.label}
                                    </Link>
                                </ListItem>
                            ))}

                            {/* Salto a la otra página del sitio */}
                            <ListItem
                                display="flex"
                                alignItems="center"
                                gap={3}
                                pt={3}
                                mt={3}
                                borderTop="1px solid"
                                borderColor={hairline}
                                role="group"
                            >
                                <Box
                                    {...dotStyles(hoverColor)}
                                    _groupHover={{ transform: "scale(1.35)" }}
                                    sx={NO_MOTION}
                                    aria-hidden="true"
                                />
                                <Link
                                    as={RouterLink}
                                    to={switchTo.to}
                                    fontWeight="bold"
                                    {...navLinkStyles}
                                >
                                    {switchTo.label}{" "}
                                    <Box
                                        as="span"
                                        display="inline-block"
                                        transition="transform 0.2s ease"
                                        _groupHover={{ transform: "translateX(4px)" }}
                                        sx={NO_MOTION}
                                        aria-hidden="true"
                                    >
                                        &#8594;
                                    </Box>
                                </Link>
                            </ListItem>
                        </List>
                    </Box>

                    <Flex
                        direction="column"
                        align={{ base: "flex-end", md: "flex-start" }}
                        textAlign={{ base: "right", md: "left" }}
                    >
                        <Heading {...columnHeading}>Social</Heading>
                        <Flex mt={4} gap={{ base: 2, md: 3 }}>
                            {SOCIALS.map(({ red, label, icon }) => (
                                <Link
                                    key={red}
                                    href={BRAND.social[red]}
                                    onClick={() => trackSocial({ red, origen: "footer" })}
                                    isExternal
                                    aria-label={label}
                                    display="inline-flex"
                                    alignItems="center"
                                    justifyContent="center"
                                    boxSize="44px"
                                    borderRadius="full"
                                    border="1px solid"
                                    borderColor={hairline}
                                    transition="background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease"
                                    _hover={{
                                        bg: "green",
                                        borderColor: "green",
                                        color: "beige",
                                        transform: "translateY(-2px)",
                                    }}
                                    _active={{ transform: "translateY(0)" }}
                                    _focusVisible={focusRing}
                                    sx={NO_MOTION}
                                >
                                    <Box as={icon} boxSize="20px" aria-hidden="true" />
                                </Link>
                            ))}
                        </Flex>

                        {BRAND.partner?.name && (
                            <Box mt={10}>
                                <Text
                                    fontFamily="space"
                                    fontSize="xs"
                                    letterSpacing="0.2em"
                                    textTransform="uppercase"
                                    color={muted}
                                    mb={2}
                                >
                                    Partner
                                </Text>
                                {/* El logo de LED Sports es blanco y naranja: va sobre
                                    una placa oscura para leerse en los dos modos. */}
                                <Link
                                    href={BRAND.partner.url}
                                    isExternal
                                    display="inline-flex"
                                    alignItems="center"
                                    minH="44px"
                                    px={4}
                                    bg="background"
                                    border="1px solid"
                                    borderColor="whiteAlpha.200"
                                    borderRadius="md"
                                    transition="border-color 0.2s ease"
                                    _hover={{ textDecoration: "none", borderColor: "ledOrange" }}
                                    _focusVisible={focusRing}
                                >
                                    <Image loading="lazy" decoding="async"
                                        src={ledHorizontal}
                                        alt="LED Sports, agencia de marketing deportivo"
                                        h={{ base: "20px", md: "22px" }}
                                        objectFit="contain"
                                    />
                                </Link>
                            </Box>
                        )}
                    </Flex>
                </Flex>
            </Flex>
        </Box>
    );
}

export default Footer;
