// claude---(arena-lab)
// Teste-referência 5: parede baixa (15 mm, abaixo da roda do Pegasus a 14,5–23,5 mm só em parte) com 3
// aberturas de 30°: o ring-out acontece pelas aberturas. Storm Pegasus girando, lançado do centro a 1,5 m/s
// em 12 direções (a borracha curva a trajetória): todo 'saiu' tem saída, nunca "por cima da parede". Com a
// ponta lisa (linha reta): mirando o meio de cada abertura, sai por ela; mirando a parede, volta.
import { describe, it, expect } from 'vitest';
import { criarChaoLab } from '../../src/sim/chao-lab.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import type { EstadioLab } from '../../src/content/tipos-lab.ts';

const grau = Math.PI / 180;
const dados = await carregarDadosNode();
const base = dados.laboratorios.get('lab-padrao')!;
const fonte = { tipo: 'design' as const, ref: 'teste' };
const so = (x: number) => ({ min: x, max: x, fonte });
// sem a crista: aqui só as aberturas decidem. O controle (último caso) põe uma crista de 8 mm de base (flanco de
// 38°): a 1,5 m/s a ponta lisa decola nela e passa por cima da parede de 15 mm, e aí a saída é null
const baixa: EstadioLab = {
  ...base, cristas: [], parede: { ...base.parede!, altura: so(0.015), aberturas: { numero: 3, largura: so(30 * grau), fase: so(0) } }
};
delete (baixa.parede as { blocos?: unknown }).blocos;
const lab = compilarEstadioLab(baixa, dados.tuning);
const ingreme = compilarEstadioLab({ ...baixa, cristas: [{ ...base.cristas![0]!, largura: so(0.008) }] }, dados.tuning);
const spec = compilarBey('storm-pegasus-105rf', dados);
const materiais = compilarMateriais(dados);

const lisa = { ...spec, ponta: { ...spec.ponta, atrito: 0 } };

function lancar(direcao: number, bey = spec, segundos = 2.5, l = lab): Fato | null {
  const m = criarMundo({ chao: criarChaoLab(l.parametros), beys: [bey], semente: 1, materiais, arena: l.arena });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: 0, direcao, velocidade: 1.5, omega: 576, alturaQueda: 0.005 } });
  for (let t = 0; t < segundos / DT; t++) {
    const f = passo(m).find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
    if (f) return f;
  }
  return null;
}

describe('teste-referência 5: parede baixa com aberturas', () => {
  it('saídas compiladas nas aberturas (0°, 120°, 240°, 30° cada) e a parede de 15 mm', () => {
    expect(lab.arena.saidas.map((s) => Math.round(s.angulo / grau))).toEqual([0, 120, 240]);
    expect(lab.parametros.parede!.segmentos.every((s) => s.altura === 0.015)).toBe(true);
  });

  it('Storm Pegasus em 12 direções: todo ring-out sai por uma abertura', () => {
    let saidas = 0;
    const resumo: string[] = [];
    for (let k = 0; k < 12; k++) {
      const f = lancar((k * 30 + 15) * grau);
      if (f?.tipo !== 'saiu') { resumo.push(`${k * 30 + 15}°:${f?.tipo ?? 'girando'}`); continue; }
      saidas++;
      resumo.push(`${k * 30 + 15}°:saída ${f.saida}`);
      expect(f.saida).not.toBeNull();
    }
    console.log(`[saídas] ${saidas}/12 ring-outs, todos por abertura · ${resumo.join(' ')}`);
    expect(saidas).toBeGreaterThan(0);
  });

  // a parede bate em ~0,2 s; em 0,4 s o bey que voltou (a ~0,4 m/s) não chega à abertura do lado oposto
  it('ponta lisa: mirando o meio de cada abertura sai por ela; mirando a parede (60°, 180°, 300°) não sai em 0,4 s', () => {
    for (const [i, a] of [0, 120, 240].entries()) {
      const f = lancar(a * grau, lisa, 1);
      expect(f?.tipo === 'saiu' && f.saida).toBe(i);
    }
    for (const a of [60, 180, 300]) expect(lancar(a * grau, lisa, 0.4)?.tipo).not.toBe('saiu');
  });

  it('controle: ponta lisa com a crista de 8 mm (38°), mirando a parede (60°): decola e sai por cima (saída null)', () => {
    const f = lancar(60 * grau, lisa, 1, ingreme);
    expect(f?.tipo).toBe('saiu');
    expect(f?.tipo === 'saiu' && f.saida).toBeNull();
  });
});
