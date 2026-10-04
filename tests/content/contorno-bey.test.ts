// claude---(content-teste-contorno-bey)
// Contorno empilhado do bey: contratos de empilhamento (sintéticos) e os 4 beys reais.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { resolver } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { contornoDoBey } from '../../src/content/contorno-bey.ts';
import { fatiasDaPeca } from '../../src/content/contorno-peca.ts';
import type { ContornoGerado } from '../../src/content/formatos-gerados.ts';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { pilhaDoBey } from '../../src/content/pilha-bey.ts'; // claude---(pilha-assento)
import { CILINDROS, geometriaCilindro } from './fixtures.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
// claude---(faxina) a carga dos dados saiu do beforeAll (o hook de 10 s estourava sob carga) e a compilação de cada bey é feita uma vez só
const dados: Dados = await carregarDadosNode(raiz);
const compilados = new Map<string, ReturnType<typeof compilarBey>>();
const compilar = (id: string) => compilados.get(id) ?? compilados.set(id, compilarBey(id, dados)).get(id)!;
const mm = 1e-3;
const C = CILINDROS;
const pecasSinteticas = () => ({
  track: { id: C.track.id, geo: geometriaCilindro(C.track) },
  roda: { id: C.mw.id, geo: geometriaCilindro(C.mw) },
  clearWheel: { id: C.cw.id, geo: geometriaCilindro(C.cw) },
});
const semContornos = { contornos: new Map<string, ContornoGerado>() };
// claude---(pilha-assento) contornoDoBey recebe os deslocamentos; aqui, os do empilhamento sintético (track com o topo
// em hR, roda com a base em hR, clear wheel centrada em mwTopo)
const deslocamentos = (hR: number, mwTopo: number) => {
  const p = pecasSinteticas();
  return { track: hR - p.track.geo.yMax, roda: hR - p.roda.geo.yMin, clearWheel: mwTopo - (p.clearWheel.geo.yMin + p.clearWheel.geo.yMax) / 2 };
};

/** Fração dos ângulos com alguma amostra `borracha` (em qualquer faixa). */
function fracaoComBorracha(faixas: readonly FaixaContorno[]): number {
  const n = faixas[0]!.raios.length;
  let com = 0;
  for (let k = 0; k < n; k++) if (faixas.some((f) => f.materiais[k] === 'borracha')) com++;
  return com / n;
}

describe('contornoDoBey: empilhamento (sintético)', () => {
  const hR = 0.015;
  const mwTopo = hR + 0.006;

  it('sem contornos gerados cai nos cilindros de raioMax, em fatias de 1 mm contíguas', () => {
    const f = contornoDoBey(pecasSinteticas(), deslocamentos(hR, mwTopo), semContornos);
    // da base da track (hR − 10,5 mm) ao topo da clear wheel (mwTopo + 1 mm)
    expect(f[0]!.y0).toBeCloseTo(hR - 0.0105, 12);
    expect(f.at(-1)!.y1).toBeCloseTo(mwTopo + 0.001, 12);
    for (let i = 1; i < f.length; i++) expect(f[i]!.y0).toBe(f[i - 1]!.y1);
    for (const x of f.slice(0, -1)) expect(x.y1 - x.y0).toBeCloseTo(0.001, 12);
    expect(f.at(-1)!.y1 - f.at(-1)!.y0).toBeLessThanOrEqual(0.001 + 1e-12);
    const raioEm = (y: number) => f.find((x) => x.y0 <= y && y < x.y1)!;
    expect(raioEm(hR - 0.005).raios[0]).toBeCloseTo(0.008, 12); // track
    expect(raioEm(hR - 0.005).materiais[0]).toBe('plastico');
    expect(raioEm(hR + 0.002).raios[0]).toBeCloseTo(0.023, 12); // roda de metal
    expect(raioEm(hR + 0.002).materiais[0]).toBe('metal');
    // [mwTopo − 1 mm, mwTopo) : roda (23 mm) e clear wheel (21 mm) se sobrepõem → maior raio, material dele
    expect(raioEm(mwTopo - 0.0005).raios[0]).toBeCloseTo(0.023, 12);
    expect(raioEm(mwTopo - 0.0005).materiais[0]).toBe('metal');
    expect(raioEm(mwTopo + 0.0005).raios[0]).toBeCloseTo(0.021, 12); // só a clear wheel
    expect(raioEm(mwTopo + 0.0005).materiais[0]).toBe('plastico');
  });

  it('altura sem nenhuma peça vira raio 0 com material plastico', () => {
    // clear wheel 3 mm acima da roda: a altura [hR + 6 mm, hR + 8 mm) fica vazia
    const f = contornoDoBey(pecasSinteticas(), deslocamentos(hR, mwTopo + 0.003), semContornos);
    for (let i = 1; i < f.length; i++) expect(f[i]!.y0).toBe(f[i - 1]!.y1); // sem buracos na lista
    const vazias = f.filter((x) => x.raios.every((r) => r === 0));
    expect(vazias.length).toBeGreaterThanOrEqual(1);
    for (const x of vazias) expect(x.materiais.every((m) => m === 'plastico')).toBe(true);
    expect(Math.max(...f.flatMap((x) => [...x.raios]))).toBeCloseTo(0.023, 12);
  });

  it('peças com n diferentes lançam erro', () => {
    const faixa = (n: number) => [{ y0: 0, y1: 0.001, raios: new Array<number>(n).fill(0.01) }];
    const contornos = new Map<string, ContornoGerado>([
      [C.mw.id, { id: C.mw.id, origem: 't', n: 128, faixas: faixa(128) }],
      [C.cw.id, { id: C.cw.id, origem: 't', n: 64, faixas: faixa(64) }],
    ]);
    expect(() => contornoDoBey(pecasSinteticas(), deslocamentos(hR, mwTopo), { contornos })).toThrow(/mesmo n/);
  });

  it('um contorno gerado de n = 128 numa peça põe as outras (cilindro) em 128 amostras', () => {
    const geo = geometriaCilindro(C.mw);
    const raios = Array.from({ length: 128 }, (_, k) => 0.02 + 0.001 * (k % 2));
    const contornos = new Map<string, ContornoGerado>([[C.mw.id, {
      id: C.mw.id, origem: 't', n: 128,
      faixas: [{ y0: geo.yMin, y1: geo.yMax, raios }],
    }]]);
    const f = contornoDoBey(pecasSinteticas(), deslocamentos(hR, mwTopo), { contornos });
    for (const x of f) {
      expect(x.raios).toHaveLength(128);
      expect(x.materiais).toHaveLength(128);
    }
    const naRoda = f.find((x) => x.y0 >= hR && x.y1 <= hR + 0.004)!;
    expect(naRoda.raios[0]).toBeCloseTo(0.02, 12);
    expect(naRoda.raios[1]).toBeCloseTo(0.021, 12);
  });
});

describe('contornoDoBey: beys reais', () => {
  it('os dados carregam sem erros', () => expect(dados.erros).toEqual([]));

  /** Geometrias de cada peça e a pilha, como o compilarBey as acha. claude---(pilha-assento) */
  function pecasDoBey(id: string) {
    const bey = dados.beys.get(id)!;
    const geo = (mapa: Map<string, { geometria: string }>, pid: string) => dados.geometrias.get(mapa.get(pid)!.geometria)!;
    // claude---(sistema-4d) o bey de fundo 4D não tem track: a peça de baixo do contorno é a ponta
    const tr = bey.pecas.track !== undefined ? geo(dados.tracks, bey.pecas.track) : geo(dados.tips, bey.pecas.tip);
    const mw = geo(dados.metalWheels, bey.pecas.metalWheel);
    const cw = geo(dados.clearWheels, bey.pecas.clearWheel);
    const hR = resolver(bey.alturaDaRoda, `${id}.alturaDaRoda`, dados.tuning);
    const dy = pilhaDoBey(id, dados);
    return { tr, mw, cw, hR, dy, topo: Math.max(mw.yMax + dy.roda, cw.yMax + dy.clearWheel) };
  }

  it('Storm Pegasus: faixas contíguas de 1 mm, de baixo da track ao topo da clear wheel', () => {
    const { tr, mw, hR, dy, topo } = pecasDoBey('storm-pegasus-105rf');
    const f = compilar('storm-pegasus-105rf').contorno;
    expect(f[0]!.y0).toBeCloseTo(tr.yMin + dy.track!, 9);
    expect(f[0]!.y0).toBeLessThan(hR);
    expect(f.at(-1)!.y1).toBeCloseTo(topo, 9);
    for (let i = 1; i < f.length; i++) expect(f[i]!.y0).toBe(f[i - 1]!.y1);
    for (const x of f.slice(0, -1)) expect(x.y1 - x.y0).toBeCloseTo(0.001, 9);
    for (const x of f) {
      expect(x.raios).toHaveLength(128);
      expect(x.materiais).toHaveLength(128);
    }
    // o maior raio é o da roda de metal, e a faixa cobre todo o intervalo [hR, topo]
    const maior = Math.max(...f.flatMap((x) => [...x.raios]));
    expect(Math.abs(maior - mw.raioMax)).toBeLessThanOrEqual(0.05 * mm);
    const naRoda = f.find((x) => x.y0 <= hR + 0.003 && hR + 0.003 < x.y1)!;
    expect(naRoda.materiais.every((m) => m === 'metal')).toBe(true);
  });

  it('o raio máximo bate com o raioMax da peça mais larga nos 4 beys', () => {
    for (const id of dados.beys.keys()) {
      const { tr, mw, cw } = pecasDoBey(id);
      const maior = Math.max(...compilar(id).contorno.flatMap((x) => [...x.raios]));
      expect(Math.abs(maior - Math.max(tr.raioMax, mw.raioMax, cw.raioMax))).toBeLessThanOrEqual(0.05 * mm);
    }
  });

  it('L-Drago: borracha só da clear wheel, em parte dos ângulos; Pegasus e os outros sem borracha', () => {
    const id = 'meteo-l-drago-lw105lf';
    const f = compilar(id).contorno;
    const fracao = fracaoComBorracha(f);
    console.log(`L-Drago: fração de ângulos com borracha no bey = ${fracao.toFixed(4)}`);
    expect(fracao).toBeGreaterThan(0);
    expect(fracao).toBeLessThan(0.85);

    // toda amostra borracha do bey tem, na clear wheel, uma faixa com borracha no mesmo ângulo e raio
    const { mw, cw, dy: pilha } = pecasDoBey(id);
    expect(mw.id).not.toBe(cw.id);
    const dy = pilha.clearWheel;
    const gerado = dados.contornos.get(cw.id)!;
    for (const x of f) {
      for (let k = 0; k < x.raios.length; k++) {
        if (x.materiais[k] !== 'borracha') continue;
        const vem = gerado.faixas.some((s, i) =>
          s.y0 + dy < x.y1 && s.y1 + dy > x.y0 && s.raios[k] === x.raios[k] &&
          (gerado.borracha![i]!.raios[k] ?? 0) > 0);
        expect(vem).toBe(true);
      }
    }

    for (const outro of ['storm-pegasus-105rf', 'rock-leone-145wb', 'flame-libra-t125es']) {
      const g = compilar(outro).contorno;
      expect(g.some((x) => x.materiais.includes('borracha'))).toBe(false);
    }
  });

  it('clear wheel da L-Drago sozinha: borracha em 60–85% dos ângulos da faixa mais larga', () => {
    const { cw } = pecasDoBey('meteo-l-drago-lw105lf');
    const f = fatiasDaPeca({ id: cw.id, geo: cw }, 0, 'plastico', dados.contornos, 128);
    const larga = f.reduce((a, b) => (Math.max(...b.raios) > Math.max(...a.raios) ? b : a));
    const fracao = larga.materiais.filter((m) => m === 'borracha').length / larga.materiais.length;
    console.log(`L-Drago: clear wheel sozinha, faixa mais larga: ${fracao.toFixed(4)} de borracha`);
    expect(fracao).toBeGreaterThanOrEqual(0.6);
    expect(fracao).toBeLessThanOrEqual(0.85);
  });

  // claude---(beys-lote-a) as asas de borracha do R145 (y 3 a 8 mm no quadro da peça) chegam ao contorno do bey
  it('Rock Zurafa: borracha em toda a volta, só na altura das asas do R145', () => {
    const { dy } = pecasDoBey('rock-zurafa-r145wb');
    const f = compilar('rock-zurafa-r145wb').contorno;
    expect(fracaoComBorracha(f)).toBe(1);
    for (const x of f.filter((s) => s.materiais.includes('borracha'))) {
      expect(x.y0).toBeGreaterThanOrEqual(dy.track! + 0.003 - 1e-9);
      expect(x.y1).toBeLessThanOrEqual(dy.track! + 0.009 + 1e-9);
    }
  });
});
