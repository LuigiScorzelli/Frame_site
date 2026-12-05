import { immagineSocial, OG_CONTENT_TYPE, OG_SIZE, TITOLO_IMMAGINE_SITO } from "@/lib/og";
import { AGENCY_NAME } from "@/lib/brand";
export const alt = TITOLO_IMMAGINE_SITO;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return immagineSocial({ etichetta: `${AGENCY_NAME} · agenti AI`, titolo: TITOLO_IMMAGINE_SITO });
}
