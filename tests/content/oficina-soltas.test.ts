// claude---(oficina-soltas)
// Roda sem bey de fábrica (peça solta): a Oficina monta com o `giro` do dado (padrão direita) e a altura da pilha, sem o atalho do bey.
// A peça de teste é uma cópia (id novo) de uma roda de data/, criada aqui: nada em data/.
import { describe, expect, it } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { hRPelaFolga, montarCombo } from '../../src/content/oficina-combo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const comTeste = (giro?: 'direita' | 'esquerda'): Dados => ({
  ...dados,
  metalWheels: new Map(dados.metalWheels).set(
    'solta-teste', { ...dados.metalWheels.get('storm')!, id: 'solta-teste', nome: 'Solta de teste', ...(giro ? { giro } : {}) }
  ),
});
const pecas = { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'solta-teste', track: '105', tip: 'wd' };

describe('oficina: roda sem bey de fábrica', () => {
  it('sem `giro`: monta com track e ponta comuns, gira para a direita e a altura é a da pilha (folga ponta × track)', () => {
    const d = comTeste();
    const r = montarCombo(d, pecas);
    expect(r.ok, r.ok ? '' : r.erros.join('; ')).toBe(true);
    if (!r.ok) return;
    expect(r.spec.sentido).toBe(1);
    expect(r.bey.sentido).toBe('direita');
    expect(r.resumo.alturaDaRoda).toBeCloseTo(hRPelaFolga(d, r.bey.pecas), 12);
    expect(r.resumo.alturaDaRoda).toBeGreaterThan(0.012);
    expect(r.resumo.alturaDaRoda).toBeLessThan(0.018);
    expect(r.resumo.alturaTotal).toBeGreaterThan(r.resumo.alturaDaRoda);
    expect(r.avisos.join()).toMatch(/alturaDaRoda estimada pela folga/);
    expect(r.resumo.massa).toBeGreaterThan(0);
  });

  it('com `giro: esquerda`: sai com giro esquerdo; e só encaixa com peças esquerdas (esquerdo só com esquerdo)', () => {
    const d = comTeste('esquerda');
    const mistura = montarCombo(d, pecas); // face e clear wheel do Pegasus: bey direito
    expect(mistura.ok).toBe(false);
    if (!mistura.ok) expect(mistura.erros.join('\n')).toMatch(/giro esquerdo só com giro esquerdo/);
    // esquerdo só com esquerdo: face e clear wheel soltas (sem dono, sem sentido); track 100 e ponta hf são de beys dos dois giros
    const d2: Dados = {
      ...d,
      faces: new Map(d.faces).set('face-solta', { ...d.faces.get('pegasus')!, id: 'face-solta' }),
      clearWheels: new Map(d.clearWheels).set('clear-solta', { ...d.clearWheels.get('pegasus')!, id: 'clear-solta' }),
    };
    const r = montarCombo(d2, { face: 'face-solta', clearWheel: 'clear-solta', metalWheel: 'solta-teste', track: '100', tip: 'hf' });
    expect(r.ok, r.ok ? '' : r.erros.join('; ')).toBe(true);
    if (r.ok) { expect(r.spec.sentido).toBe(-1); expect(r.bey.sentido).toBe('esquerda'); }
  });

  it('roda que está em bey de fábrica continua tirando o sentido do bey (o `giro` do dado não manda)', () => {
    const d: Dados = { ...dados, metalWheels: new Map(dados.metalWheels).set('storm', { ...dados.metalWheels.get('storm')!, giro: 'esquerda' }) };
    const r = montarCombo(d, dados.beys.get('storm-pegasus-105rf')!.pecas);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.spec.sentido).toBe(1);
  });

  it('a pilha não fecha (fundo 4D sem bey de fábrica com esse fundo): recusa com mensagem clara', () => {
    const tips = new Map(dados.tips).set('4d-solto', { ...dados.tips.get('x-d')!, id: '4d-solto' });
    const r = montarCombo({ ...comTeste(), tips }, { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'solta-teste', tip: '4d-solto' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros.join('\n')).toMatch(/não está em nenhum bey de fábrica: sem altura de montagem de referência/);
  });
});
