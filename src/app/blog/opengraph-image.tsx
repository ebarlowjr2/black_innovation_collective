import { CARD_SIZE, CARD_TYPE, titleCard } from "@/lib/social-card";

const title = "Stories, interviews and insights from the collective";

export const alt = `Blog: ${title}`;
export const size = CARD_SIZE;
export const contentType = CARD_TYPE;

export default function Image() {
  return titleCard({ label: "Blog", title });
}
