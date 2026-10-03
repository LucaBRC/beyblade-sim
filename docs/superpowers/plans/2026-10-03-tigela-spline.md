<!-- claude---(tigela-spline) -->
# Tigela do BB-10 por perfil radial suave (trilha `tigela-spline`): sub-plano

**Goal:** tirar os vincos da malha do dump (anéis lineares, 32 facetas) do piso de revolução do BB-10, com um perfil
z(r) C2, sem mexer em saídas, parede nem na crista (ressalto analítico da `crista-ressalto`).

## O que a malha é (bb_1.obj, medido)

- `mesh0`: disco plano, r ≤ 95,43 mm, y = 11,362. `mesh2` + `mesh4`: a tigela, 5 anéis de 32 vértices (11,25°):
  (95,43; 11,362), (116,84; 15,362), (137,39; 21,169), (152,66; 29,009), (162,06; 37,515). Declives das cordas:
  0,187 / 0,283 / 0,513 / 0,905. `mesh1` + `mesh3`: faixa de 70° de 162,06 a 165,24 (46,362). Fora disso, parede e saídas.
- Duas famílias de vinco: no raio (a cada anel o declive salta) e na circunferência (a cada 11,25° a direção da normal gira).

## Perfil

- z'' linear por partes com valores ≥ 0 nos nós (convexo, C2), nós uniformes de passo h de ra a 162,06; z''(ra) = 0 e
  z = 11,362 para r ≤ ra (C2 com o disco). z' e z exatos por segmento (integral do z'' linear).
- Mínimos quadrados não negativos (Lawson–Hanson) nos 5 anéis + penalidade λ·Σ(Δz'')² (= λ·h·∫z'''²).
- **Regra de escolha (fixada antes de medir a trajetória):** grade ra ∈ {80, 82, …, 92} mm (ra ≥ 80: teste "plano em
  r < 80"), h ∈ {4, 5, 6, 8, 10} mm, λ em escala log; vence o de menor ∫z'''² com desvio máximo nos vértices ≤ 55 µm
  (metade do orçamento de 110 µm, para o desfoque σ²z''/2 e a quantização de 10 µm).
- Desvio relatado: nos vértices, no perfil e no mapa final (desfocado e quantizado), máximo e RMS. Informativo, à parte:
  desvio até o poliedro (meio das facetas), que não é portão.

## (a) × (b): medida antes de escolher

- (a) grade regerada: no `pipeline/alturas-bb10.ts`, os nós com r ≤ 162,06 recebem z(r) antes do desfoque; o resto é
  o rasterizado de hoje. Nenhuma mudança no sim, no content nem no formato.
- (b) chão composto: perfil exato + crista analítica no piso, grade fora, pela interface `Chao` (protótipo só no scratch).
- Métricas: |Δn| e |Δ²n| a 0,1 mm ao longo de raios (θ = 0, 5,625°, 30°) e de circunferências (100–155 mm), sem a crista;
  vazão pelo `npm run medir -- bench`. Custo de (b) que não é número: a crista deixa de ser a da grade de 1 mm (a
  `crista-ressalto` escolheu o `flancoDentro` para a grade), ou o chão vira três zonas; e todos os pontos que montam o chão
  (bancada, replay, visão) mudam.
- Teto de ganho antes de escrever código de produção: as 10 corridas solo (Pegasus e L-Drago, sementes 1–5) na base, em
  (a) e em (b), só em memória.

## Detector dos dentes

A ponta circula o centro de massa a ~60 Hz com ~1,4 mm de raio também no disco plano (normal = (0, 1, 0)): é nutação,
não chão. Então:
1. principal: a normal do chão no ponto da ponta, tick a tick, com a ponta na tigela (r > 97 mm): |Δn| e |Δ²n| por tick
   (p99 e máximo);
2. resíduo horizontal do centro de massa na tigela (média móvel centrada de 21 e 81 ticks);
3. o resíduo da ponta pedido no briefing, na tigela e no disco plano (controle: o piso que chão nenhum remove).
Trajetórias divergem (caos): compara-se a distribuição das 10 corridas, nunca tick a tick.

## Arquivos

| Arquivo | O quê |
|---|---|
| `pipeline/perfil-tigela.ts` (novo) | anéis da malha, ajuste NNLS com penalidade, avaliação z, z', z'' |
| `pipeline/nnls.ts` (novo) | Lawson–Hanson pequeno |
| `pipeline/alturas-bb10.ts` | gancho: perfil nos nós r ≤ 162,06 antes do desfoque |
| `data/estadios/bb10.alturas.gerado.ts` | regerado |
| `tests/pipeline/perfil-tigela.test.ts` (novo) | desvio, convexidade, C2, regra de escolha |
| `tests/pipeline/tigela-normal.test.ts` (novo) | salto de normal a 0,1 mm no raio, no piso, no mapa compilado sem crista |
| `tests/replays/*.json`, `tests/replays/sem-manifold/*` | regerados (o chão muda de propósito) |
| `pipeline/LEIA-ME.md` | uma linha |

## Testes (TDD)

1. Perfil: desvio ≤ 55 µm nos 5 anéis; z' ≥ 0, z'' ≥ 0; z, z', z'' contínuos nos nós; plano até ra.
2. Mapa: desvio nos anéis ≤ 110 µm já desfocado e quantizado; "plano em r < 80" e o resto do `bb10.test.ts` intactos.
3. Salto de normal ao longo do raio, r de 97 a 157 mm (o vinco de 162 mm fica, e o desfoque o espalha 3σ para dentro),
   fora da crista: |Δn| ≤ limite justificado pela curvatura máxima do perfil × 0,1 mm com margem para a grade, e |Δ²n|
   ≤ limite que reprova o mapa atual. Tem de falhar no mapa de hoje antes de passar.
