# Visual do app a partir do Design System screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2
**HEAD**: 0d430d0

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/inicio.running.png` | `captures/inicio.png` | matches | |
| `captures/inicio-claro.running.png` | `captures/inicio-claro.png` | matches | |
| `captures/escalas.running.png` | `captures/escalas.png` | matches | |
| `captures/visao-geral.running.png` | `captures/visao-geral.png` | matches | |
| `captures/login.running.png` | `captures/login.png` | matches | |

### `captures/inicio.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| fundo do topo: luz azul e padrão do g no canto superior direito, sumindo antes dos cards | same | |
| saudação `Olá,` em cinza e título `LIA` em Archivo larga, à esquerda | same | |
| linha `Solicitações`: uma linha só, sem ícone, `1 pendente(s)` e seta à direita | same | |
| título do grupo `VOCÊ FOI ESCALADO!` com `1 DE 3` à direita | same | |
| card pendente: dia `18` sobre `OUT` centralizado, solto, à esquerda | same | |
| card pendente: função `Bateria`, marcador azul, `Louvor · domingo, 18:00` | same | |
| etiqueta `Aguardando confirmação`, azul-céu sobre azul-escuro | same | |
| `Não posso` com contorno e `Confirmar` cheio, lado a lado, mesma largura | same | nota: 2 px mais altos |
| rodapé do card pendente: linha de lado a lado, `Ver escala` e `Músicas` com ícones | same | |
| título do grupo `PRÓXIMA ESCALA` | same | nota: 6 px mais abaixo |
| card da próxima escala: `08` sobre `NOV`, `Bateria`, marcador, `Louvor · domingo, 18:00` | same | |
| rodapé da próxima escala: `Ver escala`, `Músicas` e `Pedir troca` em azul à direita | same | |
| arranjo abaixo da próxima escala: fundo vazio até a barra | same | diferença confirmada (AD-019): grupo `DEPOIS` com um card a mais (`15 NOV`, `Bateria`, `Louvor · domingo, 18:00`), esmaecido e cortado pela barra |
| barra flutuante: `Início` ativo, `Vagas`, `Escalas`, `Gestão`, `Perfil`, com ícones | same | |
| ícone de `Gestão` na barra, sem marca | same | diferença confirmada (AD-019): ponto vermelho no canto do ícone |

### `captures/inicio-claro.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| fundo do topo: luz lilás clara e padrão do g no canto superior direito | same | |
| saudação `Olá,` e título `LIA` em Archivo larga | same | |
| linha `Solicitações`: branca com contorno, sem ícone, `1 pendente(s)` e seta | same | |
| título do grupo `VOCÊ FOI ESCALADO!` com `1 DE 3` à direita | same | |
| card pendente: branco com contorno, `18` sobre `OUT`, solto, à esquerda | same | |
| card pendente: função `Bateria`, marcador azul, `Louvor · domingo, 18:00` | same | |
| etiqueta `Aguardando confirmação`, azul-escuro sobre lilás | same | |
| `Não posso` com contorno e `Confirmar` cheio, lado a lado | same | nota: 2 px mais altos |
| rodapé do card pendente: linha, `Ver escala` e `Músicas` com ícones | same | |
| título do grupo `PRÓXIMA ESCALA` | same | nota: 6 px mais abaixo |
| card da próxima escala: `08` sobre `NOV`, `Bateria`, marcador, `Louvor · domingo, 18:00` | same | |
| rodapé da próxima escala: `Ver escala`, `Músicas` e `Pedir troca` em azul-escuro à direita | same | |
| arranjo abaixo da próxima escala: fundo vazio até a barra | same | diferença confirmada (AD-019): grupo `DEPOIS` com um card a mais (`15 NOV`, `Bateria`, `Louvor · domingo, 18:00`), esmaecido e cortado pela barra |
| barra flutuante branca: `Início` ativo, `Vagas`, `Escalas`, `Gestão`, `Perfil`, com ícones | same | |
| ícone de `Gestão` na barra, sem marca | same | diferença confirmada (AD-019): ponto vermelho no canto do ícone |

### `captures/escalas.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| título `ESCALAS` em Archivo larga, à esquerda | same | |
| ações `Panorama` e `+ Nova` em azul, à direita do título | same | nota: o `+` é um ícone de traço mais fino e um pouco mais afastado |
| navegação do mês: seta, `Outubro 2026` centralizado, seta | same | nota: setas um pouco maiores |
| cabeçalho da semana `D S T Q Q S S` | same | nota: calendário até 9 px mais abaixo |
| dias 1 a 31 em sete colunas, começando na quinta | same | |
| ponto branco embaixo dos dias 1 a 11, 15, 18 e 25 | same | |
| dia 15 selecionado: forma azul cheia, com o ponto dentro | same | |
| título da lista `QUINTA-FEIRA, 15 DE OUTUBRO` | same | |
| topo do card: `18:00` no lugar do dia, `Culto Louvor`, marcador e `Louvor` | same | |
| menu de três pontos no topo do card, à direita | same | nota: 7 px mais à esquerda |
| linhas de função: nome da função em cinza, pessoa em negrito, linha fina entre elas | same | nota: coluna das pessoas 8 px mais à direita; função 1 px abaixo da linha do nome |
| `Bateria` / `Lia Lider` e `Teclado` / `João Pedro Almeida` | same | |
| `Violão` / `— vaga aberta` em azul | same | |
| lista termina em `Violão`: três funções | same | diferença confirmada (AD-019): quarta linha, `Vocal` / `Lia Lider` |
| card termina depois da última função, sem rodapé | same | diferença confirmada (AD-019): rodapé com linha de lado a lado e o controle `Músicas` com ícone |
| barra flutuante: `Início`, `Vagas`, `Escalas` ativo, `Gestão`, `Perfil`, com ícones | same | |
| ícone de `Gestão` na barra, sem marca | same | diferença confirmada (AD-019): ponto vermelho no canto do ícone |

### `captures/visao-geral.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| link de voltar `‹ Gestão`, em cinza, acima do título | same | nota: seta maior e mais afastada do texto; link 8 px mais acima |
| título `VISÃO GERAL` em Archivo larga | same | |
| períodos `7 dias`, `30 dias`, `Mês atual`, `90 dias` em pílulas numa linha | same | nota: 3 px mais altas |
| `30 dias` ativo, azul cheio; os outros com contorno | same | |
| cartões em duas colunas e três linhas, mesma largura | same | |
| cartão `Escalas`, `13`, `datas no período` | same | |
| cartão `Escalações`, `30`, `pessoas em vagas` | same | |
| cartão `Vagas abertas`, `2` em vermelho, `sem ninguém` | same | |
| cartão `Membros escalados`, `8/5`, `160% dos ativos` | same | |
| cartão `Confirmações`, `100%`, `das escalações` | same | |
| cartão `Faltas`, `100%` em vermelho, `sem check-in, em dias encerrados` | same | |
| área abaixo dos cartões, sem texto | same | diferença confirmada (AD-019): frase em cinza: `Só datas publicadas entram na conta. Pessoa sem conta entra em escalações, mas não em confirmações nem faltas.` |
| barra flutuante: `Início`, `Vagas`, `Escalas`, `Gestão` ativo, `Perfil`, com ícones | same | |
| ícone de `Gestão` na barra, sem marca | same | diferença confirmada (AD-019): ponto vermelho no canto do ícone |

### `captures/login.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| fundo preto com luz azul vindo do canto superior direito | same | nota: luz um pouco mais acinzentada |
| padrão do g na metade de cima, sumindo em diagonal para baixo e para a esquerda | same | nota: some um pouco antes |
| frase `ESCALAS DOS VOLUNTÁRIOS` em caixa alta espaçada, à esquerda | same | |
| título `BEM-` / `VINDO(A)` em duas linhas, Archivo larga | same | |
| botão `Entrar com Google`, azul cheio, largura toda, sem ícone | same | |
| marca `get.` branca com o globo no ponto, embaixo à esquerda | same | |
| arranjo: padrão em cima, texto, botão e marca embaixo, alinhados à esquerda | same | |
