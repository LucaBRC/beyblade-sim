// claude---(manifold) claude---(pilha-assento)
// A borracha da L-Drago sobressai só 0,2–0,4 mm do metal: com um ponto só, o ponto é o mais fundo, borracha
// ou metal. Com o manifold, a borracha a até 0,4 mm do ponto mais fundo entra como ponto próprio. Cena do
// diagnóstico: Pegasus × L-Drago em pé, giros opostos (os dois sentidos de fábrica), um contra o outro,
// varrendo a fase das duas rodas (os dentes alinhados).
// Propriedade medida sem depender da trajetória (decisão do coordenador, 02-10-2026): a contagem bruta "manifold
// em mais ticks que o ponto único" comparava dois mundos que divergem no 1º choque e virou com a pilha por assento
// (42 × 57 → 88 × 78). Agora, num mundo só (manifold), em cada tick com impulso no par e no mesmo estado: elegível =
// há borracha a ≤ 0,4 mm do mais fundo entre TODOS os candidatos (sem limite de pontos, sem lobo) e o ponto único
// (contatoEntreBeys) NÃO caiu nela. Pelo critério o ponto único dá 0; o manifold tem de pôr um ponto na borracha.
// Medido (02-10-2026, sementes da varredura 12 × 12): pilha por assento 29 de 44 elegíveis (65,9%), com impulso em 4;
// pilha antiga 30 de 37 (81,1%), com impulso em 14. Piso 50% (folga de 16 pontos sobre o menor) e ≥ 20 elegíveis para
// o teste não passar vazio. Impulso > 0 em algum: no LCP de corpos rígidos, um ponto mais raso só leva impulso se os
// mais fundos não seguram sozinhos, então "> 0" é o que se pode exigir.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { contatoEntreBeys } from '../../src/sim/contato-beys.ts';
import { contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { configContato } from '../../src/sim/manifold.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import type { Material } from '../../src/sim/bey-spec.ts';

const banc = criarBancada(await carregarDadosNode());
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');
const FASES = 12;
/** todos os candidatos do manifold: sem limite de pontos, sem lobo, sem janela */
const TODOS = configContato({ maxPontos: 100000, separacaoAngular: 0, separacaoAltura: 0, janelaProfundidade: 1 });
const PERTO = 0.0004;
const borracha = (ms: readonly Material[]) => ms.includes('borracha');

/** ticks elegíveis, em quantos o manifold tem ponto na borracha e em quantos ela leva impulso */
function varrer(): { elegiveis: number; comPonto: number; comImpulso: number } {
  let elegiveis = 0, comPonto = 0, comImpulso = 0;
  for (let i = 0; i < FASES; i++) {
    for (let j = 0; j < FASES; j++) {
      const m = criarMundo({ chao: criarChaoPlano(-1), beys: [P, L], semente: 1, materiais: banc.materiais });
      const base = { z: 0, inclinacao: 0, velocidade: 0.5, omega: 500, alturaQueda: 1 };
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.026, direcao: 0, fase: (2 * Math.PI * i) / FASES } });
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.026, direcao: Math.PI, fase: (2 * Math.PI * j) / FASES } });
      for (let t = 0; t < 40; t++) {
        const [a, b] = m.corpos;
        // o estado de antes do passo é o que a coleta do passo usa
        const pre = a!.ativo && b!.ativo ? {
          todos: contatosEntreBeys(a!, b!, m.materiais, DT, TODOS), unico: contatoEntreBeys(a!, b!, m.materiais, DT)
        } : null;
        passo(m);
        const u = m.ultimoPasso!, par = u.coleta.pares[0];
        if (!par || !pre?.unico) continue;
        const jn = Array.from({ length: par.fim - par.inicio }, (_, k) => u.impulsos[par.inicio + k]!);
        if (jn.every((x) => x <= 0)) continue;
        const fundo = Math.max(...pre.todos.map((p) => p.contato.profundidade));
        const perto = pre.todos.some((p) => borracha(p.materiais) && fundo - p.contato.profundidade <= PERTO);
        if (!perto || borracha(pre.unico.materiais)) continue;
        elegiveis++;
        const naBorracha = par.materiais.flatMap((ms, k) => (borracha(ms) ? [k] : []));
        if (naBorracha.length) comPonto++;
        if (naBorracha.some((k) => jn[k]! > 0)) comImpulso++;
      }
    }
  }
  return { elegiveis, comPonto, comImpulso };
}

describe('manifold: a borracha da L-Drago', () => {
  it('borracha perto do mais fundo que o ponto único não pega: o manifold a põe como ponto em ≥ 50% dos ticks (≥ 20 elegíveis) e ela leva impulso em algum',
    () => {
    expect(P.sentido).toBe(-L.sentido);
    const r = varrer();
    process.stdout.write(
      `[manifold] borracha perto e fora do ponto único: ${r.elegiveis} ticks; manifold com ponto nela ${r.comPonto} (${
        ((100 * r.comPonto) / r.elegiveis).toFixed(1)
      }%), com impulso ${r.comImpulso}\n`
    );
    expect(r.elegiveis).toBeGreaterThanOrEqual(20);
    expect(r.comPonto / r.elegiveis).toBeGreaterThanOrEqual(0.5);
    expect(r.comImpulso).toBeGreaterThan(0);
  });
});
