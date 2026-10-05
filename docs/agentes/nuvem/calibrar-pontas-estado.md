<!-- claude---(calibrar-pontas) estado da trilha para retomar sem se perder; atualizar a cada etapa -->
# calibrar-pontas: estado da trilha (05-10-2026)

Ponto de partida para quem retomar esta trilha (eu numa sessão nova, o coordenador ou o dono). Os detalhes e números
estão nos resultados de cada etapa:
- `calibrar-pontas-resultado.md`: 1ª tentativa, **descartada pelo ruído**;
- `calibrar-pontas-2-resultado.md`: ruído e calibrador arrumado;
- `calibrar-pontas-3-resultado.md`: calibração da opção B;
- `calibrar-pontas-4-resultado.md`: auto-KO e normal do choque;
- `calibrar-pontas-5-resultado.md`: crista que segura e parado que segue.

## Onde está

- **Branch:** `trilha/calibrar-pontas`, a partir do `origin/master` d3e83b2. Não há merge nem PR. O WIP antigo de outro
  agente que estava nesse nome foi guardado em `trilha/calibrar-pontas-wip-antigo`.
- **Papel desta trilha** (decisão do dono): **física e pontas**. A gameplay e o Arcade ficam com a sessão "diagnóstico /
  gameplay" (`session_015nihNcoCg9YQedAafR48QF`, branch `claude-gameplay-batalhas`, a partir do master). O dono liberou
  a conversa direta entre as duas sessões (`send_message`) enquanto estiver fora. Ninguém mexe nos arquivos do outro.
- **O vault** (`D:\Obsidian_claude`) não existe na nuvem. O coordenador copia este arquivo para lá quando voltar.

## O que mudou (em relação ao master)

1. **Física, já valendo na branch:**
   - `fisica.arFormato` 4,5 → 1;
   - raioGiro das 35 pontas calibrado por família de ponta. O μ não mudou.
   - Faixas do tempo solo: borracha 20–69 s, flat de plástico 40–120 s, bola 150–250 s, stamina 250–380 s (stamina >
     defesa, decisão do dono).
   - 43 de 46 beys na faixa. A xf e a x-d tombam cedo e ficam fora.
   - Replays, âncora sem manifold e catálogo regerados.
2. **Opção nova, DESLIGADA:** `fisica.choqueNormalLimitada` + `fisica.choqueTangenteMax`. Explicação na seção abaixo.
3. **Calibrador** (`src/tools/calibrar/`):
   - alvos por ponta (`alvos-pontas.ts`);
   - mediana de 10 sementes;
   - busca por faixa no raioGiro, com passo de no máximo ×3 e partida exata;
   - auto-KO por taxa, com tombo só acima de `GIRO_TOMBO_KO` = 20 rad/s;
   - `npm run calibrar:ruido`;
   - o arquivo gerado mantém as chaves de hoje.
4. **Duas opções novas, DESLIGADAS** (`f81bda0`, pedido do dono de 05-10; medida em `calibrar-pontas-5-resultado.md`):
   - `fisica.cristaSegura` + `cristaSeguraVelocidade`: a Tornado Ridge segura quem sai andando (`src/sim/crista-segura.ts`).
   - `fisica.paradoSegue`: na batalha, o bey parado segue com colisão e desliza até assentar (`fim-corpo.ts`).
5. **Vermelho:** 10 testes da camada Arcade (o ar e os raioGiro mudaram).
   - A sessão de gameplay consertou 9 na branch dela (STA relativo ao elenco e cenários com lançamento explícito).
   - Falta "Diablo com STA no teto", que depende da estabilidade da x-d.

## Por que o choque (a explicação)

**O defeito.**
- No choque bey × bey, o empurrão vai na normal da superfície no ponto de contato (`normalDoContato`, em
  `src/sim/normal-contato.ts`).
- A roda tem dentes, então o ponto costuma cair no **flanco inclinado** de um dente, e a normal passa longe do eixo:
  - o empurrão ganha **braço** e funciona como alavanca;
  - ele tira giro e põe esse giro em velocidade;
  - tudo isso **num tick só** (0,5 ms).

```
  bate de frente (normal radial)        bate no flanco (normal inclinada)
          → ●                                   ↘ ●
  passa perto do eixo: afasta,           passa longe do eixo: alavanca,
  mexe pouco no giro                     troca giro por velocidade
```

**O que isso causa** (medido pela sessão de gameplay e por mim):
- o bey vai de 0,43 para 3,0 m/s num tick e voa 5 cm;
- 64% da perda de giro no choque vem do braço, não do atrito;
- 67% das batalhas têm saída da arena até 1,5 s depois do 1º choque;
- Pegasus × Leone: 0,6 s de mediana, 98% por saída da arena.

Por isso a calibração das pontas quase não mudou a duração do DUELO: o solo ficou 3× mais longo, mas a luta acaba antes
de o giro importar.

**Por que é exagero do modelo, e não física.**
- O choque de flanco existe de verdade: é o smash.
- Mas, na peça real, o contato dura mais e o plástico deforma; a energia não passa toda num instante com o braço
  máximo.
- O contato macio, que espalharia o empurrão no tempo, foi "testado" pelo coordenador e não mudou o choque
  (`data/fisica.ts`, `contatoMacio.ligado = false`). **Correção de 05-10 (revisão total):** pelo plano f2b-ligar, o
  especulativo rígido segura antes de a mola agir. Esse teste mediu o especulativo, não a maciez, e **não prova** que o
  contato macio não resolveria o choque. Continua não testado de fato.

**A opção.**
- Limita o ângulo entre a normal horizontal e a radial do bey atingido a atan(`choqueTangenteMax`), em
  `limitarNaRadial`.
- A vertical fica, a norma volta a 1, e a conta usa só + − × ÷ e sqrt.
- Desligada, o spec não ganha o campo e tudo fica igual, bit a bit.

**Medida:**

| valor | o que acontece |
|---|---|
| desligado | Pegasus × Leone 0,6 s, 98% por saída; o smash existe |
| 0,36 (≈ 20°) | quase igual ao desligado |
| **0,18 (≈ 10°)** | Pegasus × Leone 11 s, 50% por saída; o smash fica (com giro igual, o coice é 2,3× o do giro oposto); **nenhum comportamento de fidelidade que passava quebra** |
| 0 (radial pura) | luta bem mais longa (Libra × Leone 92 s), mas **o smash some** e quebram os comportamentos 3 e 9 |

**O porém para o jogo** (medida da sessão de gameplay, na tela):
- com 0,18 e sem golpes ativos, as saídas da arena caem de 24% para 3%, e o ataque perde a principal forma de vencer;
- com a Investida da CPU, elas voltam a 27%.

Recomendação da física: **0,18**. O jogo pode precisar de uma regra do Arcade que devolva as saídas da arena; isso é da
sessão de gameplay.

## Por que a xf e a x-d tombam (diagnóstico de 05-10)

- Rastro do Mercury 85XF e do Diablo X:D no solo: cruzam a crista (r = 125 mm) a 0,1–0,3 m/s, andando (na ponta ou na
  roda), e rodam por fora em r = 128–141 mm a ~1,2 m/s com a **roda** apoiada na tigela (a ponta fora do chão). O giro
  cai de 450 para 40 rad/s em 10 s e eles deitam. O Pegasus 105 fica por dentro e vai para o centro.
- **É geometria:** com a ponta a 130–135 mm, a tigela sobe 10–14 mm sob a borda da roda (raio ~24 mm), e a roda do 85
  fica só 8,6–10,8 mm acima da ponta (x-d: 12,7; 105: 15; 145: 15,2–15,8). Por fora da crista, o bey baixo só fica de
  pé apoiado na roda.
- Os 2,12 mm da crista não seguram: muitos cruzam com a ponta fora do chão. A saída por golpe cruza **no ar** a
  0,5–3 m/s; a saída sozinho, a 0,1–0,4 m/s, apoiado. Daí a regra: frear só quem está apoiado e devagar.
- 4 versões (detalhe no resultado 5). A do commit (4ª, pedido do dono: "não pode perder momentum nem giro") **guia**: o
  que sai da radial entra na tangencial (|v| igual) e o giro não é tocado. Antes disso: na subida de dentro (2,5 mm), quem chega abaixo de vPassa (no chão ou
  no ar) para antes do pico, e a parede dá a curva de quem corre colado. Quem chega com vPassa ou mais passa sem perder.
- **Com 0,6:**
  - solo: auto-KO de 0/10 nos 5 beys baixos;
  - duelos (4ª versão): as saídas por golpe ficam em 46 de 60 (eram 47), e o auto-KO vai de 3 para 0;
  - fidelidade: os mesmos 5/16. Nos duelos Pegasus × L-Drago da fidelidade, as saídas caem de 19 para 9 (a LF corre
    colada na crista);
  - o tempo solo da xf, da x-d e da wf sobe para 123–244 s. Ligar pede recalibrar o raioGiro delas.

## Quanto giro uma pancada tira (física pura, 05-10, pedido do dono via sessão de gameplay)

Medida: perda de |giro| por bey nos 20 ms depois do início de um choque (mediana, p90 entre parênteses). Bancada sem o
Arcade; sementes 1–10; script temporário, apagado.

| par | normal de hoje | normal limitada 0,18 | 0 (radial pura) |
|---|---|---|---|
| Pegasus × Leone (giro igual) | 32% (56%) | 14% (27%) | 7% (20%) |
| Libra × Leone (giro igual) | 47% (58%) | 17% (28%) | 6% (16%) |
| L-Drago × Libra (opostos) | 1% (15%) | 2% (10%) | 2% (12%) |

- Fora do choque, a ponta e o ar tiram 3–15 rad/s por segundo. **Uma pancada vale 10–60 s de giro na ponta.** Por isso
  as peças "não fazem diferença" e as lutas são curtas.
- **A causa principal é o braço do flanco.**
- **Energia:** na física pura, a energia mecânica total não sobe num tick além de ~1e-6 relativo (ruído).
  - Com giros opostos, um bey pode ganhar giro do outro num choque (L-Drago de 96 → 195 rad/s num tick), sem o total
    subir.
  - O caso do dono (giro igual, os dois ganhando no centro, no Arcade com `conservar` = 1) aponta para o Arcade. A sessão
    de gameplay está medindo.

## Normal do choque pela força (`fisica.choqueNormalPorForca`, commit f26e38e, desligada)

**Regra** (pedido do dono: "cada pancadinha vai tirar tudo isso?"): a normal mistura a limitada (`choqueTangenteMax`,
para o toque leve) com a do flanco, pela aproximação dos centros. De `choqueVelocidadeForte` para cima, vale o flanco
inteiro (o smash). O código está em `src/sim/normal-contato.ts`, `misturarPorForca`.

**Perda de giro por pancada** (bancada sem o Arcade, 5 pares, 50 duelos, mediana por bey):

| variante | leve | média | forte | luta média |
|---|---|---|---|---|
| hoje | 19% | 7% | 15% | 9,7 s, 2,2 choques |
| limitada 0,18 | 7% | 13% | 11% | 18,8 s |
| limitada 0 (radial pura) | 6% | 6% | 6% | 23,7 s (mata o smash) |
| **pela força: teto 0, vForte 0,6** | **4%** | **7%** | **10%** | **21,1 s, 4,4 choques** |
| pela força: teto 0, vForte 1,0 | 4% | 6% | 8% | 17,7 s |
| pela força: teto 0,18, vForte 0,6 | 4% | 11% | 12% | 16,5 s |

**Fidelidade** (teto 0, vForte 0,6, worktree com tuning extra não commitado):
- **6 de 16 passam** (desligada: 5). **Nenhum que passava quebra.**
- O **22 passa a passar**: Pegasus × L-Drago, mediana de 28,4 s; Libra × Leone, de 15,4 para **123 s** ("minutos").
- [3] coice com giro igual × oposto: 0,646 × 0,326 m/s (2,0×; desligada: 2,15 × 0,33). O smash ficou, mais fraco.
- [9] saídas no lançamento normal / sliding / fraco: 50% / 23% / 7% (desligada: 43% / 40% / 7%).
- [21] 50 duelos Pegasus × L-Drago: 23 saídas e 26 paradas (desligada: 19 e 30). [23] Pegasus 93% (95%).
- Continuam falhando: 1, 2, 5, 7, 11, 12, 15, 16, 18 e 23 (todos falhavam antes).

**Recomendação da física:** ligar `choqueNormalLimitada` = 1, `choqueTangenteMax` = 0, `choqueNormalPorForca` = 1 e
`choqueVelocidadeForte` = 0,6. Ligar muda os replays e os cenários do Arcade. A decisão é do dono.

## Decisões que esperam o dono

1. Ligar o choque **pela força** (teto 0, vForte 0,6), que ganha do limite fixo de 0,18: o toque leve tira 4%, o smash
   fica e a fidelidade vai a 6/16. Ligar muda os replays e os cenários do Arcade.
2. Ligar `fisica.cristaSegura` (0,6)? Resolve o auto-KO; pede recalibrar o raioGiro do flat de plástico (~1 h), regerar
   os replays e rodar os testes do Arcade. Com essa recalibração, deve resolver também o teste do Arcade "Diablo com STA
   no teto": o STA vem do μ·raioGiro, e o raioGiro da x-d volta a subir. Não foi medido.
   E ligar `fisica.paradoSegue` (só a tela da batalha)?
3. Merge: juntar com a branch da sessão de gameplay, que conserta 9 dos 10 testes do Arcade. O conflito esperado é só
   numa linha de `src/content/parametros.ts` e no `docs/parametros.md` (gerado).

## Armadilhas que já custaram tempo

- **O sim solo é caótico.** 1 ulp no raioGiro troca o fim de uma semente. Meça sempre pela mediana de várias sementes
  (10), nunca pela média de 3.
- **`pkill -f <nome>` mata o próprio shell** (o padrão casa com a linha de comando). Mate pelo PID.
- **Worker de medida carrega o código no início:** mudar `src/sim` no meio da medida não vale para ela. Pare e rode de novo.
- **Medida longa em primeiro plano é interrompida** quando chega mensagem do dono. Rode sempre em segundo plano
  (`run_in_background`).
- **O branch `claude` no GitHub** é velho (03-10, 10 beys, fora da história do master) e bloqueia o push de qualquer
  branch `claude/...`. Use o master como base.
- **`src/content/parametros.ts` e `esquemas.ts` estão com 199 linhas.** Campo novo entra numa linha que já existe, e
  antes do comentário `//` da linha (senão o código fica comentado).
- **Os testes de fidelidade e o `npm run calibrar` leem `data/` do disco.** Para medir variantes ao mesmo tempo, use uma
  worktree por variante, com um tuning extra que não vai para o commit.
