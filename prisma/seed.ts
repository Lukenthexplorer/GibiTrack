import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const PUBLISHERS = [
  "Panini Comics",
  "Devir",
  "Mythos Editora",
  "Pipoca e Nanquim",
  "Marvel Comics",
  "DC Comics",
];

const TAGS = [
  { name: "Super-herói", slug: "super-heroi" },
  { name: "Mangá", slug: "manga" },
  { name: "Terror", slug: "terror" },
  { name: "Ficção científica", slug: "ficcao-cientifica" },
  { name: "Independente", slug: "independente" },
  { name: "Edição de luxo", slug: "edicao-de-luxo" },
];

async function main() {
  for (const name of PUBLISHERS) {
    await prisma.publisher.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  for (const tag of TAGS) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    });
  }

  const demoEmail = "demo@gibitrack.app";
  const demoPassword = await bcrypt.hash("gibitrack123", 10);
  await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: { email: demoEmail, username: "leitor_demo", passwordHash: demoPassword },
  });

  console.log("Seed concluído. Login de teste: demo@gibitrack.app / gibitrack123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
