// claude---(a1-colunas)
// As rotas de data/: o caminho de cada arquivo diz o que ele é e qual esquema o valida (saiu de carregar.ts pelo limite de linhas).
import type { z } from 'zod';
import * as esq from './esquemas.ts';
import { esquemaArcade, esquemaPresetsArcade } from './arcade.ts'; // claude---(catalogo) claude---(preset-realista) presets
import { esquemaControles } from './controles.ts'; // claude---(controles-manuais)
import { esquemaEstadioLab } from './esquema-lab.ts';
import { esquemaPerfil, esquemaPerfilAtivo } from './perfis.ts'; // claude---(ajustes)

export type ChaveMapa = 'tips' | 'tracks' | 'metalWheels' | 'clearWheels' | 'faces' | 'beys' | 'geometrias' | 'contornos' | 'estadios' | 'alturas'
  | 'laboratorios';

/**
 * Um dado de data/ grande demais para 200 linhas pode ter pedaços em `data/**` com nome `_<assunto>.ts`: não são dado, o dado os
 * importa (a regra do `data` deixa importar data/). O carregador os ignora, antes de olhar as rotas (só `perfis/_ativo.ts` é dado).
 */
export const PARCIAL_DE_DADO = /^data\/(?!tuning\/perfis\/_ativo\.ts$)(?:[^/]+\/)*_[^/]+\.ts$/;

// Ordem importa: `.alturas.gerado.ts` precisa vir antes de `<id>.ts` em estadios/.
// claude---(catalogo) claude---(ajustes)
export const ROTAS: {
  re: RegExp; destino: ChaveMapa | 'fisica' | 'regras' | 'tuning' | 'vfx' | 'arcade' | 'controles' | 'presets' | 'perfil' | 'perfilAtivo';
  esquema: z.ZodType;
}[] = [
  { re: /^data\/parts\/faces\/([^/.]+)\.ts$/, destino: 'faces', esquema: esq.esquemaFace },
  { re: /^data\/parts\/clear-wheels\/([^/.]+)\.ts$/, destino: 'clearWheels', esquema: esq.esquemaClearWheel },
  { re: /^data\/parts\/metal-wheels\/([^/.]+)\.ts$/, destino: 'metalWheels', esquema: esq.esquemaMetalWheel },
  { re: /^data\/parts\/tracks\/([^/.]+)\.ts$/, destino: 'tracks', esquema: esq.esquemaTrack },
  { re: /^data\/parts\/tips\/([^/.]+)\.ts$/, destino: 'tips', esquema: esq.esquemaTip },
  { re: /^data\/beys\/([^/.]+)\.ts$/, destino: 'beys', esquema: esq.esquemaBey },
  { re: /^data\/geometria\/([^/.]+)\.gerado\.ts$/, destino: 'geometrias', esquema: esq.esquemaGeometria },
  { re: /^data\/contornos\/([^/.]+)\.gerado\.ts$/, destino: 'contornos', esquema: esq.esquemaContorno },
  { re: /^data\/estadios\/([^/.]+)\.alturas\.gerado\.ts$/, destino: 'alturas', esquema: esq.esquemaAlturas },
  { re: /^data\/estadios\/(lab-[^/.]+)\.ts$/, destino: 'laboratorios', esquema: esquemaEstadioLab }, // claude---(arena-lab) antes da rota geral
  { re: /^data\/estadios\/([^/.]+)\.ts$/, destino: 'estadios', esquema: esq.esquemaEstadio },
  { re: /^data\/fisica\.ts$/, destino: 'fisica', esquema: esq.esquemaFisica },
  { re: /^data\/regras\.ts$/, destino: 'regras', esquema: esq.esquemaRegras }, // claude---(content-1b)
  { re: /^data\/tuning\/[^/]+\.ts$/, destino: 'tuning', esquema: esq.esquemaTuning },
  { re: /^data\/tuning\/perfis\/_ativo\.ts$/, destino: 'perfilAtivo', esquema: esquemaPerfilAtivo }, // claude---(ajustes)
  { re: /^data\/tuning\/perfis\/([a-z0-9][a-z0-9-]*)\.ts$/, destino: 'perfil', esquema: esquemaPerfil },
  { re: /^data\/vfx\/impactos\.ts$/, destino: 'vfx', esquema: esq.esquemaVfxImpactos }, // claude---(vfx)
  { re: /^data\/arcade\.ts$/, destino: 'arcade', esquema: esquemaArcade }, // claude---(catalogo)
  { re: /^data\/controles\.ts$/, destino: 'controles', esquema: esquemaControles }, // claude---(controles-manuais)
  { re: /^data\/presets-arcade\.ts$/, destino: 'presets', esquema: esquemaPresetsArcade }, // claude---(preset-realista)
];

