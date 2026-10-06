// claude---(quina-pontas)
// Malhas de ponta plana do acervo que a medida da quina lê. Caminhos relativos ao acervo (BEY_ACERVO).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { juntar, lerObj, lerStl, transformar } from '../malha.ts';
import { ACERVO } from '../fontes.ts';
import type { Eixo } from './vertices.ts';

export interface FontePonta {
  readonly id: string;
  readonly rotulo: string;
  readonly arquivo: string;
  readonly eixo: Eixo;
  /** true: perfil igual em todo azimute (uma só direção basta para o contato) */
  readonly revolucao: boolean;
  /** bey do spec cujo I1, I3 e l entram no θ* (e o `ponta.raio` dele) */
  readonly bey: 'storm-pegasus-105rf' | 'meteo-l-drago-lw105lf';
  readonly nota: string;
  /** a ponta é a do spec do `bey` (então `ponta.raio` dele é comparável); false: só comparação, com a inércia do bey emprestada */
  readonly doSpec: boolean;
  /** troca de eixos da malha (o eixo de giro do arquivo não é o Y) */
  readonly girar?: (x: number, y: number, z: number) => readonly [number, number, number];
}

const T = 'malhas-imprimiveis/';
const dump = (id: string, parte: string, bey: FontePonta['bey'], nota: string, doSpec = false): FontePonta =>
  ({ id, rotulo: `${parte} (dump 3DS)`, arquivo: `dump-3ds/obj/parts/${parte}/${parte}.obj`, eixo: 'origem', revolucao: false, bey, nota, doSpec });

export const FONTES_PONTA: readonly FontePonta[] = [
  {
    id: 'rf', rotulo: 'RF (A-Rubber_Flat, Hjekydell)', arquivo: `${T}thingiverse-7099250-some-metal-fight-beyblade-tracks-and-tips-credit/A-Rubber_Flat.stl`,
    eixo: 'caixa', revolucao: true, bey: 'storm-pegasus-105rf', doSpec: true, nota: 'malha que gerou data/geometria/bo-rf'
  },
  {
    id: 'rf-wm', rotulo: 'RF (BO_RF_rubber_v22, WeldedMetal)', arquivo: `${T}thingiverse-7277321-ss-rf-tip-rubber-flat-tip/BO_RF_rubber_v22.stl`, eixo: 'caixa',
    revolucao: false, bey: 'storm-pegasus-105rf', doSpec: true, nota: 'inserto de borracha; eixo de giro em z no arquivo (ponta em z = -6,9)',
    girar: (x, y, z) => [x, z, y]
  },
  dump('lf', 'BO_LF', 'meteo-l-drago-lw105lf', 'malha que gerou data/geometria/bo-lf', true),
  {
    id: 'lf-stl', rotulo: 'LF (Left_Flat_Tip.STL, ericgallant24)', arquivo: `${T}thingiverse-6518724-beyblade-metal-fight-parts/Left_Flat_Tip.STL`,
    eixo: 'caixa', revolucao: false, bey: 'meteo-l-drago-lw105lf', doSpec: true,
    nota: 'fonte alternativa do LF; a ponta está em y máximo no arquivo (espelhada em y)', girar: (x, y, z) => [x, -y, z]
  },
  {
    id: 'hasbro', rotulo: 'R2F/LRF (Hasbro)', arquivo: `${T}thingiverse-7138790-beyblade-metal-fight-metal-fusion-parts/R2F__LRF_Tip_Hasbro.stl`, eixo: 'caixa',
    revolucao: false, bey: 'meteo-l-drago-lw105lf', doSpec: false,
    nota: 'só comparação, FORA das conclusões: a ponta tem 8,9 mm de diâmetro (encaixe sem a borracha?); ponta em z máximo', girar: (x, y, z) => [x, -z, y]
  },
  {
    id: 'flat-pref', rotulo: 'flat_preformance_tip', arquivo: `${T}thingiverse-2191644-beyblade-attack-type/flat_preformance_tip.stl`, eixo: 'caixa',
    revolucao: false, bey: 'storm-pegasus-105rf', doSpec: false, nota: 'só comparação; a ponta está em z máximo no arquivo', girar: (x, y, z) => [x, -z, y]
  },
  dump('f', 'BO_F', 'storm-pegasus-105rf', 'Flat, só comparação'),
  dump('hf', 'BO_HF', 'storm-pegasus-105rf', 'Hole Flat, só comparação'),
  dump('mf', 'BO_MF', 'storm-pegasus-105rf', 'Metal Flat (2 objetos), só comparação'),
  dump('r2f', 'BO_R2F', 'meteo-l-drago-lw105lf', 'Right Rubber Flat (2 objetos), só comparação'),
  dump('wf', 'BO_WF', 'storm-pegasus-105rf', 'Wide Flat, só comparação'),
];

/** Triângulos da fonte (mm), todos os objetos do arquivo juntos. */
export function triangulosDa(f: FontePonta): Float64Array {
  const caminho = join(ACERVO, f.arquivo);
  const malhas = /\.stl$/i.test(f.arquivo) ? [lerStl(readFileSync(caminho))] : lerObj(readFileSync(caminho, 'utf8'));
  const g = f.girar;
  return juntar(g ? malhas.map((m) => transformar(m, g)) : malhas);
}
