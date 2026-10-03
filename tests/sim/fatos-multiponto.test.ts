// claude---(fatos-multiponto)
// Fatos de contato com o manifold de vários pontos, numa cena determinística que GARANTE o multiponto.
// Saiu do duelo de referência (fatos-contato.test.ts): lá o 1º par com 2+ pontos ativos no mesmo tick dependia da
// trajetória e foi do tick 5303 (1º choque) para o 27797 quando o mapa do BB-10 ganhou a crista em ressalto; outras
// trilhas também mudam a trajetória. Aqui dois beys de perfil com cintura (duas bordas, 15–17 e 21–23 mm) batem
// de frente no chão plano: cada borda dá um ponto (a mesma cena do teste da cintura em manifold.test.ts).
import { describe, it, expect } from 'vitest';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

type Contato = Extract<Fato, { tipo: 'contato' }>;

function cintura() {
  return contornoDeCilindros([
    { raio: 0.022, y0: 0.015, y1: 0.017, material: 'metal' },
    { raio: 0.02, y0: 0.017, y1: 0.021, material: 'plastico' },
    { raio: 0.022, y0: 0.021, y1: 0.023, material: 'borracha' },
  ]).flatMap((f) => Array.from({ length: Math.round((f.y1 - f.y0) / 0.001) }, (_, k) => ({ ...f, y0: f.y0 + k * 0.001, y1: f.y0 + (k + 1) * 0.001 })));
}

describe('fato contato com o manifold (cena garantida)', () => {
  it('um fato por ponto ativo, e há par com 2+ pontos no mesmo tick (manifold ligado, padrão)', () => {
    const contorno = cintura();
    const m = criarMundo({
      chao: criarChaoPlano(-1), beys: [specTeste({ contorno }), specTeste({ contorno, sentido: -1 })], semente: 1,
      materiais: tabelaUniforme({ atrito: 0.3, restituicao: 0.5 }), fatosContato: { cada: 1 },
    });
    const base = { ...lancamentoParado(0), alturaQueda: 1, velocidade: 0.5 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.025, direcao: 0, omega: 300 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: Math.PI, omega: 300 } });
    let maxPorPar = 0;
    for (let t = 0; t < 200; t++) {
      const fatos = passo(m).filter((f): f is Contato => f.tipo === 'contato');
      const u = m.ultimoPasso!;
      const ativos = u.impulsos.filter((j) => j > 0).length;
      expect(fatos.length).toBe(ativos); // um fato por ponto com jn > 0, no total
      const par = u.coleta.pares[0];
      const beyBey = par ? u.impulsos.slice(par.inicio, par.fim).filter((j) => j > 0).length : 0;
      expect(fatos.filter((f) => f.par === 'bey-bey').length).toBe(beyBey); // e no par bey × bey
      maxPorPar = Math.max(maxPorPar, beyBey);
    }
    expect(maxPorPar).toBeGreaterThanOrEqual(2);
  });
});
