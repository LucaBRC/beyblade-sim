# Choque v4 (medida A) — b-g — a4438d92 · 6 sementes × 12 s · tuning "arcade.atributos.modelo=2" · regras.v4 sim · 25 s de relógio com 4 filhos (pico 577 MB por filho)

204 impactos (definição do arcade-coice: rearme de 6 ticks; 4 cortados pelo fim da rodada, incluídos). Faixa linear da M1a com fRef 45 N e fMax 125 N. v_ap: as velocidades de antes do solver do 1º tick (g.antes) em 100% dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).

| métrica | valor | alvo (spec §4) |
|---|--:|---|
| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | 24% | **≥ 30%** (fixo) |
| M1a previsão: a lei aplicada às entradas (informação; por construção) | 41% | — |
| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | 0.34 (r 0.47, n 192) | ≥ 0,35 |
| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | 1.56 | **≥ 2** |
| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | 2.00 (45.0 / 22.5 mN·s) | — |
| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede `arcade.atributos.notaK=0`) | 1.00 | — |
| ticks com impulso por impacto, p50 / p90 | 1 / 2 | — |
| J do 2º tick em diante ÷ J do 1º, p50 / p90 | 0.00 / 1.00 | se passar de ~1,5: o F só no 1º tick |
| impactos com J do 2º tick em diante > 1,5× o 1º | 5% | — |
| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | 4; 0.0% | informação |
| M2 fora da abertura: j1 p90/p50 sem a abertura | 1.60 | informação (a meta é sobre todos) |
| energia: E_trans horizontal depois/antes no 1º tick, p50 / p99 (informação; > 1 sem o T2, o giro vira translação) | 3.71 / 108.93 | — |
| **energia do T2**: p99 (p95) com o T2 ÷ com kE = kR = 0 (--ref), v_ap ≥ vmin e fora da abertura | — (sem --ref) | **≤ 1,5** |

| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |
|---|--:|--:|--:|
| < 0.2 | 82 | 22.5 | 67% de 82 |
| 0.2–0.5 | 83 | 24.7 | 76% de 74 |
| 0.5–1 | 31 | 38.5 | 54% de 24 |
| > 1 | 8 | 45.0 | 100% de 1 |

| par (informação) | impactos | M1a medida | M2 (j1) | M1b |
|---|--:|--:|--:|--:|
| 0 | 43 | 44% | 1.75 | 0.28 |
| 1 | 45 | 38% | 1.58 | 0.30 |
| 2 | 53 | 11% | 1.01 | 0.04 |
| 3 | 63 | 10% | 1.64 | 0.70 |

| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |
|---|--:|
| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | 16.9% |
| aproximação que sobra: p99 / o maior p99 por semente (m/s) | 0.3506 / 0.3506 |
| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | 0.247 / 0.358 / 0.019 |
| informação: penetração bey × bey máx / p99 (mm) | 3.016 / 1.678 |
| informação: impactos que atravessaram (centros < o maior raio de roda) | 0 |
| informação: ring-out (fração das rodadas) | 4% |

| A2 e energia do tombo (janela 2) | valor | alvo |
|---|--:|---|
| **A2**: ring-out nos primeiros 2 s (fração das rodadas) | 4.2% de 24 | **≤ 10%** (M8) |
| ring-out em todos os fins | 4.2% | 20–35% (M8) |
| rodadas cortadas pelos segundos da medida (sem fim; com --abertura, 0) | 7 | 0 para a A2 valer |
| tombo: θ = |ΔL_h|/|L| no 1º tick, maior dos 2 corpos, p50 / p99 (rad) | 0.041 / 0.698 | — |
| tombo: |L| depois/antes no 1º tick, maior dos 2, p50 / p99 | 0.902 / 1.171 | — |
| **energia do tombo**: p99 do θ ÷ p99 da referência (--ref); p99 de |L| depois/antes ÷ o da referência | — (sem --ref); — (sem --ref) | informação (a meta é a do g) |
| **g do T3 no teto**: fração dos impactos com o g cru acima do gMax | 1.5% (3 de 204) | **≤ 5%** |
| g do T3 no 1º tick (preso; o maior dos 2): p99; fração g > 1 | 1.500; 92% | informação |
