// claude---(modos-motor) fase 2: os modos novos com os dados reais. Gravity Destroyer (Counter × Defense pelo anel girado 180°, × 2 sentidos), Beat Lynx
// (as 3 alturas do TH170) e Storm Aquario 100HF/S (Hole Flat × Spike pela variante da ponta). Cada um muda a spec onde a fonte diz e deixa o resto igual.
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const N = 128; // amostras por volta do contorno gerado
const mod = (id: string, modo?: string) => compilarBey(id, dados, modo);
type Spec = ReturnType<typeof mod>;
/** O que o modo não pode mexer: a massa, a inércia, o centro, a ponta, o raio da roda e o sentido. */
const igual = (a: Spec, b: Spec) => [a.massa, a.I1, a.I3, a.l, a.ponta, a.roda, a.sentido];

describe.each(['gravity-destroyer-ad145wd', 'gravity-destroyer-ad145wd-v2'])('%s: Counter × Defense, nos 2 sentidos', (id) => {
  it('os 4 modos: o Counter (a malha) primeiro, com os ids de sempre, e o Defense com o anel girado 180°', () => {
    expect(dados.erros).toEqual([]);
    const modos = dados.beys.get(id)!.modos!;
    expect(modos.map((m) => m.id)).toEqual(['direita', 'esquerda', 'direita-defense', 'esquerda-defense']);
    expect(modos.map((m) => m.sentido)).toEqual(['direita', 'esquerda', 'direita', 'esquerda']);
    expect(modos.map((m) => m.giroDaClear === undefined)).toEqual([true, true, false, false]);
    for (const m of modos.slice(2)) expect(resolverGiro(m.giroDaClear!)).toBeCloseTo(Math.PI, 12);
  });
  it('o Defense gira só o contorno do anel (64 das 128 amostras): massa, inércia, ponta e sentido ficam', () => {
    for (const lado of ['direita', 'esquerda']) {
      const counter = mod(id, lado), defense = mod(id, `${lado}-defense`);
      expect(igual(defense, counter)).toEqual(igual(counter, defense));
      expect(defense.massa).toBe(counter.massa);
      expect(defense.sentido).toBe(counter.sentido);
      expect(defense.contorno.map((f) => f.y0)).toEqual(counter.contorno.map((f) => f.y0));
      let mudaram = 0;
      counter.contorno.forEach((f, i) => {
        const g = defense.contorno[i]!;
        if (g.raios.every((r, k) => r === f.raios[k])) return; // faixa só do frame metálico (ou de onde o anel não passa do metal): não gira
        mudaram++;
      });
      expect(mudaram).toBeGreaterThan(0);
      expect(mudaram).toBeLessThan(counter.contorno.length);
    }
  });
  it('os dois sentidos do Defense só trocam o sinal do giro; o Counter é o jogo padrão', () => {
    const d = mod(id, 'direita-defense'), e = mod(id, 'esquerda-defense');
    expect([d.sentido, e.sentido]).toEqual([1, -1]);
    expect({ ...e, sentido: 1 }).toEqual(d);
    expect(mod(id)).toEqual(mod(id, 'direita'));
  });
  it('a pose da malha é a Counter: os olhos da Gravity ficam sob as protuberâncias curtas do anel, não sob as longas', () => {
    // as protuberâncias do metal (as de maior raio, ~23,8 mm) e as longas do anel (~22,5 mm) por ângulo, olhando de cima (máximo entre as faixas).
    const c = dados.contornos;
    const topo = (peca: string): number[] => Array.from({ length: N }, (_, k) => Math.max(...c.get(peca)!.faixas.map((f) => f.raios[k]!)));
    const metal = topo('mw-gravity'), anel = topo('cw-destroyer');
    // centro de cada grupo de 3 (período de 120° = N/3 amostras), por soma de vetores dos excessos
    const centro = (xs: number[], limiar: number): number => {
      let sx = 0, sy = 0;
      xs.forEach((r, k) => { if (r > limiar) { sx += Math.cos(((2 * Math.PI) / N) * k * 3); sy += Math.sin(((2 * Math.PI) / N) * k * 3); } });
      return (Math.atan2(sy, sx) / 3 + (2 * Math.PI) / 3) % ((2 * Math.PI) / 3);
    };
    const olho = centro(metal, 0.0233), longa = centro(anel, 0.021);
    const dif = (a: number, b: number): number => { const d = Math.abs(a - b) % ((2 * Math.PI) / 3); return Math.min(d, (2 * Math.PI) / 3 - d); };
    // olho × longa: ~51° (a metade do período é 60°); olho × curta: ~9° (a curta fica a 60° da longa)
    expect(dif(olho, longa) * (180 / Math.PI)).toBeGreaterThan(40);
  });
});

/** O valor do giro em rad (Medida: o si; Faixa: o meio). */
function resolverGiro(v: { si: number } | { min: number; max: number }): number {
  return 'si' in v ? v.si : (v.min + v.max) / 2;
}

describe('Beat Lynx TH170WD: as 3 alturas do track', () => {
  const ID = 'beat-lynx-th170wd';
  it('o track declara a faixa 17,0 a 22,0 mm, e a altura de fábrica (17,0) está nela', () => {
    const t = dados.tracks.get('th170')!;
    expect([t.faixaDeAltura!.de.si * 1000, t.faixaDeAltura!.ate.si * 1000]).toEqual([17, 22]);
    expect(t.altura.si * 1000).toBe(17);
  });
  it('3 modos; o 17,0 é o jogo padrão; 19,5 e 22,0 sobem a roda 2,5 e 5,0 mm sobre a ponta', () => {
    expect(dados.beys.get(ID)!.modos!.map((m) => m.id)).toEqual(['altura-170', 'altura-195', 'altura-220']);
    const base = mod(ID, 'altura-170');
    expect(mod(ID)).toEqual(base);
    const mPonta = dados.tips.get('wd')!.massa.si;
    for (const [modo, sobe] of [['altura-195', 2.5], ['altura-220', 5.0]] as const) {
      const s = mod(ID, modo), d = sobe / 1000;
      expect(s.roda.alturaBase - base.roda.alturaBase).toBeCloseTo(d, 12);
      expect(s.l - base.l).toBeCloseTo((d * (base.massa - mPonta)) / base.massa, 12); // tudo sobe Δ, menos a ponta
      expect([s.massa, s.I3, s.ponta, s.sentido]).toEqual([base.massa, base.I3, base.ponta, base.sentido]);
      expect(s.I1).toBeGreaterThan(base.I1); // o centro sobe, a ponta fica: o eixo transversal pesa mais
    }
  });
});

describe('Storm Aquario 100HF/S: Hole Flat × Spike pela variante da ponta', () => {
  const V1 = 'storm-aquario-100hf-s', V2 = 'storm-aquario-100hf-s-v2';
  it('v1: o modo 0 é o Hole Flat (flat); o Spike é afiado e leva o contato do hf-s-v2 (a família stamina, declarada)', () => {
    expect(dados.beys.get(V1)!.modos!.map((m) => m.id)).toEqual(['hf', 's']);
    const hf = mod(V1, 'hf'), s = mod(V1, 's');
    expect(mod(V1)).toEqual(hf);
    expect(hf.ponta.forma).toBe('flat');
    expect(s.ponta.forma).toBe('afiada');
    expect(s.ponta).toEqual(mod(V2).ponta); // o mesmo contato da ponta que a calibração mede no v2 (família stamina)
    expect([s.massa, s.I1, s.I3, s.l, s.contorno, s.sentido]).toEqual([hf.massa, hf.I1, hf.I3, hf.l, hf.contorno, hf.sentido]);
  });
  it('v2: o modo 0 é o Spike (o STL do dono); o Hole Flat leva o contato do hf-s (a família flatPlastico e o patch dele)', () => {
    expect(dados.beys.get(V2)!.modos!.map((m) => m.id)).toEqual(['s', 'hf']);
    const s = mod(V2, 's'), hf = mod(V2, 'hf');
    expect(mod(V2)).toEqual(s);
    expect(s.ponta.forma).toBe('afiada');
    expect(hf.ponta.forma).toBe('flat');
    expect(hf.ponta).toEqual(mod(V1).ponta); // inclui o patch da calibração (tips.hf-s.raioGiro): se a calibração mudar o patch, o v2 HF pede o dele
    expect([hf.massa, hf.I1, hf.I3, hf.l, hf.contorno, hf.sentido]).toEqual([s.massa, s.I1, s.I3, s.l, s.contorno, s.sentido]);
  });
});
