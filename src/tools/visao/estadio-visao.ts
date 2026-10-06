// claude---(batalha-lab)
// claude---(arenas-codex) BB-10 (grade) ou qualquer laboratório carregado (chão analítico).
// Só o lab-padrao recebe sliders de lab/painel.ts. Devolve contexto, malhas e rótulo do HUD.

import * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import { giroDoLancador } from '../../content/compilar-lancador.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { compilarEstadioLab } from '../../content/compilar-lab.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import { criarChaoLab } from '../../sim/chao-lab.ts';
import { criarContexto } from './batalha.ts';
import type { Contexto } from './batalha.ts';
import { malhaEstadio } from './cena.ts';
import { coresDoEstadio } from './cores-estadio.ts'; // claude---(leva-estadios-outros)
import { malhaMesa } from './mesa-visao.ts'; // claude---(pos-rodada)
import { malhasArena } from './estadio-arena-visao.ts'; // claude---(estadio-arena)
import { malhaParede, malhaPiso } from './lab/malha-lab.ts';
import { variante } from './lab/painel.ts';
import type { ValoresLab } from './lab/painel.ts';

// claude---(arenas-codex) 'bb10' ou o id de um dado em dados.laboratorios. claude---(estadio-arena) ou em dados.estadios (grade)
export type ModoEstadio = string;

export interface EstadioVisao {
  readonly ctx: Contexto;
  readonly malhas: THREE.Object3D[];
  /** raio de saída da arena, m (a câmera se afasta na proporção) */
  readonly raio: number;
  /** linha do HUD */
  readonly rotulo: string;
}

export function montarEstadio(modo: ModoEstadio, dados: Dados, v: ValoresLab): EstadioVisao {
  if (modo === 'bb10' || dados.estadios.has(modo)) { // claude---(integra-assets) estádios de grade do acervo: o mesmo caminho do BB-10
    const ctx = criarContexto(dados, modo);
    const mesa = ctx.mesa ? [malhaMesa(ctx.mesa)] : []; // claude---(pos-rodada) a mesa de madeira em volta
    const g = compilarEstadio(modo, dados);
    // claude---(estadio-arena) claude---(leva-estadios-outros) cor por zona
    const estadio = modo === 'arena' ? malhasArena(g, ctx.arena) : [malhaEstadio(g, 2, mesa.length > 0, coresDoEstadio(modo, g))];
    return { ctx, malhas: [...estadio, ...mesa], raio: ctx.arena.raioFora, rotulo: modo === 'bb10' ? 'BB-10' : dados.estadios.get(modo)!.nome };
  }
  // claude---(arenas-codex) As outras arenas usam seu dado original e o tuning, sem os sliders.
  const base = dados.laboratorios.get(modo);
  if (!base) throw new Error(`data/estadios/${modo}.ts não carregou: ` + dados.erros.join('; '));
  const lab = compilarEstadioLab(modo === 'lab-padrao' ? variante(base, v) : base, dados.tuning);
  const chao = criarChaoLab(lab.parametros);
  const ctx: Contexto = {
    dados, chao, materiais: compilarMateriais(dados), arena: lab.arena, estadio: modo, lab, // claude---(replay-tela)
    omegaLancador: giroDoLancador(dados) /* claude---(fonte-unica) */,
  };
  const parede = malhaParede(chao);
  // claude---(arenas-codex) Altura da parede-base; blocos são segmentos adicionais mais altos.
  const altura = Math.round((lab.parametros.parede?.segmentos[0]?.altura ?? 0) * 1000);
  const rotulo = modo === 'lab-padrao'
    ? `laboratório · parede ${v.altura} mm a ${v.inclinacao}° · ${v.aberturas} aberturas de ${v.largura}° · piso ${v.raio} mm${v.crista ? '' : ' · sem crista'}`
    : `${base.nome} · parede ${altura} mm · ${lab.arena.saidas.length} saídas · piso ${Math.round(lab.parametros.perfil.raioPiso * 1000)} mm`;
  return {
    ctx,
    malhas: [malhaPiso(chao, lab.arena.raioFora + 0.03), ...(parede ? [parede] : [])],
    raio: lab.arena.raioFora,
    rotulo, // claude---(arenas-codex)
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
