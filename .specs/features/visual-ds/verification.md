# Visual do app a partir do Design System verification

**Verdict**: FAIL
**Mutations**: 3 - probed C20, C26, C29
**Proofs**: `proofs.md` at 179003a
**Verifier**: independent sub-agent (author != verifier)

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| O anel de foco sai cortado nos filtros em pílula, e C12 passa mesmo assim (AC 11) | Em `/admin/visao-geral` a 320 px, "7 dias" perde o topo e o lado esquerdo do anel, e "30 dias" perde o topo. "Todas", em `/repertorio`, também perde os dois. A faixa rolável recorta: `app/(app)/admin/visao-geral/page.tsx:59`, `app/(app)/repertorio/SongList.tsx:135`; `app/(app)/escalas/panorama/page.tsx:73` tem a mesma classe. No menu da data, o `overflow-hidden` de `app/(app)/escalas/OccurrenceMenu.tsx:38` corta os lados, e "Copiar p/ WhatsApp" fica só com a linha de baixo. O teste (`tests/e2e/visual.spec.ts:203`) lê o estilo calculado, só em `/` e `/perfil` | Dar folga à faixa (padding com margem negativa) ou usar anel para dentro nesses controles; no teste, incluir filtro e menu e conferir que nenhum ancestral recorta o anel | `8efc92c` - C12, "anel de foco inteiro" |
| O card pode deixar de quebrar palavra longa e nenhum teste falha (AC 19) | Mutação "C26: card deixa de quebrar palavra longa" não foi morta: sem `wrap-anywhere` em `app/(app)/EscalaCard.tsx:32`, C26 continua verde. O nome do teste tem espaços ("Coordenação de projeção e som do templo!", `tests/e2e/visual.spec.ts:307`), então quebra sozinho. O código atual está certo: 40 letras sem espaço couberam a 320 px | Repetir C26 com uma palavra de 40 letras sem espaço | `8efc92c` - C26 com palavra sem espaço, mutação morta |
| A altura de 44 px não tem teste na página da música nem no repertório da data (AC 9) | O critério vale para todo botão e link de ação, e o diff mudou o tamanho deles em `SetlistEditor.tsx:105`, `VersionMeta.tsx:43` e `[id]/page.tsx:23`. C10 não abre essas telas, e `/repertorio` é medido vazio. Medi as três com música, versão e links a 320 px: nada abaixo de 44 px hoje | Incluir em C10 a página da música e o repertório da data com uma música | `8efc92c` - C10, "musica e musicas da escala" |
