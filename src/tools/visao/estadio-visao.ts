// claude---(batalha-lab)
// O estádio da visão de batalha: o BB-10 (mapa de altura) ou o laboratório (chão analítico, mexido pelos sliders
// de lab/painel.ts). Devolve o contexto da rodada e as malhas; o VFX só lê `ctx.chao.altura`, então serve aos dois.

import * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import { resolver } from '../../content/carregar.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { compilarEstadioLab } from '../../content/compilar-lab.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import { criarChaoLab } from '../../sim/chao-lab.ts';
import { criarContexto } from './batalha.ts';
import type { Contexto } from './batalha.ts';
import { malhaEstadio } from './cena.ts';
import { malhaParede, malhaPiso } from './lab/malha-lab.ts';
import { variante } from './lab/painel.ts';
import type { ValoresLab } from './lab/painel.ts';

export type ModoEstadio = 'bb10' | 'lab';

export interface EstadioVisao {
  readonly ctx: Contexto;
  readonly malhas: THREE.Object3D[];
  /** raio de saída da arena, m (a câmera se afasta na proporção) */
  readonly raio: number;
  /** linha do HUD */
  readonly rotulo: string;
}

export function montarEstadio(modo: ModoEstadio, dados: Dados, v: ValoresLab): EstadioVisao {
  if (modo === 'bb10') {
    const ctx = criarContexto(dados);
    return { ctx, malhas: [malhaEstadio(compilarEstadio('bb10', dados))], raio: ctx.arena.raioFora, rotulo: 'BB-10' };
  }
  const base = dados.laboratorios.get('lab-padrao');
  if (!base) throw new Error('data/estadios/lab-padrao.ts não carregou: ' + dados.erros.join('; '));
  const lab = compilarEstadioLab(variante(base, v), dados.tuning);
  const chao = criarChaoLab(lab.parametros);
  const ctx: Contexto = {
    dados, chao, materiais: compilarMateriais(dados), arena: lab.arena,
    omegaLancador: dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 500,
  };
  const parede = malhaParede(chao);
  return {
    ctx,
    malhas: [malhaPiso(chao, lab.arena.raioFora + 0.03), ...(parede ? [parede] : [])],
    raio: lab.arena.raioFora,
    rotulo: `laboratório · parede ${v.altura} mm a ${v.inclinacao}° · ${v.aberturas} aberturas de ${v.largura}° · piso ${v.raio} mm${v.crista ? '' : ' · sem crista'}`,
  };
}

/** Tira as malhas da cena e libera a memória da GPU. */
export function descartarEstadio(cena: THREE.Scene, e: EstadioVisao): void {
  for (const raiz of e.malhas) {
    cena.remove(raiz);
    raiz.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) (m as THREE.Material).dispose();
      }
    });
  }
}
