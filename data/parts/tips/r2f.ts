// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'r2f',
  nome: 'Performance Tip R2F (Right Rubber Flat)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Right Rubber Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Right_Rubber_Flat',
      'Beywiki também dá 0,8 g (Galaxy_Pegasis_W105R²F)'
    )
  ),
  geometria: 'bo-r2f',
  forma: 'borracha',
  raio: mm(2.66, fonte('dump-3ds', 'BO_R2F', 'a_face: fim da face plana, média por azimute 2,66 (2,41–2,78), pipeline/quina; o fundo é o do BO_LF espelhado. As 6 curvas para a direita (estrela) não entram: disco')),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
