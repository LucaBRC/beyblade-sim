// claude---(integra-assets) Fundo da malha do glb pronto × yMin da geometria (m), por `bey/peça`, dos beys do pedido de integração dos assets do dono
// (o padrão é 0,01 mm; regra 9 de docs/agentes/LEIA-ME.md). Cada exceção vale só para a peça daquele bey e leva `aproximação:` com o medido.
const MM = 1e-3;
export const TOL_FUNDO_BEY: Record<string, number> = {
  // aproximação: a malha pintada do glb (do acervo) fica 0,017 a 0,034 mm acima do fundo da peça do dump (tr-105 0,028; bo-hf 0,017; tr-145 0,032;
  // tr-230 0,033); a física usa o yMin da geometria do dump, que assenta a pilha, então o sim não enxerga essa fresta visual
  'storm-pegasus-105rf-v2/tr-105': 0.03 * MM,
  'storm-pegasus-105rf-v2/mw-storm': 0.03 * MM, // medido 0,029
  'lightning-l-drago-100hf/tr-100': 0.03 * MM, // medido 0,029
  'lightning-l-drago-100hf/bo-hf': 0.02 * MM,
  'kreis-cygnus-145wd/tr-145': 0.035 * MM,
  'flash-sagittario-230wd/tr-230': 0.035 * MM,
  // aproximação: o mesmo nos tracks e na face que o dump traz com a origem 0,03 mm do fundo (tr-145 0,032; tr-100 0,029; tr-ad145 0,033; tr-230 0,033;
  // fo-pegasus-iii 0,027); o glb pintado tem o fundo em 0
  'twisted-tempo-145wd/tr-145': 0.035 * MM,
  'blitz-striker-100rsf/tr-100': 0.035 * MM,
  'proto-nemesis-ad145d/tr-ad145': 0.035 * MM,
  'duo-uranus-230wd/tr-230': 0.035 * MM,
  'fusion-hades-ad145swd/tr-ad145': 0.035 * MM,
  'wing-pegasis-90wf/fo-pegasus-iii': 0.03 * MM,
  // claude---(uml-drago) aproximação: a face L-Drago II do dump (l-drago) traz a origem 0,027 mm acima do fundo (yMin 0,02705 mm); o glb do designer tem o
  // fundo em 0, igual ao dos outros 4 nós; a física usa o yMin da geometria, que assenta a pilha, então o sim não enxerga essa fresta visual
  'ultimate-meteo-l-drago-assault-85xf/fo-l-drago': 0.03 * MM, // medido 0,027
  'ultimate-meteo-l-drago-assault-85xf-bb123/fo-l-drago': 0.03 * MM,
  'ultimate-meteo-l-drago-assault-85xf-supreme/fo-l-drago': 0.03 * MM,
};
