# Subprojeto 1A — fundação e um pião: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** um bey real do slice (peças medidas das malhas do dump, massas das wikis) gira sozinho no mapa de altura do BB-10 com física própria a 2 kHz, passa em três portões analíticos, é determinístico e aparece numa visão de depuração em Three.js.

**Architecture:** `core` (matemática) → `sim` (corpo rígido, ponta × chão, rotação livre exata) ← `content` (dados com fonte, zod, compila para `BeySpec`) ← `data/` (escrito à mão + `*.gerado.ts` do `pipeline/`). `tools/` (bancada, replays, visão) usa todos. O sim só conhece o `BeySpec` e só recebe comandos pela fila. As fronteiras entre blocos são uma tabela travada por teste (`tests/arquitetura/fronteiras`); o mapa e a receita de cada mudança estão no `LEIA-ME.md` da raiz.

**Tech Stack:** TypeScript 6.0 (estrito, `nodenext`, só sintaxe apagável), Node 24 rodando `.ts` direto (type stripping, sem tsx), Vitest 5, Vite 8, zod 4, three 0.186.

**Spec:** `docs/superpowers/specs/2026-10-02-simulador-beyblade-design.md` (com a emenda de 02-10-2026 que acompanha este plano).

---

## Antes de começar (ler uma vez)

**O que este plano entrega e o que fica para o 1B.** O subprojeto 1 da spec foi dividido em dois planos. Este (1A) termina com um bey sozinho no BB-10. O critério de pronto do subprojeto 1 (comportamentos 1, 2, 3, 7, 9, 10, 18, 21, 22 e 23 com Pegasus × L-Drago) fecha no fim do **1B**, que traz: contato bey × bey e roda × parede (CCD), saídas e ring out, ES girando solta, bancada de 200 sementes, calibração das faixas e a página de determinismo do navegador. Depois do 1B vem um teste de sensação jogável antes do visual caprichado.

**O que já foi rodado e o que não foi.** O código de `core`, `sim`, `content`, `pipeline`, `data`, bancada e replays foi rodado em `D:\beyblade\_validacao-1a\`: 191 testes passando e tsc limpo, com Node 24, TypeScript 5.9, zod 4.4.3 e um shim do Vitest. Não foi rodado: Vitest 5 de verdade, TypeScript 6, zod 4.6, `@types/node` real (a checagem usou tipos mínimos do Node) e a visão de depuração no navegador (só passou no tsc contra three 0.174). Por isso a Tarefa 0 tem fumaça para `import.meta.glob` e para o import dinâmico. Copie os blocos **exatamente**. Se algo falhar no repositório real, a diferença é de ambiente: conserte o ambiente ou a config, não a física.

**Regras de código (valem para todo arquivo):**
- 1ª linha: `// claude---(<assunto>)` (em HTML, `<!-- claude---(<assunto>) -->`). É a marca de trecho escrito pelo Claude.
- Imports relativos **sempre com `.ts`** e tipos com `import type`. Nada de `enum`, `namespace` ou parameter properties. Assim o Node roda os arquivos sem build (`node arquivo.ts`) e o tsc acusa o import sem extensão (`module: nodenext`).
- Nomes de domínio em português; matemática curta em inglês (`add`, `dot`). Arquivo com no máximo ~200 linhas.
- **Portões analíticos** (`tests/sim/fluxo-livre`, `contato`, `giroscopio`): se falharem, **pare e relate**. Nunca alargue a tolerância.

**Acervo.** As malhas ficam fora do repositório, em `D:\beyblade\acervo\` (outro lugar: variável `BEY_ACERVO`). Os testes com dados reais pulam sozinhos se ele não existir. Os `*.gerado.ts` são versionados.

**Unidades e convenções.** SI no código (m, kg, s, rad); os dados são escritos em mm e g com `mm()` e `g()`. Y para cima. Quadro do corpo: origem no centro de massa, eixo de simetria = +Y do corpo. Giro direito = horário visto de cima = ω apontando para baixo do eixo.

**Decisões que divergem da spec original (a emenda as registra):**
1. Sem trig própria nem lint de determinismo: o determinismo vale na mesma máquina e no mesmo navegador. A trig própria só importa para jogo online ou troca de replay entre máquinas, que estão fora do escopo.
2. Sem dependency-cruiser nem ESLint: as fronteiras entre blocos (quem importa quem, pacotes permitidos, máximo de 200 linhas por arquivo, toda pasta pertence a um bloco) são um teste próprio, `tests/arquitetura/fronteiras.test.ts`, sem dependência nova. Ele lê os imports com o tokenizador do TypeScript (`ts.preProcessFile`), não com regex.
3. O estado guarda o momento angular `L` (o ω sai dele) e a rotação livre é **exata** para corpo simétrico. Motivo: a 2 kHz, um passo implícito (Euler para trás) amorteceria o bamboleio de um bey a ~5.000 rpm em ~20 ms.
4. Ponta nova = arquivo em `src/sim/tips/` **+ 1 linha** em `tips/index.ts` (o sim roda no Node puro, sem `import.meta.glob`; o `Record<FormaPonta, …>` faz o tsc acusar forma sem modelo).

**Limitação conhecida (medida na validação).** As malhas do dump não são sólidos fechados. Volume e inércia axial (I3) são confiáveis; altura do centroide e inércia transversal (I1) são aproximadas. A roda de metal (80% da massa) é das menos abertas (2–7%, Flame 28%). Fechar as malhas é trabalho do subprojeto 2 (Blender); aí basta rodar `npm run pipeline:geometria` de novo.

**Comandos.** Rodar a partir de `D:\beyblade\sim\` em Git Bash. `npx vitest run <arquivo>` para um teste; `npm test` para tudo (tsc + vitest).

## Execução em trilhas paralelas

As Tarefas 0 e 1 criam a base, o `core`, os **dois contratos** entre blocos (`src/sim/bey-spec.ts` e `src/content/formatos-gerados.ts`) e o teste de fronteiras. Com os contratos prontos, três trilhas andam ao mesmo tempo, cada uma na sua worktree:

```
Tarefas 0 e 1 no master  (gate: npm test inteiro passando)
  ├── trilha A, pipeline:  2 → 3 → 4
  ├── trilha B, física:    8 → 9 → 10 → 11 → 12
  └── trilha C, content:   5   ·   6 → 7 só depois que a trilha A entrar no master
Merge das três no master (gate: npm test inteiro)
  ├── 13 → 14
  └── 15
16 no master
```

Regras para quem controla a execução:
- Worktrees em `D:\beyblade\wt\<trilha>`, ramos `trilha/<trilha>`, criados do master depois do gate da Tarefa 1. Cada uma roda o próprio `npm ci --prefer-offline` (não compartilhar `node_modules`: o Vite e o Vitest gravam cache dentro dele).
- Cada agente trabalha **só** na própria worktree. Nunca toca no checkout principal nem nas outras worktrees.
- Merges são feitos por quem controla, um de cada vez, com `npm test` inteiro depois de cada um. As trilhas criam arquivos em pastas diferentes, então os merges não conflitam.
- A trilha C não espera em laço: a Tarefa 5 roda sozinha; depois do merge da trilha A, o master entra no ramo `trilha/content` e só então as Tarefas 6–7 são disparadas.

**Commits.** Um por tarefa, mensagem em português, terminando com:

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Mapa de arquivos

| Pasta | Arquivos | Responsabilidade |
|---|---|---|
| raiz | `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `index.html`, `LEIA-ME.md` | projeto, tipos, testes, página inicial, mapa dos blocos |
| `src/core/` | `vec3.ts`, `quat.ts`, `prng.ts`, `hash.ts` | matemática pura |
| `src/sim/` | `bey-spec.ts`, `chao.ts`, `chao-grade.ts`, `corpo.ts`, `fluxo-livre.ts`, `contato-chao.ts`, `comandos.ts`, `mundo.ts`, `tips/{tipo,bola,disco,index}.ts` | física |
| `src/content/` | `formatos-gerados.ts`, `autoria.ts`, `tipos.ts`, `esquemas.ts`, `carregar.ts`, `compilar-bey.ts`, `compilar-estadio.ts`, `dados-navegador.ts` | dados → `BeySpec` |
| `src/tools/` | `node/carregar-dados.ts`, `node/regerar-replays.ts`, `replay.ts`, `bancada/solo.ts`, `visao/{index.html,main.ts,cena.ts}` | ferramentas |
| `pipeline/` | `malha.ts`, `massa.ts`, `fontes.ts`, `geometria.ts`, `medir-malhas.ts`, `estadio.ts`, `alturas-bb10.ts`, `gerar-estadio.ts` | acervo → `data/*.gerado.ts` |
| `data/` | `parts/<tipo>/*.ts`, `beys/*.ts`, `estadios/bb10.ts`, `fisica.ts`, `tuning/`, `geometria/*.gerado.ts`, `estadios/bb10.alturas.gerado.ts` | dados |
| `tests/` | espelha `src/` e `pipeline/` + `replays/` + `arquitetura/` (fronteiras) | testes |

---

### Tarefa 0: Fundação do projeto

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `index.html`
- Create: `tests/fundacao-apoio.ts`, `tests/fundacao-node.ts`, `tests/fundacao.test.ts`, `tests/LEIA-ME.md`

- [ ] **Step 1: Criar `package.json`**

```json
{
  "name": "beyblade-sim",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "dev": "vite",
    "test": "tsc --noEmit && vitest run",
    "tipos": "tsc --noEmit",
    "solo": "node src/tools/bancada/solo.ts",
    "replays:regerar": "node src/tools/node/regerar-replays.ts",
    "pipeline:geometria": "node pipeline/medir-malhas.ts",
    "pipeline:estadio": "node pipeline/gerar-estadio.ts"
  },
  "dependencies": {
    "three": "^0.186.1",
    "zod": "^4.6.5"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "@types/three": "^0.186.0",
    "typescript": "~6.0.3",
    "vite": "^8.3.2",
    "vitest": "^5.0.3"
  }
}
```

- [ ] **Step 2: Criar `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "types": [
      "node",
      "vite/client"
    ],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  },
  "include": [
    "src",
    "data",
    "tests",
    "pipeline",
    "vite.config.ts"
  ]
}
```

- [ ] **Step 3: Criar `vite.config.ts`, `.gitignore` e `index.html`**

`vite.config.ts`:

```ts
// claude---(fundacao)
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
```

`.gitignore`:

```text
node_modules/
dist/
*.log
```

`index.html`:

```html
<!doctype html>
<!-- claude---(fundacao) -->
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Simulador de Beyblade</title>
  </head>
  <body style="font: 15px/1.6 system-ui, sans-serif; margin: 32px">
    <h1>Simulador de Beyblade</h1>
    <ul>
      <li><a href="/src/tools/visao/">Visão de depuração</a></li>
    </ul>
  </body>
</html>
```

- [ ] **Step 4: Instalar as dependências**

Run: `npm install`
Expected: termina sem erro; cria `node_modules/` e `package-lock.json`. (O Vite traz o esbuild, que baixa um binário nativo: é esperado.)

- [ ] **Step 5: Escrever os testes de fumaça**

`tests/fundacao-apoio.ts`:

```ts
// claude---(fundacao)
export const saudacao = (nome: string): string => `ok, ${nome}`;
```

`tests/fundacao-node.ts`:

```ts
// claude---(fundacao)
// Prova que o Node roda TypeScript direto (type stripping), sem build: node tests/fundacao-node.ts
import { saudacao } from './fundacao-apoio.ts';

console.log(saudacao('node + ts'));
```

`tests/fundacao.test.ts`:

```ts
// claude---(fundacao)
import { describe, it, expect } from 'vitest';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { saudacao } from './fundacao-apoio.ts';

describe('fundação', () => {
  it('o vitest roda TypeScript com import .ts', () => {
    expect(saudacao('vitest')).toBe('ok, vitest');
  });
  it('import.meta.glob funciona (o content usa no navegador)', () => {
    const modulos = import.meta.glob('./fundacao-apoio.ts', { eager: true });
    expect(Object.keys(modulos)).toEqual(['./fundacao-apoio.ts']);
  });
  it('import dinâmico por pathToFileURL funciona (o carregador de dados do Node usa)', async () => {
    const caminho = fileURLToPath(new URL('./fundacao-apoio.ts', import.meta.url));
    const m = (await import(pathToFileURL(caminho).href)) as { saudacao: (n: string) => string };
    expect(m.saudacao('import')).toBe('ok, import');
  });
});
```

`tests/LEIA-ME.md`:

```markdown
# tests
Vitest, espelhando `src/` e `pipeline/`. `npm test` = tsc + vitest.
Os testes de `tests/sim/` com "Portão analítico" comparam a física com fórmulas fechadas: se falharem, pare e investigue; nunca alargue a tolerância.
Testes com dados reais pulam sozinhos se o acervo não existir.
`tests/replays/`: hashes de referência; `npm run replays:regerar` só quando a física mudou de propósito.
```

- [ ] **Step 6: Rodar a fumaça**

Run: `node tests/fundacao-node.ts`
Expected: imprime `ok, node + ts`

Run: `npm test`
Expected: tsc sem erro; Vitest `Test Files 1 passed`, `Tests 3 passed`.

Se o tsc reclamar de `vite/client` ou `node` em `types`, confira que `@types/node` e `vite` estão instalados; não remova a opção.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts .gitignore index.html tests/
git commit -m "chore: fundação do projeto (TS 6, Vite 8, Vitest 5, Node rodando .ts direto)"
```

---

### Tarefa 1: core, contratos e fronteiras

A matemática (`core`), os dois contratos que deixam as trilhas andarem em paralelo (`BeySpec`, que o sim aceita e o content produz; `formatos-gerados`, que o pipeline grava e o content lê) e o teste que trava as fronteiras entre os blocos.

**Files:**
- Create: `src/core/vec3.ts`, `src/core/quat.ts`, `src/core/prng.ts`, `src/core/hash.ts`, `src/core/LEIA-ME.md`
- Create: `src/sim/bey-spec.ts`, `src/content/formatos-gerados.ts`, `LEIA-ME.md`
- Create: `tests/arquitetura/fronteiras.ts`
- Test: `tests/core/vec3-quat.test.ts`, `tests/core/prng-hash.test.ts`, `tests/arquitetura/fronteiras.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/core/vec3-quat.test.ts`:

```ts
// claude---(testes-nucleo)
import { describe, it, expect } from 'vitest';
import { v, add, cross, dot, len, norm, baseTangente } from '../../src/core/vec3.ts';
import { fromAxisAngle, fromTo, mul, rotate, conj, IDENT } from '../../src/core/quat.ts';

const perto = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, casas = 12) => {
  expect(a.x).toBeCloseTo(b.x, casas);
  expect(a.y).toBeCloseTo(b.y, casas);
  expect(a.z).toBeCloseTo(b.z, casas);
};

describe('vec3', () => {
  it('produto vetorial segue a mão direita', () => {
    perto(cross(v(1, 0, 0), v(0, 1, 0)), v(0, 0, 1));
  });
  it('norm devolve unitário e zero para o vetor nulo', () => {
    expect(len(norm(v(3, 4, 0)))).toBeCloseTo(1, 15);
    perto(norm(v(0, 0, 0)), v(0, 0, 0));
  });
  it('baseTangente é ortonormal com a normal', () => {
    for (const n of [v(0, 1, 0), norm(v(1, 2, 3)), v(1, 0, 0)]) {
      const [t1, t2] = baseTangente(n);
      expect(dot(t1, n)).toBeCloseTo(0, 14);
      expect(dot(t2, n)).toBeCloseTo(0, 14);
      expect(dot(t1, t2)).toBeCloseTo(0, 14);
      expect(len(t1)).toBeCloseTo(1, 14);
      expect(len(t2)).toBeCloseTo(1, 14);
    }
  });
});

describe('quat', () => {
  it('90° em torno de +Y leva +X a −Z', () => {
    perto(rotate(fromAxisAngle(v(0, 1, 0), Math.PI / 2), v(1, 0, 0)), v(0, 0, -1));
  });
  it('mul compõe: rotate(a·b, x) = rotate(a, rotate(b, x))', () => {
    const a = fromAxisAngle(norm(v(1, 1, 0)), 0.7);
    const b = fromAxisAngle(norm(v(0, 1, 2)), -1.3);
    const x = v(0.3, -2, 5);
    perto(rotate(mul(a, b), x), rotate(a, rotate(b, x)));
  });
  it('conj desfaz a rotação', () => {
    const q = fromAxisAngle(norm(v(2, -1, 1)), 2.1);
    perto(rotate(conj(q), rotate(q, v(1, 2, 3))), v(1, 2, 3));
  });
  it('fromTo leva a em b, inclusive no caso oposto', () => {
    const a = norm(v(0.2, 1, -0.4));
    for (const b of [norm(v(1, 0.1, 0)), v(0, 1, 0), v(-a.x, -a.y, -a.z)]) perto(rotate(fromTo(a, b), a), b);
    perto(rotate(fromTo(v(0, 1, 0), v(0, 1, 0)), v(1, 0, 0)), rotate(IDENT, v(1, 0, 0)));
  });
  it('rotate preserva o comprimento', () => {
    const q = fromAxisAngle(norm(v(1, 2, 3)), 4);
    expect(len(rotate(q, v(3, 4, 12)))).toBeCloseTo(13, 12);
    perto(add(v(0, 0, 0), rotate(q, v(0, 0, 0))), v(0, 0, 0));
  });
});
```

`tests/core/prng-hash.test.ts`:

```ts
// claude---(testes-nucleo)
import { describe, it, expect } from 'vitest';
import { criarPrng, proximo } from '../../src/core/prng.ts';
import { hashNumeros } from '../../src/core/hash.ts';

describe('prng', () => {
  it('mesma semente, mesma sequência; semente diferente, outra', () => {
    const a = criarPrng(42), b = criarPrng(42), c = criarPrng(43);
    const sa = Array.from({ length: 5 }, () => proximo(a));
    expect(Array.from({ length: 5 }, () => proximo(b))).toEqual(sa);
    expect(Array.from({ length: 5 }, () => proximo(c))).not.toEqual(sa);
  });
  it('fica em [0, 1) com média perto de 0,5', () => {
    const p = criarPrng(7);
    let soma = 0;
    for (let i = 0; i < 10000; i++) {
      const x = proximo(p);
      expect(x >= 0 && x < 1).toBe(true);
      soma += x;
    }
    expect(Math.abs(soma / 10000 - 0.5)).toBeLessThan(0.02);
  });
});

describe('hash', () => {
  it('FNV-1a: lista vazia dá a base 811c9dc5', () => {
    expect(hashNumeros([])).toBe('811c9dc5');
  });
  it('é estável e muda com qualquer bit', () => {
    expect(hashNumeros([1, 2.5, -3])).toBe(hashNumeros([1, 2.5, -3]));
    expect(hashNumeros([1, 2.5, -3])).not.toBe(hashNumeros([1, 2.5, -3 + 1e-15]));
    expect(hashNumeros([0])).not.toBe(hashNumeros([-0]));
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/core`
Expected: FAIL — os módulos `src/core/*.ts` não existem.

- [ ] **Step 3: Implementar**

`src/core/vec3.ts`:

```ts
// claude---(nucleo-matematica)
// Vetor 3D imutável. Y para cima, unidades SI.

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export const v = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
export const ZERO: Vec3 = v(0, 0, 0);
export const UP: Vec3 = v(0, 1, 0);

export const add = (a: Vec3, b: Vec3): Vec3 => v(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: Vec3, b: Vec3): Vec3 => v(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a: Vec3, s: number): Vec3 => v(a.x * s, a.y * s, a.z * s);
export const addScaled = (a: Vec3, b: Vec3, s: number): Vec3 => v(a.x + b.x * s, a.y + b.y * s, a.z + b.z * s);
export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 =>
  v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const len = (a: Vec3): number => Math.sqrt(dot(a, a));

/** Vetor unitário; devolve ZERO para o vetor nulo. */
export function norm(a: Vec3): Vec3 {
  const l = len(a);
  return l > 0 ? scale(a, 1 / l) : ZERO;
}

/** Dois vetores unitários perpendiculares a n (n unitário), formando base ortonormal. */
export function baseTangente(n: Vec3): [Vec3, Vec3] {
  const ref = Math.abs(n.y) < 0.9 ? UP : v(1, 0, 0);
  const t1 = norm(cross(ref, n));
  return [t1, cross(n, t1)];
}
```

`src/core/quat.ts`:

```ts
// claude---(nucleo-matematica)
// Quatérnio unitário imutável: orientação corpo → mundo.

import { v, cross, dot, add, scale, len } from './vec3.ts';
import type { Vec3 } from './vec3.ts';

export interface Quat {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export const IDENT: Quat = { x: 0, y: 0, z: 0, w: 1 };

export const mul = (a: Quat, b: Quat): Quat => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
});

export const conj = (q: Quat): Quat => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });

export function normalize(q: Quat): Quat {
  const l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w);
  return { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l };
}

/** Gira o vetor a pelo quatérnio q: a + 2w(u×a) + 2u×(u×a). */
export function rotate(q: Quat, a: Vec3): Vec3 {
  const u = v(q.x, q.y, q.z);
  const t = scale(cross(u, a), 2);
  return add(add(a, scale(t, q.w)), cross(u, t));
}

/** Rotação de `angulo` rad em torno do eixo unitário `eixo` (regra da mão direita). */
export function fromAxisAngle(eixo: Vec3, angulo: number): Quat {
  const s = Math.sin(angulo / 2);
  return { x: eixo.x * s, y: eixo.y * s, z: eixo.z * s, w: Math.cos(angulo / 2) };
}

/** Menor rotação que leva o unitário a ao unitário b. */
export function fromTo(a: Vec3, b: Vec3): Quat {
  const c = cross(a, b);
  const d = dot(a, b);
  if (d < -1 + 1e-12) {
    const eixo = Math.abs(a.x) < 0.9 ? cross(a, v(1, 0, 0)) : cross(a, v(0, 1, 0));
    return fromAxisAngle(scale(eixo, 1 / len(eixo)), Math.PI);
  }
  return normalize({ x: c.x, y: c.y, z: c.z, w: 1 + d });
}
```

`src/core/prng.ts`:

```ts
// claude---(nucleo-prng)
// PRNG com semente (mulberry32). O estado é um número só, para caber no replay e no hash.

export interface Prng {
  estado: number;
}

export const criarPrng = (semente: number): Prng => ({ estado: semente >>> 0 });

/** Próximo número em [0, 1). Avança o estado. */
export function proximo(p: Prng): number {
  p.estado = (p.estado + 0x6d2b79f5) >>> 0;
  let t = p.estado;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
```

`src/core/hash.ts`:

```ts
// claude---(nucleo-hash)
// FNV-1a de 32 bits sobre os bytes de uma lista de Float64. Serve para comparar estados do sim.

export function hashNumeros(numeros: readonly number[]): string {
  const dv = new DataView(new ArrayBuffer(8));
  let h = 0x811c9dc5;
  for (const n of numeros) {
    dv.setFloat64(0, n, true);
    for (let i = 0; i < 8; i++) {
      h ^= dv.getUint8(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  return h.toString(16).padStart(8, '0');
}
```

`src/core/LEIA-ME.md`:

```markdown
# core
Matemática pura e determinística: vetor, quatérnio, PRNG com semente, hash de estado.
Depende de: nada.
Estender: função nova num arquivo pequeno, com teste em `tests/core/`.
Regra: só funções puras; nada de estado global, de `Math.random` ou de relógio.
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/core`
Expected: PASS — 2 arquivos, 12 testes.

- [ ] **Step 5: Contratos**

`src/sim/bey-spec.ts` (o que o sim aceita; o content produz):

```ts
// claude---(sim-bey-spec)
// O único formato de bey que o sim conhece. Tudo em SI, já resolvido (sem faixa, sem fonte).
// Quadro do corpo: origem no centro de massa, eixo de simetria = +Y do corpo.

export type FormaPonta = 'flat' | 'borracha' | 'bola' | 'afiada';

export interface PontaSpec {
  readonly forma: FormaPonta;
  /** flat/borracha: raio do disco de apoio; bola/afiada: raio da esfera. m */
  readonly raio: number;
  /** coeficiente de atrito ponta × estádio */
  readonly atrito: number;
  /** raio efetivo do atrito de giro (torque máx = atrito·N·raioGiro). Na flat é o valor de borda. m */
  readonly raioGiro: number;
  /** flat/borracha: inclinação em que o apoio passa do disco inteiro para a borda. rad */
  readonly anguloTransicao: number;
  /** ponta que gira solta (ES). Guardado para o 1B; o sim do 1A ignora. */
  readonly solta: boolean;
}

export interface BeySpec {
  readonly id: string;
  readonly nome: string;
  /** +1 giro direito (horário visto de cima), -1 giro esquerdo */
  readonly sentido: 1 | -1;
  /** kg */
  readonly massa: number;
  /** momento de inércia transversal em torno do centro de massa, kg·m² */
  readonly I1: number;
  /** momento de inércia axial, kg·m² */
  readonly I3: number;
  /** altura do centro de massa acima do fundo da ponta, m */
  readonly l: number;
  readonly ponta: PontaSpec;
  /** roda de metal: raio máximo e altura da base acima do fundo da ponta, m */
  readonly roda: { readonly raio: number; readonly alturaBase: number };
  /** arrasto do ar: torque = -(k1 + k2·|ω|)·ω */
  readonly ar: { readonly k1: number; readonly k2: number };
  /** restituição ponta × estádio */
  readonly restituicao: number;
}
```

`src/content/formatos-gerados.ts` (o que o pipeline grava; o content lê):

```ts
// claude---(content-formatos-gerados)
// Formato dos arquivos que o pipeline/ escreve em data/ (*.gerado.ts). Não editar à mão.

/** data/geometria/<id>.gerado.ts — propriedades de massa da malha como sólido uniforme. */
export interface Geometria {
  readonly id: string;
  /** arquivo de origem, relativo ao acervo */
  readonly origem: string;
  /** m³ */
  readonly volume: number;
  /** centroide no quadro da malha, m */
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** tensor de inércia em torno do centroide dividido pela densidade, m⁵ */
  readonly inerciaPorDensidade: {
    readonly xx: number; readonly yy: number; readonly zz: number;
    readonly xy: number; readonly yz: number; readonly xz: number;
  };
  /** extensão vertical no quadro da malha, m */
  readonly yMin: number;
  readonly yMax: number;
  /** maior distância de um vértice ao eixo Y, m */
  readonly raioMax: number;
}

/** data/estadios/<id>.alturas.gerado.ts — mapa de altura em grade quadrada. */
export interface AlturasGeradas {
  readonly id: string;
  readonly origem: string;
  /** amostras por lado; índice = iz·n + ix */
  readonly n: number;
  /** espaçamento da grade, mm */
  readonly passoMm: number;
  /** coordenada x e z da amostra (0, 0), mm */
  readonly origemMm: number;
  /** valor de 1 unidade do Uint16, mm */
  readonly unidadeMm: number;
  /** desfoque gaussiano aplicado, mm */
  readonly sigmaMm: number;
  /** malhas incluídas */
  readonly malhas: readonly string[];
  /** Uint16 little-endian em base64 */
  readonly base64: string;
}
```

- [ ] **Step 6: Teste de fronteiras e mapa da raiz**

`tests/arquitetura/fronteiras.ts` (a tabela de quem importa quem):

```ts
// claude---(fronteiras)
// As fronteiras entre os blocos, como dado. Mudar uma regra = mudar esta tabela
// (e o LEIA-ME.md da raiz), de propósito e num commit próprio.
import ts from 'typescript';

export interface Regra {
  bloco: string;
  /** Prefixo do caminho (relativo à raiz, com '/'). O prefixo mais longo ganha. */
  pasta: string;
  /** Prefixos de arquivo do repositório que o bloco pode importar. */
  pode: string[];
  /** Pacotes externos permitidos ('node:' cobre todos os módulos do Node). */
  pacotes: string[];
  porque: string;
}

export const REGRAS: Regra[] = [
  { bloco: 'core', pasta: 'src/core/', pode: ['src/core/'], pacotes: [],
    porque: 'matemática pura, sem dependência nenhuma' },
  { bloco: 'sim', pasta: 'src/sim/', pode: ['src/core/', 'src/sim/'], pacotes: [],
    porque: 'a física roda no Node e no navegador e só conhece o BeySpec' },
  { bloco: 'content', pasta: 'src/content/', pode: ['src/core/', 'src/content/', 'src/sim/bey-spec.ts'], pacotes: ['zod'],
    porque: 'transforma dados em BeySpec; do sim só conhece o contrato' },
  { bloco: 'tools', pasta: 'src/tools/', pode: ['src/'], pacotes: ['node:'],
    porque: 'ferramentas usam todos os blocos; nenhum bloco usa as ferramentas' },
  { bloco: 'visao', pasta: 'src/tools/visao/', pode: ['src/'], pacotes: ['three'],
    porque: 'roda no navegador: three sim, node: não' },
  { bloco: 'pipeline', pasta: 'pipeline/', pode: ['pipeline/', 'src/core/', 'src/content/formatos-gerados.ts'], pacotes: ['node:'],
    porque: 'acervo → data/*.gerado.ts; do content só conhece o formato gerado' },
  { bloco: 'data', pasta: 'data/', pode: ['data/', 'src/content/autoria.ts', 'src/content/formatos-gerados.ts'], pacotes: [],
    porque: 'dado puro: só a linguagem de autoria e o formato gerado' },
];

/** Arquivos `.ts` maiores que isto devem ser divididos (os `*.gerado.ts` ficam de fora). */
export const MAX_LINHAS = 200;

export interface Arquivo {
  caminho: string; // relativo à raiz, com '/'
  texto: string;
}

export function regraDe(caminho: string): Regra | undefined {
  let melhor: Regra | undefined;
  for (const r of REGRAS) {
    if (caminho.startsWith(r.pasta) && (!melhor || r.pasta.length > melhor.pasta.length)) melhor = r;
  }
  return melhor;
}

/** Junta um import relativo ao caminho do arquivo; `null` se sair da raiz. */
function resolverRelativo(de: string, spec: string): string | null {
  const partes = de.split('/').slice(0, -1);
  for (const p of spec.split('/')) {
    if (p === '.' || p === '') continue;
    if (p === '..') {
      if (partes.length === 0) return null;
      partes.pop();
    } else partes.push(p);
  }
  return partes.join('/');
}

function pacotePermitido(spec: string, pacotes: string[]): boolean {
  return pacotes.some((p) => (p.endsWith(':') ? spec.startsWith(p) : spec === p || spec.startsWith(p + '/')));
}

/** Imports e reexports reais do arquivo (o tokenizador do TS ignora strings e comentários). */
export function importsDe(texto: string): string[] {
  return ts.preProcessFile(texto, true, true).importedFiles.map((f) => f.fileName);
}

export function violacoes(arquivos: Arquivo[]): string[] {
  const erros: string[] = [];
  for (const a of arquivos) {
    const regra = regraDe(a.caminho);
    if (!regra) {
      erros.push(`${a.caminho}: fora de todo bloco (declare a pasta em tests/arquitetura/fronteiras.ts)`);
      continue;
    }
    if (!a.caminho.endsWith('.gerado.ts')) {
      const linhas = a.texto.split('\n').length;
      if (linhas > MAX_LINHAS) erros.push(`${a.caminho}: ${linhas} linhas (máximo ${MAX_LINHAS}); divida por responsabilidade`);
    }
    for (const spec of importsDe(a.texto)) {
      if (spec.startsWith('.')) {
        const alvo = resolverRelativo(a.caminho, spec);
        if (alvo === null || !regra.pode.some((p) => alvo.startsWith(p))) {
          erros.push(`${a.caminho} importa ${alvo ?? spec}: ${regra.bloco} só pode importar ${regra.pode.join(', ')} (${regra.porque})`);
        }
      } else if (!pacotePermitido(spec, regra.pacotes)) {
        erros.push(`${a.caminho} importa o pacote '${spec}': ${regra.bloco} só pode usar ${regra.pacotes.join(', ') || 'nenhum pacote'} (${regra.porque})`);
      }
    }
  }
  return erros;
}
```

`tests/arquitetura/fronteiras.test.ts`:

```ts
// claude---(fronteiras)
// Trava as fronteiras entre os blocos: quem pode importar quem, e o tamanho máximo de arquivo.
// Se falhar, o erro diz o arquivo, o import e a regra. Conserte o código, não a tabela;
// a tabela só muda quando a arquitetura muda de propósito.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { violacoes, regraDe, importsDe, type Arquivo } from './fronteiras.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

function arquivosDoRepositorio(): Arquivo[] {
  const out: Arquivo[] = [];
  for (const pasta of ['src', 'pipeline', 'data']) {
    const abs = join(RAIZ, pasta);
    if (!existsSync(abs)) continue;
    for (const rel of readdirSync(abs, { recursive: true, encoding: 'utf8' })) {
      if (!rel.endsWith('.ts')) continue;
      const caminho = `${pasta}/${rel.split('\\').join('/')}`;
      out.push({ caminho, texto: readFileSync(join(abs, rel), 'utf8') });
    }
  }
  return out;
}

describe('fronteiras entre os blocos', () => {
  it('o código do repositório respeita a tabela', () => {
    expect(violacoes(arquivosDoRepositorio())).toEqual([]);
  });

  it('a regra mais específica ganha', () => {
    expect(regraDe('src/tools/visao/cena.ts')?.bloco).toBe('visao');
    expect(regraDe('src/tools/bancada/solo.ts')?.bloco).toBe('tools');
    expect(regraDe('src/novo/x.ts')).toBeUndefined();
  });

  it('acha imports de verdade e ignora os que estão dentro de strings', () => {
    const texto = "import { a } from './a.ts';\nexport * from '../b.ts';\nconst s = `import x from './nao.ts'`;\nawait import('./c.ts');";
    expect(importsDe(texto)).toEqual(['./a.ts', '../b.ts', './c.ts']);
  });

  it('acusa as violações típicas', () => {
    const erros = violacoes([
      { caminho: 'src/sim/x.ts', texto: "import { y } from '../content/carregar.ts';" },
      { caminho: 'src/sim/z.ts', texto: "import * as THREE from 'three';" },
      { caminho: 'src/core/w.ts', texto: "import { readFileSync } from 'node:fs';" },
      { caminho: 'src/tools/visao/v.ts', texto: "import { readFileSync } from 'node:fs';" },
      { caminho: 'src/content/c.ts', texto: "import { passo } from '../sim/mundo.ts';" },
      { caminho: 'data/beys/b.ts', texto: "import { compilarBey } from '../../src/content/compilar-bey.ts';" },
      { caminho: 'src/novo/n.ts', texto: '' },
      { caminho: 'src/sim/grande.ts', texto: 'x\n'.repeat(250) },
    ]);
    expect(erros).toHaveLength(8);
    expect(erros[0]).toMatch(/^src\/sim\/x\.ts importa src\/content\/carregar\.ts: sim só pode importar/);
  });

  it('aceita o que é permitido', () => {
    expect(violacoes([
      { caminho: 'src/content/c.ts', texto: "import type { BeySpec } from '../sim/bey-spec.ts';\nimport { z } from 'zod';" },
      { caminho: 'pipeline/p.ts', texto: "import type { Geometria } from '../src/content/formatos-gerados.ts';\nimport { join } from 'node:path';" },
      { caminho: 'src/tools/visao/v.ts', texto: "import { OrbitControls } from 'three/addons/controls/OrbitControls.js';" },
      { caminho: 'data/geometria/a.gerado.ts', texto: "import type { Geometria } from '../../src/content/formatos-gerados.ts';\n" + 'x\n'.repeat(300) },
    ])).toEqual([]);
  });
});
```

`LEIA-ME.md` (raiz):

````markdown
<!-- claude---(arquitetura) -->
# Simulador de Beyblade (saga Metal)

Projeto pessoal: física própria em TypeScript, visão em Three.js. Spec em `docs/superpowers/specs/`.

## Blocos

Seta = "importa". Nenhuma seta volta: o sim não sabe que o content existe, e ninguém importa `tools`.

```
tools ──► content ──► sim ──► core
            ▲
data ───────┘ (só autoria)          pipeline ──► formatos-gerados   (grava data/*.gerado.ts)
```

| Bloco | Pasta | Faz | Pode importar |
|---|---|---|---|
| core | `src/core/` | vetor, quatérnio, PRNG, hash | nada |
| sim | `src/sim/` | física a 2 kHz; só conhece o `BeySpec` | core |
| content | `src/content/` | valida `data/` e compila para `BeySpec` | core, `sim/bey-spec.ts`, zod |
| data | `data/` | peças, beys, estádios, física, com fonte | `content/autoria.ts`, `content/formatos-gerados.ts` |
| pipeline | `pipeline/` | malhas do acervo → `data/*.gerado.ts` | core, `content/formatos-gerados.ts`, node |
| tools | `src/tools/` | bancada, replays, visão de depuração | tudo em `src/` (a visão: three, sem node) |

Os **contratos** entre blocos são três arquivos pequenos: `src/sim/bey-spec.ts` (o que o sim aceita),
`src/content/formatos-gerados.ts` (o que o pipeline grava) e `src/sim/comandos.ts` (o que entra e sai do mundo).
Mudar um contrato é mudar a arquitetura: faça num commit próprio e rode `npm test`.

## Rede de segurança (`npm test`)

| Guarda | Pega |
|---|---|
| `tsc` estrito | tipo errado, import sem `.ts`, forma de ponta sem modelo |
| `tests/arquitetura/fronteiras` | import que cruza bloco errado, pacote proibido, arquivo com mais de 200 linhas, pasta fora de bloco |
| portões analíticos (`tests/sim/fluxo-livre`, `contato`, `giroscopio`) | física que deixou de bater com a fórmula fechada |
| esquemas zod (`tests/content`) | dado sem fonte, unidade errada, peça que não existe (`arquivo → campo`) |
| replays (`tests/replays`) | qualquer mudança no resultado da simulação, até no último bit |

Replay quebrou e a mudança na física foi de propósito: `npm run replays:regerar` e commit junto.

## Como mudar

| Quero | Onde | Toca em |
|---|---|---|
| bey novo | `data/beys/` | 1 arquivo |
| peça nova | `data/parts/<tipo>/` | 1 arquivo + `npm run pipeline:geometria` |
| ponta de forma nova | `src/sim/tips/` | 1 arquivo + 1 linha em `tips/index.ts` + teste |
| calibrar um número | `data/tuning/` | 1 linha (chave da faixa → valor) |
| contato novo (bey × bey, parede) | `src/sim/` | 1 arquivo + a chamada em `mundo.ts` |
| tipo de dado novo | `src/content/` | `tipos.ts` + `esquemas.ts` + rota em `carregar.ts` |
| ferramenta nova | `src/tools/<nome>/` | pasta própria + linha no `package.json` |
| pasta nova em `src/` | `tests/arquitetura/fronteiras.ts` | 1 regra na tabela (e aqui) |

Cada pasta tem um `LEIA-ME.md` com o que faz, do que depende e como estender.
````

- [ ] **Step 7: Ver passar e gate do paralelo**

Run: `npx vitest run tests/arquitetura`
Expected: PASS — 5 testes.

Se `ts.preProcessFile` não existir ou lançar erro no TypeScript 6, **pare e relate**. Não troque por regex: o `pipeline/gerar-estadio.ts` (Tarefa 4) tem um `import` dentro de uma string, que a regex tomaria por import de verdade.

Run: `npm test`
Expected: tsc sem erro; Vitest com 4 arquivos e 20 testes (3 da fundação + 12 do core + 5 das fronteiras). Este é o gate: as trilhas só abrem com ele verde.

- [ ] **Step 8: Commit**

```bash
git add src/core src/sim/bey-spec.ts src/content/formatos-gerados.ts tests/core tests/arquitetura LEIA-ME.md
git commit -m "feat(core): matemática, contratos entre blocos e teste de fronteiras"
```

---

### Tarefa 2: pipeline — leitura de malha e propriedades de massa

Lê OBJ/STL e calcula volume, centroide e tensor de inércia de um sólido uniforme (algoritmo de Eberly, "Polyhedral Mass Properties"). A origem da integração é o centro da caixa da malha: em malha fechada isso é identidade exata; em malha aberta (as do dump) limita o erro dos buracos.

**Files:**
- Create: `pipeline/malha.ts`, `pipeline/massa.ts`, `pipeline/LEIA-ME.md`
- Test: `tests/pipeline/malha.test.ts`, `tests/pipeline/massa.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/pipeline/malha.test.ts`:

```ts
// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { lerObj, lerStl, transformar, limites, juntar, recentrar } from '../../pipeline/malha.ts';

const OBJ = `# comentário
mtllib x.mtl
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
v 0 0 1
v 1 0 1
v 0 0 2
o quadrado
usemtl a
f 1 2 3 4
o triangulos
f -4/1/1 -3//2 -2/3
f 5/1/1 6/2/2 7/3/3
g ignorado
f 1//1 2//1 5//1
`;

describe('lerObj', () => {
  const malhas = lerObj(OBJ);

  it('uma malha por objeto, na ordem do arquivo', () => {
    expect(malhas.map((m) => m.nome)).toEqual(['quadrado', 'triangulos']);
  });

  it('quad vira leque de 2 triângulos', () => {
    const q = malhas[0]!;
    expect(q.triangulos).toHaveLength(18);
    expect(Array.from(q.triangulos)).toEqual([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]);
  });

  it('índices negativos, v/vt, v//vn e v/vt/vn', () => {
    const t = malhas[1]!;
    expect(t.triangulos).toHaveLength(27);
    // -4,-3,-2 com 7 vértices lidos = 4,5,6 -> (0,1,0) (0,0,1) (1,0,1)
    expect(Array.from(t.triangulos.slice(0, 9))).toEqual([0, 1, 0, 0, 0, 1, 1, 0, 1]);
    expect(Array.from(t.triangulos.slice(9, 18))).toEqual([0, 0, 1, 1, 0, 1, 0, 0, 2]);
    // 'g' é ignorado quando há 'o'
    expect(Array.from(t.triangulos.slice(18, 27))).toEqual([0, 0, 0, 1, 0, 0, 0, 0, 1]);
  });

  it('usa g quando não há o', () => {
    const r = lerObj('v 0 0 0\nv 1 0 0\nv 0 1 0\ng a\nf 1 2 3\ng b\nf 3 2 1\n');
    expect(r.map((m) => m.nome)).toEqual(['a', 'b']);
  });

  it('índice fora do intervalo lança erro', () => {
    expect(() => lerObj('v 0 0 0\no x\nf 1 2 3\n')).toThrow('índice');
  });
});

describe('lerStl', () => {
  it('ASCII', () => {
    const txt = `solid peca
  facet normal 0 0 1
    outer loop
      vertex 0 0 0
      vertex 1 0 0
      vertex 0 1 0
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 1e0 0 0
      vertex 1 1 0
      vertex 0 1 0
    endloop
  endfacet
endsolid peca
`;
    const m = lerStl(Buffer.from(txt));
    expect(m.nome).toBe('peca');
    expect(Array.from(m.triangulos)).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]);
  });

  it('binário montado em memória', () => {
    const n = 2;
    const buf = new Uint8Array(84 + 50 * n);
    const dv = new DataView(buf.buffer);
    dv.setUint32(80, n, true);
    const tris = [[0, 0, 0, 2, 0, 0, 0, 3, 0], [0, 0, 1, 2, 0, 1, 0, 3, 1]];
    tris.forEach((t, i) => t.forEach((x, j) => dv.setFloat32(84 + 50 * i + 12 + 4 * j, x, true)));
    const m = lerStl(buf);
    expect(m.triangulos).toHaveLength(18);
    expect(Array.from(m.triangulos)).toEqual(tris.flat());
  });

  it('binário com cabeçalho começando em "solid" ainda é binário', () => {
    const buf = new Uint8Array(84 + 50);
    new TextEncoder().encodeInto('solid fake', buf);
    new DataView(buf.buffer).setUint32(80, 1, true);
    expect(lerStl(buf).triangulos).toHaveLength(9);
  });
});

describe('utilitários', () => {
  const m = { nome: 'm', triangulos: new Float64Array([0, 0, 0, 2, 0, 0, 0, 4, 6]) };

  it('transformar não altera o original', () => {
    const t = transformar(m, (x, y, z) => [x + 1, y, z * 2]);
    expect(Array.from(t.triangulos)).toEqual([1, 0, 0, 3, 0, 0, 1, 4, 12]);
    expect(t.nome).toBe('m');
    expect(m.triangulos[0]).toBe(0);
  });

  it('limites e juntar', () => {
    expect(limites(m.triangulos)).toEqual({ min: [0, 0, 0], max: [2, 4, 6] });
    expect(juntar([m, m])).toHaveLength(18);
  });

  it('recentrar: x e z pelo centro da caixa, yMin em 0, sem espelhar', () => {
    const r = recentrar({ nome: 'm', triangulos: new Float64Array([10, 5, 20, 14, 7, 20, 10, 9, 26]) });
    expect(limites(r.triangulos)).toEqual({ min: [-2, 0, -3], max: [2, 4, 3] });
    expect(Array.from(r.triangulos.slice(0, 3))).toEqual([-2, 0, -3]);
  });
});
```

`tests/pipeline/massa.test.ts`:

```ts
// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { propriedadesMassa, volumesPorEixo } from '../../pipeline/massa.ts';

/** Caixa [x0,x0+a]×[y0,y0+b]×[z0,z0+c], 12 triângulos, normais para fora. */
function caixa(x0: number, y0: number, z0: number, a: number, b: number, c: number, invertida = false): Float64Array {
  const p = (i: number, j: number, k: number): number[] => [x0 + i * a, y0 + j * b, z0 + k * c];
  const quads = [
    [p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0)], // z-
    [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], // z+
    [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], // y-
    [p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), p(1, 1, 0)], // y+
    [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], // x-
    [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], // x+
  ];
  const out: number[] = [];
  for (const [q0, q1, q2, q3] of quads) {
    const tris = invertida ? [[q0, q2, q1], [q0, q3, q2]] : [[q0, q1, q2], [q0, q2, q3]];
    for (const tri of tris) for (const v of tri) out.push(...v!);
  }
  return new Float64Array(out);
}

const CASAS = 12;

describe('propriedadesMassa', () => {
  it('cubo unitário', () => {
    const r = propriedadesMassa(caixa(0, 0, 0, 1, 1, 1));
    expect(r.volume).toBeCloseTo(1, CASAS);
    expect(r.centro.x).toBeCloseTo(0.5, CASAS);
    expect(r.centro.y).toBeCloseTo(0.5, CASAS);
    expect(r.centro.z).toBeCloseTo(0.5, CASAS);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(r.inercia[k]).toBeCloseTo(1 / 6, CASAS);
    for (const k of ['xy', 'yz', 'xz'] as const) expect(r.inercia[k]).toBeCloseTo(0, CASAS);
    expect(r.yMin).toBe(0);
    expect(r.yMax).toBe(1);
    expect(r.raioMax).toBeCloseTo(Math.SQRT2, CASAS);
  });

  it('cubo deslocado para [10,11]³ tem o mesmo tensor', () => {
    const r = propriedadesMassa(caixa(10, 10, 10, 1, 1, 1));
    expect(r.volume).toBeCloseTo(1, CASAS);
    expect(r.centro.x).toBeCloseTo(10.5, CASAS);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(r.inercia[k]).toBeCloseTo(1 / 6, CASAS);
    for (const k of ['xy', 'yz', 'xz'] as const) expect(r.inercia[k]).toBeCloseTo(0, CASAS);
    expect(r.yMin).toBe(10);
    expect(r.yMax).toBe(11);
  });

  it('caixa 2×1×3 contra a fórmula analítica', () => {
    const [a, b, c] = [2, 1, 3];
    const r = propriedadesMassa(caixa(-1, 4, 7, a, b, c));
    const V = a * b * c;
    expect(r.volume).toBeCloseTo(V, CASAS);
    expect(r.inercia.xx).toBeCloseTo(((b * b + c * c) * V) / 12, CASAS);
    expect(r.inercia.yy).toBeCloseTo(((a * a + c * c) * V) / 12, CASAS);
    expect(r.inercia.zz).toBeCloseTo(((a * a + b * b) * V) / 12, CASAS);
    expect(r.inercia.xy).toBeCloseTo(0, CASAS);
    expect(r.centro.z).toBeCloseTo(8.5, CASAS);
  });

  it('produto de inércia tem sinal: tetraedro unitário', () => {
    // vértices (0,0,0) (1,0,0) (0,1,0) (0,0,1), normais para fora
    const t = new Float64Array([
      0, 0, 0, 0, 1, 0, 1, 0, 0,
      0, 0, 0, 1, 0, 0, 0, 0, 1,
      0, 0, 0, 0, 0, 1, 0, 1, 0,
      1, 0, 0, 0, 1, 0, 0, 0, 1,
    ]);
    const r = propriedadesMassa(t);
    expect(r.volume).toBeCloseTo(1 / 6, CASAS);
    expect(r.centro.x).toBeCloseTo(0.25, CASAS);
    // Ixy = -(∫xy dV - V·cx·cy) = -(1/120 - 1/96) = 1/480
    expect(r.inercia.xy).toBeCloseTo(1 / 480, CASAS);
    expect(r.inercia.yz).toBeCloseTo(1 / 480, CASAS);
    expect(r.inercia.xz).toBeCloseTo(1 / 480, CASAS);
  });

  it('winding invertido lança erro claro', () => {
    expect(() => propriedadesMassa(caixa(0, 0, 0, 1, 1, 1, true))).toThrow('volume negativo');
  });

  it('volumesPorEixo: iguais em malha fechada, diferentes se faltar uma tampa', () => {
    const c = caixa(3, -2, 5, 2, 1, 3);
    for (const v of volumesPorEixo(c)) expect(v).toBeCloseTo(6, CASAS);
    const aberta = c.slice(0, c.length - 18); // sem a face x+ (últimos 2 triângulos)
    const [vx, vy, vz] = volumesPorEixo(aberta);
    expect(Math.abs(vx - vy) + Math.abs(vy - vz)).toBeGreaterThan(0.1);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/pipeline/malha.test.ts tests/pipeline/massa.test.ts`
Expected: FAIL — `pipeline/malha.ts` e `pipeline/massa.ts` não existem.

- [ ] **Step 3: Implementar**

`pipeline/malha.ts`:

```ts
// claude---(pipeline-malhas)
// Leitura de OBJ/STL e transformações simples de malha. Unidade: a do arquivo (mm).

export interface Malha {
  readonly nome: string;
  /** 9 números por triângulo: x0,y0,z0,x1,y1,z1,x2,y2,z2 */
  readonly triangulos: Float64Array;
}

export type Ponto = readonly [number, number, number];

/** Resolve um índice de face do OBJ (1-based, ou negativo relativo ao fim) para 0-based. */
function indiceVertice(token: string, total: number, linha: number): number {
  const bruto = Number.parseInt(token.split('/')[0] ?? '', 10);
  const i = bruto < 0 ? total + bruto : bruto - 1;
  if (!Number.isInteger(bruto) || bruto === 0 || i < 0 || i >= total) {
    throw new Error(`OBJ linha ${linha}: índice de vértice inválido "${token}" (há ${total} vértices)`);
  }
  return i;
}

/** Uma Malha por `o` (ou por `g`, se o arquivo não tiver nenhum `o`). Objetos sem faces são descartados. */
export function lerObj(texto: string): Malha[] {
  const marca = /^o\s/m.test(texto) ? 'o' : 'g';
  const v: number[] = [];
  const grupos: { nome: string; tri: number[] }[] = [];
  let atual: { nome: string; tri: number[] } | null = null;
  const linhas = texto.split(/\r?\n/);
  for (let n = 0; n < linhas.length; n++) {
    const p = linhas[n]!.trim().split(/\s+/);
    const cmd = p[0];
    if (cmd === 'v') {
      v.push(Number(p[1]), Number(p[2]), Number(p[3]));
    } else if (cmd === marca) {
      atual = { nome: p.slice(1).join(' '), tri: [] };
      grupos.push(atual);
    } else if (cmd === 'f') {
      if (!atual) {
        atual = { nome: '', tri: [] };
        grupos.push(atual);
      }
      const idx = p.slice(1).map((t) => indiceVertice(t, v.length / 3, n + 1));
      if (idx.length < 3) throw new Error(`OBJ linha ${n + 1}: face com menos de 3 vértices`);
      for (let k = 1; k + 1 < idx.length; k++) {
        for (const i of [idx[0]!, idx[k]!, idx[k + 1]!]) atual.tri.push(v[3 * i]!, v[3 * i + 1]!, v[3 * i + 2]!);
      }
    }
  }
  return grupos.filter((g) => g.tri.length > 0).map((g) => ({ nome: g.nome, triangulos: Float64Array.from(g.tri) }));
}

/** STL binário (84 + 50·n bytes) ou ASCII. */
export function lerStl(bytes: Uint8Array): Malha {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength >= 84 && 84 + 50 * dv.getUint32(80, true) === bytes.byteLength) {
    const n = dv.getUint32(80, true);
    const tri = new Float64Array(9 * n);
    for (let t = 0; t < n; t++) {
      for (let k = 0; k < 9; k++) tri[9 * t + k] = dv.getFloat32(84 + 50 * t + 12 + 4 * k, true);
    }
    return { nome: 'stl', triangulos: tri };
  }
  const texto = new TextDecoder().decode(bytes);
  const nome = /^\s*solid[ \t]*([^\r\n]*)/.exec(texto)?.[1]?.trim() ?? '';
  const coords = [...texto.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  if (coords.length === 0 || coords.length % 9 !== 0) throw new Error('STL ASCII inválido: vértices não formam triângulos');
  return { nome, triangulos: Float64Array.from(coords) };
}

/** Aplica fn a cada vértice (não altera a original). Se fn espelhar, inverta o winding à parte. */
export function transformar(m: Malha, fn: (x: number, y: number, z: number) => Ponto): Malha {
  const t = new Float64Array(m.triangulos.length);
  for (let i = 0; i < t.length; i += 3) {
    const [x, y, z] = fn(m.triangulos[i]!, m.triangulos[i + 1]!, m.triangulos[i + 2]!);
    t[i] = x;
    t[i + 1] = y;
    t[i + 2] = z;
  }
  return { nome: m.nome, triangulos: t };
}

export function limites(tri: Float64Array): { min: Ponto; max: Ponto } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < tri.length; i++) {
    const k = i % 3;
    min[k] = Math.min(min[k]!, tri[i]!);
    max[k] = Math.max(max[k]!, tri[i]!);
  }
  return { min: min as unknown as Ponto, max: max as unknown as Ponto };
}

/** Centra x e z pelo centro da caixa e apoia a base em y = 0 (só translação, sem espelhar). */
export function recentrar(m: Malha): Malha {
  const { min, max } = limites(m.triangulos);
  return transformar(m, (x, y, z) => [x - (min[0] + max[0]) / 2, y - min[1], z - (min[2] + max[2]) / 2]);
}

/** Concatena os triângulos de várias malhas. */
export function juntar(malhas: readonly Malha[]): Float64Array {
  const out = new Float64Array(malhas.reduce((s, m) => s + m.triangulos.length, 0));
  let o = 0;
  for (const m of malhas) {
    out.set(m.triangulos, o);
    o += m.triangulos.length;
  }
  return out;
}
```

`pipeline/massa.ts`:

```ts
// claude---(pipeline-malhas)
// Propriedades de massa de um sólido de densidade 1 (Eberly, "Polyhedral Mass Properties").

import { limites } from './malha.ts';

export interface PropriedadesMassa {
  readonly volume: number;
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** tensor em torno do centroide; produtos com sinal (Ixy = −∫xy dV) */
  readonly inercia: {
    readonly xx: number; readonly yy: number; readonly zz: number;
    readonly xy: number; readonly yz: number; readonly xz: number;
  };
  readonly yMin: number;
  readonly yMax: number;
  /** maior √(x²+z²) entre os vértices */
  readonly raioMax: number;
}

/** Integrais de 1, w, w², w³ e auxiliares g0..g2 para uma coordenada dos 3 vértices. */
function sub(w0: number, w1: number, w2: number): number[] {
  const t0 = w0 + w1;
  const f1 = t0 + w2;
  const t1 = w0 * w0;
  const t2 = t1 + w1 * t0;
  const f2 = t2 + w2 * f1;
  const f3 = w0 * t1 + w1 * t2 + w2 * f2;
  return [f1, f2, f3, f2 + w0 * (f1 + w0), f2 + w1 * (f1 + w1), f2 + w2 * (f1 + w2)];
}

/** `tri`: 9 números por triângulo, normais para fora (anti-horário visto de fora). */
export function propriedadesMassa(tri: Float64Array): PropriedadesMassa {
  if (tri.length === 0 || tri.length % 9 !== 0) throw new Error('malha vazia ou com número de coordenadas não múltiplo de 9');
  const caixa = limites(tri);
  const [ox, oy, oz] = [0, 1, 2].map((k) => (caixa.min[k]! + caixa.max[k]!) / 2) as [number, number, number];
  let r2 = 0;
  for (let i = 0; i < tri.length; i += 3) r2 = Math.max(r2, tri[i]! ** 2 + tri[i + 2]! ** 2);
  // integrais: volume, momentos 1ª ordem (x,y,z), cúbicas (x³,y³,z³) e mistas (xy,yz,zx)
  let vol = 0, mx = 0, my = 0, mz = 0, x3 = 0, y3 = 0, z3 = 0, xy = 0, yz = 0, zx = 0;
  for (let t = 0; t < tri.length; t += 9) {
    // origem no centro da caixa: identidade exata em malha fechada; em malha aberta limita o erro dos buracos
    const [x0, y0, z0, x1, y1, z1, x2, y2, z2] = Array.from(tri.subarray(t, t + 9), (w, k) => w - [ox, oy, oz][k % 3]!) as [
      number, number, number, number, number, number, number, number, number,
    ];
    const a1 = x1 - x0, b1 = y1 - y0, c1 = z1 - z0;
    const a2 = x2 - x0, b2 = y2 - y0, c2 = z2 - z0;
    const d0 = b1 * c2 - b2 * c1;
    const d1 = a2 * c1 - a1 * c2;
    const d2 = a1 * b2 - a2 * b1;
    const [f1x, f2x, f3x, g0x, g1x, g2x] = sub(x0, x1, x2) as [number, number, number, number, number, number];
    const [, f2y, f3y, g0y, g1y, g2y] = sub(y0, y1, y2) as [number, number, number, number, number, number];
    const [, f2z, f3z, g0z, g1z, g2z] = sub(z0, z1, z2) as [number, number, number, number, number, number];
    vol += d0 * f1x;
    mx += d0 * f2x;
    my += d1 * f2y;
    mz += d2 * f2z;
    x3 += d0 * f3x;
    y3 += d1 * f3y;
    z3 += d2 * f3z;
    xy += d0 * (y0 * g0x + y1 * g1x + y2 * g2x);
    yz += d1 * (z0 * g0y + z1 * g1y + z2 * g2y);
    zx += d2 * (x0 * g0z + x1 * g1z + x2 * g2z);
  }
  vol /= 6;
  mx /= 24; my /= 24; mz /= 24;
  x3 /= 60; y3 /= 60; z3 /= 60;
  xy /= 120; yz /= 120; zx /= 120;
  if (!(vol > 0)) {
    throw new Error(`volume negativo ou nulo (${vol}): malha com winding invertido ou aberta`);
  }
  const cx = mx / vol, cy = my / vol, cz = mz / vol; // relativos ao centro da caixa
  return {
    volume: vol,
    centro: { x: cx + ox, y: cy + oy, z: cz + oz },
    inercia: {
      xx: y3 + z3 - vol * (cy * cy + cz * cz),
      yy: x3 + z3 - vol * (cz * cz + cx * cx),
      zz: x3 + y3 - vol * (cx * cx + cy * cy),
      xy: -(xy - vol * cx * cy),
      yz: -(yz - vol * cy * cz),
      xz: -(zx - vol * cz * cx),
    },
    yMin: caixa.min[1],
    yMax: caixa.max[1],
    raioMax: Math.sqrt(r2),
  };
}

/** Volume calculado pelo fluxo em x, em y e em z. Iguais em malha fechada; a dispersão mede o quanto ela é aberta. */
export function volumesPorEixo(tri: Float64Array): [number, number, number] {
  const v: [number, number, number] = [0, 0, 0];
  for (let t = 0; t < tri.length; t += 9) {
    const p = (i: number, k: number): number => tri[t + 3 * i + k]!;
    for (let k = 0; k < 3; k++) {
      const [a, b] = [(k + 1) % 3, (k + 2) % 3];
      const n = ((p(1, a) - p(0, a)) * (p(2, b) - p(0, b)) - (p(1, b) - p(0, b)) * (p(2, a) - p(0, a))) / 2; // componente k da área
      v[k]! += n * ((p(0, k) + p(1, k) + p(2, k)) / 3);
    }
  }
  return v;
}
```

`pipeline/LEIA-ME.md`:

```markdown
# pipeline
Scripts que transformam o acervo (`D:\beyblade\acervo`, fora do repo) em `data/*.gerado.ts`.
`npm run pipeline:geometria` (malhas → volume, centro, inércia) · `npm run pipeline:estadio` (bb_1 → mapa de altura).
Depende de: `node:fs` e `src/content/formatos-gerados.ts`. Acervo em outro lugar: variável `BEY_ACERVO`.
Limitação: as malhas do dump não são fechadas; volume e inércia axial são confiáveis, centro e inércia transversal são aproximados.
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/pipeline/malha.test.ts tests/pipeline/massa.test.ts`
Expected: PASS — 17 testes (11 + 6).

- [ ] **Step 5: Commit**

```bash
git add pipeline tests/pipeline
git commit -m "feat(pipeline): leitura de OBJ/STL e propriedades de massa (Eberly)"
```

---

### Tarefa 3: pipeline — geometria das 20 peças do slice

Mede as malhas do acervo e grava `data/geometria/<id>.gerado.ts`. Substitutos: `CW_Pegasus2` no lugar do Pegasus I (o jogo não tem), as faces `*_baku`/`FO_Libra`, e a RF da malha imprimível `A-Rubber_Flat.stl` (o jogo não tem a RF).

**Files:**
- Create: `pipeline/fontes.ts`, `pipeline/geometria.ts`, `pipeline/medir-malhas.ts`
- Generate: `data/geometria/*.gerado.ts` (20 arquivos)
- Test: `tests/pipeline/geometrias.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/pipeline/geometrias.test.ts`:

```ts
// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { ACERVO, FONTES, carregarTriangulos } from '../../pipeline/fontes.ts';
import { geometriaDe } from '../../pipeline/geometria.ts';
import type { Geometria } from '../../src/content/formatos-gerados.ts';

/** Massa real de cada peça, g. */
const MASSA_G: Record<string, number> = {
  'mw-storm': 30.4, 'mw-meteo': 28.3, 'mw-rock': 31.4, 'mw-flame': 32.5,
  'cw-pegasus': 2.9, 'cw-l-drago-ii': 6.0, 'cw-leone': 3.0, 'cw-libra': 3.0,
  'fo-pegasus': 1.0, 'fo-l-drago': 1.0, 'fo-leone': 1.0, 'fo-libra': 1.0,
  'tr-105': 1.1, 'tr-lw105': 1.5, 'tr-145': 1.4, 'tr-t125': 1.7,
  'bo-lf': 0.7, 'bo-wb': 0.6, 'bo-es': 1.0, 'bo-rf': 0.8,
};

/**
 * Tolerância do centroide em x e z, mm. A malha do MW_Storm tem o centroide de volume em
 * (-0,97, -0,52) mm mesmo com a caixa centrada em 0: é assimetria real da malha, não erro do cálculo.
 */
const TOL_CENTRO_MM: Record<string, number> = { 'mw-storm': 1.1 };

const temAcervo = existsSync(ACERVO);
const memo = new Map<string, Geometria>();
/** Calcula sob demanda (só dentro dos `it`, para o skip valer sem acervo). */
const medida = (id: string): Geometria => {
  if (!memo.has(id)) {
    const f = FONTES.find((x) => x.id === id)!;
    memo.set(id, geometriaDe(f, carregarTriangulos(f)));
  }
  return memo.get(id)!;
};
const gerado = async (id: string): Promise<Geometria> =>
  (await import(pathToFileURL(resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'geometria', `${id}.gerado.ts`))).href)).default;

describe.skipIf(!temAcervo)('geometrias geradas a partir do acervo', () => {
  it('a lista cobre as 20 peças com massa conhecida', () => {
    expect(FONTES.map((f) => f.id).sort()).toEqual(Object.keys(MASSA_G).sort());
  });

  for (const f of FONTES) {
    describe(f.id, () => {
      it('densidade plausível para o material', () => {
        const g = medida(f.id);
        const rho = MASSA_G[f.id]! / (g.volume * 1e6); // g/cm³
        const metal = f.id.startsWith('mw-');
        expect(rho).toBeGreaterThanOrEqual(metal ? 4.5 : 0.7);
        expect(rho).toBeLessThanOrEqual(metal ? 7.5 : 1.6);
      });

      it('eixo de giro é Y: centroide perto de x=z=0, base em yMin≈0 e y dentro da caixa', () => {
        const g = medida(f.id);
        const tol = (TOL_CENTRO_MM[f.id] ?? 0.5) * 1e-3;
        expect(Math.abs(g.centro.x)).toBeLessThan(tol);
        expect(Math.abs(g.centro.z)).toBeLessThan(tol);
        expect(g.yMin).toBeGreaterThanOrEqual(-3e-3);
        expect(g.centro.y).toBeGreaterThanOrEqual(g.yMin);
        expect(g.centro.y).toBeLessThanOrEqual(g.yMax);
      });

      it('tensor de inércia é físico (positivo e respeita a desigualdade triangular)', () => {
        const g = medida(f.id);
        const { xx, yy, zz } = g.inerciaPorDensidade;
        expect(Math.min(xx, yy, zz)).toBeGreaterThan(0);
        expect(xx + yy).toBeGreaterThan(zz);
        expect(yy + zz).toBeGreaterThan(xx);
        expect(xx + zz).toBeGreaterThan(yy);
      });

      it('arquivo data/geometria está em dia com o acervo', async () => {
        const g = medida(f.id);
        const e = await gerado(f.id);
        expect(e.id).toBe(g.id);
        expect(e.origem).toBe(g.origem);
        for (const k of ['volume', 'yMin', 'yMax', 'raioMax'] as const) {
          expect(Math.abs(e[k] - g[k])).toBeLessThanOrEqual(1e-9 * Math.abs(g[k]) + 1e-15);
        }
        expect(Math.abs(e.inerciaPorDensidade.yy - g.inerciaPorDensidade.yy)).toBeLessThanOrEqual(1e-9 * g.inerciaPorDensidade.yy);
        expect(Math.abs(e.centro.y - g.centro.y)).toBeLessThanOrEqual(1e-9 * g.centro.y);
      });
    });
  }

  it('a RF (STL imprimível) tem o tamanho medido no Fandom (15,82 × 11,09 mm) com folga', () => {
    const g = medida('bo-rf');
    expect((g.yMax - g.yMin) * 1e3).toBeCloseTo(11.09, 0); // ±0,5 mm
    expect(g.raioMax * 2e3).toBeGreaterThan(15.82 * 0.95);
    expect(g.raioMax * 2e3).toBeLessThan(15.82 * 1.05);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/pipeline/geometrias.test.ts`
Expected: FAIL — `pipeline/fontes.ts` não existe.

- [ ] **Step 3: Implementar**

`pipeline/fontes.ts`:

```ts
// claude---(pipeline-malhas)
// Malhas do acervo que viram geometria do jogo (data/geometria/<id>.gerado.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { juntar, lerObj, lerStl, recentrar } from './malha.ts';
import type { Malha } from './malha.ts';

export const ACERVO = process.env.BEY_ACERVO ?? 'D:/beyblade/acervo';

export interface Fonte {
  readonly id: string;
  /** relativo ao acervo, com barras normais */
  readonly origem: string;
  /** ajuste aplicado depois da leitura (eixo de giro = Y, base em yMin, centrada em x=z=0) */
  readonly preparar?: (m: Malha) => Malha;
}

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

/**
 * A malha imprimível (STL do Thingiverse) já vem com Y para cima e a face de contato embaixo:
 * o perfil por fatias de y bate com o do BO_LF (raio ~3 mm embaixo, ~8,3 mm em cima) e x/z são simétricos.
 * A única transformação é a translação de `recentrar` (centro da caixa em x=z=0, yMin em 0): 16,34 × 10,75 mm
 * (Fandom: 15,82 × 11,09; BO_LF do dump: 16,48 × 11,0).
 */
const RF: Fonte = {
  id: 'bo-rf',
  origem: 'malhas-imprimiveis/thingiverse-7099250-some-metal-fight-beyblade-tracks-and-tips-credit/A-Rubber_Flat.stl',
  preparar: recentrar,
};

export const FONTES: readonly Fonte[] = [
  parte('mw-storm', 'MW_Storm'),
  parte('mw-meteo', 'MW_Meteo'),
  parte('mw-rock', 'MW_Rock'),
  parte('mw-flame', 'MW_Flame'),
  parte('cw-pegasus', 'CW_Pegasus2'), // substituto do Pegasus I, que o jogo não tem
  parte('cw-l-drago-ii', 'CW_L_Drago2'),
  parte('cw-leone', 'CW_Leone'),
  parte('cw-libra', 'CW_Libra'),
  parte('fo-pegasus', 'FO_Pegasus_baku'),
  parte('fo-l-drago', 'FO_L_Drago_baku'),
  parte('fo-leone', 'FO_Leone_baku'),
  parte('fo-libra', 'FO_Libra'),
  parte('tr-105', 'TR_105'),
  parte('tr-lw105', 'TR_LW105'),
  parte('tr-145', 'TR_145'),
  parte('tr-t125', 'TR_T125'),
  parte('bo-lf', 'BO_LF'),
  parte('bo-wb', 'BO_WB'),
  parte('bo-es', 'BO_ES'),
  RF,
];

/** Todos os triângulos da fonte (todos os objetos do OBJ juntos), já preparados, em mm. */
export function carregarTriangulos(f: Fonte): Float64Array {
  const caminho = join(ACERVO, f.origem);
  const bruto = f.origem.endsWith('.stl') ? [lerStl(readFileSync(caminho))] : lerObj(readFileSync(caminho, 'utf8'));
  const malha: Malha = { nome: f.id, triangulos: juntar(bruto) };
  return (f.preparar ? f.preparar(malha) : malha).triangulos;
}
```

`pipeline/geometria.ts`:

```ts
// claude---(pipeline-malhas)
// Converte as propriedades de massa (mm) para o formato Geometria (SI).
import { propriedadesMassa } from './massa.ts';
import type { Fonte } from './fontes.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const MM = 1e-3;

export function geometriaDe(f: Fonte, tri: Float64Array): Geometria {
  const p = propriedadesMassa(tri);
  const i = p.inercia;
  const k = 1e-15; // mm⁵ → m⁵
  return {
    id: f.id,
    origem: f.origem,
    volume: p.volume * 1e-9,
    centro: { x: p.centro.x * MM, y: p.centro.y * MM, z: p.centro.z * MM },
    inerciaPorDensidade: { xx: i.xx * k, yy: i.yy * k, zz: i.zz * k, xy: i.xy * k, yz: i.yz * k, xz: i.xz * k },
    yMin: p.yMin * MM,
    yMax: p.yMax * MM,
    raioMax: p.raioMax * MM,
  };
}
```

`pipeline/medir-malhas.ts`:

```ts
// claude---(pipeline-malhas)
// uso: node pipeline/medir-malhas.ts  → escreve data/geometria/<id>.gerado.ts e imprime a tabela.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONTES, carregarTriangulos } from './fontes.ts';
import { geometriaDe } from './geometria.ts';
import { volumesPorEixo } from './massa.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const num = (x: number): string => String(Number(x.toPrecision(12)));
const vec = (o: Record<string, number>): string => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${num(v)}`).join(', ')} }`;

function codigo(g: Geometria): string {
  return `// gerado por pipeline/medir-malhas.ts — não editar à mão
import type { Geometria } from '../../src/content/formatos-gerados.ts';

export default {
  id: '${g.id}',
  origem: '${g.origem}',
  volume: ${num(g.volume)},
  centro: ${vec(g.centro)},
  inerciaPorDensidade: ${vec(g.inerciaPorDensidade)},
  yMin: ${num(g.yMin)},
  yMax: ${num(g.yMax)},
  raioMax: ${num(g.raioMax)},
} satisfies Geometria;
`;
}

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'geometria');
mkdirSync(pasta, { recursive: true });
console.log('id              | vol cm³ | yMin..yMax mm | raioMax mm | centro x,z mm | abertura (Vx,Vy,Vz)');
for (const f of FONTES) {
  const tri = carregarTriangulos(f);
  const g = geometriaDe(f, tri);
  writeFileSync(join(pasta, `${f.id}.gerado.ts`), codigo(g));
  const v = volumesPorEixo(tri);
  const abertura = (100 * (Math.max(...v) - Math.min(...v))) / Math.abs(v[0]!);
  console.log([
    f.id.padEnd(15),
    (g.volume * 1e6).toFixed(3).padStart(7),
    `${(g.yMin * 1e3).toFixed(2)}..${(g.yMax * 1e3).toFixed(2)}`.padStart(13),
    (g.raioMax * 1e3).toFixed(2).padStart(10),
    `${(g.centro.x * 1e3).toFixed(2)},${(g.centro.z * 1e3).toFixed(2)}`.padStart(13),
    `${abertura.toFixed(0)}%`.padStart(6),
  ].join(' | '));
}
```

- [ ] **Step 4: Gerar as geometrias**

Run: `npm run pipeline:geometria`
Expected: cria 20 arquivos em `data/geometria/` e imprime a tabela. Valores de referência (volume cm³ · raioMax mm): mw-storm 4.456 · 22.90; mw-meteo 4.971 · 23.05; mw-rock 5.298 · 23.00; mw-flame 5.806 · 24.02; bo-rf 0.805 · 8.23. Os quatro `fo-*` saem idênticos (é a mesma malha).

- [ ] **Step 5: Ver passar**

Run: `npx vitest run tests/pipeline/geometrias.test.ts`
Expected: PASS — 82 testes (densidades plausíveis: zinco 4,5–7,5 g/cm³, plástico 0,7–1,6).

- [ ] **Step 6: Commit**

```bash
git add pipeline data/geometria tests/pipeline/geometrias.test.ts
git commit -m "feat(pipeline): geometria das 20 peças do slice a partir do dump e da RF imprimível"
```

---

### Tarefa 4: pipeline — mapa de altura do BB-10

Rasteriza o `bb_1.obj` numa grade de 451×451 amostras (1 mm), guarda a maior altura, desfoca (σ = 1,5 mm) e grava como Uint16 de 0,01 mm em base64. Entram mesh0–4, mesh6 e mesh13; ficam fora o decalque (mesh5) e os marcadores (mesh7–12). Escala do dump (tigela de 330 mm); os 340 mm da Beywiki ficam "a conferir" no dado do estádio.

**Files:**
- Create: `pipeline/estadio.ts`, `pipeline/alturas-bb10.ts`, `pipeline/gerar-estadio.ts`
- Generate: `data/estadios/bb10.alturas.gerado.ts`
- Test: `tests/pipeline/estadio.test.ts`, `tests/pipeline/bb10.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/pipeline/estadio.test.ts`:

```ts
// claude---(pipeline-estadio)
import { describe, it, expect } from 'vitest';
import { rasterizarAlturas, desfocar, codificarUint16 } from '../../pipeline/estadio.ts';

const grade = { n: 5, passo: 1, origem: -2 };

/** Dois triângulos cobrindo o quadrado [x0,x1]×[z0,z1] com y = f(x,z). */
function plano(x0: number, x1: number, z0: number, z1: number, f: (x: number, z: number) => number): Float64Array {
  const P = (x: number, z: number): number[] => [x, f(x, z), z];
  return new Float64Array([...P(x0, z0), ...P(x1, z0), ...P(x1, z1), ...P(x0, z0), ...P(x1, z1), ...P(x0, z1)]);
}

describe('rasterizarAlturas', () => {
  it('plano horizontal y=5 cobrindo a grade', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, () => 5)], grade);
    expect(h).toHaveLength(25);
    expect(Array.from(h).every((v) => v === 5)).toBe(true);
  });

  it('plano inclinado y = 0.5x + 2 dá valores exatos; índice = iz·n + ix', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, (x) => 0.5 * x + 2)], grade);
    for (let iz = 0; iz < 5; iz++) {
      for (let ix = 0; ix < 5; ix++) {
        expect(h[iz * 5 + ix]).toBeCloseTo(0.5 * (-2 + ix) + 2, 12);
      }
    }
  });

  it('altura depende de z, não de x (confere a ordem dos eixos)', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, (_x, z) => z + 10)], grade);
    expect(h[0 * 5 + 4]).toBeCloseTo(8, 12);
    expect(h[4 * 5 + 0]).toBeCloseTo(12, 12);
  });

  it('amostra fora de qualquer triângulo vale 0', () => {
    const h = rasterizarAlturas([plano(-0.5, 0.5, -0.5, 0.5, () => 7)], grade);
    expect(h[2 * 5 + 2]).toBe(7);
    expect(h[0]).toBe(0);
    expect(h[24]).toBe(0);
    expect(Array.from(h).filter((v) => v !== 0)).toHaveLength(1);
  });

  it('triângulos sobrepostos: fica o mais alto, em qualquer ordem', () => {
    const a = plano(-10, 10, -10, 10, () => 3);
    const b = plano(-10, 10, -10, 10, () => 8);
    expect(rasterizarAlturas([a, b], grade)[12]).toBe(8);
    expect(rasterizarAlturas([b, a], grade)[12]).toBe(8);
  });

  it('triângulo vertical é ignorado', () => {
    const v = new Float64Array([0, 0, 0, 0, 9, 0, 1, 5, 0]);
    const h = rasterizarAlturas([v], grade);
    expect(Array.from(h).every((x) => x === 0)).toBe(true);
  });

  it('amostra exatamente na aresta compartilhada é coberta', () => {
    // a diagonal passa pelas amostras (ix, iz) com ix = iz
    const h = rasterizarAlturas([plano(-2, 2, -2, 2, () => 4)], grade);
    expect(Array.from(h).every((x) => x === 4)).toBe(true);
  });
});

describe('desfocar', () => {
  it('campo constante não muda (borda replicada)', () => {
    const h = new Float64Array(81).fill(3.5);
    const d = desfocar(h, 9, 1.5);
    for (const v of d) expect(v).toBeCloseTo(3.5, 12);
  });

  it('impulso se espalha e conserva a soma longe da borda', () => {
    const n = 21;
    const h = new Float64Array(n * n);
    h[10 * n + 10] = 1;
    const d = desfocar(h, n, 1.5);
    expect(d[10 * n + 10]!).toBeLessThan(1);
    expect(d[10 * n + 11]!).toBeGreaterThan(0);
    expect(d[10 * n + 11]).toBeCloseTo(d[11 * n + 10]!, 14);
    expect(d.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
  });

  it('sigma 0 devolve cópia igual', () => {
    const h = new Float64Array([1, 2, 3, 4]);
    const d = desfocar(h, 2, 0);
    expect(Array.from(d)).toEqual([1, 2, 3, 4]);
    expect(d === h).toBe(false);
  });
});

describe('codificarUint16', () => {
  const decodificar = (b64: string): number[] => {
    const bytes = Buffer.from(b64, 'base64');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return Array.from({ length: bytes.byteLength / 2 }, (_, i) => dv.getUint16(i * 2, true));
  };

  it('ida e volta com erro ≤ metade da unidade', () => {
    const unidade = 0.01;
    const h = new Float64Array([0, 0.004, 0.006, 11.4321, 96.0049, 655.35]);
    const volta = decodificar(codificarUint16(h, unidade)).map((u) => u * unidade);
    expect(volta).toHaveLength(6);
    h.forEach((x, i) => expect(Math.abs(volta[i]! - x)).toBeLessThanOrEqual(unidade / 2 + 1e-12));
  });

  it('é little-endian', () => {
    expect(decodificar(codificarUint16(new Float64Array([258]), 1))).toEqual([258]);
    expect(Array.from(Buffer.from(codificarUint16(new Float64Array([258]), 1), 'base64'))).toEqual([2, 1]);
  });

  it('fora de [0, 65535] lança erro', () => {
    expect(() => codificarUint16(new Float64Array([655.36]), 0.01)).toThrow('fora');
    expect(() => codificarUint16(new Float64Array([-1]), 0.01)).toThrow('fora');
  });
});
```

`tests/pipeline/bb10.test.ts`:

```ts
// claude---(pipeline-estadio)
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { gerarAlturasBb10 } from '../../pipeline/alturas-bb10.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

const temAcervo = existsSync(ACERVO);

async function carregar(): Promise<AlturasGeradas> {
  const caminho = resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'estadios', 'bb10.alturas.gerado.ts'));
  return (await import(pathToFileURL(caminho).href)).default;
}

/** Altura (mm) por interpolação bilinear em (x, z) mm. */
function amostrador(d: AlturasGeradas): (x: number, z: number) => number {
  const b = Buffer.from(d.base64, 'base64');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const a = (ix: number, iz: number): number => dv.getUint16((iz * d.n + ix) * 2, true) * d.unidadeMm;
  return (x, z) => {
    const fx = (x - d.origemMm) / d.passoMm;
    const fz = (z - d.origemMm) / d.passoMm;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
    return a(ix, iz) * (1 - tx) * (1 - tz) + a(ix + 1, iz) * tx * (1 - tz) + a(ix, iz + 1) * (1 - tx) * tz + a(ix + 1, iz + 1) * tx * tz;
  };
}

const graus = (r: number, g: number): [number, number] => [r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)];
const angulos = Array.from({ length: 360 }, (_, i) => i);

describe.skipIf(!temAcervo)('estádio bb10 (acervo)', () => {
  it('metadados e tamanho do base64 batem com a grade', async () => {
    const d = await carregar();
    expect(d).toMatchObject({ id: 'bb10', n: 451, passoMm: 1, origemMm: -225, unidadeMm: 0.01, sigmaMm: 1.5 });
    expect(d.malhas).toHaveLength(7);
    expect(Buffer.from(d.base64, 'base64').byteLength).toBe(451 * 451 * 2);
  });

  it('arquivo data/estadios está em dia com o acervo', async () => {
    expect((await carregar()).base64 === gerarAlturasBb10().dados.base64).toBe(true);
  });

  it('centro a ~11,4 mm e plano em r < 80 mm', async () => {
    const h = amostrador(await carregar());
    expect(Math.abs(h(0, 0) - 11.4)).toBeLessThan(0.3);
    let min = Infinity, max = -Infinity;
    for (let r = 0; r < 80; r += 2) {
      for (const g of angulos) {
        const v = h(...graus(r, g));
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    expect(max - min).toBeLessThan(0.1);
  });

  it('borda da tigela (r 160–166): altura entre 35 e 47 mm no ponto mais baixo de cada raio', async () => {
    // A parede (~96 mm) começa em r ≈ 163; fora das saídas o máximo em r = 160–166 chega a ~85 mm.
    // O que fecha com 35–47 é o mínimo sobre os ângulos: a rampa das saídas, em ~36 mm (r = 160) a ~46 mm (r = 166).
    const h = amostrador(await carregar());
    for (const r of [160, 163, 166]) {
      const baixo = Math.min(...angulos.map((g) => h(...graus(r, g))));
      expect(baixo).toBeGreaterThan(35);
      expect(baixo).toBeLessThan(47);
    }
  });

  it('em r = 172 mm há exatamente 3 trechos baixos (saídas) e o resto é parede alta', async () => {
    const h = amostrador(await carregar());
    const v = angulos.map((g) => h(...graus(172, g)));
    const baixo = v.map((x) => x < 60);
    const trechos = baixo.filter((b, i) => b && !baixo[(i + 359) % 360]).length; // começos de trecho, circular
    expect(trechos).toBe(3);
    // parede: o resto ultrapassa 90 mm
    expect(Math.max(...v)).toBeGreaterThan(90);
    expect(Math.max(...v)).toBeLessThan(100);
    expect(Math.min(...v)).toBeGreaterThan(40);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/pipeline/estadio.test.ts tests/pipeline/bb10.test.ts`
Expected: FAIL — `pipeline/estadio.ts` não existe.

- [ ] **Step 3: Implementar**

`pipeline/estadio.ts`:

```ts
// claude---(pipeline-estadio)
// Mapa de altura do estádio: rasteriza triângulos numa grade, desfoca e codifica em Uint16.

export interface Grade {
  /** amostras por lado */
  readonly n: number;
  /** espaçamento, mm */
  readonly passo: number;
  /** x e z da amostra (0, 0), mm */
  readonly origem: number;
}

const TOL = 1e-9;

/** Maior y entre os triângulos que cobrem cada amostra (ix, iz); sem cobertura = 0. Índice iz·n + ix. */
export function rasterizarAlturas(malhas: Float64Array[], grade: Grade): Float64Array {
  const { n, passo, origem } = grade;
  const alt = new Float64Array(n * n).fill(-Infinity);
  const faixa = (a: number, b: number, c: number): [number, number] => [
    Math.max(0, Math.ceil((Math.min(a, b, c) - origem) / passo - TOL)),
    Math.min(n - 1, Math.floor((Math.max(a, b, c) - origem) / passo + TOL)),
  ];
  for (const tri of malhas) {
    for (let t = 0; t < tri.length; t += 9) {
      const x0 = tri[t]!, y0 = tri[t + 1]!, z0 = tri[t + 2]!;
      const x1 = tri[t + 3]!, y1 = tri[t + 4]!, z1 = tri[t + 5]!;
      const x2 = tri[t + 6]!, y2 = tri[t + 7]!, z2 = tri[t + 8]!;
      const den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2);
      if (Math.abs(den) < 1e-12) continue; // vertical na projeção xz
      const [ixA, ixB] = faixa(x0, x1, x2);
      const [izA, izB] = faixa(z0, z1, z2);
      for (let iz = izA; iz <= izB; iz++) {
        const z = origem + iz * passo;
        for (let ix = ixA; ix <= ixB; ix++) {
          const x = origem + ix * passo;
          const l0 = ((z1 - z2) * (x - x2) + (x2 - x1) * (z - z2)) / den;
          const l1 = ((z2 - z0) * (x - x2) + (x0 - x2) * (z - z2)) / den;
          const l2 = 1 - l0 - l1;
          if (l0 < -TOL || l1 < -TOL || l2 < -TOL) continue;
          const y = l0 * y0 + l1 * y1 + l2 * y2;
          if (y > alt[iz * n + ix]!) alt[iz * n + ix] = y;
        }
      }
    }
  }
  return alt.map((v) => (v === -Infinity ? 0 : v));
}

/** Passa 1D do filtro, ao longo de x (passo 1) ou z (passo n); borda replicada. */
function passada(src: Float64Array, n: number, nucleo: number[], porLinha: boolean): Float64Array {
  const r = (nucleo.length - 1) / 2;
  const out = new Float64Array(n * n);
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        const c = Math.min(n - 1, Math.max(0, b + k));
        s += nucleo[k + r]! * src[porLinha ? a * n + c : c * n + a]!;
      }
      out[porLinha ? a * n + b : b * n + a] = s;
    }
  }
  return out;
}

/** Gaussiano separável de raio 3σ (σ em células). Sempre devolve uma cópia. */
export function desfocar(alturas: Float64Array, n: number, sigmaCelulas: number): Float64Array {
  if (!(sigmaCelulas > 0)) return Float64Array.from(alturas);
  const r = Math.ceil(3 * sigmaCelulas);
  const pesos = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigmaCelulas ** 2)));
  const soma = pesos.reduce((s, p) => s + p, 0);
  const nucleo = pesos.map((p) => p / soma);
  return passada(passada(alturas, n, nucleo, true), n, nucleo, false);
}

/** round(h / unidade) em Uint16 little-endian, em base64. */
export function codificarUint16(alturas: Float64Array, unidade: number): string {
  const bytes = new Uint8Array(alturas.length * 2);
  const dv = new DataView(bytes.buffer);
  alturas.forEach((h, i) => {
    const u = Math.round(h / unidade);
    if (!(u >= 0 && u <= 65535)) throw new Error(`altura ${h} (índice ${i}) fora do intervalo do Uint16 com unidade ${unidade}`);
    dv.setUint16(2 * i, u, true);
  });
  return Buffer.from(bytes).toString('base64');
}
```

`pipeline/alturas-bb10.ts`:

```ts
// claude---(pipeline-estadio)
// Monta o mapa de altura do estádio bb10 a partir de dump-3ds/obj/stadium/bb_1/bb_1.obj.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj } from './malha.ts';
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

export const ORIGEM_BB10 = 'dump-3ds/obj/stadium/bb_1/bb_1.obj';
export const GRADE_BB10 = { n: 451, passo: 1, origem: -225 };
// mesh5 é decalque; mesh7–12 são marcadores
const INCLUIR = ['mesh0', 'mesh1', 'mesh2', 'mesh3', 'mesh4', 'mesh6', 'mesh13'];
const SIGMA_MM = 1.5;
const UNIDADE_MM = 0.01;

export function gerarAlturasBb10(): { dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array } {
  const todas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const malhas = todas.filter((m) => INCLUIR.includes(m.nome.split('_')[0]!));
  if (malhas.length !== INCLUIR.length) throw new Error(`esperava ${INCLUIR.length} malhas, achei ${malhas.length}`);
  const bruta = rasterizarAlturas(malhas.map((m) => m.triangulos), GRADE_BB10);
  const alturas = desfocar(bruta, GRADE_BB10.n, SIGMA_MM / GRADE_BB10.passo);
  const dados: AlturasGeradas = {
    id: 'bb10',
    origem: ORIGEM_BB10,
    n: GRADE_BB10.n,
    passoMm: GRADE_BB10.passo,
    origemMm: GRADE_BB10.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: malhas.map((m) => m.nome),
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
```

`pipeline/gerar-estadio.ts`:

```ts
// claude---(pipeline-estadio)
// uso: node pipeline/gerar-estadio.ts  → escreve data/estadios/bb10.alturas.gerado.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRADE_BB10 as G, gerarAlturasBb10 } from './alturas-bb10.ts';

const { dados, bruta, alturas } = gerarAlturasBb10();

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
mkdirSync(pasta, { recursive: true });
writeFileSync(
  join(pasta, 'bb10.alturas.gerado.ts'),
  `// gerado por pipeline/gerar-estadio.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(dados, null, 2)} satisfies AlturasGeradas;
`,
);

const h = (x: number, z: number): number => alturas[Math.round((z - G.origem) / G.passo) * G.n + Math.round((x - G.origem) / G.passo)]!;
let maxIdx = 0;
alturas.forEach((v, i) => {
  if (v > alturas[maxIdx]!) maxIdx = i;
});
const rMax = Math.hypot(G.origem + (maxIdx % G.n) * G.passo, G.origem + Math.floor(maxIdx / G.n) * G.passo);
console.log(`malhas: ${dados.malhas.join(', ')}`);
console.log(`altura no centro: ${h(0, 0).toFixed(2)} mm | máximo: ${alturas[maxIdx]!.toFixed(2)} mm em r = ${rMax.toFixed(1)} mm`);
console.log(`r=80: ${h(80, 0).toFixed(2)} mm | r=140: ${h(140, 0).toFixed(2)} mm | r=172 (eixo +x): ${h(172, 0).toFixed(2)} mm`);
console.log(`amostras sem cobertura: ${bruta.filter((v) => v === 0).length} de ${G.n ** 2} | base64: ${(dados.base64.length / 1024).toFixed(0)} KiB`);
```

- [ ] **Step 4: Gerar o mapa**

Run: `npm run pipeline:estadio`
Expected: cria `data/estadios/bb10.alturas.gerado.ts` (~530 KB) e imprime o resumo: centro ≈ 11,36 mm, parede ≈ 96,4 mm.

- [ ] **Step 5: Ver passar**

Run: `npx vitest run tests/pipeline/estadio.test.ts tests/pipeline/bb10.test.ts`
Expected: PASS — 18 testes (13 + 5). O teste do BB-10 confere centro plano, rampa e exatamente 3 saídas em r = 172 mm.

- [ ] **Step 6: Commit**

```bash
git add pipeline data/estadios/bb10.alturas.gerado.ts tests/pipeline
git commit -m "feat(pipeline): mapa de altura do BB-10 a partir do bb_1 do dump"
```

---

### Tarefa 5: content — autoria, esquemas e carregamento

A "linguagem" dos dados (`fonte`, `g`, `mm`, `faixa`…), os tipos, os esquemas zod e o `validarModulos`, que transforma módulos de `data/` em `Dados` com erros no formato `arquivo → campo: mensagem`. O formato de saída é o `BeySpec` (`src/sim/bey-spec.ts`, da Tarefa 1).

**Files:**
- Create: `src/content/autoria.ts`, `src/content/tipos.ts`, `src/content/esquemas.ts`, `src/content/carregar.ts`, `src/content/LEIA-ME.md`
- Test: `tests/content/fixtures.ts`, `tests/content/carregar.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/content/fixtures.ts` (conjunto mínimo de dados em memória):

```ts
// claude---(content-fixtures-teste)
// Conjunto mínimo válido em memória: cilindros analíticos no lugar das malhas reais.
import { bey, clearWheel, estadio, face, faixa, faixaGraus, faixaMm, fisica, fonte, g, metalWheel, mm, num, tip, track } from '../../src/content/autoria.ts';
import type { Geometria } from '../../src/content/formatos-gerados.ts';

const F = fonte('medicao', 'teste');

export interface Cilindro { id: string; raio: number; altura: number; yMin: number; gramas: number }
/** Cilindros em metros; yMin é a base no quadro da malha (arbitrário de propósito). */
export const CILINDROS = {
  tip: { id: 'g-tip', raio: 0.003, altura: 0.008, yMin: 0.002, gramas: 0.7 },
  track: { id: 'g-track', raio: 0.008, altura: 0.0105, yMin: -0.05, gramas: 1.1 },
  mw: { id: 'g-mw', raio: 0.023, altura: 0.006, yMin: 0, gramas: 30.4 },
  cw: { id: 'g-cw', raio: 0.021, altura: 0.002, yMin: 0.01, gramas: 2.9 },
  face: { id: 'g-face', raio: 0.005, altura: 0.003, yMin: 0, gramas: 1.0 },
} satisfies Record<string, Cilindro>;

export function geometriaCilindro(c: Cilindro): Geometria {
  const volume = Math.PI * c.raio ** 2 * c.altura;
  const lateral = (volume * (3 * c.raio ** 2 + c.altura ** 2)) / 12;
  return {
    id: c.id, origem: 'sintetico', volume,
    centro: { x: 0, y: c.yMin + c.altura / 2, z: 0 },
    inerciaPorDensidade: { xx: lateral, yy: (volume * c.raio ** 2) / 2, zz: lateral, xy: 0, yz: 0, xz: 0 },
    yMin: c.yMin, yMax: c.yMin + c.altura, raioMax: c.raio,
  };
}

/** Grade 3×3, passo 10 mm, origem −10 mm, unidade 0,5 mm; valores 0..8. */
export function base64Grade(): string {
  const bytes = new Uint8Array(18);
  const vista = new DataView(bytes.buffer);
  for (let i = 0; i < 9; i++) vista.setUint16(i * 2, i, true);
  return Buffer.from(bytes).toString('base64');
}

const mod = (valor: unknown) => ({ default: valor });

export function modulosMinimos(): Record<string, unknown> {
  const m: Record<string, unknown> = {};
  for (const c of Object.values(CILINDROS)) m[`/data/geometria/${c.id}.gerado.ts`] = mod(geometriaCilindro(c));
  const peca = (id: string, c: Cilindro) => ({ id, nome: id, massa: g(c.gramas, F), geometria: c.id });
  m['/data/parts/tips/lf.ts'] = mod(tip({
    ...peca('lf', CILINDROS.tip), forma: 'flat', raio: mm(3, F),
    atrito: faixa(0.1, 0.45, fonte('literatura', 'teste')), raioGiro: faixaMm(0.1, 0.5, fonte('estimativa', 'teste')),
  }));
  m['/data/parts/tracks/t1.ts'] = mod(track({ ...peca('t1', CILINDROS.track), altura: mm(10.5, F) }));
  m['/data/parts/metal-wheels/mw1.ts'] = mod(metalWheel(peca('mw1', CILINDROS.mw)));
  m['/data/parts/clear-wheels/cw1.ts'] = mod(clearWheel(peca('cw1', CILINDROS.cw)));
  m['/data/parts/faces/f1.ts'] = mod(face(peca('f1', CILINDROS.face)));
  m['/data/beys/b1.ts'] = mod(bey({
    id: 'b1', nome: 'B1', sentido: 'direita', alturaDaRoda: mm(15, F),
    pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' },
  }));
  m['/data/estadios/e1.ts'] = mod(estadio({ id: 'e1', nome: 'E1', alturas: 'e1', escala: num(1, F) }));
  m['/data/estadios/e1.alturas.gerado.ts'] = mod({
    id: 'e1', origem: 'sintetico', n: 3, passoMm: 10, origemMm: -10, unidadeMm: 0.5, sigmaMm: 0, malhas: ['x'],
    base64: base64Grade(),
  });
  const e = fonte('estimativa', 'teste');
  m['/data/fisica.ts'] = mod(fisica({
    arK1: faixa(1e-7, 1e-6, e), arK2: faixa(0, 2e-9, e), restituicao: faixa(0.1, 0.4, e),
    anguloTransicaoFlat: faixaGraus(1, 3, e), lancadorRpm: faixa(400, 600, e),
  }));
  return m;
}
```

`tests/content/carregar.test.ts`:

```ts
// claude---(content-teste-carregar)
import { describe, it, expect } from 'vitest';
import { faixa, fonte, mm } from '../../src/content/autoria.ts';
import { resolver, validarModulos } from '../../src/content/carregar.ts';
import { modulosMinimos } from './fixtures.ts';

const LF = '/data/parts/tips/lf.ts';
type Mod = { default: Record<string, unknown> };
const comTip = (campos: Record<string, unknown>) => {
  const m = modulosMinimos();
  m[LF] = { default: { ...(m[LF] as Mod).default, ...campos } };
  return validarModulos(m);
};

/** Erros de um arquivo (a queda da peça também derruba o bey, com erro próprio). */
const errosDe = (d: { erros: string[] }, arquivo: string) => d.erros.filter((e) => e.startsWith(arquivo + ' → '));

describe('validarModulos', () => {
  it('conjunto mínimo válido carrega sem erros', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    expect([d.tips.size, d.tracks.size, d.metalWheels.size, d.clearWheels.size, d.faces.size]).toEqual([1, 1, 1, 1, 1]);
    expect([d.beys.size, d.geometrias.size, d.estadios.size, d.alturas.size]).toEqual([1, 5, 1, 1]);
    expect(d.fisica).toBeTruthy();
    expect(d.tuning).toEqual({});
  });

  it('normaliza caminhos com ./, / e barras invertidas', () => {
    const d = validarModulos({
      './data/fisica.ts': modulosMinimos()['/data/fisica.ts'],
      'data\\tuning\\a.ts': { default: { x: 1 } },
      '/data/tuning/b.ts': { default: { y: 2 } },
    });
    expect(d.erros).toEqual([]);
    expect(d.fisica).toBeTruthy();
    expect(d.tuning).toEqual({ x: 1, y: 2 });
  });

  it('Medida sem fonte: erro no campo atrito.fonte e peça fora do mapa', () => {
    const d = comTip({ atrito: { si: 0.3 } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual([
      'data/parts/tips/lf.ts → atrito.fonte: Invalid input: expected object, received undefined',
    ]);
    expect(d.tips.size).toBe(0);
    expect(d.tracks.size).toBe(1);
    expect(d.beys.size).toBe(0);
    expect(d.erros).toHaveLength(2); // + o bey que usava a ponta
  });

  it('fonte estimativa em Medida é recusada', () => {
    const d = comTip({ raio: { si: 0.003, fonte: fonte('estimativa', 'chute') } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → raio.fonte.tipo: valor estimado precisa ser faixa(min, max)']);
  });

  it('faixa com min > max é recusada', () => {
    const d = comTip({ atrito: faixa(0.5, 0.1, fonte('literatura', 'x')) });
    const erros = errosDe(d, 'data/parts/tips/lf.ts');
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain('data/parts/tips/lf.ts → atrito.max: ');
  });

  it('campo desconhecido é recusado e o erro cita o campo', () => {
    expect(errosDe(comTip({ atrtio: 1 }), 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → atrtio: campo desconhecido']);
    const d = comTip({ raio: { si: 0.003, fonte: fonte('medicao', 'x'), extra: 1 } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → raio.extra: campo desconhecido']);
  });

  it('ref vazio e massa não positiva são recusados', () => {
    const d = comTip({ massa: { si: 0, fonte: fonte('fandom', '') } });
    expect(d.erros.some((e) => e.includes('massa.fonte.ref: '))).toBe(true);
    expect(d.erros.some((e) => e.includes('massa.si: '))).toBe(true);
  });

  it('id diferente do nome do arquivo', () => {
    const d = comTip({ id: 'outro' });
    const erros = errosDe(d, 'data/parts/tips/lf.ts');
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatch(/^data\/parts\/tips\/lf\.ts → id: /);
    expect(d.tips.size).toBe(0);
  });

  it('arquivo fora do lugar', () => {
    const m = modulosMinimos();
    m['/data/lixo.ts'] = { default: {} };
    m['/data/geometria/sem-sufixo.ts'] = { default: {} };
    const d = validarModulos(m);
    expect(d.erros).toHaveLength(2);
    expect(d.erros.every((e) => e.includes('arquivo fora do lugar'))).toBe(true);
    expect(d.erros[0]).toMatch(/^data\/(lixo|geometria\/sem-sufixo)\.ts → /);
  });

  it('módulo sem default', () => {
    const m = modulosMinimos();
    m[LF] = { naoDefault: 1 };
    expect(errosDe(validarModulos(m), 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → default: módulo sem export default']);
  });

  it('bey com peça inexistente sai do mapa e o erro aponta pecas.tip', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: { pecas: object } }).default;
    m['/data/beys/b1.ts'] = { default: { ...b, pecas: { ...b.pecas, tip: 'nao-existe' } } };
    const d = validarModulos(m);
    expect(d.beys.size).toBe(0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/beys\/b1\.ts → pecas\.tip: /);
  });

  it('peça com geometria inexistente sai do mapa; o bey cai junto', () => {
    const m = modulosMinimos();
    delete m['/data/geometria/g-mw.gerado.ts'];
    const d = validarModulos(m);
    expect(d.metalWheels.size).toBe(0);
    expect(d.beys.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/parts/metal-wheels/mw1.ts → geometria: '))).toBe(true);
    expect(d.erros.some((e) => e.startsWith('data/beys/b1.ts → pecas.metalWheel: '))).toBe(true);
  });

  it('estádio com alturas inexistentes sai do mapa', () => {
    const m = modulosMinimos();
    delete m['/data/estadios/e1.alturas.gerado.ts'];
    const d = validarModulos(m);
    expect(d.estadios.size).toBe(0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/estadios\/e1\.ts → alturas: /);
  });

  it('geometria e alturas com campo errado são recusadas', () => {
    const m = modulosMinimos();
    const geo = (m['/data/geometria/g-tip.gerado.ts'] as Mod).default;
    m['/data/geometria/g-tip.gerado.ts'] = { default: { ...geo, volume: 'x' } };
    const alt = (m['/data/estadios/e1.alturas.gerado.ts'] as Mod).default;
    m['/data/estadios/e1.alturas.gerado.ts'] = { default: { ...alt, base64: 'AAAA' } };
    const d = validarModulos(m);
    expect(d.erros.some((e) => e.startsWith('data/geometria/g-tip.gerado.ts → volume: '))).toBe(true);
    expect(d.erros.some((e) => e.startsWith('data/estadios/e1.alturas.gerado.ts → base64: '))).toBe(true);
  });
});

describe('resolver', () => {
  const f = fonte('medicao', 'x');
  it('Medida devolve si', () => {
    expect(resolver(mm(3, f), 'k', {})).toBeCloseTo(0.003, 12);
  });
  it('Faixa sem tuning devolve o ponto médio', () => {
    expect(resolver(faixa(0.2, 0.6, f), 'k', { outra: 9 })).toBeCloseTo(0.4, 12);
  });
  it('Faixa com tuning válido devolve o tuning', () => {
    expect(resolver(faixa(0.2, 0.6, f), 'k', { k: 0.5 })).toBe(0.5);
  });
  it('tuning fora da faixa lança', () => {
    expect(() => resolver(faixa(0.2, 0.6, f), 'k', { k: 0.7 })).toThrow("tuning 'k' = 0.7 fora da faixa [0.2, 0.6]");
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/content/carregar.test.ts`
Expected: FAIL — `src/content/autoria.ts` não existe.

- [ ] **Step 3: Implementar**

`src/content/autoria.ts`:

```ts
// claude---(content-autoria)
// A "linguagem" dos arquivos de dados: valores com fonte e construtores tipados.
// Folha do módulo: só importa tipos.
import type { Bey, ClearWheel, Estadio, Face, Fisica, MetalWheel, Tip, Track } from './tipos.ts';

export const TIPOS_FONTE = [
  'beywiki', 'fandom', 'worldbeyblade', 'dump-3ds', 'stl', 'literatura', 'wbo', 'medicao', 'estimativa',
] as const;
export type TipoFonte = (typeof TIPOS_FONTE)[number];

export interface Fonte { readonly tipo: TipoFonte; readonly ref: string; readonly nota?: string }
/** Valor único, em SI. */
export interface Medida { readonly si: number; readonly fonte: Fonte }
/** Intervalo plausível, em SI. Todo valor estimado precisa ser faixa. */
export interface Faixa { readonly min: number; readonly max: number; readonly fonte: Fonte }
export type Valor = Medida | Faixa;

export const fonte = (tipo: TipoFonte, ref: string, nota?: string): Fonte =>
  nota === undefined ? { tipo, ref } : { tipo, ref, nota };

const RAD_POR_GRAU = Math.PI / 180;
const RAD_S_POR_RPM = (2 * Math.PI) / 60;

export const g = (gramas: number, f: Fonte): Medida => ({ si: gramas / 1000, fonte: f });
export const mm = (milimetros: number, f: Fonte): Medida => ({ si: milimetros / 1000, fonte: f });
export const num = (x: number, f: Fonte): Medida => ({ si: x, fonte: f });

export const faixa = (min: number, max: number, f: Fonte): Faixa => ({ min, max, fonte: f });
export const faixaMm = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min / 1000, max / 1000, f);
export const faixaGraus = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min * RAD_POR_GRAU, max * RAD_POR_GRAU, f);
export const faixaRpm = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min * RAD_S_POR_RPM, max * RAD_S_POR_RPM, f);

// Identidade tipada: só dá autocomplete e erro de tipo ao autor.
export const tip = (x: Tip): Tip => x;
export const track = (x: Track): Track => x;
export const metalWheel = (x: MetalWheel): MetalWheel => x;
export const clearWheel = (x: ClearWheel): ClearWheel => x;
export const face = (x: Face): Face => x;
export const bey = (x: Bey): Bey => x;
export const estadio = (x: Estadio): Estadio => x;
export const fisica = (x: Fisica): Fisica => x;
```

`src/content/tipos.ts`:

```ts
// claude---(content-tipos)
// Tipos dos arquivos de dados: o que o autor escreve em data/. Valores em SI, com fonte.
import type { FormaPonta } from '../sim/bey-spec.ts';
import type { Medida, Valor } from './autoria.ts';

interface PecaBase {
  readonly id: string;
  readonly nome: string;
  readonly massa: Medida;
  /** id de data/geometria/<id>.gerado.ts */
  readonly geometria: string;
  /** modelo 3D de origem (opcional, só para o visual) */
  readonly modelo?: string;
}

export interface Tip extends PecaBase {
  readonly forma: FormaPonta;
  readonly raio: Valor;
  readonly atrito: Valor;
  readonly raioGiro: Valor;
  readonly solta?: boolean;
}
export interface Track extends PecaBase { readonly altura: Medida }
export type MetalWheel = PecaBase;
export type ClearWheel = PecaBase;
export type Face = PecaBase;

export interface Bey {
  readonly id: string;
  readonly nome: string;
  readonly sentido: 'direita' | 'esquerda';
  /** ids das peças */
  readonly pecas: {
    readonly face: string;
    readonly clearWheel: string;
    readonly metalWheel: string;
    readonly track: string;
    readonly tip: string;
  };
  /** altura da base da roda de metal acima do fundo da ponta */
  readonly alturaDaRoda: Valor;
}

export interface Estadio {
  readonly id: string;
  readonly nome: string;
  /** id de data/estadios/<id>.alturas.gerado.ts */
  readonly alturas: string;
  /** fator aplicado à grade (passo, origem e alturas), adimensional */
  readonly escala: Medida;
}

export interface Fisica {
  readonly arK1: Valor;
  readonly arK2: Valor;
  readonly restituicao: Valor;
  readonly anguloTransicaoFlat: Valor;
  readonly lancadorRpm: Valor;
}
```

`src/content/esquemas.ts`:

```ts
// claude---(content-esquemas)
// Esquemas zod dos dados. Cada um é amarrado ao tipo: o tsc acusa divergência.
import { z } from 'zod';
import { TIPOS_FONTE } from './autoria.ts';
import type { Faixa, Fonte, Medida, Valor } from './autoria.ts';
import type { AlturasGeradas, Geometria } from './formatos-gerados.ts';
import type { Bey, ClearWheel, Estadio, Face, Fisica, MetalWheel, Tip, Track } from './tipos.ts';

const texto = z.string().min(1);

export const esquemaFonte: z.ZodType<Fonte> = z.strictObject({
  tipo: z.enum(TIPOS_FONTE),
  ref: texto,
  nota: z.string().optional(),
});

export const esquemaMedida: z.ZodType<Medida> = z
  .strictObject({ si: z.number(), fonte: esquemaFonte })
  .refine((m) => m.fonte.tipo !== 'estimativa', {
    message: 'valor estimado precisa ser faixa(min, max)',
    path: ['fonte', 'tipo'],
  });

export const esquemaFaixa: z.ZodType<Faixa> = z
  .strictObject({ min: z.number(), max: z.number(), fonte: esquemaFonte })
  .refine((f) => f.min <= f.max, { message: 'min deve ser menor ou igual a max', path: ['max'] });

// Escolhe Medida ou Faixa pelas chaves e repassa os erros do esquema escolhido.
// (z.union perderia o caminho do campo e devolveria só "Invalid input".)
export const esquemaValor: z.ZodType<Valor> = z.unknown().transform((x, ctx) => {
  const ehFaixa = typeof x === 'object' && x !== null && ('min' in x || 'max' in x);
  const r = (ehFaixa ? esquemaFaixa : esquemaMedida).safeParse(x);
  if (r.success) return r.data;
  for (const erro of r.error.issues) ctx.addIssue({ ...erro });
  return z.NEVER;
});

const medidaPositiva = (nome: string) =>
  esquemaMedida.refine((m) => m.si > 0, { message: `${nome} deve ser > 0`, path: ['si'] });

const pecaBase = {
  id: texto,
  nome: texto,
  massa: medidaPositiva('massa'),
  geometria: texto,
  modelo: z.string().optional(),
};

export const esquemaTip: z.ZodType<Tip> = z.strictObject({
  ...pecaBase,
  forma: z.enum(['flat', 'borracha', 'bola', 'afiada']),
  raio: esquemaValor,
  atrito: esquemaValor,
  raioGiro: esquemaValor,
  solta: z.boolean().optional(),
});
export const esquemaTrack: z.ZodType<Track> = z.strictObject({ ...pecaBase, altura: medidaPositiva('altura') });
export const esquemaMetalWheel: z.ZodType<MetalWheel> = z.strictObject(pecaBase);
export const esquemaClearWheel: z.ZodType<ClearWheel> = z.strictObject(pecaBase);
export const esquemaFace: z.ZodType<Face> = z.strictObject(pecaBase);

export const esquemaBey: z.ZodType<Bey> = z.strictObject({
  id: texto,
  nome: texto,
  sentido: z.enum(['direita', 'esquerda']),
  pecas: z.strictObject({ face: texto, clearWheel: texto, metalWheel: texto, track: texto, tip: texto }),
  alturaDaRoda: esquemaValor,
});

export const esquemaEstadio: z.ZodType<Estadio> = z.strictObject({
  id: texto,
  nome: texto,
  alturas: texto,
  escala: medidaPositiva('escala'),
});

export const esquemaFisica: z.ZodType<Fisica> = z.strictObject({
  arK1: esquemaValor,
  arK2: esquemaValor,
  restituicao: esquemaValor,
  anguloTransicaoFlat: esquemaValor,
  lancadorRpm: esquemaValor,
});

export const esquemaTuning = z.record(z.string(), z.number());

// Formatos gerados pelo pipeline (leves: tipos e limites básicos).
const finito = z.number();
export const esquemaGeometria: z.ZodType<Geometria> = z
  .strictObject({
    id: texto,
    origem: texto,
    volume: z.number().positive(),
    centro: z.strictObject({ x: finito, y: finito, z: finito }),
    inerciaPorDensidade: z.strictObject({
      xx: finito, yy: finito, zz: finito, xy: finito, yz: finito, xz: finito,
    }),
    yMin: finito,
    yMax: finito,
    raioMax: z.number().nonnegative(),
  })
  .refine((g) => g.yMin <= g.yMax, { message: 'yMin deve ser menor ou igual a yMax', path: ['yMax'] });

/** Bytes de um base64, ou -1 se for inválido. */
function bytesDoBase64(b64: string): number {
  try { return atob(b64).length; } catch { return -1; }
}

export const esquemaAlturas: z.ZodType<AlturasGeradas> = z
  .strictObject({
    id: texto,
    origem: texto,
    n: z.number().int().positive(),
    passoMm: z.number().positive(),
    origemMm: finito,
    unidadeMm: z.number().positive(),
    sigmaMm: z.number().nonnegative(),
    malhas: z.array(texto),
    base64: texto,
  })
  .refine((a) => bytesDoBase64(a.base64) === a.n * a.n * 2, {
    message: 'base64 inválido ou com tamanho diferente de n·n·2 bytes',
    path: ['base64'],
  });
```

`src/content/carregar.ts`:

```ts
// claude---(content-carregar)
// Valida os módulos de data/ (já importados) e monta o conjunto de dados. Não toca em disco.
import type { z } from 'zod';
import type { AlturasGeradas, Geometria } from './formatos-gerados.ts';
import type { Valor } from './autoria.ts';
import * as esq from './esquemas.ts';
import type { Bey, ClearWheel, Estadio, Face, Fisica, MetalWheel, Tip, Track } from './tipos.ts';

export interface Dados {
  tips: Map<string, Tip>;
  tracks: Map<string, Track>;
  metalWheels: Map<string, MetalWheel>;
  clearWheels: Map<string, ClearWheel>;
  faces: Map<string, Face>;
  beys: Map<string, Bey>;
  geometrias: Map<string, Geometria>;
  estadios: Map<string, Estadio>;
  alturas: Map<string, AlturasGeradas>;
  fisica: Fisica | null;
  /** calibração: chave → valor em SI (vale para toda faixa com essa chave) */
  tuning: Record<string, number>;
  /** `arquivo → campo: mensagem` */
  erros: string[];
}

interface Achado<T> { arquivo: string; valor: T }
type Mapa<T> = Map<string, Achado<T>>;
interface Achados {
  tips: Mapa<Tip>; tracks: Mapa<Track>; metalWheels: Mapa<MetalWheel>; clearWheels: Mapa<ClearWheel>;
  faces: Mapa<Face>; beys: Mapa<Bey>; geometrias: Mapa<Geometria>; estadios: Mapa<Estadio>;
  alturas: Mapa<AlturasGeradas>;
}
type ChaveMapa = keyof Achados;

// Ordem importa: `.alturas.gerado.ts` precisa vir antes de `<id>.ts` em estadios/.
const ROTAS: { re: RegExp; destino: ChaveMapa | 'fisica' | 'tuning'; esquema: z.ZodType }[] = [
  { re: /^data\/parts\/faces\/([^/.]+)\.ts$/, destino: 'faces', esquema: esq.esquemaFace },
  { re: /^data\/parts\/clear-wheels\/([^/.]+)\.ts$/, destino: 'clearWheels', esquema: esq.esquemaClearWheel },
  { re: /^data\/parts\/metal-wheels\/([^/.]+)\.ts$/, destino: 'metalWheels', esquema: esq.esquemaMetalWheel },
  { re: /^data\/parts\/tracks\/([^/.]+)\.ts$/, destino: 'tracks', esquema: esq.esquemaTrack },
  { re: /^data\/parts\/tips\/([^/.]+)\.ts$/, destino: 'tips', esquema: esq.esquemaTip },
  { re: /^data\/beys\/([^/.]+)\.ts$/, destino: 'beys', esquema: esq.esquemaBey },
  { re: /^data\/geometria\/([^/.]+)\.gerado\.ts$/, destino: 'geometrias', esquema: esq.esquemaGeometria },
  { re: /^data\/estadios\/([^/.]+)\.alturas\.gerado\.ts$/, destino: 'alturas', esquema: esq.esquemaAlturas },
  { re: /^data\/estadios\/([^/.]+)\.ts$/, destino: 'estadios', esquema: esq.esquemaEstadio },
  { re: /^data\/fisica\.ts$/, destino: 'fisica', esquema: esq.esquemaFisica },
  { re: /^data\/tuning\/[^/]+\.ts$/, destino: 'tuning', esquema: esq.esquemaTuning },
];

const formatar = (arquivo: string, campo: string, mensagem: string) => `${arquivo} → ${campo}: ${mensagem}`;

function normalizar(caminho: string): string {
  return caminho.replace(/\\/g, '/').replace(/^(\.?\/)+/, '');
}

function errosDoZod(arquivo: string, erro: z.ZodError): string[] {
  return erro.issues.flatMap((i) => {
    const caminho = i.path.map(String);
    if (i.code === 'unrecognized_keys') {
      return i.keys.map((k) => formatar(arquivo, [...caminho, k].join('.'), 'campo desconhecido'));
    }
    return [formatar(arquivo, caminho.join('.') || '(raiz)', i.message)];
  });
}

/** Valor de um mapa de achados, sem os caminhos. */
function valores<T>(m: Mapa<T>): Map<string, T> {
  return new Map([...m].map(([id, a]) => [id, a.valor]));
}

export function validarModulos(modulos: Record<string, unknown>): Dados {
  const erros: string[] = [];
  const achados: Achados = {
    tips: new Map(), tracks: new Map(), metalWheels: new Map(), clearWheels: new Map(), faces: new Map(),
    beys: new Map(), geometrias: new Map(), estadios: new Map(), alturas: new Map(),
  };
  let fisica: Fisica | null = null;
  const tuning: Record<string, number> = {};

  for (const chave of Object.keys(modulos).sort()) {
    const arquivo = normalizar(chave);
    let id = '';
    const rota = ROTAS.find((r) => {
      const achou = r.re.exec(arquivo);
      id = achou?.[1] ?? '';
      return achou !== null;
    });
    if (!rota) { erros.push(formatar(arquivo, 'caminho', 'arquivo fora do lugar')); continue; }

    const mod = modulos[chave];
    if (typeof mod !== 'object' || mod === null || !('default' in mod)) {
      erros.push(formatar(arquivo, 'default', 'módulo sem export default'));
      continue;
    }
    const r = rota.esquema.safeParse(mod.default);
    if (!r.success) { erros.push(...errosDoZod(arquivo, r.error)); continue; }

    if (rota.destino === 'tuning') { Object.assign(tuning, r.data); continue; }
    if (rota.destino === 'fisica') { fisica = r.data as Fisica; continue; }
    const valor = r.data as { id: string };
    if (valor.id !== id) {
      erros.push(formatar(arquivo, 'id', `id '${valor.id}' diferente do nome do arquivo '${id}'`));
      continue;
    }
    (achados[rota.destino] as Mapa<unknown>).set(id, { arquivo, valor });
  }

  conferirReferencias(achados, erros);
  return {
    tips: valores(achados.tips), tracks: valores(achados.tracks), metalWheels: valores(achados.metalWheels),
    clearWheels: valores(achados.clearWheels), faces: valores(achados.faces), beys: valores(achados.beys),
    geometrias: valores(achados.geometrias), estadios: valores(achados.estadios), alturas: valores(achados.alturas),
    fisica, tuning, erros,
  };
}

/** Peça sem geometria, estádio sem alturas e bey sem peça saem do mapa, com erro. */
function conferirReferencias(a: Achados, erros: string[]): void {
  const partes: ChaveMapa[] = ['tips', 'tracks', 'metalWheels', 'clearWheels', 'faces'];
  for (const nome of partes) {
    for (const [id, { arquivo, valor }] of (a[nome] as Mapa<{ geometria: string }>)) {
      if (a.geometrias.has(valor.geometria)) continue;
      erros.push(formatar(arquivo, 'geometria', `geometria '${valor.geometria}' não existe`));
      a[nome].delete(id);
    }
  }
  for (const [id, { arquivo, valor }] of a.estadios) {
    if (a.alturas.has(valor.alturas)) continue;
    erros.push(formatar(arquivo, 'alturas', `alturas '${valor.alturas}' não existem`));
    a.estadios.delete(id);
  }
  const campos = [
    ['face', 'faces'], ['clearWheel', 'clearWheels'], ['metalWheel', 'metalWheels'], ['track', 'tracks'], ['tip', 'tips'],
  ] as const;
  for (const [id, { arquivo, valor }] of a.beys) {
    const quebradas = campos.filter(([campo, mapa]) => !a[mapa].has(valor.pecas[campo]));
    for (const [campo] of quebradas) {
      erros.push(formatar(arquivo, `pecas.${campo}`, `peça '${valor.pecas[campo]}' não existe`));
    }
    if (quebradas.length > 0) a.beys.delete(id);
  }
}

/**
 * Medida → si. Faixa → tuning[chave] se existir (precisa estar dentro dela), senão o ponto médio.
 * O tuning está em SI, como a faixa.
 */
export function resolver(valor: Valor, chave: string, tuning: Record<string, number>): number {
  if ('si' in valor) return valor.si;
  const t = tuning[chave];
  if (t === undefined) return (valor.min + valor.max) / 2;
  if (t < valor.min || t > valor.max) {
    throw new Error(`tuning '${chave}' = ${t} fora da faixa [${valor.min}, ${valor.max}]`);
  }
  return t;
}
```

`src/content/LEIA-ME.md`:

```markdown
# content
Lê `data/`, valida com zod (erro aponta `arquivo → campo`) e compila para o `BeySpec` do sim.
Depende de: `core`, tipos do `sim`, `zod`.
Estender: tipo de dado novo = tipo em `tipos.ts` + esquema em `esquemas.ts` + rota em `carregar.ts`.
No navegador os dados chegam por `import.meta.glob`; no Node, por `tools/node/carregar-dados.ts`.
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/content/carregar.test.ts`
Expected: PASS — 18 testes.

- [ ] **Step 5: Commit**

```bash
git add src/content tests/content
git commit -m "feat(content): autoria com fonte, esquemas zod e carregamento com erro arquivo → campo"
```

---

### Tarefa 6: dados do slice e carregadores

Os 4 beys e as 20 peças, com massa e fonte (Fandom/Beywiki), o estádio e a física (faixas). Mais os dois carregadores: Node (varre `data/`) e navegador (`import.meta.glob`).

**Files:**
- Create: `data/parts/tips/{rf,lf,wb,es}.ts`, `data/parts/tracks/{105,lw105,145,t125}.ts`, `data/parts/metal-wheels/{storm,meteo,rock,flame}.ts`, `data/parts/clear-wheels/{pegasus,l-drago-ii,leone,libra}.ts`, `data/parts/faces/{pegasus,l-drago,leone,libra}.ts`
- Create: `data/beys/{storm-pegasus-105rf,meteo-l-drago-lw105lf,rock-leone-145wb,flame-libra-t125es}.ts`, `data/estadios/bb10.ts`, `data/fisica.ts`, `data/tuning/LEIA-ME.md`, `data/LEIA-ME.md`
- Create: `src/tools/node/carregar-dados.ts`, `src/content/dados-navegador.ts`

- [ ] **Step 1: Pontas**

`data/parts/tips/rf.ts`:

```ts
// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'rf',
  nome: 'Performance Tip RF (Rubber Flat)',
  massa: g(0.8, fonte('fandom', 'Performance Tip RF (Rubber Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat', 'Beywiki também dá 0,8 g (Storm_Pegasis_105RF)')),
  geometria: 'bo-rf',
  forma: 'borracha',
  raio: mm(2.775, fonte('fandom', 'Performance Tip - Rubber Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat', 'metade da largura da ponta, 5,55 mm')),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.1, 0.5, fonte('estimativa', 'raio efetivo do atrito de giro')),
});
```

`data/parts/tips/lf.ts`:

```ts
// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'lf',
  nome: 'Performance Tip LF (Left Flat)',
  massa: g(0.7, fonte('fandom', 'Performance Tip LF (Left Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Flat')),
  geometria: 'bo-lf',
  forma: 'flat',
  raio: mm(3.0, fonte('dump-3ds', 'BO_LF', 'raio do fundo')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.1, 0.5, fonte('estimativa', 'raio efetivo do atrito de giro')),
});
```

`data/parts/tips/wb.ts`:

```ts
// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'wb',
  nome: 'Performance Tip WB (Wide Ball)',
  massa: g(0.6, fonte('fandom', 'Performance Tip WB (Wide Ball): https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball', 'Beywiki dá 0,7 g (Rock_Leone_145WB); usado o do Fandom')),
  geometria: 'bo-wb',
  forma: 'bola',
  raio: faixaMm(4.475, 4.72, fonte('fandom', 'Performance Tip - Wide Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball', 'raio de curvatura: 4,475 pela largura; 4,72 pelo perfil do dump')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.2, 1.0, fonte('estimativa', 'raio efetivo do atrito de giro')),
});
```

`data/parts/tips/es.ts`:

```ts
// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'es',
  nome: 'Performance Tip ES (Eternal Sharp)',
  massa: g(1.0, fonte('fandom', 'Performance Tip ES (Eternal Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Spike', 'Beywiki também dá 1,0 g (Flame_Libra_T125ES)')),
  geometria: 'bo-es',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump: r ≈ 0,7 mm no fundo')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.05, 0.3, fonte('estimativa', 'raio efetivo do atrito de giro')),
  solta: true,
});
```

- [ ] **Step 2: Tracks**

`data/parts/tracks/105.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: '105',
  nome: 'Spin Track 105',
  massa: g(1.1, fonte('fandom', 'Spin Track 105: https://beyblade.fandom.com/wiki/Spin_Track_-_105', 'Beywiki dá 1,0 g (Storm_Pegasis_105RF); usado o do Fandom')),
  geometria: 'tr-105',
  altura: mm(10.5, fonte('dump-3ds', 'TR_105', 'Fandom e Beywiki: Full Height 10,50 mm')),
});
```

`data/parts/tracks/lw105.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'lw105',
  nome: 'Spin Track Left Wing 105',
  massa: g(1.5, fonte('fandom', 'Spin Track Left Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Left_Wing_105')),
  geometria: 'tr-lw105',
  altura: mm(10.5, fonte('dump-3ds', 'TR_LW105', 'sem altura própria no medidas.json (10,5 vem da convenção do nome); conferir no dump')),
});
```

`data/parts/tracks/145.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: '145',
  nome: 'Spin Track 145',
  massa: g(1.4, fonte('fandom', 'Spin Track 145: https://beyblade.fandom.com/wiki/Spin_Track_-_145', 'Beywiki dá 1,47 g (Rock_Leone_145WB); usado o do Fandom')),
  geometria: 'tr-145',
  altura: mm(14.5, fonte('dump-3ds', 'TR_145', 'Fandom e Beywiki: Full Height 14,50 mm')),
});
```

`data/parts/tracks/t125.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 't125',
  nome: 'Spin Track Tornado 125',
  massa: g(1.7, fonte('fandom', 'Spin Track Tornado 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Tornado_125', 'Beywiki também dá 1,7 g (Flame_Libra_T125ES)')),
  geometria: 'tr-t125',
  altura: mm(12.5, fonte('dump-3ds', 'TR_T125', 'Beywiki: Full Height 12,50 mm')),
});
```

- [ ] **Step 3: Rodas de metal**

`data/parts/metal-wheels/storm.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'storm',
  nome: 'Fusion Wheel Storm',
  massa: g(30.4, fonte('fandom', 'Fusion Wheel - Storm: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm', 'Beywiki também dá 30,4 g (Storm_Pegasis_105RF)')),
  geometria: 'mw-storm',
});
```

`data/parts/metal-wheels/meteo.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'meteo',
  nome: 'Fusion Wheel Meteo',
  massa: g(28.3, fonte('fandom', 'Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo', 'só o Fandom lista (o Meteo não existe na Beywiki)')),
  geometria: 'mw-meteo',
});
```

`data/parts/metal-wheels/rock.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'rock',
  nome: 'Fusion Wheel Rock',
  massa: g(31.4, fonte('fandom', 'Fusion Wheel - Rock: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Rock', 'molde de 0 cilindros; com 3 e 6 cilindros são 32,6 e 32,7 g (Fandom e Beywiki)')),
  geometria: 'mw-rock',
});
```

`data/parts/metal-wheels/flame.ts`:

```ts
// claude---(dados-slice)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'flame',
  nome: 'Fusion Wheel Flame',
  massa: g(32.5, fonte('fandom', 'Fusion Wheel - Flame: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Flame', 'Beywiki também dá 32,5 g (Flame_Libra_T125ES)')),
  geometria: 'mw-flame',
});
```

- [ ] **Step 4: Clear wheels**

`data/parts/clear-wheels/pegasus.ts`:

```ts
// claude---(dados-slice)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'pegasus',
  nome: 'Energy Ring Pegasus I',
  massa: g(2.9, fonte('fandom', 'Energy Ring - Pegasus I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_I', 'Beywiki também dá 2,9 g (Storm_Pegasis_105RF)')),
  geometria: 'cw-pegasus',
  modelo: 'Energy Ring Pegasus II (substituto do Pegasus I, sem malha própria)',
});
```

`data/parts/clear-wheels/l-drago-ii.ts`:

```ts
// claude---(dados-slice)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'l-drago-ii',
  nome: 'Energy Ring L-Drago II',
  massa: g(6.0, fonte('fandom', 'Energy Ring - L-Drago II: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_II', 'só o Fandom lista; versão Absorb com borracha')),
  geometria: 'cw-l-drago-ii',
});
```

`data/parts/clear-wheels/leone.ts`:

```ts
// claude---(dados-slice)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'leone',
  nome: 'Energy Ring Leone I',
  massa: g(3.0, fonte('fandom', 'Energy Ring - Leone I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_I', 'Beywiki também dá 3,0 g (Rock_Leone_145WB)')),
  geometria: 'cw-leone',
});
```

`data/parts/clear-wheels/libra.ts`:

```ts
// claude---(dados-slice)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'libra',
  nome: 'Energy Ring Libra',
  massa: g(3.0, fonte('fandom', 'Energy Ring - Libra: https://beyblade.fandom.com/wiki/Energy_Ring_-_Libra', 'Beywiki dá 2,8 g (Flame_Libra_T125ES); usado o do Fandom')),
  geometria: 'cw-libra',
});
```

- [ ] **Step 5: Faces**

`data/parts/faces/pegasus.ts`:

```ts
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'pegasus',
  nome: 'Face Bolt Pegasus I',
  massa: g(1.0, fonte('fandom', 'Face Bolt Pegasus I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus_I')),
  geometria: 'fo-pegasus',
});
```

`data/parts/faces/l-drago.ts`:

```ts
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'l-drago',
  nome: 'Face Bolt L-Drago II',
  massa: g(1.0, fonte('fandom', 'Face Bolt L-Drago II: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_II')),
  geometria: 'fo-l-drago',
});
```

`data/parts/faces/leone.ts`:

```ts
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'leone',
  nome: 'Face Bolt Leone I',
  massa: g(1.0, fonte('fandom', 'Face Bolt Leone I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Leone_I')),
  geometria: 'fo-leone',
});
```

`data/parts/faces/libra.ts`:

```ts
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'libra',
  nome: 'Face Bolt Libra',
  massa: g(1.0, fonte('fandom', 'Face Bolt Libra: https://beyblade.fandom.com/wiki/Face_Bolt_-_Libra')),
  geometria: 'fo-libra',
});
```

- [ ] **Step 6: Beys, estádio, física e LEIA-MEs**

`data/beys/storm-pegasus-105rf.ts`:

```ts
// claude---(dados-slice)
import { bey, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasus-105rf',
  nome: 'Storm Pegasus 105RF',
  sentido: 'direita',
  pecas: { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm', track: '105', tip: 'rf' },
  alturaDaRoda: mm(15.0, fonte('stl', 'thingiverse 6543894 Storm_Pegasus.STL')),
});
```

`data/beys/meteo-l-drago-lw105lf.ts`:

```ts
// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf',
  nome: 'Meteo L-Drago LW105LF',
  sentido: 'esquerda',
  pecas: { face: 'l-drago', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(14.5, 15.5, fonte('estimativa', 'sem STL; igual ao Storm')),
});
```

`data/beys/rock-leone-145wb.ts`:

```ts
// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-leone-145wb',
  nome: 'Rock Leone 145WB',
  sentido: 'direita',
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'rock', track: '145', tip: 'wb' },
  alturaDaRoda: faixaMm(14.5, 17.0, fonte('stl', 'Rock_Leone.STL', 'dá 14,5; o 145 sugere ~17')),
});
```

`data/beys/flame-libra-t125es.ts`:

```ts
// claude---(dados-slice)
import { bey, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-libra-t125es',
  nome: 'Flame Libra T125ES',
  sentido: 'direita',
  pecas: { face: 'libra', clearWheel: 'libra', metalWheel: 'flame', track: 't125', tip: 'es' },
  alturaDaRoda: mm(18.0, fonte('stl', 'Flame_Libra.STL')),
});
```

`data/estadios/bb10.ts`:

```ts
// claude---(dados-slice)
import { estadio, fonte, num } from '../../src/content/autoria.ts';

export default estadio({
  id: 'bb10',
  nome: 'BB-10 Attack Type',
  alturas: 'bb10',
  escala: num(1.0, fonte('dump-3ds', 'bb_1', 'Beywiki diz 340 mm; tigela do dump = 330 mm; a conferir')),
});
```

`data/fisica.ts`:

```ts
// claude---(dados-slice)
import { faixa, faixaGraus, faixaRpm, fisica, fonte } from '../src/content/autoria.ts';

export default fisica({
  arK1: faixa(1e-7, 1e-6, fonte('estimativa', 'arrasto linear do ar; ordem de grandeza')),
  arK2: faixa(0, 2e-9, fonte('estimativa', 'arrasto quadrático do ar; ordem de grandeza')),
  restituicao: faixa(0.1, 0.4, fonte('estimativa', 'plástico e borracha contra a tigela')),
  anguloTransicaoFlat: faixaGraus(1, 3, fonte('estimativa', 'inclinação em que a flat apoia só na borda')),
  lancadorRpm: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex')),
});
```

`data/tuning/LEIA-ME.md`:

```markdown
<!-- claude---(dados-slice) -->
Calibração do bloco 1B: um .ts por assunto, com export default Record<string, number> em SI (chave de faixa -> valor).
Chaves: `<bey>.alturaDaRoda`, `tips.<id>.raio|atrito|raioGiro`, `fisica.arK1|arK2|restituicao|anguloTransicaoFlat`.
```

`data/LEIA-ME.md`:

```markdown
# data
Só dados: peças, beys, estádios e física. Todo número físico tem `fonte(...)`; o incerto é `faixa(min, max)`.
Depende de: só `src/content/autoria.ts` (os auxiliares `g`, `mm`, `faixa`…).
Estender: bey novo = 1 arquivo em `beys/`; peça nova = 1 arquivo em `parts/<tipo>/` + geometria do `pipeline/`.
Os `*.gerado.ts` saem do `pipeline/`: não editar à mão.
```

- [ ] **Step 7: Carregadores**

`src/tools/node/carregar-dados.ts`:

```ts
// claude---(content-carregar-dados-node)
// Carrega data/**/*.ts do disco (Node) e valida. No navegador, usar dados-navegador.ts.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validarModulos } from '../../content/carregar.ts';
import type { Dados } from '../../content/carregar.ts';

/** Raiz padrão: a do repositório (src/tools/node → três níveis acima). */
const RAIZ_PADRAO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

export async function carregarDadosNode(raiz: string = RAIZ_PADRAO): Promise<Dados> {
  const pasta = join(raiz, 'data');
  if (!existsSync(pasta)) throw new Error(`pasta data/ não encontrada em ${raiz}`);

  const modulos: Record<string, unknown> = {};
  const falhas: string[] = [];
  const relativos = readdirSync(pasta, { recursive: true, encoding: 'utf8' }).filter((p) => p.endsWith('.ts'));
  for (const relativo of relativos) {
    const chave = `data/${relativo.replace(/\\/g, '/')}`;
    try {
      modulos[chave] = await import(pathToFileURL(join(pasta, relativo)).href);
    } catch (e) {
      falhas.push(`${chave} → import: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const dados = validarModulos(modulos);
  dados.erros.push(...falhas);
  return dados;
}
```

`src/content/dados-navegador.ts`:

```ts
// claude---(content-dados-navegador)
// Carrega data/**/*.ts no navegador (Vite) e valida. No Node, usar tools/node/carregar-dados.ts.
import { validarModulos } from './carregar.ts';
import type { Dados } from './carregar.ts';

export function carregarDadosNavegador(): Dados {
  return validarModulos(import.meta.glob('/data/**/*.ts', { eager: true }));
}
```

- [ ] **Step 8: Conferir que tudo carrega sem erro**

Run: `node -e "import('./src/tools/node/carregar-dados.ts').then(async m => { const d = await m.carregarDadosNode(); console.log(d.erros.length, [...d.beys.keys()].join(',')) })"`
Expected: `0 flame-libra-t125es,meteo-l-drago-lw105lf,rock-leone-145wb,storm-pegasus-105rf` (a ordem pode variar)

Run: `npm run tipos`
Expected: sem erro.

- [ ] **Step 9: Commit**

```bash
git add data src/tools/node/carregar-dados.ts src/content/dados-navegador.ts
git commit -m "feat(dados): peças, beys, BB-10 e física do slice, com fonte em todo número"
```

---

### Tarefa 7: content — compilar o bey e o estádio

Empilha as 5 peças no quadro do bey (y = 0 no fundo da ponta): ponta com o fundo em 0; track com o topo na altura da roda; roda de metal com a base na altura da roda; clear wheel centrada no topo da roda; face com o topo no topo da clear wheel (a malha da face inclui o parafuso, que desce pelo centro). Cada peça é um sólido uniforme com a massa medida; o corpo é simetrizado em torno do eixo. O estádio decodifica o base64 com `atob` (funciona no Node e no navegador).

**Files:**
- Create: `src/content/compilar-bey.ts`, `src/content/compilar-estadio.ts`
- Test: `tests/content/compilar-bey.test.ts`, `tests/content/compilar-estadio.test.ts`, `tests/content/dados-reais.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/content/compilar-bey.test.ts`:

```ts
// claude---(content-teste-compilar-bey)
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { CILINDROS, modulosMinimos } from './fixtures.ts';

const carregar = (extra: Record<string, unknown> = {}): Dados => {
  const d = validarModulos({ ...modulosMinimos(), ...extra });
  expect(d.erros).toEqual([]);
  return d;
};

// Valores esperados à mão: cada cilindro empilhado a partir de hR = 15 mm.
const hR = 0.015;
const C = CILINDROS;
const pecas = [
  // centro vertical já no quadro do bey (y = 0 no fundo da ponta)
  { c: C.tip, yc: C.tip.altura / 2 },
  { c: C.track, yc: hR - C.track.altura / 2 },
  { c: C.mw, yc: hR + C.mw.altura / 2 },
  { c: C.cw, yc: hR + C.mw.altura }, // centro da cw no topo da roda
  { c: C.face, yc: hR + C.mw.altura + C.cw.altura / 2 - C.face.altura / 2 }, // topo da face no topo da cw
];
const massa = (c: { gramas: number }) => c.gramas / 1000;
const M = pecas.reduce((s, p) => s + massa(p.c), 0);
const L = pecas.reduce((s, p) => s + massa(p.c) * p.yc, 0) / M;
const I3 = pecas.reduce((s, p) => s + (massa(p.c) * p.c.raio ** 2) / 2, 0);
const I1 = pecas.reduce(
  (s, p) => s + (massa(p.c) * (3 * p.c.raio ** 2 + p.c.altura ** 2)) / 12 + massa(p.c) * (p.yc - L) ** 2, 0);

describe('compilarBey', () => {
  it('massa, l, I3 e I1 batem com eixos paralelos feitos à mão', () => {
    const s = compilarBey('b1', carregar());
    expect(s.massa).toBeCloseTo(M, 12);
    expect(s.l).toBeCloseTo(L, 12);
    expect(s.I3).toBeCloseTo(I3, 14);
    expect(s.I1).toBeCloseTo(I1, 14);
    expect(s.id).toBe('b1');
    expect(s.nome).toBe('B1');
    // o centro de massa fica entre o fundo da ponta e o topo da face
    expect(s.l).toBeGreaterThan(0.01);
    expect(s.l).toBeLessThan(0.0235);
  });

  it('roda, ponta, ar, restituição e sentido', () => {
    const s = compilarBey('b1', carregar());
    expect(s.roda.raio).toBeCloseTo(0.023, 12);
    expect(s.roda.alturaBase).toBeCloseTo(0.015, 12);
    expect(s.ponta.forma).toBe('flat');
    expect(s.ponta.raio).toBeCloseTo(0.003, 12);
    expect(s.ponta.atrito).toBeCloseTo(0.275, 12);
    expect(s.ponta.raioGiro).toBeCloseTo(0.0003, 12);
    expect(s.ponta.anguloTransicao).toBeCloseTo((2 * Math.PI) / 180, 12);
    expect(s.ponta.solta).toBe(false);
    expect(s.ar.k1).toBeCloseTo(5.5e-7, 15);
    expect(s.ar.k2).toBeCloseTo(1e-9, 15);
    expect(s.restituicao).toBeCloseTo(0.25, 12);
    expect(s.sentido).toBe(1);
  });

  it('bey esquerdo e ponta solta', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: object }).default;
    const t = (m['/data/parts/tips/lf.ts'] as { default: object }).default;
    const d = carregar({
      '/data/beys/b1.ts': { default: { ...b, sentido: 'esquerda' } },
      '/data/parts/tips/lf.ts': { default: { ...t, solta: true } },
    });
    const s = compilarBey('b1', d);
    expect(s.sentido).toBe(-1);
    expect(s.ponta.solta).toBe(true);
  });

  it('tuning da altura da roda desloca o empilhamento (faixa) e a roda', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: { alturaDaRoda: { fonte: object } } }).default;
    const faixaH = { min: 0.0145, max: 0.0155, fonte: b.alturaDaRoda.fonte };
    const base = { '/data/beys/b1.ts': { default: { ...b, alturaDaRoda: faixaH } } };
    const meio = compilarBey('b1', carregar(base));
    expect(meio.roda.alturaBase).toBeCloseTo(0.015, 12);
    const d = carregar(base);
    d.tuning['b1.alturaDaRoda'] = 0.0155;
    const alto = compilarBey('b1', d);
    expect(alto.roda.alturaBase).toBeCloseTo(0.0155, 12);
    expect(alto.l).toBeGreaterThan(meio.l);
    d.tuning['b1.alturaDaRoda'] = 0.02;
    expect(() => compilarBey('b1', d)).toThrow('fora da faixa');
  });

  it('erros claros: bey inexistente e física ausente', () => {
    expect(() => compilarBey('nao-existe', carregar())).toThrow("bey 'nao-existe'");
    const d = carregar();
    d.fisica = null;
    expect(() => compilarBey('b1', d)).toThrow('data/fisica.ts');
  });
});
```

`tests/content/compilar-estadio.test.ts`:

```ts
// claude---(content-teste-compilar-estadio)
import { describe, it, expect } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { base64Grade, modulosMinimos } from './fixtures.ts';

type Mod = { default: object };

describe('compilarEstadio', () => {
  it('decodifica a grade 3×3 em metros', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.n).toBe(3);
    expect(e.passo).toBeCloseTo(0.01, 12);
    expect(e.origem).toBeCloseTo(-0.01, 12);
    expect(e.alturas).toHaveLength(9);
    // valor i vale i × 0,5 mm
    for (let i = 0; i < 9; i++) expect(e.alturas[i]).toBeCloseTo(i * 0.0005, 12);
  });

  it('a escala vale para passo, origem e alturas', () => {
    const m = modulosMinimos();
    const est = (m['/data/estadios/e1.ts'] as Mod).default as { escala: object };
    m['/data/estadios/e1.ts'] = { default: { ...est, escala: { ...est.escala, si: 1.5 } } };
    const d = validarModulos(m);
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.passo).toBeCloseTo(0.015, 12);
    expect(e.origem).toBeCloseTo(-0.015, 12);
    expect(e.alturas[8]).toBeCloseTo(8 * 0.0005 * 1.5, 12);
    expect(base64Grade()).toHaveLength(24);
  });

  it('estádio inexistente lança', () => {
    const d = validarModulos(modulosMinimos());
    expect(() => compilarEstadio('x', d)).toThrow("estádio 'x'");
  });
});
```

`tests/content/dados-reais.test.ts`:

```ts
// claude---(content-teste-dados-reais)
// Roda só quando o pipeline já gerou as geometrias reais.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-storm.gerado.ts'));
const alturasProntas = existsSync(join(raiz, 'data', 'estadios', 'bb10.alturas.gerado.ts'));
const mm = (x: number) => x * 1000;

describe('dados reais do slice', () => {
  it.skipIf(!prontas)('carrega sem erros e os 4 beys compilam dentro das faixas físicas', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect([...dados.beys.keys()].sort()).toEqual(
      ['flame-libra-t125es', 'meteo-l-drago-lw105lf', 'rock-leone-145wb', 'storm-pegasus-105rf']);

    const linhas = ['bey | m g | I3 kg·m² | I1 kg·m² | l mm | raio mm | base mm'];
    const casos = [...dados.beys.values()].map((bey) => {
      const { face, clearWheel, metalWheel, track, tip } = bey.pecas;
      const somaPecas =
        dados.faces.get(face)!.massa.si + dados.clearWheels.get(clearWheel)!.massa.si +
        dados.metalWheels.get(metalWheel)!.massa.si + dados.tracks.get(track)!.massa.si +
        dados.tips.get(tip)!.massa.si;
      const spec = compilarBey(bey.id, dados);
      linhas.push([
        bey.id, (spec.massa * 1000).toFixed(2), spec.I3.toExponential(3), spec.I1.toExponential(3),
        mm(spec.l).toFixed(2), mm(spec.roda.raio).toFixed(2), mm(spec.roda.alturaBase).toFixed(2),
      ].join(' | '));
      return { spec, somaPecas };
    });
    console.log(linhas.join('\n'));
    for (const t of dados.tracks.values()) {
      const gm = dados.geometrias.get(t.geometria)!;
      console.log(`track ${t.id}: malha ${mm(gm.yMax - gm.yMin).toFixed(2)} mm, declarada ${mm(t.altura.si).toFixed(2)} mm`);
    }

    for (const { spec, somaPecas } of casos) {
      expect(Math.abs(spec.massa - somaPecas) * 1000).toBeLessThan(0.01);
      expect(spec.massa * 1000).toBeGreaterThan(34);
      expect(spec.massa * 1000).toBeLessThan(41);
      expect(spec.I3).toBeGreaterThan(6e-6);
      expect(spec.I3).toBeLessThan(1.5e-5);
      expect(spec.I1).toBeGreaterThan(3e-6);
      expect(spec.I1).toBeLessThan(1.2e-5);
      expect(mm(spec.l)).toBeGreaterThan(14);
      expect(mm(spec.l)).toBeLessThan(24); // altura da roda (até 18 mm) + centro da roda (~4 mm)
      expect(mm(spec.roda.raio)).toBeGreaterThan(20);
      expect(mm(spec.roda.raio)).toBeLessThan(26);
    }
  });

  it.skipIf(!prontas || !alturasProntas)('estádio BB-10 compila', async () => {
    const dados = await carregarDadosNode(raiz);
    const e = compilarEstadio('bb10', dados);
    expect(e.alturas).toHaveLength(e.n * e.n);
    const maior = e.alturas.reduce((a, b) => Math.max(a, b), 0);
    console.log(`bb10: n=${e.n}, passo=${(e.passo * 1000).toFixed(2)} mm, altura máx=${(maior * 1000).toFixed(1)} mm`);
    expect(maior).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/content`
Expected: FAIL — `src/content/compilar-bey.ts` e `compilar-estadio.ts` não existem (o `carregar.test.ts` continua passando).

- [ ] **Step 3: Implementar**

`src/content/compilar-bey.ts`:

```ts
// claude---(content-compilar-bey)
// Empilha as 5 peças de um bey no quadro do bey (y = 0 no fundo da ponta) e produz o BeySpec.
import type { BeySpec } from '../sim/bey-spec.ts';
import type { Medida } from './autoria.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';

interface Contribuicao { m: number; yc: number; I3: number; I1: number }

/**
 * Uma peça como sólido uniforme com a massa medida (a malha só dá a forma).
 * Simetriza em torno de Y: I3 = yy, I1 = (xx + zz)/2. Ignora os produtos de inércia e o
 * desvio horizontal do centroide (o bey é tratado como corpo de revolução).
 */
function contribuicao(massa: Medida, geo: Geometria, dy: number): Contribuicao {
  const m = massa.si;
  const densidade = m / geo.volume;
  const { xx, yy, zz } = geo.inerciaPorDensidade;
  return { m, yc: geo.centro.y + dy, I3: densidade * yy, I1: (densidade * (xx + zz)) / 2 };
}

export function compilarBey(id: string, dados: Dados): BeySpec {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');

  const peca = <T extends { geometria: string }>(mapa: Map<string, T>, pid: string): { p: T; geo: Geometria } => {
    const p = mapa.get(pid);
    if (!p) throw new Error(`bey '${id}': peça '${pid}' não existe`);
    const geo = dados.geometrias.get(p.geometria);
    if (!geo) throw new Error(`bey '${id}': geometria '${p.geometria}' não existe`);
    return { p, geo };
  };
  const tip = peca(dados.tips, bey.pecas.tip);
  const track = peca(dados.tracks, bey.pecas.track);
  const mw = peca(dados.metalWheels, bey.pecas.metalWheel);
  const cw = peca(dados.clearWheels, bey.pecas.clearWheel);
  const face = peca(dados.faces, bey.pecas.face);

  const tuning = dados.tuning;
  const hR = resolver(bey.alturaDaRoda, `${bey.id}.alturaDaRoda`, tuning);
  const mwTopo = hR + (mw.geo.yMax - mw.geo.yMin);
  const cwTopo = mwTopo + (cw.geo.yMax - cw.geo.yMin) / 2;
  const partes = [
    contribuicao(tip.p.massa, tip.geo, -tip.geo.yMin), // fundo em 0
    contribuicao(track.p.massa, track.geo, hR - track.geo.yMax), // topo em hR
    contribuicao(mw.p.massa, mw.geo, hR - mw.geo.yMin), // base em hR
    contribuicao(cw.p.massa, cw.geo, mwTopo - (cw.geo.yMin + cw.geo.yMax) / 2), // centrada no topo da roda
    contribuicao(face.p.massa, face.geo, cwTopo - face.geo.yMax), // topo no topo da clear wheel (o parafuso desce pelo centro)
  ];

  const massa = partes.reduce((s, c) => s + c.m, 0);
  const l = partes.reduce((s, c) => s + c.m * c.yc, 0) / massa;
  const I3 = partes.reduce((s, c) => s + c.I3, 0);
  const I1 = partes.reduce((s, c) => s + c.I1 + c.m * (c.yc - l) ** 2, 0);

  const t = tip.p;
  const chaveTip = (campo: string) => `tips.${t.id}.${campo}`;
  return {
    id: bey.id,
    nome: bey.nome,
    sentido: bey.sentido === 'direita' ? 1 : -1,
    massa, I1, I3, l,
    ponta: {
      forma: t.forma,
      raio: resolver(t.raio, chaveTip('raio'), tuning),
      atrito: resolver(t.atrito, chaveTip('atrito'), tuning),
      raioGiro: resolver(t.raioGiro, chaveTip('raioGiro'), tuning),
      anguloTransicao: resolver(fisica.anguloTransicaoFlat, 'fisica.anguloTransicaoFlat', tuning),
      solta: t.solta ?? false,
    },
    roda: { raio: mw.geo.raioMax, alturaBase: hR },
    ar: { k1: resolver(fisica.arK1, 'fisica.arK1', tuning), k2: resolver(fisica.arK2, 'fisica.arK2', tuning) },
    restituicao: resolver(fisica.restituicao, 'fisica.restituicao', tuning),
  };
}
```

`src/content/compilar-estadio.ts`:

```ts
// claude---(content-compilar-estadio)
// Decodifica a grade de alturas de um estádio para metros, com a escala do estádio aplicada.
import type { Dados } from './carregar.ts';

export interface EstadioCompilado {
  n: number;
  /** m */
  passo: number;
  /** coordenada x e z da amostra (0, 0), m */
  origem: number;
  /** n·n alturas em m; índice = iz·n + ix */
  alturas: Float64Array;
}

export function compilarEstadio(id: string, dados: Dados): EstadioCompilado {
  const estadio = dados.estadios.get(id);
  if (!estadio) throw new Error(`estádio '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const grade = dados.alturas.get(estadio.alturas);
  if (!grade) throw new Error(`estádio '${id}': alturas '${estadio.alturas}' não existem`);

  const k = estadio.escala.si / 1000; // mm → m, com a escala
  const texto = atob(grade.base64);
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
  const vista = new DataView(bytes.buffer);

  const alturas = new Float64Array(grade.n * grade.n);
  for (let i = 0; i < alturas.length; i++) alturas[i] = vista.getUint16(i * 2, true) * grade.unidadeMm * k;
  return { n: grade.n, passo: grade.passoMm * k, origem: grade.origemMm * k, alturas };
}
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/content`
Expected: PASS — 4 arquivos, 28 testes. Na validação, o Storm Pegasus 105RF compilou para 36,2 g, I3 1,124e-5 kg·m², I1 6,05e-6 kg·m², l 18,69 mm.

- [ ] **Step 5: Commit**

```bash
git add src/content tests/content
git commit -m "feat(content): compila o bey (empilhamento, massa e inércia) e o estádio"
```

---

### Tarefa 8: sim — chão (plano e mapa de altura)

**Files:**
- Create: `src/sim/chao.ts`, `src/sim/chao-grade.ts`, `src/sim/LEIA-ME.md`
- Test: `tests/sim/chao.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/sim/chao.test.ts`:

```ts
// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarChaoGrade, FORA_DA_GRADE } from '../../src/sim/chao-grade.ts';

/** Grade 21×21, passo 1 cm, amostrando o plano y = 0,5x + 0,2z + 0,01. */
function gradeDoPlano() {
  const n = 21, passo = 0.01, origem = -0.1;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) alturas[iz * n + ix] = 0.5 * (origem + ix * passo) + 0.2 * (origem + iz * passo) + 0.01;
  }
  return criarChaoGrade({ n, passo, origem, alturas });
}

describe('chão', () => {
  it('plano: altura constante e normal para cima', () => {
    const c = criarChaoPlano(0.02);
    expect(c.altura(1, -3)).toBe(0.02);
    expect(c.normal(1, -3)).toEqual({ x: 0, y: 1, z: 0 });
  });

  it('grade de um plano reproduz a altura entre as amostras (bilinear é exata em plano)', () => {
    const g = gradeDoPlano();
    for (const [x, z] of [[0.0123, -0.0456], [-0.0999, 0.0999], [0.05, 0.05]] as const) {
      expect(g.altura(x, z)).toBeCloseTo(0.5 * x + 0.2 * z + 0.01, 12);
    }
  });

  it('grade de um plano dá a normal do plano por dentro', () => {
    const g = gradeDoPlano();
    const esperado = criarChaoInclinado(0.5, 0.2).normal(0, 0);
    const n = g.normal(0.031, -0.017);
    expect(n.x).toBeCloseTo(esperado.x, 12);
    expect(n.y).toBeCloseTo(esperado.y, 12);
    expect(n.z).toBeCloseTo(esperado.z, 12);
  });

  it('fora da grade o chão some (1 m abaixo) e a normal é para cima', () => {
    const g = gradeDoPlano();
    expect(g.altura(0.2, 0)).toBe(FORA_DA_GRADE);
    expect(g.normal(0, -0.5)).toEqual({ x: 0, y: 1, z: 0 });
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/sim/chao.test.ts`
Expected: FAIL — `src/sim/chao.ts` não existe.

- [ ] **Step 3: Implementar**

`src/sim/chao.ts`:

```ts
// claude---(sim-chao)
// O chão que a ponta toca: altura e normal em cada (x, z). Plano ou grade (mapa de altura).

import { v, UP } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';

export interface Chao {
  /** altura do chão em (x, z), m */
  altura(x: number, z: number): number;
  /** normal unitária do chão em (x, z) */
  normal(x: number, z: number): Vec3;
}

/** Plano horizontal em y = altura. */
export function criarChaoPlano(altura = 0): Chao {
  return { altura: () => altura, normal: () => UP };
}

/** Plano inclinado y = a·x + b·z + c (usado nos testes). */
export function criarChaoInclinado(a: number, b: number, c = 0): Chao {
  const l = Math.sqrt(a * a + 1 + b * b);
  const n = v(-a / l, 1 / l, -b / l);
  return { altura: (x, z) => a * x + b * z + c, normal: () => n };
}
```

`src/sim/chao-grade.ts`:

```ts
// claude---(sim-chao)
// Chão a partir de uma grade de alturas: altura bilinear; normal bilinear dos gradientes dos nós
// (diferença central), que é contínua entre células. Fora da grade o chão está 1 m abaixo.

import { v, norm, UP } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Chao } from './chao.ts';

export interface Grade {
  /** amostras por lado; índice = iz·n + ix */
  readonly n: number;
  /** espaçamento, m */
  readonly passo: number;
  /** x e z da amostra (0, 0), m */
  readonly origem: number;
  /** alturas, m */
  readonly alturas: Float64Array;
}

export const FORA_DA_GRADE = -1;

export function criarChaoGrade(g: Grade): Chao {
  const { n, passo, origem, alturas } = g;
  const gx = new Float64Array(n * n);
  const gz = new Float64Array(n * n);
  const h = (ix: number, iz: number): number =>
    alturas[Math.min(n - 1, Math.max(0, iz)) * n + Math.min(n - 1, Math.max(0, ix))] as number;
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      gx[iz * n + ix] = (h(ix + 1, iz) - h(ix - 1, iz)) / (2 * passo);
      gz[iz * n + ix] = (h(ix, iz + 1) - h(ix, iz - 1)) / (2 * passo);
    }
  }

  // Célula e pesos bilineares de (x, z); null fora da grade.
  function celula(x: number, z: number): { i: number; fx: number; fz: number } | null {
    const u = (x - origem) / passo;
    const w = (z - origem) / passo;
    if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return null;
    const ix = Math.min(n - 2, Math.floor(u));
    const iz = Math.min(n - 2, Math.floor(w));
    return { i: iz * n + ix, fx: u - ix, fz: w - iz };
  }
  function bilinear(a: Float64Array, c: { i: number; fx: number; fz: number }): number {
    const a00 = a[c.i] as number, a10 = a[c.i + 1] as number;
    const a01 = a[c.i + n] as number, a11 = a[c.i + n + 1] as number;
    return (a00 * (1 - c.fx) + a10 * c.fx) * (1 - c.fz) + (a01 * (1 - c.fx) + a11 * c.fx) * c.fz;
  }

  return {
    altura(x, z) {
      const c = celula(x, z);
      return c ? bilinear(alturas, c) : FORA_DA_GRADE;
    },
    normal(x, z): Vec3 {
      const c = celula(x, z);
      return c ? norm(v(-bilinear(gx, c), 1, -bilinear(gz, c))) : UP;
    },
  };
}
```

`src/sim/LEIA-ME.md`:

```markdown
# sim
Física do bey: corpo rígido a 2 kHz, contato da ponta com o chão, rotação livre exata. Emite fatos.
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece o `BeySpec`.
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Estender: ponta nova em `tips/`; contato novo num arquivo próprio chamado pelo `mundo.ts`.
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/sim/chao.test.ts`
Expected: PASS — 4 testes.

- [ ] **Step 5: Commit**

```bash
git add src/sim tests/sim
git commit -m "feat(sim): chão plano e por mapa de altura (normal contínua entre células)"
```

---

### Tarefa 9: sim — corpo rígido e rotação livre exata (portão analítico 1)

O estado guarda `L` (momento angular em torno do centro de massa, no mundo). Sem torque, a rotação de um corpo simétrico tem solução fechada: `q(t+dt) = rot(L̂, |L|·dt/I1) · q(t) · rot_corpo(Y, L3·(1/I3 − 1/I1)·dt)`. O portão confere conservação de |L| e de energia e a precessão no quadro do corpo, `(I3 − I1)/I1 · ω3`.

**Files:**
- Create: `src/sim/corpo.ts`, `src/sim/fluxo-livre.ts`
- Test: `tests/sim/apoio.ts`, `tests/sim/fluxo-livre.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/sim/apoio.ts` (bey sintético dos testes analíticos):

```ts
// claude---(testes-sim)
// Bey sintético para os testes analíticos: números redondos, sem ar, sem atrito de giro.

import type { BeySpec, PontaSpec } from '../../src/sim/bey-spec.ts';

export function specTeste(sobre: Partial<Omit<BeySpec, 'ponta'>> & { ponta?: Partial<PontaSpec> } = {}): BeySpec {
  const { ponta, ...resto } = sobre;
  return {
    id: 'teste',
    nome: 'Teste',
    sentido: 1,
    massa: 0.04,
    I1: 6e-6,
    I3: 1e-5,
    l: 0.02,
    roda: { raio: 0.022, alturaBase: 0.015 },
    ar: { k1: 0, k2: 0 },
    restituicao: 0,
    ...resto,
    ponta: {
      forma: 'afiada',
      raio: 0.0005,
      atrito: 1,
      raioGiro: 0,
      anguloTransicao: (2 * Math.PI) / 180,
      solta: false,
      ...ponta,
    },
  };
}

/** Lançamento parado no lugar: só giro e inclinação. */
export const lancamentoParado = (omega: number, inclinacao = 0) => ({
  x: 0, z: 0, inclinacao, direcao: 0, velocidade: 0, omega, alturaQueda: 0,
});
```

`tests/sim/fluxo-livre.test.ts`:

```ts
// claude---(testes-sim)
// Portão analítico 1: corpo livre simétrico, sem gravidade nem chão.
import { describe, it, expect } from 'vitest';
import { v, dot, len, norm } from '../../src/core/vec3.ts';
import { fromAxisAngle, rotate, conj } from '../../src/core/quat.ts';
import { criarCorpo, energiaCinetica, inercia, omega, eixo } from '../../src/sim/corpo.ts';
import { fluxoLivre } from '../../src/sim/fluxo-livre.ts';
import { specTeste } from './apoio.ts';

const DT = 1 / 2000; // o passo do mundo (src/sim/mundo.ts)

function corpoBamboleando() {
  const c = criarCorpo(specTeste());
  c.q = fromAxisAngle(norm(v(1, 0, 0.3)), 0.2);
  // giro forte no eixo + uma componente transversal (bamboleio)
  c.L = inercia(c, add3(rotateY(c, -600), rotate(c.q, v(40, 0, 0))));
  return c;
}
const rotateY = (c: ReturnType<typeof criarCorpo>, w: number) => rotate(c.q, v(0, w, 0));
const add3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => v(a.x + b.x, a.y + b.y, a.z + b.z);

describe('rotação livre exata', () => {
  it('conserva |L| e a energia por 2 s', () => {
    const c = corpoBamboleando();
    const L0 = len(c.L), E0 = energiaCinetica(c);
    for (let i = 0; i < 4000; i++) c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    expect(Math.abs(len(c.L) - L0) / L0).toBeLessThan(1e-12);
    expect(Math.abs(energiaCinetica(c) - E0) / E0).toBeLessThan(1e-10);
  });

  it('no quadro do corpo, ω gira em torno do eixo a (I3 − I1)/I1 · ω3', () => {
    const c = corpoBamboleando();
    const { I1, I3 } = c.spec;
    const wc0 = rotate(conj(c.q), omega(c));
    const esperado = ((I3 - I1) / I1) * wc0.y; // rad/s, com sinal
    let angulo = 0;
    let anterior = Math.atan2(wc0.z, wc0.x);
    const passos = 200;
    for (let i = 0; i < passos; i++) {
      c.q = fluxoLivre(c.q, c.L, I1, I3, DT);
      const wc = rotate(conj(c.q), omega(c));
      const a = Math.atan2(wc.z, wc.x);
      let d = a - anterior;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      angulo += d;
      anterior = a;
    }
    // Euler (eixo Y): ω̇x = Ω·ωz e ω̇z = −Ω·ωx, com Ω = esperado; logo atan2(z, x) anda −Ω·t
    expect(Math.abs(angulo / (passos * DT) / -esperado - 1)).toBeLessThan(1e-9);
  });

  it('o eixo do corpo faz um cone em torno de L com ângulo constante', () => {
    const c = corpoBamboleando();
    const Lh = norm(c.L);
    const cos0 = dot(eixo(c), Lh);
    for (let i = 0; i < 1000; i++) c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    expect(dot(eixo(c), Lh)).toBeCloseTo(cos0, 12);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/sim/fluxo-livre.test.ts`
Expected: FAIL — `src/sim/corpo.ts` não existe.

- [ ] **Step 3: Implementar**

`src/sim/corpo.ts`:

```ts
// claude---(sim-corpo)
// Estado de um bey como corpo rígido e as contas de inércia no quadro do mundo.
// O estado guarda o momento angular L (em torno do centro de massa); o ω sai dele.
// Guardar L deixa o voo livre exato (L não muda sem torque) e o impulso simples (ΔL = r × J).

import { v, add, scale, cross, dot } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import type { Quat } from '../core/quat.ts';
import type { BeySpec } from './bey-spec.ts';

export interface Contato {
  readonly ponto: Vec3;
  readonly normal: Vec3;
  /** força normal média no passo, N */
  readonly N: number;
}

export interface Corpo {
  readonly spec: BeySpec;
  /** centro de massa, m */
  p: Vec3;
  /** velocidade do centro de massa, m/s */
  v: Vec3;
  /** orientação corpo → mundo; o eixo de simetria é +Y do corpo */
  q: Quat;
  /** momento angular em torno do centro de massa, quadro do mundo, kg·m²/s */
  L: Vec3;
  /** lançado e ainda girando */
  ativo: boolean;
  /** último contato da ponta (telemetria e visão de depuração) */
  contato: Contato | null;
}

export function criarCorpo(spec: BeySpec): Corpo {
  return { spec, p: v(0, 0, 0), v: v(0, 0, 0), q: { x: 0, y: 0, z: 0, w: 1 }, L: v(0, 0, 0), ativo: false, contato: null };
}

/** Eixo de simetria do corpo no mundo. */
export const eixo = (c: Corpo): Vec3 => rotate(c.q, v(0, 1, 0));

/** Aplica no vetor do mundo a diagonal (dx, dy, dx) do quadro do corpo. */
function diagonalNoMundo(c: Corpo, a: Vec3, dx: number, dy: number): Vec3 {
  const b = rotate(conj(c.q), a);
  return rotate(c.q, v(b.x * dx, b.y * dy, b.z * dx));
}

/** I⁻¹·a no quadro do mundo. */
export const inversaInercia = (c: Corpo, a: Vec3): Vec3 => diagonalNoMundo(c, a, 1 / c.spec.I1, 1 / c.spec.I3);

/** I·a no quadro do mundo. */
export const inercia = (c: Corpo, a: Vec3): Vec3 => diagonalNoMundo(c, a, c.spec.I1, c.spec.I3);

/** Velocidade angular no mundo, rad/s. */
export const omega = (c: Corpo): Vec3 => inversaInercia(c, c.L);

/** Velocidade do ponto do corpo que está em p + r. */
export const velocidadeNoPonto = (c: Corpo, r: Vec3): Vec3 => add(c.v, cross(omega(c), r));

/** Impulso J aplicado no ponto p + r. */
export function aplicarImpulso(c: Corpo, r: Vec3, J: Vec3): void {
  c.v = add(c.v, scale(J, 1 / c.spec.massa));
  c.L = add(c.L, cross(r, J));
}

/** Giro em torno do próprio eixo, rad/s, com sinal (+ = anti-horário visto de cima com o eixo em pé). */
export const giro = (c: Corpo): number => dot(omega(c), eixo(c));

/** Energia cinética, J. */
export const energiaCinetica = (c: Corpo): number =>
  0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(omega(c), c.L);
```

`src/sim/fluxo-livre.ts`:

```ts
// claude---(sim-integrador)
// Rotação livre EXATA de um corpo simétrico (I1 = I2) durante dt, sem torque.
// Com L fixo no mundo, ω = (|L|/I1)·L̂ + L3·(1/I3 − 1/I1)·ê3, e a orientação é
//   q(t+dt) = rot(L̂, |L|·dt/I1) · q(t) · rot_corpo(Y, L3·(1/I3 − 1/I1)·dt).
// Por que não um passo implícito (Euler para trás): a 2 kHz, o bamboleio de um bey a ~5.000 rpm
// gira ~0,2 rad por passo e o Euler implícito o amorteceria em ~20 ms, o que é falso.
// Aqui |L| e a energia de rotação se conservam até o arredondamento.

import { v, dot, len, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { fromAxisAngle, mul, normalize, rotate } from '../core/quat.ts';
import type { Quat } from '../core/quat.ts';

const Y = v(0, 1, 0);

export function fluxoLivre(q: Quat, L: Vec3, I1: number, I3: number, dt: number): Quat {
  const modL = len(L);
  if (modL === 0) return q;
  const L3 = dot(L, rotate(q, Y));
  const noMundo = fromAxisAngle(scale(L, 1 / modL), (modL / I1) * dt);
  const noCorpo = fromAxisAngle(Y, L3 * (1 / I3 - 1 / I1) * dt);
  return normalize(mul(mul(noMundo, q), noCorpo));
}
```

- [ ] **Step 4: Ver passar (portão 1)**

Run: `npx vitest run tests/sim/fluxo-livre.test.ts`
Expected: PASS — 3 testes (|L| conservado a 1e-12, energia a 1e-10, precessão no quadro do corpo a 1e-9). Se falhar, **pare e relate**.

- [ ] **Step 5: Commit**

```bash
git add src/sim tests/sim
git commit -m "feat(sim): corpo rígido com momento angular e rotação livre exata"
```

---

### Tarefa 10: sim — pontas (bola/afiada e flat/borracha)

**Files:**
- Create: `src/sim/tips/tipo.ts`, `src/sim/tips/bola.ts`, `src/sim/tips/disco.ts`, `src/sim/tips/index.ts`, `src/sim/tips/LEIA-ME.md`
- Test: `tests/sim/pontas.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/sim/pontas.test.ts`:

```ts
// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { v, len, sub, dot } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;

function corpoEm(forma: 'bola' | 'flat', alturaFundo: number, inclinacaoX = 0) {
  const c = criarCorpo(specTeste({ ponta: { forma, raio: forma === 'bola' ? 0.004 : 0.003, raioGiro: 0.0002 } }));
  // girar +Y em torno de +Z inclina o eixo para −x: u = (−sen θ, cos θ, 0); fundo da ponta em (0, alturaFundo, 0)
  c.q = fromAxisAngle(v(0, 0, 1), inclinacaoX);
  const l = c.spec.l;
  c.p = v(-l * Math.sin(inclinacaoX), alturaFundo + l * Math.cos(inclinacaoX), 0);
  return c;
}

describe('ponta bola', () => {
  it('em pé: toca logo abaixo, com a penetração certa', () => {
    const c = corpoEm('bola', -0.0001);
    const k = MODELOS.bola.contato(c, criarChaoPlano());
    expect(k).not.toBeNull();
    expect(k!.profundidade).toBeCloseTo(0.0001, 12);
    expect(k!.ponto.x).toBeCloseTo(0, 12);
    expect(k!.ponto.y).toBeCloseTo(-0.0001, 12);
  });
  it('acima do chão não toca', () => {
    expect(MODELOS.bola.contato(corpoEm('bola', 0.001), criarChaoPlano())).toBeNull();
  });
  it('inclinada 20°: o apoio sai do eixo e fica sob o centro da esfera', () => {
    const c = corpoEm('bola', 0, 20 * grau);
    const k = MODELOS.bola.contato(c, criarChaoPlano())!;
    // o centro da esfera fica em fundo + R·u, então o apoio anda R·sen(20°) para −x
    expect(k.ponto.x).toBeCloseTo(-0.004 * Math.sin(20 * grau), 12);
    expect(k.profundidade).toBeCloseTo(0.004 - 0.004 * Math.cos(20 * grau), 12);
  });
});

describe('ponta flat', () => {
  it('em pé: apoia o disco inteiro (centro, atrito de giro (2/3)·a)', () => {
    const c = corpoEm('flat', -0.0001);
    const k = MODELOS.flat.contato(c, criarChaoPlano())!;
    expect(k.ponto.x).toBeCloseTo(0, 12);
    expect(k.raioGiro).toBeCloseTo((2 / 3) * 0.003, 12);
    expect(k.profundidade).toBeCloseTo(0.0001, 12);
  });
  it('inclinada 10°: apoia na borda, a 3 mm do eixo, com o atrito de borda', () => {
    const c = corpoEm('flat', 0, 10 * grau);
    const centro = v(0, 0, 0);
    const k = MODELOS.flat.contato(c, criarChaoPlano(0.001))!;
    expect(len(sub(k.ponto, centro))).toBeCloseTo(0.003, 9);
    expect(k.raioGiro).toBeCloseTo(0.0002, 12);
    expect(k.ponto.y).toBeLessThan(centro.y);
  });
  it('em pé numa rampa de 30°: apoia na borda do lado de cima', () => {
    const c = corpoEm('flat', 0);
    const chao = criarChaoInclinado(Math.tan(30 * grau), 0, 0.0005); // sobe para +x
    const k = MODELOS.flat.contato(c, chao)!;
    expect(k.ponto.x).toBeCloseTo(0.003, 9);
    expect(dot(k.normal, v(1, 0, 0))).toBeLessThan(0);
    expect(k.profundidade).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/sim/pontas.test.ts`
Expected: FAIL — `src/sim/tips/index.ts` não existe.

- [ ] **Step 3: Implementar**

`src/sim/tips/tipo.ts`:

```ts
// claude---(sim-pontas)
// Interface de toda ponta: dado o corpo e o chão, onde ela toca (ou null se não toca).

import type { Vec3 } from '../../core/vec3.ts';
import type { Chao } from '../chao.ts';
import type { Corpo } from '../corpo.ts';

export interface ContatoPonta {
  /** ponto de aplicação do impulso, mundo */
  readonly ponto: Vec3;
  /** normal do chão, apontando para cima */
  readonly normal: Vec3;
  /** penetração ao longo da normal (> 0), m */
  readonly profundidade: number;
  /** raio efetivo do atrito de giro neste apoio (torque máx = μ·N·raioGiro), m */
  readonly raioGiro: number;
}

export interface TipModel {
  contato(c: Corpo, chao: Chao): ContatoPonta | null;
}
```

`src/sim/tips/bola.ts`:

```ts
// claude---(sim-pontas)
// Ponta esférica de raio R com o fundo no fundo da ponta: bola (WB, B) e afiada (S, ES) com R pequeno.
// O chão é tratado como plano local no centro da esfera.

import { v, add, sub, scale } from '../../core/vec3.ts';
import { rotate } from '../../core/quat.ts';
import type { TipModel } from './tipo.ts';

export const bola: TipModel = {
  contato(c, chao) {
    const { raio: R, raioGiro } = c.spec.ponta;
    const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
    const n = chao.normal(centro.x, centro.z);
    const distancia = (centro.y - chao.altura(centro.x, centro.z)) * n.y;
    const profundidade = R - distancia;
    if (profundidade <= 0) return null;
    return { ponto: sub(centro, scale(n, R)), normal: n, profundidade, raioGiro };
  },
};
```

`src/sim/tips/disco.ts`:

```ts
// claude---(sim-pontas)
// Ponta plana: disco de raio a no fundo da ponta, perpendicular ao eixo (F, RF, LF).
// Em pé sobre o chão, apoia o disco inteiro: o ponto é o centro e o atrito de giro é o do disco
// cheio, (2/3)·a. Inclinado além do ângulo de transição, apoia na borda: o ponto vai para a borda
// do lado mais baixo e o atrito de giro cai para o raioGiro de borda. É a borda fora do eixo que,
// com o giro, empurra o bey e gera a trajetória em flor. Entre os dois, mistura linear.

import { v, add, sub, scale, dot, len } from '../../core/vec3.ts';
import type { TipModel } from './tipo.ts';
import { eixo } from '../corpo.ts';

export const disco: TipModel = {
  contato(c, chao) {
    const { raio: a, raioGiro, anguloTransicao } = c.spec.ponta;
    const u = eixo(c);
    const centro = sub(c.p, scale(u, c.spec.l));
    const n = chao.normal(centro.x, centro.z);
    const lateral = sub(n, scale(u, dot(n, u)));
    const s = len(lateral); // seno da inclinação do eixo em relação à normal
    const paraBorda = s > 1e-12 ? scale(lateral, -a / s) : scale(lateral, 0);
    const noChao = v(centro.x, chao.altura(centro.x, centro.z), centro.z);
    const profundidade = -dot(sub(add(centro, paraBorda), noChao), n);
    if (profundidade <= 0) return null;
    const t = Math.min(1, s / Math.sin(anguloTransicao));
    return {
      ponto: add(centro, scale(paraBorda, t)),
      normal: n,
      profundidade,
      raioGiro: (2 / 3) * a * (1 - t) + raioGiro * t,
    };
  },
};
```

`src/sim/tips/index.ts`:

```ts
// claude---(sim-pontas)
// Uma ponta por forma. Forma nova: arquivo novo nesta pasta + 1 linha aqui + teste.
// O tipo Record<FormaPonta, …> faz o tsc acusar a forma que ficou sem modelo.

import type { FormaPonta } from '../bey-spec.ts';
import type { TipModel } from './tipo.ts';
import { bola } from './bola.ts';
import { disco } from './disco.ts';

export const MODELOS: Record<FormaPonta, TipModel> = {
  flat: disco,
  borracha: disco, // por enquanto a borracha muda só os números (atrito alto); a deformação vem depois
  bola,
  afiada: bola,
};
```

`src/sim/tips/LEIA-ME.md`:

```markdown
# sim/tips
Um `TipModel` por forma de ponta: diz onde a ponta toca o chão (ponto, normal, penetração, atrito de giro).
Depende de: `core`, `sim/corpo`, `sim/chao`.
Estender: arquivo novo aqui + 1 linha em `index.ts` (o tsc acusa forma sem modelo) + teste em `tests/sim/pontas.test.ts`.
O atrito e a restituição vêm do `BeySpec`; o modelo só cuida da geometria do apoio.
```

- [ ] **Step 4: Ver passar**

Run: `npx vitest run tests/sim/pontas.test.ts`
Expected: PASS — 6 testes.

- [ ] **Step 5: Commit**

```bash
git add src/sim/tips tests/sim/pontas.test.ts
git commit -m "feat(sim): pontas bola/afiada e flat/borracha (apoio no disco ou na borda)"
```

---

### Tarefa 11: sim — contato, comandos e mundo (portão analítico 2)

Impulsos sequenciais no contato ponta × chão (normal com Baumgarte, atrito de Coulomb em disco, atrito de giro), a fila de comandos, os fatos e o passo fixo de 2 kHz. Ordem do passo: gravidade → contato → arrasto do ar → posição → rotação livre exata → parada.

**Files:**
- Create: `src/sim/contato-chao.ts`, `src/sim/comandos.ts`, `src/sim/mundo.ts`
- Test: `tests/sim/contato.test.ts`, `tests/sim/mundo.test.ts`

- [ ] **Step 1: Escrever os testes**

`tests/sim/contato.test.ts`:

```ts
// claude---(testes-sim)
// Portão analítico 2: a força normal sai dos impulsos e, parado em pé, vale m·g.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste, lancamentoParado } from './apoio.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';

function rodarEmPe(spec: BeySpec, segundos: number) {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(600) });
  const N: number[] = [];
  const w: number[] = [];
  const c = m.corpos[0]!;
  for (let i = 0; i < segundos / DT; i++) {
    passo(m);
    N.push(c.contato ? c.contato.N : 0);
    w.push(giro(c));
  }
  return { N, w, c };
}
const media = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

describe('força normal', () => {
  it('pião em pé na ponta afiada: N médio = m·g (±1%) nos últimos 100 ms', () => {
    const spec = specTeste();
    const { N } = rodarEmPe(spec, 1);
    const mg = spec.massa * GRAVIDADE;
    expect(Math.abs(media(N.slice(-200)) / mg - 1)).toBeLessThan(0.01);
  });

  it('o mesmo na ponta flat', () => {
    const spec = specTeste({ ponta: { forma: 'flat', raio: 0.003 } });
    const { N } = rodarEmPe(spec, 1);
    expect(Math.abs(media(N.slice(-200)) / (spec.massa * GRAVIDADE) - 1)).toBeLessThan(0.01);
  });

  it('flat em pé perde giro a μ·N·(2/3)·a / I3 (±2%)', () => {
    const spec = specTeste({ ponta: { forma: 'flat', raio: 0.003, atrito: 0.3 } });
    const { w } = rodarEmPe(spec, 1);
    const esperado = (0.3 * spec.massa * GRAVIDADE * (2 / 3) * 0.003) / spec.I3; // rad/s²
    const medido = (Math.abs(w[999]!) - Math.abs(w[1999]!)) / (1000 * DT);
    expect(Math.abs(medido / esperado - 1)).toBeLessThan(0.02);
  });

  it('o bey fica em cima do chão (penetração ≤ 0,05 mm) e não quica', () => {
    const { c } = rodarEmPe(specTeste({ ponta: { forma: 'bola', raio: 0.004 } }), 0.5);
    const fundo = c.p.y - c.spec.l;
    expect(fundo).toBeGreaterThan(-0.00005);
    expect(Math.abs(c.v.y)).toBeLessThan(1e-3);
  });
});
```

`tests/sim/mundo.test.ts`:

```ts
// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro, eixo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;

function rodar(segundos: number, semente = 1, inclinacao = 5 * grau) {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ponta: { forma: 'flat', raio: 0.003, atrito: 0.4, raioGiro: 0.0003 } })], semente });
  enfileirar(m, { tick: 10, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(500, inclinacao), velocidade: 0.3, alturaQueda: 0.005 } });
  const fatos: Fato[] = [];
  for (let i = 0; i < segundos / DT; i++) fatos.push(...passo(m));
  return { m, fatos };
}

describe('mundo', () => {
  it('o lançamento entra pela fila no tick marcado e vira fato', () => {
    const { m, fatos } = rodar(0.01);
    expect(fatos[0]).toEqual({ tick: 10, tipo: 'lancou', corpo: 0 });
    expect(m.corpos[0]!.ativo).toBe(true);
  });

  it('giro direito: ω aponta para baixo do eixo (horário visto de cima)', () => {
    const { m } = rodar(0.01);
    const c = m.corpos[0]!;
    expect(giro(c)).toBeLessThan(0);
    expect(eixo(c).y).toBeGreaterThan(0.99);
  });

  it('em queda livre, antes de tocar, cai com a gravidade', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(500), alturaQueda: 0.1 } });
    passo(m);
    const y0 = m.corpos[0]!.p.y;
    for (let i = 0; i < 100; i++) passo(m);
    // Euler semi-implícito (v primeiro, depois p): em n passos, Δy = −g·dt²·(n(n+1)/2 + n)
    const n = 100;
    expect(m.corpos[0]!.p.y - y0).toBeCloseTo(-GRAVIDADE * DT * DT * (n * (n + 1) / 2 + n), 12);
  });

  it('não aceita comando para um tick que já passou nem para corpo inexistente', () => {
    const { m } = rodar(0.01);
    expect(() => enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(1) })).toThrow('já está');
    expect(() => enfileirar(m, { tick: 99, tipo: 'lancar', corpo: 5, params: lancamentoParado(1) })).toThrow('não existe');
  });

  it('perdendo giro para o ar, cai abaixo do giro crítico e tomba', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ar: { k1: 5e-6, k2: 0 } })], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(150, 3 * grau) });
    const fatos: Fato[] = [];
    for (let i = 0; i < 5 / DT; i++) {
      fatos.push(...passo(m));
      if (!m.corpos[0]!.ativo) break;
    }
    expect(fatos.at(-1)).toMatchObject({ tipo: 'parou', corpo: 0, motivo: 'tombou' });
  });

  it('lançado quase sem giro, para no primeiro tick por falta de giro', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(1) });
    expect(passo(m)).toEqual([
      { tick: 0, tipo: 'lancou', corpo: 0 },
      { tick: 0, tipo: 'parou', corpo: 0, motivo: 'sem-giro' },
    ]);
  });

  it('determinismo: mesma semente e mesmos comandos dão o mesmo hash', () => {
    expect(hashMundo(rodar(1, 7).m)).toBe(hashMundo(rodar(1, 7).m));
    expect(hashMundo(rodar(1, 7).m)).not.toBe(hashMundo(rodar(1, 8).m));
  });
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/sim/contato.test.ts tests/sim/mundo.test.ts`
Expected: FAIL — `src/sim/mundo.ts` não existe.

- [ ] **Step 3: Implementar**

`src/sim/contato-chao.ts`:

```ts
// claude---(sim-contato)
// Impulsos sequenciais no contato ponta × chão (estilo Box2D/Catto), num ponto só:
//  - normal: impede a penetração; restituição acima de 5 cm/s; corrige a penetração aos poucos
//    (Baumgarte, β = 0,2, folga de 0,02 mm);
//  - atrito: Coulomb em disco, |jt| ≤ μ·jn;
//  - atrito de giro: torque em torno da normal, |js| ≤ μ·jn·raioGiro.
// Os impulsos são acumulados e limitados em ITERACOES passadas. A força normal sai do impulso
// (N = jn/dt); nunca é m·g.

import { add, sub, scale, dot, cross, len, baseTangente } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { aplicarImpulso, inversaInercia, omega, velocidadeNoPonto } from './corpo.ts';
import type { ContatoPonta } from './tips/tipo.ts';

const ITERACOES = 4;
const BETA = 0.2;
const FOLGA = 0.00002;
const LIMIAR_QUIQUE = 0.05;

/** Resolve o contato e devolve a força normal média no passo, N. */
export function resolverContatoChao(c: Corpo, k: ContatoPonta, dt: number): number {
  const { massa, restituicao } = c.spec;
  const mu = c.spec.ponta.atrito;
  const n = k.normal;
  const r = sub(k.ponto, c.p);
  const [t1, t2] = baseTangente(n);
  const massaEfetiva = (d: Vec3): number => 1 / (1 / massa + dot(d, cross(inversaInercia(c, cross(r, d)), r)));
  const mn = massaEfetiva(n), m1 = massaEfetiva(t1), m2 = massaEfetiva(t2);
  const mGiro = 1 / dot(n, inversaInercia(c, n));

  const vn0 = dot(velocidadeNoPonto(c, r), n);
  const quique = vn0 < -LIMIAR_QUIQUE ? -restituicao * vn0 : 0;
  const alvo = Math.max(quique, (BETA / dt) * Math.max(0, k.profundidade - FOLGA));

  let jn = 0, j1 = 0, j2 = 0, js = 0;
  for (let it = 0; it < ITERACOES; it++) {
    const novoJn = Math.max(0, jn + mn * (alvo - dot(velocidadeNoPonto(c, r), n)));
    aplicarImpulso(c, r, scale(n, novoJn - jn));
    jn = novoJn;

    const vc = velocidadeNoPonto(c, r);
    let a1 = j1 - m1 * dot(vc, t1);
    let a2 = j2 - m2 * dot(vc, t2);
    const modulo = Math.sqrt(a1 * a1 + a2 * a2);
    if (modulo > mu * jn) {
      a1 *= (mu * jn) / modulo;
      a2 *= (mu * jn) / modulo;
    }
    aplicarImpulso(c, r, add(scale(t1, a1 - j1), scale(t2, a2 - j2)));
    j1 = a1;
    j2 = a2;

    const limite = mu * jn * k.raioGiro;
    const novoJs = Math.max(-limite, Math.min(limite, js - mGiro * dot(omega(c), n)));
    c.L = add(c.L, scale(n, novoJs - js));
    js = novoJs;
  }
  return jn / dt;
}

/** Arrasto do ar no giro: L ← L·(1 − dt·(k1 + k2·|ω|)/I3), sem passar de zero. */
export function aplicarArrasto(c: Corpo, dt: number): void {
  const { k1, k2 } = c.spec.ar;
  if (k1 === 0 && k2 === 0) return;
  const f = 1 - (dt * (k1 + k2 * len(omega(c)))) / c.spec.I3;
  c.L = scale(c.L, Math.max(0, f));
}
```

`src/sim/comandos.ts`:

```ts
// claude---(sim-comandos)
// Tudo que entra no sim de fora passa por aqui, com o tick em que vale. A fila vai para o replay.
// E tudo que o sim relata para fora é um fato; quem pontua é o game.

export interface LaunchParams {
  /** posição do lançamento, m */
  readonly x: number;
  readonly z: number;
  /** inclinação do eixo em relação à vertical, rad (0 = em pé) */
  readonly inclinacao: number;
  /** direção horizontal, rad (0 = +x, π/2 = +z); o eixo inclina para esse lado */
  readonly direcao: number;
  /** velocidade horizontal na direção, m/s */
  readonly velocidade: number;
  /** giro, rad/s (positivo; o sentido vem do bey) */
  readonly omega: number;
  /** altura do fundo da ponta acima do chão no lançamento, m */
  readonly alturaQueda: number;
}

export interface ComandoLancar {
  readonly tick: number;
  readonly tipo: 'lancar';
  /** índice do corpo no mundo */
  readonly corpo: number;
  readonly params: LaunchParams;
}

export type Comando = ComandoLancar;

export type MotivoParada = 'sem-giro' | 'tombou';

export type Fato =
  | { readonly tick: number; readonly tipo: 'lancou'; readonly corpo: number }
  | { readonly tick: number; readonly tipo: 'parou'; readonly corpo: number; readonly motivo: MotivoParada };
```

`src/sim/mundo.ts`:

```ts
// claude---(sim-mundo)
// O mundo da simulação e o passo fixo de 2 kHz. Ordem do passo, para cada corpo ativo:
// gravidade → contato da ponta (impulsos) → arrasto do ar → posição → rotação livre exata → parada.

import { v, add, sub, scale, dot, len, UP } from '../core/vec3.ts';
import { fromTo, rotate } from '../core/quat.ts';
import { criarPrng } from '../core/prng.ts';
import type { Prng } from '../core/prng.ts';
import { hashNumeros } from '../core/hash.ts';
import type { BeySpec } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Comando, Fato, LaunchParams } from './comandos.ts';
import { criarCorpo, eixo, giro, inercia } from './corpo.ts';
import type { Corpo } from './corpo.ts';
import { aplicarArrasto, resolverContatoChao } from './contato-chao.ts';
import { fluxoLivre } from './fluxo-livre.ts';
import { MODELOS } from './tips/index.ts';

export const DT = 1 / 2000;
export const GRAVIDADE = 9.81;
/** abaixo disso (rad/s) o bey é dado como parado */
export const GIRO_MINIMO = 5;

export interface Mundo {
  tick: number;
  readonly corpos: Corpo[];
  readonly chao: Chao;
  readonly fila: Comando[];
  readonly prng: Prng;
}

export function criarMundo(opcoes: { chao: Chao; beys: readonly BeySpec[]; semente: number }): Mundo {
  return { tick: 0, corpos: opcoes.beys.map(criarCorpo), chao: opcoes.chao, fila: [], prng: criarPrng(opcoes.semente) };
}

export function enfileirar(m: Mundo, c: Comando): void {
  if (c.tick < m.tick) throw new Error(`comando para o tick ${c.tick}, mas o mundo já está no ${m.tick}`);
  if (!m.corpos[c.corpo]) throw new Error(`comando para o corpo ${c.corpo}, que não existe`);
  m.fila.push(c);
}

function lancar(m: Mundo, c: Corpo, p: LaunchParams): void {
  const d = v(Math.cos(p.direcao), 0, Math.sin(p.direcao));
  const u = add(scale(d, Math.sin(p.inclinacao)), scale(UP, Math.cos(p.inclinacao)));
  const fundo = v(p.x, m.chao.altura(p.x, p.z) + p.alturaQueda, p.z);
  c.q = fromTo(UP, u);
  c.p = add(fundo, scale(u, c.spec.l));
  c.v = scale(d, p.velocidade);
  // giro direito (sentido +1) é horário visto de cima: ω aponta para baixo do eixo
  c.L = inercia(c, scale(u, -c.spec.sentido * p.omega));
  c.ativo = true;
  c.contato = null;
}

/** A roda de metal encostou no chão? (o contato de verdade da roda vem no 1B) */
function rodaNoChao(m: Mundo, c: Corpo): boolean {
  const u = eixo(c);
  const lateral = sub(UP, scale(u, dot(UP, u)));
  const s = len(lateral);
  if (s < 1e-9) return false;
  const base = add(c.p, scale(u, c.spec.roda.alturaBase - c.spec.l));
  const ponto = sub(base, scale(lateral, c.spec.roda.raio / s));
  return ponto.y < m.chao.altura(ponto.x, ponto.z);
}

/** Avança um tick e devolve os fatos dele. */
export function passo(m: Mundo): Fato[] {
  const fatos: Fato[] = [];
  for (const cmd of m.fila.filter((c) => c.tick === m.tick)) {
    lancar(m, m.corpos[cmd.corpo] as Corpo, cmd.params);
    fatos.push({ tick: m.tick, tipo: 'lancou', corpo: cmd.corpo });
  }
  m.corpos.forEach((c, i) => {
    if (!c.ativo) return;
    c.v = v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z);
    const k = MODELOS[c.spec.ponta.forma].contato(c, m.chao);
    c.contato = k ? { ponto: k.ponto, normal: k.normal, N: resolverContatoChao(c, k, DT) } : null;
    aplicarArrasto(c, DT);
    c.p = add(c.p, scale(c.v, DT));
    c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    const motivo = Math.abs(giro(c)) < GIRO_MINIMO ? 'sem-giro' : rodaNoChao(m, c) ? 'tombou' : null;
    if (motivo) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
    }
  });
  m.tick++;
  return fatos;
}

/** Hash do estado inteiro: tick, PRNG e cada corpo. */
export function hashMundo(m: Mundo): string {
  const numeros: number[] = [m.tick, m.prng.estado];
  for (const c of m.corpos) {
    numeros.push(c.ativo ? 1 : 0, c.p.x, c.p.y, c.p.z, c.v.x, c.v.y, c.v.z, c.q.x, c.q.y, c.q.z, c.q.w, c.L.x, c.L.y, c.L.z);
  }
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return Math.acos(cosseno);
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
```

- [ ] **Step 4: Ver passar (portão 2 incluído)**

Run: `npx vitest run tests/sim`
Expected: PASS — `chao` 4, `fluxo-livre` 3, `pontas` 6, `contato` 4, `mundo` 7 (24 testes). Se `contato` falhar, **pare e relate** com a saída.

- [ ] **Step 5: Commit**

```bash
git add src/sim tests/sim
git commit -m "feat(sim): contato ponta × chão por impulsos, fila de comandos, fatos e passo de 2 kHz"
```

---

### Tarefa 12: portão analítico 3 — pião pesado

Com a ponta quase pontual (R = 0,1 mm) e atrito alto, o bey se comporta como pião em pivô fixo: precessão `Ω = m·g·ℓ/(I3·ω3)` (±1%) e critério do pião dormindo `(I3·ω3)² > 4·m·g·ℓ·I1p`. Na validação, a precessão bateu com 0,33% de erro. Com R maior a esfera rola e o pião anda (0,5 mm desvia 3,4%): é física, não erro, e é por isso que o teste usa R = 0,1 mm.

**Files:**
- Test: `tests/sim/giroscopio.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/sim/giroscopio.test.ts`:

```ts
// claude---(testes-sim)
// Portão analítico 3: pião pesado na ponta afiada com atrito alto (≈ pivô fixo).
// A ponta tem R = 0,1 mm porque a teoria supõe pivô fixo: com atrito alto a esfera rola sem
// deslizar e um pião inclinado anda (0,5 mm já desvia 3,4%; 2 mm, 13%). Isso é física, não erro.
//  - precessão lenta Ω = m·g·ℓ / (I3·ω3), com ℓ = l − R (do centro de massa ao centro da esfera);
//  - critério do pião dormindo: (I3·ω3)² > 4·m·g·ℓ·I1p, com I1p = I1 + m·ℓ² (em torno do pivô).
// Se um destes falhar, PARE e relate: não alargue a tolerância.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { eixo, giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;
const spec = specTeste({ ponta: { raio: 0.0001 } });
const braco = spec.l - spec.ponta.raio;
const I1p = spec.I1 + spec.massa * braco * braco;
const omegaCritico = Math.sqrt(4 * spec.massa * GRAVIDADE * braco * I1p) / spec.I3;

function rodar(omega: number, inclinacao0: number, segundos: number, porPasso: (m: ReturnType<typeof criarMundo>) => void) {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(omega, inclinacao0) });
  for (let i = 0; i < segundos / DT; i++) {
    passo(m);
    porPasso(m);
  }
  return m;
}

describe('pião pesado', () => {
  it('precessiona a m·g·ℓ/(I3·ω3) (±1%)', () => {
    let azimute = 0, anterior = NaN, w3 = 0, contagem = 0, i = 0;
    rodar(600, 10 * grau, 1.1, (m) => {
      const c = m.corpos[0]!;
      i++;
      if (i <= 200) return; // deixa assentar 0,1 s
      const u = eixo(c);
      const a = Math.atan2(u.z, u.x);
      if (!Number.isNaN(anterior)) {
        let d = a - anterior;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        azimute += d;
      }
      anterior = a;
      w3 += Math.abs(giro(c));
      contagem++;
    });
    const medido = Math.abs(azimute) / ((contagem - 1) * DT);
    const esperado = (spec.massa * GRAVIDADE * braco) / (spec.I3 * (w3 / contagem));
    expect(Math.abs(medido / esperado - 1)).toBeLessThan(0.01);
  });

  it(`acima do giro crítico (1,5×) a inclinação fica limitada`, () => {
    let maxima = 0;
    rodar(1.5 * omegaCritico, 3 * grau, 1, (m) => { maxima = Math.max(maxima, inclinacao(m.corpos[0]!)); });
    expect(maxima).toBeLessThan(6 * grau);
  });

  it(`abaixo do giro crítico (0,5×) ele cai`, () => {
    let maxima = 0, tombou = false;
    rodar(0.5 * omegaCritico, 3 * grau, 1, (m) => {
      const c = m.corpos[0]!;
      if (c.ativo) maxima = Math.max(maxima, inclinacao(c));
      else tombou = true;
    });
    expect(tombou || maxima > 20 * grau).toBe(true);
  });
});
```

- [ ] **Step 2: Rodar**

Run: `npx vitest run tests/sim/giroscopio.test.ts`
Expected: PASS — 3 testes. (Não há código novo: o teste confere a física das Tarefas 9–11. Se falhar, **pare e relate**.)

- [ ] **Step 3: Commit**

```bash
git add tests/sim/giroscopio.test.ts
git commit -m "test(sim): portão analítico do pião pesado (precessão e critério do pião dormindo)"
```

---

### Tarefa 13: replays de referência (determinismo)

Um replay guarda só a entrada (beys, estádio, semente, comandos) e os hashes do mundo a cada 1.000 ticks. O teste refaz e compara; `npm run replays:regerar` refaz os arquivos quando a física muda de propósito e mostra o tick em que divergiu.

**Files:**
- Create: `src/tools/replay.ts`, `src/tools/node/regerar-replays.ts`, `src/tools/LEIA-ME.md`
- Generate: `tests/replays/solo-pegasus.json`
- Test: `tests/replays/replays.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/replays/replays.test.ts`:

```ts
// claude---(testes-determinismo)
// Os replays de referência precisam dar os mesmos hashes. Se a física mudou de propósito,
// `npm run replays:regerar` e conferir a diferença antes do commit.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

const PASTA = fileURLToPath(new URL('.', import.meta.url));
const arquivos = readdirSync(PASTA).filter((f) => f.endsWith('.json'));

describe('replays de referência', () => {
  it('existe pelo menos um', () => {
    expect(arquivos.length).toBeGreaterThan(0);
  });
  for (const f of arquivos) {
    it(`${f} reproduz os mesmos hashes`, async () => {
      const replay = JSON.parse(readFileSync(join(PASTA, f), 'utf8')) as Replay;
      const dados = await carregarDadosNode();
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados))).toBeNull();
    });
  }
});
```

- [ ] **Step 2: Ver falhar**

Run: `npx vitest run tests/replays`
Expected: FAIL — `src/tools/replay.ts` não existe.

- [ ] **Step 3: Implementar**

`src/tools/replay.ts`:

```ts
// claude---(ferramenta-replay)
// Um replay guarda só o que entra no sim (beys, estádio, semente, comandos) e os hashes de saída.
// Roda igual no Node e no navegador (a página de determinismo do navegador vem no 1B).

import type { Dados } from '../content/carregar.ts';
import { compilarBey } from '../content/compilar-bey.ts';
import { compilarEstadio } from '../content/compilar-estadio.ts';
import { criarChaoGrade } from '../sim/chao-grade.ts';
import type { Comando } from '../sim/comandos.ts';
import { criarMundo, enfileirar, hashMundo, passo } from '../sim/mundo.ts';

export const HASH_A_CADA = 1000;

export interface Replay {
  readonly beys: readonly string[];
  readonly estadio: string;
  readonly semente: number;
  readonly comandos: readonly Comando[];
  readonly ticks: number;
  /** hash do mundo a cada HASH_A_CADA ticks e no último */
  readonly hashes: readonly { readonly tick: number; readonly hash: string }[];
}

/** Roda o replay e devolve os hashes (no mesmo formato de Replay.hashes). */
export function rodarReplay(r: Omit<Replay, 'hashes'>, dados: Dados): { tick: number; hash: string }[] {
  const mundo = criarMundo({
    chao: criarChaoGrade(compilarEstadio(r.estadio, dados)),
    beys: r.beys.map((id) => compilarBey(id, dados)),
    semente: r.semente,
  });
  for (const c of r.comandos) enfileirar(mundo, c);
  const hashes: { tick: number; hash: string }[] = [];
  while (mundo.tick < r.ticks) {
    passo(mundo);
    if (mundo.tick % HASH_A_CADA === 0 || mundo.tick === r.ticks) hashes.push({ tick: mundo.tick, hash: hashMundo(mundo) });
  }
  return hashes;
}

/** Primeiro tick em que os hashes divergem, ou null se batem. */
export function primeiraDivergencia(
  esperado: Replay['hashes'],
  obtido: Replay['hashes'],
): { tick: number; esperado: string; obtido: string } | null {
  for (let i = 0; i < Math.max(esperado.length, obtido.length); i++) {
    const e = esperado[i], o = obtido[i];
    if (!e || !o || e.tick !== o.tick || e.hash !== o.hash) {
      return { tick: (e ?? o)!.tick, esperado: e?.hash ?? '—', obtido: o?.hash ?? '—' };
    }
  }
  return null;
}
```

`src/tools/node/regerar-replays.ts`:

```ts
// claude---(ferramenta-replay)
// Refaz os replays de referência em tests/replays/. Rodar só quando a física mudou de propósito:
//   npm run replays:regerar
// Mostra o que mudou para ele confirmar antes do commit.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from './carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../replay.ts';
import type { Replay } from '../replay.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

/** Entradas dos replays de referência. Replay novo: uma entrada aqui. */
const REFERENCIAS: Record<string, Omit<Replay, 'hashes'>> = {
  'solo-pegasus': {
    beys: ['storm-pegasus-105rf'],
    estadio: 'bb10',
    semente: 1,
    ticks: 20000,
    comandos: [{
      tick: 0, tipo: 'lancar', corpo: 0,
      params: { x: 0.12, z: 0, inclinacao: 0.1745, direcao: 1.5708, velocidade: 0.5, omega: 576, alturaQueda: 0.01 },
    }],
  },
};

const dados = await carregarDadosNode(RAIZ);
for (const [nome, entrada] of Object.entries(REFERENCIAS)) {
  const arquivo = join(RAIZ, 'tests', 'replays', `${nome}.json`);
  const hashes = rodarReplay(entrada, dados);
  if (existsSync(arquivo)) {
    const antigo = JSON.parse(readFileSync(arquivo, 'utf8')) as Replay;
    const d = primeiraDivergencia(antigo.hashes, hashes);
    console.log(d ? `${nome}: MUDOU a partir do tick ${d.tick} (${d.esperado} → ${d.obtido})` : `${nome}: igual`);
  } else {
    console.log(`${nome}: novo`);
  }
  writeFileSync(arquivo, JSON.stringify({ ...entrada, hashes }, null, 2) + '\n');
}
```

`src/tools/LEIA-ME.md`:

```markdown
# tools
Ferramentas de desenvolvimento: bancada sem tela, replays de referência e visão de depuração.
Depende de: todos os blocos. Ninguém depende de `tools`.
Estender: ferramenta nova numa pasta própria; script de Node ganha uma linha em `package.json`.
Fica fora do build final do jogo.
```

- [ ] **Step 4: Gerar o replay e conferir que ele se repete**

Run: `npm run replays:regerar`
Expected: `solo-pegasus: novo` e cria `tests/replays/solo-pegasus.json`.

Run: `npm run replays:regerar`
Expected: `solo-pegasus: igual`

- [ ] **Step 5: Ver passar**

Run: `npx vitest run tests/replays`
Expected: PASS — 2 testes.

- [ ] **Step 6: Commit**

```bash
git add src/tools tests/replays
git commit -m "feat(tools): replays de referência com hash a cada 1.000 ticks"
```

---

### Tarefa 14: bancada sem tela (um bey sozinho)

**Files:**
- Create: `src/tools/bancada/solo.ts`

- [ ] **Step 1: Implementar**

`src/tools/bancada/solo.ts`:

```ts
// claude---(ferramenta-bancada)
// Bancada sem tela: um bey sozinho no estádio, do lançamento até parar.
// uso: node src/tools/bancada/solo.ts <bey> [--rpm 5500] [--inclinacao 10] [--direcao 90]
//        [--velocidade 0.5] [--x 120] [--z 0] [--semente 1] [--segundos 180]
// (inclinação e direção em graus; x e z em mm; velocidade em m/s)

import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { resolver } from '../../content/carregar.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import { giro } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, fundoDaPonta, DT } from '../../sim/mundo.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const dados = await carregarDadosNode();
if (dados.erros.length > 0) console.warn('dados com erro:\n  ' + dados.erros.join('\n  '));
const id = args[0];
if (!id || id.startsWith('--') || !dados.beys.has(id)) {
  console.error(`uso: node src/tools/bancada/solo.ts <bey>   beys: ${[...dados.beys.keys()].join(', ')}`);
  process.exit(1);
}

const grau = Math.PI / 180;
const omegaPadrao = dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 576;
const spec = compilarBey(id, dados);
const mundo = criarMundo({ chao: criarChaoGrade(compilarEstadio('bb10', dados)), beys: [spec], semente: opcao('semente', 1) });
enfileirar(mundo, {
  tick: 0, tipo: 'lancar', corpo: 0,
  params: {
    x: opcao('x', 120) / 1000, z: opcao('z', 0) / 1000,
    inclinacao: opcao('inclinacao', 10) * grau, direcao: opcao('direcao', 90) * grau,
    velocidade: opcao('velocidade', 0.5), omega: (opcao('rpm', (omegaPadrao * 60) / (2 * Math.PI)) * 2 * Math.PI) / 60,
    alturaQueda: 0.01,
  },
});

const c = mundo.corpos[0]!;
const rpm = () => (Math.abs(giro(c)) * 60) / (2 * Math.PI);
console.log(`${spec.nome}: ${(spec.massa * 1000).toFixed(1)} g, I3 ${spec.I3.toExponential(3)}, I1 ${spec.I1.toExponential(3)}, ` +
  `l ${(spec.l * 1000).toFixed(2)} mm, ponta ${spec.ponta.forma} μ ${spec.ponta.atrito.toFixed(2)}`);
let caminho = 0, maxInclinacao = 0, voltas = 0, saiu = false, fim = 'ainda girando';
let anterior = fundoDaPonta(c), angulo = 0;
for (let i = 1; i <= opcao('segundos', 180) / DT; i++) {
  const fatos = passo(mundo);
  const f = fundoDaPonta(c);
  caminho += Math.hypot(f.x - anterior.x, f.z - anterior.z);
  anterior = f;
  const a = Math.atan2(f.z, f.x);
  let d = a - angulo;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  voltas -= d / (2 * Math.PI); // girar em +Y (anti-horário visto de cima) diminui atan2(z, x)
  angulo = a;
  if (i > 200) maxInclinacao = Math.max(maxInclinacao, inclinacao(c));
  const r = Math.hypot(f.x, f.z);
  if (r > 0.18) saiu = true;
  if (i % (5 / DT) === 0) {
    console.log(`  ${(i * DT).toFixed(0).padStart(4)} s  ${rpm().toFixed(0).padStart(5)} rpm  r ${(r * 1000).toFixed(0).padStart(4)} mm  ` +
      `incl ${(inclinacao(c) / grau).toFixed(1).padStart(5)}°  voltas ${voltas.toFixed(1)}`);
  }
  const parou = fatos.find((x) => x.tipo === 'parou');
  if (parou && parou.tipo === 'parou') {
    fim = `parou aos ${(i * DT).toFixed(2)} s (${parou.motivo})`;
    break;
  }
}
console.log(`\n${fim}${saiu ? ' · SAIU do estádio (r > 180 mm; paredes e saídas são do 1B)' : ''}`);
console.log(`caminho da ponta ${caminho.toFixed(2)} m · inclinação máxima ${(maxInclinacao / grau).toFixed(1)}° · ` +
  `voltas em torno do centro ${voltas.toFixed(1)} (positivo = anti-horário visto de cima)`);
```

- [ ] **Step 2: Rodar os 4 beys**

Run: `npm run solo -- storm-pegasus-105rf --segundos 300`
Expected (validação): termina com `parou aos 14.49 s (tombou)` e `voltas em torno do centro 10.4`.

Run: `npm run solo -- meteo-l-drago-lw105lf --direcao -90 --segundos 300`
Expected: `parou aos 19.73 s (tombou)` e voltas ≈ −12.8 (órbita no sentido oposto ao do Pegasus).

Run: `npm run solo -- rock-leone-145wb --segundos 300`
Expected: `parou aos 21.57 s (tombou)`, raio pequeno (fica perto do centro).

Run: `npm run solo -- flame-libra-t125es --segundos 300`
Expected: `parou aos 24.81 s (tombou)`, voltas ≈ 0 (fica parado onde caiu).

Os números devem bater exatamente (o sim é determinístico na mesma máquina). Os tempos de giro ainda estão curtos e próximos demais: as faixas estão no ponto médio, e a calibração é do 1B. Comportamentos 7, 10 e 11 aparecem aqui só como registro, sem teste.

- [ ] **Step 3: Commit**

```bash
git add src/tools/bancada
git commit -m "feat(tools): bancada sem tela de um bey no BB-10"
```

---

### Tarefa 15: visão de depuração (Three.js)

Estádio pelo mapa de altura, bey em cilindros com uma faixa branca (para ver o giro), eixo, ponto de contato, rastro da ponta e HUD. Só lê o estado do sim.

**Files:**
- Create: `src/tools/visao/index.html`, `src/tools/visao/main.ts`, `src/tools/visao/cena.ts`

- [ ] **Step 1: Implementar**

`src/tools/visao/index.html`:

```html
<!doctype html>
<!-- claude---(ferramenta-visao) -->
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Visão de depuração</title>
    <style>
      html, body { margin: 0; height: 100%; overflow: hidden; background: #15171c; }
      #hud { position: fixed; top: 12px; left: 12px; color: #e8e8e8; font: 13px/1.5 Consolas, monospace;
             white-space: pre; background: rgba(0, 0, 0, 0.45); padding: 8px 12px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <div id="hud">carregando…</div>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

`src/tools/visao/cena.ts`:

```ts
// claude---(ferramenta-visao)
// Objetos da visão de depuração: estádio pelo mapa de altura, bey em cilindros, eixo, contato e rastro.
// Só lê o estado do sim; nunca escreve nele.

import * as THREE from 'three';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Grade } from '../../sim/chao-grade.ts';

/** Malha do estádio amostrada a cada `salto` nós da grade, colorida pela altura. */
export function malhaEstadio(g: Grade, salto = 2): THREE.Mesh {
  const lado = Math.floor((g.n - 1) / salto) + 1;
  const pos = new Float32Array(lado * lado * 3);
  const cor = new Float32Array(lado * lado * 3);
  let hMax = 0;
  for (const h of g.alturas) hMax = Math.max(hMax, h);
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const k = j * lado + i;
      const h = g.alturas[j * salto * g.n + i * salto] as number;
      pos.set([g.origem + i * salto * g.passo, h, g.origem + j * salto * g.passo], k * 3);
      const t = hMax > 0 ? h / hMax : 0;
      cor.set([0.25 + 0.5 * t, 0.3 + 0.4 * t, 0.45 + 0.3 * t], k * 3);
    }
  }
  const indices: number[] = [];
  for (let j = 0; j < lado - 1; j++) {
    for (let i = 0; i < lado - 1; i++) {
      const a = j * lado + i;
      indices.push(a, a + lado, a + 1, a + 1, a + lado, a + lado + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
}

/** Bey em cilindros, com a origem no centro de massa e o eixo em +Y (como o corpo do sim). */
export function grupoBey(spec: BeySpec, cor: number): THREE.Group {
  const g = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: cor, metalness: 0.6, roughness: 0.35 });
  const cilindro = (raio: number, base: number, topo: number, raioBaixo = raio) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raioBaixo, topo - base, 32), material);
    m.position.y = (base + topo) / 2 - spec.l;
    g.add(m);
  };
  const { roda, ponta } = spec;
  cilindro(0.006, 0.002, roda.alturaBase, Math.max(ponta.raio, 0.001)); // ponta
  cilindro(0.011, roda.alturaBase - 0.004, roda.alturaBase); // track
  cilindro(roda.raio, roda.alturaBase, roda.alturaBase + 0.0075); // roda de metal
  cilindro(0.019, roda.alturaBase + 0.0075, roda.alturaBase + 0.0115); // clear wheel e face
  const faixa = new THREE.Mesh(
    new THREE.BoxGeometry(roda.raio * 2.02, 0.0012, 0.004),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  faixa.position.y = roda.alturaBase + 0.0078 - spec.l;
  g.add(faixa);
  const eixo = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -spec.l, 0), new THREE.Vector3(0, 0.06, 0)]),
    new THREE.LineBasicMaterial({ color: 0xffdd33 }),
  );
  g.add(eixo);
  return g;
}

/** Rastro circular de pontos (fundo da ponta). */
export class Rastro {
  readonly linha: THREE.Line;
  private readonly pos: Float32Array;
  private readonly maximo: number;
  private quantos = 0;

  constructor(maximo = 4000) {
    this.maximo = maximo;
    this.pos = new Float32Array(maximo * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.linha = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xff5533 }));
    this.linha.frustumCulled = false;
  }

  adicionar(x: number, y: number, z: number): void {
    if (this.quantos === this.maximo) {
      this.pos.copyWithin(0, 3);
      this.quantos--;
    }
    this.pos.set([x, y + 0.0003, z], this.quantos * 3);
    this.quantos++;
    const attr = this.linha.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;
    this.linha.geometry.setDrawRange(0, this.quantos);
  }

  limpar(): void {
    this.quantos = 0;
    this.linha.geometry.setDrawRange(0, 0);
  }
}
```

`src/tools/visao/main.ts`:

```ts
// claude---(ferramenta-visao)
// Visão de depuração: um bey no BB-10, com rastro da ponta, contato e HUD.
// Teclas: Espaço pausa · R relança · 1–4 troca o bey · L câmera lenta (×0,1).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { resolver } from '../../content/carregar.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import { giro } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, fundoDaPonta, DT } from '../../sim/mundo.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { malhaEstadio, grupoBey, Rastro } from './cena.ts';

const dados = carregarDadosNavegador();
const hud = document.getElementById('hud') as HTMLDivElement;
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const grade = compilarEstadio('bb10', dados);
const chao = criarChaoGrade(grade);
const ids = [...dados.beys.keys()].sort();
const omegaLancador = dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 500;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const cena = new THREE.Scene();
cena.background = new THREE.Color(0x15171c);
cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.2));
const sol = new THREE.DirectionalLight(0xffffff, 1.5);
sol.position.set(0.3, 1, 0.2);
cena.add(sol);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.005, 10);
camera.position.set(0, 0.42, 0.42);
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.02, 0);
cena.add(malhaEstadio(grade));
const rastro = new Rastro();
cena.add(rastro.linha);
const marcador = new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 }));
cena.add(marcador);

let indice = 0;
let mundo: Mundo;
let bey: THREE.Group | null = null;
let pausado = false;
let lento = false;
let parado = '';

function lancar(): void {
  const spec = compilarBey(ids[indice] as string, dados);
  mundo = criarMundo({ chao, beys: [spec], semente: 1 });
  enfileirar(mundo, {
    tick: 0, tipo: 'lancar', corpo: 0,
    params: { x: 0.12, z: 0, inclinacao: (10 * Math.PI) / 180, direcao: Math.PI / 2, velocidade: 0.5, omega: omegaLancador, alturaQueda: 0.01 },
  });
  if (bey) cena.remove(bey);
  bey = grupoBey(spec, spec.sentido === 1 ? 0x5a8dee : 0xe0504a);
  cena.add(bey);
  rastro.limpar();
  parado = '';
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'KeyR') lancar();
  else if (e.code === 'KeyL') lento = !lento;
  else if (/^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= ids.length) {
    indice = Number(e.code.slice(5)) - 1;
    lancar();
  }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let acumulado = 0;
let anterior = performance.now();
function quadro(agora: number): void {
  const real = Math.min(0.05, (agora - anterior) / 1000);
  anterior = agora;
  if (!pausado) acumulado += real * (lento ? 0.1 : 1);
  const c = mundo.corpos[0]!;
  for (let i = 0; acumulado >= DT && i < 400; i++) {
    acumulado -= DT;
    for (const f of passo(mundo)) if (f.tipo === 'parou') parado = `parou (${f.motivo})`;
    if (i % 8 === 0) {
      const p = fundoDaPonta(c);
      rastro.adicionar(p.x, p.y, p.z);
    }
  }
  if (bey) {
    bey.position.set(c.p.x, c.p.y, c.p.z);
    bey.quaternion.set(c.q.x, c.q.y, c.q.z, c.q.w);
  }
  marcador.visible = c.contato !== null;
  if (c.contato) marcador.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  const rpm = (Math.abs(giro(c)) * 60) / (2 * Math.PI);
  hud.textContent =
    `${c.spec.nome}  [${indice + 1}/${ids.length}]\n` +
    `t ${(mundo.tick * DT).toFixed(2)} s · tick ${mundo.tick}${pausado ? ' · PAUSA' : ''}${lento ? ' · ×0,1' : ''}\n` +
    `${rpm.toFixed(0)} rpm · inclinação ${((inclinacao(c) * 180) / Math.PI).toFixed(1)}°\n` +
    `N ${c.contato ? c.contato.N.toFixed(3) : '—'} N  ${parado}\n` +
    `Espaço pausa · R relança · 1–${ids.length} bey · L lento`;
  controles.update();
  renderer.render(cena, camera);
  requestAnimationFrame(quadro);
}

lancar();
requestAnimationFrame(quadro);
```

- [ ] **Step 2: Conferir os tipos**

Run: `npm run tipos`
Expected: sem erro.

- [ ] **Step 3: Conferência visual (quem controla a execução)**

Run: `npm run dev` e abrir `http://localhost:5173/src/tools/visao/`.
Expected: o BB-10 aparece; o bey cai, gira e anda deixando o rastro vermelho; o HUD mostra rpm caindo, inclinação e N; teclas 1–4 trocam o bey, Espaço pausa, R relança, L câmera lenta. O console não tem erro de dados.

- [ ] **Step 4: Commit**

```bash
git add src/tools/visao
git commit -m "feat(tools): visão de depuração em Three.js (estádio, bey, contato e rastro)"
```

---

### Tarefa 16: fechamento

- [ ] **Step 1: Suíte inteira**

Run: `npm test`
Expected: tsc sem erro; Vitest com 20 arquivos e 194 testes passando (3 da fundação + 191 da validação).

- [ ] **Step 2: Determinismo de ponta a ponta**

Run: `npm run replays:regerar`
Expected: `solo-pegasus: igual`; `git status` sem mudança em `tests/replays/`.

- [ ] **Step 3: Relatório**

Relatar a quem controla: contagem de testes, os 4 resultados da bancada e qualquer desvio do plano (com o motivo).
