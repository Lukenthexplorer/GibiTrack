import { z } from "zod";

export const COLLECTION_STATUSES = ["WANTS", "OWNS", "OWNS_READ"] as const;

export const COMIC_FORMATS = [
  "SINGLE_ISSUE",
  "TRADE_PAPERBACK",
  "HARDCOVER",
  "BOX_SET",
  "DIGITAL",
  "WEBCOMIC",
  "MANGA_TANKOBON",
  "ONE_SHOT",
  "SPECIAL",
  "OTHER",
] as const;

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = z.preprocess(emptyToUndefined, z.string().trim().optional());

const optionalInt = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().optional(),
);

export const comicFormSchema = z.object({
  editionId: optionalText, // presente apenas em modo de edição
  userComicId: optionalText, // presente apenas em modo de edição

  title: z.string().trim().min(1, "Informe o título"),
  series: optionalText,
  issue: optionalText,
  volume: optionalText,
  author: optionalText,
  artist: optionalText,
  publisher: optionalText,
  year: optionalInt,
  pages: optionalInt,
  format: z.enum(COMIC_FORMATS).default("OTHER"),
  tags: optionalText, // separadas por vírgula
  status: z.enum(COLLECTION_STATUSES).default("WANTS"),
  rating: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(10).multipleOf(0.5).optional(),
  ),
  synopsis: optionalText,
  coverImageUrl: optionalText,
  coverSource: z.enum(["UPLOAD", "EXTERNAL_URL"]).optional(),
});

export type ComicFormValues = z.infer<typeof comicFormSchema>;
