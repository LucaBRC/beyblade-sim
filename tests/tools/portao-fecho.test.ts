// claude---(testes-camadas)
// O gatilho dos pesados tem dono: todo arquivo que um *.pesado.test.ts importa, direta ou indiretamente, tem de disparar a camada pesada.
// Sem isto, um pesado que passa a importar coisa nova deixaria o portão dizer "nenhum arquivo toca a camada pesada" sem ser verdade (Crítico, passo 5).
// O fecho de imports é calculado aqui pelo AST do TypeScript (o extrator de tests/arquitetura), independente do extrator do portão.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dependenciasDe } from '../arquitetura/fronteiras-ast.ts';
import { decidirPesados } from '../../src/tools/portao/gatilho.ts';
import { fechoDosPesados } from '../../src/tools/portao/fecho.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const rel = (p: string): string => relative(RAIZ, p).replace(/\\/g, '/');

/** Os mesmos arquivos que o vite.pesados.config.ts roda (tests/**\/*.pesado.test.ts). */
function pesados(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : pesados(p);
    return e.name.endsWith('.pesado.test.ts') ? [p] : [];
  });
}

const SUFIXOS = ['', '.ts', '.mjs', '.cjs', '.js', '.json', '/index.ts', '/index.js'];
function resolver(de: string, alvo: string): string | null {
  if (!alvo.startsWith('.')) return null; // pacote ou node:, que o package.json (regra do gatilho) cobre
  const base = resolve(dirname(de), alvo);
  for (const s of SUFIXOS) if (existsSync(base + s) && statSync(base + s).isFile()) return base + s;
  return null;
}

interface Fecho { readonly arquivos: ReadonlySet<string>; readonly semAlvo: readonly string[]; readonly naoResolvidos: readonly string[] }

function fecho(raizes: readonly string[]): Fecho {
  const vistos = new Set<string>(), semAlvo: string[] = [], naoResolvidos: string[] = [], pilha = [...raizes];
  while (pilha.length) {
    const f = pilha.pop()!;
    if (vistos.has(f)) continue;
    vistos.add(f);
    if (!/\.(ts|mjs|cjs|js)$/.test(f)) continue; // json e afins são folhas
    for (const d of dependenciasDe(readFileSync(f, 'utf8'))) {
      if (d.alvo === null) { semAlvo.push(`${rel(f)} (${d.forma})`); continue; } // template ou variável: o teste não sabe seguir, e diz
      const r = resolver(f, d.alvo);
      if (r) pilha.push(r);
      else if (d.alvo.startsWith('.') && (d.forma === 'import' || d.forma === 'import-dinamico')) naoResolvidos.push(`${rel(f)} → ${d.alvo}`);
    }
  }
  return { arquivos: new Set([...vistos].map(rel)), semAlvo, naoResolvidos };
}

const PESADOS = pesados(join(RAIZ, 'tests'));
const FECHO = fecho(PESADOS); // o do AST do TypeScript: o oráculo
const DO_PORTAO = fechoDosPesados(RAIZ); // o do portão (fecho.ts)
const decide = (arquivo: string) => decidirPesados({ arquivos: [arquivo], glbEmDesacordo: [], tudo: false, fecho: DO_PORTAO });

/**
 * Os únicos imports de caminho calculado do fecho (conferidos à mão): todos carregam data/**.ts (a pasta `data`, e `geometria` ou `estadios` dentro dela),
 * que o gatilho cobre inteira (regra ^data/). Um import calculado NOVO quebra o teste: quem o escreveu decide se ele é coberto ou vira regra.
 */
const CARREGAM_DE_DATA = [
  'src/tools/node/carregar-dados.ts (import-dinamico)',
  'tests/pipeline/bb10.pesado.test.ts (import-dinamico)',
  'tests/pipeline/estadios-dump.pesado.test.ts (import-dinamico)',
  'tests/pipeline/estadios-outros.pesado.test.ts (import-dinamico)',
  'tests/pipeline/geometrias.pesado.test.ts (import-dinamico)',
];

describe('o gatilho dos pesados cobre o fecho de imports dos *.pesado.test.ts', () => {
  it('o fecho é de verdade: acha os pesados e o que eles importam, e o teste sabe seguir todo import', () => {
    expect(PESADOS.length).toBeGreaterThanOrEqual(14);
    expect(FECHO.arquivos.size).toBeGreaterThan(150);
    const conhecidos = [
      'tests/sim/arcade-amortecimento.pesado.test.ts', 'src/tools/visao/batalha.ts', 'src/game/investida.ts', 'tests/pipeline/exige-assets.ts',
    ];
    for (const f of conhecidos) expect(FECHO.arquivos.has(f), f).toBe(true);
    expect(FECHO.naoResolvidos, 'import relativo que não aponta para um arquivo').toEqual([]);
  });

  it('os imports de caminho calculado do fecho são só os que carregam data/ (que o gatilho cobre inteira); um novo quebra o teste', () => {
    expect([...FECHO.semAlvo].sort()).toEqual(CARREGAM_DE_DATA);
    for (const item of CARREGAM_DE_DATA) {
      const arquivo = item.replace(/ \(.*$/, '');
      expect(readFileSync(join(RAIZ, arquivo), 'utf8'), `${arquivo} deve montar o caminho a partir de 'data'`).toContain("'data'");
    }
    expect(decide('data/estadios/x.alturas.gerado.ts').roda).toBe(true);
    expect(decide('data/geometria/x.gerado.ts').roda).toBe(true);
  });

  it('CADA arquivo do fecho dispara a camada pesada (nenhuma lista de exceções)', () => {
    const ignorados = [...FECHO.arquivos].filter((f) => !decide(f).roda);
    expect(ignorados, `${ignorados.length} arquivo(s) que os pesados importam e o gatilho ignora`).toEqual([]);
  });

  it('o extrator do portão acha tudo o que o AST do TypeScript acha, e só mais o require do createRequire (que o AST não segue)', () => {
    const faltam = [...FECHO.arquivos].filter((f) => !DO_PORTAO.has(f));
    expect(faltam, 'o fecho do portão não tem estes arquivos').toEqual([]);
    // diff.ts faz createRequire(import.meta.url)('…/politica.cjs'): o callee não é o identificador `require`, e o dependenciasDe não o vê
    // claude---(pacote-no-portao) o pacote-recursos.pesado importa electron/recursos.mjs, que importa o politica.cjs por `import`: o AST já o alcança, então o
    // portão só pode ter a mais o alvo do createRequire (hoje ele já vem pelo AST e a lista a mais fica vazia), e o portão continua tendo o arquivo
    expect(DO_PORTAO.has('electron/politica.cjs')).toBe(true);
    expect([...DO_PORTAO.keys()].filter((f) => !FECHO.arquivos.has(f) && f !== 'electron/politica.cjs')).toEqual([]);
  });

  it('o motivo nomeia o teste pesado que importa o arquivo, e interface e docs não rodam os pesados', () => {
    const d = decide('src/game/investida.ts');
    expect(d.roda).toBe(true);
    expect(d.motivos[0]).toMatch(/^src\/game\/investida\.ts: importado pelos testes pesados \(via tests\/.+\.pesado\.test\.ts\)$/);
    for (const livre of ['docs/parametros.md', 'tests/tools/painel-b.test.ts', 'src/tools/visao/janela-j.ts']) {
      expect(DO_PORTAO.has(livre), `${livre} não deveria estar no fecho`).toBe(false);
      expect(decide(livre).roda, livre).toBe(false);
    }
  });
});
