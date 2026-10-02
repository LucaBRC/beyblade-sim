// claude---(arena-lab)
// Teste-referência 4: duelo longo com a parede alta e fechada (o lab-padrao sem as aberturas, com os blocos).
// O duelo só pode acabar por giro: ninguém sai. Vai até os dois pararem (ou até o teto de 300 s).
// Relato: o motivo e o tempo de cada parada e o LAD. O LAD segue a convenção do comportamento 7
// (tests/fidelidade/solo.fid.ts): vai do começo do último trecho com a roda no chão (contatoRodaChao, que não
// vê a parede analítica) até o `parou`.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancadaLab } from '../../src/tools/bancada/lab.ts';
import { comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import type { EstadioLab } from '../../src/content/tipos-lab.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { contatoRodaChao } from '../../src/sim/contato-roda-chao.ts';
import type { Fato } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
const base = dados.laboratorios.get('lab-padrao')!;
const fechado: EstadioLab = { ...base, parede: { ...base.parede! } };
delete (fechado.parede as { aberturas?: unknown }).aberturas;
const banc = criarBancadaLab(dados, fechado);
const TETO = 300;

function duelar(a: string, b: string, semente: number) {
  const specs = [banc.spec(a), banc.spec(b)] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena });
  for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
  const fatos: Fato[] = [];
  const ultimoSemRoda = [0, 0]; // tick da última leitura sem a roda no chão, por bey
  while (m.tick < TETO / DT && (m.tick === 0 || m.corpos.some((c) => c.ativo))) {
    fatos.push(...passo(m).filter((f) => f.tipo === 'saiu' || f.tipo === 'parou'));
    // a roda no chão é lida a cada 10 ticks (5 ms): basta para o LAD e corta o custo do teste
    if (m.tick % 10 === 0) m.corpos.forEach((c, i) => { if (c.ativo && !contatoRodaChao(c, m.chao)) ultimoSemRoda[i] = m.tick; });
  }
  return { fatos, ultimoSemRoda, ticks: m.tick };
}

describe('teste-referência 4: duelo longo com parede alta e fechada', () => {
  it('lab fechado: sem saídas na arena', () => {
    expect(banc.arena.saidas).toHaveLength(0);
    expect(banc.lab.parametros.parede!.segmentos[0]!.setor).toBeNull();
  });

  it('Storm Pegasus × Meteo L-Drago, semente 1: ninguém sai; os dois param (motivo, tempo e LAD no relato)', () => {
    const d = duelar('storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 1);
    const paradas = d.fatos.filter((f): f is Extract<Fato, { tipo: 'parou' }> => f.tipo === 'parou');
    for (const p of paradas) {
      const lad = (p.tick - d.ultimoSemRoda[p.corpo]!) * DT;
      console.log(`[duelo lab fechado] bey ${p.corpo}: parou (${p.motivo}) em ${(p.tick * DT).toFixed(2)} s · LAD ${lad.toFixed(2)} s`);
    }
    console.log(`[duelo lab fechado] fim da rodada (primeira parada) em ${((paradas[0]?.tick ?? d.ticks) * DT).toFixed(2)} s; simulado até ${(d.ticks * DT).toFixed(2)} s`);
    expect(d.fatos.filter((f) => f.tipo === 'saiu')).toHaveLength(0);
    expect(paradas).toHaveLength(2);
  });
});
