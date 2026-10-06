// claude---(metal-pecas)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'rb',
  nome: 'Performance Tip RB (Rubber Ball)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Rubber Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Ball',
      'Weight=0.8 grams (wikitext pela API, 06-10-2026); Beywiki (Jade_Jupiter_S130RB) dá 0,82 g. '
      + 'Corpo fumê translúcido, bola de borracha rosa (foto Bottom_rb_img.jpg)'
    )
  ),
  // aproximação: sem medida publicada da RB. A Beywiki (Jade_Jupiter_S130RB) diz "essentially a Metal Ball tip, but with rubber" e "wider than a
  // regular B Bottom"; a Fandom, "the widest Rubber-based Performance Tip": a malha de revolução (pipeline/revolucao/gerar_metal_pecas.py) é a da
  // MB (Full Width 15,91, calota r 3,458 mm, altura 10,96), com o volume que 0,8 g pede (plástico + borracha, ~1,1 g/cm³)
  geometria: 'bo-rb',
  forma: 'bola',
  raio: faixaMm(
    3.2, 3.6,
    fonte(
      'estimativa', 'a bola da MB (Beywiki, Poison_Giraffe_S130MB: 3,457 mm)',
      'a Beywiki diz que a RB é a MB em borracha; sem medida própria, faixa de ±0,2 mm'
    )
  ),
  // aproximação: a família é a bola (Fandom: "a Ball Performance Tip, made of rubber"), mas o sim só troca o material do contato na forma `borracha`
  // (disco plano): a RB tem o atrito da borracha (como a RS, que é `afiada`) e a rigidez e a restituição do plástico; ponta de bola de borracha
  // não existe no sim
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF e da RS (borracha)')),
  // aproximação (decisão do dono, 06-10-2026): o raioGiro da RB é o raio da calota de borracha medido no contorno de revolução da malha
  // (bo-rb: pipeline/revolucao/gerar_metal_pecas.py, `raio_bola` 3,458 mm no materiais.json do acervo; base da calota 6,87/2 = 3,435 mm), faixa
  // 3,40 a 3,50 mm. A bola da B e da SD usa 0,02 a 1,0 mm (o ponto de contato gasta pouco giro); aqui o atrito de borracha age na calota inteira
  raioGiro: faixaMm(
    3.40, 3.50,
    fonte('estimativa', 'raio da calota de borracha no contorno de revolução da malha (raio_bola 3,458 mm)', 'decisão do dono em 06-10-2026')
  ),
});
