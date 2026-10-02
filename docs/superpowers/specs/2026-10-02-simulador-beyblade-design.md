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
3. **Determinismo na mesma máquina e no mesmo navegador.** **[emenda]** Sem trig própria nem lint de `Math.sin`: isso só importaria para jogo online ou troca de replay entre máquinas, que estão fora do escopo. Se um dia entrarem, a trig própria e o lint voltam.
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

O 1B (bey × bey, roda × chão, arena, ES, bancada e calibração) divergiu da spec e do plano nos pontos abaixo. Cada item diz o que estava escrito, o que foi feito, por quê e em que commit. O plano `2026-10-02-subprojeto-1b-batalha-e-calibracao.md` já traz as divergências 1 a 5 na seção "Antes de começar"; aqui elas ficam reunidas, com as que apareceram depois. **[emenda]**

### Contorno e contato

- **Borracha da L-Drago II pela malha, não por raio.** O plano marcava como borracha o contorno com raio ≥ 19,5 mm. Isso cobria 0,93 da volta e errava a borda de ataque de cada lobo, que é plástico duro. Agora a borracha é a malha `mesh0_CW_L_Drago2_1A_Mat` do dump, a camada mais externa, em 0,727 da volta. A Fandom diz que a borracha "cobre quase toda a circunferência". Commit `01cb51c`; plano corrigido em `c5a6f8d`.
- **Contornos gerados ficam em metros.** O teste do plano estava em mm. A unidade segue a regra SI da §4 (`01cb51c`).
- **Contorno × chão usa só o casco convexo do perfil.** Só os círculos do casco podem tocar um plano. Em cada um, 32 amostras acham a região de contato e um refino analítico acerta o ponto. A normal é projetada para ser tangente à borda. A fidelidade achou o bug: com a normal bruta, a borda girando (~11 m/s) entrava na normal, e um raspão virava coice que jogava o bey para cima a 2,4 m/s. Depois da correção, o Pegasus sozinho deixou de sair em ~1 s (0 de 5 sementes) e a mediana do duelo foi de 1,5 s para ~12 s (`d78f56c`).
- **Coeficientes próprios do estádio.** O atrito e o quique do contorno contra o estádio ficam em `Arena.contato`, por material do bey (`estadios.<id>.contato.<material>.*`). Ficam separados dos pares bey × bey, que são de `data/fisica.ts` (`d78f56c`).

### Bey × bey

- **Penetração corrigida na posição.** A correção vem depois de integrar e não gera velocidade de bias, para não virar energia cinética. A profundidade que vai ao laço é a do raio atual; o raio varrido só serve para detectar o dente que gira até o contato no tick. Medido num duelo: a energia total cai em todo tick, e o recuo grande vem do atrito nas faces das lâminas (`002a64e`).
- **Normal 3D pela inclinação do perfil (além do plano, a pedido dele).** A normal do contorno tem a inclinação do perfil (∂r/∂y por diferença central entre faixas, com teto de 60° nas quinas). A face que estreita para cima levanta o outro bey (upper); a que alarga o afunda (smash) (`7bc48ce`).
- **Restituição que cai com a velocidade (além do plano).** Acima da velocidade de escoamento, e = e0·(vY/v)^(1/4) (Johnson 1985, *Contact Mechanics*, §11.4). É opcional por par (`ParContato.escoamento`) e está nos dados de metais, plásticos e da tigela do BB-10 (`7bc48ce`).

### Fim de rodada

- **Sleep out vem da física.** Com o contorno tendo resposta de verdade, o bey que perde giro deita na borda, no ângulo de repouso do casco (~33–37° nos 4 beys). O atrito da borda tira o giro até `sem-giro` e o bey para. A spec só dizia "parou de girar". O `tombou` (inclinação > 60° com o contorno no chão) fica para o bey virado (`3198c21`; plano em `5f254fd`).
- **ES (ponta solta) no modelo quase estático.** A ponta solta não ganhou um grau de liberdade próprio, rígido demais para 2 kHz. O raio de giro efetivo da ponta é min(μ·raioGiro, μi·ri)/μ, o que dá o torque min(μ·N·raioGiro, μi·N·raioInterno) (`ccc8e51`).

### Calibração

- **Arcade com física boa (decisão dele em 02-10-2026).** A física continua consistente: não cria energia e é determinística. Mas a calibração aceita alvos de jogo (`fonte('design')`) e faixas além do real, por exemplo `arK1` descendo a 1e-8 e o `raioGiro` das pontas a 0,01–0,02 mm. Isso substitui "calibrar só dentro da faixa com fonte" para os parâmetros de jogo. Os comportamentos de fidelidade continuam sendo só conferência, nunca alvo (`d78f56c`, `4e77def`).
- **Alvos em `src/tools/calibrar/alvos.ts`.** O plano dizia `data/calibracao/alvos.ts`. O loader de `data/` recusa arquivo fora das rotas (`4e77def`).
- **Alvos com fonte:** Pegasus sozinho de 20 a 69 s e Rock Leone de 150 a 300 s. **Alvos de jogo:** L-Drago (20–69 s), Libra (60–200 s) e nenhum bey se eliminando sozinho no lançamento normal (`4e77def`).

### A confirmar

Achados nos commits; não afirmo que sejam divergências até ele conferir.

- **Replay `duelo-pegasus-ldrago` (Tarefa 13 do plano).** `tests/replays/` só tem os quatro replays solo. O plano pedia o replay do duelo (semente 1, 30 s).
- **Primeira rodada da fidelidade.** O commit `2867b72` registra que passavam 3, 9, 21 e 23, e falhavam 1, 2, 7, 10, 18 e 22, antes da calibração. Este rascunho não confere o estado final dos 10 comportamentos do critério de pronto (§9) depois do `4e77def`.
- **Detecção bey × bey.** A §4 diz "colisão varrida (CCD)". O `a2712cf` usa fase larga pelos centros e contorno com raio varrido por ±|ω|·dt, com contato especulativo até 3 mm. É varredura só na rotação, não no movimento do centro.
- **Portão 4 (colisão).** O `a2712cf` corrigiu o teste do plano em dois pontos, sem mudar tolerância: giro de 10 rad/s no caso "sem giro" e faixa centrada no centro de massa nesse caso.
