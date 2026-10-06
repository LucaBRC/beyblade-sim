// claude---(assets-medida)
// Pontas dos modelos de fã em acervo/assets-usuario (STL com o eixo em z, ponta em z mínimo). Cada fonte aponta o corpo
// desconexo mais baixo (> 20 triângulos) do bey montado. `dump` é a peça do dump 3DS com a mesma malha (null: sem par).
import { join } from 'node:path';
import { corpos } from './componentes.ts';
import type { FontePonta } from './fontes.ts';
import { lerMalhaDoAcervo } from './lerarq.ts';
import { RAIZ_ASSETS } from './inventario.ts';

export interface FonteAsset {
  readonly id: string;
  readonly rotulo: string;
  readonly arquivo: string; // relativo a assets-usuario
  readonly bey: FontePonta['bey']; // inércia e l do θ*
  readonly doSpec: boolean; // é a ponta do spec do `bey`
  readonly dump: string | null;
  readonly nota: string;
}

const IK = 'zips/ikpoo/';
export const FONTES_ASSETS: readonly FonteAsset[] = [
  {
    id: 'rf-asset', rotulo: 'RF (Storm Pegasus.stl)', arquivo: 'Storm Pegasus.stl', bey: 'storm-pegasus-105rf', doSpec: true, dump: null,
    nota: 'RF: o dump não tem RF; os vértices caem sobre a superfície do A-Rubber_Flat do Hjekydell (cópia decimada ou mesma origem): não é terceira fonte'
  },
  {
    id: 'lf-asset', rotulo: 'LF (Meteor L Drago, ikpoo)', arquivo: `${IK}meteor-l-drago/Meteor L Drago.stl`, bey: 'meteo-l-drago-lw105lf', doSpec: true,
    dump: 'BO_LF', nota: 'inserto de 180 triângulos; cópia do BO_LF/BO_R2F do dump (espelhada)'
  },
  {
    id: 'r2f-asset', rotulo: 'R2F (Galaxy Pegasus, ikpoo)', arquivo: `${IK}galaxy-pegasus/Galaxy pegasus.stl`, bey: 'meteo-l-drago-lw105lf', doSpec: false,
    dump: 'BO_R2F', nota: 'mesmo corpo do LF acima: não é segunda fonte'
  },
  {
    id: 'hf-asset', rotulo: 'HF (Lightning L-Drago.stl)', arquivo: 'Lightning L-Drago.stl', bey: 'storm-pegasus-105rf', doSpec: false, dump: 'BO_HF',
    nota: 'só comparação; track 100 (10,00 mm), não LW105'
  },
  {
    id: 'mf-asset', rotulo: 'MF (Spiral Lyre)', arquivo: 'zips/Osatoikpoo/spiral-lyre/Spiral Lyre.stl', bey: 'storm-pegasus-105rf', doSpec: false,
    dump: 'BO_MF', nota: 'só comparação'
  },
  {
    id: 'wf-asset', rotulo: 'WF (Wing Pegasus, ikpoo)', arquivo: `${IK}wing-pegasus/Wing Pegasis.stl`, bey: 'storm-pegasus-105rf', doSpec: false, dump: 'BO_WF',
    nota: 'só comparação'
  },
  {
    id: 'q-asset', rotulo: 'Q (Storm Capricorn.stl)', arquivo: 'Storm capricorn.stl', bey: 'storm-pegasus-105rf', doSpec: false, dump: 'BO_Q',
    nota: 'só comparação (Quake)'
  },
  {
    id: '992-asset', rotulo: 'Omega Dragonis (corpo de 992 triângulos)', arquivo: 'zips/Osatoikpoo/omega-dragonis/Omega Dragonis.stl',
    bey: 'storm-pegasus-105rf', doSpec: false, dump: null, nota: 'sem par no dump; mesmo corpo no Mercury Anubis'
  },
  {
    id: 'hfs-asset', rotulo: 'HF/S (Storm Aquario)', arquivo: 'zips/Osatoikpoo/storm-aquario/Storm Aquario .stl', bey: 'storm-pegasus-105rf', doSpec: false,
    dump: null, nota: 'sem par no dump (nenhum corpo casa)'
  },
];

/** Triângulos (mm) do corpo mais baixo do arquivo, com o eixo em Y e a ponta em y mínimo (z do arquivo → y). */
export function triangulosDaPonta(f: Pick<FonteAsset, 'arquivo'>): Float64Array {
  const c = corpos(lerMalhaDoAcervo(join(RAIZ_ASSETS, f.arquivo))).filter((b) => b.nTri > 20);
  const baixo = c.reduce((m, b) => (b.min[2] < m.min[2] ? b : m));
  const t = baixo.triangulos.slice();
  for (let i = 0; i < t.length; i += 3) {
    const z = t[i + 2]!;
    t[i + 2] = t[i + 1]!;
    t[i + 1] = z;
  }
  return t;
}
