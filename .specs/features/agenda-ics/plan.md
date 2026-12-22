# Escalas na agenda do celular e do computador

**Approved**: 2026-12-21 - user: "plano aprovado"

## Problem

Quem serve só vê as próprias escalas abrindo o app. A agenda onde a pessoa organiza o resto da semana (Google, iPhone, Outlook) não sabe que ela está escalada, então o conflito aparece tarde, e quem quer a escala na agenda digita evento por evento e corrige à mão a cada troca, cancelamento ou mudança de horário. A origem não traz números de conflito ou falta; a evidência é o pedido do usuário.

Quando entregar: a pessoa adiciona a agenda uma vez pelo Perfil e, daí em diante, as escalas de hoje em diante aparecem na agenda dela e acompanham o app sozinhas, no ritmo em que cada agenda se atualiza (no Google, em geral de 8 a 24 h).

## Shape

Reaproveita `getMySchedule`, a mesma leitura da tela inicial, que já filtra data ativa, publicada e de hoje em diante (AD-006); o feed não ganha consulta própria. As regras que mudam o resultado (texto do evento, provisório ou confirmado, fim, formato iCalendar, o que cada aparelho vê) ficam em funções puras de `src/modules/scheduling/domain` e `src/lib`, cobertas por vitest; a rota só liga as partes.

1. app de agenda pede `GET /api/agenda/<token>.ics`, sem cookie -> `app/api/agenda/[file]/route.ts` (new) - valida o formato do token
2. `identity` (exists) - acha o dono do token em `User.calendarToken` (door 1); sem dono → 404
3. `scheduling` (exists) - `getMySchedule(userId)` devolve as escalas de hoje em diante, agora também com a duração
4. `scheduling` (exists) - função pura nova monta o texto iCalendar, com um UID por alocação (door 2) e o endereço da igreja vindo do ambiente
5. out: `text/calendar`; o app de agenda cria, atualiza ou tira os eventos na próxima leitura
6. pessoa abre `app/(app)/perfil/page.tsx` (exists) - a seção "Escalas na sua agenda" mostra os botões do aparelho dela
7. pessoa usa "Gerar novo link" -> `app/(app)/perfil/actions.ts` (exists) - `identity` troca o token da própria pessoa; o link antigo passa a cair no 404 da linha 2

```mermaid
sequenceDiagram
    participant G as App de agenda
    participant R as app/api/agenda/[file]/route.ts (new)
    participant I as identity (exists)
    participant S as scheduling (exists)
    participant P as app/(app)/perfil/page.tsx (exists)
    participant A as app/(app)/perfil/actions.ts (exists)
    G->>R: 1. GET /api/agenda/<token>.ics
    R->>I: 2. dono do token?
    I-->>R: 2. userId, ou nada (404)
    R->>S: 3. getMySchedule(userId)
    S-->>R: 4. texto iCalendar
    R-->>G: 5. text/calendar
    P->>G: 6. Adicionar ao Google Agenda / iPhone / outro
    P->>A: 7. Gerar novo link
    A->>I: 7. troca o token da pessoa
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | nada muda de significado |
| stored data | coluna nova em `User`; o próprio `ALTER TABLE` dá um token diferente a cada pessoa que já existe. A migração é commitada e não aplicada (AD-008) |
| readers | `UpcomingItem` ganha a duração; os cards da tela inicial não a mostram e não mudam |
| readers | consultas com `include: { user: true }` (troca, calendário do mês, solicitações) passariam a carregar o token; a omissão global impede (door 3, critério 19) |
| middleware | `api/agenda` sai do matcher, como `api/cron`: o pedido não tem sessão para renovar |

```mermaid
erDiagram
    User ||--o{ Allocation : "escalado em"
    Slot ||--o| Allocation : "ocupada por"
    Occurrence ||--o{ Slot : "tem"
    Schedule ||--o{ Occurrence : "gera"
    Ministry ||--o{ Schedule : "organiza"
```

New: nenhuma entidade ou relação - só a coluna `User.calendarToken`. One-way constraints: `calendarToken` único e não nulo (door 1).

## Surface

| Route | In | Out | Status | Who |
| --- | --- | --- | --- | --- |
| `GET /api/agenda/<token>.ics` | token no caminho | `text/calendar; charset=utf-8` com um `VEVENT` por escala; no erro, texto curto sem calendário | `200`, `404`, `500` | quem tem o link; token errado, antigo ou malformado recebe `404` |
| Server Action `regenerateCalendarLinkAction` | nada | `{ ok: true }` ou `{ ok: false, code, ref }` | `200`; `303` para `/login` sem sessão | a própria pessoa logada, só sobre o próprio link; sem sessão vai para `/login` |

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. token guardado no `User` | `calendarToken String @unique @default(dbgenerated("gen_random_uuid()")) @db.Uuid`; SQL: `ALTER TABLE "User" ADD COLUMN "calendarToken" UUID NOT NULL DEFAULT gen_random_uuid();` e `CREATE UNIQUE INDEX "User_calendarToken_key"` | coluna nula preenchida no primeiro uso: pede um toque a mais para "ativar", porque o navegador bloqueia abrir o Google depois de esperar o servidor. Guardar só o hash: o Perfil não conseguiria mostrar o link de novo |
| 2. endereço do feed e UID, que ficam gravados na agenda das pessoas | link https: `https://<host>/api/agenda/<uuid>.ics`; link webcal: o mesmo com `webcal://`; link do Google: `https://calendar.google.com/calendar/r?cid=<link webcal codificado>`; `UID:<allocationId>@getsemani-app` | UID por data e função: AD-013 deixa a data mudar, e a mudança viraria evento novo em vez de atualizar |
| 3. campo secreto omitido por padrão no Prisma | `new PrismaClient({ omit: { user: { calendarToken: true } } })`; só os serviços do link em `identity` leem o campo, com `select` explícito | cuidar de cada `include: { user: true }`: já houve vazamento da linha `User` inteira ao navegador na matriz de capacitação, e consulta nova esqueceria |

- Nothing else in this change is hard to reverse
- A porta 3 vale além desta feature: vira decisão AD-015 em `.specs/STATE.md` quando o plano for aprovado

## Criteria

### S1: o link devolve as escalas da pessoa (P1)

Qualquer app de agenda lê o link e mostra as escalas certas.

**Acceptance Criteria**

1. WHEN alguém pede `GET /api/agenda/<token>.ics` com token válido, sem cookie, THEN o sistema SHALL responder 200 com `Content-Type: text/calendar; charset=utf-8`, `Cache-Control: private, no-store` e um `VCALENDAR` chamado "Escalas Getsêmani"
2. THE feed SHALL ter exatamente um `VEVENT` por alocação da pessoa em data ativa, publicada e a partir de 00:00 de hoje em `America/Sao_Paulo`
   - culto de hoje às 09:00, lido às 23:00 → aparece; culto de ontem → não aparece; data cancelada ou rascunho → não aparece; duas funções no mesmo culto → dois eventos; escala de outra pessoa → não aparece
3. THE evento SHALL ter `SUMMARY` "<ministério> · <função>", `DTSTART` no instante da ocorrência em UTC e `DTEND` igual ao início mais `durationMin` da escala
   - domingo 19:00 em São Paulo com 120 min → `DTSTART` 22:00Z, `DTEND` 00:00Z do dia seguinte
4. WHILE a alocação está `PENDING` the evento SHALL terminar o `SUMMARY` com " (a confirmar)" e ter `STATUS:TENTATIVE`; WHILE está `CONFIRMED`, SHALL omitir o sufixo e ter `STATUS:CONFIRMED`
5. WHERE `CHURCH_ADDRESS` está definida no ambiente the evento SHALL ter `LOCATION` com esse texto; IF está ausente ou vazia THEN o evento SHALL sair sem `LOCATION`
6. IF a pessoa não tem escala de hoje em diante THEN o sistema SHALL responder 200 com um `VCALENDAR` sem `VEVENT`
7. THE texto SHALL seguir a RFC 5545: linhas com CRLF, dobradas em até 75 bytes sem partir caractere, com `\`, `;`, `,` e quebra de linha escapados em campo de texto
   - ministério "Som; Luz, Vídeo" → `Som\; Luz\, Vídeo`; nome longo com acentos → ao desdobrar, volta idêntico
8. THE calendário SHALL pedir atualização a cada hora, com `REFRESH-INTERVAL;VALUE=DURATION:PT1H` e `X-PUBLISHED-TTL:PT1H`

### S2: mudanças acompanham o app (P1)

O mesmo evento é atualizado; nada se duplica.

**Acceptance Criteria**

9. WHEN a mesma alocação muda de horário ou é confirmada THEN o evento SHALL manter o `UID` `<allocationId>@getsemani-app` e trazer os dados novos na leitura seguinte
   - culto de 19:00 passa para 18:00 → mesmo UID, `DTSTART` novo, um evento só
10. WHEN a troca é assumida por outra pessoa THEN a leitura seguinte SHALL não ter o evento no feed de quem saiu e SHALL ter no de quem assumiu; WHILE a troca está aberta, o evento SHALL continuar no feed de quem pediu
11. WHEN a data é cancelada, volta a rascunho, ou a pessoa recusa ou é removida THEN a leitura seguinte SHALL não ter o evento
12. IF o banco falha durante a leitura THEN o sistema SHALL responder 500 sem `VCALENDAR`, para o app de agenda não entender que as escalas acabaram

### S3: adicionar pelo Perfil (P1)

A pessoa adiciona a agenda pelo caminho que funciona no aparelho dela.

**Acceptance Criteria**

13. THE Perfil SHALL ter a seção "Escalas na sua agenda", com o aviso "O Google pode levar até 24 h para mostrar mudanças. O aviso no app chega na hora."
14. WHILE o aparelho é um computador, WHEN a pessoa usa "Adicionar ao Google Agenda" THEN o sistema SHALL abrir em outra aba o link do Google da porta 2, com o token da pessoa; WHEN usa "Adicionar a outro app de agenda" THEN SHALL abrir o link webcal da porta 2
15. WHILE o aparelho é iPhone ou iPad, WHEN a pessoa usa "Adicionar à agenda do iPhone" THEN o sistema SHALL abrir o link webcal da porta 2; a seção SHALL dizer "Usa Google Agenda? Abra o Perfil no computador e adicione por lá. Depois aparece no celular." e omitir o botão do Google
16. WHILE o aparelho é Android the seção SHALL mostrar "Abra o Perfil no computador e toque em Adicionar ao Google Agenda. Depois as escalas aparecem no celular." e omitir os botões de adicionar
17. WHEN a pessoa usa "Copiar link", em qualquer aparelho, THEN o sistema SHALL copiar o link https da porta 2 e mostrar "Link copiado"; IF o navegador nega a cópia THEN SHALL mostrar o link em um campo selecionável com "Não deu para copiar. Selecione o link."

### S4: o link é secreto e pode ser trocado (P1)

Quem recebeu o link por engano perde o acesso quando a pessoa quiser.

**Acceptance Criteria**

18. IF o token é malformado, desconhecido ou foi trocado THEN o sistema SHALL responder 404, com o mesmo corpo nos três casos e sem nome de ninguém
19. THE `calendarToken` SHALL sair só para a própria pessoa, no Perfil: nenhuma outra consulta de `User` o devolve e nenhum log escrito pelo app o registra
    - consulta com `include: { user: true }` → objeto sem `calendarToken`; falha do critério 12 → o log não contém o token
20. WHEN a pessoa usa "Gerar novo link" THEN o sistema SHALL pedir confirmação com o título "Gerar novo link?" e o texto "O link atual para de funcionar. Remova a agenda antiga e adicione de novo com o link novo."; só depois de "Gerar" o token muda
21. WHEN a troca termina THEN o link antigo SHALL responder 404 no pedido seguinte, os botões do Perfil SHALL usar o link novo e a seção SHALL mostrar "Link novo gerado. Adicione de novo na sua agenda."
22. IF a troca falha THEN a seção SHALL mostrar "Não deu para completar agora. Tente de novo." e o link atual SHALL continuar valendo
23. THE troca SHALL agir só sobre a pessoa da sessão: a action não recebe id de usuário

## Out of scope

| Excluded | Why |
| --- | --- |
| API do Google Agenda com login e permissão | o pedido escolhe o link assinado: custo zero e sem tela de permissão |
| Atualização imediata no Google | o Google decide quando lê; o push do app já avisa na hora |
| Campo de local por escala | usuário escolheu "Endereço fixo da igreja (Recomendado)" |
| Escalas passadas no feed | usuário escolheu "Só de hoje em diante" |
| Lembrete (alarme) dentro do evento | não pedido; o app já envia push na véspera e no dia |
| Confirmar ou recusar pela agenda | agenda assinada é só leitura |
| Agenda do ministério inteiro ou das indisponibilidades | o pedido é a escala da própria pessoa |
| Limite de pedidos na rota | token de 122 bits não se adivinha; sem problema medido (constituição, IV) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| local do evento | endereço único em `CHURCH_ADDRESS` | usuário escolheu "Endereço fixo da igreja (Recomendado)" | y |
| escala pendente | entra, com " (a confirmar)" e provisória | usuário escolheu "Entra, marcada (Recomendado)" | y |
| Android | instrução e "Copiar link", sem botão do Google | usuário escolheu "Copiar link + instrução (Recomendado)" | y |
| histórico | só de hoje em diante | usuário escolheu "Só de hoje em diante" | y |
| Google no iPhone | mesma orientação do Android; o botão usa a agenda do iPhone | o app do Google também não assina por link no celular | n |
| fim do evento | `durationMin`, hoje sempre 120 min | o formulário não deixa mudar a duração; todo evento sai com 2 h | n |
| nome da seção | "Escalas na sua agenda" | o Perfil já tem "Agenda", que leva às indisponibilidades | n |
| todo mundo ganha token na migração | sim, mesmo quem nunca usar | "Cada usuário ganha uma URL secreta" no pedido | n |
| token no log da hospedagem | aceito: o endereço de cada pedido, com o token, fica no log da Vercel, visível a quem tem acesso ao painel | usuário escolheu "Limitar ao log do app (Recomendado)" após o Verifier | y |
| feed vazio no Google | 200 sem evento é aceito | não testado com o Google; entra no teste manual antes do go-live | n |

**Open questions:**

- blocks go-live - cadastrar `CHURCH_ADDRESS` na Vercel com "Rua Antônio Nobre Filho, 155 - Bairro Jabour, Vitória/ES" (texto dado pelo usuário em 2026-12-21). Sem ela o feed funciona, sem local.
- blocks go-live - aplicar a migração (`npm run db:deploy`) antes do deploy do código, com autorização explícita (AD-008).
- blocks go-live - assinar o link de verdade com uma conta Google e um iPhone, porque teste local não alcança o Google.

## Differences from the source

None - sem captura; o pedido é texto. O que o pedido descreve e o app não tinha (local) ou não funciona (link do Google no Android) foi decidido pelo usuário em `Assumptions`.

## Sources

- pedido do usuário em 2026-12-21 - binding - link .ics por pessoa, botão do Google, webcal para iPhone e Outlook, UID fixo, token no `User`, "gerar novo link", limitações
- respostas do usuário em 2026-12-21 - binding - local, pendentes, Android e histórico
