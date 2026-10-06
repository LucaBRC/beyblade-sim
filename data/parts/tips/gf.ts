// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'gf',
  nome: 'Performance Tip GF (Giga Flat)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Giga_Flat',
      'Weight=0.8 grams (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel, vem no Gladiator Bahamdia SP230GF; sem borracha'
    )
  ),
  geometria: 'bo-gf',
  forma: 'flat',
  // luanste (GF_Hasbro.stl): a face é um ANEL plano de r 4,26 a 4,49 mm (36 setores, 4,48–4,49) e o miolo é rebaixado (a ~1,4 mm do fundo). A Fandom: "the
  // tallest and
  // widest Flat Performance Tip". O raio é o fim da face (borda externa 4,49); o anel de 0,23 mm é o limite inferior
  raio: faixaMm(
    4.26, 4.49, fonte('stl', 'luanste GF_Hasbro.stl (Thingiverse 7138790)', 'anel plano: borda externa 4,49, interna 4,26 mm; miolo rebaixado a ~1,4 mm')
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
