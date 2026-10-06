// claude---(sistema-4d)
// F:D (Final Drive), fundo 4D: ponta e track numa peça só. Lançado, a força centrífuga abre as duas abas e põe para fora a
// ponta Semi-Flat (SF); com o giro baixo ela recolhe e o bey fica na borracha larga, de forma Hole Flat (Fandom,
// Performance Tip - Final Drive; Beywiki, Big_Bang_Pegasis_F:D). O dump não tem malha do F:D: a geometria 'bo-f-d' é a do
// X:D escalada para a largura e a altura da Beywiki (pipeline/fontes.ts, escalarPara).
import { faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'f-d',
  nome: '4D Bottom F:D (Final Drive)',
  massa: g(5.9, fonte('fandom', 'Performance Tip - Final Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Drive',
    'Beywiki dá 5,85 g, 27,78 mm de largura e 21,18 mm de altura (Big_Bang_Pegasis_F:D); lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'bo-f-d',
  // giro alto: a SF de plástico
  forma: 'flat',
  raio: faixaMm(0.99, 1.03, fonte('dump-3ds', 'BO_SF', 'a SF do F:D não tem malha própria; a face plana da BO_SF vai até r 0,99–1,03 mm')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
  fundo4d: {
    contornoAcimaDe: mm(3.0, fonte('dump-3ds', 'BO_X_D escalado (bo-f-d)', 'o contorno vai a r 3,00 mm até y 3 e salta para 5,92 mm na fatia de 3 a 4 mm')),
  },
  // limite do modelo: a borracha fica 1,53 mm acima do fundo da SF (Beywiki: altura 21,18 mm, "Tip Height at rubber"
  // 19,65 mm); a troca do sim muda só o contato (massa, malha e l são os da peça), então o bey não desce esses 1,53 mm
  // (cerca de 7% do l) ao trocar
  troca: {
    // claude---(fd-2500) decisão do dono (03-10-2026): a 1500 rpm a troca vinha perto de parar e mal entrava em ataque
    abaixoDe: faixaRpm(2500, 2500, fonte('design', 'sem número publicado; 2500 rpm por decisão do dono (03-10-2026)',
      'Fandom: "the activation occurs at low Spin Velocity"; o lançador dá 4000–5500 rpm')),
    ponta: {
      forma: 'borracha',
      raio: faixaMm(
        1.80, 2.01,
        fonte('dump-3ds', 'BO_HF', 'a borracha do F:D não tem malha; o anel plano da Hole Flat vai de r 1,20 a 1,80 mm no fundo e 2,01 mm a 0,3 mm de altura')
      ),
      atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
      raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
    },
  },
});
