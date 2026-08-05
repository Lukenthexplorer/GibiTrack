# Handoff: GibiTrack — App de organização de HQs

## Overview
GibiTrack é um app para catalogar uma coleção pessoal de HQs: biblioteca visual com capas em destaque, status de posse/leitura, nota opcional, busca/filtros, tela de detalhes e formulário de cadastro/edição. Visual "acervo de jornal" (design system Broadsheet: serifada, newsprint, cyan/magenta como spot color).

## About the Design Files
Os arquivos deste pacote (`GibiTrack.dc.html`) são **referências de design em HTML** — um protótipo navegável mostrando aparência e comportamento pretendidos, não é código de produção para copiar direto. A tarefa é **recriar este design no ambiente/stack real do projeto** (React, Vue, Swift, etc., conforme o que já existe no seu app) usando os padrões e bibliotecas já estabelecidos no seu código. Se não houver stack definida ainda, escolher o framework mais adequado ao projeto.

`GibiTrack.dc.html` é um "Design Component" (formato interno da ferramenta que o gerou) — abre direto no navegador para visualização/click-through, mas sua sintaxe (`<sc-if>`, `{{ }}`, `<x-import>`) é específica dessa ferramenta e **não deve ser copiada literalmente**; leia-a como pseudo-código de estrutura e lógica.

## Fidelity
**Alta fidelidade (hifi)**: cores, tipografia, espaçamentos e interações finais. Recriar pixel-a-pixel usando os componentes/tokens do seu design system (ou os do Broadsheet, se for adotá-lo como está).

## Screens / Views

### 1. Home (biblioteca)
- **Propósito**: ver e filtrar toda a coleção; ponto de entrada.
- **Layout**: nav fixa no topo (`.nav`) com marca "GibiTrack" (clicável → home), campo de busca central (max-width 320px), botão primário "+ Adicionar HQ" à direita. Corpo em coluna única, max-width 1400px, padding lateral `clamp(20px,5vw,64px)`, padding vertical `var(--space-8)`.
- **Cabeçalho**: kicker uppercase "Seu acervo" (13px, letter-spacing .08em) + H1 "Sua coleção de HQs" (`clamp(32px,4vw,48px)`, Source Serif 4 600).
- **Faixa de estatísticas**: entre duas regras horizontais (2px sólida + 1px, only furniture element allowed by the design system), grid `auto-fit minmax(170px,1fr)` com 4 linhas "rótulo ⋯⋯⋯ valor" (linha pontilhada entre label e número, número em Source Serif 600 20px): Total de HQs, Tenho e li, Na lista de desejos, Nota média.
- **Barra de filtros**: `flex-wrap`, gap `var(--space-3)`. Segmented control (`.seg`) de Status: Todas/Tem/Deseja/Tem e leu. Três `<select>` (Série, Editora, Autor — populados dinamicamente com valores únicos da coleção + opção "Todas"). Um `<select>` de ordenação (Título/Nota/Ano) alinhado à direita (`margin-left:auto`).
- **Grid de cards**: `grid-template-columns: repeat(auto-fill, minmax(180px,1fr))`, gap `var(--space-6)`.
- **Card de HQ** (não usa `.card` padrão — construção própria sobre `--color-surface`, `--radius-md`, `--shadow-sm`, hover `--shadow-md` + `translateY(-4px)`):
  - Capa: `aspect-ratio: 2/3`, imagem com classe `.halftone` (dot-screen do design system).
  - Selo de status sobreposto, canto superior-esquerdo: `.tag` — Deseja=`.tag-outline`, Tem=`.tag-neutral`, Tem e leu=`.tag-accent`.
  - Nota (se existir), pílula no canto superior-direito: fundo `--color-bg`, texto `--color-accent-700`, Source Serif 600 12px, ex. "9.0".
  - Abaixo da capa: título (`.card-title`), "Série · #edição" (`.card-meta`), editora (11px, texto 55% opacidade), e se houver nota, barra fina 3px (`--color-neutral-300` de fundo, preenchimento `--color-accent` proporcional a nota×10%).
  - Clique no card inteiro → tela de Detalhes.

### 2. Detalhes da HQ
- **Layout**: botão "← Voltar" (`.btn-ghost`) no topo. Grid de 2 colunas: capa (`minmax(240px,320px)`, aspect 2/3, `.halftone`, `--shadow-md`) + coluna de conteúdo.
- **Conteúdo**: selo de status (`.tag`), H1 título (`clamp(28px,3vw,40px)`), "Série · edição #N" (16px, texto 70%). Nota grande: número Source Serif 600 36px em `--color-accent-700` + "/ 10" — ou texto "Sem nota ainda" se não houver.
- **Trocar status**: segmented control (`.seg`) com as 3 opções, edita o status do item ao vivo.
- **Sinopse**: parágrafo 15px, max-width 62ch.
- **Ficha técnica**: bloco com borda superior/inferior 1px (`--color-divider`), linhas "rótulo ⋯⋯⋯ valor" (mesmo padrão pontilhado do header) para Autor, Arte, Editora, Ano, Páginas.
- **Ações**: "Editar" (`.btn-secondary`) e "Excluir HQ" (`.btn-ghost`, cor `--color-accent-2-700` — segunda cor do sistema, reservada para a ação destrutiva).

### 3. Formulário de adicionar/editar HQ
- **Layout**: botão "← Cancelar" no topo, H1 "Adicionar nova HQ" ou "Editar HQ". Grid 2 colunas: upload de capa (260px, aspect 2/3, drop-zone) + campos.
- **Campos** (`.field` + `.input`): Título + Nº da edição (2fr/1fr), Série, Autor (roteiro) + Arte (1fr/1fr), Editora + Ano + Páginas (1fr/1fr/1fr), Status (segmented control Tem/Deseja/Tem e leu), Nota opcional (number, 0–10, step .5, largura 180px), Sinopse (`textarea`).
- **Ações**: "Salvar HQ" (`.btn-primary`, submit), "Cancelar" (`.btn-secondary`), e em modo edição, "Excluir HQ" (`.btn-ghost`, cor accent-2, alinhado à direita via `margin-left:auto`).

### Estados especiais (dentro da Home)
- **Vazio (primeira vez)**: título "Sua estante ainda está vazia" + subtítulo + botão primário "+ Adicionar primeira HQ".
- **Vazio por filtro**: "Nenhuma HQ encontrada" + botão secundário "Limpar filtros".
- **Carregando**: grid de 6 esqueletos (capa + 2 linhas), fundo `--color-neutral-300`, animação `gt-pulse` (opacity 0.55↔1, 1.4s ease-in-out infinite).
- **Erro**: título + mensagem + botão primário "Tentar novamente".
- No protótipo há um seletor fixo no canto inferior-esquerdo ("Ver estado") só para alternar entre esses estados em demonstração — **não faz parte do produto final**, remover na implementação real (ou substituir por lógica real de fetch/erro).

## Interactions & Behavior
- Clique no card → navega para Detalhes (sem reload de página, é troca de "tela" via estado local).
- Segmented controls e selects atualizam estado local instantaneamente (filtros, status).
- Salvar formulário: valida que "Título" não está vazio; ao salvar, some novo item à coleção (modo add) ou atualiza o existente (modo edit), navega para Detalhes do item salvo.
- Excluir: `confirm()` nativo antes de remover (trocar por modal de confirmação real, usando `.dialog`/`.dialog-backdrop` do design system, em produção).
- Hover em card: eleva sombra + translateY(-4px), transição 0.15s ease.
- Toda navegação faz scroll-to-top.

## State Management
Estado necessário (nomes sugestivos, adaptar à stack real):
- `screen`: 'home' | 'details' | 'form'
- `selectedId`: id da HQ aberta em Detalhes
- `formMode`: 'add' | 'edit', `formData`: objeto do formulário em edição
- `comics`: array da coleção (viria de API/DB real)
- Filtros: `search`, `filterStatus`, `filterSerie`, `filterEditora`, `filterAutor`, `sort`
- Estado de carregamento assíncrono real (loading/error) ao buscar a coleção — no protótipo isso é simulado pelo seletor de demonstração.

Modelo de dado de uma HQ:
```
{ id, title, series, issue (number), author, artist, publisher,
  year (number), pages (number), status: 'tem'|'deseja'|'lido',
  rating: number|null (0–10, passo 0.5), synopsis, coverId/coverImageUrl }
```

## Design Tokens (Broadsheet — ver styles.css anexo para a fonte completa)
- **Cores**: fundo `#f3f2f2`, superfície `#eae9e9`, texto `#201e1d`. Accent (cyan) `#0088b0`, Accent 2 (magenta) `#d6006c`, cada um com rampa 100–900 (ver styles.css). Amarelo de processo `#edbb00` (só tratamentos de impressão, não usar em UI).
- **Tipografia**: Source Serif 4 para heading e body (`--font-heading`, `--font-body`), peso 600 para headings, itálico real para ênfase. Escala: h1 42px / h2 32px / h3 25px / h4 20px / h5 16px / h6 13px uppercase.
- **Espaçamento**: `--space-1..8` = 5/10/15/20/30/40px.
- **Radius**: `--radius-sm` 1px, `--radius-md` 2px, `--radius-lg` 4px.
- **Sombras**: `--shadow-sm/md/lg` (ver styles.css).
- **Componentes prontos usados**: `.nav`, `.btn` (+primary/secondary/ghost), `.tag` (+accent/accent-2/neutral/outline), `.field`/`.input`/`.seg`/`.seg-opt`, `.card` (tokens reaproveitados no card de HQ).

## Assets
- Capas de HQ: placeholders drag-and-drop (`image-slot.js`, anexo) — o usuário final arrasta a própria imagem de capa; sem imagens reais no protótipo.
- Sem ícones (o sistema indica Phosphor duotone para casos futuros, não usado aqui).
- Fonte: Google Fonts "Source Serif 4" (import já no `styles.css`).

## Files
- `GibiTrack.dc.html` — protótipo completo (home, detalhes, formulário, estados).
- `styles.css` — tokens e classes do design system Broadsheet.
- `broadsheet-design-system-readme.md` — guia completo do design system.
- `image-slot.js` — utilitário do protótipo para os placeholders de capa (referência de comportamento, não para copiar direto).
