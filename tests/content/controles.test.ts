// claude---(controles-manuais) data/controles.ts: carrega, compila para SI e traz a fonte do arena em todo número
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { CAMPOS_CONTROLES } from '../../src/content/controles.ts';

const dados = await carregarDadosNode();

describe('controles (golpes manuais)', () => {
  it('o arquivo valida e todo campo é faixa com fonte de design', () => {
    expect(dados.erros).toEqual([]);
    const c = dados.controles as unknown as Record<string, Record<string, { min: number; max: number; fonte: { tipo: string; ref: string } }>>;
    for (const [g, campos] of Object.entries(CAMPOS_CONTROLES)) {
      for (const k of campos) {
        expect(c[g]![k]!.fonte.tipo, `${g}.${k}`).toBe('design');
        expect(c[g]![k]!.fonte.ref + (c[g]![k]!.fonte as { nota?: string }).nota, `${g}.${k}`).toMatch(k === 'ligado' ? /toggle/ : /arena/); // claude---(gameplay-v2) o toggle é escolha do dono, não do arena
      }
    }
  });
  it('compila os números do arena em SI (o tuning de partida está dentro das faixas)', () => {
    const c = compilarControles(dados)!;
    expect(c.investida).toMatchObject({ custo: 1, duracao: 2.2, impulso: 0.25, ataque: 1.45, defesa: 0.8 });
    expect(c.bloqueio).toMatchObject({ custo: 0.65, duracao: 2, ataque: 0.35, defesa: 2.4, coice: 0.35, atrito: 2.2, devolve: 1.35, perfeitoS: 0.3, perfeitoMult: 2.2 });
    expect(c.desvio).toMatchObject({ custo: 0.45, duracao: 1.6, impulso: 0.35, ataque: 0.4, defesa: 2, coice: 1.1, atrito: 0.45 });
    expect(c.barra).toEqual({ inicial: 0.5, enchePorSegundo: 0.2, porBatida: 0.11 });
  });
  it('sem o arquivo, nada (sem golpes)', () => expect(compilarControles({ ...dados, controles: null })).toBeNull());
});
