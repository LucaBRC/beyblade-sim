// claude---(metal-pecas)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'mb',
  nome: 'Performance Tip MB (Metal Ball)',
  massa: g(
    1.5,
    fonte(
      'fandom', 'Performance Tip - Metal Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Ball',
      'Weight=1.5 grams (wikitext pela API, 06-10-2026); Beywiki (Poison_Giraffe_S130MB) dá 1,4 g; usado o do Fandom. '
      + 'Corpo fumê translúcido, bola de aço (foto Bottom_mb_img.jpg)'
    )
  ),
  // aproximação: malha de revolução por medidas (pipeline/revolucao/gerar_metal_pecas.py; Beywiki, Poison_Giraffe_S130MB: Full Width 15,91, Tip
  // Width 6,87, Full Height 10,96, Tip Height 7,90): calota de esfera de aço (r 3,457, 71,6 mm³) + flange e copa de plástico. A massa fica uniforme
  // no volume todo (1,58 g/cm³ medido, abaixo do teto de 1,6): o aço de baixo não pesa no fundo, e a inércia de 1,5 g é desprezível diante da roda
  geometria: 'bo-mb',
  forma: 'bola',
  raio: faixaMm(
    3.40, 3.50,
    fonte(
      'beywiki', 'Poison_Giraffe_S130MB: http://wiki.worldbeyblade.org/index.php?title=Poison_Giraffe_S130MB',
      'Tip Width 6,87 e Full − Tip Height 3,06 mm dão R = (3,435² + 3,06²)/(2·3,06) = 3,457 mm, a conta da SD e da B (a calota é quase uma semiesfera)'
    )
  ),
  // aproximação: o atrito é o de aço × ABS, mas o material do contato continua plástico (só a forma `borracha` o muda): a restituição e a rigidez
  // do contato são as de plástico × plástico, como na MS; o sim não tem ponta de metal
  atrito: faixa(0.15, 0.45, fonte('literatura', 'aço × ABS 0,2–0,45 (o mesmo de data/estadios/bb10.ts); aço × PA ~0,15–0,4')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
