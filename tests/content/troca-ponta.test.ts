// claude---(sistema-4d) a troca de ponta pelo giro no content: esquema, compilação (cadeia), chaves do catálogo.
import { describe, expect, it } from 'vitest';
import { bey, faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { folhasDaPonta } from '../../src/content/parametros-ponta.ts';
import type { ContatoDaPonta } from '../../src/content/tipos.ts';
import { rigidezInclinacao } from '../../src/content/rigidez-ponta.ts';
import { CILINDROS, modulosMinimos } from './fixtures.ts';

const F = fonte('medicao', 'teste');
const D = fonte('design', 'teste');
const mod = (valor: unknown) => ({ default: valor });
const contato = (forma: ContatoDaPonta['forma'], raioMm: number): ContatoDaPonta => ({
  forma, raio: mm(raioMm, F), atrito: faixa(0.1, 0.45, F), raioGiro: faixaMm(0.02, 0.5, D),
});

function dados(troca: ContatoDaPonta['troca']) {
  return validarModulos({
    ...modulosMinimos(),
    '/data/parts/tips/fd.ts': mod(tip({ id: 'fd', nome: 'FD', massa: g(CILINDROS.tip.gramas, F), geometria: CILINDROS.tip.id, ...contato('flat', 1), troca })),
    '/data/beys/bfd.ts': mod(bey({
      id: 'bfd', nome: 'BFD', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(15, F),
      pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'fd' },
    })),
  });
}

describe('troca de ponta (content)', () => {
  it('compila a troca: limiar em rad/s, a ponta de baixo com a rigidez da forma e do raio dela', () => {
    const d = dados({ abaixoDe: faixaRpm(1000, 2000, D), ponta: contato('borracha', 2) });
    expect(d.erros).toEqual([]);
    const p = compilarBey('bfd', d).ponta;
    expect(p.forma).toBe('flat');
    expect(p.troca!.abaixoDe).toBeCloseTo((1500 * 2 * Math.PI) / 60, 9);
    expect(p.troca!.ponta.forma).toBe('borracha');
    expect(p.troca!.ponta.raio).toBe(0.002);
    expect(p.troca!.ponta.rigidezInclinacao).toBe(rigidezInclinacao(d.fisica!, 'borracha', 0.002, d.tuning));
    expect(p.troca!.ponta.troca).toBeUndefined();
  });

  it('o tuning chega à ponta da troca pela chave tips.<id>.troca.ponta.<campo>', () => {
    const d = dados({ abaixoDe: faixaRpm(1000, 2000, D), ponta: contato('borracha', 2) });
    const t = { ...d, tuning: { ...d.tuning, 'tips.fd.troca.ponta.atrito': 0.4, 'tips.fd.troca.abaixoDe': 120 } };
    const p = compilarBey('bfd', t).ponta;
    expect(p.troca!.ponta.atrito).toBe(0.4);
    expect(p.troca!.abaixoDe).toBe(120);
  });

  it('cadeia: cada limiar menor que o de cima; ao contrário é erro', () => {
    const cadeia = (a: number, b: number) => dados({
      abaixoDe: faixaRpm(a, a, D), ponta: { ...contato('bola', 6), troca: { abaixoDe: faixaRpm(b, b, D), ponta: contato('afiada', 0.7) } },
    });
    const p = compilarBey('bfd', cadeia(3000, 1500)).ponta;
    expect(p.troca!.ponta.troca!.ponta.forma).toBe('afiada');
    expect(() => compilarBey('bfd', cadeia(1500, 3000))).toThrow(/tips\.fd\.troca\.ponta\.troca\.abaixoDe .*menor que o da troca de cima/);
  });

  it('sem troca, a ponta não tem o campo (o spec de hoje)', () => {
    expect('troca' in compilarBey('b1', validarModulos(modulosMinimos())).ponta).toBe(false);
  });

  it('catálogo: as folhas da troca e das variantes, com o limiar em rad/s', () => {
    const d = dados({ abaixoDe: faixaRpm(1000, 2000, D), ponta: contato('borracha', 2) });
    const chaves: string[] = [];
    folhasDaPonta('fd', { ...d.tips.get('fd')!, variantes: { s: contato('afiada', 0.7) } }, (k, _v, campo, u) => chaves.push(`${k}|${u ?? campo}`));
    expect(chaves).toEqual([
      'tips.fd.raio|raio', 'tips.fd.atrito|atrito', 'tips.fd.raioGiro|raioGiro',
      'tips.fd.troca.abaixoDe|rad/s', 'tips.fd.troca.ponta.raio|raio', 'tips.fd.troca.ponta.atrito|atrito', 'tips.fd.troca.ponta.raioGiro|raioGiro',
      'tips.fd.variantes.s.raio|raio', 'tips.fd.variantes.s.atrito|atrito', 'tips.fd.variantes.s.raioGiro|raioGiro',
    ]);
  });
});
