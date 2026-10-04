// claude---(soleira-ajuste)
// A soleira dos bolsos do arena como ajuste (`estadios.arena.soleira`, mm, 0 a 7, padrão 5): a compilação soma
// (valor − assada) × perfil à grade assada. Com 5 a grade sai bit a bit igual; 0 e 7 mexem só na boca dos bolsos.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import type { Dados } from '../../src/content/carregar.ts';

const dados = await carregarDadosNode();
const CHAVE = 'estadios.arena.soleira';
const comSoleira = (mm: number): Dados => ({ ...dados, tuning: { ...dados.tuning, [CHAVE]: mm / 1000 } });
const semCampo = (): Dados => {
  const { soleira: _fora, ...resto } = dados.estadios.get('arena')!;
  return { ...dados, estadios: new Map(dados.estadios).set('arena', resto) };
};
const bytes = (a: Float64Array): Uint8Array => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);

describe('soleira do arena como ajuste', () => {
  it('com 5 mm a grade sai bit a bit igual à do caminho antigo (sem o campo)', () => {
    const antes = compilarEstadio('arena', semCampo()).alturas, agora = compilarEstadio('arena', comSoleira(5)).alturas;
    expect(Buffer.from(bytes(agora)).equals(Buffer.from(bytes(antes)))).toBe(true);
  });

  for (const mm of [0, 7]) {
    it(`com ${mm} mm só mudam células na boca dos bolsos; saídas e raio de fora iguais`, () => {
      const g0 = compilarEstadio('arena', dados), g = compilarEstadio('arena', comSoleira(mm));
      let mudou = 0, fora = 0;
      for (let i = 0; i < g.alturas.length; i++) {
        if (g.alturas[i] === g0.alturas[i]) continue;
        mudou++;
        const x = g.origem + (i % g.n) * g.passo, z = g.origem + Math.floor(i / g.n) * g.passo;
        const r = Math.hypot(x, z), ang = Math.atan2(z, x);
        const q = Math.PI / 2, d = (((ang - Math.PI / 4) % q) + q) % q, dBolso = Math.min(d, q - d);
        if (!(dBolso <= 0.18 && r >= 0.205 && r <= 0.230)) fora++;
      }
      expect(mudou).toBeGreaterThan(1000);
      expect(fora).toBe(0);
      const a = compilarArena('arena', comSoleira(mm));
      expect(a.saidas).toHaveLength(4);
      for (const s of a.saidas) expect(Math.abs(s.largura / 2 - 0.15)).toBeLessThan(0.01);
      expect(a.raioFora).toBeCloseTo(0.2326, 4);
    });
  }
});
