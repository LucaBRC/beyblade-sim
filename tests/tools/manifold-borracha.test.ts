// claude---(manifold)
// A borracha da L-Drago sobressai só 0,2–0,4 mm do metal: com um ponto só, o mais fundo quase sempre cai no
// metal. Com o manifold, a borracha a até 0,4 mm do ponto mais fundo entra como ponto próprio e carrega parte
// do impulso normal quando a geometria pede. Cena do diagnóstico: Pegasus × L-Drago em pé, giros opostos (os
// dois sentidos de fábrica), um contra o outro, varrendo a fase das duas rodas (os dentes alinhados).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';

const banc = criarBancada(await carregarDadosNode());
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');
const FASES = 12;

describe('manifold: a borracha da L-Drago', () => {
  it('a até 0,4 mm do ponto mais fundo, a borracha carrega impulso normal em algum ponto do manifold', () => {
    expect(P.sentido).toBe(-L.sentido);
    let perto = 0, comImpulso = 0;
    for (let i = 0; i < FASES; i++) {
      for (let j = 0; j < FASES; j++) {
        const m = criarMundo({ chao: criarChaoPlano(-1), beys: [P, L], semente: 1, materiais: banc.materiais });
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
    process.stdout.write(`[manifold] borracha a ≤ 0,4 mm do mais fundo em ${perto} ticks com impulso; com impulso na borracha em ${comImpulso}\n`);
    expect(perto).toBeGreaterThan(0);
    expect(comImpulso).toBeGreaterThan(0);
  });
});
