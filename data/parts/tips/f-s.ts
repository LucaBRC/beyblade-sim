// claude---(integra-stl) F:S (Final Survive), fundo 4D do L-Drago Destroy: ponta e track numa peça só. Lançado, a força
// centrífuga abre as duas travas, que seguram a ponta S recolhida, e o bey roda no anel Hole Flat (HF); com o giro baixo a
// S sai e o bey fica na ponta afiada (Fandom, Performance Tip - Final Survive: o espelho do F:D). A malha
// (acervo/modelagem/fisica/l-drago-destroy-f-s/bo-f-s-estado-s--plastico.stl) está no estado S, o do STL do dono e do glb.
// Limite do modelo (o mesmo do F:D): a troca muda só o contato; no HF o bey de verdade fica 1,01 mm mais baixo (o vão entre
// o ápice da S e o anel, medido na malha; a Beywiki dá 1,44), e no sim fica com a altura do estado S
import { faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

const atrito = faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço'));

export default tip({
  id: 'f-s',
  nome: '4D Bottom F:S (Final Survive)',
  massa: g(5.7, fonte('fandom', 'Performance Tip - Final Survive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Survive',
    'Weight=5.7 grams (infobox, wikitext pela API do MediaWiki, 03-10-2026)')),
  geometria: 'bo-f-s',
  // giro alto: o anel HF
  forma: 'flat',
  raio: faixaMm(2.73, 2.80, fonte('stl', 'acervo/modelagem/fisica/l-drago-destroy-f-s/bo-f-s-estado-hf--plastico.stl',
    'anel HF de r 1,61 a 2,73 mm no fundo e 2,80 mm a 0,2 mm de altura (furo da S no meio)')),
  atrito,
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
  fundo4d: {
    contornoAcimaDe: mm(
      4.0,
      fonte(
        'stl', 'bo-f-s-estado-s--plastico.stl',
        'o nariz vai a r 3,64 mm até y 4 (a S e o anel embaixo); de 4 a 5 mm r 4,87–5,26, e o corpo largo começa em y 5 (r 7,9)'
      )
    ),
  },
  troca: {
    // claude---(debug-c)
    abaixoDe: faixaRpm(800, 1200, fonte('design',
      'sem número publicado; decisão do dono (03-10-2026, noite): a S só sai lá pelos 1000 rpm, 2500 era cedo demais e deixava o L-Drago Destroy fraco',
      'Fandom: "As spin rotation decreases, the Spike tip ejects"; o lançador dá 4000–5500 rpm')),
    ponta: {
      forma: 'afiada',
      raio: faixaMm(
        0.5, 1.0,
        fonte(
          'estimativa', 'a S do F:S: cone de meio-ângulo ~64° até r 1,52 mm a 0,75 mm de altura; o ápice é um vértice e a malha não resolve o raio',
          'a faixa da S (data/parts/tips/s.ts)'
        )
      ),
      atrito,
      raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
    },
  },
});
