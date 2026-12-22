# Visual do app a partir do Design System checks

Mutations: 3
Build: `npm run typecheck`; `npm run lint`
Plan: `.specs/features/visual-ds/plan.md`

39 checks in 4 slices · 2 one-way doors · 0 open, of which 0 block

## Checks

### S1 - Paleta, letra e formas

**C1** - No tema escuro, `bg` é `#0d0d0d`, `text` `#f3f8fe`, `text-muted` `#8c929c`, `primary` `#0393fb`, `accent-soft` `#051338` e `danger` `#e0605a` (AC 1)
Proof: `npx vitest run tests/unit/marca.test.ts -t "tokens escuro"`

**C2** - No tema claro, `bg` é `#fafafa`, `text` `#0d0d0d`, `text-muted` `#3a3e48`, `primary` `#1b22a7` e `danger` `#c62f2f` (AC 2)
Proof: `npx vitest run tests/unit/marca.test.ts -t "tokens claro"`

**C3** - Nos dois temas o preenchimento é `brand` `#4260e6` com texto branco e hover `#1b22a7`; `bg-primary` nunca leva texto branco (AC 3)
Proof: `npx vitest run tests/unit/marca.test.ts -t "preenchimento usa brand nos dois temas"`

**C4** - Cada par de texto e fundo dos dois temas tem contraste de 4,5:1 ou mais, sem exceção (AC 4)
Proof: `npx vitest run tests/unit/marca.test.ts -t "contraste"`

**C5** - O título de cada tela do menu aparece em Archivo carregada, `font-stretch` 125% e caixa alta (AC 5)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "titulo em archivo"`

**C6** - A 320 px, "Aniversariantes" e "Pessoas sem conta" não rolam na horizontal e nenhuma palavra do título é cortada nem partida (AC 5)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "titulo longo a 320"`

**C7** - O nome da escala na página da data e o nome da música aparecem em Gotham, sem caixa alta forçada (AC 6)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "titulo digitado"`

**C8** - `public/` não tem arquivo da Monument Extended, e a pasta da Archivo tem a licença OFL (AC 7)
Proof: `npx vitest run tests/unit/marca.test.ts -t "licenca da fonte"`

**C9** - Nenhum arquivo de `app/`, `src/` e `public/` contém `#2a78cd`, `#164f94`, `#308ef0`, `#141518` ou `#f4f6f9` (AC 8)
Proof: `npx vitest run tests/unit/marca.test.ts -t "sem cor antiga"`

**C10** - Todo botão e link de ação visível tem 44 px ou mais de altura, nas telas do menu, de gestão, na página da data, na folha da vaga e no diálogo (AC 9)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "toque de 44"`

**C11** - Nenhuma tela do menu rola na horizontal a 320, 390, 768 e 1280 px (AC 10)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "sem rolagem horizontal"`

**C12** - Com Tab, cada controle em foco mostra anel de 2 px ou mais nos dois temas, em link, botão e campo (AC 11)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "anel de foco"`

**C13** - Ministério sem cor salva, ou com cor inválida, recebe `#4260e6`; cor salva válida não muda (AC 8)
Proof: `npx vitest run tests/unit/ministryColor.test.ts -t "cor do ministerio"`

### S2 - Card de escala

**C14** - O Início no tema escuro bate com `.specs/features/visual-ds/captures/inicio.png` (AC 12)
Proof: browser - reach the state, save `captures/inicio.running.png`

**C15** - O Início no tema claro bate com `.specs/features/visual-ds/captures/inicio-claro.png` (AC 13)
Proof: browser - reach the state, save `captures/inicio-claro.running.png`

**C16** - Em São Paulo, 2026-11-08 21:00 UTC vira "08", "NOV", "domingo, 18:00", e 2026-11-01 02:30 UTC vira "31", "OUT", "sábado, 23:30" (AC 14)
Proof: `npx vitest run tests/unit/time.test.ts -t "partes da data"`

**C17** - O card mostra dia "18", "OUT" embaixo com o mesmo centro, "Oração", "Intercessão", "domingo, 18:00" e o marcador `rgb(224, 96, 90)` (AC 14)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "conteudo do card"`

**C18** - Os quatro grupos do Início usam o mesmo card, com 358 px a 390 px, e nenhum tem a borda esquerda de 4 px (AC 15)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "mesmo card nos quatro grupos"`

**C19** - "Confirmar" confirma na hora: a pendência sai da lista a cada toque (AC 16)
Proof: `npx playwright test tests/e2e/interacao.spec.ts -g "pendencias visiveis e confirmaveis"`

**C20** - "Não posso" abre "Recusar esta escala?"; cancelar mantém o card, e "Recusar" o tira da lista (AC 16)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "recusar pede confirmacao"`

**C21** - "Fazer Check-in" dá lugar a "Check-in feito" no mesmo card (AC 17)
Proof: `npx playwright test tests/e2e/marca.spec.ts -g "check-in com cor"`

**C22** - "Ver escala" abre a página da data daquele card (AC 18)
Proof: `npx playwright test tests/e2e/ajustes.spec.ts -g "ver escala abre a data"`

**C23** - "Músicas" abre o repertório da data e aparece em todo card de ministério com repertório (AC 18)
Proof: `npx playwright test tests/e2e/ajustes.spec.ts -g "lider botao musicas"`

**C24** - Card de ministério sem repertório não mostra "Músicas" (AC 18)
Proof: `npx playwright test tests/e2e/ajustes.spec.ts -g "botao ver escala"`

**C25** - "Pedir troca" vira "troca pedida" com a opção de cancelar, e cancelar traz "Pedir troca" de volta (AC 18)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "pedir e cancelar troca"`

**C26** - A 320 px, função e ministério com 40 letras aparecem inteiros, sem cobrir o dia nem passar da largura do card (AC 19)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "nome longo no card"`

### S3 - Escalas e telas de gestão

**C27** - Escalas bate com `.specs/features/visual-ds/captures/escalas.png` (AC 20)
Proof: browser - reach the state, save `captures/escalas.running.png`

**C28** - O card da data mostra "18:00" à esquerda, "Culto Louvor" e "Louvor" separados, com o marcador na cor do ministério (AC 21)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "hora no card da data"`
Proof: `npx vitest run tests/unit/listMonthOccurrences.test.ts -t "ministerio e nome separados"`

**C29** - "Copiar p/ WhatsApp" copia um texto que começa com "Louvor · Culto Louvor" e traz data, hora e vagas (AC 21)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "copiar para whatsapp"`

**C30** - Tocar em uma vaga abre a folha "Detalhes", o menu da data abre "Mudar horário", e um dia do calendário troca a lista (AC 22)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "vaga, menu e dia"`

**C31** - Visão geral bate com `.specs/features/visual-ds/captures/visao-geral.png` (AC 23)
Proof: browser - reach the state, save `captures/visao-geral.running.png`

**C32** - Cada tela sem captura mantém texto e ordem iguais aos gravados antes da mudança (AC 24)
Proof: `npx playwright test tests/e2e/textos.spec.ts -g "textos mantidos"`

**C33** - As telas sem captura abrem com as peças novas, nos dois temas, sem sobra da identidade antiga (AC 24)
Proof: walk - open Vagas, Panorama, Agenda, Avisos, Repertório, Aniversariantes, Gestão, Ministérios, Pessoas, Solicitações, Perfil and boas-vindas, plus one folha, one diálogo, erro and carregando

### S4 - Marca, login e ícone

**C34** - O login bate com `.specs/features/visual-ds/captures/login.png` (AC 25)
Proof: browser - reach the state, save `captures/login.running.png`

**C35** - O login é igual, pixel a pixel, com tema claro e escuro salvos, e o erro com código aparece acima do botão com contraste de 4,5:1 ou mais (AC 25, AC 26)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "login"`

**C36** - A luz aparece só em `/login` e em `/`, não recebe toque, e o card do Início tem fundo opaco por cima dela (AC 27)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "luz so no login e no inicio"`

**C37** - O menu lateral mostra a marca "get" com 100 px ou mais, sem deformar: azul no claro, branca no escuro (AC 28)
Proof: `npx playwright test tests/e2e/marca.spec.ts -g "marca no menu"`

**C38** - Os ícones de 192, 512 e 180 px têm branco no centro sobre degradê de `#1339f9` a `#0393fb` (AC 29)
Proof: `npx playwright test tests/e2e/visual.spec.ts -g "icone do app"`

**C39** - Manifest, offline, erro global e `theme-color` escuro usam `#0d0d0d`, o claro `#fafafa`; o símbolo antigo saiu dos arquivos e do código; o botão de tema troca na hora, fica salvo, e sem escolha o app abre escuro (AC 30, AC 31, AC 32)
Proof: `npx vitest run tests/unit/marca.test.ts -t "preto fora do app"`
Proof: `npx vitest run tests/unit/marca.test.ts -t "sem simbolo antigo"`
Proof: `npx playwright test tests/e2e/marca.spec.ts -g "botao de tema"`
Proof: `npx playwright test tests/e2e/marca.spec.ts -g "padrao escuro"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| pares de contraste, AC 4 (16) | C4, table-driven over all 16: `primary` em `surface`, `bg`, `accent-soft`; `text-muted` em `surface`, `surface-2`, `bg`; `danger` em `surface`, `bg` (8 por tema, 2 temas); branco em `brand` e `danger-fill` C4 | - |
| cores antigas, AC 8 (5) | C9, table-driven over all 5 | - |
| exemplos de data, AC 14 (2) | `08 NOV` C16 · `31 OUT` C16 | - |
| grupos do Início (4) | `Você foi escalado!` C18 · `Sua Escala Hoje` C18 · `Próxima escala` C18 · `Depois` C18 | - |
| estados da troca (3) | sem pedido C25 · pedida C25 · cancelada C25 | - |
| larguras, AC 10 (4) | `320` C11 · `390` C11 · `768` C11 · `1280` C11 | - |
| controles de `captures/inicio.png` (11) | `Solicitações` C33 · `Não posso` C20 · `Confirmar` C19 · `Ver escala` C22 · `Músicas` C23 · `Pedir troca` C25 · barra `Início` C33 · `Vagas` C33 · `Escalas` C33 · `Gestão` C33 · `Perfil` C33 | - |
| controles de `captures/inicio-claro.png` (11) | `Solicitações` C33 · `Não posso` C20 · `Confirmar` C19 · `Ver escala` C22 · `Músicas` C23 · `Pedir troca` C25 · barra `Início` C33 · `Vagas` C33 · `Escalas` C33 · `Gestão` C33 · `Perfil` C33 | - |
| controles de `captures/escalas.png` (7) | `Panorama` C33 · `+ Nova` C33 · mês anterior C30 · próximo mês C30 · dia C30 · menu da data C30 · linha da vaga C30 | - |
| controles de `captures/visao-geral.png` (5) | `Gestão` C33 · `7 dias` C33 · `30 dias` C33 · `Mês atual` C33 · `90 dias` C33 | - |
| controles de `captures/login.png` (1) | `Entrar com Google` C35 | - |
| tamanhos do ícone, AC 29 (3) | `192` C38 · `512` C38 · `180` C38 | - |
| portas do `Landing` (2) | Archivo C5, C8 · papel de cada azul C3, C4 | - |
| telas sem captura, AC 24 (16) | `Vagas` C32 · `Panorama` C32 · `Agenda` C32 · `Avisos` C32 · `Repertório` C32 · `Aniversariantes` C32 · `Gestão` C32 · `Ministérios` C32 · `Pessoas` C32 · `Solicitações` C32 · `Perfil` C32 · `boas-vindas` C32 · `folhas` C32 · `diálogos` C32 · `erro` C32 · `carregando` C33 | - |

## Swept

- validation: C13, cor inválida vira o padrão
- failure modes: C35, erro de login; C6 e C26, texto maior que o espaço
- idempotency: n/a - nenhuma escrita nova
- authorization: existing - `shell.spec.ts` "menu do voluntario sem repertorio" e `ajustes.spec.ts` "404 da data"
- concurrency: n/a - só apresentação; as ações e o bloqueio por `pending` não mudam
- data lifecycle: existing - nenhuma cor salva é reescrita; C13 cobre a leitura
- dependency failure: C5, a pilha da fonte cai para Gotham se a Archivo não carregar; C39, página offline
- state transitions: C19, C20, C21, C25
- observability: n/a - sem requisito de log

## Handoff

- **Settled mid-build:** 2026-12-22, itens que o app já mostrava e as capturas não: "Manter tudo (Recomendado)" (AD-019)
- **Dispatched:** Verifier e juiz das telas (rodada 1), em paralelo, no HEAD 4318823 - returned; juiz das telas (rodada 2), no HEAD 0d430d0 - returned
- **Boundary:** S1 a S4 inteiros, em `1484a0b`. Fora do plano: `4354869` desempata cards da mesma data por função, porque a ordem vinha do banco e mudava a cada visita (também deixava as imagens do Início instáveis); `8614c90` atualiza o teste de rotas do menu, que já falhava antes
- **Abandoned:** none
- **Walked:** app local com os dados do e2e, tema escuro e claro, 390 × 844. Pela barra e pelo menu: Vagas, Escalas > Panorama, Perfil > Agenda, Avisos, Repertório, Aniversariantes, Gestão > Solicitações, Pessoas sem conta e Visão geral, Perfil; como admin: Ministérios, Pessoas e boas-vindas. Também Nova escala, a folha da vaga (Escalas, dia 18, "Ana Beatriz Moreira"), o diálogo de "Não posso", a página da data, a tela de erro e de não encontrado, e o carregando de Escalas. A 1280 × 800: Início e Escalas. Corrigido no caminho: "Aniversariantes" partia a última letra a 390 px, linhas da Gestão com as pontas curvas, seletor de cor do ministério estreito, campo de data sem anel de foco no botão do calendário. Fotos: `inicio` e `inicio-claro` com o relógio em 2026-10-16, quando a líder não tem escala no dia, que é o estado da captura; `escalas`, `visao-geral` e `login` em 2026-10-15
