<!-- claude---(plano-reta-final) -->
# Física v1.0, reta final: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** fechar o que falta da física v1.0 a partir do master `40226d2` (03-10-2026): normal da crista, lei de Johnson
na ponta plana, raio da ponta pela face, coice do degrau no contorno, passo configurável, conserto do `confiavel.ts`,
troca da trigonometria, congelamento e fechamento.

**Architecture:** cada tarefa é uma trilha numa worktree própria (`npm run trilha -- nova <nome>` cria
`D:\beyblade\wt\<nome>` e a branch `trilha/<nome>`), com TDD e commits. O Claude principal faz o merge em série, na ordem
fixa abaixo, com `npm run portao` antes de cada um e `npm run replays:regerar` no master depois. Física que muda bits
regera os replays; dado novo regera o catálogo (`npm run catalogo`).

**Tech Stack:** TypeScript 6 (Node 24 roda `.ts`), Vitest 5, zod 4. Física própria em `src/sim/`, 2 kHz.

> **Concluído em 03-10-2026 (tag `fisica-v1.0`, `8e3eb1f`).** T0–T7 no master; T5: a convergência mostrou o 1º choque caótico
> e a média igual a 2/8/16 kHz, então o `convergencia.fid.ts` (critério por semente) não entrou e o passo fica em 2 kHz.
> Fase E: calibração `4a504d4`, fidelidade 3/16 (achados para o dono), vazão estrita 11 547, determinismo Chrome ok,
> VFX `a5f5cf9`. Fase F: replay `879afc1`, LEIA-MEs `fe97724`, emenda §11 `8e3eb1f`. Beys novos `898e4ae`.
> As partes de código das Tarefas 3, 4 e 7 ficaram desatualizadas (o que entrou está nos merges). <!-- claude---(plano-reta-final) -->

---

## Regras para os agentes (copiadas: agentes não leem o vault)

- Ler `docs/agentes/LEIA-ME.md` antes de tudo. Não ler nem escrever em `D:\Obsidian_claude`.
- Só os arquivos listados na tarefa. Arquivo `.ts` com até 200 linhas. Marcar todo trecho mexido com
  `claude---(<assunto da tarefa>)`.
- Testes: só os do que foi mexido, `npx vitest run <arquivos> --maxWorkers=2`. O portão inteiro é do Claude principal.
  Medida pesada só pela fila: `npm run medir -- <script>`.
- Nenhuma transcendental nova (`Math.sin/cos/tan/asin/acos/atan/atan2/hypot/pow/exp/log/cbrt`, `**` não inteiro) em
  `src/sim`, `src/core` e `src/content`.
- Tolerância nunca afrouxa. Comportamento de fidelidade nunca é alvo de calibração.
- Fail-stop: 2 tentativas ou 600 s por passo travado; aí parar e devolver BLOCKED com a saída.
- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Nada de push, nada de `git stash`.

## Fatos de partida (medidos)

- Master `40226d2`, portão verde: 948 testes, **11 707 ticks/s** de CPU (piso 10 000). Folga total ~1 700 ticks/s,
  dividida no orçamento de cada tarefa.
- **Crista (Tornado Ridge) no BB-10:** raio 125 mm, altura 2,12 mm, flancos 2,5 mm (dentro) e 17 mm (fora), somada
  na grade de 1 mm em `src/content/compilar-estadio.ts:40-43`. A normal do `chao-grade.ts` (bilinear dos gradientes
  centrais dos nós) se afasta da normal da altura bilinear em **12–20° na crista**: o raio do topo (~0,86 mm) é menor que o
  passo da grade. Isso reprova o D4c (normal do fato ponta × chão a ≤ 15° da normal do chão) nas **sementes 13, 14, 16
  e 24** de 1–25 (duelo Pegasus × L-Drago, 6000 ticks). O teste de hoje (`tests/sim/fatos-contato.test.ts:67`) roda só a 7.
- **Ponta plana, lei de Johnson** (Contact Mechanics, cap. 5): punção plana rígida de raio a inclinada de θ sobre
  semi-espaço elástico. M = (4/3)·E*·a³·θ; o centro de pressão anda e = M/N; descola (só a borda) em e = a/3, ou seja,
  **θt = N/(4·a²·E*)**. Com k = (4/3)·E*·a³ calculado no content, a lei no sim é e = min(a, k·s/(m·g)). Troca o
  `anguloTransicao` (número posto à mão) por conta. O código está em patch:
  `D:\beyblade\wt\ponta-johnson\docs\superpowers\plans\2026-10-03-ponta-johnson.patch` (29 arquivos, commits `4cb8e74`,
  `3ddcab7`, `ef7ae6b`). Medido com o patch: portão 2 intacto (perda/esperada = 1,00000); energia sem violação; **a
  `moagem.test` cai nas cenas de 0,2 N: 682/622 → 47/41 ticks com impulso (piso 200)**; as de 0,5 N dão 309/252 e passam.
- **Raio da ponta:** o `ponta.raio` do spec é o raio externo; o cone e o atrito de giro pedem o raio da face (a_face).
  LF: a_face **2,66 mm** (2,4–2,8 por azimute; o fundo é estrela de 6 pontas; dump e STL concordam), hoje 3,00. RF:
  a_face **1,73 mm** (malha Hjekydell) ou **2,05 mm** (malha WeldedMetal), raio externo 2,65 mm; hoje 2,775 (Fandom).
  Nenhuma medida física do RF.
- **Coice do contorno:** depois da trilha `coice-falso`, o coice da borda no último 0,5 s antes da saída caiu de 31% para
  9% do Σjn·|n_y| (P × L, 20 sementes). Sobrou o **degrau com as duas vizinhas ("dy no teto"), ~40% do Σjn·|n_y|**: a
  diferença central entre as faixas a ±1,5 mm atravessa um degrau, passa do teto de 60° e vira empurrão vertical.
- **T7 (`trilha/manifold-poda`):** terminou em "manter lobo". A escolha `poda` ficou no código, desligada.

## Portões que são do dono (perguntar uma vez, juntos)

**Decididos em 03-10:** A **sim** (chão composto), B **sim** (moagem a 0,5 N), C: RF = 1,9 mm estimado (meio das duas malhas;
sem medida física, decisão dele); a LF vai a 2,66 mm.

- **Portão A, conserto da crista (Tarefa 1):** o padrão proposto é o chão composto (crista analítica sobre a grade). Sem o
  sim dele, só os passos 1–2 da Tarefa 1 (testes vermelhos) rodam; o conserto espera. Se ele escolher outra forma
  (Hermite bicúbico), a Tarefa 1 é reescrita antes de despachar.
- **Portão B, cena da moagem (Tarefa 2):** o padrão proposto é trocar as cenas fracas de 0,2 N por 0,5 N, mantendo
  `> 200`. Sem o sim, a Tarefa 2 para antes do passo 4. Se a 0,5 N falhar no master novo, BLOCKED: não escolher força para
  passar.
- **Portão C, raio da RF (Tarefa 3):** sem medida dele (paquímetro ou a pesquisa do Gemini em `D:\searchbeyblade\`), a RF
  fica como está e só a LF muda.

## Ordem, paralelismo e arquivos

```
Já, em paralelo (sem portão):  T4 degrau-contorno · T5 passo-configuravel · T6 confiavel-geometria · T1 passos 1–2
Depois do portão A:            T1 resto (crista-normal)
Depois do merge da T1 + B:     T2 ponta-johnson
Depois da T2:                  T3 raio-face
Merge em série:                T1 → T2 → T3 → T4 → T5 → T7 troca-trig → T8 Fase E → T9 Fase F   (T6 a qualquer hora)
```

| Tarefa | Worktree | Arquivos (só estes) | Orçamento de vazão |
|---|---|---|---|
| T1 | `crista-normal` | `src/core/ressalto.ts` (novo), `src/content/crista.ts`, `src/content/compilar-estadio.ts`, `src/sim/chao-grade.ts`, `tests/sim/chao-crista.test.ts` (novo), `tests/sim/chao-bits.test.ts`, `tests/core/ressalto.test.ts` (novo), `tests/replays/**` (regerados) | −300 |
| T2 | `ponta-johnson-merge` | os 29 do patch + `tests/sim/moagem.test.ts` | −200 |
| T3 | `raio-face` | `data/parts/tips/lf.ts`, `data/parts/tips/rf.ts` (só com o portão C), `docs/parametros.md`, `tests/replays/**` | 0 |
| T4 | `degrau-contorno` | `src/sim/contorno.ts`, `tests/sim/normal-degrau.test.ts` (novo), `tests/replays/**` | −100 |
| T5 | `passo-configuravel` | `src/sim/mundo.ts`, `src/tools/bancada/duelo.ts`, `tests/sim/passo-configuravel.test.ts` (novo), `tests/fidelidade/convergencia.fid.ts` (novo) | 0 |
| T6 | `confiavel-geometria` | `pipeline/quina/confiavel.ts`, `pipeline/quina/identidade.ts`, `tests/pipeline/confiavel.test.ts` (novo); apagar `pipeline/quina/_conferir.ts` | — |
| T7 | `troca-trig` | todo `src/sim`, `src/core`, `src/content` com chamada trocada; `tests/arquitetura/sem-transcendentais.test.ts` (novo); `tests/replays/**` | −1 000 |

T1, T4, T5 e T6 não dividem arquivo nenhum. `tests/replays/**` é regerado só no master, depois de cada merge.

**Fim de toda tarefa de física (o Claude principal, no master):**
1. `git merge --no-ff trilha/<nome>`; `npm run portao` (verde, com o número da vazão anotado no diário).
2. `npm run replays:regerar`; commit "replays: regerados depois de <nome>".
3. Se mexeu em `data/`: `npm run catalogo`; commit.
4. `npm run trilha -- fim <nome>`.

---

### Tarefa 0: higiene (Claude principal, sem agente)

**Files:** nenhum código; worktrees e rascunhos.

- [ ] **Passo 1: `manifold-poda` não entra.** A decisão foi manter `lobo`, e a escolha `poda` desligada seria código morto.
  Manter a branch como registro; `npm run trilha -- fim manifold-poda` se a worktree existir.
- [ ] **Passo 2: worktrees encerradas.** `diag-ldrago` (diagnóstico concluído: a saída do L-Drago é física) e
  `equilibrio-ponta` (o Winkler dela foi superado pela lei de Johnson): `npm run trilha -- fim diag-ldrago` e
  `npm run trilha -- fim equilibrio-ponta`, mantendo as branches. `tigela-spline` fica até o dono decidir.
- [ ] **Passo 3: rascunhos do master.** Copiar `src/tools/diag/_energia.ts`, `_energia2.ts`, `_theta.ts`,
  `_equilibrio.ts` e `_zigue.ts` para o scratchpad da sessão e apagá-los do repositório (os achados estão no vault, nota
  `fisica/saida-e-ring-out` e `fisica/nutacao`). `pipeline/quina/_conferir.ts` sai na Tarefa 6.

```bash
git -C /d/beyblade/sim status --short
```
Esperado depois: nenhuma linha `??` de `_*.ts`.

---

### Tarefa 1: normal da crista pelo mesmo interpolante da altura (`crista-normal`)

**Desenho.** A crista continua somada em `alturas` (o visual, o `medirParede`, o painel e os testes de content não mudam).
A grade ganha um campo opcional `ressalto` (em m, já com a escala), com a regra: **`ressalto` presente = o relevo já está
somado em `alturas`**. O `criarChaoGrade` tira o relevo de cada nó numa cópia privada (a base lisa), tira os gradientes
centrais dessa base e, na consulta, soma o relevo analítico e a derivada dele vezes (x/r, z/r). Sem `ressalto`, o
caminho é o de hoje, bit a bit. O relevo com derivada mora em `src/core/` porque o content não pode importar arquivo novo
do `src/sim` (`tests/arquitetura/fronteiras.ts`).

**Files:**
- Create: `src/core/ressalto.ts`, `tests/core/ressalto.test.ts`, `tests/sim/chao-crista.test.ts`
- Modify: `src/content/crista.ts:36-40`, `src/content/compilar-estadio.ts:7-15,40-44`, `src/sim/chao-grade.ts`
  (inteiro), `tests/sim/chao-bits.test.ts:75-83`

- [ ] **Passo 1: testes vermelhos da crista (rodam antes do portão A).** Criar `tests/sim/chao-crista.test.ts`:

```ts
// claude---(crista-normal)
// A normal do chão do BB-10 na Tornado Ridge tem de ser a do gradiente da altura que o contato usa. Antes do conserto a
// normal da grade (bilinear dos gradientes centrais) erra 12–20° ali (o topo da crista é mais estreito que a grade de
// 1 mm) e o D4c reprova as sementes 13, 14, 16 e 24.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
const g = compilarEstadio('bb10', dados);
const chao = criarChaoGrade(g);
const banc = criarBancada(dados);
const COS_5 = Math.cos((5 * Math.PI) / 180);
const COS_15 = Math.cos((15 * Math.PI) / 180);

/** Normal pela diferença central da altura, com passo pequeno dentro da célula. */
function normalDaAltura(x: number, z: number): { x: number; y: number; z: number } {
  const e = 2e-6;
  const hx = (chao.altura(x + e, z) - chao.altura(x - e, z)) / (2 * e);
  const hz = (chao.altura(x, z + e) - chao.altura(x, z - e)) / (2 * e);
  const l = Math.sqrt(hx * hx + 1 + hz * hz);
  return { x: -hx / l, y: 1 / l, z: -hz / l };
}

/** Pontos no anel da crista (r de 122,6 a 141,9 mm), longe das bordas de célula (a diferença central não atravessa quina). */
function pontosDoAnel(): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 64; i++) {
    const r = 0.1226 + (0.0193 * i) / 63;
    for (let k = 0; k < 48; k++) {
      const a = (2 * Math.PI * k) / 48 + 0.0137;
      const x = r * Math.cos(a), z = r * Math.sin(a);
      const u = (x - g.origem) / g.passo, w = (z - g.origem) / g.passo;
      const fu = u - Math.floor(u), fw = w - Math.floor(w);
      if (fu < 0.01 || fu > 0.99 || fw < 0.01 || fw > 0.99) continue;
      pts.push([x, z]);
    }
  }
  return pts;
}

describe('chão do BB-10 na crista', () => {
  it('a normal fica a ≤ 5° do gradiente da altura em todo o anel', () => {
    let pior = 1;
    for (const [x, z] of pontosDoAnel()) {
      const n = chao.normal(x, z), m = normalDaAltura(x, z);
      pior = Math.min(pior, n.x * m.x + n.y * m.y + n.z * m.z);
    }
    expect(pior).toBeGreaterThanOrEqual(COS_5);
  });

  it('alturaENormal dá os mesmos bits de altura + normal no anel', () => {
    const s = { altura: 0, nx: 0, ny: 0, nz: 0 };
    for (const [x, z] of pontosDoAnel()) {
      chao.alturaENormal!(x, z, s);
      const n = chao.normal(x, z);
      expect([s.altura, s.nx, s.ny, s.nz]).toEqual([chao.altura(x, z), n.x, n.y, n.z]);
    }
  });

  // D4c nas sementes que o master reprova (duelo P × L, 6000 ticks, como o fatos-contato.test.ts:67)
  for (const semente of [13, 14, 16, 24]) {
    it(`D4c, semente ${semente}: normal do fato ponta-chão a ≤ 15° da normal do chão`, () => {
      const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('meteo-l-drago-lw105lf')] as const;
      const m = criarMundo({ chao: banc.chao, beys: [...specs], semente, materiais: banc.materiais, arena: banc.arena, fatosContato: { cada: 1 } });
      for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
      let pior = 1;
      while (m.tick < 6000) {
        for (const f of passo(m) as Fato[]) {
          if (f.tipo !== 'contato' || f.par !== 'ponta-chao') continue;
          const nc = banc.chao.normal(f.ponto.x, f.ponto.z);
          pior = Math.min(pior, f.normal.x * nc.x + f.normal.y * nc.y + f.normal.z * nc.z);
        }
      }
      expect(pior).toBeGreaterThanOrEqual(COS_15);
    }, 120_000);
  }
});
```

- [ ] **Passo 2: confirmar que está vermelho no master.**

Run: `npx vitest run tests/sim/chao-crista.test.ts --maxWorkers=2`
Esperado: FAIL no "≤ 5°" (pior bem abaixo de cos 5°) e em pelo menos uma das sementes 13, 14, 16, 24. O teste dos bits
pode passar. Se o "≤ 5°" passar, parar: BLOCKED (a medida de partida não se confirma). Commit só do teste:

```bash
git add tests/sim/chao-crista.test.ts
git commit -m "test(crista-normal): normal do BB-10 na crista contra o gradiente da altura; D4c nas sementes 13, 14, 16, 24 (vermelho)"
```

- [ ] **Passo 3 (portão A em diante): o relevo com derivada em `src/core/ressalto.ts`.** Teste primeiro, em
  `tests/core/ressalto.test.ts`:

```ts
// claude---(crista-normal)
import { describe, it, expect } from 'vitest';
import { relevoRessalto } from '../../src/core/ressalto.ts';
import type { RelevoComDerivada } from '../../src/core/ressalto.ts';

const C = { raio: 125, altura: 2.12, flancoDentro: 2.5, flancoFora: 17 };
const out: RelevoComDerivada = { valor: 0, deriv: 0 };

describe('relevo do ressalto', () => {
  it('pico no raio, zero fora dos flancos', () => {
    expect(relevoRessalto(125, C, out).valor).toBeCloseTo(2.12, 12);
    expect(relevoRessalto(125 - 2.5, C, out)).toEqual({ valor: 0, deriv: 0 });
    expect(relevoRessalto(125 + 17, C, out)).toEqual({ valor: 0, deriv: 0 });
    expect(relevoRessalto(0, C, out)).toEqual({ valor: 0, deriv: 0 });
  });
  it('a derivada é a da diferença central do valor (±1e-6 mm), dos dois lados', () => {
    for (let r = 122.6; r < 141.9; r += 0.37) {
      const d = (relevoRessalto(r + 1e-6, C, { valor: 0, deriv: 0 }).valor - relevoRessalto(r - 1e-6, C, { valor: 0, deriv: 0 }).valor) / 2e-6;
      expect(relevoRessalto(r, C, out).deriv).toBeCloseTo(d, 5);
    }
  });
  it('a derivada é contínua no pico e nos pés (smoothstep: s\' = 0 nas pontas)', () => {
    expect(relevoRessalto(125, C, out).deriv).toBe(0);
    expect(Math.abs(relevoRessalto(122.5 + 1e-9, C, out).deriv)).toBeLessThan(1e-6);
    expect(Math.abs(relevoRessalto(142 - 1e-9, C, out).deriv)).toBeLessThan(1e-6);
  });
});
```

Run: `npx vitest run tests/core/ressalto.test.ts --maxWorkers=2` → FAIL ("Cannot find module"). Criar
`src/core/ressalto.ts`:

```ts
// claude---(crista-normal)
// O relevo da Tornado Ridge (ressalto anelar) e a derivada radial, só + − × ÷. Usado na compilação (content, somado na
// grade) e no chão (sim, altura e normal exatas na crista, mais estreita que a grade de 1 mm). Mesma unidade em r e em c.

export interface Ressalto {
  /** raio do pico */
  readonly raio: number;
  /** altura do pico acima do chão */
  readonly altura: number;
  /** largura da subida, do lado do centro */
  readonly flancoDentro: number;
  /** largura da descida, do lado de fora */
  readonly flancoFora: number;
}

/** Valor e derivada radial; o chamador reaproveita o objeto (caminho quente sem alocação). */
export interface RelevoComDerivada { valor: number; deriv: number }

/** smoothstep s = 3u² − 2u³ (s' = 6u(1 − u)): subida em u = 1 + d/flancoDentro, descida em u = 1 − d/flancoFora. */
export function relevoRessalto(r: number, c: Ressalto, out: RelevoComDerivada): RelevoComDerivada {
  const d = r - c.raio;
  if (d <= -c.flancoDentro || d >= c.flancoFora) { out.valor = 0; out.deriv = 0; return out; }
  if (d < 0) {
    const u = 1 + d / c.flancoDentro;
    out.valor = c.altura * (u * u * (3 - 2 * u));
    out.deriv = (c.altura * 6 * u * (1 - u)) / c.flancoDentro;
  } else {
    const u = 1 - d / c.flancoFora;
    out.valor = c.altura * (u * u * (3 - 2 * u));
    out.deriv = (-c.altura * 6 * u * (1 - u)) / c.flancoFora;
  }
  return out;
}
```

Run de novo: PASS. A ordem das operações do valor é a mesma do `suave` de `src/content/crista.ts`, então as alturas
compiladas não mudam um bit.

- [ ] **Passo 4: o content passa a usar o core.** Em `src/content/crista.ts`, trocar a função `relevoRessalto` (linhas
  36-40) e o `suave` por:

```ts
import { relevoRessalto as relevoCore } from '../core/ressalto.ts'; // claude---(crista-normal) uma fórmula só

const tmp = { valor: 0, deriv: 0 };
/** Relevo em r (mesma unidade de c); a derivada fica no core, para o chão. */
export function relevoRessalto(r: number, c: RessaltoMm): number {
  return relevoCore(r, c, tmp).valor;
}
```

Em `src/content/compilar-estadio.ts`, no tipo (linhas 7-15) acrescentar, com o import
`import type { Ressalto } from '../core/ressalto.ts';`:

```ts
  /** claude---(crista-normal) a crista em m, JÁ SOMADA em `alturas`; o chão tira dos nós e soma a analítica na consulta */
  ressalto?: Ressalto;
```

e no `return` (linha 44):

```ts
  return {
    n: grade.n, passo: grade.passoMm * k, origem: grade.origemMm * k, alturas,
    ...(crista ? { ressalto: { raio: crista.raio * k, altura: crista.altura * k, flancoDentro: crista.flancoDentro * k, flancoFora: crista.flancoFora * k } } : {}), // claude---(crista-normal)
  };
```

Run: `npx vitest run tests/content/crista.test.ts tests/content/crista-estadio.test.ts tests/content/compilar-estadio.test.ts --maxWorkers=2`
Esperado: PASS (as alturas são as mesmas).

- [ ] **Passo 5: o chão composto em `src/sim/chao-grade.ts`.** No `Grade` acrescentar:

```ts
  /** claude---(crista-normal) presente = este relevo JÁ está somado em `alturas` (m). O chão o tira dos nós e o soma
   * analítico na consulta, com a derivada exata. Quem troca `alturas` de uma grade com ressalto tem de manter a regra. */
  readonly ressalto?: Ressalto;
```

(import `import { relevoRessalto } from '../core/ressalto.ts'; import type { Ressalto, RelevoComDerivada } from '../core/ressalto.ts';`).
No começo de `criarChaoGrade`, trocar `const { n, passo, origem, alturas } = g;` por:

```ts
  const { n, passo, origem, ressalto } = g;
  // claude---(crista-normal) sem ressalto, o vetor vivo de sempre (bits idênticos); com ele, a base lisa (alturas − relevo)
  const alturas = ressalto ? semRessalto(g, ressalto) : g.alturas;
  const rel: RelevoComDerivada = { valor: 0, deriv: 0 };
  const rDentro = ressalto ? Math.max(0, ressalto.raio - ressalto.flancoDentro) : 0;
  const rFora = ressalto ? ressalto.raio + ressalto.flancoFora : 0;
  const r2Dentro = rDentro * rDentro, r2Fora = rFora * rFora;
  /** relevo em (x, z) em `rel` (deriv já dividida por r); false fora do anel, sem sqrt */
  function noAnel(x: number, z: number): boolean {
    const r2 = x * x + z * z;
    if (!(r2 > r2Dentro && r2 < r2Fora)) return false;
    const r = Math.sqrt(r2);
    relevoRessalto(r, ressalto as Ressalto, rel);
    rel.deriv /= r;
    return true;
  }
```

e, fora da função:

```ts
// claude---(crista-normal)
/** Cópia das alturas sem o relevo em cada nó (o resíduo da escala em ponto flutuante é ~1e-19 m). */
function semRessalto(g: Grade, c: Ressalto): Float64Array {
  const base = new Float64Array(g.alturas);
  const t: RelevoComDerivada = { valor: 0, deriv: 0 };
  for (let iz = 0; iz < g.n; iz++) {
    for (let ix = 0; ix < g.n; ix++) {
      const x = g.origem + ix * g.passo, z = g.origem + iz * g.passo;
      base[iz * g.n + ix] = (base[iz * g.n + ix] as number) - relevoRessalto(Math.sqrt(x * x + z * z), c, t).valor;
    }
  }
  return base;
}
```

Nas três consultas, depois do `return` de `FORA_DA_GRADE` (que continua antes de tudo):
- `altura`: `const h = bilinear(alturas, iz * n + ix, u - ix, w - iz); return ressalto && noAnel(x, z) ? h + rel.valor : h;`
- `normal`: trocar `const nx = -bilinear(gx, i, fx, fz), nz = -bilinear(gz, i, fx, fz);` por

```ts
      let bx = bilinear(gx, i, fx, fz), bz = bilinear(gz, i, fx, fz);
      if (ressalto && noAnel(x, z)) { bx += rel.deriv * x; bz += rel.deriv * z; } // claude---(crista-normal)
      const nx = -bx, nz = -bz;
```

- `alturaENormal`: a mesma troca do gradiente, e `saida.altura = bilinear(alturas, i, fx, fz);` vira

```ts
      const h = bilinear(alturas, i, fx, fz);
      saida.altura = ressalto && dentro ? h + rel.valor : h; // claude---(crista-normal) `dentro` = noAnel(x, z), chamado uma vez acima
```

(chamar `const dentro = ressalto ? noAnel(x, z) : false;` uma vez e usar nos dois). Sem `ressalto`, `-bx` dá os mesmos
bits de `-bilinear(...)`.

- [ ] **Passo 6: os bits fora da crista.** Em `tests/sim/chao-bits.test.ts`, no laço dos estádios (linhas 75-83), comparar
  a grade sem o campo e acrescentar o caso longe do anel:

```ts
  for (const id of dados.estadios.keys()) {
    it(`estádio ${id}: ${PONTOS} pontos, 0 diferenças (sem o ressalto)`, () => {
      const { ressalto: _fora, ...g } = compilarEstadio(id, dados); // claude---(crista-normal) o congelado não conhece o ressalto
      const r = compararBits(criarChaoGrade(g), criarChaoGradeCongelado(g), pontos(g, 12345));
      expect(r.total).toBeGreaterThanOrEqual(PONTOS);
      expect(r.difs).toBe(0);
    });
    // claude---(crista-normal) com o ressalto, longe do anel (|r − raio| > flanco + 2 passos) nada muda
    it(`estádio ${id}: com o ressalto, 0 diferenças longe da crista`, () => {
      const g = compilarEstadio(id, dados);
      const c = g.ressalto;
      const longe = pontos(g, 12345).filter(([x, z]) => {
        if (!c || !Number.isFinite(x) || !Number.isFinite(z)) return true;
        const r = Math.sqrt(x * x + z * z);
        return r < c.raio - c.flancoDentro - 2 * g.passo || r > c.raio + c.flancoFora + 2 * g.passo;
      });
      const r = compararBits(criarChaoGrade(g), criarChaoGradeCongelado(g), longe);
      expect(r.difs).toBe(0);
    });
  }
```

- [ ] **Passo 7: verde.**

Run: `npx vitest run tests/sim/chao-crista.test.ts tests/sim/chao-bits.test.ts tests/core/ressalto.test.ts tests/sim/fatos-contato.test.ts --maxWorkers=2`
Esperado: PASS em todos. Se o "≤ 5°" ainda falhar fora do topo da crista (ruído da grade base), parar: BLOCKED com o pior
ponto (r, ângulo). Não afrouxar o 5°.

A vazão é medida no portão do merge (orçamento −300 ticks/s); o relatório diz quantas consultas por tick caem no anel.

- [ ] **Passo 8: commit.**

```bash
git add src/core/ressalto.ts src/content/crista.ts src/content/compilar-estadio.ts src/sim/chao-grade.ts tests/core/ressalto.test.ts tests/sim/chao-bits.test.ts
git commit -m "fix(crista-normal): altura e normal da crista pelo mesmo relevo analítico; a grade guarda só a base lisa"
```

Merge: bloco "Fim de toda tarefa de física". Muda os bits dos replays no BB-10 (esperado).

---

### Tarefa 2: lei de Johnson na ponta plana (`ponta-johnson-merge`, depois da T1 e do portão B)

**Files:** os 29 do patch (lista: `git apply --stat` do patch) + `tests/sim/moagem.test.ts:7-20`.

- [ ] **Passo 1: aplicar sem os gerados.** Na worktree nova (a partir do master com a T1):

```bash
git apply --3way --exclude='tests/replays/*.json' --exclude='tests/replays/sem-manifold/*.json' --exclude=docs/parametros.md /d/beyblade/wt/ponta-johnson/docs/superpowers/plans/2026-10-03-ponta-johnson.patch
```
Esperado: aplica sem conflito. Conflito = BLOCKED com a lista de arquivos.

- [ ] **Passo 2: nenhuma transcendental nova.**

```bash
git diff -U0 -- src/sim src/content | grep -E '^\+.*(Math\.(sin|cos|tan|asin|acos|atan|atan2|hypot|pow|exp|log|cbrt)|\*\* *[0-9]*\.[0-9])'
```
Esperado: nenhuma linha. (O `Math.sin(anguloTransicao)` do `disco.ts` sai com o patch.)

- [ ] **Passo 3: os testes do patch.**

Run: `npx vitest run tests/sim/ponta-johnson.test.ts tests/content/rigidez-ponta.test.ts tests/content/compilar-bey.test.ts tests/sim/manifold.test.ts tests/sim/contato.test.ts --maxWorkers=2`
Esperado: PASS. Os pins `9e25661e`/`4281e1d4` do `manifold.test.ts` são em chão plano (`criarChaoPlano`), então a T1 não
os muda; se falharem, BLOCKED com o hash novo (não repinar sem explicar a causa).

- [ ] **Passo 4 (portão B): a cena da moagem.** Medir antes de mudar:

Run: `npx vitest run tests/sim/moagem.test.ts --maxWorkers=2`
Esperado: FAIL só nas cenas de 0,2 N (47/41 ticks). Em `tests/sim/moagem.test.ts`, trocar
`fracas = [[0.2, 0], [0.2, 1], [0.5, 0], [0.5, 1]] as const` por `fracas = [[0.5, 0], [0.5, 1]] as const` e acrescentar
ao comentário de cabeçalho:

```ts
// claude---(ponta-johnson) Cena trocada de novo (03-10, OK do dono): com a lei de Johnson (θt = N/(4a²E*)) os dentes a
// 0,2 N descolam no cone e a cena deixa de moer (682/622 → 47/41 ticks com impulso); a 0,5 N dá 309/252. O piso de 200
// não mudou: o teste confere que a cena mói, não a força.
```

Run de novo: PASS. Se 0,5 N der ≤ 200 em alguma cena: BLOCKED (não subir a força para passar).

- [ ] **Passo 5: commit.**

```bash
git add -A src data tests docs/superpowers
git commit -m "feat(ponta-johnson): centro de pressão da ponta plana pela punção inclinada de Johnson (θt = N/(4a²E*)); moagem a 0,5 N"
```

Merge: bloco "Fim de toda tarefa de física", com `npm run catalogo` (o patch tira `anguloTransicao` do dado). Medir
depois do merge, pela fila: `npm run medir -- fidelidade` só os comportamentos 7, 10b e 11 (relatório, sem alvo).

---

### Tarefa 3: raio da ponta pela face (`raio-face`, depois da T2)

**Files:** `data/parts/tips/lf.ts:10`, `data/parts/tips/rf.ts:10` (só com o portão C).

- [ ] **Passo 1: LF.** Em `data/parts/tips/lf.ts`, trocar a linha 10 por:

```ts
  raio: mm(2.66, fonte('dump-3ds', 'BO_LF', 'claude---(raio-face) a_face: fim da face plana (2,4–2,8 por azimute; o fundo é estrela de 6 pontas; o STL concorda). O raio externo era 3,0')),
```

- [ ] **Passo 2 (portão C, decidido 03-10): RF = 1,9 mm.** Sem paquímetro e sem fonte que meça a face, ele pediu um
  valor estimado. O meio das duas malhas, fixo (não faixa: um dado geométrico não vira botão da calibração):

```ts
  raio: mm(1.9, fonte('estimativa', 'malhas Hjekydell (1,73) e WeldedMetal (2,05, arco da borda 0,6 mm)', 'claude---(raio-face) a_face, meio das duas malhas; raio externo 2,65 nelas e 5,55/2 na Fandom; sem medida física (decisão do dono, 03-10)')),
```

- [ ] **Passo 3: testes de content e da ponta.**

Run: `npx vitest run tests/content tests/sim/ponta-johnson.test.ts tests/sim/disco-chao.test.ts --maxWorkers=2`
Esperado: PASS. Um teste que fixa o raio antigo e falha = BLOCKED com o nome (não editar o limite).

- [ ] **Passo 4: commit.**

```bash
git add data/parts/tips/lf.ts data/parts/tips/rf.ts
git commit -m "data(raio-face): raio da ponta LF pela face plana, 2,66 mm (quina-pontas)"
```

Merge: bloco "Fim", com `npm run catalogo`. Medir pela fila os comportamentos 10b, 11 e 18 (a borda da ponta é o gatilho
da saída), antes × depois, só relatório.

---

### Tarefa 4: coice do degrau no contorno (`degrau-contorno`, já)

**Causa.** `inclinacaoDoPerfil` (`src/sim/contorno.ts:96-112`) tira a diferença central entre as faixas a ±1,5 mm
quando as duas existem. Se uma delas está depois de um degrau, a diferença mede a parede do degrau, passa do teto de 60°
e a normal empurra na vertical. Conserto: com as duas vizinhas, olhar os dois lados; o lado acima do teto é a parede do
degrau, e a face é a do lado liso; os dois lados acima do teto = quina (`null`, a normal-contato decide pelo par). Face lisa
dos dois lados: a mesma expressão de hoje, bit a bit.

**Files:** Modify `src/sim/contorno.ts:96-103`; Create `tests/sim/normal-degrau.test.ts`.

- [ ] **Passo 1: teste vermelho.** `tests/sim/normal-degrau.test.ts`:

```ts
// claude---(degrau-contorno)
// Degrau no contorno com as duas vizinhas a ±1,5 mm: a diferença central media a parede do degrau (8 mm em 3 mm, acima do
// teto de 60°) e a normal subia a 60°: o "dy no teto", ~40% do Σjn·|n_y| no último 0,5 s antes da saída (P × L).
import { describe, it, expect } from 'vitest';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { normalNoPonto, normalNaFace } from '../../src/sim/contorno.ts';
import { specTeste } from './apoio.ts';

const N = 64;
function faixas(y0: number, altura: number, n: number, raio: (yMeio: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * altura, r = raio(a + altura / 2);
    return { y0: a, y1: a + altura, raios: new Array<number>(N).fill(r), materiais: new Array(N).fill('metal') };
  });
}

describe('normal num degrau do contorno', () => {
  // faixas de 1 mm de 12 a 24 mm; raio 20 mm abaixo de 18 mm e 28 mm de 18 mm para cima
  const degrau = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => (y < 0.018 ? 0.020 : 0.028)) });

  it('logo abaixo do degrau (y = 17,5 mm) a face é a do lado liso: normal horizontal', () => {
    const n = normalNoPonto(degrau, 0.0175, 0.3);
    expect(Math.abs(n.y)).toBeLessThan(1e-12);
    expect(normalNaFace(degrau, 0.0175, 0.3)).not.toBeNull();
  });

  it('logo acima do degrau (y = 18,5 mm) também', () => {
    expect(Math.abs(normalNoPonto(degrau, 0.0185, 0.3).y)).toBeLessThan(1e-12);
  });

  it('cone liso (dr/dy = −2/3): a diferença central de sempre', () => {
    const cone = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => 0.026 - (2 / 3) * (y - 0.012)) });
    const n = normalNoPonto(cone, 0.018, 0);
    // normal ∝ (1, −dr/dy, 0) = (1, 2/3, 0) em θ = 0
    expect(n.y / n.x).toBeCloseTo(2 / 3, 12);
  });
});
```

Run: `npx vitest run tests/sim/normal-degrau.test.ts --maxWorkers=2`
Esperado: FAIL nos dois primeiros (|n.y| ≈ 0,866), PASS no cone. Commit do teste:

```bash
git add tests/sim/normal-degrau.test.ts
git commit -m "test(degrau-contorno): normal no degrau com as duas vizinhas (vermelho: 60° do teto)"
```

- [ ] **Passo 2: conserto.** Em `src/sim/contorno.ts`, trocar a linha
  `if (rs > 0 && rd > 0) return (rs - rd) / (2 * DY_PERFIL);` por:

```ts
  if (rs > 0 && rd > 0) {
    // claude---(degrau-contorno) as duas vizinhas existem, mas uma pode estar depois de um degrau: o lado acima do teto é
    // a parede do degrau, não a face; a face é o lado liso. Os dois acima do teto: quina (a normal-contato decide o par)
    const r = raioNoAngulo(f, theta);
    const sobe = (rs - r) / DY_PERFIL, desce = (r - rd) / DY_PERFIL;
    const ingremeS = sobe > INCLINACAO_MAXIMA || sobe < -INCLINACAO_MAXIMA;
    const ingremeD = desce > INCLINACAO_MAXIMA || desce < -INCLINACAO_MAXIMA;
    if (!ingremeS && !ingremeD) return (rs - rd) / (2 * DY_PERFIL);
    if (ingremeS && ingremeD) return null;
    return ingremeS ? desce : sobe;
  }
```

Atenção ao `return null` dentro de `inclinacaoDoPerfil`: o tipo já é `number | null` e o `normalNoPonto` trata `null` como
face vertical; o `normalNaFace` devolve `null` (quina). Conferir que `faixaEm`/`raioNoAngulo` já existem no arquivo (sim).

- [ ] **Passo 3: verde e sem regressão.**

Run: `npx vitest run tests/sim/normal-degrau.test.ts tests/sim/normal-par.test.ts tests/sim/normal-quina.test.ts tests/sim/normal-borda.test.ts tests/sim/contorno.test.ts tests/sim/manifold.test.ts --maxWorkers=2`
Esperado: PASS em todos (a antissimetria a 1e-12 do `normal-par` inclusive). Falha fora do arquivo novo = BLOCKED.

- [ ] **Passo 4: commit.**

```bash
git add src/sim/contorno.ts
git commit -m "fix(degrau-contorno): degrau com as duas vizinhas usa a face do lado liso, não a parede no teto de 60°"
```

Merge: bloco "Fim". Medir pela fila, antes e depois: `npm run medir -- diag:coice --sementes 20 --pares p-l`; anotar a
linha "teto de 60°" (partida: ~40% do Σjn·|n_y|) e os comportamentos 5, 15 e 18 da fidelidade. Só relatório.

---

### Tarefa 5: passo configurável e convergência 2 × 8 kHz (`passo-configuravel`, já)

**Desenho.** `DT = 1/2000` continua exportado como o padrão. O mundo ganha `dt`, e o `passo` usa `m.dt`. O hash só inclui
o dt quando ele difere do padrão (os replays não mudam). Armadilha da convergência: o fato `choque` traz o impulso de UM
tick, que a 8 kHz é ~¼ por construção; o coice comparado é a soma Σjn do par bey × bey no episódio inteiro do 1º choque.

**Files:** Modify `src/sim/mundo.ts:38,43-87,120-160,178-187`, `src/tools/bancada/duelo.ts:55-104`;
Create `tests/sim/passo-configuravel.test.ts`, `tests/fidelidade/convergencia.fid.ts`.

- [ ] **Passo 1: procurar o 2 kHz escondido.**

```bash
grep -rnE "\bDT\b|0\.0005\b|5e-4|/ ?2000\b|1 / 2000" src/sim
```
Esperado: só `mundo.ts` (DT) e `manifold.ts:33` (`janelaProfundidade: 0.0005`, que é comprimento, não tempo). Outra
ocorrência de tempo = BLOCKED com a lista.

- [ ] **Passo 2: teste vermelho.** `tests/sim/passo-configuravel.test.ts`:

```ts
// claude---(passo-configuravel)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste } from './apoio.ts';

describe('passo configurável', () => {
  it('padrão: dt = 1/2000 e o hash não muda', () => {
    const a = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    const b = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt: DT });
    expect(a.dt).toBe(1 / 2000);
    expect(hashMundo(a)).toBe(hashMundo(b));
  });
  it('queda livre a 8 kHz: v cai g·dt por tick', () => {
    const m = criarMundo({ chao: criarChaoPlano(-1), beys: [specTeste()], semente: 1, dt: 1 / 8000 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, direcao: 0, inclinacao: 0, velocidade: 0, omega: 100, alturaQueda: 0.5, fase: 0 } });
    passo(m);
    const v0 = m.corpos[0]!.v.y;
    passo(m);
    expect(m.corpos[0]!.v.y - v0).toBeCloseTo(-GRAVIDADE / 8000, 12);
  });
  it('dt fora de (0, 1/500] é recusado', () => {
    for (const dt of [0, -1, 1 / 100, Number.NaN]) {
      expect(() => criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt })).toThrow('dt');
    }
  });
  it('o hash separa 2 kHz de 8 kHz', () => {
    const a = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    const b = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt: 1 / 8000 });
    expect(hashMundo(a)).not.toBe(hashMundo(b));
  });
});
```

Se os campos de `LaunchParams` diferirem dos usados acima, copiar os do `lancamentoParado` de `tests/sim/apoio.ts` e
trocar só `alturaQueda`. Run: `npx vitest run tests/sim/passo-configuravel.test.ts --maxWorkers=2` → FAIL (`dt` não existe).

- [ ] **Passo 3: implementação.** Em `src/sim/mundo.ts`:
  - `OpcoesMundo`: `readonly dt?: number; // claude---(passo-configuravel) s; padrão DT (2 kHz)`
  - `Mundo`: `readonly dt: number; // claude---(passo-configuravel)`
  - em `criarMundo`, antes do `return`:
    ```ts
    const dt = opcoes.dt ?? DT; // claude---(passo-configuravel)
    if (!(dt > 0 && dt <= 1 / 500)) throw new Error(`dt ${dt}: tem de estar em (0, 1/500] s`);
    ```
    e `dt,` no objeto devolvido;
  - no `passo`, trocar todo `DT` das linhas 124-159 por `m.dt` (gravidade, `coletarContatos`, `resolverManifold`,
    `resolverContatos`, `fatosDeContato`, `N`, `aplicarArrasto`, posição e `fluxoLivre`);
  - em `hashMundo`, depois do `numeros.push(...emContato)`:
    `if (m.dt !== DT) numeros.push(m.dt); // claude---(passo-configuravel) os replays a 2 kHz não mudam`

Em `src/tools/bancada/duelo.ts`: `OpcoesDuelo` ganha `readonly dt?: number;`; `rodarDuelo` e `rodarSolo` passam
`...(op.dt ? { dt: op.dt } : {})` ao `criarMundo` e trocam `(op.tetoSegundos ?? 300) / DT` por
`(op.tetoSegundos ?? 300) / mundo.dt`.

Run: `npx vitest run tests/sim/passo-configuravel.test.ts tests/sim/fatos-contato.test.ts tests/replays --maxWorkers=2`
Esperado: PASS, replays com o mesmo hash.

- [ ] **Passo 4: commit de contrato (só o mundo e o teste).**

```bash
git add src/sim/mundo.ts src/tools/bancada/duelo.ts tests/sim/passo-configuravel.test.ts
git commit -m "feat(passo-configuravel): dt como opção do mundo (padrão 1/2000; contrato); hash só muda fora do padrão"
```

- [ ] **Passo 5: teste de convergência** (roda com a fidelidade, não no `npm test`). `tests/fidelidade/convergencia.fid.ts`:

```ts
// claude---(passo-configuravel)
// O mesmo duelo P × L a 2 kHz e a 8 kHz, sementes 1–5. Critério do plano v1 (Tarefa 13): tempo do 1º choque e coice do
// 1º choque a ≤ 5%; tipo de fim igual em ≥ 4 de 5. O coice é Σjn do par bey × bey no episódio inteiro (o fato `choque` traz
// o impulso de um tick só, ~¼ a 8 kHz por construção). Teto de 60 s por duelo (8 kHz × 60 s = 480 mil ticks).
import { describe, it, expect } from 'vitest';
import { banc, PEGASUS, LDRAGO, sementes, registrar } from './apoio.ts';
import { rodarDuelo } from '../../src/tools/bancada/duelo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';

interface Medida { t1: number | null; coice: number; fim: string }

function medir(semente: number, dt: number): Medida {
  let t1: number | null = null, coice = 0, noEpisodio = false, acabou = false;
  const d = rodarDuelo(banc, PEGASUS, LDRAGO, semente, {
    dt, tetoSegundos: 60,
    aoPasso: (m: Mundo) => {
      if (acabou) return;
      const u = m.ultimoPasso!, par = u.coleta.pares[0];
      let jn = 0;
      if (par) for (let k = par.inicio; k < par.fim; k++) jn += u.impulsos[k]!;
      if (jn > 0) { if (t1 === null) t1 = (m.tick - 1) * m.dt; noEpisodio = true; coice += jn; }
      else if (noEpisodio) acabou = true;
    },
  });
  const f = d.fatos.find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
  const fim = !f ? 'teto' : f.tipo === 'saiu' ? `saiu:${f.corpo}` : `parou:${f.motivo}:${f.corpo}`;
  return { t1, coice, fim };
}

describe('convergência do passo (2 kHz × 8 kHz)', () => {
  it('1º choque e coice a ≤ 5%; fim igual em ≥ 4 de 5', () => {
    let iguais = 0;
    for (const s of sementes(5)) {
      const a = medir(s, 1 / 2000), b = medir(s, 1 / 8000);
      registrar(0, `convergência s${s}: t1 ${a.t1?.toFixed(4)} × ${b.t1?.toFixed(4)} s; coice ${a.coice.toExponential(3)} × ${b.coice.toExponential(3)} N·s; fim ${a.fim} × ${b.fim}`);
      expect(a.t1).not.toBeNull();
      expect(b.t1).not.toBeNull();
      expect(Math.abs((b.t1 as number) - (a.t1 as number))).toBeLessThanOrEqual(0.05 * (a.t1 as number));
      expect(Math.abs(b.coice - a.coice)).toBeLessThanOrEqual(0.05 * a.coice);
      if (a.fim === b.fim) iguais++;
    }
    expect(iguais).toBeGreaterThanOrEqual(4);
  }, 1_800_000);
});
```

Confirmar que `pares[0]` é o par bey × bey no duelo, como em `tests/sim/fatos-contato.test.ts:31-36`. Se o `registrar`
pedir um número de comportamento existente, usar 0 só se o `apoio.ts` aceitar; senão o próximo número livre.

- [ ] **Passo 6: rodar pela fila e commitar.**

Run: `npm run medir -- fidelidade -- tests/fidelidade/convergencia.fid.ts`
Esperado: PASS ou FAIL com as linhas `convergência s<n>` no relatório. **FAIL não é para consertar aqui:** é achado (a
física depende do passo), e o passo da v1.0 é decisão do dono. Devolver DONE_WITH_CONCERNS com a tabela.

```bash
git add tests/fidelidade/convergencia.fid.ts
git commit -m "test(passo-configuravel): convergência 2 × 8 kHz (P × L, sementes 1–5), coice pela soma do episódio"
```

Merge: bloco "Fim" (não muda replays).

---

### Tarefa 6: segunda passada geométrica no `confiavel.ts` (`confiavel-geometria`, já, Sonnet)

**Causa.** "Sem par no dump" vem só da assinatura (nº de triângulos + caixa a 0,1 mm), que dá falso negativo quando o
autor do modelo de fã refez a triangulação. Além disso, o anel de 22 triângulos repetido em 9 rodas casa com tudo, e
`Math.max(...lista)` estoura a pilha em malha grande (em `altRaio` e em `compararYR`).

**Files:** Modify `pipeline/quina/confiavel.ts`, `pipeline/quina/identidade.ts:49-55`; Create
`tests/pipeline/confiavel.test.ts`; Delete `pipeline/quina/_conferir.ts`.

- [ ] **Passo 1: testes vermelhos.** `tests/pipeline/confiavel.test.ts`:

```ts
// claude---(confiavel-geometria)
import { describe, it, expect } from 'vitest';
import { corpos } from '../../pipeline/quina/componentes.ts';
import { compararYR } from '../../pipeline/quina/identidade.ts';
import { altRaio, genericas, indexar, parGeometrico } from '../../pipeline/quina/confiavel.ts';

/** Tetraedro de volume 1/6, normais para fora, deslocado; `dup` repete um triângulo (mesmos vértices, outra assinatura). */
const tetra = (dx: number, escala = 1, dup = false): number[] => {
  const A = [0, 0, 0], B = [escala, 0, 0], C = [0, escala, 0], D = [0, 0, escala];
  const t = [A, C, B, A, B, D, A, D, C, B, C, D];
  return [...t, ...(dup ? [A, C, B] : [])].flatMap((p) => [p[0]! + dx, p[1]!, p[2]!]);
};
const corpo = (xs: number[]) => corpos(Float64Array.from(xs))[0]!;

describe('confiavel: par pela geometria', () => {
  it('mesma malha com triangulação diferente casa pela geometria', () => {
    const a = corpo(tetra(3, 2, true)), b = corpo(tetra(3, 2));
    expect(a.nTri).not.toBe(b.nTri);
    const dump = [{ parte: 'XX_1', corpo: b, ...altRaio(b, 1) }];
    expect(parGeometrico(a, 1, dump)?.parte).toBe('XX_1');
  });
  it('malha diferente não casa', () => {
    const dump = [{ parte: 'XX_1', corpo: corpo(tetra(3, 2)), ...altRaio(corpo(tetra(3, 2)), 1) }];
    expect(parGeometrico(corpo(tetra(3, 2.4)), 1, dump)).toBeNull();
  });
  it('assinatura repetida em 3 peças ou mais é genérica', () => {
    const c = corpo(tetra(0));
    const tab = indexar([{ parte: 'MW_A', corpos: [c] }, { parte: 'MW_B', corpos: [c] }, { parte: 'MW_C', corpos: [c] }, { parte: 'MW_D', corpos: [corpo(tetra(0, 3))] }], 0);
    const g = genericas(tab);
    expect(g.size).toBe(1);
  });
  it('altRaio e compararYR aguentam 300 mil vértices (sem Math.max(...lista))', () => {
    const muitos: number[] = [];
    for (let i = 0; i < 100_000; i++) muitos.push(i * 1e-3, 0, 0, i * 1e-3, 1, 0, i * 1e-3, 0, 1);
    const t = Float64Array.from(muitos);
    expect(() => altRaio({ triangulos: t } as never, 1)).not.toThrow();
    expect(() => compararYR(t, t, 0.05, 1, 1, 1)).not.toThrow();
  });
});
```

Run: `npx vitest run tests/pipeline/confiavel.test.ts --maxWorkers=2` → FAIL (`indexar`, `genericas`, `parGeometrico`
não existem; estouro de pilha).

- [ ] **Passo 2: `identidade.ts`.** Em `compararYR`, trocar o `return` por:

```ts
  // claude---(confiavel-geometria) laço em vez de Math.max(...): malha grande estourava a pilha
  let max = -Infinity;
  for (const x of da) if (x > max) max = x;
  for (const x of db) if (x > max) max = x;
  return { n: pa.length, fracao: Math.min(f(da), f(db)), max };
```

- [ ] **Passo 3: `confiavel.ts`.** Trocar `altRaio` e a montagem da tabela, e acrescentar as funções novas:

```ts
/** Altura e raio máximo (em torno do eixo na origem) de um corpo, mm. `eixoY`: 1 (dump) ou 2 (STL do asset). */
export function altRaio(c: Pick<Corpo, 'triangulos'>, eixoY: number): { h: number; r: number } {
  let h = -Infinity, r = -Infinity; // claude---(confiavel-geometria) laço: Math.max(...) estourava a pilha
  for (const q of paresYR(c.triangulos, eixoY)) { if (q[0] > h) h = q[0]; if (q[1] > r) r = q[1]; }
  return { h, r };
}

// claude---(confiavel-geometria)
/** Componentes (> 20 triângulos) de peças já lidas, por assinatura (puro: os testes usam sem disco). */
export function indexar(pecas: readonly { parte: string; corpos: readonly Corpo[] }[], minTri = 20): Map<string, ParDump[]> {
  const tab = new Map<string, ParDump[]>();
  for (const { parte, corpos: cs } of pecas) {
    for (const corpo of cs) {
      if (corpo.nTri <= minTri) continue;
      const k = assinaturaDump(corpo);
      const l = tab.get(k);
      if (l) l.push({ parte, corpo }); else tab.set(k, [{ parte, corpo }]);
    }
  }
  return tab;
}

/** Assinaturas em 3 peças distintas ou mais (o anel de 22 triângulos em 9 rodas): casam com tudo, não votam. */
export function genericas(tab: Map<string, ParDump[]>): Set<string> {
  const g = new Set<string>();
  for (const [k, l] of tab) if (new Set(l.map((p) => p.parte)).size >= 3) g.add(k);
  return g;
}

export interface ItemDump extends ParDump { readonly h: number; readonly r: number }

/** Segunda passada: sem a assinatura, o componente do dump de mesma altura e raio (±0,5 mm) com ≥ 90% dos vértices a 0,05 mm. */
export function parGeometrico(b: Corpo, eixoYb: number, dump: readonly ItemDump[], eixoYdump = 1): ParDump | null {
  const a = altRaio(b, eixoYb);
  let melhor: ParDump | null = null, fracao = 0.9;
  for (const d of dump) {
    if (Math.abs(d.h - a.h) >= 0.5 || Math.abs(d.r - a.r) >= 0.5) continue;
    const id = compararYR(b.triangulos, d.corpo.triangulos, 0.05, 1, eixoYb, eixoYdump);
    if (id.fracao >= fracao) { fracao = id.fracao; melhor = d; }
  }
  return melhor;
}
```

O teste de genéricas usa tetraedros de 4 triângulos, então lá a chamada é `indexar([...], 0)`.
`tabelaDump()` passa a ler as peças e chamar `indexar`. Em `combo` e `tabelaDoArquivo`: assinatura genérica não vota e
conta à parte (`genericos`); sem assinatura, tentar `parGeometrico(b, 2, dump)` (com `dump` = itens do `tabelaDump()` com
`altRaio(corpo, 1)`), e só sem par geométrico contar em `semPar`. Na tabela, a coluna do par ganha o sufixo `(geom.)`
quando veio da segunda passada.

- [ ] **Passo 4: verde, apagar o rascunho, rodar de verdade.**

Run: `npx vitest run tests/pipeline/confiavel.test.ts tests/pipeline/assets-medida.test.ts --maxWorkers=2` → PASS.

```bash
rm pipeline/quina/_conferir.ts
node pipeline/quina/confiavel.ts --combos > /d/beyblade/acervo/assets-usuario/combos-geometria.md
```
Esperado: a tabela sai sem erro; a última coluna mostra menos "sem par" do que a versão por assinatura. Colar no relatório
os totais (sem par antes × depois, genéricos).

- [ ] **Passo 5: commit.**

```bash
git add pipeline/quina/confiavel.ts pipeline/quina/identidade.ts tests/pipeline/confiavel.test.ts
git commit -m "fix(confiavel-geometria): segunda passada pela geometria (0,05 mm), genéricos não votam, sem estouro de pilha"
```

Merge a qualquer hora (não toca a física).

---

### Tarefa 7: troca da trigonometria (`troca-trig`, depois de todos os merges de física; plano v1, Tarefa 10b)

**Por quê.** Node 24.19 (V8 13.6) e Chrome 154 (V8 15.4) dão até 1 ulp de diferença nas transcendentais; o 1º tick que
diverge é o 5 do `solo-pegasus`, pelo `fromAxisAngle` (`src/core/quat.ts:39-40`). Com as funções próprias de
`src/core/trig` (só + − × ÷ e sqrt, ≤ 2 ulp, já no master), os 5 replays deram o mesmo hash no Node e no Chrome.

**Files:** cada arquivo de `src/sim`, `src/core` e `src/content` com chamada trocada; Create
`tests/arquitetura/sem-transcendentais.test.ts`.

- [ ] **Passo 1: teste de arquitetura vermelho.** `tests/arquitetura/sem-transcendentais.test.ts`:

```ts
// claude---(troca-trig)
// Nenhuma transcendental do Math nem `**` com expoente não inteiro em src/sim, src/core e src/content: o V8 do Node e o do
// Chrome diferem em até 1 ulp nelas (plano v1, Tarefa 10). As próprias ficam em src/core/trig.
import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const PASTAS = ['src/sim', 'src/core', 'src/content'];
const PROIBIDAS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'exp', 'expm1',
  'log', 'log1p', 'log2', 'log10', 'pow', 'cbrt', 'hypot']);
const K = ts.SyntaxKind;

function arquivos(p: string): string[] {
  return readdirSync(p).flatMap((n) => {
    const c = join(p, n);
    return statSync(c).isDirectory() ? arquivos(c) : c.endsWith('.ts') ? [c] : [];
  });
}

export function violacoes(texto: string): string[] {
  const sc = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, texto);
  const erros: string[] = [];
  const linha = () => texto.slice(0, sc.getTokenStart()).split('\n').length;
  let antes2 = '', antes1 = '';
  for (let tok = sc.scan(); tok !== K.EndOfFileToken; tok = sc.scan()) {
    const txt = sc.getTokenText();
    if (tok === K.Identifier && antes1 === '.' && antes2 === 'Math' && PROIBIDAS.has(txt)) erros.push(`${linha()}: Math.${txt}`);
    if (antes1 === '**' && !(tok === K.NumericLiteral && /^\d+$/.test(txt))) erros.push(`${linha()}: ** ${txt}`);
    antes2 = antes1; antes1 = txt;
  }
  return erros;
}

describe('sem transcendentais no laço', () => {
  it('o detector pega Math.sin, Math.hypot e ** 0.25, e deixa ** 2 e Math.sqrt', () => {
    expect(violacoes('const a = Math.sin(x) + Math.hypot(a, b) + y ** 0.25;')).toHaveLength(3);
    expect(violacoes('const a = Math.sqrt(x) + y ** 2; // Math.sin no comentário')).toHaveLength(0);
  });
  for (const pasta of PASTAS) {
    it(`${pasta}: nenhuma`, () => {
      const erros = arquivos(join(RAIZ, pasta)).flatMap((a) => violacoes(readFileSync(a, 'utf8')).map((e) => `${a.slice(RAIZ.length)}:${e}`));
      expect(erros).toEqual([]);
    });
  }
});
```

Run: `npx vitest run tests/arquitetura/sem-transcendentais.test.ts --maxWorkers=2`
Esperado: o teste do detector PASS; as três pastas FAIL com a lista (~40 chamadas hoje). Commit do teste vermelho.

- [ ] **Passo 2: trocar, arquivo por arquivo**, importando de `src/core/trig/index.ts` (de `src/sim` e `src/content`:
  `'../core/trig/index.ts'`; de `src/core`: `'./trig/index.ts'`):

| Hoje | Vira |
|---|---|
| `Math.sin(a)` e `Math.cos(a)` do mesmo `a` | `const sc = senCos(a)` (um objeto `SenCos`; ver `src/core/trig/seno.ts`) |
| `Math.sin(a)` | `sen(a)` |
| `Math.cos(a)` | `cos(a)` |
| `Math.tan(a)` | `tan(a)` |
| `Math.atan(a)`, `Math.atan2(y, x)` | `atan(a)`, `atan2(y, x)` |
| `Math.asin(a)`, `Math.acos(a)` | `asen(a)`, `acos(a)` |
| `Math.hypot(a, b)` / `Math.hypot(a, b, c)` | `hypot(a, b)` / `hypot3(a, b, c)` |
| `x ** 0.25` (`src/sim/preparar.ts:97`) | `Math.sqrt(Math.sqrt(x))` |
| `exp`, `log`, `pow`, `cbrt` | não há versão própria: BLOCKED com o local |

Argumento acima de `LIMITE_REDUCAO` (1 647 099 rad) não pode chegar ao `sen`/`cos`; se o teste de arquitetura achar um
ângulo acumulado (ex.: fase do giro), reduzir antes ou BLOCKED. Rodar os testes do arquivo mexido a cada troca.

- [ ] **Passo 3: portões analíticos sem mudança.**

Run: `npx vitest run tests/arquitetura tests/core tests/sim/fluxo-livre.test.ts tests/sim/contato.test.ts tests/sim/giroscopio.test.ts --maxWorkers=2`
Esperado: PASS (fluxo livre, giroscópio, portão 2). Nome de arquivo diferente: `ls tests/sim | grep -i "fluxo\|giro\|contato"`.

- [ ] **Passo 4: commit.**

```bash
git add -A src tests/arquitetura
git commit -m "feat(troca-trig): o laço usa a trig própria (src/core/trig); teste de arquitetura proíbe as do Math"
```

Merge: bloco "Fim" (regera os 5 replays). Depois, o Claude principal confere a página do determinismo no Chrome headless
(perfil isolado, `--use-angle=d3d11`): `npm run determinismo:navegador`, os 5 replays OK. Vazão: orçamento −1 000; se
passar, trocar pares sin/cos por `senCos` e tirar trig do laço interno antes de qualquer outra coisa.

---

### Tarefa 8: Fase E, congelamento (medidor + Claude principal)

- [ ] Todas as trilhas acima mergeadas (T1–T7); Tarefa 11 (inércia completa) fica para a v1.1 (decisão dele).
- [ ] `npm run portao -- --vazao-estrita` com a máquina parada (medidor). Esperado: ≥ 10 000 ticks/s.
- [ ] Tag `fisica-congelada-v1` no master.
- [ ] `npm run medir -- calibrar` **uma vez** (alvos com fonte real + alvos `design` da camada arcade; nenhum
  comportamento de fidelidade como alvo). Gravar `data/tuning/`.
- [ ] `npm run medir -- fidelidade`; preencher a coluna "hoje" da tabela do §1 do plano v1. O que falhar vira achado +
  decisão dele.
- [ ] `npm run medir -- bench` (200), variedade (20 sementes por par, nada de 20–0), convergência (Tarefa 5),
  `npm run oraculo`.
- [ ] `npm run determinismo:navegador` (Node + Chrome).
- [ ] `npm run vfx:impactos` (limiares de VFX a partir dos fatos novos).
- [ ] `npm run replays:regerar` uma vez; commit.

### Tarefa 9: Fase F, fechamento da v1.0 (Claude principal)

- [ ] Replay de batalha (Tarefa 13 do 1B): visualizador com semente + comandos e avanço tick a tick, já previsto em
  `design/testes-e-ferramentas`; conferir o que `src/tools/replay.ts` já cobre e fechar o que falta.
- [ ] Relatório final do 1B (Tarefa 15) + emenda da spec §11 com tudo da física máxima, do plano v1 e deste plano.
- [ ] `src/sim/tips/LEIA-ME.md` com a ponta plana pela lei de Johnson e o raio pela face.
- [ ] Tag `fisica-v1.0`. Vault: quadro, diário, plano e HANDOFF.
