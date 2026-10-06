// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'cs',
  nome: 'Performance Tip CS (Coat Sharp / Coating Spike)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Coating Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Coating_Spike',
      'Beywiki também dá 0,8 g (Ray_Unicorno_D125CS)'
    )
  ),
  geometria: 'bo-cs',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa',
    'dump BO_CS: ápice de plástico (malha CS0a) e anel em r 1,50, y 0,35; a borracha (CS1a) é o anel de r 1,50 a 2,48 a 0,35 mm do ápice',
    'a esfera pelo ápice e pelo anel dá 3,39 mm, mas a malha não resolve a ponta; Beywiki: Sharp Tip Width 2,79 mm; a mesma faixa da ES')),
  // atrito de borracha (pedido do briefing): fora do eixo, a ponta anda como a RF (Fandom: "act like a Rubber Flat").
  // O material do contato continua plástico: sai da forma (materialDaPontaDado), e a afiada não é borracha.
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
  // claude---(ray-striker) a ponta composta, só com o toggle fisica.pontaCsComposta ligado (padrão desligado: o `atrito` e o `raioGiro` acima ficam). Pesquisa
  // do Antigravity (rascunhos/pesquisa-ponta-cs.md, Beywiki WBO e Fandom, 06-10-2026): o ápice é de plástico (POM), o anel é de borracha de 5,46 mm de
  // diâmetro e o cone sai de 0,5 a 0,85 mm abaixo dele; a borracha só toca acima de ~10–14° de inclinação ("lançada normal, fica parada como uma Sharp;
  // inclinada ou depois de um golpe, o anel morde e ela corre como RF")
  composta: {
    // o ápice com os números da S (μ no meio da faixa, 0,275; raioGiro de 0,01 mm, o da S calibrada em data/tuning/calibracao.ts): em pé, a CS = a S
    atritoApice: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço', 'o ápice de plástico da CS; a mesma faixa da S')),
    raioGiroApice: faixaMm(0.005, 0.015, fonte('design', 'o raioGiro da S calibrada (0,01 mm)', 'o meio da faixa é o 0,01 mm do tuning tips.s.raioGiro')),
    anel: {
      // geometria fixa (não é botão de tuning: a folga decide o ângulo em que o anel toca)
      raio: mm(2.73, fonte('beywiki', 'Bottom - Coat Sharp: http://wiki.worldbeyblade.org/index.php/Bottom_-_Coat_Sharp', 'Tip Width 5,46 mm (o anel) / 2')),
      // aproximação: a pesquisa dá 0,5 a 0,85 mm e o ângulo crítico de 10° a 14° (θc: r·senθ = R(1 − cosθ) + h·cosθ); 0,6 mm dá 12,7°, o meio de 10–14°.
      // O dump decodificado (BO_CS) dá 0,35 mm (7,4°: tocaria no lançamento normal), fora da pesquisa
      folga: mm(0.6, fonte('beywiki', 'Bottom - Coat Sharp, via rascunhos/pesquisa-ponta-cs.md §1.4', 'aproximação: 0,5 a 0,85 mm; usado 0,6 (θc 12,7°)')),
      atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF e da RS (borracha)')),
      raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'a mesma faixa da RF e da RS (a borracha amassa mais)')),
      // o anel é um ponto a 2,7 mm do eixo sem o ápice por baixo: com a correção de penetração de 1 m/s (Baumgarte) a varredura de energia deu 119 ticks
      // com ganho em 40 corridas; com 0,05 m/s (o teto da "física nova", data/tuning/correcao-chao.ts) deu zero (energia-composta.ts)
      correcaoMaxima: faixa(0.03, 0.07, fonte('design', 'teto da correção de penetração do anel (m/s); o da física nova é 0,05',
        'medido: ganho de energia na troca ápice ↔ anel')),
    },
  },
});
