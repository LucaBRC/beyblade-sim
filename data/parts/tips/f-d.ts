// claude---(sistema-4d)
// F:D (Final Drive), fundo 4D: ponta e track numa peça só. Lançado, a força centrífuga abre as duas abas e põe para fora a
// ponta Semi-Flat (SF); com o giro baixo ela recolhe e o bey fica na borracha larga, de forma Hole Flat (Fandom,
// Performance Tip - Final Drive; Beywiki, Big_Bang_Pegasis_F:D). claude---(integra-modelos) O dump não tem malha do F:D: a
// geometria 'bo-f-d' é a malha feita no Blender (acervo/modelagem/fisica/big-bang-pegasis-f-d/fd-completo.stl, 27,98 × 21,18 mm);
// os raios das duas pontas saem das malhas fd-sf.stl e fd-borracha.stl (o contato é paramétrico: forma + raio).
import { faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'f-d',
  nome: '4D Bottom F:D (Final Drive)',
  massa: g(5.9, fonte('fandom', 'Performance Tip - Final Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Drive',
    'Beywiki dá 5,85 g, 27,78 mm de largura e 21,18 mm de altura (Big_Bang_Pegasis_F:D); lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'bo-f-d',
  // giro alto: a SF de plástico
  forma: 'flat',
  // claude---(integra-modelos) a SF tem Ø 3,70 mm; a face plana do fundo vai até r 1,03–1,05 mm (vértices a y ≤ 0,02 mm, por
  // azimute) e a borda arredondada passa de 1,12 mm a y 0,05 (voxel de 0,04 mm). Antes: 0,99–1,03 da BO_SF do dump
  raio: faixaMm(1.03, 1.12, fonte('stl', 'modelagem Blender (03-10-2026): fd-sf.stl',
    'fim da face plana: r 1,03–1,05 mm a y ≤ 0,02, 1,12 a y ≤ 0,05')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
  fundo4d: {
    // claude---(integra-modelos) o corte fica no topo da borracha: abaixo dele só a SF e a borracha (o contorno do fundo 4D é plástico)
    contornoAcimaDe: mm(3.0, fonte('stl', 'modelagem Blender (03-10-2026): fd-completo.stl',
      'raio por fatia de 1 mm: SF 1,85 (0–1), borracha 5,20 e 6,81 (1–3; o tronco vai de y 1,53 a 3,00, Ø 12,5 no topo), corpo 7,82 (3–4) até 13,99 (7–12)')),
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
      // claude---(integra-modelos) a borracha é um tronco de cone (Ø 12,5 mm no topo, 1,47 mm de altura) com o fundo em anel
      // plano de r 2,35 a 4,37 mm (y ≤ 0,02; 4,48 a y ≤ 0,05). O modelo 'borracha' é um disco: o raio é o fim do anel.
      // Antes: 1,80–2,01 mm, o anel da Hole Flat do dump (BO_HF)
      raio: faixaMm(4.37, 4.48, fonte('stl', 'modelagem Blender (03-10-2026): fd-borracha.stl',
        'anel plano do fundo de r 2,35 a 4,37 mm (y ≤ 0,02) e 4,48 (y ≤ 0,05), igual em todo azimute; o furo do meio não entra no modelo')),
      atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
      raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
    },
  },
});
