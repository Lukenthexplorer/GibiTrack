import type { CollectionStatus, ComicFormat } from "@/generated/prisma/enums";

export const STATUS_LABEL: Record<CollectionStatus, string> = {
  WANTS: "Deseja",
  OWNS: "Tem",
  OWNS_READ: "Tem e leu",
};

export const STATUS_TAG_CLASS: Record<CollectionStatus, string> = {
  WANTS: "tag tag-outline",
  OWNS: "tag tag-neutral",
  OWNS_READ: "tag tag-accent",
};

export const FORMAT_LABEL: Record<ComicFormat, string> = {
  SINGLE_ISSUE: "HQ mensal",
  TRADE_PAPERBACK: "Encadernado",
  HARDCOVER: "Capa dura",
  BOX_SET: "Box",
  DIGITAL: "Digital",
  WEBCOMIC: "Webcomic",
  MANGA_TANKOBON: "Mangá (tankôbon)",
  ONE_SHOT: "One-shot",
  SPECIAL: "Especial",
  OTHER: "Outro",
};

export function formatRating(rating: number | null): string {
  if (rating == null) return "";
  return rating.toFixed(1);
}
