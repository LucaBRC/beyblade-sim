// claude---(arena-lab)
// Bancada no estádio de laboratório: a mesma Bancada do duelo (rodarDuelo, rodarSolo, comandosDeLancamento),
// com o chão analítico e a arena compilados de data/estadios/lab-*.ts (ou de um EstadioLab mexido, como o
// dos sliders da visão). Guarda o LaboratorioCompilado, que é o que o replay grava.

import type { Dados } from '../../content/carregar.ts';
import { compilarEstadioLab } from '../../content/compilar-lab.ts';
import type { LaboratorioCompilado } from '../../content/compilar-lab.ts';
import type { EstadioLab } from '../../content/tipos-lab.ts';
import { resolver } from '../../content/carregar.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import { criarChaoLab } from '../../sim/chao-lab.ts';
import type { Bancada } from './duelo.ts';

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
