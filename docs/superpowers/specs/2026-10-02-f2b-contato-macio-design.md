<!-- claude---(f2b-macio) -->
# F2b: contato macio por material e atrito que não cria energia

Estado: dois módulos isolados e testados, **sem ligação no solver**: `src/sim/macio.ts` (12 testes) e
`src/sim/atrito-bloco.ts` (6 testes). A ligação espera o merge da trilha `manifold` (`bloco.ts`,
`warm-start.ts`, ganchos no `impulsos.ts`; nomes do §5 conferidos em `trilha/manifold` 725b562, já com o Contensou). Nada em `data/` mudou. O trecho proposto está no §4.

## 1. Contato macio: o soft step do Box2D v3

Fonte: Box2D v3.1.0 (E. Catto), `src/solver.h` (`b2MakeSoft`), `src/contact_solver.c`
(`b2SolveOverflowContacts` e a versão SIMD), `src/world.c:768` (teto da frequência) e `src/types.c`
(padrões: `contactHertz = 30`, `contactDampingRatio = 10`, `maxContactPushSpeed = 3 m/s`).

    ω = 2πf (aqui ω = √(k/m_n));  a1 = 2ζ + hω;  a2 = hω·a1;  a3 = 1/(1 + a2)
    taxaBias = ω/a1;  escalaMassa = a2·a3;  escalaImpulso = a3
    Δjn = m_n·escalaMassa·(alvo − vn) − escalaImpulso·jn,  alvo = taxaBias·δ,  jn ← max(0, jn + Δjn)

- **O que é.** Euler implícito de m·ẍ = −kx − cẋ (k = mω², c = 2mζω): m(v₂ − v₁) = −h(k(x₁ + hv₂) + cv₂).
- **Equilíbrio.** δ = m·g/k exato para qualquer h; o −escalaImpulso·jn faz o ponto fixo das passadas e
  do warm start ser o do passo único (teste: 1 e 4 passadas, com e sem warm start, erro < 1e-9).
- **Forma CFM, para o bloco:** somar γ = (escalaImpulso/escalaMassa)/m_n na diagonal de K (`cfmMacio`, < 1e-15).
- **Caso rígido.** `RIGIDO = {taxaBias 0, escalaMassa 1, escalaImpulso 0}` dá bit a bit o
  `max(0, jn + mn·(alvo − vn))` de hoje (1000 casos, `toBe`).
  - Quando f → ∞: escalaMassa → 1, escalaImpulso → 0 e taxaBias → 1/h.
  - Atenção: o alvo rígido do Box2D é δ/h, **não** o β·δ/dt (β = 0,2) do `impulsos.ts`. "Recupera o
    Gauss-Seidel" vale para a conta do impulso, não para a correção de Baumgarte.
- **Amortecimento numérico.** O Euler implícito põe amortecimento da ordem de hω/2.
  - Com hω = 0,002, ζ e o período batem com o oscilador analítico dentro de ±2% (ζ = 0,1, 0,3 e 0,6).
  - No h de produção (1/2000) isso não vale. O ζ efetivo sai dos autovalores do passo, e um teste
    confere essa matriz com a simulação.

| ωh | ζ pedido | ζ efetivo | e se ζ = 0 |
|---|---|---|---|
| 0,30 | 0 / 0,1 / 0,3 | 0,146 / 0,240 / 0,422 | 0,63 |
| 0,45 | 0 / 0,1 / 0,3 | 0,213 / 0,302 / 0,472 | 0,50 |
| 0,80 | 0 / 0,1 / 0,3 | 0,344 / 0,420 / 0,563 | 0,32 |

## 2. Rigidez por material

| Caso | Fórmula | Fonte |
|---|---|---|
| E* | 1/E* = (1 − ν₁²)/E₁ + (1 − ν₂²)/E₂ | Johnson 1985, *Contact Mechanics*, §4.2 |
| Hertz, secante | k = (4/3)·E*·√(R·δ), portanto F(δ) = k·δ | Johnson §4.2 |
| Penetração no choque | δ^(5/2) = 15·m·v²/(16·E*·√R) | Johnson §11.4 |
| Mola equivalente no choque | k = (16/15)·E*·√(R·δ_máx): ½mv² = ½kδ² dá a mesma δ máxima de Hertz | derivação |
| Ponta de borracha chata | punção plana, k = 2·a·E* | Sneddon 1965, *Int. J. Eng. Sci.* 3:47 |

- **Cálculo.** `penetracaoImpacto`: bisseção em √δ (80 iterações, só × e sqrt), na montagem do mundo.
- **Classificação** (`ehMacio`). O par é macio se √(k/m_ref)·h < π/2. Esse teto é o do Box2D:
  `contactHertz ≤ 0,25/h`.
  - Acima do teto, o par é **rígido por dado** (sem campo de rigidez, sem grampo): grampear o metal em
    π/(2h) o deixaria dezenas de vezes mais mole que o real.
  - No tick, o ω de um par macio é grampeado no teto (m_n pequeno), como no Box2D.

**E e ν, com fonte** (unidades SI no §4):

| Material | E | ν | Fonte |
|---|---|---|---|
| Borracha shore A 60/70/80 | 3,61 / 5,52 / 9,35 MPa | 0,49–0,5 | Gent 1958, *Rubber Chem. Technol.* 31:896: E = 0,0981(56 + 7,62336S)/(0,137505(254 − 2,54S)) MPa |
| ABS (peças, estádio) | 2,0–2,6 GPa | 0,35–0,42 (não conferido) | E: MakeItFrom ABS (conferido); ν: resumo de busca |
| POM (pontas duras) | 2,8–3,9 GPa | ~0,35 (não conferido) | POM-C ≥ 2,8 GPa (MakeItFrom; o teto de 9,7 é de grau com carga); homopolímero ~3,9 (busca) |
| Zamak 3 (rodas de metal) | 96 GPa | 0,27 | AZoM "Grade Zamak 3"; ficha técnica Zamak 3 (Nathan Trotter) |

**Previsão, não alvo** (os números saem de `macio.ts`, com m = massa efetiva do contato, R = raio
local, ζ = 0,3):

| Par | m, v, R | δ_máx | f | ωh | classe |
|---|---|---|---|---|---|
| borracha 70 × ABS | 5–20 g, 0,5 m/s, 3–10 mm | 0,30–0,67 mm | 119–263 Hz | 0,37–0,83 | macio |
| borracha 70 × ABS | 5–20 g, 1 m/s | 0,53–1,17 mm | 136–302 Hz | 0,43–0,95 | macio |
| borracha 70 × ABS | 5–20 g, 2 m/s | 0,92–2,03 mm | 156–347 Hz | 0,49–1,09 | macio |
| borracha 80 × zamak | 5–20 g, 0,5 m/s | 0,25–0,54 mm | 147–325 Hz | 0,46–1,02 | macio |
| ABS × ABS | 5–20 g, 0,5–2 m/s | 0,04–0,27 mm | 0,9–2,6 kHz | 2,8–8,3 | rígido |
| ABS × zamak | idem | 0,03–0,19 mm | 1,3–3,8 kHz | 4,1–12 | rígido |
| zamak × zamak | idem | 9–61 µm | 4–12 kHz | 12–38 | rígido |
| ponta borracha chata (punção, a = 2–4 mm, 40 g) | estático | 4–20 µm | 110–251 Hz | 0,35–0,79 | macio |

- **Contra o alvo de 0,2–0,5 mm:** bate no choque leve (≤ 0,5 m/s); em 1–2 m/s o semiespaço dá 2–4×.
- **Causa provável.** A borracha da roda é uma camada fina (~1–2 mm), colada sobre peça rígida. O raio
  de contato √(Rδ) ≈ 1–3 mm já é da ordem da espessura. Camada colada e quase incompressível é muito
  mais dura que o semiespaço (Gent & Lindley 1959, "The compression of bonded rubber blocks", *Proc.
  Inst. Mech. Eng.* 173:111: o módulo de compressão sobe com o fator de forma ao quadrado).
- **O que falta para decidir.** Medir R e a espessura na malha, e não ajustar E para cair no alvo.

## 3. Atrito no disco sem criar energia (`atrito-bloco.ts`)

- **Hoje.** A `passada` faz j* = j − m_i·vt_i componente a componente (m_i = 1/K_ii, sem K12) e
  grampeia no círculo de forma radial.
- **Correto.** j* = j − K⁻¹·vt (K 2×2 inteira, `acoplamentoTangente`). O novo j minimiza
  ½(j − j*)ᵀK(j − j*) em |j| ≤ r = μ·jn·F̂.
  - Isso é o princípio da dissipação máxima: Moreau 1988, "Unilateral contact and dry friction in
    finite freedom dynamics", CISM 302. A mesma projeção na métrica da massa está em Kaufman, Sueda,
    James & Pai 2008, "Staggered projections for frictional contact in multibody systems", *ACM TOG*
    27(5):164.
- **Como resolve.** Fora do disco, j(λ) = (K + λI)⁻¹·K·j* com |j(λ)| = r.
  - Newton em φ(λ) = 1/r − 1/|j(λ)| a partir de λ = 0, com intervalo de salvaguarda (Moré & Sorensen
    1983, *SIAM J. Sci. Stat. Comput.* 4(3):553).
  - 12 iterações fixas (em 10⁴ casos, 8 bastaram para |j|/r − 1 < 1e-14); o fim reescala j ao círculo.
- **Idêntico ao de hoje:** com k12 = 0 o j* é bit a bit o atual; com k12 = 0 e m1 = m2, o grampo também
  (2000 casos). A partir daqui, "radial" = o código de hoje.
- **Evidência:**
  - Em 10⁴ K sorteados (condição até 10⁴), com o j anterior no disco, o novo método dá ΔE ≤ 0 em todos
    e satisfaz o KKT em todos.
  - A radial cria energia em **288/10⁴**. Pior caso: K = [[4077, 123], [123, 70,2]],
    j = (0,476, −0,369), vt = (12,5, 16,2), r = 0,610, ΔE = +18,6.
  - Caso à mão: K = diag(1, 100), j = (0, 1), j* = (10, 1), r = 1: a radial cria +31,1; Moreau dissipa.
  - Com corpos de verdade (`aplicarImpulso` + `energiaCinetica`), em 500 pares sorteados: o K de
    `acoplamentoTangente` bate com a resposta medida (1e-9), o ΔE real ≤ 0 em todos, e a radial criaria
    energia em 1/500.
- **Limite da garantia:** vale com o j anterior **no** disco. Se o jn cai entre passadas, r encolhe, j
  pode ficar fora e nenhum dos dois métodos garante ΔE ≤ 0.

## 4. Trecho proposto para `data/fisica.ts` (não aplicado)

```ts
// claude---(f2b-macio) elasticidade por material (contato macio, src/sim/macio.ts)
elasticidade: {
  borracha: {
    E: faixa(3.6e6, 9.4e6, fonte('literatura', 'Gent 1958, Rubber Chem. Technol. 31:896', 'shore A 60–80; E(S) = 0,0981(56 + 7,62336S)/(0,137505(254 − 2,54S)) MPa')),
    nu: faixa(0.49, 0.5, fonte('literatura', 'Gent & Lindley 1959, Proc. Inst. Mech. Eng. 173:111', 'borracha quase incompressível')),
  },
  plastico: {
    E: faixa(2.0e9, 3.9e9, fonte('literatura', 'MakeItFrom ABS e POM-C', 'ABS 2,0–2,6 GPa; POM-C sem carga ≥ 2,8; homopolímero ~3,9')),
    nu: faixa(0.35, 0.42, fonte('estimativa', 'ABS e POM, fichas comerciais', 'não conferido numa fonte primária')),
  },
  metal: {
    E: faixa(85e9, 96e9, fonte('estimativa', 'AZoM "Grade Zamak 3": 96 GPa', 'limite de baixo é margem para a liga exata das rodas, sem fonte')),
    nu: faixa(0.27, 0.3, fonte('literatura', 'AZoM "Grade Zamak 3"', 'ν = 0,27')),
  },
},
contatoMacio: {
  vReferencia: faixa(0.5, 2, fonte('estimativa', 'velocidade relativa normal de um choque típico bey × bey')),
  raioBorracha: faixaMm(3, 10, fonte('estimativa', 'raio local da borracha da roda', 'medir na malha, junto com a espessura')),
  raioPontaBorracha: faixaMm(2, 4, fonte('estimativa', 'raio da face chata da ponta de borracha', 'punção plana')),
},
```

Isso exige `faixaMm` no import de `data/fisica.ts`, os campos em `src/content/tipos.ts` e o tipo `Elastico` no `materiais.ts`. O
`ParContato` ganha `macio?: { rigidez: number; zeta: number }`, preenchido só nos pares com borracha.
- **Onde calcular k:** no `criarMundo` (`rigidezImpacto`, uma vez por par); o content não importa `macio.ts`.
- **Onde calcular ζ.** Não pode ser com log no sim. Basta uma bisseção em ζ sobre um quique 1D com o
  próprio soft step, uma vez por par, que acerta o e de `data/` já com o amortecimento numérico do §1.

## 5. Ponto de ligação (depois do merge da `manifold`)

1. **`ContatoImpulso`** (`impulsos.ts`) ganha `macio?: { rigidez: number; zeta: number }`. O
   `contato-beys.ts` e o `contato-roda-chao.ts` o copiam do `ParContato`. A ponta de borracha
   (`tips/`) usa `rigidezPuncao`.
2. **`Preparado`** ganha `mac: Macio` e `k12: number`. No `preparar`:
   - `k12 = acoplamentoTangente(a, b, rA, rB, t1, t2).k12`;
   - `mac = profundidade > 0 ? macioDoContato(k.macio?.rigidez, k.macio?.zeta ?? 0, mn, dt) : RIGIDO`.
     O especulativo segue rígido, mas, nos pares com `macio`, **sem** o atalho de quique do `preparar` (`quique > 0 &&
     vn0*dt < profundidade ? quique : …`): só `profundidade/dt`, como o `s/h` do Box2D. Senão o choque já quica rígido
     no tick em que fecha a folga e a mola nunca age; ela entra no tick seguinte.
   - Com `mac !== RIGIDO`, o alvo é `alvoMacio(profundidade, mac, TETO)`. Ele **não** usa o quique, porque
     o ζ já é a restituição e o quique contaria duas vezes, nem a correção de Baumgarte.
3. **`passada`:**
   - a normal passa a ser `novoJn = impulsoNormalMacio(p.jn, p.mn, vn, p.alvo, p.mac)`;
   - o atrito passa a ser `[a1, a2] = atritoDisco(p.j1, p.j2, vt1, vt2, p.m1, p.m2, p.k12, mu*p.jn*p.fator)`;
   - o giro (M̂) fica igual, sobre o jn macio.
4. **`bloco.ts`** (`resolverBloco`): `K[i][i] += cfmMacio(ps[i].mac, ps[i].mn)`, tanto no sistema quanto
   na checagem w ≥ 0. O `c` não muda. É aqui que a borracha divide carga com o metal vizinho: o ponto
   rígido tem γ = 0 e o macio cede.
5. **`aquecer`** (warm start) e **`fatos-contato.ts`** (forca = jn/dt): sem mudança; o −escalaImpulso·jn
   já conta o impulso de partida (teste de equilíbrio com warm start).
6. **`corrigirPosicoes`**: pular os contatos com `macio`. A penetração deles é física.

## 6. Portões e replays

- **Parte A.** Só age onde o par tem `macio`. A `tabelaUniforme` dos portões 4 (`colisao`) e 5
  (`arena`) não tem esse campo e continua `RIGIDO` bit a bit. Mudam os replays com borracha: a roda da
  L-Drago e as pontas de borracha (`solo-ldrago`, `duelo-pegasus-ldrago`) quando o dado entrar.
- **Parte B.** Muda bits em todo contato anisotrópico (k12 ≠ 0 ou m1 ≠ m2):
  - ponta inclinada no chão (portão 3 e a base "bit a bit com o 1A" do cabeçalho do `impulsos.ts`) e
    bey × bey (portão 4). Bey em pé no plano (portão 2): m1 = m2 bit a bit e k12 só ruído do `rotate(q)`
    (~1e-18, zerado por `RUIDO_K12`), então fica idêntico (teste); qualquer inclinação já muda bits.
  - Portão 5: atrito 0 (r = 0), igual em valor. Portão 4: os momentos seguem conservados (impulso
    interno ao par) e o teste de energia só melhora.
  - Todos os replays se regeneram. **Decisão do Claude principal:** ligar a parte B aceitando a quebra
    da base bit a bit do 1A, ou só quando k12 ≠ 0.

## 7. Riscos

- **Determinismo.** Só + − × ÷ e sqrt, iterações fixas (12 e 80); `Math.PI` só como constante.
- **Custo por tick.** O `preparar` ganha um `inversaInercia` a mais por contato (k12) e uma sqrt (ω).
  No atrito anisotrópico deslizando (quase toda ponta inclinada), a passada vai de ~20 para ~400 flops por contato. Com ~6 contatos
  × 4 passadas, são ~10 mil flops por tick. A estimativa é de 26 mil para ~20 mil ticks/s, ainda acima
  do piso de 10 mil. Medir com `npm run medir -- bench` depois de ligar. Um atalho de saída
  determinístico na convergência (|j|/r − 1 < 1e-15) seria compatível com a regra 7.
- **Restituição e(v).** No ponto macio, o e vem do ζ efetivo (tabela do §1), não do `restituicao` nem
  do `escoamento` (hoje os pares com borracha não têm escoamento). Com ωh ≥ 0,8, o e máximo
  alcançável é ~0,32 (ζ = 0). O data pede 0,1–0,4, no limite.
- **Teto `CORRECAO_MAXIMA = 1 m/s`.** taxaBias·δ chega a 1,6–1,8 m/s no choque de 2 m/s (borracha 70,
  m = 20 g; 2,0 com a shore 60). O teto cortaria a força da mola. Para os pontos macios, usar 3 m/s (o
  `maxContactPushSpeed` do Box2D) ou nenhum.
- **Contensou.** F̂ e M̂ seguem aplicando sobre o jn macio, e o u continua calculado no `preparar`. O
  jn macio se espalha por ~π/ω ≈ 1,5–4 ms (3–8 ticks) em vez de 1. Então o atrito do choque também se
  espalha, com o mesmo total μ·∫N dt.
- **Massa de referência.** O k do par sai de m_ref e v_ref; no tick, ω = √(k/m_n) usa o m_n real e pode
  bater no teto em braço longo.
