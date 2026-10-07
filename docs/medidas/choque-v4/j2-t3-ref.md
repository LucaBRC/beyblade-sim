# Choque v4 (medida A) — j2-t3-ref — adde82be · 6 sementes × 12 s · tuning "arcade.atributos.modelo=2,arcade.v4.tombo.inclinacao=0,arcade.v4.tombo.kD=0" · regras.v4 sim · 23 s de relógio com 4 filhos (pico 600 MB por filho)

172 impactos (definição do arcade-coice: rearme de 6 ticks; 3 cortados pelo fim da rodada, incluídos). Faixa linear da M1a com fRef 45 N e fMax 125 N. v_ap: as velocidades de antes do solver do 1º tick (g.antes) em 100% dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).

| métrica | valor | alvo (spec §4) |
|---|--:|---|
| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | 23% | **≥ 30%** (fixo) |
| M1a previsão: a lei aplicada às entradas (informação; por construção) | 44% | — |
| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | 0.35 (r 0.49, n 163) | ≥ 0,35 |
| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | 1.74 | **≥ 2** |
| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | 2.27 (51.1 / 22.5 mN·s) | — |
| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede `arcade.atributos.notaK=0`) | 1.00 | — |
| ticks com impulso por impacto, p50 / p90 | 1 / 2 | — |
| J do 2º tick em diante ÷ J do 1º, p50 / p90 | 0.00 / 1.00 | se passar de ~1,5: o F só no 1º tick |
| impactos com J do 2º tick em diante > 1,5× o 1º | 3% | — |
| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | 4; 0.0% | informação |
| M2 fora da abertura: j1 p90/p50 sem a abertura | 1.76 | informação (a meta é sobre todos) |
| energia: E_trans horizontal depois/antes no 1º tick, p50 / p99 (informação; > 1 sem o T2, o giro vira translação) | 3.79 / 79.85 | — |
| **energia do T2**: p99 com o T2 ÷ p99 com kE = kR = 0 (--ref) | — (sem --ref) | **≤ 1,5** |

| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |
|---|--:|--:|--:|
| < 0.2 | 64 | 22.5 | 78% de 64 |
| 0.2–0.5 | 66 | 25.3 | 72% de 57 |
| 0.5–1 | 32 | 45.0 | 48% de 25 |
| > 1 | 10 | 44.3 | 33% de 3 |

| par (informação) | impactos | M1a medida | M2 (j1) | M1b |
|---|--:|--:|--:|--:|
| 0 | 33 | 36% | 2.26 | 0.18 |
| 1 | 46 | 26% | 1.35 | 0.30 |
| 2 | 46 | 13% | 1.08 | 0.14 |
| 3 | 47 | 19% | 2.04 | 0.65 |

| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |
|---|--:|
| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | 11.8% |
| aproximação que sobra: p99 / o maior p99 por semente (m/s) | 0.3935 / 0.3766 |
| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | 0.108 / 0.108 / 0.006 |
| informação: penetração bey × bey máx / p99 (mm) | 2.608 / 0.627 |
| informação: impactos que atravessaram (centros < o maior raio de roda) | 0 |
| informação: ring-out (fração das rodadas) | 21% |

| A2 e energia do tombo (janela 2) | valor | alvo |
|---|--:|---|
| **A2**: ring-out nos primeiros 2 s (fração das rodadas) | 4.2% de 24 | **≤ 10%** (M8) |
| ring-out em todos os fins | 20.8% | 20–35% (M8) |
| rodadas cortadas pelos segundos da medida (sem fim; com --abertura, 0) | 6 | 0 para a A2 valer |
| tombo: θ = |ΔL_h|/|L| no 1º tick, maior dos 2 corpos, p50 / p99 (rad) | 0.036 / 0.330 | — |
| tombo: |L| depois/antes no 1º tick, maior dos 2, p50 / p99 | 0.904 / 1.100 | — |
| **energia do tombo**: p99 do θ ÷ p99 da referência (--ref); p99 de |L| depois/antes ÷ o da referência | — (sem --ref); — (sem --ref) | ≤ 1,5 (o mesmo critério do T2); o |L| perto de 1 |
