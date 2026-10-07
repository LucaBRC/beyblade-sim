# Choque v4 (medida A) — seg-ref — 9f2bda12 · 6 sementes × 12 s · tuning "arcade.atributos.modelo=2,arcade.v4.choque.fMax=100" · regras.v4 sim · 26 s de relógio com 4 filhos (pico 604 MB por filho)

193 impactos (definição do arcade-coice: rearme de 6 ticks; 1 cortados pelo fim da rodada, incluídos). Faixa linear da M1a com fRef 45 N e fMax 100 N. v_ap: as velocidades de antes do solver do 1º tick (g.antes) em 100% dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).

| métrica | valor | alvo (spec §4) |
|---|--:|---|
| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | 22% | **≥ 30%** (fixo) |
| M1a previsão: a lei aplicada às entradas (informação; por construção) | 39% | — |
| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | 0.26 (r 0.41, n 181) | ≥ 0,35 |
| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | 1.91 | **≥ 2** |
| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | 2.07 (50.0 / 24.1 mN·s) | — |
| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede `arcade.atributos.notaK=0`) | 1.00 | — |
| ticks com impulso por impacto, p50 / p90 | 1 / 2 | — |
| J do 2º tick em diante ÷ J do 1º, p50 / p90 | 0.00 / 1.00 | se passar de ~1,5: o F só no 1º tick |
| impactos com J do 2º tick em diante > 1,5× o 1º | 6% | — |
| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | 4; 0.0% | informação |
| M2 fora da abertura: j1 p90/p50 sem a abertura | 2.06 | informação (a meta é sobre todos) |

| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |
|---|--:|--:|--:|
| < 0.2 | 59 | 22.5 | 78% de 59 |
| 0.2–0.5 | 80 | 25.8 | 70% de 71 |
| 0.5–1 | 43 | 44.5 | 53% de 36 |
| > 1 | 11 | 44.2 | 50% de 4 |

| par (informação) | impactos | M1a medida | M2 (j1) | M1b |
|---|--:|--:|--:|--:|
| 0 | 46 | 26% | 1.96 | 0.26 |
| 1 | 43 | 28% | 1.66 | 0.23 |
| 2 | 51 | 22% | 1.13 | 0.10 |
| 3 | 53 | 13% | 1.78 | 0.46 |

| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |
|---|--:|
| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | 13.2% |
| aproximação que sobra: p99 / o maior p99 por semente (m/s) | 0.2776 / 0.2776 |
| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | 0.246 / 0.230 / 0.015 |
| informação: penetração bey × bey máx / p99 (mm) | 6.478 / 5.295 |
| informação: impactos que atravessaram (centros < o maior raio de roda) | 0 |
| informação: ring-out (fração das rodadas) | 17% |
