<!-- claude---(atributos-v3) -->
# Atributos v3 — implementação e medida

Carimbo: 15298b8326728eafab9e6567c75d6e999a9d9c6a. Comando: `node src/tools/diag/atributos-v3/medir.ts`.

CPU medida por process.cpuUsage(): 1797.7 s; relógio: 560.5 s; 4 trabalhadores.
Escopo planejado: os mesmos 261 pares de referência, seis sementes (7919 × 1…6), lados alternados, BB-10, Arcade, modo padrão, sem CPU de golpes.
Concluídos nas quatro versões: **15/261 pares**, 360 duelos comparáveis; 380 duelos concluídos ao todo.
**MEDIDA PARCIAL pelo orçamento de 30 min de CPU/580 s de relógio.** Só pares completos nas quatro versões entram nas tabelas; nenhum duelo cortado vira empate. Não extrapolar para os 261 pares.

A ordem dos pares é embaralhada com PRNG fixo antes da divisão, para não medir só os primeiros beys em ordem alfabética.
Taxa = (vitórias + ½ empates)/duelos, sem espelhos. A cobertura de adversários continua desigual; esta taxa não é força global.

| versão | pares 100–0 (sem espelhos) | duração média (s) | ring-out | sleep-out | empate/teto/tempo |
|---|---:|---:|---:|---:|---:|
| (a) atual | 4/15 | 11.09 | 25/90 | 65/90 | 0/90 |
| (b) todos 1, aplicação atual | 4/15 | 14.99 | 28/90 | 60/90 | 2/90 |
| (c) atributos atuais, aplicação corrigida | 4/15 | 16.63 | 25/90 | 62/90 | 3/90 |
| (d) notas v3, aplicação corrigida | 5/15 | 13.19 | 26/90 | 63/90 | 1/90 |

## (a) atual — topo e fundo

| posição | bey | taxa | V–D–E |
|---|---|---:|---:|
| topo | blitz-striker-100rsf | 100.0% | 6–0–0 |
| topo | rock-scorpio-t125jb | 100.0% | 6–0–0 |
| topo | big-bang-pegasis-f-d | 91.7% | 11–1–0 |
| topo | death-quetzalcoatl-125rdf | 91.7% | 11–1–0 |
| topo | fang-leone-130w2d | 83.3% | 5–1–0 |
| fundo | flame-libra-t125es | 8.3% | 1–11–0 |
| fundo | dark-wolf-df145fs | 11.1% | 2–16–0 |
| fundo | mercury-anubis-85xf | 16.7% | 1–5–0 |
| fundo | dark-bull-h145sd | 16.7% | 1–5–0 |
| fundo | burn-fireblaze-135ms | 16.7% | 1–5–0 |

## (b) todos 1, aplicação atual — topo e fundo

| posição | bey | taxa | V–D–E |
|---|---|---:|---:|
| topo | big-bang-pegasis-f-d | 100.0% | 12–0–0 |
| topo | blitz-striker-100rsf | 100.0% | 6–0–0 |
| topo | fang-leone-130w2d | 83.3% | 5–1–0 |
| topo | death-quetzalcoatl-125rdf | 75.0% | 9–3–0 |
| topo | duo-uranus-230wd | 66.7% | 4–2–0 |
| fundo | dark-wolf-df145fs | 16.7% | 3–15–0 |
| fundo | kreis-cygnus-145wd | 33.3% | 2–4–0 |
| fundo | flame-libra-t125es | 33.3% | 4–8–0 |
| fundo | earth-eagle-145wd | 33.3% | 4–8–0 |
| fundo | dark-bull-h145sd | 33.3% | 2–4–0 |

## (c) atributos atuais, aplicação corrigida — topo e fundo

| posição | bey | taxa | V–D–E |
|---|---|---:|---:|
| topo | blitz-striker-100rsf | 100.0% | 6–0–0 |
| topo | rock-scorpio-t125jb | 100.0% | 6–0–0 |
| topo | big-bang-pegasis-f-d | 91.7% | 11–1–0 |
| topo | duo-uranus-230wd | 66.7% | 4–2–0 |
| topo | fang-leone-130w2d | 66.7% | 4–2–0 |
| fundo | flame-libra-t125es | 16.7% | 2–10–0 |
| fundo | dark-wolf-df145fs | 22.2% | 4–14–0 |
| fundo | earth-eagle-145wd | 25.0% | 3–9–0 |
| fundo | ray-unicorno-d125cs | 33.3% | 2–4–0 |
| fundo | kreis-cygnus-145wd | 33.3% | 2–4–0 |

## (d) notas v3, aplicação corrigida — topo e fundo

| posição | bey | taxa | V–D–E |
|---|---|---:|---:|
| topo | big-bang-pegasis-f-d | 100.0% | 12–0–0 |
| topo | blitz-striker-100rsf | 100.0% | 6–0–0 |
| topo | kreis-cygnus-145wd | 100.0% | 6–0–0 |
| topo | burn-fireblaze-135ms | 83.3% | 5–1–0 |
| topo | death-quetzalcoatl-125rdf | 83.3% | 10–2–0 |
| fundo | dark-wolf-df145fs | 11.1% | 2–16–0 |
| fundo | dark-bull-h145sd | 16.7% | 1–5–0 |
| fundo | flame-libra-t125es | 25.0% | 3–9–0 |
| fundo | rock-leone-145wb | 28.3% | 8–21–1 |
| fundo | storm-pegasus-105rf | 38.9% | 7–11–0 |

## Notas dos 46 beys

Calculadas das peças com tuning carregado, modo padrão, sem ajustes individuais; k = 0,1 só afeta a conversão para o sim.

| bey | ATK | DEF | STA |
|---|---:|---:|---:|
| Big Bang Pegasis F:D | 8.46 | 3.55 | 3.37 |
| Blitz Striker 100RSF | 8.37 | 5.89 | 2.90 |
| Galaxy Pegasus W105R2F | 7.94 | 3.06 | 0.96 |
| L-Drago Destroy F:S | 8.17 | 2.73 | 3.82 |
| Lightning L-Drago 100HF | 7.90 | 3.06 | 1.45 |
| Mercury Anubis 85XF | 7.09 | 3.09 | 1.18 |
| Meteo L-Drago LW105LF | 7.95 | 2.09 | 1.46 |
| Omega Dragonis 85XF | 8.21 | 3.47 | 2.27 |
| Ray Unicorno D125CS | 4.48 | 5.26 | 4.81 |
| Spiral Lyre ED145MF | 8.00 | 2.46 | 2.05 |
| Storm Aquario 100HF/S | 7.49 | 2.63 | 1.44 |
| Storm Capricorn M145Q | 7.62 | 2.46 | 1.49 |
| Storm Pegasus 105RF | 7.44 | 3.80 | 1.07 |
| Storm Pegasus 105RF v2 | 7.54 | 3.52 | 0.99 |
| Wing Pegasis 90WF | 8.28 | 4.75 | 4.56 |
| Fang Leone 130W2D | 4.50 | 7.56 | 6.79 |
| Grand Cetus WD145RS | 3.77 | 5.81 | 5.25 |
| Gravity Destroyer AD145WD | 4.63 | 6.83 | 5.13 |
| Kreis Cygnus 145WD | 4.42 | 7.25 | 6.65 |
| Proto Nemesis AD145D | 2.95 | 6.63 | 3.22 |
| Rock Aries ED145B | 3.25 | 7.29 | 4.68 |
| Rock Leone 145WB | 3.23 | 6.98 | 5.01 |
| Rock Scorpio T125JB | 3.20 | 7.45 | 4.26 |
| Rock Zurafa R145WB | 3.38 | 7.33 | 5.49 |
| Twisted Tempo 145WD | 3.22 | 8.25 | 7.40 |
| Variares D:D | 4.70 | 6.94 | 6.56 |
| Vulcan Horuseus 145D | 4.58 | 6.35 | 4.50 |
| Beat Lynx TH170WD | 5.82 | 5.88 | 6.65 |
| Dark Bull H145SD | 4.75 | 5.90 | 4.48 |
| Dark Wolf DF145FS | 2.96 | 3.51 | 5.79 |
| Death Quetzalcoatl 125RDF | 7.76 | 5.63 | 2.88 |
| Diablo Nemesis X:D | 8.21 | 4.73 | 6.19 |
| Earth Eagle 145WD | 4.43 | 5.92 | 4.23 |
| Evil Befall UW145EWD | 4.26 | 6.02 | 6.28 |
| Flame Byxis 230WD | 4.23 | 5.29 | 4.77 |
| Fusion Hades AD145SWD | 3.89 | 4.41 | 8.11 |
| Sol Blaze V145AS | 3.00 | 3.80 | 6.65 |
| Thermal Lacerta WA130HF | 7.66 | 2.72 | 1.82 |
| Burn Fireblaze 135MS | 3.18 | 3.85 | 7.12 |
| Duo Uranus 230WD | 3.68 | 6.89 | 7.35 |
| Flame Libra T125ES | 3.65 | 3.30 | 7.59 |
| Flame Sagittario C145S | 3.69 | 3.34 | 7.04 |
| Flash Sagittario 230WD | 5.75 | 6.21 | 8.10 |
| Hades Kerbecs BD145DS | 5.41 | 4.13 | 8.82 |
| Phantom Orion B:D | 5.19 | 7.19 | 8.86 |
| Scythe Kronos T125EDS | 4.40 | 4.55 | 8.77 |

## Decisões e limites

- Toggle desligado por padrão; v3 prevalece sobre formulaTipo/status.modelo. SPD neutro e recuo físico (sem introduzir outro canal ATK/DEF).
- k ajustável em [0; 0,18], padrão 0,1: mantém multiplicadores positivos inclusive nas notas manuais 0 e 10.
- Ajustes separados no localStorage (`beyblade.ajuste-atributos-v3`), sem migrar silenciosamente multiplicadores antigos para notas. Passo manual preservado em 0,05.
- Perda passiva usa vida/(33,0682 × multSTA), a referência congelada existente. É aproximação instantânea, não garantia de duração solo proporcional; não calibrei tolerâncias nem resultados.
- Execução local restrita à worktree: não usa a fila que escreveria no repositório principal. Limites de CPU e relógio são aplicados pelo próprio script.
