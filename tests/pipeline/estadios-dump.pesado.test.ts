// claude---(leva-estadios-dump)
// claude---(testes-camadas) L2 (pesada): lê o acervo; roda por npm run testes:pesados e pelo portão, não no vitest comum (vite.config.ts).
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerObj } from '../../pipeline/malha.ts';
import { ESTADIOS_DUMP, gerarAlturasDump, triangulosDaFonte } from '../../pipeline/estadios-dump.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts'; // claude---(testes-camadas)

const BB2 = join(ACERVO, 'dump-3ds', 'obj', 'stadium', 'bb_2', 'bb_2.obj');
const PASTA = join(ACERVO, 'dump-3ds', 'obj', 'stadium');
const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const vertices = (arquivo: string): number[][] =>
  readFileSync(arquivo, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('v ')).map((l) => l.split(/\s+/).slice(1, 4).map(Number));

describeAssets('estádios do dump do 3DS: pipeline', ausentes(BB2), () => {
  it('os mapas gerados em data/ são os que o pipeline gera hoje (1 mm, σ 1,5 mm, 0,01 mm por unidade)', async () => {
    for (const e of ESTADIOS_DUMP) {
      const arq = resolve(join(raiz, 'data', 'estadios', `${e.id}.alturas.gerado.ts`));
      const gravado: AlturasGeradas = (await import(pathToFileURL(arq).href)).default;
      const { dados } = gerarAlturasDump(e);
      expect(gravado).toEqual(dados);
      expect(gravado).toMatchObject({ id: e.id, n: 2 * e.raio + 1, passoMm: 1, origemMm: -e.raio, unidadeMm: 0.01, sigmaMm: 1.5 });
      expect(Buffer.from(gravado.base64, 'base64').byteLength).toBe(gravado.n ** 2 * 2);
    }
  });

  it('a escala é a do bb_1: o hexágono do bb_2 e do bb_3 tem a mesma caixa (446,04 mm) da base do bb_1, sem fator', () => {
    const caixa = (obj: string, mesh: number): number => {
      const m = triangulosDaFonte({ obj, incluir: [mesh] }).triangulos[0]!;
      let max = 0;
      for (let i = 0; i < m.length; i += 3) max = Math.max(max, Math.abs(m[i]!));
      return 2 * max;
    };
    expect(caixa('bb_1', 6)).toBeCloseTo(446.04, 1);
    expect(caixa('bb_2', 6)).toBeCloseTo(caixa('bb_1', 6), 6);
    expect(caixa('bb_3', 7)).toBeCloseTo(caixa('bb_1', 6), 6);
  });

  it('bb_5: o flipper fixo, na pose da malha, fica sob o chão e não muda o mapa', () => {
    const e = ESTADIOS_DUMP.find((x) => x.id === 'dump-bb5')!;
    expect(e.fontes.map((f) => f.obj)).toEqual(['bb_5_BB_5', 'bb_5_flipper']);
    const flipper = triangulosDaFonte(e.fontes[1]!).triangulos[0]!;
    let topo = -Infinity;
    for (let i = 1; i < flipper.length; i += 3) topo = Math.max(topo, flipper[i]!);
    expect(topo).toBeCloseTo(15.04, 2); // o chão do centro está em 16,3 mm
    const com = gerarAlturasDump(e).dados, sem = gerarAlturasDump(e, [e.fontes[0]!]).dados;
    expect(com.base64).toBe(sem.base64);
    expect(com.malhas).toHaveLength(sem.malhas.length + 1);
  });

  it('nenhuma malha oculta nem decalque entra: as listas dão o nº de malhas esperado', () => {
    const n: Record<string, number> = { 'dump-bb2': 7, 'dump-bb3': 10, 'dump-bb4': 26, 'dump-bb4-sem-bolsos': 6, 'dump-bb5': 7, 'dump-bb6': 6 };
    for (const e of ESTADIOS_DUMP) expect(gerarAlturasDump(e).dados.malhas, e.id).toHaveLength(n[e.id]!);
  });
});

describeAssets('demo1208/stadium.bcres: duplicata do bb_1…bb_4', ausentes(BB2, join(PASTA, 'demo1208', 'stadium_BB_4')), () => {
  const demo = (k: number): number[][] => vertices(join(PASTA, 'demo1208', `stadium_BB_${k}`, `stadium_BB_${k}.obj`));
  const dump = (k: number): number[][] => vertices(join(PASTA, `bb_${k}`, `bb_${k}.obj`));
  const maxDif = (a: number[][], b: number[][], eixo: number): number => a.reduce((m, v, i) => Math.max(m, Math.abs(v[eixo]! - 10 * b[i]![eixo]!)), 0);

  it('BB_1 a BB_3: mesmos vértices, ×10 (cm → mm); só o y sobe 0,14 mm', () => {
    for (const k of [1, 2, 3]) {
      expect(demo(k)).toHaveLength(dump(k).length);
      expect(maxDif(dump(k), demo(k), 0)).toBeLessThan(0.001);
      expect(maxDif(dump(k), demo(k), 2)).toBeLessThan(0.001);
      expect(maxDif(dump(k), demo(k), 1)).toBeLessThan(0.15);
    }
  });

  it('BB_4: o bb_4 com tudo 4,8 mm mais baixo (y) e sem os 4 enfeites blinn5 (4 × 28 triângulos)', () => {
    const ler = (f: string) => lerObj(readFileSync(f, 'utf8'));
    const a = ler(join(PASTA, 'bb_4', 'bb_4.obj')), b = ler(join(PASTA, 'demo1208', 'stadium_BB_4', 'stadium_BB_4.obj'));
    const nome = (n: string): string => n.replace(/^mesh\d+_/, '');
    // demo mesh0…21 = bb_4 mesh0…21; demo mesh22 (o anel) = bb_4 mesh26; os blinn5 (22–25) só existem no bb_4
    const par = (i: number): number => (i < 22 ? i : i + 4);
    expect(a.filter((m) => nome(m.nome) === 'blinn5')).toHaveLength(4);
    expect(b.filter((m) => nome(m.nome) === 'blinn5')).toHaveLength(0);
    for (const [i, m] of b.entries()) {
      const o = a.find((x) => x.nome.startsWith(`mesh${par(i)}_`))!;
      expect(m.triangulos.length, m.nome).toBe(o.triangulos.length);
      for (let k = 0; k < m.triangulos.length; k++) {
        const dif = o.triangulos[k]! - 10 * m.triangulos[k]!;
        // y: 4,80 mm em tudo, menos 48 dos 96 vértices da borda de cada bolso (mesh6/10/14/18, blinn3), 0,29 mm mais altos no demo (4,51)
        if (k % 3 === 1) {
          expect(dif).toBeGreaterThan(4.5);
          expect(dif).toBeLessThan(4.81);
        } else expect(Math.abs(dif)).toBeLessThan(0.001);
      }
    }
  });
});
