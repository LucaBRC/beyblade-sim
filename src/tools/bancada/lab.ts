// claude---(arena-lab)
// Bancada no estádio de laboratório: a mesma Bancada do duelo (rodarDuelo, rodarSolo, comandosDeLancamento),
// com o chão analítico e a arena compilados de data/estadios/lab-*.ts (ou de um EstadioLab mexido, como o
// dos sliders da visão). Guarda o LaboratorioCompilado, que é o que o replay grava.
// Modo duelo-longo (a rodada até os dois pararem, com o LAD), na parede fechada:
//   node src/tools/bancada/lab.ts duelo-longo [a] [b] [semente] [teto em s]

import type { Dados } from '../../content/carregar.ts';
import { compilarEstadioLab } from '../../content/compilar-lab.ts';
import type { LaboratorioCompilado } from '../../content/compilar-lab.ts';
import type { EstadioLab } from '../../content/tipos-lab.ts';
import { resolver } from '../../content/carregar.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import { criarChaoLab } from '../../sim/chao-lab.ts';
import type { Fato } from '../../sim/comandos.ts';
import { contatoRodaChao } from '../../sim/contato-roda-chao.ts';
import { criarMundo, enfileirar, passo, DT } from '../../sim/mundo.ts';
import type { Bancada } from './duelo.ts';
import { comandosDeLancamento } from './duelo.ts';

export interface BancadaLab extends Bancada {
  readonly lab: LaboratorioCompilado;
}

/** `estadio`: id de um lab-*.ts dos dados, ou o EstadioLab pronto. Os beys, materiais e regras vêm dos dados. */
export function criarBancadaLab(dados: Dados, estadio: string | EstadioLab = 'lab-padrao'): BancadaLab {
  const e = typeof estadio === 'string' ? dados.laboratorios.get(estadio) : estadio;
  if (!e) throw new Error(`estádio de laboratório '${String(estadio)}' não existe (ou foi recusado; ver Dados.erros)`);
  if (!dados.regras) throw new Error('data/regras.ts não carregou: o duelo precisa das regras');
  if (!dados.fisica) throw new Error('data/fisica.ts não carregou');
  const lab = compilarEstadioLab(e, dados.tuning);
  const cache = new Map<string, BeySpec>();
  return {
    chao: criarChaoLab(lab.parametros), materiais: compilarMateriais(dados), arena: lab.arena, regras: dados.regras, lab,
    omegaLancador: resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning),
    spec(id) {
      let s = cache.get(id);
      if (!s) cache.set(id, (s = compilarBey(id, dados)));
      return s;
    },
  };
}

/** O lab-padrao com a parede fechada (sem aberturas; os blocos ficam). */
export function labFechado(dados: Dados): EstadioLab {
  const base = dados.laboratorios.get('lab-padrao');
  if (!base?.parede) throw new Error('lab-padrao sem parede');
  const { aberturas: _sem, ...parede } = base.parede;
  return { ...base, parede };
}

export interface Parada { readonly corpo: number; readonly motivo: string; readonly segundos: number; readonly lad: number }
export interface DueloLongo { readonly paradas: readonly Parada[]; readonly saidas: readonly Fato[]; readonly segundos: number }

/**
 * Duelo até os dois pararem (ou até o teto), sem parar na primeira eliminação. O LAD segue a convenção do
 * comportamento 7 (tests/fidelidade/solo.fid.ts): do começo do último trecho com a roda no chão
 * (contatoRodaChao, que não vê a parede analítica) até o `parou`, com leitura a cada 10 ticks (5 ms).
 */
export function rodarDueloLongo(banc: BancadaLab, a: string, b: string, semente: number, tetoSegundos = 300): DueloLongo {
  const specs = [banc.spec(a), banc.spec(b)] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena });
  for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
  const paradas: Parada[] = [], saidas: Fato[] = [];
  const semRoda = [0, 0]; // tick da última leitura sem a roda no chão, por bey
  while (m.tick < tetoSegundos / DT && (m.tick === 0 || m.corpos.some((c) => c.ativo))) {
    for (const f of passo(m)) {
      if (f.tipo === 'saiu') saidas.push(f);
      if (f.tipo === 'parou') paradas.push({ corpo: f.corpo, motivo: f.motivo, segundos: f.tick * DT, lad: (f.tick - semRoda[f.corpo]!) * DT });
    }
    if (m.tick % 10 === 0) m.corpos.forEach((c, i) => { if (c.ativo && !contatoRodaChao(c, m.chao)) semRoda[i] = m.tick; });
  }
  return { paradas, saidas, segundos: m.tick * DT };
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('/bancada/lab.ts') && process.argv[2] === 'duelo-longo') {
  const { carregarDadosNode } = await import('../node/carregar-dados.ts');
  const dados = await carregarDadosNode();
  const [a = 'storm-pegasus-105rf', b = 'meteo-l-drago-lw105lf', s = '1', teto = '300'] = process.argv.slice(3);
  const d = rodarDueloLongo(criarBancadaLab(dados, labFechado(dados)), a, b, Number(s), Number(teto));
  for (const p of d.paradas) console.log(`bey ${p.corpo}: parou (${p.motivo}) em ${p.segundos.toFixed(2)} s · LAD ${p.lad.toFixed(2)} s`);
  console.log(`saídas: ${d.saidas.length} · simulado até ${d.segundos.toFixed(2)} s`);
}
