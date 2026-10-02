<!-- claude---(oraculo-mujoco) -->
# Oráculo MuJoCo

O MuJoCo roda os mesmos cenários simples que o nosso sim, para conferir a física. Ele **não**
substitui o motor nem entra no `npm test`: o Python grava `resultados/*.json` e o lado TS
(`src/tools/oraculo/`, teste `tests/tools/oraculo.test.ts`) só os lê.

## Como rodar

```bash
# uma vez: venv no D: (o C: está cheio), só o pacote oficial do PyPI (google-deepmind)
python -m venv D:\beyblade\tools\mujoco-venv
PIP_CACHE_DIR='D:\tools\pip-cache' D:/beyblade/tools/mujoco-venv/Scripts/python -m pip install --no-cache-dir mujoco

npm run oraculo -- --parametros         # grava oraculo/parametros.json (corpo e cenários, do TS)
cd oraculo/cenarios
D:/beyblade/tools/mujoco-venv/Scripts/python precessao.py   # ~10 s
D:/beyblade/tools/mujoco-venv/Scripts/python contensou.py   # ~5 s
D:/beyblade/tools/mujoco-venv/Scripts/python choque.py      # ~7 s
cd ../.. && npm run oraculo             # tabela nosso × MuJoCo × analítico, com o erro
```

Gravado com MuJoCo 3.14.0. Os números saem de `src/tools/oraculo/parametros.ts` (corpo do Storm
Pegasus compilado: massa, l, I1, I3, raio da roda). Se o corpo ou os cenários mudarem, o teste falha
com "regenere o oráculo": rode tudo de novo e faça commit dos JSONs.

Todo contato é um `<pair>` explícito: sem ele o MuJoCo usa o **maior** atrito dos dois geoms
(o padrão do plano é 1). Cone elíptico em todos.

## Cenários e o que cada um prova

**1. Precessão (`precessao.py`).** Pião na ponta de bola (R = 0,1 e 0,5 mm), inclinado 10°,
ω3 = 500 rad/s, solto parado, μ = 0,8, sem atrito de giro nem ar dos dois lados. Medida igual à do
portão `tests/sim/giroscopio.test.ts`. Prova que o passo livre e o contato da ponta dão a precessão
certa, inclusive com a bola rolando (R = 0,5 mm, onde a fórmula de pivô fixo já erra ~3% e só o
MuJoCo confere). RK4 e implicitfast a 0,5 ms (o pedido) e a 0,1 ms: a 0,5 ms o RK4 erra −0,5% e o
implicitfast −0,1%; a 0,1 ms os dois convergem para o nosso (±0,02%). A referência do teste é RK4
0,1 ms. Nutação: só a frequência tem referência (I3·ω3/I1', com I1' no pivô). Os dois sims **sobem**
no primeiro instante (o escorregamento da bola ao soltar), então a amplitude de pivô fixo não vale;
o MuJoCo amortece a nutação mais depressa (contato mole).
Tolerância: nosso × MuJoCo ±1% nos dois raios; nosso × m·g·ℓ/(I3·ω3) ±1% com R = 0,1 mm.

**2. Contensou (`contensou.py`).** Ponta plana a = 3 mm em pé, ω = 500 rad/s, v = u·ω·a,
μ = 0,8, u ∈ {0; 0,1; 0,5; 1; 2; 10; ∞}. Três referências:
- a **integral** exata da tração de Coulomb no disco com pressão uniforme (`analitico.py`); a série
  de Leine & Glocker (2003) bate com ela a 1e-4, menos perto de u = 1 (lá erra 1,2%);
- a **elipse ideal** (superfície-limite elipsoidal com máxima dissipação), que é o que o cone
  elíptico do MuJoCo aproxima;
- o MuJoCo, com coeficiente de torção μ·(2/3)·a = 1,6 mm (no MuJoCo é um comprimento que já inclui
  μ: torque máx = coef·N). Os extremos conferem: u = 0 dá M/(μN·a) = 2/3; sem giro, F/(μN) = 1.

Achado do MuJoCo: com escorregamento de m/s, o contato convexo e mole infla a normal (pico de
~120·m·g) e o pião **pula** (7 a 200 mm; contato em ~1% dos passos). A doc avisa: "the only way to
initiate slip is to generate some motion in the normal direction" (Computation, convex models). Por
isso a desaceleração do MuJoCo não vale; o que se lê é a razão dos impulsos no primeiro pouso, que
cai na borda do cone. Com o impratio padrão (1) o MuJoCo fica na borda mas pende muito para a
torção (u = 0,5: F/μN = 0,26 contra 0,48 exato e 0,60 da elipse ideal). Com impratio 0,001 (só
sensibilidade, não é o resultado) ele se aproxima da elipse ideal. **Não use o MuJoCo padrão como
alvo da trilha do Contensou: o alvo é a integral.**
O nosso sim de hoje não tem o efeito: atrito de deslizamento e de giro saturam cada um no seu limite
(F/μN = 1 e M/μNa ≈ 2/3 em qualquer u). O M sobe um pouco com u (até 0,69) porque o pião inclina e o
ponto de contato sai do eixo (r × F), não por atrito de giro. Tolerância futura (it.todo): ±0,02 da
integral em F/μN e M/μNa.

**3. Choque (`choque.py`).** Dois discos com a massa, I1, I3 e o raio da roda do Pegasus, em voo,
cada um a 1 m/s contra o outro (aproximação de 2 m/s), e = 0,45, μ = 0,3. No MuJoCo o colisor é uma
esfera do raio da roda centrada no centro de massa (choque central), e o dampratio do solref é
calibrado sem atrito até e = 0,45. Três casos: giros opostos 500/300 (desliza), giros opostos
500/450 (gruda) e mesmo sentido 500/500 (desliza). Giros opostos iguais não escorregam no ponto de
contato, por isso os casos têm giros diferentes. Referência: impulso de Newton + Coulomb.
- Nos casos que deslizam o nosso bate com o analítico (e, coice, Jt/Jn = μ exatos; Δω de B +0,8%).
- O MuJoCo acerta Jt/Jn = μ, mas o escorregamento infla a normal de novo: e sobe para 0,55 (oposto)
  e 1,09 (mesmo sentido: e > 1 na normal, com a energia tirada do giro). Por isso o teste não compara velocidades com o MuJoCo.
- **Bug nosso (pequeno)**: no contato especulativo bey × bey o ponto fica na superfície de um dos
  corpos, e o braço do outro inclui a folga do tick (`contato-beys.ts`, `maisFundo` + `preparar` em
  `impulsos.ts`). O atrito zera o escorregamento num ponto dentro da folga, não na superfície. Variando
  a fase do tick (folga 0,19 a 0,94 mm): sobra escorregamento ≈ |ωB|·folga (0,09 a 0,43 m/s com
  ωB = 450) e a assimetria ΔωB/ΔωA − 1 = folga/R (0,8% a 4,1%). No caso que gruda, Jt/Jn fica 8% a
  39% abaixo do analítico. Pior caso: folga até v_rel·dt (1 mm a 2 m/s) ou MARGEM (3 mm). Não
  consertado aqui (it.todo).
