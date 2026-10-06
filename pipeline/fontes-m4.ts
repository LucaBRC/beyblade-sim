// claude---(integra-assets)
// Peças novas de Death Quetzalcoatl 125RDF, Omega Dragonis 85XF, Mercury Anubis 85XF e Wing Pegasis 90WF (acervo/modelagem/<bey>/ficha.json). Fonte: o STL de
// física
// (mm, Y para cima, eixo em x = z = 0, fundo em y = 0), ou o dump onde a ficha diz que ele existe (Wing). O track 85 e a ponta XF são o mesmo corpo no Omega e
// no Mercury.
import type { Fonte } from './fontes.ts';

const stl = (id: string, bey: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/${bey}/${arquivo}.stl` });
// baseNoZero: o glb pronto do acervo tem o fundo de cada malha em 0, e o dump traz a origem 0,03 a 2,5 mm do fundo (a roda Twisted, 2,47 mm)
const dump = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj`, baseNoZero: true });

export const FONTES_M4: readonly Fonte[] = [
  stl('fo-quetzalcoatl', 'death-quetzalcoatl-125rdf', 'fo-quetzalcoatl--plastico'),
  stl('cw-quetzalcoatl', 'death-quetzalcoatl-125rdf', 'cw-quetzalcoatl--pc'),
  stl('mw-death', 'death-quetzalcoatl-125rdf', 'mw-death--ataque--metal'),
  stl('mw-death-defesa', 'death-quetzalcoatl-125rdf', 'mw-death--defesa--metal'), // claude---(modos-assets) frame girado 180°, modo Defesa
  stl('tr-125', 'death-quetzalcoatl-125rdf', 'tr-125--plastico'),
  stl('bo-rdf', 'death-quetzalcoatl-125rdf', 'bo-rdf--plastico-e-borracha'),
  stl('fo-dragonis', 'omega-dragonis-85xf', 'fo-dragonis--plastico'),
  stl('cw-dragonis', 'omega-dragonis-85xf', 'cw-dragonis--pc'),
  stl('mw-omega', 'omega-dragonis-85xf', 'mw-omega--assault--metal'),
  stl('mw-omega-barrage', 'omega-dragonis-85xf', 'mw-omega--barrage--metal'), // claude---(modos-assets) frame girado 60°, modo Barrage
  stl('tr-85', 'omega-dragonis-85xf', 'tr-85--plastico'),
  stl('bo-xf', 'omega-dragonis-85xf', 'bo-xf--plastico'),
  stl('fo-anubius', 'mercury-anubis-85xf', 'fo-anubius--plastico'),
  stl('cw-anubius', 'mercury-anubis-85xf', 'cw-anubius--pc'),
  stl('mw-mercury', 'mercury-anubis-85xf', 'mw-mercury--metal'),
  dump('mw-wing', 'MW_Wing'),
  dump('tr-90', 'TR_90'),
  dump('bo-wf', 'BO_WF'),
];
