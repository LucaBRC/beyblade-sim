# Subprojeto 1B — batalha e calibração: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pegasus × L-Drago batalham no BB-10 com física própria (bey × bey, roda × chão, saídas), o placar da saga Metal sai dos fatos do sim, a bancada roda 200 sementes, a calibração ajusta as faixas contra números com fonte, e o determinismo passa no Node e no navegador.

**Architecture:** os blocos do 1A não mudam. O sim ganha o contorno da roda (fatias × ângulos, com material), um laço único de impulsos sequenciais para todos os contatos do tick (ponta × chão, roda × chão, bey × bey), a arena (fora e saídas) e a ponta solta. O pipeline mede os contornos das malhas; o content os empilha no `BeySpec`. Um bloco novo, `src/game/`, pontua os fatos. As ferramentas ganham duelo, bancada de N sementes, calibração e a página de determinismo.

**Tech Stack:** o do 1A (TypeScript 6, Node 24 rodando `.ts`, Vitest 5, Vite 8, zod 4, three 0.186).

**Spec:** `docs/superpowers/specs/2026-10-02-simulador-beyblade-design.md` (§4 física, §5 placar, §7 comportamentos, §8 testes, §9 critério do 1B).

---

## Antes de começar (ler uma vez)

**Critério de pronto (spec §9).** Os comportamentos 1, 2, 3, 7, 9, 10, 18, 21, 22 e 23 passam com Pegasus × L-Drago no BB-10 (`npm run fidelidade`), e o determinismo passa no Node (`npm test`) e no navegador (`npm run determinismo:navegador`).

**Como este plano difere do 1A.** No 1A todo o código foi validado antes e o plano o embutia. No 1B o contato e a calibração só se acertam por experimento, então este plano fixa: os contratos (código completo, Tarefa 1), a divisão de arquivos, as trilhas, o código completo dos portões analíticos e dos testes das trilhas delegadas, e as métricas exatas de cada comportamento. O miolo da física e os valores calibrados nascem na execução, com TDD: teste primeiro, ver falhar, implementar, ver passar.

**Regras de código:** as do 1A (`LEIA-ME.md` da raiz): 1ª linha `// claude---(<assunto>)`; imports relativos com `.ts`; `import type` para tipos; sem `enum`, `namespace` e parameter properties; arquivo com no máximo 200 linhas (o teste de fronteiras acusa); nomes de domínio em português.

**Regras de calibração (valem para todo o plano):**
- O objetivo da calibração são **só números com fonte** (`data/calibracao/alvos.ts`). Comportamento de fidelidade nunca é objetivo.
- Faixa não se alarga sem fonte. Alvo inalcançável dentro das faixas é achado: relatar, não forçar.
- Fontes em conflito viram faixa citando as duas (ex.: Pegasus 105RF, 20–25 s numa fonte e 1:09 noutra).

**Portões analíticos** (`tests/sim/fluxo-livre`, `contato`, `giroscopio`, `colisao`, `arena`): se falharem, **pare e relate**. Nunca alargue a tolerância. Os três portões do 1A têm que continuar passando sem mudança: o laço único de impulsos, com um contato só, reproduz o 1A.

**Replays.** A troca da regra "roda encostou = tombou" pelo contato roda × chão muda o fim das simulações solo. Regerar os replays depois da trilha B (e conferir que os primeiros ticks, antes de a roda tocar o chão, dão o mesmo hash) e de novo depois da calibração.

**Divergências da spec (registrar na emenda do fim):**
1. Ponta solta (ES) pelo modelo quase estático: o torque de giro que chega ao corpo é `min(μ·N·raioGiro, μi·N·raioInterno)`. Equivale a um giro próprio da ponta com inércia desprezível (1 g, ~4 mm de raio); evita um grau de liberdade rígido demais para o passo de 2 kHz.
2. Material por amostra do contorno. A borracha da L-Drago II vem da própria malha: no dump, só ela tem duas malhas de corpo, e a de fora (`mesh0_CW_L_Drago2_1A_Mat`) é a borracha (Fandom, Energy Ring - L-Drago II: a borracha cobre "mostly covering the circumference" e parte do topo). Ela é a superfície de fora em 0,727 da volta. A regra antiga (raio ≥ 19,5 mm) foi rejeitada na execução: marcava 0,93 da volta e errava a borda de ataque de cada lobo, que é plástico duro.
3. Saídas medidas no mapa de altura pelo content (não há arquivo novo do pipeline).
4. A página de determinismo lê `tests/replays/*.json` por `import.meta.glob` (decisão documentada na tabela de fronteiras).
5. Sleep out pela física (decidido na execução da Tarefa 4). Com o contorno tendo resposta de verdade, o bey que perde giro deita na borda, no ângulo de repouso do casco (~33–37° nos 4 beys). O atrito da borda tira o giro até `sem-giro`; deitado, isso dura de 0,25 s (Libra) a ~5 s (Pegasus) com o atrito de metal × plástico no meio da faixa. A spec só diz "parou de girar (sleep out)". O `tombou` (> 60° com o contorno no chão) fica para o bey virado.

**Comandos.** A partir de `D:\beyblade\sim\` em Git Bash. `npx vitest run <arquivo>`; `npm test` (tsc + vitest, rápido); `npm run fidelidade` (lento, 200 sementes).

**Commits.** Um por tarefa, em português, terminando com:

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Execução em trilhas paralelas

```
Tarefa 1 no master: contratos            (gate: npm test inteiro verde)
  ├── trilha A, pipeline (Sonnet):  2
  ├── trilha B, física (eu):        3 → 4 → 5 → 6
  └── trilha C, content+game (Sonnet): 7 (depois que A entra no master) · 8 · 9
Merge das três (gate: npm test inteiro; replays regerados)
  10 duelo e bancada (eu) → 11 fidelidade (eu) → 12 calibração (eu) → 13 replays de batalha (eu)
  14 visão de batalha (Sonnet), em paralelo com 11–12
15 fechamento (eu)
```

- Worktrees em `D:\beyblade\wt\<trilha>`, ramos `trilha/<trilha>`, criados do master depois do gate da Tarefa 1, cada um com `npm ci --prefer-offline`.
- Cada agente trabalha só na sua worktree; merges só por quem controla, um de cada vez, com `npm test` depois.
- A trilha C começa pelas Tarefas 8 e 9 (não dependem de nada) e faz a 7 quando o pipeline entrar no master (quem controla avisa; ninguém espera em laço).

## Mapa de arquivos

| Pasta | Novo ou mudado | Responsabilidade |
|---|---|---|
| `src/sim/` | `bey-spec.ts`, `comandos.ts` (mudados); `materiais.ts`, `arena.ts` (contratos novos) | contratos |
| `src/sim/` | `contorno.ts` (raio, raio varrido, normal e material num ângulo), `contato-roda-chao.ts`, `contato-beys.ts`, `impulsos.ts` (laço único), `ponta-solta.ts`, `mundo.ts` (mudado) | física |
| `pipeline/` | `contorno.ts`, `medir-contornos.ts`; gera `data/contornos/<id>.gerado.ts` | contornos das malhas |
| `src/content/` | `contorno-bey.ts` (empilha os contornos), `compilar-bey.ts`, `compilar-estadio.ts` (arena), `esquemas.ts`, `tipos.ts`, `carregar.ts` | dados → `BeySpec`, `Arena`, `TabelaMateriais`, `Regras` |
| `data/` | `fisica.ts` (materiais), `regras.ts`, `calibracao/alvos.ts`, `estadios/bb10.ts` (raio de fora), `parts/clear-wheels/l-drago-ii.ts` (borracha), `parts/tips/es.ts` (eixo interno) | dados com fonte |
| `src/game/` | `placar.ts`, `LEIA-ME.md` | rodada e partida a partir dos fatos |
| `src/tools/` | `bancada/lancamentos.ts`, `bancada/duelo.ts`, `bancada/bench.ts`, `calibrar/{alvos,busca,calibrar}.ts`, `determinismo/{index.html,main.ts}`, `visao/*` (mudado) | ferramentas |
| `tests/` | `sim/colisao`, `sim/arena`, `sim/contorno`, `pipeline/contorno`, `content/contorno-bey`, `game/placar`, `fidelidade/*.fid.ts`, `replays/*.json` | testes |

---

### Tarefa 1: contratos do 1B (no master)

O formato do contorno e do material, a ponta solta, a tabela de materiais, a arena, os fatos `saiu` e `choque`, o contorno gerado pelo pipeline e as duas linhas novas da tabela de fronteiras (`game`, `determinismo`). Enquanto o contorno de verdade não chega, o `compilarBey` usa cilindros com o raio máximo de cada peça (é o que a spec manda quando falta o contorno). Nenhum resultado da simulação muda: os replays continuam iguais.

**Files:**
- Modify: `src/sim/bey-spec.ts`, `src/sim/comandos.ts`, `src/content/formatos-gerados.ts`, `src/content/compilar-bey.ts`, `tests/sim/apoio.ts`, `tests/arquitetura/fronteiras.ts`, `LEIA-ME.md`
- Create: `src/sim/materiais.ts`, `src/sim/arena.ts`, `src/content/contorno-bey.ts`

- [ ] **Step 1: Contratos do sim**

`src/sim/bey-spec.ts`:

```ts
// claude---(sim-bey-spec)
// O único formato de bey que o sim conhece. Tudo em SI, já resolvido (sem faixa, sem fonte).
// Quadro do corpo: origem no centro de massa, eixo de simetria = +Y do corpo.

export type FormaPonta = 'flat' | 'borracha' | 'bola' | 'afiada';

// claude---(contratos-1b) material de contato e contorno da roda
export type Material = 'metal' | 'plastico' | 'borracha';

/**
 * Uma fatia horizontal do contorno do bey (roda, clear wheel, track), no quadro do corpo.
 * O contorno é o raio externo em N ângulos igualmente espaçados: amostra k no ângulo
 * θ = 2πk/N, medido de +x para +z do corpo. É o que bate no outro bey e na parede.
 */
export interface FaixaContorno {
  /** alturas da fatia acima do fundo da ponta, m (y0 < y1) */
  readonly y0: number;
  readonly y1: number;
  /** raio externo em cada ângulo, m */
  readonly raios: readonly number[];
  /** material em cada ângulo (mesmo índice de raios) */
  readonly materiais: readonly Material[];
}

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
  /** ponta que gira solta (ES) num eixo interno */
  readonly solta: boolean;
  /**
   * Ponta solta: atrito e raio do eixo interno. O torque de giro que chega ao corpo é o menor
   * entre o do chão (atrito·N·raioGiro) e o do eixo (atritoInterno·N·raioInterno).
   * Ignorados quando solta = false.
   */
  readonly atritoInterno: number;
  readonly raioInterno: number;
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
  /** contorno de colisão, fatias de baixo para cima (não se sobrepõem) */
  readonly contorno: readonly FaixaContorno[];
  /** arrasto do ar: torque = -(k1 + k2·|ω|)·ω */
  readonly ar: { readonly k1: number; readonly k2: number };
  /** restituição ponta × estádio */
  readonly restituicao: number;
}
```

`src/sim/materiais.ts`:

```ts
// claude---(contratos-1b)
// Coeficientes de contato por par de materiais (bey × bey e roda × estádio). A tabela vem do
// content (data/fisica.ts); o sim só a consulta. O par não tem ordem: metal-borracha = borracha-metal.

import type { Material } from './bey-spec.ts';

export interface ParContato {
  /** coeficiente de atrito de Coulomb */
  readonly atrito: number;
  /** coeficiente de restituição na direção normal */
  readonly restituicao: number;
}

export type ChavePar =
  | 'metal-metal' | 'metal-plastico' | 'metal-borracha'
  | 'plastico-plastico' | 'plastico-borracha' | 'borracha-borracha';

export type TabelaMateriais = Readonly<Record<ChavePar, ParContato>>;

const ORDEM: Record<Material, number> = { metal: 0, plastico: 1, borracha: 2 };

export function chavePar(a: Material, b: Material): ChavePar {
  return (ORDEM[a] <= ORDEM[b] ? `${a}-${b}` : `${b}-${a}`) as ChavePar;
}

export const parDe = (t: TabelaMateriais, a: Material, b: Material): ParContato => t[chavePar(a, b)];

/** Tabela neutra para testes e para mundos sem dados: sem atrito, sem quique. */
export function tabelaUniforme(par: ParContato): TabelaMateriais {
  return {
    'metal-metal': par, 'metal-plastico': par, 'metal-borracha': par,
    'plastico-plastico': par, 'plastico-borracha': par, 'borracha-borracha': par,
  };
}
```

`src/sim/arena.ts`:

```ts
// claude---(contratos-1b)
// O que o sim precisa saber do estádio além do chão: onde fica "fora" e onde estão as saídas.
// Vem do content (medido no mapa de altura); o sim só relata o fato 'saiu'.

import type { Material } from './bey-spec.ts';

export interface Saida {
  /** ângulo do meio da saída, rad (de +x para +z, em torno do centro do estádio) */
  readonly angulo: number;
  /** largura angular da saída, rad */
  readonly largura: number;
}

export interface Arena {
  /** o centro do bey passou deste raio horizontal: saiu do estádio, m */
  readonly raioFora: number;
  readonly saidas: readonly Saida[];
  /** material do estádio (contato roda × chão) */
  readonly material: Material;
}

/** Índice da saída que contém o ângulo, ou null (passou por cima de uma parede). */
export function saidaNoAngulo(arena: Arena, angulo: number): number | null {
  for (let i = 0; i < arena.saidas.length; i++) {
    const s = arena.saidas[i] as Saida;
    let d = angulo - s.angulo;
    d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    if (Math.abs(d) <= s.largura / 2) return i;
  }
  return null;
}

// claude---(sim-arena) a checagem que vira o fato 'saiu'
/** O centro (x, z) já passou do raio de fora? */
export const foraDaArena = (arena: Arena, x: number, z: number): boolean => Math.hypot(x, z) > arena.raioFora;
```

`src/sim/comandos.ts`:

```ts
// claude---(sim-comandos)
// Tudo que entra no sim de fora passa por aqui, com o tick em que vale. A fila vai para o replay.
// E tudo que o sim relata para fora é um fato; quem pontua é o game.

import type { Material } from './bey-spec.ts';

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

// claude---(contratos-1b) fatos de saída do estádio e de choque entre beys
export type Fato =
  | { readonly tick: number; readonly tipo: 'lancou'; readonly corpo: number }
  | { readonly tick: number; readonly tipo: 'parou'; readonly corpo: number; readonly motivo: MotivoParada }
  /** o centro passou do raio de fora do estádio; saida = índice em Arena.saidas, null = por cima da parede */
  | { readonly tick: number; readonly tipo: 'saiu'; readonly corpo: number; readonly saida: number | null }
  /**
   * Primeiro tick de um contato bey × bey (o contato pode durar vários ticks; só o começo vira fato).
   * impulso = impulso normal desse tick, N·s; materiais = [de a, de b] no ponto de contato.
   */
  | {
      readonly tick: number; readonly tipo: 'choque'; readonly a: number; readonly b: number;
      readonly impulso: number; readonly materiais: readonly [Material, Material];
    };
```

- [ ] **Step 2: Contrato do pipeline e contorno provisório**

Acrescentar ao fim de `src/content/formatos-gerados.ts` a interface `ContornoGerado` (arquivo inteiro):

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

// claude---(contratos-1b)
/**
 * data/contornos/<id>.gerado.ts — contorno externo da peça em fatias horizontais (mesmo id da
 * geometria). Quadro da malha, eixo = Y da malha (o mesmo do raioMax da Geometria).
 * Amostra k de cada fatia está no ângulo θ = 2πk/n, de +x para +z.
 */
export interface ContornoGerado {
  readonly id: string;
  readonly origem: string;
  /** amostras por volta */
  readonly n: number;
  /** fatias de baixo para cima, contíguas; raio 0 onde a fatia não tem material naquele ângulo */
  readonly faixas: readonly {
    /** m, no quadro da malha */
    readonly y0: number;
    readonly y1: number;
    /** n raios, m */
    readonly raios: readonly number[];
  }[];
  /**
   * Só na peça com borracha (L-Drago II): contorno da malha de borracha, nas MESMAS fatias de `faixas`
   * (mesmos y0/y1 e n). Raio 0 onde não há borracha naquele ângulo e altura.
   */
  readonly borracha?: readonly {
    readonly y0: number;
    readonly y1: number;
    readonly raios: readonly number[];
  }[];
}
```

`src/content/contorno-bey.ts`:

```ts
// claude---(contratos-1b)
// Contorno de colisão do bey. Por enquanto, cilindros com o raio máximo de cada peça (o que a
// spec manda usar quando falta o contorno de verdade); a trilha de content do 1B troca pelos
// contornos medidos das malhas (data/contornos/).

import type { FaixaContorno, Material } from '../sim/bey-spec.ts';

export interface Cilindro {
  readonly raio: number;
  /** alturas acima do fundo da ponta, m */
  readonly y0: number;
  readonly y1: number;
  readonly material: Material;
}

export const AMOSTRAS_CILINDRO = 64;

export function contornoDeCilindros(cilindros: readonly Cilindro[]): FaixaContorno[] {
  return cilindros.map((c) => ({
    y0: c.y0,
    y1: c.y1,
    raios: new Array<number>(AMOSTRAS_CILINDRO).fill(c.raio),
    materiais: new Array<Material>(AMOSTRAS_CILINDRO).fill(c.material),
  }));
}
```

Em `src/content/compilar-bey.ts`: importar `contornoDeCilindros`; na ponta, `atritoInterno: 0, raioInterno: 0`; no `BeySpec`, depois de `roda`:

```ts
    contorno: contornoDeCilindros([
      { raio: mw.geo.raioMax, y0: hR, y1: mwTopo, material: 'metal' },
      { raio: cw.geo.raioMax, y0: mwTopo, y1: cwTopo, material: 'plastico' },
    ]),
```

Em `tests/sim/apoio.ts` (`specTeste`): `contorno: contornoDeCilindros([{ raio: 0.022, y0: 0.015, y1: 0.023, material: 'metal' }])` e, na ponta, `atritoInterno: 0, raioInterno: 0`.

- [ ] **Step 3: Fronteiras e mapa da raiz**

Em `tests/arquitetura/fronteiras.ts`, depois da regra `visao`:

```ts
  { bloco: 'determinismo', pasta: 'src/tools/determinismo/', pode: ['src/'], pacotes: [],
    porque: 'roda no navegador: sem node:; lê tests/replays/*.json por import.meta.glob (não é import)' },
  { bloco: 'game', pasta: 'src/game/', pode: ['src/core/', 'src/game/', 'src/sim/comandos.ts', 'src/sim/bey-spec.ts'], pacotes: [],
    porque: 'pontua os fatos do sim; não mexe na física nem lê dados direto' },
```

E a regra do `content` passa a aceitar os três contratos do sim: `pode: ['src/core/', 'src/content/', 'src/sim/bey-spec.ts', 'src/sim/materiais.ts', 'src/sim/arena.ts']`.

No `LEIA-ME.md`: a linha `game` na tabela de blocos, a página de determinismo na linha `tools` e os contratos novos (`materiais.ts`, `arena.ts`).

- [ ] **Step 4: Gate**

Run: `npm test`
Expected: tsc limpo; 20 arquivos, 197 testes; `tests/replays` sem divergência (os contratos não mudam a física).

- [ ] **Step 5: Commit**

```bash
git add -A src tests LEIA-ME.md
git commit -m "feat(contratos): contorno da roda, materiais, arena, ponta solta e fatos saiu/choque"
```

---

### Tarefa 2 (trilha A, Sonnet): contornos das malhas

Fatia cada roda de metal, clear wheel e track em faixas de 1 mm e mede o raio externo em 128 ângulos. Definição exata: o raio da amostra k é a maior distância ao eixo Y entre os pontos da superfície com ângulo em `[θk − Δ/2, θk + Δ/2)`, com `Δ = 2π/n` e `θk = k·Δ`, de +x para +z; raio 0 se a fatia não tem superfície naquele setor. As fatias começam em `yMin` e têm `alturaFaixa`; a última termina em `yMax`. A superfície é amostrada subdividindo cada triângulo até arestas de no máximo 0,05 mm (os vértices sozinhos não bastam: faces grandes deixariam setores sem ponto). O quadro é o da malha, o mesmo da `Geometria` (as `FONTES` e o `carregarTriangulos` do 1A já aplicam o `recentrar` da RF).

**Files:**
- Create: `pipeline/contorno.ts` (`contornoDe(tri, { n, alturaFaixa })`), `pipeline/medir-contornos.ts` (escreve `data/contornos/<id>.gerado.ts` para as 12 peças `mw-*`, `cw-*`, `tr-*`, com `n = 128` e fatias de 1 mm, no formato `ContornoGerado`, números com 6 algarismos significativos)
- Modify: `package.json` (script `"pipeline:contornos": "node pipeline/medir-contornos.ts"`), `pipeline/LEIA-ME.md`
- Test: `tests/pipeline/contorno.test.ts`

- [ ] **Step 1: Escrever o teste**

`tests/pipeline/contorno.test.ts`:

```ts
// claude---(testes-contorno)
// Contorno externo da peça em fatias: raio da amostra k = maior distância ao eixo Y dos pontos da
// superfície com ângulo em [θk − Δ/2, θk + Δ/2), Δ = 2π/n, θk = kΔ (de +x para +z).
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { contornoDe } from '../../pipeline/contorno.ts';
import { ACERVO, FONTES, carregarTriangulos } from '../../pipeline/fontes.ts';
import { geometriaDe } from '../../pipeline/geometria.ts';

const mm = 0.001;

/** Triângulos (9 números cada) de uma caixa alinhada aos eixos, em m. */
function caixa(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Float64Array {
  const p = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const quads = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
  const t: number[] = [];
  for (const [a, b, c, d] of quads as [number, number, number, number][]) {
    t.push(...p[a]!, ...p[b]!, ...p[c]!, ...p[a]!, ...p[c]!, ...p[d]!);
  }
  return new Float64Array(t);
}

/** Lateral de um cilindro de raio r com s segmentos, de y0 a y1 (sem tampas). */
function cilindro(r: number, y0: number, y1: number, s: number): Float64Array {
  const t: number[] = [];
  for (let i = 0; i < s; i++) {
    const a = (2 * Math.PI * i) / s, b = (2 * Math.PI * (i + 1)) / s;
    const A = [r * Math.cos(a), r * Math.sin(a)] as const, B = [r * Math.cos(b), r * Math.sin(b)] as const;
    t.push(A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1]);
    t.push(A[0], y0, A[1], B[0], y1, B[1], A[0], y1, A[1]);
  }
  return new Float64Array(t);
}

describe('contorno (sintético)', () => {
  it('cilindro: fatias de 1 mm cobrindo a altura, raio constante', () => {
    const faixas = contornoDe(cilindro(10 * mm, 0, 3 * mm, 64), { n: 32, alturaFaixa: 1 * mm });
    expect(faixas).toHaveLength(3);
    expect(faixas[0]!.y0).toBeCloseTo(0, 9);
    expect(faixas[2]!.y1).toBeCloseTo(3 * mm, 9);
    for (const f of faixas) {
      expect(f.raios).toHaveLength(32);
      for (const r of f.raios) {
        expect(r).toBeGreaterThan(10 * mm * Math.cos(Math.PI / 64) - 0.01 * mm);
        expect(r).toBeLessThanOrEqual(10 * mm + 1e-12);
      }
    }
  });

  it('caixa 10 × 4 mm: o raio de cada amostra é o máximo dentro do setor dela', () => {
    const n = 32, meio = Math.PI / n; // meia largura do setor
    const faixas = contornoDe(caixa(-5 * mm, 5 * mm, 0, 1 * mm, -2 * mm, 2 * mm), { n, alturaFaixa: 1 * mm });
    expect(faixas).toHaveLength(1);
    const r = faixas[0]!.raios;
    expect(r[0]!).toBeCloseTo((5 * mm) / Math.cos(meio), 4); // face x = 5
    expect(r[8]!).toBeCloseTo((2 * mm) / Math.cos(meio), 4); // θ = 90°, face z = 2
    expect(r[4]!).toBeCloseTo((2 * mm) / Math.sin(Math.PI / 4 - meio), 4); // θ = 45°, face z = 2
    expect(r[16]!).toBeCloseTo(r[0]!, 6); // simetria
  });

  it('fatia sem material num ângulo fica com raio 0', () => {
    // só um bloco em x > 0: os ângulos do lado de x < 0 não têm superfície
    const faixas = contornoDe(caixa(3 * mm, 5 * mm, 0, 1 * mm, -1 * mm, 1 * mm), { n: 16, alturaFaixa: 1 * mm });
    expect(faixas[0]!.raios[8]).toBe(0);
    expect(faixas[0]!.raios[0]!).toBeGreaterThan(4.9 * mm);
  });
});

/** O carregarTriangulos devolve mm; o contorno do jogo é em metros. */
const emMetros = (tri: Float64Array): Float64Array => tri.map((x) => x * mm);

const temAcervo = existsSync(ACERVO);
const RODAS = FONTES.filter((f) => /^(mw|cw|tr)-/.test(f.id));

describe.skipIf(!temAcervo)('contorno (peças reais)', () => {
  it('há 12 peças com contorno: 4 rodas de metal, 4 clear wheels, 4 tracks', () => {
    expect(RODAS).toHaveLength(12);
  });

  for (const f of RODAS) {
    it(`${f.id}: o maior raio bate com o raioMax da geometria e as fatias cobrem a altura`, () => {
      const tri = carregarTriangulos(f);
      const g = geometriaDe(f, tri);
      const faixas = contornoDe(emMetros(tri), { n: 128, alturaFaixa: 1 * mm });
      const maior = Math.max(...faixas.flatMap((x) => x.raios));
      expect(Math.abs(maior - g.raioMax)).toBeLessThan(0.05 * mm);
      expect(faixas[0]!.y0).toBeCloseTo(g.yMin, 9);
      expect(faixas.at(-1)!.y1).toBeCloseTo(g.yMax, 9);
      expect(faixas.length).toBe(Math.ceil((g.yMax - g.yMin) / mm - 1e-9));
    });
  }

  it('Storm: a fatia do meio tem pelo menos 3 asas (máximos locais com 1 mm de relevo)', () => {
    const f = RODAS.find((x) => x.id === 'mw-storm')!;
    const faixas = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: 1 * mm });
    const r = faixas[Math.floor(faixas.length / 2)]!.raios;
    let asas = 0;
    for (let k = 0; k < r.length; k++) {
      const janela = Array.from({ length: 17 }, (_, j) => r[(k + j - 8 + r.length) % r.length]!);
      if (r[k] === Math.max(...janela) && r[k]! - Math.min(...janela) > 1 * mm) asas++;
    }
    expect(asas).toBeGreaterThanOrEqual(3);
  });

  // Fandom (Energy Ring - L-Drago II): a borracha cobre a maior parte da circunferência e parte do
  // topo. No dump, só a L-Drago II tem duas malhas de corpo; a 1A é a camada de fora (até 23,46 mm).
  it('L-Drago II: a borracha (malha 1A) é a superfície de fora em 60–85% da volta; as outras peças não têm borracha', () => {
    const f = RODAS.find((x) => x.id === 'cw-l-drago-ii')!;
    expect(f.malhaBorracha).toBe('mesh0_CW_L_Drago2_1A_Mat');
    expect(RODAS.filter((x) => x.malhaBorracha !== undefined).map((x) => x.id)).toEqual(['cw-l-drago-ii']);
    const todo = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: 1 * mm });
    const extensao = [todo[0]!.y0, todo.at(-1)!.y1] as const;
    const borracha = contornoDe(emMetros(carregarTriangulos(f, f.malhaBorracha)), { n: 128, alturaFaixa: 1 * mm, extensao });
    expect(borracha).toHaveLength(todo.length);
    borracha.forEach((b, i) => {
      expect(b.y0).toBeCloseTo(todo[i]!.y0, 9);
      b.raios.forEach((r, k) => expect(r).toBeLessThanOrEqual(todo[i]!.raios[k]! + 1e-9));
    });
    let deFora = 0;
    for (let k = 0; k < 128; k++) {
      const fora = Math.max(...todo.map((x) => x.raios[k]!));
      const daBorracha = Math.max(...borracha.map((x) => x.raios[k]!));
      if (daBorracha >= fora - 0.05 * mm) deFora++;
    }
    expect(deFora / 128).toBeGreaterThan(0.6);
    expect(deFora / 128).toBeLessThan(0.85);
  });
});
```

- [ ] **Step 2: Ver falhar** — `npx vitest run tests/pipeline/contorno.test.ts`: FAIL, `pipeline/contorno.ts` não existe.
- [ ] **Step 3: Implementar** `pipeline/contorno.ts` e `pipeline/medir-contornos.ts` (no máximo 200 linhas cada).
- [ ] **Step 4: Ver passar** — 3 sintéticos + 15 com o acervo (12 peças + quantidade + Storm + L-Drago II).
- [ ] **Step 5: Gerar** — `npm run pipeline:contornos`: 12 arquivos em `data/contornos/`; imprime por peça o número de fatias e o maior raio (mm).
- [ ] **Step 6: `npm test` verde e commit**

```bash
git add pipeline data/contornos tests/pipeline/contorno.test.ts package.json
git commit -m "feat(pipeline): contorno das rodas, clear wheels e tracks em fatias de 1 mm × 128 ângulos"
```

---

### Tarefa 3 (trilha B): contorno no sim e roda × chão

`src/sim/contorno.ts` responde, para uma faixa e um ângulo do corpo: o raio (interpolação linear entre amostras), o raio varrido (máximo das amostras numa janela angular — é o CCD da rotação: a 5.000 rpm um bey gira ~15° por tick, e um dente pode atravessar o contato entre dois ticks), a normal da superfície no plano da faixa (radial corrigida pela derivada `dr/dθ`) e o material. `src/sim/contato-roda-chao.ts` testa a borda de baixo e a de cima de cada faixa (o raio máximo da faixa, em 32 ângulos) contra o mapa de altura e devolve o ponto mais fundo, com a normal do chão. Substitui a regra `rodaNoChao` do 1A: a roda passa a raspar no chão e na parede. O `tombou` passa a ser: inclinação acima de 60° com a roda em contato com o chão.

**Files:**
- Create: `src/sim/contorno.ts`, `src/sim/contato-roda-chao.ts`
- Test: `tests/sim/contorno.test.ts` (raio, raio varrido, normal de um contorno em engrenagem sintética; borda contra plano inclinado)

- [ ] Steps: teste → falhar → implementar → passar → commit `feat(sim): contorno da roda e contato roda × chão`.

### Tarefa 4 (trilha B): laço único de impulsos e arena

`src/sim/impulsos.ts` recebe a lista de contatos do tick (`{ a, b | null, ponto, normal, profundidade, atrito, restituicao, raioGiro }`) e resolve todos juntos em `ITERACOES` passadas (Catto): em cada passada, para cada contato, normal → atrito de Coulomb em disco → atrito de giro. A massa efetiva inclui os dois corpos. Com um contato só, faz exatamente as contas do `resolverContatoChao` do 1A, que vira um caso dele. Penetração: contato especulativo (gap negativo permite aproximar até fechar o gap no tick) mais Baumgarte só acima da folga, com a velocidade de correção limitada, para não injetar energia. `src/sim/arena.ts` ganha a checagem do fato `saiu` (centro além de `raioFora`; o corpo fica inativo). `criarMundo` aceita `materiais` e `arena` opcionais (sem `arena`, ninguém sai; sem `materiais`, `tabelaUniforme({ atrito: 0, restituicao: 0 })`).

**Files:**
- Create: `src/sim/impulsos.ts`; Modify: `src/sim/mundo.ts`, `src/sim/contato-chao.ts` (vira gerador de contato), `src/sim/arena.ts`
- Test: `tests/sim/arena.test.ts` (portão 5, abaixo); os testes do 1A continuam passando sem mudança

`tests/sim/arena.test.ts`:

```ts
// claude---(testes-arena)
// Portão 5: a parede devolve e a saída elimina, num estádio sintético.
// Fundo plano até r = 150 mm; parede de 50 mm entre 150 e 170 mm, aberta num setor de 60° em
// torno de θ = 0 (a saída). Fora da grade o chão some.
import { describe, it, expect } from 'vitest';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import type { Arena } from '../../src/sim/arena.ts';
import { saidaNoAngulo } from '../../src/sim/arena.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;
const ARENA: Arena = { raioFora: 0.18, saidas: [{ angulo: 0, largura: 60 * grau }], material: 'plastico' };

function estadioSintetico() {
  const n = 401, passo = 0.001, origem = -0.2;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const x = origem + ix * passo, z = origem + iz * passo;
      const r = Math.hypot(x, z);
      const naSaida = Math.abs(Math.atan2(z, x)) <= 30 * grau;
      alturas[iz * n + ix] = r >= 0.15 && r <= 0.17 && !naSaida ? 0.05 : 0;
    }
  }
  return criarChaoGrade({ n, passo, origem, alturas });
}

/** Bey liso (sem atrito na ponta nem na parede), lançado do centro na direção dada. */
function lancarDoCentro(direcao: number, velocidade: number) {
  const m = criarMundo({
    chao: estadioSintetico(),
    beys: [specTeste({ ponta: { atrito: 0 } })],
    semente: 1,
    materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }),
    arena: ARENA,
  });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300), direcao, velocidade } });
  return m;
}

function rodar(m: ReturnType<typeof lancarDoCentro>, segundos: number): Fato[] {
  const fatos: Fato[] = [];
  for (let i = 0; i < segundos / DT; i++) {
    fatos.push(...passo(m));
    if (!m.corpos[0]!.ativo) break;
  }
  return fatos;
}

describe('arena (portão 5)', () => {
  it('saidaNoAngulo acha a saída pelo ângulo, dando a volta em 2π', () => {
    expect(saidaNoAngulo(ARENA, 10 * grau)).toBe(0);
    expect(saidaNoAngulo(ARENA, 2 * Math.PI - 10 * grau)).toBe(0);
    expect(saidaNoAngulo(ARENA, 90 * grau)).toBeNull();
  });

  it('lançado contra a saída, sai pela saída 0 e para de simular', () => {
    const m = lancarDoCentro(0, 1.5);
    const fatos = rodar(m, 0.5);
    expect(fatos.find((f) => f.tipo === 'saiu')).toMatchObject({ tipo: 'saiu', corpo: 0, saida: 0 });
    expect(m.corpos[0]!.ativo).toBe(false);
  });

  it('lançado contra a parede, volta com parte da velocidade e não sai', () => {
    const v0 = 1.0;
    const m = lancarDoCentro(90 * grau, v0);
    const fatos = rodar(m, 0.4);
    expect(fatos.some((f) => f.tipo === 'saiu')).toBe(false);
    const c = m.corpos[0]!;
    expect(c.v.z).toBeLessThan(-0.25 * v0); // voltou
    expect(c.v.z).toBeGreaterThan(-0.55 * v0); // perdeu energia (e = 0,5 e parte vira giro do corpo)
    expect(Math.hypot(c.p.x, c.p.z)).toBeLessThan(0.15);
  });
});
```

- [ ] Steps: teste → falhar → implementar → passar (portões 1–3 do 1A intactos) → commit `feat(sim): laço único de impulsos, arena e fato saiu`.

### Tarefa 5 (trilha B): bey × bey

`src/sim/contato-beys.ts`: fase larga pela distância entre os eixos contra a soma dos raios máximos das faixas que se sobrepõem em altura; fase estreita amostrando o contorno de cada bey na janela angular voltada para o outro e testando cada ponto contra o contorno varrido do outro (no quadro do outro: faixa pela altura, raio varrido pelo ângulo). O ponto mais fundo dá o contato; a normal é a da superfície do bey que foi penetrado; atrito e restituição vêm de `parDe(materiais, materialA, materialB)`. O primeiro tick de cada contato de um par vira o fato `choque`.

**Files:**
- Create: `src/sim/contato-beys.ts`; Modify: `src/sim/mundo.ts`
- Test: `tests/sim/colisao.test.ts` (portão 4, abaixo)

`tests/sim/colisao.test.ts`:

```ts
// claude---(testes-colisao)
// Portão analítico 4: choque bey × bey em voo (sem chão por perto).
// O impulso de contato é interno ao par: conserva o momento linear horizontal e a componente
// vertical do momento angular total (a gravidade não muda nenhum dos dois), e não cria energia.
import { describe, it, expect } from 'vitest';
import { cross } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { energiaCinetica, omega } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

/** Dois beys a 60 mm, um indo contra o outro, 1 m acima do chão (só caem; o chão não chega). */
/** Faixa centrada no centro de massa (l = 20 mm): o choque frontal é central, sem torque. */
const CENTRADO = contornoDeCilindros([{ raio: 0.022, y0: 0.016, y1: 0.024, material: 'metal' }]);

function emVoo(opcoes: { atrito: number; restituicao: number; omegaA: number; omegaB: number; sentidoB?: 1 | -1; central?: boolean }) {
  const contorno = opcoes.central ? { contorno: CENTRADO } : {};
  const m = criarMundo({
    chao: criarChaoPlano(-1),
    beys: [specTeste(contorno), specTeste({ ...contorno, sentido: opcoes.sentidoB ?? 1 })],
    semente: 1,
    materiais: tabelaUniforme({ atrito: opcoes.atrito, restituicao: opcoes.restituicao }),
  });
  const base = { ...lancamentoParado(0), alturaQueda: 1 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.03, direcao: 0, velocidade: 1, omega: opcoes.omegaA } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.03, direcao: Math.PI, velocidade: 1, omega: opcoes.omegaB } });
  return m;
}

const momentoHorizontal = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => ({ x: s.x + c.spec.massa * c.v.x, z: s.z + c.spec.massa * c.v.z }), { x: 0, z: 0 });
/** componente vertical do momento angular total em torno da origem */
const momentoAngularY = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => s + c.L.y + c.spec.massa * cross(c.p, c.v).y, 0);
/** energia sem a parte vertical da translação (a gravidade só mexe nela) */
const energiaSemQueda = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => s + energiaCinetica(c) - 0.5 * c.spec.massa * c.v.y * c.v.y, 0);

function rodar(m: ReturnType<typeof emVoo>, ticks: number): Fato[] {
  const fatos: Fato[] = [];
  for (let i = 0; i < ticks; i++) fatos.push(...passo(m));
  return fatos;
}

describe('choque bey × bey em voo (portão 4)', () => {
  it('conserva o momento linear horizontal e o momento angular vertical, com giro e atrito', () => {
    const m = emVoo({ atrito: 0.4, restituicao: 0.5, omegaA: 500, omegaB: 400, sentidoB: -1 });
    passo(m); // lançamento
    const P0 = momentoHorizontal(m.corpos), Ly0 = momentoAngularY(m.corpos), E0 = energiaSemQueda(m.corpos);
    const fatos = rodar(m, 80);
    expect(fatos.some((f) => f.tipo === 'choque')).toBe(true);
    const P1 = momentoHorizontal(m.corpos), Ly1 = momentoAngularY(m.corpos);
    const escalaP = 0.04 * 1; // m·v de um bey
    expect(Math.abs(P1.x - P0.x) / escalaP).toBeLessThan(1e-12);
    expect(Math.abs(P1.z - P0.z) / escalaP).toBeLessThan(1e-12);
    expect(Math.abs(Ly1 - Ly0) / Math.abs(Ly0)).toBeLessThan(1e-12);
    expect(energiaSemQueda(m.corpos)).toBeLessThanOrEqual(E0 * (1 + 1e-9));
  });

  it('sem atrito, a velocidade relativa de separação é e vezes a de aproximação', () => {
    // Choque central (faixa centrada no centro de massa): com o ponto fora da altura do centro, parte
    // do impulso vira rotação e a conta fechada não vale. Giro pequeno só para não contar como parado
    // (GIRO_MINIMO); sem atrito, o giro não entra no impulso normal.
    for (const e of [0, 0.5, 0.9]) {
      const m = emVoo({ atrito: 0, restituicao: e, omegaA: 10, omegaB: 10, central: true });
      rodar(m, 80);
      const [a, b] = m.corpos as [Corpo, Corpo];
      const separacao = b.v.x - a.v.x; // antes: −2 m/s
      expect(separacao).toBeGreaterThan(0 - 1e-9);
      expect(separacao).toBeCloseTo(2 * e, 2);
      expect(a.v.z).toBeCloseTo(0, 9);
    }
  });

  it('giro oposto com atrito: o mais rápido perde giro e o mais lento ganha (troca de giro)', () => {
    // A gira 500 horário, B gira 200 anti-horário: no ponto de contato as bordas andam no mesmo
    // sentido e o atrito puxa as duas para a mesma velocidade.
    const m = emVoo({ atrito: 0.8, restituicao: 0.3, omegaA: 500, omegaB: 200, sentidoB: -1 });
    passo(m);
    const [a, b] = m.corpos as [Corpo, Corpo];
    const giroA0 = Math.abs(omega(a).y), giroB0 = Math.abs(omega(b).y);
    rodar(m, 80);
    expect(Math.abs(omega(a).y)).toBeLessThan(giroA0);
    expect(Math.abs(omega(b).y)).toBeGreaterThan(giroB0);
  });

  it('giro igual com atrito: os dois perdem giro e o coice lateral aparece', () => {
    const m = emVoo({ atrito: 0.8, restituicao: 0.3, omegaA: 500, omegaB: 500, sentidoB: 1 });
    passo(m);
    const [a, b] = m.corpos as [Corpo, Corpo];
    const giroA0 = Math.abs(omega(a).y), giroB0 = Math.abs(omega(b).y);
    rodar(m, 80);
    expect(Math.abs(omega(a).y)).toBeLessThan(giroA0);
    expect(Math.abs(omega(b).y)).toBeLessThan(giroB0);
    // o atrito no ponto de contato empurra os dois de lado, em sentidos opostos
    expect(Math.abs(a.v.z)).toBeGreaterThan(0.05);
    expect(Math.sign(a.v.z)).toBe(-Math.sign(b.v.z));
  });
});
```

- [ ] Steps: teste → falhar → implementar → passar → medir ticks/s de 2 beys em contato (registrar no LEIA-ME do sim) → commit `feat(sim): contato bey × bey com contorno varrido e fato choque`.

### Tarefa 6 (trilha B): ponta solta e replays

`src/sim/ponta-solta.ts`: com `ponta.solta`, o raio de giro efetivo do contato da ponta vira `min(atrito·raioGiro, atritoInterno·raioInterno)/atrito`. Teste: duas pontas iguais, uma solta com eixo de baixo atrito, perdem giro na razão prevista (±2%).

- [ ] Steps: teste → falhar → implementar → passar → `npm run replays:regerar` (conferir no log que a divergência só começa depois do primeiro contato da roda) → commit `feat(sim): ponta solta (ES) e replays regerados`.

---

### Tarefa 7 (trilha C, Sonnet, depois do merge da trilha A): content do 1B

- `src/content/contorno-bey.ts`: `contornoDoBey(pecas, alturas, dados)` empilha os contornos gerados de track (topo em `hR`), roda de metal (base em `hR`) e clear wheel (centrada no topo da roda), com os mesmos deslocamentos de `compilarBey`. Material: track `plastico`, roda `metal`, clear wheel `plastico`, exceto onde o contorno gerado tem `borracha` (só a L-Drago II, em `Dados.contornos`): a amostra (faixa, ângulo) é `borracha` quando o raio da borracha é ≥ raio da peça − 0,05 mm. Onde duas peças ocupam a mesma altura, a faixa do bey fica com o maior raio de cada ângulo (e o material dele). Faixas resultantes de 1 mm, sem sobreposição, de baixo para cima; peça sem contorno gerado cai no cilindro.
- Dados: nada de borracha nos dados de autoria (ela vem do contorno gerado; ver divergência 2); `data/parts/tips/es.ts` ganha `atritoInterno: faixa(0.05, 0.30, fonte('literatura', 'POM × PA, eixo sem rolamento'))` e `raioInterno: faixaMm(0.5, 1.5, fonte('estimativa', 'eixo metálico da ES'))`; `data/fisica.ts` ganha `materiais` (seis pares, cada um `{ atrito: faixa, restituicao: faixa }` com fonte; metal-metal atrito 0,2–0,5 e restituição 0,3–0,7; os com borracha atrito 0,6–1,2 e restituição 0,1–0,4; plástico × plástico atrito 0,25–0,5, restituição 0,3–0,6); `data/estadios/bb10.ts` ganha `raioFora: mm(185, fonte('dump-3ds', 'parede externa de 357 mm de diâmetro + margem'))`; `data/regras.ts` com `pontosRingOut: 1`, `pontosSleepOut: 1`, `pontosParaVencer: 3` (spec §5; WBO).
- `compilarEstadio` passa a devolver também a `Arena`: saídas medidas no anel de r = 172 mm (setores onde a altura fica abaixo da metade da altura da parede), `raioFora` do dado, `material: 'plastico'`.
- `compilarMateriais(dados): TabelaMateriais` (com `resolver` e o tuning, chaves `fisica.materiais.<par>.atrito|restituicao`). As regras não se compilam: `Dados.regras` (tipo do content, números simples) tem o mesmo formato do `Regras` do game, e as ferramentas o repassam direto (o content não importa o game).
- Testes (`tests/content/contorno-bey.test.ts`, mais casos em `carregar` e `compilar-estadio`): contorno do Storm Pegasus com faixas contíguas cobrindo de `hR` ao topo da clear wheel; maior raio = raioMax da roda ± 0,05 mm; L-Drago com amostras `borracha` em 60–85% dos ângulos da faixa mais larga da clear wheel e Pegasus sem nenhuma; BB-10 com exatamente 3 saídas, larguras entre 30° e 80°, separadas por ~120°; ES compila com `solta`, `atritoInterno` e `raioInterno`.

- [ ] Steps: testes → falhar → implementar → passar → `npm test` → commit `feat(content): contorno empilhado com borracha, materiais, arena e regras`.

### Tarefa 8 (trilha C, Sonnet): placar

`src/game/placar.ts` e `src/game/LEIA-ME.md`. Tipos `Regras`, `Finalizacao`, `ResultadoRodada`, `Placar`; funções `resultadoDaRodada(fatos, regras)`, `somarRodada(placar, rodada, regras)` e a constante `PLACAR_INICIAL`. Só importa `src/sim/comandos.ts`.

`tests/game/placar.test.ts`:

```ts
// claude---(testes-placar)
// Comportamento 21: placar da saga Metal. O sim relata fatos; o game decide a rodada e a partida.
import { describe, it, expect } from 'vitest';
import type { Fato } from '../../src/sim/comandos.ts';
import { resultadoDaRodada, somarRodada, PLACAR_INICIAL } from '../../src/game/placar.ts';
import type { Regras } from '../../src/game/placar.ts';

const REGRAS: Regras = { pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 3 };
const lancou = (corpo: number): Fato => ({ tick: 0, tipo: 'lancou', corpo });

describe('placar', () => {
  it('rodada sem eliminação ainda não tem resultado', () => {
    expect(resultadoDaRodada([lancou(0), lancou(1)], REGRAS)).toBeNull();
  });

  it('ring out: quem saiu perde; o choque não conta', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 900, tipo: 'choque', a: 0, b: 1, impulso: 0.01, materiais: ['metal', 'metal'] },
      { tick: 1000, tipo: 'saiu', corpo: 1, saida: 2 },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: 0, finalizacao: 'ring-out', tick: 1000, pontos: 1 });
  });

  it('sleep out: quem parou primeiro perde, qualquer que seja o motivo da parada', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 5000, tipo: 'parou', corpo: 0, motivo: 'tombou' },
      { tick: 6000, tipo: 'parou', corpo: 1, motivo: 'sem-giro' },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: 1, finalizacao: 'sleep-out', tick: 5000, pontos: 1 });
  });

  it('os dois eliminados no mesmo tick: empate, sem ponto (relança)', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 7000, tipo: 'parou', corpo: 0, motivo: 'sem-giro' },
      { tick: 7000, tipo: 'saiu', corpo: 1, saida: null },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: null, finalizacao: 'empate', tick: 7000, pontos: 0 });
  });

  it('a ordem dos fatos no array não importa, só o tick', () => {
    const fatos: Fato[] = [
      { tick: 3000, tipo: 'parou', corpo: 1, motivo: 'sem-giro' },
      { tick: 2000, tipo: 'saiu', corpo: 0, saida: 0 },
      lancou(0), lancou(1),
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toMatchObject({ vencedor: 1, finalizacao: 'ring-out', tick: 2000 });
  });

  it('os pontos vêm das regras', () => {
    const regras: Regras = { pontosRingOut: 2, pontosSleepOut: 1, pontosParaVencer: 5 };
    const fatos: Fato[] = [lancou(0), lancou(1), { tick: 10, tipo: 'saiu', corpo: 0, saida: 1 }];
    expect(resultadoDaRodada(fatos, regras)?.pontos).toBe(2);
  });

  it('a partida vai até a pontuação das regras; empate não soma', () => {
    let p = PLACAR_INICIAL;
    p = somarRodada(p, { vencedor: 0, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS);
    p = somarRodada(p, { vencedor: null, finalizacao: 'empate', tick: 1, pontos: 0 }, REGRAS);
    p = somarRodada(p, { vencedor: 1, finalizacao: 'sleep-out', tick: 1, pontos: 1 }, REGRAS);
    p = somarRodada(p, { vencedor: 0, finalizacao: 'sleep-out', tick: 1, pontos: 1 }, REGRAS);
    expect(p.pontos).toEqual([2, 1]);
    expect(p.vencedor).toBeNull();
    p = somarRodada(p, { vencedor: 0, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS);
    expect(p.pontos).toEqual([3, 1]);
    expect(p.vencedor).toBe(0);
    expect(p.rodadas).toHaveLength(5);
    expect(() => somarRodada(p, { vencedor: 1, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS)).toThrow('acabou');
  });
});
```

- [ ] Steps: teste → falhar → implementar → passar → commit `feat(game): placar da saga Metal a partir dos fatos`.

### Tarefa 9 (trilha C, Sonnet): página de determinismo

`src/tools/determinismo/index.html` e `main.ts`: carrega os dados (`carregarDadosNavegador`), lê os replays com `import.meta.glob('/tests/replays/*.json', { eager: true, import: 'default' })`, roda cada um com `rodarReplay` num laço `async` que cede ao navegador a cada replay (`await new Promise(r => setTimeout(r, 0))`; **sem** `requestAnimationFrame`, que não roda com a aba escondida) e escreve no DOM uma linha por replay (`ok` ou `DIVERGIU no tick N`) e, no fim, `#veredito` com `ok` ou `falhou` e o atributo `data-pronto="1"`. Script `"determinismo:navegador": "vite --open /src/tools/determinismo/"`. Teste: o tsc; a conferência no navegador é de quem controla (Tarefa 15).

- [ ] Steps: implementar → `npm run tipos` → commit `feat(tools): página de determinismo no navegador`.

---

### Tarefa 10 (eu): lançamentos, duelo e bancada

- `src/tools/bancada/lancamentos.ts`: `lancamento(spec, lado, estilo)` com os estilos `normal` (10°, 0,5 m/s, giro do `lancadorRpm`), `sliding` (25°, 1,5 m/s), `inclinado` (25°, 0,5 m/s) e `fraco` (60% do giro, 0,3 m/s); o lado 0 lança em (+120 mm, 0) e o 1 em (−120 mm, 0); bey de giro esquerdo usa o lançador esquerdo (direção espelhada) automaticamente (spec §5). `perturbar(params, prng)`: ±5 mm na posição, ±3° na inclinação e na direção, ±8% no giro e na velocidade (o erro do tempo da barra, spec §5), pelo PRNG da semente.
- `src/tools/bancada/duelo.ts`: `rodarDuelo(a, b, semente, opcoes)` → `{ resultado (do game/placar), fatos, ticks, telemetria opcional }`, com teto de 300 s.
- `src/tools/bancada/bench.ts`: `npm run bench -- <a> <b> -n 200 [--estilo-a x] [--estilo-b y]` → tabela de vitórias, finalizações (ring out, sleep out, empate) e duração (mediana, p10, p90).

### Tarefa 11 (eu): fidelidade

`tests/fidelidade/*.fid.ts`, rodados por `npm run fidelidade` (config própria, `vite.fidelidade.config.ts`, include `tests/fidelidade/**/*.fid.ts`). Pegasus = Storm Pegasus 105RF, L-Drago = Meteo L-Drago LW105LF, no BB-10, lançamento `normal` salvo indicação. Métricas e limites fixados **antes** da calibração:

| # | Métrica | Passa se | Sementes |
|---|---|---|---|
| 1 | Pegasus sozinho, 0–5 s: raio do centro r(t) | ≥ 4 máximos locais com relevo ≥ 10 mm (pétalas) e r médio em [100, 150] mm (a rampa do BB-10 começa em ~95 mm; a Tornado Ridge tem 125 mm de raio) | 1–5, todas |
| 2 | Choques com borracha da L-Drago contra o Pegasus | o giro da L-Drago aumenta em ≥ 20% desses choques; controle (mesmo duelo com a L-Drago toda de metal): a fração cai pelo menos à metade | 50 |
| 3 | Pegasus × Pegasus espelhado (giro oposto) contra Pegasus × Pegasus (giro igual), spec sintético só no teste | coice (Δv horizontal médio no choque) do giro igual ≥ 1,3× o do oposto; fração de choques em que um bey ganha giro: oposto ≥ 1,3× igual | 50 cada |
| 7 | Pegasus e L-Drago sozinhos, últimos 2 s antes de parar | a inclinação sobe ≥ 5°, a roda toca o chão antes da parada e a precessão acelera | 1–5 |
| 9 | Pegasus `normal`, `sliding` e `fraco` contra L-Drago `normal` | a maior duração média é ≥ 1,25× a menor, ou a fração de ring out difere ≥ 20 pontos entre dois estilos | 30 por estilo |
| 10 | órbita sozinho; primeiro choque do duelo | Pegasus dá ≥ 2 voltas anti-horárias em 10 s e a L-Drago ≥ 2 horárias; no primeiro choque as velocidades orbitais têm sinais opostos em ≥ 70% das sementes | 1–5; 50 |
| 18 | Pegasus lançado do centro a 1,5 m/s contra o meio de uma parede e contra o meio de cada saída | parede: não sai em 1 s e a velocidade radial inverte; saída: fato `saiu` com o índice dessa saída em 1 s | 1 |
| 21 | 50 duelos | todo duelo termina em ring out, sleep out ou empate antes do teto de 300 s | 50 |
| 22 | duração de Pegasus × L-Drago; de Flame Libra × Rock Leone | mediana do primeiro em [3, 40] s ("em segundos"); mediana do segundo ≥ 60 s ("em minutos") | 200; 10 |
| 23 | vitórias de Pegasus × L-Drago | entre 25% e 75% para cada lado: o mesmo duelo não tem sempre o mesmo vencedor. Não há taxa publicada para esse duelo; a faixa larga só exige variância real | 200 |

### Tarefa 12 (eu): calibração

- `data/calibracao/alvos.ts`, cada alvo com fonte: Storm Pegasus 105RF sozinho (lançamento `normal`) gira de 20 a 69 s (fórum: 20–25 s; outra fonte: 1:09; `medicao-video-audio/RELATORIO.md`); Rock Leone 145WB sozinho gira de 150 a 300 s (Rock Leone DF145WB ≈ 250 s, confiança baixa, `pesquisa-codex/comportamento-e-placares.md`).
- `src/tools/calibrar/`: busca coordenada determinística (seção áurea por chave, dentro da faixa, 2 voltas) sobre as chaves `fisica.arK1`, `fisica.arK2`, `tips.<id>.raioGiro` e `tips.<id>.atrito` das pontas dos alvos. Perda: 0 dentro da faixa do alvo; fora, (log da razão até a borda)². Grava `data/tuning/calibracao.ts` (chave → valor) e imprime quais alvos pesaram e quanto.
- Depois: `npm run replays:regerar` e a bancada dos 4 beys (registrar os novos tempos).

### Tarefa 13 (eu): replays de batalha

Replay `duelo-pegasus-ldrago` (semente 1, 30 s) no `regerar-replays.ts`; `npm test` verde.

### Tarefa 14 (Sonnet): visão de batalha

A visão de depuração ganha: dois beys (teclas 1–4 escolhem o vermelho, Shift+1–4 o azul), o contorno de verdade (cada faixa como um anel extrudado do perfil r(θ), em vez dos cilindros), o ponto e a normal de cada choque (somem em 0,5 s), o HUD com o placar da rodada e o fato que a encerrou. Conferência no navegador por quem controla.

### Tarefa 15 (eu): fechamento

`npm test` inteiro; `npm run fidelidade` com os 10 comportamentos; `npm run determinismo:navegador` com veredito `ok`; replays iguais ao regerar; bench Pegasus × L-Drago, 200 sementes; emenda da spec com as divergências; relatório.
