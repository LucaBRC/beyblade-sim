// claude---(consertos-pequenos)
import { describe, expect, it } from 'vitest';
import { origemDaRevanche } from '../../src/tools/visao/selecao/historico.ts';
import type { Escolha } from '../../src/tools/visao/selecao/escolha.ts';

const pecas = (t: string) => ({ face: 'f', clearWheel: 'c', metalWheel: 'm', track: t, tip: 'p' }) as unknown as Escolha['pecas'];
const fab: Record<string, Escolha['pecas']> = { 'bey-a': pecas('x'), 'bey-b': pecas('y') };
const existe = (id: string) => id in fab;
const pecasDe = (id: string) => fab[id];

describe('revanche com combo apagado', () => {
  it('bey que existe passa direto, sem aviso', () => {
    expect(origemDaRevanche({ origem: 'bey-a', pecas: fab['bey-a']! }, existe, ['bey-a', 'bey-b'], pecasDe)).toEqual({ id: 'bey-a', aviso: null });
  });
  it('combo apagado cai no bey de fábrica de mesmas peças, com aviso', () => {
    const r = origemDaRevanche({ origem: 'combo-1', pecas: fab['bey-b']! }, existe, ['bey-a', 'bey-b'], pecasDe);
    expect(r.id).toBe('bey-b');
    expect(r.aviso).toContain('combo-1');
  });
  it('sem peças iguais, cai no primeiro de fábrica, com aviso', () => {
    const r = origemDaRevanche({ origem: 'combo-2', pecas: pecas('z') }, existe, ['bey-a', 'bey-b'], pecasDe);
    expect(r.id).toBe('bey-a');
    expect(r.aviso).not.toBeNull();
  });
});
