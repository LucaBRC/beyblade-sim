// claude---(pos-rodada)
import { describe, it, expect } from 'vitest';
import { textoAviso } from '../../src/tools/visao/aviso-resultado.ts';
import type { Rodada } from '../../src/tools/visao/batalha.ts';

const rodada = (resultado: Rodada['resultado'], fatos: Rodada['fatos'], pos = true): Rodada =>
  ({ resultado, fatos, mundo: { posRodada: pos ? {} : null } }) as unknown as Rodada;

describe('aviso do resultado', () => {
  it('sem resultado, nada', () => expect(textoAviso(rodada(null, []))).toBeNull());

  it('ring-out: quem venceu, por quê, e que o vencedor segue', () => {
    const t = textoAviso(rodada({ vencedor: 0, finalizacao: 'ring-out', tick: 9, pontos: 2 }, [{ tick: 9, tipo: 'saiu', corpo: 1, saida: null }]))!;
    expect(t.titulo).toBe('VERMELHO VENCE');
    expect(t.detalhe).toBe('RING-OUT: azul saiu do estádio · +2 pontos · o vencedor segue girando · R recomeça');
  });

  it('sleep-out sem pós-rodada e empate', () => {
    const t = textoAviso(
      rodada({ vencedor: 1, finalizacao: 'sleep-out', tick: 5, pontos: 1 }, [{ tick: 5, tipo: 'parou', corpo: 0, motivo: 'sem-giro' }], false)
    )!;
    expect(t.titulo).toBe('AZUL VENCE');
    expect(t.detalhe).toBe('SLEEP-OUT: vermelho parou de girar · +1 ponto · R recomeça');
    expect(textoAviso(rodada({ vencedor: null, finalizacao: 'empate', tick: 5, pontos: 0 }, []))!.titulo).toBe('EMPATE');
  });
});
