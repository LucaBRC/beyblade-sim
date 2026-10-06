// claude---(leva-v2-a)
// Peças novas do Storm Aquario 100HF/S v2 (acervo/modelagem/storm-aquario-100hf-s-v2): o STL do dono não tem nenhum corpo igual ao do dump
// (5 de 5 sem par; acervo/modelagem/storm-aquario-100hf-s-v2/aquario-registro.json). STL de física por peça (mm, Y para cima, eixo em x = z = 0,
// fundo em y = 0), feito por acervo/modelagem/_v2a/separar_aquario.py. As cascas ficam cruas; a massa vem sempre do dado.
import type { Fonte } from './fontes.ts';

const stl = (id: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/storm-aquario-100hf-s-v2/${arquivo}.stl` });

// As 7 faces do dono que são cópia do dump: a geometria v2 tem a mesma malha da v1 (o glb pintado fica no quadro do dump) e id próprio,
// porque o manifesto do bey acha a geometria por 'fo-' + id da peça e a Oficina acha o bey de fábrica pelo conjunto de peças.
const face = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

export const FONTES_LEVA_V2_A: readonly Fonte[] = [
  face('fo-pegasus-galaxy-v2', 'FO_Pegasus_baku'), face('fo-l-drago-meteo-v2', 'FO_L_Drago_baku'), face('fo-unicorno-v2', 'FO_Striker_baku'),
  face('fo-horuseus-v2', 'FO_Horuseus'), face('fo-destroyer-v2', 'FO_Destroyer'), face('fo-kerbecs-v2', 'FO_Kerbecs'), face('fo-capricorn-v2', 'FO_Capricorn'),
  stl('fo-aquario-v2', 'fo-aquario-v2--plastico'),
  stl('cw-aquario-v2', 'cw-aquario-v2--plastico'),
  stl('mw-storm-aquario-v2', 'mw-storm-aquario-v2--metal'),
  stl('tr-100-aquario-v2', 'tr-100-aquario-v2--plastico'),
  stl('bo-hf-s-v2', 'bo-hf-s-v2--plastico'),
];
