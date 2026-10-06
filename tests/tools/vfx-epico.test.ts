// claude---(vfx-epico) a direção épica (?epico=1, desligada): a sigla D (o look de impacto segue inteiro), matéria que cresce
// com o nível, as cores dos dois beys no choque, e cada evento desenha alguma coisa (a direção padrão não desenha nada)
import { describe, expect, it } from 'vitest';
import { EPICO } from '../../src/tools/visao/vfx/direcoes/epico.ts';
import { IMPACTO } from '../../src/tools/visao/vfx/direcoes/impacto.ts';
import { DIRECOES, epicoNaUrl } from '../../src/tools/visao/vfx/direcoes/index.ts';
import { fimEpicoNaUrl } from '../../src/tools/visao/impacto/fim-epico.ts';
import { Particulas, P, CAMPOS } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import { Pincel } from '../../src/tools/visao/vfx/direcoes/pincel.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';

const lance = (s: Partial<Lance> = {}): Lance => (
  { x: 0.05, y: 0.03, z: 0, nx: 1, ny: 0, nz: 0, lado: 0, cor: [1, 0, 0], outra: [0, 0, 1], classe: 'metal', vel: 1.2, vx: 0.8, vz: 0.6, piso: 0.01, ...s }
);
const pincel = () => {
  const luz = new Particulas(4000), mat = new Particulas(2000), fte = new Particulas(500); return { p: new Pincel(luz, mat, fte), luz, mat, fte };
};
const total = (x: ReturnType<typeof pincel>) => x.luz.n + x.mat.n + x.fte.n;

describe('direção épica', () => {
  it('desligada é a padrão de sempre; ligada só com ?epico=1, que também liga o fim épico', () => {
    expect(DIRECOES[0]).toBe(IMPACTO); // no Node não há location: a padrão
    expect(EPICO.sigla).toBe(IMPACTO.sigla);
    expect(EPICO.palco).toEqual(IMPACTO.palco);
    expect(epicoNaUrl('?epico=1')).toBe(true);
    expect(epicoNaUrl('')).toBe(false);
    expect(fimEpicoNaUrl('?epico=1')).toBe(true);
  });
  it('choque: o toque de metal estala pouco (o de borracha, nada); do toque ao fortíssimo, cada nível desenha mais que o anterior', () => {
    expect(total((() => { const x = pincel(); EPICO.choque(x.p, lance({ classe: 'borracha' }), 0); return x; })())).toBe(0);
    const n = [0, 1, 2, 3, 4].map((nv) => { const x = pincel(); EPICO.choque(x.p, lance(), nv as 0 | 1 | 2 | 3 | 4); return total(x); });
    for (let i = 1; i < n.length; i++) expect(n[i]!).toBeGreaterThan(n[i - 1]!);
  });
  it('o flash do choque leva as cores dos DOIS beys (por cima de tudo)', () => {
    const x = pincel();
    EPICO.choque(x.p, lance(), 3);
    const cores = Array.from({ length: x.fte.n }, (_, i) => [x.fte.d[i * CAMPOS + P.r]!, x.fte.d[i * CAMPOS + P.b]!]);
    expect(cores.some(([r, b]) => r! > 0.9 && b! < 0.5)).toBe(true); // puxado para o vermelho (lado 0)
    expect(cores.some(([r, b]) => b! > 0.9 && r! < 0.5)).toBe(true); // puxado para o azul (o outro)
  });
  it('nada aditivo (o claro some no estádio branco) e a borracha não solta estrela nem faísca: nuvem nas duas cores e farelo', () => {
    const m = pincel();
    EPICO.choque(m.p, lance(), 4);
    expect(m.luz.n).toBe(0);
    const x = pincel();
    EPICO.choque(x.p, lance({ classe: 'borracha' }), 2);
    expect(x.fte.n).toBe(0);
    expect(x.mat.n).toBeGreaterThan(0);
  });
  it('todos os eventos desenham (a padrão não desenha nenhum): atrito, parede, poeira correndo, voo, pouso, ring out, sleep out', () => {
    const casos: ((p: Pincel) => unknown)[] = [
      (p) => EPICO.atrito(p, lance(), 0.1), (p) => EPICO.parede(p, lance(), 3, 0), (p) => EPICO.poeira(p, lance({ vel: 1.5 }), 0.1),
      (p) => EPICO.voo(p, lance(), 1, 1 / 60), (p) => EPICO.pouso(p, lance()), (p) => EPICO.ringOut(p, lance()), (p) => EPICO.parou(p, lance()),
    ];
    for (const c of casos) { const x = pincel(); c(x.p); expect(total(x)).toBeGreaterThan(0); }
    expect(EPICO.ringOut(pincel().p, lance())).toBeGreaterThan(0); // o ring out pede tremor
  });
});
