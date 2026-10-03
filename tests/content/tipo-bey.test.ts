// claude---(janela-arcade)
// O tipo oficial do bey (ataque, defesa, stamina, equilíbrio) no dado: obrigatório, com fonte, e presente nos beys reais.
import { describe, it, expect } from 'vitest';
import { validarModulos } from '../../src/content/carregar.ts';
import { TIPOS_BEY } from '../../src/content/tipos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { modulosMinimos } from './fixtures.ts';

const B1 = '/data/beys/b1.ts';
type Mod = { default: Record<string, unknown> };
const comBey = (mudar: (b: Record<string, unknown>) => Record<string, unknown>) => {
  const m = modulosMinimos();
  m[B1] = { default: mudar({ ...(m[B1] as Mod).default }) };
  return validarModulos(m);
};

describe('tipo do bey', () => {
  it('o fixture carrega com tipo e fonte do tipo', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    expect(d.beys.get('b1')?.tipo).toBe('ataque');
  });

  it('sem tipo, o bey é recusado e o erro aponta o campo', () => {
    const d = comBey(({ tipo: _t, ...b }) => b);
    expect(d.beys.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/beys/b1.ts → tipo'))).toBe(true);
  });

  it('tipo fora da lista (ex.: o inglês "balance") é recusado', () => {
    const d = comBey((b) => ({ ...b, tipo: 'balance' }));
    expect(d.beys.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/beys/b1.ts → tipo'))).toBe(true);
  });

  it('sem a fonte do tipo, o bey é recusado', () => {
    const d = comBey(({ fonteTipo: _f, ...b }) => b);
    expect(d.beys.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/beys/b1.ts → fonteTipo'))).toBe(true);
  });

  // claude---(janela-arcade) a wiki da WBO também vale (o lote A citava a WBO no cabeçalho)
  it('todo bey de data/ tem tipo válido e fonte na Beywiki (beyblade.fandom.com) ou na wiki da WBO', async () => {
    const d = await carregarDadosNode(process.cwd());
    expect(d.beys.size).toBeGreaterThan(0);
    for (const b of d.beys.values()) {
      expect(TIPOS_BEY).toContain(b.tipo);
      expect(b.fonteTipo.ref).toMatch(/^https?:\/\/(beyblade\.fandom\.com\/wiki\/|wiki\.worldbeyblade\.org\/)/);
    }
  });
});
