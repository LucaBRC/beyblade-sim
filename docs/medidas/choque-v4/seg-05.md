# Choque v4 (medida A) — seg-05 — 9f2bda12 · 6 sementes × 12 s · tuning "arcade.atributos.modelo=2,arcade.v4.choque.fMax=100,arcade.v4.choque.piso=1,arcade.v4.choque.fMin=5" · regras.v4 sim · 26 s de relógio com 4 filhos (pico 585 MB por filho)

284 impactos (definição do arcade-coice: rearme de 6 ticks; 2 cortados pelo fim da rodada, incluídos). Faixa linear da M1a com fRef 45 N e fMax 100 N. v_ap: as velocidades de antes do solver do 1º tick (g.antes) em 100% dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).

| métrica | valor | alvo (spec §4) |
|---|--:|---|
| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | 12% | **≥ 30%** (fixo) |
| M1a previsão: a lei aplicada às entradas (informação; por construção) | 21% | — |
| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | 0.76 (r 0.85, n 199) | ≥ 0,35 |
| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | 3.10 | **≥ 2** |
| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | 3.42 (46.8 / 13.7 mN·s) | — |
| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede `arcade.atributos.notaK=0`) | 1.00 | — |
| ticks com impulso por impacto, p50 / p90 | 1 / 2 | — |
| J do 2º tick em diante ÷ J do 1º, p50 / p90 | 0.00 / 1.00 | se passar de ~1,5: o F só no 1º tick |
| impactos com J do 2º tick em diante > 1,5× o 1º | 3% | — |
| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | 4; 0.0% | informação |
| M2 fora da abertura: j1 p90/p50 sem a abertura | 3.76 | informação (a meta é sobre todos) |

| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |
|---|--:|--:|--:|
| < 0.2 | 163 | 5.0 | 0% de 163 |
| 0.2–0.5 | 73 | 24.8 | 52% de 64 |
| 0.5–1 | 39 | 46.6 | 56% de 32 |
| > 1 | 9 | 44.2 | 50% de 2 |

| par (informação) | impactos | M1a medida | M2 (j1) | M1b |
|---|--:|--:|--:|--:|
| 0 | 58 | 17% | 2.70 | 0.78 |
| 1 | 50 | 36% | 1.75 | 0.82 |
| 2 | 126 | 3% | 4.99 | 0.99 |
| 3 | 50 | 6% | 2.28 | 0.64 |

| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |
|---|--:|
| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | 12.4% |
| aproximação que sobra: p99 / o maior p99 por semente (m/s) | 0.3633 / 0.3633 |
| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | 0.317 / 0.317 / 0.011 |
| informação: penetração bey × bey máx / p99 (mm) | 7.045 / 3.313 |
| informação: impactos que atravessaram (centros < o maior raio de roda) | 0 |
| informação: ring-out (fração das rodadas) | 13% |
