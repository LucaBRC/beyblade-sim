// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'rf',
  nome: 'Performance Tip RF (Rubber Flat)',
  massa: g(0.8, fonte('fandom', 'Performance Tip RF (Rubber Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat', 'Beywiki também dá 0,8 g (Storm_Pegasis_105RF)')),
  geometria: 'bo-rf',
  forma: 'borracha',
  raio: mm(2.775, fonte('fandom', 'Performance Tip - Rubber Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat', 'metade da largura da ponta, 5,55 mm')),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')), // claude---(arcade)
});
