import { CARD_SIZE, CARD_TYPE, siteCard } from "@/lib/social-card";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}. ${SITE_TAGLINE}`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function Image() {
  return siteCard();
}
