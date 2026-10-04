// claude---(diag-fins) a ferramenta de diagnóstico de fins roda, o orçamento de giro fecha e o observador não muda o sim
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { avancar, novaRodada } from '../../src/tools/visao/batalha.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import { Coletor } from '../../src/tools/diag/fins/coletor.ts';
import { contextoDoEstadio, rodarBatalha } from '../../src/tools/diag/fins/batalha.ts';
import { causasPorConfronto, orcamentoPorGrupo } from '../../src/tools/diag/fins/agregar.ts';
import { distribuicaoEventos } from '../../src/tools/diag/fins/agregar-eventos.ts';
import { secaoRelatorio } from '../../src/tools/diag/fins/relatorio.ts';
import { FONTES, type Registro } from '../../src/tools/diag/fins/tipos.ts';

const dados = await carregarDadosNode();
const A = 'storm-pegasus-105rf', B = 'rock-leone-145wb';

describe('diag-fins: orçamento de giro', () => {
  const ctx = contextoDoEstadio(dados, 'lab-padrao');
  // 2 sementes, 1 confronto, lados alternados; teto curto para o portão (o fechamento vale com qualquer teto)
  const regs: Registro[] = [1, 2].map((s) => rodarBatalha(ctx, 'lab-padrao', 'ataque × defesa', s % 2 === 0 ? [B, A] : [A, B], s * 7919, { tetoS: 8 }));

  it('a soma das fontes fecha em giro inicial − giro final (±2%) e o resíduo do solver é ≤ 2%', () => {
    for (const r of regs) for (const l of r.lado) {
      const perda = l.inicial - l.final, soma = FONTES.reduce((a, f) => a + l.fontes[f], 0);
      expect(perda).toBeGreaterThan(20); // houve perda para medir
      expect(Math.abs(soma - perda)).toBeLessThanOrEqual(0.02 * perda);
      expect(Math.abs(l.fontes.residuo)).toBeLessThanOrEqual(0.02 * perda);
    }
  });

  it('agrega e escreve o relatório sem número solto', () => {
    expect(causasPorConfronto(regs).find((c) => c.confronto === 'todos')!.n).toBe(2);
    const todos = orcamentoPorGrupo(regs).find((o) => o.grupo === 'todos')!;
    expect(FONTES.reduce((a, f) => a + todos.fontesPct[f], 0)).toBeCloseTo(100, 6);
    expect(distribuicaoEventos(regs)[0]!.eventos).toBeGreaterThan(0);
    const md = secaoRelatorio(regs, 'teste');
    expect(md).toContain('Causa do fim por confronto e estádio');
    expect(md).toContain('Orçamento de perda de giro');
    expect(md).not.toContain('NaN');
  });
});

describe('diag-fins: o observador só lê', () => {
  for (const [rotulo, neutro] of [['arcade', false], ['física pura', true]] as const) {
    it(`o hash do mundo é idêntico com e sem observador (${rotulo})`, () => {
      const ctx = contextoDoEstadio(dados, 'bb10');
      const hash = (observado: boolean): string => {
        const r = novaRodada(ctx, A, B, 7919, neutro ? ARCADE_NEUTRO : undefined);
        if (observado) r.mundo.observador = new Coletor(2, r.mundo.dt, r.mundo.arcade.giroPonta);
        for (let i = 0; i < 6000; i++) avancar(r, ctx); // 3 s de sim: lançamento, choques e a parte do arcade
        return hashMundo(r.mundo);
      };
      expect(hash(true)).toBe(hash(false));
    });
  }
});
