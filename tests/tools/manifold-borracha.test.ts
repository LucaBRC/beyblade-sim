// claude---(manifold)
// A borracha da L-Drago sobressai só 0,2–0,4 mm do metal: com um ponto só, o ponto é o mais fundo, borracha
// ou metal. Com o manifold, a borracha a até 0,4 mm do ponto mais fundo entra como ponto próprio. Cena do
// diagnóstico: Pegasus × L-Drago em pé, giros opostos (os dois sentidos de fábrica), um contra o outro,
// varrendo a fase das duas rodas (os dentes alinhados).
// Limites (rodada 3): o manifold põe a borracha perto do mais fundo como ponto em mais ticks que o ponto
// único (é o que ele acrescenta). Quanto impulso ela leva não é um número livre: no LCP de corpos rígidos,
// um ponto mais raso só leva impulso se os mais fundos não seguram sozinhos; por isso, ali, > 0 (ela leva
// em algum tick) é o que se pode exigir. Medido (02-10-2026): borracha perto em 57 ticks contra 42, com
// impulso em 24 deles; mas a borracha leva impulso em 17% dos ticks com impulso, contra 26% com um ponto
// só (com um ponto, quando o mais fundo cai na borracha ela leva tudo; com o manifold, o metal ao lado divide).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { OpcoesMundo } from '../../src/sim/mundo.ts';

const banc = criarBancada(await carregarDadosNode());
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');
const FASES = 12;

/** ticks com impulso no par em que a borracha está a ≤ 0,4 mm do mais fundo (perto) e em que ela leva impulso */
function varrer(contato: OpcoesMundo['contato']): { perto: number; comImpulso: number } {
  let perto = 0, comImpulso = 0;
  for (let i = 0; i < FASES; i++) {
    for (let j = 0; j < FASES; j++) {
      const m = criarMundo({ chao: criarChaoPlano(-1), beys: [P, L], semente: 1, materiais: banc.materiais, ...(contato ? { contato } : {}) });
      const base = { z: 0, inclinacao: 0, velocidade: 0.5, omega: 500, alturaQueda: 1 };
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.026, direcao: 0, fase: (2 * Math.PI * i) / FASES } });
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.026, direcao: Math.PI, fase: (2 * Math.PI * j) / FASES } });
      for (let t = 0; t < 40; t++) {
        passo(m);
        const u = m.ultimoPasso!;
        const par = u.coleta.pares[0];
        if (!par) continue;
        const pontos = Array.from({ length: par.fim - par.inicio }, (_, k) => ({
          profundidade: u.coleta.contatos[par.inicio + k]!.profundidade, jn: u.impulsos[par.inicio + k]!, materiais: par.materiais[k]!,
        }));
        if (pontos.every((p) => p.jn <= 0)) continue;
        const fundo = Math.max(...pontos.map((p) => p.profundidade));
        const borracha = pontos.filter((p) => p.materiais.includes('borracha') && fundo - p.profundidade <= 0.0004);
        if (!borracha.length) continue;
        perto++;
        if (borracha.some((p) => p.jn > 0)) comImpulso++;
      }
    }
  }
  return { perto, comImpulso };
}

describe('manifold: a borracha da L-Drago', () => {
  it('a borracha perto do mais fundo vira ponto em mais ticks que com um ponto só, e leva impulso normal em algum', () => {
    expect(P.sentido).toBe(-L.sentido);
    const um = varrer({ manifold: false, warmStart: false }), varios = varrer(undefined);
    process.stdout.write(`[manifold] borracha a ≤ 0,4 mm do mais fundo: um ponto ${um.perto} ticks (com impulso ${um.comImpulso}); manifold ${varios.perto} (com impulso ${varios.comImpulso})\n`);
    expect(varios.perto).toBeGreaterThan(um.perto);
    expect(varios.comImpulso).toBeGreaterThan(0);
  });
});
