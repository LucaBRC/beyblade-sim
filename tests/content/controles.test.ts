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
        // claude---(gameplay-v2) o toggle é escolha do dono, não do arena claude---(controles-manuais) as fases da Investida são do plano v2
        expect(c[g]![k]!.fonte.ref + (c[g]![k]!.fonte as { nota?: string }).nota, `${g}.${k}`).toMatch(k === 'ligado' ? /toggle/ : /arena|gameplay v2/);
      }
    }
  });
  it('compila os números do arena em SI (o tuning de partida está dentro das faixas)', () => {
    const c = compilarControles(dados)!;
    // claude---(controles-manuais) a força vem do impulso; as fases do plano v2
    expect(c.investida).toMatchObject(
      { custo: 1, duracao: 0.7, impulso: 0.7, ataque: 1.3, defesa: 1, tetoChoque: 3, preparacaoS: 0.25, recuperacaoS: 0.6, recuperacaoErroS: 1.1 }
    );
    expect(c.bloqueio).toMatchObject(
      { custo: 0.65, duracao: 2, ataque: 0.35, defesa: 3, coice: 0.15, atrito: 4, devolve: 1.35, perfeitoS: 0.3, perfeitoMult: 2.2 }
    );
    expect(c.desvio).toMatchObject({ custo: 0.45, duracao: 1.6, impulso: 0.7, ataque: 0.5, defesa: 2, coice: 1.1, atrito: 0.45 });
    // claude---(golpes-patch) valores de 04-10 claude---(batalha-ativa) vazia: o toggle desligado
    expect(c.barra).toEqual({ inicial: 0.7, enchePorSegundo: 0.3, porBatida: 0.11, vazia: 0 });
  });
  it('sem o arquivo, nada (sem golpes)', () => expect(compilarControles({ ...dados, controles: null })).toBeNull());
});
