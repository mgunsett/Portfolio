import { useState } from "react";
import { useDisclosure } from "@chakra-ui/react";
import { trackCaso, trackLandingExterna } from "../../../lib/analytics";

/**
 * Estado del ModalProyects compartido por las variantes: abre el proyecto,
 * mide `ver_caso` igual que el original (origen "proyectos_dev") y limpia al cerrar.
 */
export const useProjectModal = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [project, setProject] = useState(null);

  const open = (p) => {
    trackCaso({ caso: p.slug, tipo: "desarrollo", origen: "proyectos_dev" });
    setProject(p);
    onOpen();
  };

  const close = () => {
    onClose();
    setProject(null);
  };

  return { isOpen, project, open, close };
};

/** Click en el link directo a la web desde la sección (sin pasar por el modal). */
export const trackVisit = (p) =>
  trackLandingExterna({ caso: p.slug, tipo: "desarrollo", url_destino: p.url, origen: "proyectos_dev" });
