# Choque v4 (medida A) — seg-40 — 9f2bda12 · 6 sementes × 12 s · tuning "arcade.atributos.modelo=2,arcade.v4.choque.fMax=100,arcade.v4.choque.piso=1,arcade.v4.choque.fMin=40" · regras.v4 sim · 26 s de relógio com 4 filhos (pico 582 MB por filho)

190 impactos (definição do arcade-coice: rearme de 6 ticks; 2 cortados pelo fim da rodada, incluídos). Faixa linear da M1a com fRef 45 N e fMax 100 N. v_ap: as velocidades de antes do solver do 1º tick (g.antes) em 100% dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).

| métrica | valor | alvo (spec §4) |
|---|--:|---|
| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | 17% | **≥ 30%** (fixo) |
| M1a previsão: a lei aplicada às entradas (informação; por construção) | 34% | — |
| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | 0.34 (r 0.50, n 171) | ≥ 0,35 |
| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | 1.79 | **≥ 2** |
| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | 2.16 (46.4 / 21.5 mN·s) | — |
| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede `arcade.atributos.notaK=0`) | 1.00 | — |
| ticks com impulso por impacto, p50 / p90 | 1 / 2 | — |
| J do 2º tick em diante ÷ J do 1º, p50 / p90 | 0.00 / 1.00 | se passar de ~1,5: o F só no 1º tick |
| impactos com J do 2º tick em diante > 1,5× o 1º | 5% | — |
| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | 4; 0.0% | informação |
| M2 fora da abertura: j1 p90/p50 sem a abertura | 1.90 | informação (a meta é sobre todos) |

| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |
|---|--:|--:|--:|
| < 0.2 | 77 | 20.0 | 0% de 77 |
| 0.2–0.5 | 74 | 26.3 | 52% de 65 |
| 0.5–1 | 31 | 45.0 | 50% de 24 |
| > 1 | 8 | 44.2 | 0% de 1 |

| par (informação) | impactos | M1a medida | M2 (j1) | M1b |
|---|--:|--:|--:|--:|
| 0 | 40 | 30% | 1.90 | 0.25 |
| 1 | 46 | 24% | 1.77 | 0.42 |
| 2 | 54 | 7% | 1.13 | 0.25 |
| 3 | 50 | 12% | 1.77 | 0.57 |

| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |
|---|--:|
| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | 13.2% |
| aproximação que sobra: p99 / o maior p99 por semente (m/s) | 0.2419 / 0.2157 |
| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | 0.129 / 0.127 / 0.006 |
| informação: penetração bey × bey máx / p99 (mm) | 0.769 / 0.663 |
| informação: impactos que atravessaram (centros < o maior raio de roda) | 0 |
| informação: ring-out (fração das rodadas) | 13% |
