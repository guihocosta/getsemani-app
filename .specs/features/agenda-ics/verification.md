# Escalas na agenda verification

**Verdict**: FAIL
**Mutations**: 3 - probed C21, C23, C24
**Proofs**: `proofs.md` at b1e4875
**Verifier**: independent sub-agent (author != verifier)

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Se a action devolve erro (banco fora), nenhum teste garante que o Perfil mostra a falha; a tela poderia dizer "Link novo gerado" com o link antigo ainda valendo (AC 22). O código de hoje está certo, falta a prova | mutação `if (!result.ok)` -> `if (!result)` em `app/(app)/perfil/CalendarSection.tsx:58` não morta. `tests/e2e/agenda.spec.ts` "troca do link falha" só aborta o POST e passa pelo `catch`; C25 testa a action, não a tela | caso em que a action responde `{ ok: false }` de verdade e a seção mostra "Não deu para completar agora. Tente de novo.", com o link antigo em 200 | `f4eb8c1` - C28, com o banco recusando a escrita; mutação morta |
| "Malformado" está provado só com "abc" e sem `.ics`; um uuid com sobra no fim poderia chegar à coluna `uuid` e virar 500 em vez de 404 (AC 18). O código de hoje responde 404 | mutação que tira o `$` da regex em `src/modules/identity/services/calendarLink.ts:5` não morta; `tests/unit/agendaRoute.test.ts` "token invalido" | incluir em C21 um uuid com caractere a mais no fim e outro no começo, ambos 404 e sem consulta ao banco | `f4eb8c1` - C21 com sobra no começo e no fim; mutação morta |
| O aviso "O Google pode levar até 24 h..." vale para todo Perfil (AC 13), mas só é conferido no computador | `tests/e2e/agenda.spec.ts` "perfil no iPhone" e "perfil no Android" não procuram o texto (leitura, sem mutação) | conferir o aviso também em C18 e C19 | `f4eb8c1` - C17, C18 e C19 conferem o aviso |
| C9 diz "quebra de linha", mas prova só CRLF e LF; CR sozinho pode deixar de ser escapado sem teste vermelho | mutação extra que tira `\r` da regex em `src/modules/scheduling/domain/calendarFeed.ts:19` não morta; o exemplo de `tests/unit/calendarFeed.test.ts` "escapa texto" é `A\B` + CRLF + `C` + LF + `D` | acrescentar um CR sozinho ao exemplo | `f4eb8c1` - C9 com CR sozinho |
| AC 19 diz que nenhum log registra o token, mas ele está no caminho da URL (door 2) e o log de requisições do servidor grava o caminho. C15 cobre só o log de erro do app | saída do `next dev` no harness: `GET /api/agenda/00000000-0000-4000-8000-0000000000ff.ics 404`; não conferi o log da Vercel | decisão do usuário: limitar o AC 19 aos logs escritos pelo app e registrar que o log da hospedagem guarda o caminho | `f4eb8c1` - AC 19 limitado ao log do app, decisão do usuário; log da hospedagem em Assumptions |
| O `CLAUDE.md` do repo ficou desatualizado: diz que o matcher exclui só `api/cron` e assets | `CLAUDE.md:62` contra `middleware.ts:58` | citar `api/agenda` na linha | `f4eb8c1` - linha corrigida, com ok do usuário |

## Probed without finding

- C23: a mutação que faz "Cancelar" trocar o link foi morta (uma execução). A asserção logo após "Cancelar" não espera nada, então depende de a troca indevida chegar a tempo.
- Mutações extras mortas: duração, UID, dobra, status pendente, pilha no log, `.ics` obrigatório, opção do Android, matcher. Sobreviveram no vitest indicado a ordem do feed e o `Cache-Control`; C1 confere os dois valores no Playwright, onde não injetei essas mutações.
- Exemplos próprios que passaram: nomes de 1 a 399 caracteres (`a`, `ã`, emoji, vírgula) com dobra em 75 e 76 bytes; virada de ano; oito tokens malformados; erro real de conexão do Prisma, sem o token no log; `user` omitido em `select` aninhado, em `membership` e no retorno de `update`; reabrir "Gerar novo link?" depois de "Cancelar" com o relógio do navegador real.
