"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { comicFormSchema, type ComicFormValues } from "@/lib/validators/comic";
import type { CollectionStatus, CreatorRole } from "@/generated/prisma/enums";

async function requireUserId() {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado.");
  return session.user.id;
}

async function findOrCreateSeries(title: string) {
  const existing = await prisma.series.findFirst({
    where: { title: { equals: title, mode: "insensitive" } },
  });
  if (existing) return existing;
  return prisma.series.create({ data: { title } });
}

async function findOrCreatePublisher(name?: string) {
  if (!name) return null;
  const existing = await prisma.publisher.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
  if (existing) return existing;
  return prisma.publisher.create({ data: { name } });
}

async function setSeriesCreator(seriesId: string, name: string | undefined, role: CreatorRole) {
  await prisma.seriesCreator.deleteMany({ where: { seriesId, role } });
  if (!name) return;

  const existingAuthor = await prisma.author.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
  const author = existingAuthor ?? (await prisma.author.create({ data: { name } }));

  await prisma.seriesCreator.upsert({
    where: { seriesId_authorId_role: { seriesId, authorId: author.id, role } },
    update: {},
    create: { seriesId, authorId: author.id, role },
  });
}

async function syncEditionTags(editionId: string, rawTags: string | undefined) {
  const names = (rawTags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  await prisma.editionTag.deleteMany({ where: { editionId } });

  for (const name of names) {
    const slug = slugify(name);
    if (!slug) continue;
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    await prisma.editionTag.upsert({
      where: { editionId_tagId: { editionId, tagId: tag.id } },
      update: {},
      create: { editionId, tagId: tag.id },
    });
  }
}

export type ComicFormState = { error: string } | null;

export async function upsertComicAction(
  _prevState: ComicFormState,
  formData: FormData,
): Promise<ComicFormState> {
  const userId = await requireUserId();

  const raw = Object.fromEntries(formData.entries());
  const parsed = comicFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Confira os campos: título é obrigatório, e nota/ano/páginas precisam ser números válidos." };
  }

  const values: ComicFormValues = parsed.data;
  const seriesTitle = values.series?.trim() || values.title;

  const series = await findOrCreateSeries(seriesTitle);
  await setSeriesCreator(series.id, values.author, "WRITER");
  await setSeriesCreator(series.id, values.artist, "ARTIST");
  const publisher = await findOrCreatePublisher(values.publisher);

  const editionData = {
    seriesId: series.id,
    title: values.title,
    number: values.issue ?? null,
    volume: values.volume ?? null,
    year: values.year ?? null,
    pageCount: values.pages ?? null,
    format: values.format,
    synopsis: values.synopsis ?? null,
    publisherId: publisher?.id ?? null,
    ...(values.coverImageUrl
      ? { coverImageUrl: values.coverImageUrl, coverSource: values.coverSource ?? "EXTERNAL_URL" }
      : {}),
  };

  const edition = values.editionId
    ? await prisma.edition.update({ where: { id: values.editionId }, data: editionData })
    : await prisma.edition.create({ data: editionData });

  await syncEditionTags(edition.id, values.tags);

  const previousStatus = values.userComicId
    ? (await prisma.userComic.findUnique({ where: { id: values.userComicId } }))?.status
    : undefined;

  const userComic = await prisma.userComic.upsert({
    where: { userId_editionId: { userId, editionId: edition.id } },
    update: { status: values.status, rating: values.rating ?? null },
    create: {
      userId,
      editionId: edition.id,
      status: values.status,
      rating: values.rating ?? null,
    },
  });

  if (values.status === "OWNS_READ" && previousStatus !== "OWNS_READ") {
    await prisma.readingEntry.create({ data: { userComicId: userComic.id } });
  }

  revalidatePath("/");
  revalidatePath(`/hq/${edition.id}`);
  redirect(`/hq/${edition.id}`);
}

export async function deleteComicAction(userComicId: string) {
  const userId = await requireUserId();
  const current = await prisma.userComic.findUnique({ where: { id: userComicId } });
  if (!current || current.userId !== userId) throw new Error("Item não encontrado.");

  await prisma.userComic.delete({ where: { id: userComicId } });
  revalidatePath("/");
  redirect("/");
}

export async function setStatusAction(userComicId: string, status: CollectionStatus) {
  const userId = await requireUserId();
  const current = await prisma.userComic.findUnique({ where: { id: userComicId } });
  if (!current || current.userId !== userId) throw new Error("Item não encontrado.");

  await prisma.userComic.update({ where: { id: userComicId }, data: { status } });

  if (status === "OWNS_READ" && current.status !== "OWNS_READ") {
    await prisma.readingEntry.create({ data: { userComicId } });
  }

  revalidatePath("/");
  revalidatePath(`/hq/${current.editionId}`);
}

export async function addReadingEntryAction(userComicId: string, formData: FormData) {
  const userId = await requireUserId();
  const current = await prisma.userComic.findUnique({ where: { id: userComicId } });
  if (!current || current.userId !== userId) throw new Error("Item não encontrado.");

  const rawDate = formData.get("readAt");
  const readAt = typeof rawDate === "string" && rawDate ? new Date(`${rawDate}T12:00:00`) : new Date();

  await prisma.readingEntry.create({ data: { userComicId, readAt } });

  if (current.status !== "OWNS_READ") {
    await prisma.userComic.update({ where: { id: userComicId }, data: { status: "OWNS_READ" } });
  }

  revalidatePath(`/hq/${current.editionId}`);
  revalidatePath("/");
}

export async function deleteReadingEntryAction(readingEntryId: string) {
  const userId = await requireUserId();
  const entry = await prisma.readingEntry.findUnique({
    where: { id: readingEntryId },
    include: { userComic: true },
  });
  if (!entry || entry.userComic.userId !== userId) throw new Error("Entrada não encontrada.");

  await prisma.readingEntry.delete({ where: { id: readingEntryId } });
  revalidatePath(`/hq/${entry.userComic.editionId}`);
}
