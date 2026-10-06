// claude---(arena-lab)
// Apoio dos testes do estádio de laboratório: parâmetros prontos, um mundo com chão e arena, e o e(v) do par.
import type { Arena } from '../../src/sim/arena.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { criarChaoLab } from '../../src/sim/chao-lab.ts';
import type { ParametrosLab } from '../../src/sim/chao-lab.ts';
import type { ParContato, TabelaMateriais } from '../../src/sim/materiais.ts';
import type { SegmentoLab } from '../../src/sim/parede-lab.ts';
import { criarMundo } from '../../src/sim/mundo.ts';
import { senCos } from '../../src/content/compilar-lab.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

export const grau = Math.PI / 180;

/** Piso plano de raio `raio` (ou tigela de inclinação α) e parede de face `beta`, altura `altura`, segmentos dados. */
export function parametrosLab(op: {
  raio?: number; alfa?: number; beta?: number; altura?: number; segmentos?: SegmentoLab[]; parede?: ParContato | null;
} = {}): ParametrosLab {
  const raio = op.raio ?? 0.3;
  const perfil = { raioDisco: 0, tangente: Math.tan(op.alfa ?? 0), concordancia: 0.01, raioPiso: raio };
  if (op.parede === null) return { perfil, cristas: [], parede: null };
  const par = op.parede ?? { atrito: 0, restituicao: 0.5 };
  const altura = op.altura ?? 0.05;
  const { sen, cos } = senCos(op.beta ?? 90 * grau);
  return {
    perfil, cristas: [],
    parede: {
      sen, cos, externo: raio + (altura * cos) / sen + 0.02, segmentos: op.segmentos ?? [{ altura, setor: null }],
      contato: { metal: par, plastico: par, borracha: par }
    },
  };
}

/** Mundo com o chão do laboratório e uma arena de raio de fora `raioFora` (sem saídas, se não dadas). */
export function mundoLab(p: ParametrosLab, beys: readonly BeySpec[], materiais: TabelaMateriais, arena?: Partial<Arena>) {
  const par = { atrito: 0, restituicao: 0 };
  const a: Arena = { raioFora: p.parede?.externo ?? p.perfil.raioPiso + 0.05, saidas: [], contato: { metal: par, plastico: par, borracha: par }, ...arena };
  return criarMundo({ chao: criarChaoLab(p), beys, semente: 1, materiais, arena: a });
}

/** Bey sintético com a faixa da roda centrada no centro de massa (l = 20 mm): o choque na roda não dá torque. */
export const specCentrado = (sobre: Partial<BeySpec> = {}): BeySpec => specTeste({
  contorno: contornoDeCilindros([{ raio: 0.022, y0: 0.016, y1: 0.024, material: 'metal' }]), ponta: { atrito: 0 }, ...sobre,
});

/** e(v) do par: restituição, caindo com (vY/v)^¼ acima da velocidade de escoamento (impulsos.ts). */
export const restituicaoEm = (par: ParContato, v: number): number =>
  par.escoamento !== undefined && v > par.escoamento ? par.restituicao * (par.escoamento / v) ** 0.25 : par.restituicao;
