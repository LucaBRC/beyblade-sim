# Simulador de Beyblade (saga Metal): design

- **Data:** 02-10-2026
- **Estado:** design aprovado por seções no brainstorming e revisado por ele. Emenda de 02-10-2026 (plano enxuto do 1A) marcada com **[emenda]**.
- **Escopo:** projeto pessoal, sem fins comerciais e sem distribuição.

## 1. Visão

Um simulador de Beyblade da saga Metal (Metal Fusion, Masters, Fury), com nomes originais permitidos. Não é arcade: a batalha sai de uma física própria, fiel às peças reais. Tem efeitos especiais e é fácil de mudar sem quebrar.

Requisito de primeira ordem, nas palavras dele: "extremamente fácil de adicionar e alterar código e coisas, tudo bem definido nos seus bloquinhos pra não ficar espaguete".

### Vertical slice

| Bey | Tipo | Giro | Peças |
|---|---|---|---|
| Storm Pegasus 105RF | ataque | direito | Pegasus · Storm · 105 · RF |
| Meteo L-Drago LW105LF | ataque (spin steal) | esquerdo | L-Drago II · Meteo · LW105 · LF |
| Rock Leone 145WB | defesa | direito | Leone · Rock · 145 · WB |
| Flame Libra T125ES | stamina | direito | Libra · Flame · T125 · ES |

O estádio é o BB-10 (Attack Type), com 3 paredes e 3 saídas.

### Fora de escopo

- Desgaste de peça.
- Diferenças entre Hasbro e Takara Tomy (vale a especificação TT).
- Burst, que é da série Burst.
- Jogo online.

## 2. Stack e alvo

- **Linguagem e app:** TypeScript, Vite e Three.js.
- **Ferramentas:**
  - Tweakpane no painel ao vivo;
  - zod para validar os dados;
  - Vitest para os testes;
  - um teste próprio de fronteiras para a arquitetura **[emenda]**.
- **Modelos:** Blender (com MCP e scripts Python sem janela) produz `.glb`.
- **Alvo:** GTX 1060 6 GB, 1080p, 60+ fps (monitor de 165 Hz).
- **Pasta do projeto:** `D:\beyblade\sim\`. O acervo de referência fica fora do repositório, em `D:\beyblade\acervo\`.

## 3. Arquitetura em blocos

```
src/core     matemática determinística (vetor, quatérnio, trig própria), PRNG   → nada
src/sim      física: corpo, contato, pontas, rodas; emite FATOS                  → core
src/content  zod + leitura de data/; compila para o BeySpec do sim               → core, tipos do sim
src/game     partida: seleção, lançamento, placar, CPU, especiais                → core, sim, content
src/render   Three.js; só lê o snapshot                                          → core, tipos do sim
src/audio    WebAudio; só ouve eventos                                           → tipos do sim
src/ui       HUD, menus, Oficina, radar                                          → comandos do game, leitura
src/tools    painel F1, replays, bancada sem tela (só em modo de desenvolvimento) → todos
src/app      composição; o único que conhece todos
data/        só dados (peças, beys, estádios, especiais, VFX, tuning)
assets/      .glb, texturas, sons
pipeline/    scripts TS (malha → geometria, bb_1 → mapa de altura) e Python (Blender, .glb)
tests/       unidade, determinismo, fidelidade, replays de referência
```

### Regras que mantêm os blocos separados

1. **Fila de comandos por tick.** Toda influência externa entra no sim por uma fila de comandos (lançamento, impulso do especial). A fila é gravada no replay; nada fura o sim.
2. **O sim emite fatos, o game pontua.** O sim diz "parou de girar" ou "saiu pela saída 2"; o game decide "sleep out, 1 ponto". Trocar a regra de pontuação não toca na física.
3. **Determinismo na mesma máquina e no mesmo navegador.** **[emenda]** Sem trig própria nem lint de `Math.sin`: isso só importaria para jogo online ou troca de replay entre máquinas, que estão fora do escopo. Se um dia entrarem, a trig própria e o lint voltam. **[emenda 03-10-2026]** Voltaram: o Node (V8 13.6) e o Chrome (V8 15.4) diferem em 1 ulp no `Math.sin/cos/atan2`, e a página de determinismo divergia no tick 5. Ver §11, "Física v1.0".
   - o sim não usa `Math.random` nem relógio: a aleatoriedade vem do PRNG com semente;
   - `sim/` não pode importar `three`;
   - o render nunca escreve no estado do sim.

### Travas contra espaguete

- **[emenda]** No lugar do dependency-cruiser, um teste próprio (`tests/arquitetura/fronteiras.test.ts`) trava as setas da tabela: quem importa quem, pacotes permitidos por bloco, máximo de 200 linhas por arquivo e toda pasta pertencendo a um bloco. Bloco novo = 1 linha na tabela do teste. O mapa e a receita de cada mudança ficam no `LEIA-ME.md` da raiz.
- Arquivo com no máximo ~200 linhas.
- Cada pasta tem um `LEIA-ME.md` de 5 linhas: o que faz, do que depende, como estender.
- Os arquivos de dados são descobertos sozinhos (`import.meta.glob` no navegador, varredura de `data/` no Node); não existe registro manual.
- Erro de dado aponta o arquivo e o campo.

### Como adicionar coisas

| Quero... | Faço |
|---|---|
| um bey novo | 1 arquivo em `data/beys/` que referencia as peças |
| uma peça nova | 1 arquivo em `data/parts/<tipo>/` mais o `.glb` gerado pelo `pipeline/` |
| uma mecânica nova de ponta | 1 arquivo em `src/sim/tips/` que implementa `TipModel`, 1 linha em `tips/index.ts` (o tsc acusa forma sem modelo) e um teste **[emenda]** |
| um especial novo | 1 arquivo em `data/specials/` (condição, custo, efeito, VFX) |
| um efeito novo de especial | 1 arquivo em `src/game/specials/effects/` |
| um VFX novo | preset em `data/vfx/`, ou código em `src/render/vfx/` |
| ajustar a física | F1 → Salvar, que grava em `data/` ou `data/tuning/` |

## 4. Física (`src/sim`)

### Estado e integração

- Unidades SI (m, kg, s). Os dados são escritos em mm e g, com os auxiliares `mm()` e `g()`.
- **Estado de cada bey:** posição, velocidade, quatérnio e ω 3D. As peças que giram soltas (ES, garras do C145, rolamentos) têm um giro próprio acoplado ao corpo, com atrito interno.
  - **[emenda]** O estado guarda o momento angular L, de onde sai o ω. Sem torque, a rotação do corpo simétrico é integrada pela solução **exata**: um passo implícito amorteceria o bamboleio de um bey a ~5.000 rpm em ~20 ms, a 2 kHz.
- **Passo fixo de 2 kHz** com colisão varrida (CCD) e PRNG com semente. O render roda separado e interpola.

### Contatos

- **Ponta × estádio:**
  - O estádio vira um mapa de altura tirado do modelo do dump (`bb_1`), **na escala do dump**: tigela de 330 mm e paredes externas de 357 mm.
    - As peças do mesmo dump batem com o real a ±0,06 mm, então o estádio provavelmente também está em 1:1.
    - Os 340 mm da Beywiki ficam registrados como `a conferir`, porque não dizem se medem a tigela, a crista ou a borda.
    - A escala do estádio é um campo do dado. Se ficar provado que são 340, a mudança é em um número só.
  - Cada tipo de ponta tem um modelo (flat, bola, afiada, borracha, solta) atrás da interface `TipModel`.
  - A força normal é calculada a cada passo, nunca como N = m·g.
- **Bey × bey:**
  - O contorno da roda é fatiado por altura e tirado do mesmo `.glb` do visual.
  - Impulso com atrito no ponto de contato.
  - Upper, smash, roubo de giro e a diferença entre giro igual e oposto saem da física, sem código especial.
- **Paredes e saídas** são geometria; o sim só relata o fato.

### Formato dos dados

```ts
// data/parts/tips/lf.ts
export default tip({
  id: 'lf', nome: 'Left Flat',
  massa: g(0.7, fonte('beywiki', 'Performance_Tip_-_Left_Flat')),
  forma: 'flat', raio: mm(3.2, fonte('dump-3ds', 'BO_LF.bcres')),
  atrito: faixa(0.35, 0.60, fonte('literatura', 'POM × PA')),
  modelo: 'assets/parts/tips/lf.glb',
})
```

Os números do exemplo são ilustrativos.

- Todo número físico leva `fonte(...)`; o zod recusa o arquivo sem ela.
- A inércia é calculada da malha × densidade e escalada para bater a massa medida.
  - **[emenda]** As malhas do dump não são fechadas: volume e inércia axial são confiáveis; centro de massa e inércia transversal são aproximados. Fechar as malhas é parte do subprojeto 2.
- Número incerto é `faixa(min, max)`. A calibração escolhe o valor dentro da faixa e grava em `data/tuning/`.
- O `content/` compila os dados num `BeySpec` puro, que é o único formato que o sim conhece.

### Fontes de dados

As fontes estão em `D:\beyblade\acervo\`, fora do repositório.

- **Dimensões:** vêm do dump do cartucho dele (Beyblade Evolution, 3DS): 194 modelos em mm. Os tracks batem com o nome com erro de até ±0,06 mm, e as rodas medem 44 a 50 mm.
- **Ponta RF:** veio das malhas imprimíveis (WeldedMetal, Hjekydell).
- **Massas:** wikis.
- **Comportamento e placares:** resultados da WBO, vídeos e literatura (`pesquisa-codex/`).
- **Gravação com os beys reais dele:** opcional, só para fechar um número que a internet não der.

## 5. Partida e controle (`src/game`)

### Fluxo

Título → Seleção → Lançamento → Batalha → Resultado → próxima rodada ou Revanche.

- **Seleção:**
  - adversário: CPU fácil, médio ou difícil, ou 2P no mesmo teclado;
  - bey pronto ou montado na Oficina, com o radar sobreposto;
  - especial ligado ou desligado.
- A partida vai a 3 pontos (5 pelos dados).

### Lançamento

O resultado das duas fases é um `LaunchParams`, igual para jogador, CPU e testes.

- **Fase 1, mira:**
  - Posição dentro da zona, inclinação de 0 a 30° e direção.
  - Bey de giro esquerdo usa o lançador esquerdo automaticamente.
  - No 2P, cada um mira escondido, um de cada vez.
- **Fase 2, tempo:**
  - "3, 2, 1, Go Shoot!" com duas barras ao mesmo tempo (P1 no Espaço, P2 no Enter).
  - Força de 60 a 100%. O erro de tempo também desvia o ângulo, pela semente.
  - Os dois beys saem no mesmo tick.

### CPU

- Usa o mesmo caminho do jogador.
- A estratégia (posição e inclinação da mira) depende do tipo do bey.
- A dificuldade muda só a precisão do tempo, nunca um atributo.
- Na Seleção, o jogador escolhe o bey da CPU ou deixa "surpresa" (sorteio pela semente).

### Batalha

- Não há controle. O especial é a única exceção:
  - a tecla acende quando a condição física se cumpre (ex.: Pegasus alto na rampa com mais de 60% do giro; L-Drago depois de roubar giro);
  - vale uma vez por rodada e custa ~10% do próprio giro em troca de um impulso;
  - entra no sim pela fila de comandos.
- **Câmera:** de transmissão, automática.
- **Replay:** determinístico, em câmera lenta, do golpe final.
- **Hitstop e tremor:** só no visual.

### Placar e regras

| Fato do sim | Resultado |
|---|---|
| saiu do estádio (ring out) | 1 ponto, como na WBO |
| parou de girar (sleep out) | 1 ponto |
| os dois param no mesmo tick | empate, relança |

- Os valores de ponto ficam em `data/`.
- Não há falta de lançamento.
- Há pausa e reinício.

### Radar hexagonal

Seis eixos: Ataque, Defesa, Stamina, Mobilidade, Equilíbrio, Peso. São **medidos** pela simulação sem tela, nunca digitados.

**Normalização:** contra um conjunto de referência fixo (os 4 beys do slice, congelados em `data/radar/referencia.ts`), não contra o roster inteiro. Assim o radar de um bey não muda quando outro bey entra no jogo.

| Eixo | Como é medido |
|---|---|
| Ataque | impulso médio entregue e taxa de ring out contra um adversário de referência |
| Defesa | deslocamento sofrido quando um atacante de referência acerta |
| Stamina | tempo de giro sozinho, com lançamento padrão |
| Mobilidade | velocidade média no estádio |
| Equilíbrio | variação da inclinação e recuperação depois do golpe |
| Peso | massa total |

O radar aparece em três lugares:
- na Seleção, vermelho × azul;
- na Oficina, antes e depois da troca de peça;
- no painel F1.

## 6. Visual e efeitos (`src/render`, `src/audio`, `src/ui`)

### Direção de arte (escolha dele): C sobre a base de A

- Peças com materiais realistas, fiéis quando o bey está parado ou devagar.
- Na batalha, a camada de transmissão: rastro colorido, bloom, luz de palco e placar no estilo campeonato.
- O especial pode ganhar um toque de anime (a fera).
- Os mockups estão em `D:\beyblade\acervo\mockups-arte\`.

### Caminho dos modelos

- `pipeline/` leva o OBJ do dump a `.glb` em metros: limpa a malha, põe a origem no eixo de giro e aplica os materiais.
- O contorno de contato da física sai do mesmo `.glb`.

### Giro na tela

Para evitar o efeito roda de carroça:
- abaixo de ~600 rpm, a geometria gira de verdade;
- entre ~600 e ~1.500 rpm, a geometria se mistura com um borrão radial;
- acima disso, fica só o borrão.

### Materiais e luz

- Zinco metálico, policarbonato translúcido e plástico fosco.
- Um holofote com 1 mapa de sombra, sombra de contato e bloom.
- Sem SSR, para caber na GTX 1060.
- O visual é uma camada trocável em `render/look/`.

### Efeitos

Todos são disparados pelos fatos do sim.

- Faísca proporcional ao impulso no choque metal com metal; puff no choque com borracha.
- Raspão, poeira, rastro de giro e clarão no ring out.
- Especiais com preset em `data/vfx/`. Os 12 `beyeffect/` do dump servem de referência.
- Partículas instanciadas, com presets de qualidade baixa, média e alta.

### Som

- O tom acompanha o RPM.
- Metal tine, borracha abafa, raspagem chia.
- Só ouve os eventos.

### HUD

HTML sobre o canvas: barra de giro, placar, tecla do especial e radar.

## 7. Comportamentos de fidelidade

Cada comportamento vira um teste em `tests/fidelidade/`, com uma faixa de tolerância.

**Slice**

- **1. Ataque flat:** RF e LF fazem a trajetória em flor e correm pela crista.
- **2. Spin steal:** o Meteo L-Drago, de giro esquerdo e com borracha, rouba giro dos de giro direito a cada contato.
- **3. Giro igual × oposto:** giro igual dá coice forte; giro oposto dá menos coice e mais troca de giro.
- **4. Stamina:** a ES gira muito mais tempo que o ataque.
- **5. Defesa:** o Rock Leone 145WB segura o centro e devolve o golpe.
- **7. Morte realista:** com o giro caindo, o bey inclina, a precessão cresce, a roda raspa e ele para.
- **9. O lançamento decide:** sliding shoot, inclinado e fraco produzem batalhas visivelmente diferentes.
- **10. O sentido da órbita depende do giro:** esquerdo contra direito se encontram de frente.
- **11. A ponta define o padrão:**
  - S parada no centro;
  - B e WB lentas;
  - F, RF e HF atacam;
  - RF é a mais rápida e cansa primeiro.
- **12. Recuperação:** bola e semi-flat se endireitam depois do golpe; a sharp balança.
- **14. Massa e inércia reais:** peso na borda gira mais e sai menos do lugar.
- **15. A altura do track decide onde o golpe pega.**
- **16. Peças soltas absorvem o golpe:** C145, ES.
- **18. A parede devolve e a saída elimina,** conforme o ângulo em relação às saídas.
- **21. Placar da saga Metal:** over finish (o mesmo que ring out), sleep out e empate; sem burst.
- **22. Escala e tempo 1:1:** ataque × ataque em segundos, stamina × stamina em minutos.
- **23. Variância:** o mesmo duelo não tem sempre o mesmo vencedor. O teste exige uma taxa de vitória dentro de uma faixa em 200 sementes.

**Segunda onda**

- **6. Inclinação da roda:** upper levanta, smash empurra.
- **13. Self-KO:** o atacante se joga para fora com o próprio recuo.
- **17. Modos:** Lightning com Upper/Rapid-Hit; Meteo com Assault/Rapid-Hit, com a borracha no anel L-Drago II.
- **19. Defeitos do BB-10:** a crista baixa às vezes não "agarra" o atacante.
- **20. O centro é calmo.**
- **24. O som segue a física.**

**Onda 4D**

- **8. Modos do 4D:** F:D troca de ponta quando o giro cai; peças soltas mudam como o bey recebe golpes. O esquema de peças já nasce preparado (rodas de várias peças, modos, peças soltas).

## 8. Testes, ferramentas e erros

### Testes

| Camada | Garante | Roda em |
|---|---|---|
| Unidade (Vitest) | matemática própria, contatos, cada `TipModel` | `npm test` |
| Determinismo (Node) | mesma semente + mesmos comandos = mesmo hash de estado depois de N ticks; replays de referência em `tests/replays/` | `npm test` |
| Determinismo (navegador) | a página de desenvolvimento `/tools/determinismo` roda os mesmos replays no navegador e compara com os hashes do Node | `npm run determinismo:navegador`, antes de cada marco |
| Arquitetura | tsc estrito, zod em todo `data/` e teste de fronteiras (imports entre blocos, tamanho de arquivo) **[emenda]** | `npm test` |
| Fidelidade | os comportamentos da seção 7, com 200 sementes sem tela | `npm run fidelidade` |
| Calibração | ajusta os parâmetros dentro das `faixa`, grava em `data/tuning/` e relata quais fontes pesaram | `npm run calibrar` |

Quando a física muda de propósito, `npm run replays:regerar` refaz os replays de referência e mostra a diferença para ele confirmar.

### Ferramentas (`src/tools`, fora do build final)

- **Painel F1:** parâmetros ao vivo. O Salvar grava no arquivo de dados por um plugin do Vite, e o jogo recarrega sem reiniciar.
- **Visão de depuração:** contatos, força normal, ω, mapa de altura, contorno de colisão.
- **Replay:** linha do tempo e avanço tick a tick. O arquivo guarda só a semente e os comandos.
- **`npm run bench -- <a> <b> -n 500`:** tabela de vitórias, tipo de finalização e radar.

### Erros

| Situação | Comportamento |
|---|---|
| dado inválido | o zod aponta arquivo e campo; o bey sai do menu com aviso e o resto funciona |
| NaN ou energia surgindo do nada | na versão de desenvolvimento, congela e salva o replay; na versão final, empate e log |
| determinismo quebrado | hash a cada 1.000 ticks no replay, mostrando o tick que divergiu |
| falta o `.glb` | cilindro com as medidas do dado, mais um aviso; a física não depende do visual |
| dado recarregado no meio da partida | a rodada reinicia |

## 9. Ordem de construção

Cada subprojeto ganha um plano próprio (`writing-plans`) e é implementado e verificado antes do próximo.

- **0. Acervo de referências.** Feito: rips de jogos, dump convertido, malhas imprimíveis, medidas, vídeo, regras e mockups.
- **1. Núcleo da física e esquema de peças.** **[emenda]** Dividido em dois planos:
  - **1A, fundação e um pião:** `core`, `sim` (ponta × chão), `content`, os dados do slice, o pipeline das malhas e do mapa de altura, a bancada de um bey, os replays e uma visão de depuração mínima (cilindros e mapa de altura em Three.js, em `tools/`). Passa por três portões analíticos (rotação livre, força normal, pião pesado).
  - **1B, batalha e calibração:** bey × bey e roda × parede (CCD), saídas e ring out, ES solta, bancada de 200 sementes, calibração e a página de determinismo do navegador.
  - Terminado (fim do 1B) quando os comportamentos 1, 2, 3, 7, 9, 10, 18, 21, 22 e 23 passam com Pegasus × L-Drago no BB-10, e o determinismo passa. É o recorte original da fatia; o 9 e o 23 saem quase de graça com a bancada.
  - **Teste de sensação** depois do 1B: dois beys se batendo com hitstop, faísca simples e som de rpm, com arte crua, para ele sentir a batalha antes do visual caprichado.
- **2. Pipeline de modelos:** dump → `.glb` → contorno de contato.
- **3. Render e VFX:** look C sobre A, giro com borrão, faíscas, rastros, câmera e replay.
- **4. Partida e UI:** fluxo, lançamento, CPU, especial, HUD, Oficina e radar.
- **5. Roster:** mais beys, segunda onda e onda 4D.

## 10. Protótipo antigo

`C:\Users\Luca\Documents\beyblade` (Gemini e Codex) foi aposentado em 02-10-2026, depois do 1A, com o OK dele: `main.ts` monolítico, escala 10×, Rapier e física duplicada. **[emenda]**

- Movido inteiro para `D:\beyblade\_legado\prototipo-gemini-codex\`.
- Aproveitam-se só a ideia do `TimeManager` (hitstop e trauma da câmera, agora só no visual) e `assets/meteo-ldrago-top-2d.png`, com cópia em `D:\beyblade\acervo\mockups-arte\`.

## 11. Emenda do 1B (02-10-2026)

O 1B (bey × bey, roda × chão, arena, ES, bancada e calibração) divergiu da spec e do plano nos pontos abaixo. Cada item diz o que estava escrito, o que foi feito, por quê e em que commit. O plano `2026-10-02-subprojeto-1b-batalha-e-calibracao.md` traz as divergências 1 a 5 na seção "Antes de começar"; aqui elas ficam reunidas, com as que apareceram depois. Revisada contra o código em 02-10-2026, no commit `479226c`. **[emenda]**

**Física v1.0 (03-10-2026):** o lote de física máxima e os planos `2026-10-02-fisica-v1.md` e `2026-10-03-fisica-v1-reta-final.md` mudaram vários itens abaixo; o que vale hoje está na subseção "Física v1.0", no fim. Os itens antigos ficam como registro.

### Contorno e contato

- **O contorno vem do OBJ do dump, não do `.glb`.** A §4 e a §6 dizem que o contorno sai do mesmo `.glb` do visual. O `.glb` é do subprojeto 2 (§9). No 1B o pipeline fatia direto as malhas do dump: 128 ângulos por fatia, fatias de 1 mm, em `data/contornos/*.gerado.ts` (`01cb51c`, `pipeline/medir-contornos.ts`). Quando o subprojeto 2 chegar, o contorno passa a sair do `.glb`.
- **Borracha da L-Drago II pela malha, não por raio.** O plano marcava como borracha o contorno com raio ≥ 19,5 mm. Isso cobria 0,93 da volta e errava a borda de ataque de cada lobo, que é plástico duro. Agora a borracha é a malha `mesh0_CW_L_Drago2_1A_Mat` do dump, a camada mais externa, em 0,727 da volta (93 de 128 ângulos; conferido nos dados gerados). A Fandom diz que a borracha cobre quase toda a circunferência. Commit `01cb51c`; plano corrigido em `c5a6f8d`.
- **Contornos gerados ficam em metros.** O teste do plano estava em mm. A unidade segue a regra SI da §4 (`01cb51c`).
- **Contorno × chão usa só o casco convexo do perfil** (`5ff5586`). Só os círculos do casco podem tocar um plano. Em cada um, 32 amostras acham a região de contato; depois até 3 refinos (`REFINOS`) acertam o ponto, repetindo enquanto aprofundam (esse laço é do `d78f56c`; antes era um refino só). A normal perde a componente na direção da tangente da borda e fica perpendicular a ela. A fidelidade achou o bug: com a normal bruta, a borda girando (~11 m/s) entrava na normal, e um raspão virava coice que jogava o bey para cima a 2,4 m/s. Depois da correção, o Pegasus sozinho deixou de sair em ~1 s (0 de 5 sementes) e a mediana do duelo foi de 1,5 s para ~12 s (`d78f56c`; números da mensagem do commit).
- **Coeficientes próprios do estádio.** O atrito e o quique do contorno contra o estádio ficam em `Arena.contato`, por material do bey (`estadios.<id>.contato.<material>.*`). Ficam separados dos pares bey × bey, que são de `data/fisica.ts`. Sem arena (testes), o sim usa o par do material com plástico (`d78f56c`; escoamento da tigela em `7bc48ce`).

### Bey × bey

- **Laço único de impulsos (não estava na spec).** Ponta × chão, contorno × chão e bey × bey entram no mesmo laço de impulsos sequenciais (estilo Box2D): 4 passadas, atrito de Coulomb em disco e atrito de giro, contato especulativo e correção de Baumgarte com teto de 1 m/s nos contatos com o chão (`3198c21`). Com um contato só, as contas são as do 1A, bit a bit, até a roda tocar o chão.
- **Penetração corrigida na posição.** A correção vem depois de integrar e não gera velocidade de bias, para não virar energia cinética. A profundidade que vai ao laço é a do raio atual; o raio varrido só serve para detectar o dente que gira até o contato no tick. Medido num duelo: a energia total cai em todo tick, e o recuo grande vem do atrito nas faces das lâminas (`002a64e`).
- **Normal 3D pela inclinação do perfil (além do plano, a pedido dele).** A normal do contorno tem a inclinação do perfil (∂r/∂y por diferença central entre faixas, com teto de 60° nas quinas). A face que estreita para cima levanta o outro bey (upper); a que alarga o afunda (smash). A profundidade vai ao longo dessa normal (`7bc48ce`, `normalNoPonto`).
- **Restituição que cai com a velocidade (além do plano).** Acima da velocidade de escoamento, e = e0·(vY/v)^(1/4) (Johnson 1985, *Contact Mechanics*, §11.4). É opcional por par (`ParContato.escoamento`). Tem escoamento: metal × metal, metal × plástico, plástico × plástico e, na tigela do BB-10, os contatos de metal e de plástico. Os pares com borracha não têm: a restituição fica constante (`7bc48ce`, `data/fisica.ts`, `data/estadios/bb10.ts`).

### Fim de rodada

- **Sleep out vem da física.** Com o contorno tendo resposta de verdade, o bey que perde giro deita na borda, no ângulo de repouso do casco (~33–37° nos 4 beys, medido na Tarefa 4). O atrito da borda tira o giro até `sem-giro` e o bey para. A spec só dizia "parou de girar". O `tombou` (inclinação > 60° com o contorno no chão) fica para o bey virado (`3198c21`; plano em `5f254fd`). O tempo deitado depende do atrito: nas sementes 1, 3, 4 e 5 do Pegasus sozinho, no ponto médio das faixas, ele ficou de 0,4 a 4,3 s deitado antes de parar.
- **O placar trata os dois motivos de parada como sleep out.** O fato `parou` vale sleep out tanto com `sem-giro` quanto com `tombou`. A spec não distingue (`842f15b`, `src/game/placar.ts`).
- **ES (ponta solta) no modelo quase estático.** A ponta solta não ganhou um grau de liberdade próprio, rígido demais para 2 kHz. O raio de giro efetivo da ponta é min(μ·raioGiro, μi·ri)/μ, o que dá o torque min(μ·N·raioGiro, μi·N·raioInterno) (`ccc8e51`). O eixo interno entrou nos dados da ES com atrito 0,05–0,30 e raio 0,5–1,5 mm (`c6c7258`, `data/parts/tips/es.ts`); até esse commit o atrito interno era 0.

### Estádio, lançamento e ferramentas

- **Saídas medidas no mapa de altura (divergência 3 do plano).** A spec diz que paredes e saídas são geometria. O `content` mede as saídas num anel de 172 mm do mapa de altura (720 amostras; saída = onde a altura cai abaixo de metade da parede), e o `raioFora` vem do dado (185 mm). Não há arquivo novo do pipeline (`c6c7258`, `src/content/compilar-arena.ts`).
- **A página de determinismo lê os replays por `import.meta.glob` (divergência 4 do plano).** Isso não é um import e está registrado na tabela de fronteiras (`64feeb2`, `tests/arquitetura/fronteiras.ts`).
- **`LaunchParams.fase` (campo novo no contrato).** A roda sai girada em torno do próprio eixo, para decidir que parte do metal encara o outro bey. É opcional (padrão 0) e a perturbação pela semente a sorteia por último, sem mudar os outros sorteios. A §5 não lista esse campo (`314ed98`, `src/sim/comandos.ts`).
- **Semente por rodada na tela de batalha.** A tela usava sempre a semente 1 e o lançamento sem perturbação, e toda rodada saía igual. Agora R sorteia uma semente nova, Shift+R repete, e a semente aparece no HUD. Medido em 20 sementes: Pegasus × L-Drago 13–7, Leone × Libra 9–11, L-Drago × Libra 8–12, Pegasus × Leone 17–3 (`314ed98`, números da mensagem do commit).
- **O `bench` não imprime radar.** A §8 diz "vitórias, tipo de finalização e radar". O `npm run bench` imprime vitórias, finalização (ring out, sleep out, empate, teto) e duração (mediana, p10, p90). O radar é do subprojeto 4 (`5d633d8`).
- **A visão de batalha ainda não é o teste de sensação.** A §9 pede hitstop, faísca simples e som de rpm. A visão de batalha tem dois beys, rastro, marcas de choque, câmera lenta e o placar. Hitstop, faísca e som não existem no código (`07e5655`).

### Calibração

- **Arcade com física boa (decisão dele em 02-10-2026).** A física continua consistente: não cria energia e é determinística. Mas a calibração aceita alvos de jogo e faixas além do real, marcadas com `fonte('design')` (só em faixa; o tipo entrou no `d78f56c`):
  - `arK1` desce a 1e-8 (real: 1e-7 a 1e-6) (`4e77def`);
  - o mínimo do `raioGiro` das pontas desce a 0,01 mm na ES e a 0,02 mm na LF, RF e WB (`4e77def`);
  - o atrito do contorno contra a tigela do BB-10 desce a 0,02 (metal e plástico) e 0,05 (borracha), para a borda deslizar na rampa em vez de rolar nela (`d78f56c`, `data/estadios/bb10.ts`).

  Isso substitui "calibrar só dentro da faixa com fonte" para os parâmetros de jogo. Os comportamentos de fidelidade continuam sendo só conferência, nunca alvo.
- **Alvos em `src/tools/calibrar/alvos.ts`.** O plano dizia `data/calibracao/alvos.ts`. O loader de `data/` recusa arquivo fora das rotas ("arquivo fora do lugar") (`4e77def`).
- **Alvos com fonte:** Pegasus sozinho de 20 a 69 s e Rock Leone de 150 a 300 s. **Alvos de jogo:** L-Drago (20–69 s), Libra (60–200 s) e nenhum bey se eliminando sozinho no lançamento normal, para os quatro (`4e77def`).
- **Calibrador em paralelo (além do plano).** As medidas rodam em `worker_threads` (padrão: núcleos − 1; `--workers 0` é o serial). O resultado é idêntico ao serial, porque as decisões entram na mesma ordem. `--rapido` é uma versão reduzida (1 chave, 2 iterações, teto 30 s) que só grava em `--saida <arq>`. O plano previa 3 arquivos em `calibrar/`; ficaram 8 (`718b294`).
- **Métrica do comportamento 2 trocada, por decisão dele.** O plano fixava as métricas antes da calibração. A antiga contava em quantos choques a L-Drago ganhava giro e não reagia ao atrito (21%, 33% e 24% com μ 0,05, 0,35 e 0,9). A nova pede ganho médio de giro por choque com borracha maior que 0 e pelo menos 2× o do controle de metal (`479226c`).
- **[superado em 03-10-2026: a calibração da Fase E foi gravada, ver "Física v1.0"]** **Nenhuma calibração foi gravada.** `npm run calibrar` grava `data/tuning/calibracao.ts`, mas esse arquivo não existe: em `data/tuning/` só há o `LEIA-ME.md`, e o git não mostra resultado commitado (nem no `master`). Sem ele, o dado usa o ponto médio de cada faixa (`resolver`, em `src/content/carregar.ts`). Os replays regerados no `4e77def` usam "os novos pontos médios".

### Física v1.0 (03-10-2026)

Decisão dele em 02-10: arcade com física boa. Primeiro a melhor física possível; depois os ajustes de jogo como dado. Tag `fisica-congelada-v1` (`fe97724`), calibração única em `4a504d4`, tag `fisica-v1.0` no fechamento.

**Contato e atrito**
- **Atrito acoplado na ponta (efeito Contensou)** pelas séries de Leine & Glocker 2003, com u = |v|/(|ω|a) calculado uma vez por passo (`60a637a`). Pressão uniforme na ponta plana e de Hertz na bola.
- **Arrasto do ar pela geometria** (disco laminar de Cochran, M = 1,935·ρ·√ν·ω^1,5·r⁴) com o multiplicador `fisica.arFormato` (design, 1–8), no lugar de k1/k2 (`f7012f2`).
- **Manifold de até 3 pontos por par** (bey × bey e roda × estádio), resolvidos em bloco (LCP), sem ganho de energia (`386f224`). Atrito em bloco (Moreau) ligado; o contato macio (Soft Step) existe mas fica **desligado**, porque o especulativo rígido não deixa a borracha comprimir (`bcc3b8f`, `a3df0b0`). Warm start desligado.
- **Restituição conferida contra o Rapier** e teto e ≤ 0,9 (`40226d2`). O oráculo MuJoCo (`963469e`) bate com a conta analítica a 1e-13 nos choques; o MuJoCo se afasta no choque de mesmo sentido (e = 1,06: o contato macio dele cria energia).
- **Normal do degrau do contorno** ("dy no teto"): cada lado é classificado pelas faixas vizinhas; os dois lados concordando, a diferença central de sempre; só um íngreme, a inclinação do lado liso; os dois íngremes e discordando, quina (`6735f65`, `6183159`).

**Ponta e chão**
- **Ponta plana contra o chão real** (borda e face amostradas, não o plano tangente no centro) (`df753d5`). Centro de pressão pela **lei de Johnson** da punção plana inclinada: M = (4/3)·E*·a³·θ, descola em θt = N/(4·a²·E*) (`9bc3d60`).
- **Raio da ponta = fim da face plana** (a_face): LF 2,66 mm (dump), RF faixa 1,73–2,05 mm (duas malhas STL, sem medida física; decisão dele) (`c612fa1`).
- **Estádio em mm reais** (BB-10 do dump 3DS em escala 1,0; o "34 cm" da wiki não tem método) com a **Tornado Ridge** em ressalto (`e432359`, `5e7d505`). **Chão composto:** a grade guarda a base lisa e soma o relevo analítico da crista na consulta; a normal na crista erra ≤ 5° (antes 12–20°) e o D4c é medido no ponto tocado (o fato `contato` ganhou `tocado`) (`dadc25d`).
- **Massa por voxel** com número de enrolamento nas malhas abertas (`3b33e0d`); **peças na altura real da montagem** (pilha por assento) (`a3df0b0`).

**Determinismo**
- **Trigonometria própria** (porte do FreeBSD msun/fdlibm) em `src/core/trig` (`54a380c`). As 56 chamadas do `Math` saíram do sim, do core e do content (`358dcc9`); o teste `tests/arquitetura/sem-transcendentais.test.ts` percorre a árvore do TypeScript e barra chamada nova. Os 6 replays dão o mesmo hash no Node e no Chrome headless.
- **Passo configurável** (`m.dt`, padrão 1/2000; o hash só inclui o dt fora do padrão) (`7b5188a`). **Convergência:** o 1º choque bey × bey é caótico (1 ppm no dt muda o coice em até 10×), mas a média do coice sobre 30 sementes é a mesma a 2, 8 e 16 kHz (5,12 / 5,29 / 5,02 ×10⁻² N·s). O passo da v1.0 fica em 2 kHz. Ferramenta: `src/tools/diag/passo/`.

**Fatos, customização e ferramentas**
- **Fato `contato` contínuo e comando `impulso`**, fora do hash (`4bb27bb`); camada de VFX por percentil dos fatos (`0e05a1c`; limiares refeitos na Fase E, `a5f5cf9`).
- **Catálogo de parâmetros gerado** (`docs/parametros.md`, `npm run catalogo`) e `data/arcade.ts` (`77f68df`); painel F1 ao vivo com Salvar (`6e03578`); LEIA-ME de cada bloco (`7e3382f`, `fe97724`); arena de laboratório paramétrica (`df753d5`); modelos `.glb` na batalha (`8446e6f`).
- **Visualizador de replay** (Tarefa 13): `?replay=<nome>` na batalha, com o hash conferido ao vivo a cada 1000 ticks; `.` e `Shift+.` avançam 1 e 10 ticks com a pausa (`879afc1`).

**Fase E (medida em `4a504d4`)**
- Vazão estrita 11 547 ticks/s (piso 10 000).
- **Calibração única:** perda 0,133 → 0,000; mudaram o atrito do metal na tigela (0,0375) e a WB (μ 0,1075, raioGiro 0,089 mm); o resto ficou no ponto de partida. Alvos: Pegasus sozinho 43,8 s, Leone 160,3 s, L-Drago 51,2 s, Libra 95,3 s, nenhum autoKO.
- **Fidelidade: passam 3 de 16** (3, 9, 21). Nenhum foi alvo de calibração; cada falha é achado com decisão dele (tabela no relatório do vault, `fisica/fidelidade-resultados`). As principais: a borracha não comprime (2), a WB não centraliza (12), o eixo da ES nunca limita com o raioGiro de design (16), a RF freia antes da saída (18), Pegasus × L-Drago 84–17% (23, antes 74–26), e o 15 mede uma premissa que não vale para roda alta.
- Bancada P×L (200): mediana 28,0 s, 30% ring out. Variedade (20 sementes por par): nenhum 20–0 (o mais desigual, P×Leone, 16–4).

**Conteúdo depois do congelamento:** 5 beys novos sem 4D, com as 25 peças do dump (`898e4ae`): Dark Wolf DF145FS, Flame Sagittario C145S, Dark Bull H145SD, Galaxy Pegasus W105R2F e Ray Unicorno D125CS. Os gimmicks dos tracks (asas, chifres, garras, disco livre) ficam rígidos. As pontas novas não têm alvo de calibração e ficam no meio da faixa. O Earth Eagle 145WD entrou em seguida (merge de 03-10-2026) com a face Eagle em 1 g: nenhuma fonte publica o peso, e a regra do dono é que toda face tem o mesmo tamanho (as 8 faces com peso publicado dão 1,0 g). São 10 beys.

**Fica para a v1.1:** inércia completa; borracha que comprime (especulativo macio ou sub-passos no choque); o que ele decidir sobre cada comportamento que falha.

### Resolvido desde o rascunho

- **Replay `duelo-pegasus-ldrago` (Tarefa 13 do plano).** Existe em `tests/replays/`: BB-10, semente 1, 60.000 ticks (30 s), com os lançamentos do próprio duelo (`175ddd4`, merge `394ae66`). Foi regerado quando a fase entrou no lançamento (`314ed98`). `npm test` passa: 37 arquivos, 299 testes.
- **Portão 4 (colisão).** O `a2712cf` corrigiu o teste do plano em dois pontos, sem mudar tolerância: giro de 10 rad/s no caso "sem giro" e faixa centrada no centro de massa nesse caso. O plano foi corrigido junto, em `5f254fd`.

### A confirmar

Achados no código e no git; não afirmo que sejam divergências até ele conferir.

- **Estado da fidelidade (§9).** O `2867b72` registra a primeira rodada, antes da calibração: passavam 3, 9, 21 e 23; falhavam 1, 2, 7, 10, 18 e 22. Na revisão de 02-10-2026, sem calibração gravada (ver acima), `npm run fidelidade` não terminou em 600 s:
  - falham, no que rodou: 1 (3 pétalas na semente 4), 2 (ganho de −3,54 rad/s com borracha contra −5,74 de controle), 7, 10 (menos de 2 voltas: Pegasus nas sementes 1 e 5, L-Drago nas 3 e 5) e 18 (nenhuma saída elimina);
  - 3, 9, 21, 22 e 23 não concluíram: o `duelo.fid.ts` roda 200 duelos antes do primeiro teste e não os terminou em 590 s, rodando sozinho; o `giro.fid.ts` foi cortado no teste 3.

  Como medida solta (não é o teste), `npm run bench` com 30 sementes de Pegasus × L-Drago deu 73% × 27%, mediana de 13,1 s, 40% ring out e 60% sleep out, sem teto nem empate.
- **[resolvido em 03-10-2026]** **Determinismo no navegador.** O critério do 1B (§9) inclui `npm run determinismo:navegador`. Esta revisão não o rodou; `npm test` cobre só o Node. Hoje os 6 replays dão o mesmo hash no Chrome headless (ver "Física v1.0").
- **Detecção bey × bey.** A §4 diz "colisão varrida (CCD)". O `a2712cf` usa fase larga pelos centros e contorno com raio varrido por ±|ω|·dt, com contato especulativo até 3 mm (`MARGEM`, que cobre ~6 m/s de aproximação a 2 kHz). É varredura só na rotação, não no movimento do centro.
- **Roda × chão e roda × parede sem varredura.** A §9 diz "roda × parede (CCD)". O contato do contorno com o chão só existe com penetração (`fundo > 0`): não há margem especulativa nem varredura (`src/sim/contato-roda-chao.ts`).
