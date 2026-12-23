# visual-ds proofs

**HEAD**: 0d430d0
**Tree**: dirty - docs/superpowers/plans/2026-07-30-check-in-plan.md
**Result**: 40 pass, 4 fail; mutations 3 killed, 0 not

| Check | Proof | Ran | Passed | Result |
| --- | --- | --- | --- | --- |
| C1 | `npx vitest run tests/unit/marca.test.ts -t "tokens escuro"` | 8 | 8 | pass |
| C2 | `npx vitest run tests/unit/marca.test.ts -t "tokens claro"` | 6 | 6 | pass |
| C3 | `npx vitest run tests/unit/marca.test.ts -t "preenchimento usa brand nos dois temas"` | 1 | 1 | pass |
| C4 | `npx vitest run tests/unit/marca.test.ts -t "contraste"` | 20 | 20 | pass |
| C5 | `npx playwright test tests/e2e/visual.spec.ts -g "titulo em archivo"` | 1 | - | pass |
| C6 | `npx playwright test tests/e2e/visual.spec.ts -g "titulo longo a 320"` | 4 | - | pass |
| C7 | `npx playwright test tests/e2e/visual.spec.ts -g "titulo digitado"` | 1 | - | pass |
| C8 | `npx vitest run tests/unit/marca.test.ts -t "licenca da fonte"` | 1 | 1 | pass |
| C9 | `npx vitest run tests/unit/marca.test.ts -t "sem cor antiga"` | 12 | 12 | pass |
| C10 | `npx playwright test tests/e2e/visual.spec.ts -g "toque de 44"` | 5 | - | pass |
| C11 | `npx playwright test tests/e2e/visual.spec.ts -g "sem rolagem horizontal"` | 4 | - | pass |
| C12 | `npx playwright test tests/e2e/visual.spec.ts -g "anel de foco"` | 4 | - | pass |
| C13 | `npx vitest run tests/unit/ministryColor.test.ts -t "cor do ministerio"` | 7 | 7 | pass |
| C14 | `browser - reach the state, save captures/inicio.running.png` | - | - | **diverges** (screens.md) |
| C15 | `browser - reach the state, save captures/inicio-claro.running.png` | - | - | **diverges** (screens.md) |
| C16 | `npx vitest run tests/unit/time.test.ts -t "partes da data"` | 2 | 2 | pass |
| C17 | `npx playwright test tests/e2e/visual.spec.ts -g "conteudo do card"` | 1 | - | pass |
| C18 | `npx playwright test tests/e2e/visual.spec.ts -g "mesmo card nos quatro grupos"` | 1 | - | pass |
| C19 | `npx playwright test tests/e2e/interacao.spec.ts -g "pendencias visiveis e confirmaveis"` | 1 | - | pass |
| C20 | `npx playwright test tests/e2e/visual.spec.ts -g "recusar pede confirmacao"` | 1 | - | pass |
| C21 | `npx playwright test tests/e2e/marca.spec.ts -g "check-in com cor"` | 1 | - | pass |
| C22 | `npx playwright test tests/e2e/ajustes.spec.ts -g "ver escala abre a data"` | 1 | - | pass |
| C23 | `npx playwright test tests/e2e/ajustes.spec.ts -g "lider botao musicas"` | 1 | - | pass |
| C24 | `npx playwright test tests/e2e/ajustes.spec.ts -g "botao ver escala"` | 1 | - | pass |
| C25 | `npx playwright test tests/e2e/visual.spec.ts -g "pedir e cancelar troca"` | 1 | - | pass |
| C26 | `npx playwright test tests/e2e/visual.spec.ts -g "nome longo no card"` | 1 | - | pass |
| C27 | `browser - reach the state, save captures/escalas.running.png` | - | - | **diverges** (screens.md) |
| C28 | `npx playwright test tests/e2e/visual.spec.ts -g "hora no card da data"` | 1 | - | pass |
| C28 | `npx vitest run tests/unit/listMonthOccurrences.test.ts -t "ministerio e nome separados"` | 1 | 1 | pass |
| C29 | `npx playwright test tests/e2e/visual.spec.ts -g "copiar para whatsapp"` | 1 | - | pass |
| C30 | `npx playwright test tests/e2e/visual.spec.ts -g "vaga, menu e dia"` | 1 | - | pass |
| C31 | `browser - reach the state, save captures/visao-geral.running.png` | - | - | **diverges** (screens.md) |
| C32 | `npx playwright test tests/e2e/textos.spec.ts -g "textos mantidos"` | 19 | - | pass |
| C33 | `walk - open Vagas, Panorama, Agenda, Avisos, Repertório, Aniversariantes, Gestão, Ministérios, Pessoas, Solici` | - | - | pass (Walked) |
| C34 | `browser - reach the state, save captures/login.running.png` | - | - | pass |
| C35 | `npx playwright test tests/e2e/visual.spec.ts -g "login"` | 4 | - | pass |
| C36 | `npx playwright test tests/e2e/visual.spec.ts -g "luz so no login e no inicio"` | 2 | - | pass |
| C37 | `npx playwright test tests/e2e/marca.spec.ts -g "marca no menu"` | 2 | - | pass |
| C38 | `npx playwright test tests/e2e/visual.spec.ts -g "icone do app"` | 1 | - | pass |
| C39 | `npx vitest run tests/unit/marca.test.ts -t "preto fora do app"` | 1 | 1 | pass |
| C39 | `npx vitest run tests/unit/marca.test.ts -t "sem simbolo antigo"` | 1 | 1 | pass |
| C39 | `npx playwright test tests/e2e/marca.spec.ts -g "botao de tema|padrao escuro"` | 4 | - | pass |
| Build | `npm run typecheck` | - | - | pass |
| Build | `npm run lint` | - | - | pass |

## Mutations

| Mutation | Location | Killed |
| --- | --- | --- |
| C20: cancelar o dialogo tambem recusa a escala | `app\(app)\PendingConfirmationsCard.tsx:28` | yes |
| C29: texto do WhatsApp sem o ministerio | `app\(app)\escalas\OccurrenceRow.tsx:369` | yes |
| C26: card deixa de quebrar palavra longa | `app\(app)\EscalaCard.tsx:32` | yes |
