# Visual do app a partir do Design System

**Approved**: 2026-12-22 - user: "Aprovado"

## Problem

O app usa a identidade anterior: azul `#2A78CD`, grafite `#141518`, o símbolo antigo no login, no menu e no ícone instalado. A igreja adotou identidade nova em dez/2026 e tem um design system (DS) publicado. Quem recebe a arte do culto no Instagram e abre o app vê duas marcas diferentes. Evidência: `app/globals.css` e `public/logo/simbolo-*.png`; as cores e a marca do DS não aparecem em nenhum arquivo do app.

Os cards de escala também cansam a leitura. Cada um empilha até quatro botões do mesmo peso ("Ver escala", "Músicas", "Não posso", "Confirmar"), a hora em azul fino disputa com o nome da função, e o dia, que é o que muda de um card para outro, aparece no texto menor. Evidência: a imagem `home-390-dark` do Início no commit `efe078f`, em `tests/e2e/__screens__`, e o pedido do usuário: "o visual dos cards pode melhorar...".

Quando entregar: o app tem a cara da igreja, e o voluntário acha o dia da escala e o botão "Confirmar" de relance. Nenhuma função, rota ou permissão muda.

## Shape

Reaproveita os tokens de `app/globals.css` e as primitivas de `src/ui`, e troca os valores sem criar um segundo sistema de tema. As regras que mudam resultado são a formatação da data do card, em `src/lib/time.ts`, e os pares de contraste, em `app/globals.css`; os testes de unidade alcançam os dois, e o e2e cobre as telas.

O DS foi feito para cartaz. Onde ele atrapalha o uso, vale o uso (AD-016).

1. tema salvo em `localStorage` -> `app/layout.tsx` (exists) - aplica `.dark` antes do primeiro paint, com o `theme-color` novo
2. `app/globals.css` (exists) - resolve os tokens com a paleta do DS e carrega a Archivo (door 1)
3. `src/ui` (exists) - `Button`, `Card`, `Badge`, `NavRow`, `AppShell`, folhas e diálogos passam a usar as formas novas; todas as telas herdam
4. `getMySchedule` e `listMonthOccurrences` (exists) - entregam data, ministério e cor; o segundo passa a mandar também ministério e nome da escala separados
5. `src/lib/time.ts` (exists) - separa dia, mês curto e dia da semana no fuso da igreja
6. card de escala (new) - um componente só para os quatro grupos do Início
7. out: telas do app; `public/` (exists) entrega ícone, manifest e página offline com a marca nova

```mermaid
flowchart LR
    A["1. app/layout.tsx: tema"] --> B["2. app/globals.css: paleta do DS e Archivo"]
    B --> C["3. src/ui: formas novas"]
    D["4. getMySchedule e listMonthOccurrences"] --> E["5. src/lib/time.ts: dia, mês e semana"]
    E --> F["6. card de escala"]
    C --> F
    C --> G["7. telas e public/"]
    F --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | A cor do ministério deixa de ser a borda esquerda do card e vira um marcador ao lado do nome. Início, Escalas e página da data usam a borda hoje |
| domain | `primary` era azul de texto, hora e número. Passa a marcar só o que é clicável ou está ativo; hora e número usam a cor do texto |
| stored data | Nada a migrar. Cor de ministério já salva continua. Ministério sem cor passa a mostrar `#4260e6` no lugar de `#2a78cd` |
| readers | Os testes que fixam a paleta antiga, a borda de 4 px, o brilho no pé do login e o símbolo antigo mudam junto com o critério que provavam: `marca`, `ajustes`, `ministryColor`, `getMySchedule`, `listMonthOccurrences`, `occurrenceTeam` |
| readers | As imagens de `tests/e2e/__screens__` são regeradas; todas mudam |

Data: none - só apresentação; nenhum modelo, consulta nova ou migração.

## Surface

None - nothing consumed outside

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Archivo larga nos títulos e números (AD-017) | `--font-title: "Archivo", "Gotham", sans-serif`, com `font-stretch: 125%`; arquivo `public/fonts/Archivo-Expanded.woff2`, do Google Fonts, latin, 34.708 bytes, licença OFL ao lado | Monument Extended: a licença é de uso pessoal e proíbe redistribuir. Só Gotham: perde a letra larga que identifica o DS |
| 2. Papel de cada azul | `brand` `#4260e6` só em fundo com texto branco; `primary` `#0393fb` no escuro e `#1b22a7` no claro, para clicável e ativo | Um azul só: `#4260e6` como texto dá 3,42:1 sobre o card, abaixo de 4,5:1 |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Paleta, letra e formas (P1)

Toda tela usa as cores e a letra do DS, sem perder legibilidade.

**Acceptance Criteria**

1. O tema escuro SHALL usar `bg #0d0d0d`, `text #f3f8fe`, `text-muted #8c929c`, `primary #0393fb`, `accent-soft #051338` e `danger #e0605a`
2. O tema claro SHALL usar `bg #fafafa`, `text #0d0d0d`, `text-muted #3a3e48`, `primary #1b22a7` e `danger #c62f2f`
3. Os dois temas SHALL usar `brand #4260e6` com texto branco, e `#1b22a7` no hover
4. Cada par de texto e fundo dos dois temas SHALL ter contraste de pelo menos 4,5:1
   - `primary` sobre `surface`, `bg` e `accent-soft`; `text-muted` sobre `surface`, `surface-2` e `bg`; `danger` sobre `surface` e `bg`; branco sobre `brand` e `danger-fill` → passam, sem exceção
5. Todo título de página SHALL aparecer em Archivo larga, caixa alta
   - "Aniversariantes" e "Pessoas sem conta" a 320 px → sem rolagem horizontal e sem palavra cortada
6. IF o título vem de dado digitado (nome da música ou da escala) THEN ele SHALL aparecer em Gotham, com a caixa que a pessoa digitou
7. Nenhum arquivo em `public/` SHALL conter Monument Extended, e a licença OFL SHALL acompanhar a Archivo
8. Nenhum arquivo de `app/`, `src/` e `public/` SHALL conter `#2a78cd`, `#164f94`, `#308ef0`, `#141518` ou `#f4f6f9`
9. Todo botão e link de ação SHALL ter pelo menos 44 px de altura de toque
   - inclui "Pedir troca", os períodos de "Visão geral" e "Nova", que hoje são menores
10. WHILE a janela tem 320, 390, 768 ou 1280 px THEN nenhuma tela do menu SHALL rolar na horizontal
11. WHEN alguém navega por teclado THEN o controle em foco SHALL mostrar um anel visível nos dois temas

### S2: Card de escala (P1)

O dia é o que mais aparece; "Confirmar" é o único botão cheio.

**Acceptance Criteria**

12. WHEN `lider` abre `/` a 390 px no tema escuro THEN o app SHALL mostrar o Início em `.specs/features/visual-ds/captures/inicio.png`
13. WHEN `lider` abre `/` a 390 px com o tema claro salvo THEN o app SHALL mostrar o Início em `.specs/features/visual-ds/captures/inicio-claro.png`
14. O card de escala SHALL mostrar o dia com dois dígitos, o mês em três letras centralizado embaixo dele, a função, o ministério com o marcador na cor dele, o dia da semana e a hora `HH:mm`, no fuso de São Paulo
    - 2026-11-08 21:00 UTC → "08", "NOV", "domingo, 18:00"; 2026-11-01 02:30 UTC → "31", "OUT", "sábado, 23:30"
15. Os quatro grupos do Início ("Você foi escalado!", "Sua Escala Hoje", "Próxima escala" e "Depois") SHALL usar o mesmo desenho de card, na mesma largura
16. WHEN alguém toca em "Confirmar" ou "Não posso" no card pendente THEN o app SHALL fazer o que faz hoje: confirmar na hora, ou pedir confirmação antes de recusar
17. WHEN alguém toca em "Fazer Check-in" no card de hoje THEN o card SHALL trocar o botão por "Check-in feito"
18. WHEN alguém toca em "Ver escala", "Músicas" ou "Pedir troca" no rodapé do card THEN o app SHALL abrir a data, abrir o repertório da data ou pedir a troca, como hoje
    - ministério sem repertório → sem "Músicas"; troca já pedida → "troca pedida" e a opção de cancelar no lugar de "Pedir troca"
19. IF a função ou o ministério tem nome longo THEN o card SHALL quebrar a linha sem cobrir o dia nem estourar a largura
    - função e ministério com 40 letras a 320 px → tudo visível

### S3: Escalas e telas de gestão (P1)

**Acceptance Criteria**

20. WHEN `lider` abre `/escalas?mes=2026-10` a 390 px no tema escuro THEN o app SHALL mostrar a tela em `.specs/features/visual-ds/captures/escalas.png`
21. O card de uma data em Escalas SHALL mostrar a hora no lugar do dia, porque o dia já está no título da lista, e o nome da escala sem repetir o ministério
    - o texto de "Copiar p/ WhatsApp" continua com ministério, nome e data, igual a hoje
22. WHEN `lider` toca em uma vaga, no menu da data ou em um dia do calendário THEN o app SHALL abrir a mesma folha, menu ou lista de hoje
23. WHEN `lider` abre `/admin/visao-geral` a 390 px no tema escuro THEN o app SHALL mostrar a tela em `.specs/features/visual-ds/captures/visao-geral.png`
24. As telas sem captura (Vagas, Panorama, Agenda, Avisos, Repertório, Aniversariantes, Gestão, Ministérios, Pessoas, Solicitações, Perfil, boas-vindas, folhas, diálogos, erro e carregando) SHALL usar as mesmas peças e manter textos, ordem e funções de hoje

### S4: Marca, login e ícone (P2)

**Acceptance Criteria**

25. WHEN alguém sem sessão abre `/login` a 390 px THEN o app SHALL mostrar a tela em `.specs/features/visual-ds/captures/login.png`, em qualquer tema salvo
26. IF o login volta com erro THEN a mensagem e o código SHALL aparecer acima do botão, legíveis sobre o fundo
27. A luz azul e o padrão do g SHALL aparecer só em `/login` e no topo do Início, sem passar atrás do texto dos cards e sem bloquear toque
28. WHILE o menu lateral está visível THEN ele SHALL mostrar a marca "get" com pelo menos 100 px de largura: azul no tema claro, branca no escuro
29. O ícone do app instalado (192, 512 e Apple) SHALL ser o ícone congregação branco sobre o degradê de `#1339f9` a `#0393fb`
30. O manifest, a página offline, a tela de erro global e o `theme-color` SHALL usar `#0d0d0d` no escuro, e o `theme-color` claro SHALL ser `#fafafa`
31. Nenhuma tela SHALL usar o símbolo antigo, e os dois arquivos dele SHALL sair de `public/logo`
32. WHEN alguém usa o botão de tema no Perfil THEN o tema SHALL trocar na hora e continuar salvo; sem escolha salva, o app abre no escuro

## Out of scope

| Excluded | Why |
| --- | --- |
| Rotas, permissões, textos de push e regras de escala | O pedido é visual |
| Reorganizar a navegação ou a ordem das telas | O usuário quer uso na frente do design, e nada foi apontado como problema |
| Licença da Gotham | Os arquivos já estão em `public/fonts` e a fonte é comercial. É o mesmo risco da Monument, mas já existia; precisa de decisão à parte |
| Logotipo com slogan | O DS pede pelo menos 500 px de largura |
| Movimento novo (título em janela, seta que forma o g) | O DS faz para vídeo; no uso diário só atrasa |
| Cores de ministério já salvas | É escolha de cada ministério |
| Mudar o DS | O que este plano decide vale para o app; levar ao DS é outra tarefa |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Direção geral | Cards, barra flutuante e posição dos controles ficam | "UI/UX vem na frente de design apenas [...] gosto dos cards, por exemplo" | y |
| Desenho do card | Dia solto, sem caixa em volta | "gostei do estilo do 1, mas essa data c parada ao redor [...] pesou um pouco" | y |
| Fonte, luz, tema claro, hora, azul dos links e ícone | O que está nos critérios | Opções escolhidas nas perguntas | y |
| Dia e mês | Centralizados um sobre o outro | "centraliza o dia c o mês" | y |
| Escalas mostra a hora no lugar do dia | Hora à esquerda | Todos os cards da lista são do mesmo dia. Está na captura, mas o usuário não comentou | n |
| "Solicitações" no Início | Uma linha só, sem ícone | Libera altura para o primeiro card. Está na captura | n |
| Neutros sem valor no DS | escuro: `surface #17181c`, `surface-2 #212329`, `border #2a2d34`; claro: `surface #ffffff`, `surface-2 #f1f3f6`, `border #e1e4e9`, `accent-soft #e9ecfc` | O DS não tem card nem campo; os tons saem do preto e do branco dele | n |
| Vermelho | Mantém `#e0605a` no escuro; no claro, `#c62f2f` | O DS não define cor de erro. O vermelho claro atual não passa em contraste | n |
| Grão | Só no login, junto da luz | O DS põe grão só onde há luz; no Início ele pesaria a rolagem | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Listas com linha, sem cartão | Cards | y - AD-016 |
| Monument Extended nos títulos | Archivo larga | y - AD-017 |
| Luz e padrão em toda peça | Só no login e no topo do Início | y - AD-018 |
| Hora como `18H30` | `18:30` | y - AD-016 |
| Azul nunca em texto pequeno | Azul-céu nos textos clicáveis | y - AD-016 |
| Início: nada abaixo de "Próxima escala" | Grupo "Depois", com as escalas seguintes | y - AD-019 |
| Ícone de Gestão na barra sem marca | Ponto vermelho quando há pedido pendente | y - AD-019 |
| Escalas: três funções na lista da data | Uma linha por função que a data tiver; nos dados de teste, também Vocal | y - AD-019 |
| Escalas: card da data sem rodapé | Rodapé com linha e "Músicas" | y - AD-019 |
| Visão geral: nada abaixo dos cartões | A frase "Só datas publicadas entram na conta..." | y - AD-019 |

## Sources

- https://claude.ai/artifact/75kUx2qoqVNZUEo8SvNMN6 - binding - lido em 2026-12-22, versão 1797958876-fc33; paleta, letra, marca, luz e grão. Cópia igual em `Documents/Gui/Igreja/Identidade Visual/Design System`
- ![inicio](captures/inicio.png) - binding - Início no tema escuro e o card de escala
- ![inicio-claro](captures/inicio-claro.png) - binding - Início no tema claro
- ![escalas](captures/escalas.png) - binding - Escalas, calendário e card da data
- ![visao-geral](captures/visao-geral.png) - binding - cartões de número e filtro de período
- ![login](captures/login.png) - binding - login com luz, padrão e marca
