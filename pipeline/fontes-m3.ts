// claude---(integra-assets)
// Peças novas de Phantom Orion B:D, Variares D:D, Duo Uranus 230WD e Fusion Hades AD145SWD (acervo/modelagem/<bey>/ficha.json). Fonte: o dump onde a ficha
// diz que o STL do dono é cópia dele (Phantom, face do Variares); senão, o STL de física (mm, Y para cima, eixo em x = z = 0, fundo em y = 0).
// B:D e D:D são fundos 4D (ponta e track numa peça só). O Variares não tem Energy Ring: frame de metal na roda e PC Frame na clear wheel.
import type { Fonte } from './fontes.ts';

const stl = (id: string, bey: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/${bey}/${arquivo}.stl` });
// baseNoZero: o glb pronto do acervo tem o fundo de cada malha em 0, e o dump traz a origem 0,03 a 2,5 mm do fundo (a roda Twisted, 2,47 mm)
const dump = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj`, baseNoZero: true });

export const FONTES_M3: readonly Fonte[] = [
  dump('fo-orion', 'FO_Orion'),
  dump('cw-orion', 'CW_Orion'),
  dump('mw-phantom', 'MW_Phantom'),
  stl('mw-phantom-ataque', 'phantom-orion-b-d', 'mw-phantom--ataque--metal-e-pc'), // claude---(modos-assets) frame virado 180°, modo Ataque
  { ...stl('bo-bd', 'phantom-orion-b-d', 'bo-bd-completo--plastico-e-aco'), fundo4d: true },
  dump('fo-variares', 'FO_VariAres'),
  stl('mw-variares-frame', 'variares-d-d', 'mw-variares-frame--metal'),
  stl('cw-variares-pc', 'variares-d-d', 'mw-variares-pc--defesa--plastico'),
  { ...stl('bo-dd', 'variares-d-d', 'bo-dd-completo--wide-ball--plastico'), fundo4d: true },
  stl('fo-uranus', 'duo-uranus-230wd', 'fo-uranus--plastico'),
  stl('cw-uranus', 'duo-uranus-230wd', 'cw-uranus--pc'),
  stl('mw-duo', 'duo-uranus-230wd', 'mw-duo--metal'),
  stl('mw-duo-ataque', 'duo-uranus-230wd', 'mw-duo--giro-mais90--metal'), // claude---(modos-assets) frame girado 90° sobre o core, modo Ataque
  stl('fo-hades', 'fusion-hades-ad145swd', 'fo-hades--plastico'),
  stl('cw-hades', 'fusion-hades-ad145swd', 'cw-hades--pc'),
  {
    ...stl('mw-fusion', 'fusion-hades-ad145swd', 'mw-fusion--balance--metal-e-borracha'),
    // o frame de borracha, num STL à parte, é a peça mais baixa da roda (14,491 na montagem): o fundo dele é o da roda, dyMm 0
    borrachaStl: { origem: 'modelagem/fisica/fusion-hades-ad145swd/mw-fusion-borracha--balance--borracha.stl', dyMm: 0 },
  },
  { // claude---(modos-malhas) modo Defesa: os frames trocam de lugar, borracha em cima (Fandom, Fusion_Wheel_-_Fusion). O frame de metal desce ao fundo da
    // roda e a mesma borracha sobe a altura dele, 7,511 mm (a malha da Defesa no acervo é essa união: _m3/receita "uniao", mediana 0,06 mm)
    ...stl('mw-fusion-defesa', 'fusion-hades-ad145swd', 'mw-fusion--defesa--metal-e-borracha'),
    borrachaStl: { origem: 'modelagem/fisica/fusion-hades-ad145swd/mw-fusion-borracha--balance--borracha.stl', dyMm: 7.511 },
  },
  stl('bo-swd', 'fusion-hades-ad145swd', 'bo-swd--plastico'),
];
