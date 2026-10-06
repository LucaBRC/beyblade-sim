// claude---(leva-evolution-ds)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'yen-ds',
  nome: 'Performance Tip Yen (DS Bakushin Susanow Attacks, Big Mac 320YEN)',
  massa: g(6.33, fonte('medicao', 'volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2)',
    "aproximação: peça do bey-promoção Big Mac 320YEN (McDonald's Japão, 2010; o pão de baixo do hambúrguer). A Fandom (Big_Mac_320YEN) não dá peso por peça; 5,752 cm³ × 1,1 = 6,33 g. "
    + 'Malha do DS na escala 12,52 mm/unidade (média de 8 razões, 11,78 a 13,16, entre a roda do jogo e a malha)')),
  geometria: 'bo-yen-ds',
  // Um disco de 4,3 mm de espessura e raio ~21 mm (o pão): a Fandom diz "overall flatness" e "very smooth and soft surface". O raio de contato vem da malha,
  // não de uma ponta real.
  forma: 'flat',
  raio: faixaMm(
    20.2, 21.0,
    fonte(
      'medicao', 'malha Yen do DS: raio 20,2 mm no fundo (y ≤ 0,15 mm) a 21,0 mm (borda)', 'escala 12,52 mm/unidade; é um pão de hambúrguer, não uma ponta real'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
