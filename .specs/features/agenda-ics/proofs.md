# agenda-ics proofs

**HEAD**: f4eb8c1
**Tree**: dirty - docs/superpowers/plans/2026-07-30-check-in-plan.md
**Result**: 30 pass, 1 fail; mutations 3 killed, 0 not

| Check | Proof | Ran | Passed | Result |
| --- | --- | --- | --- | --- |
| C1 | `npx playwright test tests/e2e/agenda.spec.ts -g "feed sem cookie"` | 1 | - | pass |
| C2 | `npx vitest run tests/unit/getMySchedule.test.ts -t "corte em 00:00 de hoje"` | 1 | 1 | pass |
| C3 | `npx vitest run tests/unit/calendarFeed.test.ts -t "um evento por alocacao"` | 1 | 1 | pass |
| C4 | `npx vitest run tests/unit/calendarFeed.test.ts -t "titulo inicio e fim"` | 1 | 1 | pass |
| C5 | `npx vitest run tests/unit/getMySchedule.test.ts -t "duracao da escala"` | 1 | 1 | pass |
| C6 | `npx vitest run tests/unit/calendarFeed.test.ts -t "pendente e confirmada"` | 1 | 1 | pass |
| C7 | `npx vitest run tests/unit/agendaRoute.test.ts -t "endereco da igreja"` | 1 | 1 | pass |
| C8 | `npx vitest run tests/unit/agendaRoute.test.ts -t "sem escala"` | 1 | 1 | pass |
| C9 | `npx vitest run tests/unit/calendarFeed.test.ts -t "escapa texto"` | 1 | 1 | pass |
| C10 | `npx vitest run tests/unit/calendarFeed.test.ts -t "dobra linhas"` | 1 | 1 | pass |
| C11 | `npx vitest run tests/unit/calendarFeed.test.ts -t "atualizacao a cada hora"` | 1 | 1 | pass |
| C12 | `npx playwright test tests/e2e/agenda.spec.ts -g "mesmo evento atualiza"` | 1 | - | pass |
| C13 | `npx playwright test tests/e2e/agenda.spec.ts -g "troca muda de feed"` | 1 | - | pass |
| C14 | `npx playwright test tests/e2e/agenda.spec.ts -g "evento some"` | 1 | - | pass |
| C15 | `npx vitest run tests/unit/agendaRoute.test.ts -t "falha do banco"` | 1 | 1 | pass |
| C16 | `npx vitest run tests/unit/calendarLinks.test.ts -t "tres links"` | 1 | 1 | pass |
| C17 | `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no computador"` | 1 | - | pass |
| C18 | `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no iPhone"` | 1 | - | pass |
| C19 | `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no Android"` | 1 | - | pass |
| C20 | `npx playwright test tests/e2e/agenda.spec.ts -g "copiar link"` | 1 | - | pass |
| C21 | `npx vitest run tests/unit/agendaRoute.test.ts -t "token invalido"` | 1 | 1 | pass |
| C22 | `npx playwright test tests/e2e/agenda.spec.ts -g "token omitido"` | 1 | - | pass |
| C22 | `npx vitest run tests/unit/prismaOmit.test.ts -t "client do app omite"` | 1 | 1 | pass |
| C23 | `npx playwright test tests/e2e/agenda.spec.ts -g "gerar novo link"` | count unknown | - | **fail** |
| C24 | `npx playwright test tests/e2e/agenda.spec.ts -g "troca do link falha"` | 2 | - | pass |
| C25 | `npx vitest run tests/unit/regenerateCalendarLink.test.ts -t "troca so o proprio link"` | 2 | 2 | pass |
| C26 | `npx playwright test tests/e2e/agenda.spec.ts -g "um token por pessoa"` | 1 | - | pass |
| C27 | `npx vitest run tests/unit/middlewareMatcher.test.ts -t "feed fora do middleware"` | 1 | 1 | pass |
| C28 | `npx playwright test tests/e2e/agenda.spec.ts -g "troca do link falha no banco"` | 1 | - | pass |
| Build | `npm run typecheck` | - | - | pass |
| Build | `npm run lint` | - | - | pass |

## Mutations

| Mutation | Location | Killed |
| --- | --- | --- |
| C21: token com sobra no fim passa a ser aceito como formato valido | `src\modules\identity\services\calendarLink.ts:5` | yes |
| C23: Cancelar tambem troca o link | `app\(app)\perfil\CalendarSection.tsx:53` | yes |
| C24: erro devolvido pela action aparece como sucesso | `app\(app)\perfil\CalendarSection.tsx:58` | yes |
