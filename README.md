# GibiTrack

Catalogue, controle a leitura e avalie sua coleção de HQs. Ver o raciocínio de
arquitetura completo em [`design_handoff_gibitrack/`](design_handoff_gibitrack)
(design visual) e no histórico de decisões do projeto — resumo rápido abaixo.

## Stack

- **Next.js 16** (App Router, Server Actions, Server Components)
- **Prisma 7** + **PostgreSQL** (driver adapter `@prisma/adapter-pg`)
- **NextAuth v5** (Credentials + Prisma Adapter) para login por email/senha
- CSS próprio (design system "Broadsheet" do handoff) — sem Tailwind

## Modelo de dados (resumo)

- `Series` (obra) e `Edition` (edição/volume catalogado) são entidades
  separadas — várias edições podem apontar para a mesma série, sem duplicar
  metadados.
- `UserComic` é a "linha da coleção pessoal": liga usuário + edição, com
  status (`WANTS`/`OWNS`/`OWNS_READ`) e nota opcional (0–10, passo 0.5).
- `ReadingEntry` guarda o histórico de leitura (uma entrada é criada
  automaticamente sempre que o status muda para "Tem e leu", permitindo
  registrar releituras).
- `Publisher`, `Author`, `Tag` são catálogos compartilhados, com um campo
  `externalIds` (JSON) pronto para integração futura com APIs externas de
  HQ (ex.: ComicVine).

Ver [`prisma/schema.prisma`](prisma/schema.prisma) para o schema completo.

## Rodando localmente

Pré-requisitos: Node 20+, pnpm, Docker (para o Postgres local).

```bash
cp .env.example .env      # ajuste se necessário
docker compose up -d      # sobe o Postgres em localhost:5433
pnpm install
pnpm prisma migrate dev   # aplica as migrations
pnpm db:seed              # popula editoras/tags e um usuário de teste
pnpm dev                  # http://localhost:3000
```

Login de teste criado pelo seed: **demo@gibitrack.app** / **gibitrack123**.

### Scripts úteis

- `pnpm db:migrate` — `prisma migrate dev`
- `pnpm db:seed` — `prisma db seed`
- `pnpm db:studio` — abre o Prisma Studio

### Uploads de capa

Capas enviadas por upload ficam em `public/uploads/covers/` (fora do
controle de versão). A troca para um storage externo (S3/R2) é isolada em
[`lib/storage.ts`](lib/storage.ts) — basta implementar a mesma interface
`StorageDriver` com outro driver.

## Fora de escopo nesta entrega

- Integração real com APIs externas de metadados/capas — só a interface
  (`lib/external-comics/types.ts`) está pronta, sem nenhum provedor
  implementado.
- Testes automatizados e CI.
