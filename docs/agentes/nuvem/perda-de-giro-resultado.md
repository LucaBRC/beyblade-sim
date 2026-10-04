<!-- claude---(perda-de-giro) -->
# perda-de-giro: resultado

Carimbo das medidas: `5c63c7b*` (base 5c63c7b + as mudanças desta trilha, ainda sem commit na hora de medir). BB-10, Arcade de hoje, sementes `s·7919` (s = 1..4).
Nada muda o padrão: o toggle novo está em 0 e os replays/hashes são os mesmos (`tests/replays` verdes).

## 1. Parede no Arcade

Ferramenta nova: `npm run medir -- diag:giro-parede -- --sementes 4 [--parede 1] [--l-drago]`. "Batida de parede" = episódio de contato roda × tigela com
`normal.y < 0,7` (o BB-10 não tem parede analítica: o talude é o chão), separado por ≥ 0,1 s sem contato. "Choque" = contato bey × bey contínuo (separado por ≥ 10 ms).
% = perda líquida do episódio ÷ giro do bey logo antes dele. Totais em rpm por bey (média dos 8 corpos).

| par (4 pares de referência + 2 do L-Drago) | batidas de parede (n) | % por batida de parede: média / pior | parede total | choques (n) | % por choque: média / pior | choque total | ponta total |
|---|---|---|---|---|---|---|---|
| Storm Pegasus × Rock Leone | 15 | 0,20 / 0,41 | 14 | 56 | 11,9 / 64 | 1793 | 323 |
| Storm Pegasus × Flame Libra | 15 | 1,07 / 2,41 | 37 | 34 | 17,0 / 66 | 2095 | 173 |
| Storm Pegasus × Dark Wolf | 14 | 0,78 / 2,86 | 18 | 38 | 19,0 / 95 | 2325 | 178 |
| Rock Leone × Flame Libra | 10 | 1,51 / 4,86 | 21 | 82 | 7,4 / 41 | 1911 | 56 |
| **L-Drago Destroy × Storm Pegasus** | 10 | 1,59 / 4,23 | 65 | 176 | 1,8 / 34 | 446 | 1331 |
| **L-Drago Destroy × Fusion Hades** | 27 | **5,73 / 28,8** | **603** | 248 | −0,6 / 8,7 | −106 | 1198 |

**Confirmado para os beys de referência:** a parede custa 0,2–1,5% do giro por batida (média; pior caso 0,4–4,9%) e 14–37 rpm no total, contra 1800–2300 rpm
nas batidas bey × bey. A medida local (0,05% / pior 1,5%) tinha a mesma ordem; a diferença é que aqui o episódio inclui o raspão contínuo. Para esses 4 beys a parede **não** é
o canal que pesa: o canal é a batida bey × bey (que já tem o desconto de 40%) e a ponta. (Os "% por choque" daqui são líquidos, depois do desconto de 40% e do roubo de giro; não são
o 4% do brief, que é a fração devolvida.)

**Para o L-Drago a parede é, sim, o canal:** 603 rpm por bey contra Hades (pior episódio 28,8% do giro), 65 contra Pegasus; mais 1016 rpm no "piso" (roda no chão plano, também sem desconto).
Na semente 973229 (Arcade, L-Drago vermelho): de 1 s a 2 s ele perde **1802 rpm no talude** num único episódio contínuo (física pura: 210 rpm no mesmo trecho); ponta 199, batida 12.
Ou seja, o Arcade (atração/ímã, firmeza) leva o L-Drago ao talude e ali nada devolve giro.

**Implementado (toggle desligado):** `arcade.giro.parede` (0/1, linha "Giro na parede" no Em teste). Ligado, todo contato roda × tigela (talude e piso, os que não são ponta nem bey × bey)
devolve (1 − fator) do giro que tirou, com o **mesmo fator da ponta** (`giroPonta · perdaPassiva`, hoje 0,6 para STA 1). Arquivos: `src/sim/arcade.ts` (`giroParede`, hash marcado −10),
`src/sim/arcade-contatos.ts` (uma condição em `ganchosDeGiro`), `src/content/{arcade,compilar-arcade,parametros}.ts`, `data/arcade.ts`, `data/tuning/arcade.ts`,
`src/tools/painel-arcade/em-teste.ts`, teste `tests/sim/arcade-parede.test.ts`.

Antes × depois (mesmas 4 sementes; as trajetórias divergem depois do 1º contato, então compare o bruto e o devolvido, não a "parede líquida"):

| par | parede bruta / devolvida (rpm) com o toggle | giro devolvido |
|---|---|---|
| Pegasus × Leone | 12 / 7 | 58% |
| Pegasus × Libra | 30 / 16 | 53% |
| L-Drago × Pegasus | 91 / 35 | 38% |
| **L-Drago × Hades** | **1127 / 450** | **40%** |

Para os 4 de referência o ganho é de poucas dezenas de rpm; o toggle só importa para quem raspa o talude (L-Drago).

## 2. L-Drago Destroy: giro em 8 s

Ferramenta nova: `npm run medir -- diag:giro-ldrago -- --sementes 10 --corte 22.5` (solo 10 sementes + a semente 973229, ~50 s de CPU). Reproduz a base do diagnóstico anterior (física 4807 → 2062, Arcade → 2254 rpm).
A correção do contorno é só um contrafactual de spec dentro da ferramenta (PC e borracha das faixas abaixo de 16 mm limitados a 22,5 mm de raio); nenhum dado do repositório foi mexido.

| configuração | solo 8 s (rpm, média de 10) | perda | 973229: rpm em 1 / 2 / 4 / 8 s | raio máx | fim |
|---|---|---|---|---|---|
| física pura | 4807 → 2062 | 57% | 4263 / 3703 / 2944 / – | 185 mm | ring-out 5,5 s |
| física + contorno aparado | 4807 → 2125 | 56% | 4263 / 3795 / 3059 / 2241 | 148 mm | segue |
| Arcade de hoje | 4807 → 2254 | 53% | 4402 / **2390** / 2552 / 2031 | 153 mm | segue |
| **Arcade + giroParede** | 4807 → **2665** | **45%** | 4402 / 3139 / 3008 / 2369 | 153 mm | segue |
| Arcade + contorno aparado | 4807 → 2397 | 50% | 4402 / 3287 / 2853 / 2176 | 153 mm | segue |
| Arcade + giroParede + aparado | 4807 → 2517 | 48% | 4402 / 3589 / 3278 / – | 185 mm | ring-out 5,4 s |

Caveat: a semente 973229 é caótica (a 1ª mudança de trajetória muda tudo depois); um número só dela não prova nada, vale o padrão (a regra devolve ~40% do que o talude tira). O solo é a média de 10.
Na média solo, "aparado" mexe pouco (+63 a +143 rpm) e não impede o L-Drago de ir à borda: o contorno não é a causa única, o que decide é *ir ao talude*.

### Três consertos (nenhum ligado por padrão)

| # | conserto | custo | risco / o que muda |
|---|---|---|---|
| A | **Regra do Arcade**: `arcade.giro.parede` (feito, protótipo acima) | já pronto; ~12 linhas de sim | só Arcade; física pura, calibração, fidelidade e replays não mudam (toggle 0 = hash igual). Ligado, os replays do Arcade com raspão mudam. Mede +411 rpm no solo (53 → 45% de perda), 8 s na 973229: 2031 → 2369. Não conserta a física: só o jogo. |
| B | **Contorno**: aparar o flare do core (PC/borracha a r ≈ 24,2–24,9 mm em y 14–16 mm, abaixo do aro de metal que começa a 16 mm) em `data/parts/clear-wheels/l-drago-destroy.ts` / `pipeline/fontes-modelagem.ts` e rodar `npm run pipeline:contornos` | médio (pipeline + regerar `cw-l-drago-destroy.gerado.ts`, replays dos beys com esse core) | muda a geometria do bey **real** (o STL do dono): vira divergência de modelagem, não só de jogo; muda calibração e fidelidade só do L-Drago. Ganho medido pequeno (+63 rpm física, +143 Arcade): fraco para o risco. |
| C | **Altura da pilha / estádio**: subir o core (`clearWheelSobARoda` 1,823 mm em `data/beys/l-drago-destroy-f-s.ts`) para o aro de metal encostar primeiro, ou suavizar o talude do BB-10 (`data/estadios/bb10.ts`) | alto: a altura vem da montagem do STL (faixa ±0,12 mm); o estádio afeta **todos** os beys | estádio: muda calibração do atrito (`data/tuning/calibracao.ts`), fidelidade e todos os replays; altura: mesma divergência de B e pode piorar a inclinação (o contrafactual `--metal` anterior piorou). Não prototipado: sem ganho esperado que justifique. |

(O quarto item do brief, "regra do Arcade", é o A.) O mais barato e seguro é o A.

## Decisões que são do dono

1. Ligar `arcade.giro.parede` por padrão? Se sim, o fator é o da ponta (0,6): quer um fator próprio (ex.: 0,4, mais forte só na parede)? Hoje o toggle usa `giroPonta`, não tem botão de fração.
2. O Arcade levar o L-Drago ao talude (a 973229: 1802 rpm em ~1 s) é o que a regra ataca; um conserto da causa (por que ele corre na borda) é o ímã do centro / firmeza, não esta trilha.
3. B e C mexem na física/geometria do bey: só com ordem dele.

## Verificação

`npx tsc --noEmit -p .` limpo; `tests/sim/arcade-parede.test.ts` (3), `arcade-conservar`, `tests/arquitetura`, `tests/replays`, `tests/content` verdes (catálogo regerado por `npm run catalogo`).
