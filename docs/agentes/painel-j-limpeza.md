<!-- claude---(painel-j-limpeza) -->
# Limpeza da janela J (tecla J, `src/tools/painel-arcade/`)

> **Defasado (06-10-2026).** Este é o inventário de 04-10-2026 da J **de hoje**. Desde então o Em teste cresceu (a fonte é `EM_TESTE` em `em-teste.ts`), há 4 perfis
> (Arcade, Realista, Realista custom, Física pura), o Realista tem valores próprios e a aba Extras ganhou o coice base. A J redesenhada (intenções, gráficos, aba Dev)
> está atrás do toggle `visao.janelaJ.nova`: ver "J nova" em `src/tools/painel-arcade/LEIA-ME.md`. A tabela "Antes" abaixo é histórica.

Pedido do dono: "muita coisa ambígua, muita coisa que não precisava estar lá e coisa que precisava e não está"; depois, com o
print da janela: "o que é Modelo? falta descrição nas coisas".

Como o inventário foi feito: não há Playwright no repo. A lista saiu do código (`botoesArcade`, `EM_TESTE`, `CONTROLES`, as
categorias) e a janela foi conferida em captura do Chrome headless sobre o `vite` da worktree (sem a batalha aberta, só a página).
Nada do que sai da J sai do jogo: tudo continua no F1 (`src/tools/ajustes/`), com os mesmos valores.

## Antes: o que a J mostrava (80 controles)

| Seção | Itens | Problemas |
|---|---|---|
| Modo | Arcade, Realista, Física pura | ok |
| Em teste | 22 interruptores, na ordem em que foram criados (Investida era a 6ª; as dependentes vinham antes dela) | frases com jargão ("tanh", "SPD", "teto do choque ×5"), a data `04-10-2026` em todas, "Desligado = como era antes." repetido em todas; `eixo firme` e `firmeza no cone` repetiam o Cambaleio e a Facilidade de ring-out |
| Sensação | 5 cartões (Duelo clássico, Torneio longo, Porrada, Arcade rápido, Treino calmo) | ok |
| Ajuste fino | 7 controles (Duração, Força das batidas, Dano por batida, Gasto de giro, Facilidade de ring-out, Cambaleio, Velocidade) | ok |
| Avançado | 46 sliders, com a chave crua ao lado do nome e a fonte do catálogo como texto ("arcade: ...", "toggle em teste (04-10-2026)...") | ver abaixo |

Os 46 do Avançado, por categoria antiga:

- **Choque** (2): Porrada do choque; "So primeiro".
- **Giro** (5): resistência do ar; atrito da ponta; perda por pancada; "Conservar"; "Parede".
- **Jogo** (2): Velocidade do jogo; Rpm do lançador.
- **Estabilidade** (4): Firmeza; Sem cambaleio (eixo firme); "EM TESTE · Folga..."; Tração da ponta.
- **Vida e dano** (4): HP; escala por batida; teto por batida; rampa do 1º choque.
- **Atração** (1): "Forca".
- **Atributos** (18): Atributos v3; Força das notas v3; "EM TESTE · Atributos pelo tipo"; e 15 números da fórmula ("Atk base", "Atk topo", "Def base", "Def topo", "Empurrao tipo", "Limite max", "Limite min", "Peso borracha", "Peso forma", "Peso redonda", "Peso smash", "Piso atributo", "Sta base", "Sta topo", "Teto atributo").
- **Outros** (10): "Aceleracao", "Inicio", "Ligado", "V referencia" (ímã do centro); "Forca jogador", "Forca max", "Forca min", "Ligado" (lançador); "Handicap massa"; "Modelo" (status). Os nomes saíam do último pedaço da chave, sem acento.

(Os 46 incluem 9 chaves que também eram interruptores do Em teste, mostradas duas vezes.)

## O que a J mostrava de errado, em quatro classes

1. **Ambíguo:** "Modelo", "Ligado" (duas vezes), "Inicio", "Forca", "Parede", "Conservar", "So primeiro"; `amortecimento` com 3 nomes (Eixo firme, Cambaleio, Sem cambaleio) e `firmeza` também.
2. **Número cru de física:** 13 números da fórmula dos atributos, `forcaMin`/`forcaMax` do lançador (a faixa que a CPU sorteia). Só o desenvolvedor mexe.
3. **Duplicado:** 9 chaves em dois lugares (Em teste e Avançado) e 3 controles do Ajuste fino de uma chave só (choque, cambaleio, velocidade) repetidos no Avançado.
4. **Faltava:** o nível da CPU (`controles.cpu.nivel`, não aparecia em lugar nenhum); a diferença mínima do relógio (`partida.folgaGiro`, escondida pelo filtro); "Giro conservado na batida" (era só um slider 0–1 no Avançado); o modelo dos status e o handicap de massa (soltos em "Outros", sem dizer o que é cada número); o ímã sem seção própria.

## Depois (56 controles)

| Seção | Itens |
|---|---|
| Modo | igual. Os botões Relançar, Repetir semente e Salvar subiram para logo abaixo dele (com o Em teste longo ficavam no fim da página). |
| Sensação | igual (5). |
| Ajuste fino | igual (7). |
| **Em teste** (25 linhas + 7 números), em 7 grupos | ver a tabela abaixo. |
| **Ajustes extras** (antes "Avançado", 12) | Giro e duração: Resistência do ar, Atrito da ponta, Perda por pancada, Vida (HP). Dano da batida: Dano extra por batida, Limite do dano extra, Tempo até o dano extra valer. Ponta, atração e lançador: Tração da ponta, Atração entre os beys, Rpm do lançador. Atributos (fórmula de hoje): Atributo mínimo, Atributo máximo. |

A chave técnica saiu de ao lado do nome: aparece só no título do hover. Debaixo do nome fica uma ou duas frases escritas para o
dono (nunca a fonte do catálogo); o hover traz o texto inteiro.

### Em teste: grupos e linhas

| Grupo | Linhas (id mantido) | Números sob a linha |
|---|---|---|
| Golpes manuais | Investida (Z); Investida teleguiada; Investida em duas fases (A); Notas mudam o golpe (ATK e SPD); Especial (P); Inclinar (W/U); Bloqueio (X); Desvio (D); Barra de energia começa vazia; CPU usa golpes | Nível da CPU (**novo**, 0 = como hoje; 1 fácil; 2 média; 3 difícil) |
| Partida e telas | Série de rodadas (R); Relógio da rodada (25 s); Oficina de combos (O) | Diferença mínima para ganhar no relógio (**novo**) |
| Lançamento | Força do lançamento | Força do lançamento do jogador (**novo**; antes em "Outros" como "Forca jogador") |
| Giro e batidas | Teto de força só no 1º choque; Giro perdido na parede; **Giro conservado na batida** (novo no Em teste) | - |
| Ímã do centro | Ímã do centro | Força do ímã; Onde o ímã começa; Ímã mais forte em quem corre na borda (os 3 antes eram "Aceleracao", "Inicio", "V referencia" em "Outros") |
| Atributos e dano | Atributos v3 (notas de 0 a 10); Atributos pelo tipo; **Modelo dos status** (3 botões: Como hoje / Conserto mínimo / Parcela do impulso, cada um com a frase do que faz); **Handicap de massa** (slider 0–4, 0 = desligado) | Força das notas (sob o v3) |
| Estabilidade do bey | Eixo firme; Firmeza no cone; Folga do eixo firme | - |

Renomeados (nome antes → depois): "Atributos v3 (notas 0–10)" → "Atributos v3 (notas de 0 a 10)"; "Inclinar / órbita (W centro, U borda)" →
"Inclinar (W para o centro, U para a borda)"; "Status por golpe (ATK, SPD)" → "Notas mudam o golpe (ATK e SPD)"; "Barra começando vazia"
→ "Barra de energia começa vazia"; "Série ao vivo" → "Série de rodadas"; "Giro na parede" → "Giro perdido na parede"; "Teto só no 1º choque" →
"Teto de força só no 1º choque"; "Força do lançamento" (igual, agora com o número do jogador junto); "Modelo" → "Modelo dos status"; "Handicap massa" →
"Handicap de massa"; "Forca" → "Atração entre os beys"; "Escala por batida" → "Dano extra por batida"; "Teto por batida" → "Limite do dano
extra"; "Rampa do 1º choque" → "Tempo até o dano extra valer"; "Piso/Teto atributo" → "Atributo mínimo/máximo (fórmula de hoje)".

O que o Atributos v3 passa por cima (conferido em `atributos-arcade.ts` e `arcade-status.ts`): atributos pelo tipo, o modelo dos
status, o piso e o teto. Com o v3 ligado essas linhas ficam apagadas, com "não vale com Atributos v3 ligado". O handicap vale.

### Saiu da J (continua no F1, mesmos valores)

- 13 números da fórmula dos atributos: Atk/Def base e topo, Sta base e topo, pesos (borracha, forma, redonda, smash), empurrão do tipo, limites mínimo e máximo (o piso e o teto ficaram, como "Atributo mínimo/máximo").
- `arcade.lancador.forcaMin` e `forcaMax` (a faixa do puxão da CPU).
- `choque.forca`, `jogo.velocidade`, `estabilidade.amortecimento`, `estabilidade.firmeza` do Avançado: já são o Ajuste fino (Força das batidas, Velocidade, Cambaleio, Facilidade de ring-out) ou o Em teste (firmeza).
- `choque.soPrimeiro`, `giro.parede`, `giro.conservar`, `estabilidade.folga`, `atributos.formulaTipo`, `atributos.modelo`, `lancador.ligado`, `imaCentro.ligado`: eram interruptores repetidos no Avançado; ficam só no Em teste.
- A data em cada linha e o "Desligado = como era antes." repetido (o subtítulo da seção diz uma vez).

## Mudança de código, em uma frase por arquivo

- `em-teste.ts`: grupos, nome e frase novos, `numeros`, `opcoes`, `soNumero`; ids mantidos; `anuladaPeloV3`. `ligar` e `doTuning` intactos.
- `em-teste-ui.ts`, `linha-slider.ts` (novo), `avancado.ts`, `categorias.ts`: a UI do Em teste em grupos; a linha de slider compartilhada; o Avançado com lista curada (`GRUPOS_AVANCADO`) no lugar do prefixo da chave.
- `textos.ts`, `textos-novos.ts` (novo): texto de todo item visível; `curtaDe`. **O F1 lê o mesmo `TEXTOS`**: os nomes novos aparecem lá também (efeito colateral, melhora).
- `modelo.ts`: `curta` no slider; `controles.cpu.nivel` entra em `CONTROLES_NUMERICOS` (valor, não golpe).
- `index.html`, `painel.css`: botões de ação no topo; Em teste depois de Sensação e Ajuste fino.
- `botoesArcade`, o canal e o protocolo não mudaram: o que some da J some só da vista.

## Dúvidas que são decisão do dono

1. **Ordem das seções.** Pus Sensação e Ajuste fino antes do Em teste (o Em teste ficou com 25 linhas e empurrava os dois para o meio da página). Se você prefere o Em teste em cima, é só trocar dois blocos no `index.html`.
2. **Eixo firme e Firmeza no cone** estão no Em teste mas já vêm ligados no tuning (100 e 3), então não são "novidades desligadas". Elas repetem o Ajuste fino (Cambaleio e Facilidade de ring-out). Manter como atalho, ou tirar do Em teste?
3. **13 números dos atributos** fora da J: sem problema, ou algum você mexe jogando (por exemplo o "Limite max/min", que limita o ajuste por bey)?
4. **Handicap de massa:** deixei só o slider (0 a 4), porque o documento do balanceamento mediu em β = 4 e concluiu "insuficiente sozinha"; não há valor "ligado" recomendado.
5. **Modelo dos status:** com o v3 ligado ele não vale (o v3 usa a parcela do impulso). O modelo 1 ainda faz sentido manter na J, ou só o 2 e o v3?
6. **Plano dos golpes:** duas fases × teleguiada e "a barra cheia só libera o Especial?" continuam como avisos sob a linha.
7. **Nível da CPU** não é salvo pela J (como toda `controles.*`): é no F1 > Salvar.
