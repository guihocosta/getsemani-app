# Escalas na agenda checks

Mutations: 3
Build: `npm run typecheck`; `npm run lint`
Plan: `.specs/features/agenda-ics/plan.md`

28 checks in 4 slices · 3 one-way doors · 3 open, of which 0 block the build (blocks go-live)

## Checks

### S1 - o link devolve as escalas da pessoa

**C1** - [x] `GET /api/agenda/<token>.ics` sem cookie, contra o banco local, responde 200, `Content-Type: text/calendar; charset=utf-8`, `Cache-Control: private, no-store`, `X-WR-CALNAME:Escalas Getsêmani` e, para Vera Voluntaria, 4 `VEVENT` "Recepção · Porta" (18/10, 25/10, 01/11 e 08/11) (AC 1, AC 2)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "feed sem cookie"`

**C2** - [x] às 23:00 de 2026-10-15 em São Paulo, `getMySchedule(userId)` sem `from` consulta só alocações do `userId`, data `ACTIVE`, `published: true` e `date >= 2026-10-15T03:00:00Z` (00:00 local): culto de hoje às 09:00 entra, o de ontem às 23:59 fica fora (AC 2)
Proof: `npx vitest run tests/unit/getMySchedule.test.ts -t "corte em 00:00 de hoje"`

**C3** - [x] duas alocações no mesmo culto ("Bateria" e "Vocal") geram exatamente 2 `VEVENT`, com 2 UIDs diferentes (AC 2)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "um evento por alocacao"`

**C4** - [x] culto de domingo 2026-10-18 às 19:00 em São Paulo com 120 min gera `SUMMARY:Louvor · Bateria`, `DTSTART:20261018T220000Z` e `DTEND:20261019T000000Z`; com 90 min, `DTEND:20261018T233000Z` (AC 3)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "titulo inicio e fim"`

**C5** - [x] `getMySchedule` devolve `durationMin` da escala da ocorrência (90 → 90) (AC 3)
Proof: `npx vitest run tests/unit/getMySchedule.test.ts -t "duracao da escala"`

**C6** - [x] `PENDING` gera `SUMMARY:Louvor · Bateria (a confirmar)` e `STATUS:TENTATIVE`; `CONFIRMED` gera `SUMMARY:Louvor · Bateria` e `STATUS:CONFIRMED` (AC 4)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "pendente e confirmada"`

**C7** - [x] a rota com `CHURCH_ADDRESS` "Rua Antônio Nobre Filho, 155 - Bairro Jabour, Vitória/ES" gera `LOCATION:Rua Antônio Nobre Filho\, 155 - Bairro Jabour\, Vitória/ES`; com a variável ausente, vazia ou só espaços, não há linha `LOCATION` (AC 5)
Proof: `npx vitest run tests/unit/agendaRoute.test.ts -t "endereco da igreja"`

**C8** - [x] pessoa sem escala recebe 200 com `BEGIN:VCALENDAR` e `END:VCALENDAR` e nenhum `BEGIN:VEVENT` (AC 6)
Proof: `npx vitest run tests/unit/agendaRoute.test.ts -t "sem escala"`

**C9** - [x] ministério "Som; Luz, Vídeo" sai como `Som\; Luz\, Vídeo`; barra invertida sai `\\`; quebra de linha sai `\n` literal (AC 7)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "escapa texto"`

**C10** - [x] com nome de 200 caracteres acentuados, toda linha termina em CRLF, nenhuma passa de 75 bytes em UTF-8, nenhuma contém caractere partido, e desdobrar devolve o nome idêntico (AC 7)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "dobra linhas"`

**C11** - [x] o calendário contém `REFRESH-INTERVAL;VALUE=DURATION:PT1H` e `X-PUBLISHED-TTL:PT1H` (AC 8)
Proof: `npx vitest run tests/unit/calendarFeed.test.ts -t "atualizacao a cada hora"`

### S2 - mudanças acompanham o app

**C12** - [x] contra o banco local, uma alocação de 19:00 passada para 18:00 e confirmada mantém `UID:<allocationId>@getsemani-app`, aparece uma vez só, com o `DTSTART` novo e sem "(a confirmar)" (AC 9, door 2)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "mesmo evento atualiza"`

**C13** - [x] contra o banco local, com a troca `OPEN` o evento segue no feed de quem pediu; reatribuída a alocação, some do feed de quem saiu e aparece no de quem assumiu (AC 10)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "troca muda de feed"`

**C14** - [x] contra o banco local, o evento some do feed em cada caso: data `CANCELLED`, data `published: false`, alocação apagada (recusa ou remoção) (AC 11)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "evento some"`

**C15** - [x] com o banco falhando na busca do token ou na busca das escalas, a rota responde 500, sem `VCALENDAR` no corpo, e o log não contém o token mesmo quando a mensagem do erro o traz (AC 12, AC 19)
Proof: `npx vitest run tests/unit/agendaRoute.test.ts -t "falha do banco"`

### S3 - adicionar pelo Perfil

**C16** - [x] `calendarLinks("https://app.exemplo", token)` devolve `https://app.exemplo/api/agenda/<token>.ics`, `webcal://app.exemplo/api/agenda/<token>.ics` e `https://calendar.google.com/calendar/r?cid=webcal%3A%2F%2Fapp.exemplo%2Fapi%2Fagenda%2F<token>.ics` (AC 14, door 2)
Proof: `npx vitest run tests/unit/calendarLinks.test.ts -t "tres links"`

**C17** - [x] no computador, a seção "Escalas na sua agenda" mostra o aviso "O Google pode levar até 24 h para mostrar mudanças. O aviso no app chega na hora."; "Adicionar ao Google Agenda" abre outra aba no link do Google da pessoa, e "Adicionar a outro app de agenda" aponta para o link webcal (AC 13, AC 14)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no computador"`

**C18** - [x] com user agent de iPhone, a seção mostra "Adicionar à agenda do iPhone" apontando para o link webcal e o texto "Usa Google Agenda? Abra o Perfil no computador e adicione por lá. Depois aparece no celular.", sem o botão do Google (AC 15)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no iPhone"`

**C19** - [x] com user agent de Android, a seção mostra "Abra o Perfil no computador e toque em Adicionar ao Google Agenda. Depois as escalas aparecem no celular." e "Copiar link", sem nenhum link de adicionar (AC 16)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "perfil no Android"`

**C20** - [x] "Copiar link" põe o link https da pessoa na área de transferência e mostra "Link copiado"; com a cópia negada, mostra "Não deu para copiar. Selecione o link." e um campo com o link (AC 17)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "copiar link"`

### S4 - o link é secreto e pode ser trocado

**C21** - [x] token malformado ("abc"), nome sem `.ics` e uuid desconhecido respondem 404 com o mesmo corpo; malformado não chega ao banco (AC 18)
Proof: `npx vitest run tests/unit/agendaRoute.test.ts -t "token invalido"`

**C22** - [x] com as opções do client do app, `allocation.findFirst({ include: { user: true } })` e `user.findFirst()` no banco local devolvem a pessoa sem a chave `calendarToken`, e `src/lib/prisma.ts` cria o client com essas opções (AC 19, door 3)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "token omitido"`
Proof: `npx vitest run tests/unit/prismaOmit.test.ts -t "client do app omite"`

**C23** - [x] "Gerar novo link" abre "Gerar novo link?" com "O link atual para de funcionar. Remova a agenda antiga e adicione de novo com o link novo."; "Cancelar" mantém o link em 200; "Gerar" faz o antigo responder 404 com o mesmo corpo de token desconhecido, o botão apontar para um link novo que responde 200, e a seção mostrar "Link novo gerado. Adicione de novo na sua agenda." (AC 18, AC 20, AC 21)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "gerar novo link"`

**C24** - [x] com o pedido da troca falhando na rede, a seção mostra "Não deu para completar agora. Tente de novo." e o link atual segue em 200 (AC 22)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "troca do link falha"`

**C25** - [x] `regenerateCalendarLinkAction` não aceita parâmetro (`length` 0), atualiza só `where: { id: <usuário da sessão> }` com um uuid diferente do anterior, devolve `{ ok: true }` sem o token; erro do banco vira `{ ok: false, code: "UNKNOWN" }`; redirect de sessão ausente é relançado (AC 22, AC 23)
Proof: `npx vitest run tests/unit/regenerateCalendarLink.test.ts -t "troca so o proprio link"`

**C26** - [x] a migração, aplicada no banco local, deixa cada pessoa com um `calendarToken` não nulo e distinto, e recusa um token repetido com `P2002` (door 1)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "um token por pessoa"`

**C27** - [x] o matcher do middleware não casa com `/api/agenda/x.ics` nem `/api/cron/reminders` e casa com `/perfil` e `/api/push/test` (AC 1)
Proof: `npx vitest run tests/unit/middlewareMatcher.test.ts -t "feed fora do middleware"`

**C28** - [x] com o banco recusando a escrita, a action responde `{ ok: false }` e a seção mostra "Não deu para completar agora. Tente de novo."; o token e o link atual (200) continuam (AC 22)
Proof: `npx playwright test tests/e2e/agenda.spec.ts -g "troca do link falha no banco"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| `GET /api/agenda/<token>.ics` statuses (3) | `200` C1 · `404` C21 C23 · `500` C15 | - |
| `regenerateCalendarLinkAction` statuses (2) | `200` C23 C25 · `303` C25 | - |
| portas (3) | door 1 C26 · door 2 C12 C16 · door 3 C22 | - |
| AC 2 examples (6) | hoje 09:00 lido às 23:00 C2 · ontem C2 · cancelada C14 · rascunho C14 · duas funções C3 · outra pessoa C2 C13 | - |
| AC 3 example (1) | 19:00 com 120 min C4 | - |
| status da alocação (2) | `PENDING` C6 · `CONFIRMED` C6 | - |
| `CHURCH_ADDRESS` (3) | definida C7 · ausente C7 · vazia C7 | - |
| texto RFC 5545 (6) | CRLF C10 · 75 bytes C10 · `;` C9 · `,` C9 · `\` C9 · quebra de linha C9 | - |
| saída do evento (4) | cancelada C14 · rascunho C14 · recusa ou remoção C14 · troca assumida C13 | - |
| aparelhos (3) | computador C17 · iPhone C18 · Android C19 | - |
| controles (5) | "Adicionar ao Google Agenda" C17 · "Adicionar a outro app de agenda" C17 · "Adicionar à agenda do iPhone" C18 · "Copiar link" C20 · "Gerar novo link" C23 | - |
| falha da troca (2) | rede C24 · banco C28 | - |
| token sem dono (3) | malformado C21 · desconhecido C21 · trocado C23 | - |
| entidade `User` (1) | `calendarToken` C26 | - |

## Swept

- validation: C21, C9
- failure modes: C15, C24, C28
- idempotency: C12 - ler o feed duas vezes dá os mesmos UIDs
- authorization: C21, C22, C25
- concurrency: C26 - o unique do banco segura token repetido; duas trocas simultâneas: vale a última, e as duas são da mesma pessoa
- data lifecycle: C26 (preenchimento), C14; apagar o `User` leva o token junto
- dependency failure: C15
- state transitions: C6, C13, C14
- observability: C15 - falha logada com ref e sem o token

## Handoff

- **Settled mid-build:** endereço da igreja, em 2026-12-21: "Rua Antônio Nobre Filho, 155 - Bairro Jabour, Vitória/ES"; AC 19: "Limitar ao log do app (Recomendado)"; `CLAUDE.md`: "Corrigir a linha (Recomendado)"
- **Dispatched:** Verifier em `b1e4875`, returned: FAIL, 6 achados de prova e texto, nenhum de comportamento (sem screens: nenhum critério cita captura)
- **Boundary:** C1-C27 fechados: unidade em `e5e8025`, e2e em `b1e4875`; C28 em `f4eb8c1`; o resultado das provas é o de `proofs.md`
- **Walked:** Vera Voluntaria (voluntária), Perfil → "Escalas na sua agenda": computador 1280 px claro e escuro, iPhone 390 px escuro, Android 390 px claro e 320 px escuro; botões certos por aparelho, sem rolagem lateral; em 320 px, "Copiar link" negado mostra o campo, "Gerar novo link" abre a confirmação e termina em "Link novo gerado. Adicione de novo na sua agenda."
- **Abandoned:** none
