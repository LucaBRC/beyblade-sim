// claude---(g2-ancora) revisão total G2: com o STA relativo, a perda passiva do v3 é relativa à vida mediana do elenco de hoje
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { atributosDoModelo } from '../../src/content/atributos-status.ts';

const base = await carregarDadosNode();
const mediana = (x: number[]) => { const s = [...x].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]!; };
/** pas · STA = vida / vida de referência, de cada bey do elenco */
function razoes(staRelativa: number): number[] {
  const dados = { ...base, tuning: { ...base.tuning, 'arcade.atributos.staRelativa': staRelativa } };
  const k = compilarParamsAtributos(dados)!;
  // claude---(opcoes-j) sem o argumento do modelo (era 2; o v3 é o único)
  return [...dados.beys.keys()].map((id) => { const a = atributosDoModelo(dados, id, k); return (a.pas ?? 1) * a.sta; });
}

describe('G2: a vida de referência da perda passiva', () => {
  it('com o STA relativo, a vida mediana do elenco vale 1 (a calibração não leva todo mundo ao teto)', () => {
    expect(mediana(razoes(1))).toBeGreaterThan(0.9);
    expect(mediana(razoes(1))).toBeLessThan(1.1);
  });
  it('desligado: a âncora congelada de antes (a razão é a vida ÷ 33,07 s)', () => {
    expect(mediana(razoes(0))).toBeGreaterThan(mediana(razoes(1)));
  });
});
