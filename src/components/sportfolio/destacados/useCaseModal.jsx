import { useDisclosure } from "@chakra-ui/react";
import { useState } from "react";
import PlayerCaseModal from "../../casos/PlayerCaseModal";
import { trackCaso } from "../../../lib/analytics";

/** Abre el modal del caso y registra el evento, como la sección original. */
export const useCaseModal = (origen = "destacados") => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selected, setSelected] = useState(null);
  const open = (player) => {
    trackCaso({ caso: player.slug, tipo: "jugador", origen });
    setSelected(player);
    onOpen();
  };
  const modal = (
    <PlayerCaseModal
      isOpen={isOpen}
      onClose={() => {
        onClose();
        setSelected(null);
      }}
      player={selected}
    />
  );
  return { open, modal };
};

