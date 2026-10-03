// claude---(arenas-codex)
// Dados reais compilados: permanência tranquila e saída dirigida. Como arena-lab-saidas,
// o controle rápido zera só o atrito da ponta para separar a geometria da curva da borracha.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import type { LaboratorioCompilado } from '../../src/content/compilar-lab.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { eixo } from '../../src/sim/corpo.ts';
import { enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { mundoLab } from './apoio-lab.ts';

const dados = await carregarDadosNode();
const materiais = compilarMateriais(dados);
const pegasus = compilarBey('storm-pegasus-105rf', dados);
const liso: BeySpec = { ...pegasus, ponta: { ...pegasus.ponta, atrito: 0 } };
const ids = ['lab-ataque', 'lab-stamina', 'lab-crista-dupla', 'lab-blocos', 'lab-compacta'];
const arenas = ids.map((id) => ({ id, lab: compilarEstadioLab(dados.laboratorios.get(id)!, dados.tuning) }));
type Saida = Extract<Fato, { tipo: 'saiu' }>;

function simular(lab: LaboratorioCompilado, bey: BeySpec, velocidade: number, direcao: number, segundos: number) {
  const m = mundoLab(lab.parametros, [bey], materiais, lab.arena);
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: {
    x: 0, z: 0, inclinacao: 0, direcao, velocidade, omega: 576, alturaQueda: 0.001,
  } });
  let alturaMaxima = -Infinity, pontaMaxima = -Infinity, saltoMaximo = 0, raioMaximo = 0, finito = true, bateuParede = false;
  let saida: Saida | undefined;
  for (let t = 0; t < Math.round(segundos / DT); t++) {
    const fatos = passo(m), c = m.corpos[0]!;
    const estado = [...Object.values(c.p), ...Object.values(c.v), ...Object.values(c.q), ...Object.values(c.L)];
    finito &&= estado.every(Number.isFinite);
    alturaMaxima = Math.max(alturaMaxima, c.p.y);
    const e = eixo(c), pontaY = c.p.y - bey.l * e.y;
    pontaMaxima = Math.max(pontaMaxima, pontaY);
    saltoMaximo = Math.max(saltoMaximo, pontaY - m.chao.altura(c.p.x - bey.l * e.x, c.p.z - bey.l * e.z));
    raioMaximo = Math.max(raioMaximo, Math.hypot(c.p.x, c.p.z));
    const { coleta, impulsos } = m.ultimoPasso!;
    for (const g of coleta.grupos) if (g.chave >= 2) {
      for (let k = g.inicio; k < g.fim; k++) if (impulsos[k]! > 0) bateuParede = true;
    }
    saida = fatos.find((f): f is Saida => f.tipo === 'saiu');
    if (!finito || saida || !c.ativo) break;
  }
  const c = m.corpos[0]!;
  const chao = m.chao;
  const topo = chao.altura(lab.parametros.perfil.raioPiso, 0) + lab.parametros.parede!.segmentos[0]!.altura;
  return { saida, finito, alturaMaxima, pontaMaxima, saltoMaximo, bateuParede, raioMaximo, topo, ativo: c.ativo, segundos: m.tick * DT, angulo: Math.atan2(c.p.z, c.p.x) };
}

const mm = (x: number): string => (x * 1000).toFixed(2);
describe('física das cinco arenas de laboratório', () => {
  it.each(arenas)('$id: Pegasus real a 0,05 m/s permanece por 3 s, finito e abaixo do topo', ({ id, lab }) => {
    const r = simular(lab, pegasus, 0.05, 0, 3);
    console.log(`[variedade solo] ${id}: raio máx ${mm(r.raioMaximo)} mm; COM máx ${mm(r.alturaMaxima)} mm; topo ${mm(r.topo)} mm; ${r.segundos.toFixed(3)} s`);
    expect(r.finito).toBe(true);
    expect(r.saida).toBeUndefined();
    expect(r.ativo).toBe(true);
    expect(r.segundos).toBeCloseTo(3, 12);
    expect(r.alturaMaxima).toBeLessThan(r.topo);
    expect(r.raioMaximo).toBeLessThan(lab.arena.raioFora);
    if (id === 'lab-stamina') expect(lab.arena.saidas).toHaveLength(0);
  });

  for (const { id, lab } of arenas.filter(({ lab }) => lab.arena.saidas.length > 0)) {
    it(`${id}: Pegasus de ponta lisa a 1,5 m/s sai por cada abertura; mirando entre elas não atravessa a parede`, () => {
      for (const [i, s] of lab.arena.saidas.entries()) {
        const r = simular(lab, liso, 1.5, s.angulo, 1);
        console.log(`[variedade saída] ${id} setor ${i}: ${r.segundos.toFixed(3)} s; saída ${r.saida?.saida}; COM ${mm(r.alturaMaxima)} mm; ponta ${mm(r.pontaMaxima)} mm; salto ${mm(r.saltoMaximo)} mm; topo ${mm(r.topo)} mm`);
        expect(r.finito).toBe(true);
        expect(r.saida?.saida).toBe(i);
        const desvio = Math.atan2(Math.sin(r.angulo - s.angulo), Math.cos(r.angulo - s.angulo));
        expect(Math.abs(desvio)).toBeLessThan(s.largura / 2);
        // Em alta velocidade, COM acima do topo não significa transposição: l do Pegasus é 18,06 mm.
        // Mede o ponto inferior do eixo, com a orientação atual; nos casos lentos o COM continua limitado.
        expect(r.pontaMaxima).toBeLessThan(r.topo);
        expect(r.saltoMaximo).toBeLessThan(lab.parametros.parede!.segmentos[0]!.altura);
        // Até 0,4 s, após bater na parede, a ponta lisa não alcança a saída do outro lado.
        const meioParede = s.angulo + Math.PI / lab.arena.saidas.length;
        const parede = simular(lab, liso, 1.5, meioParede, 0.4);
        console.log(`[variedade parede] ${id} após setor ${i}: raio ${mm(parede.raioMaximo)} mm; COM ${mm(parede.alturaMaxima)} mm; ponta ${mm(parede.pontaMaxima)} mm; salto ${mm(parede.saltoMaximo)} mm; saída ${parede.saida?.saida}`);
        expect(parede.finito).toBe(true);
        expect(parede.saida).toBeUndefined();
        expect(parede.bateuParede).toBe(true);
        expect(parede.pontaMaxima).toBeLessThan(parede.topo);
        expect(parede.saltoMaximo).toBeLessThan(lab.parametros.parede!.segmentos[0]!.altura);
      }
    });
  }
});
