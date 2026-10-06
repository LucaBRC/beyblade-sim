// claude---(dados-slice)
import { faixa, faixaMm, fisica, fonte } from '../src/content/autoria.ts'; // claude---(f2b-ligar) faixaMm; claude---(ponta-johnson) sem faixaGraus
import arcade from './arcade.ts'; // claude---(catalogo)
import { materiais, madeira, mesa, elasticidade } from './_fisica-materiais.ts'; // claude---(a1-colunas)

export default fisica({
  // claude---(ar-geometrico) disco liso de Cochran (src/content/arrasto-ar.ts) × este multiplicador de lâminas e borda
  arFormato: faixa(1, 8, fonte('design', 'multiplicador de formato sobre o disco liso (limite inferior)', 'sem medida: lâminas e borda; a calibração escolhe')),
  // claude---(wd-crista) toggle (0 desliga, 1 liga; limiar 0,5), padrão 0 em data/tuning/contato-bola.ts
  contatoBolaExato: faixa(
    0, 1,
    fonte(
      'design', 'contato exato esfera × relevo da ponta bola (tips/bola.ts)',
      'o plano sob o centro dá penetração fantasma e normal de 45–57° no flanco da crista; Em teste, decisão do dono'
    )
  ),
  // claude---(ray-striker) toggle (0 desliga, 1 liga; limiar 0,5), SEM arquivo de tuning: sem valor o meio da faixa (0,5) fica desligado
  pontaCsComposta: faixa(
    0, 1,
    fonte(
      'design', 'ponta composta da CS: ápice de plástico (μ e raioGiro da S) e anel de borracha que toca só inclinado (sim/tips/composta.ts)',
      'a CS de hoje tem atrito de borracha no ápice; Em teste, decisão do dono. Ligar pede nova calibração da CS (nuvem)'
    )
  ),
  // claude---(choque-especulativo) toggle (0 desliga, 1 liga; limiar 0,5), padrão 0 em data/tuning/choque.ts. 1 = o par bey × bey não quica antes de
  // tocar: o ponto especulativo só fecha a folga (alvo = profundidade/dt); o quique de Newton fica para quando penetra (Box2D).
  // Revisão total F1: o atalho usava ω×r de um ponto no ar (~7 m/s) e disparava o choque a 2–3 mm, dependente de dt.
  // claude---(choque-geometrico) toggle (0/1; padrão 0 em data/tuning/choque.ts). 1 = o ponto bey × bey ainda separado só leva impulso se a folga
  // fechar de fato no tick, pela geometria girada dos dois beys (src/sim/fechamento-geo.ts); revisão total F1, passo 2
  // claude---(correcao-chao) teto (m/s) da velocidade com que a ponta e a roda saem de dentro do chão ou da parede (Baumgarte); padrão 1 em
  // data/tuning/correcao-chao.ts. Revisão total F2: com 1 m/s a correção cria energia e o bey decola na Tornado Ridge
  correcaoChaoMaxima: faixa(
    0.01, 1,
    fonte(
      'design', 'teto da correção de penetração da ponta e da roda × estádio (preparar.ts)',
      'revisão total F2: o Baumgarte faz 75% da energia de translação no flanco da crista; proposta ≤ 0,05 m/s'
    )
  ),
  // claude---(f6-baixos) toggle (0/1; padrão 0 em data/tuning/ar-eixo.ts). 1 = o arrasto do ar age só na componente de L ao longo do eixo do bey (o giro);
  // a transversal (nutação/precessão) não decai. Revisão total F6: o arrasto escalava o L inteiro por I3
  arSoNoEixo: faixa(
    0, 1,
    fonte(
      'design', 'arrasto do ar só na componente axial de L (contato-chao.ts, aplicarArrasto)',
      'revisão total F6: a parte transversal de L não é giro; o efeito é pequeno'
    )
  ),
  // claude---(f3-normal) toggle (0/1; padrão 0 em data/tuning/normal-chao.ts). 1 = a normal do chão de grade é o gradiente exato da bilinear da célula (a
  // mesma da altura), não a bilinear dos gradientes dos nós; revisão total F3: em faces de 45°+ o desvio chegava a 29° (p95 9°)
  normalGradienteExato: faixa(
    0, 1,
    fonte(
      'design', 'normal do chão de grade = gradiente exato da altura bilinear (src/sim/chao-grade.ts)',
      'revisão total F3: o corpo desliza numa normal e penetra outra superfície; Em teste, decisão do dono'
    )
  ),
  choqueFechamentoGeometrico: faixa(
    0, 1,
    fonte(
      'design', 'a folga do choque bey × bey fecha pela geometria dos dois contornos girados, não pela velocidade de um ponto no ar',
      'revisão total F1 passo 2; Em teste, decisão do dono'
    )
  ),
  choqueSemQuiqueEspeculativo: faixa(
    0, 1,
    fonte(
      'design', 'o choque bey × bey só quica quando os contornos se tocam (src/sim/preparar.ts)',
      'revisão total F1: perda de giro dependente do dt (55% em 1/2000, 22% convergido); Em teste, decisão do dono'
    )
  ),
  // claude---(calibrar-pontas) toggle (0 desliga, 1 liga; limiar 0,5; sem tuning fica desligado): a normal horizontal do choque
  // bey × bey sai do flanco do dente e, num tick, troca giro por translação com braço grande (diagnóstico das batalhas,
  // 05-10-2026); com ele, o ângulo entre a normal horizontal e a radial do alvo fica limitado a atan(choqueTangenteMax)
  choqueNormalLimitada: faixa(0, 1, fonte('design', 'limite do ângulo da normal do choque bey × bey (normal-contato.ts)', 'em teste; decisão do dono')),
  choqueTangenteMax: faixa(0, 0.5, fonte('design', 'tan do ângulo máximo normal × radial no choque', '0 = radial pura; 0,18 ≈ 10°, 0,36 ≈ 20°, 0,5 ≈ 27°')),
  // claude---(calibrar-pontas) toggle (sem tuning fica desligado; só junto com choqueNormalLimitada): o teto vale para o toque leve, e a
  // normal do flanco volta aos poucos com a aproximação, inteira de choqueVelocidadeForte para cima (normal-contato.ts, misturarPorForca).
  // Medida de 05-10: hoje um toque leve tira ~19% do giro de cada bey, mais que um golpe médio (7%)
  // claude---(calibrar-pontas) toggle (sem tuning fica desligado): o contato especulativo bey × bey só quica já se os CENTROS fecham
  // a folga no tick (preparar.ts, aproximacaoDaFolga); hoje decide pela velocidade do ponto material girando (ω×r ~7 m/s no flanco),
  // e o choque saía com os beys a 2–3 mm, com a perda dependendo do dt (revisão total, F1)
  choqueQuiqueGeometrico: faixa(
    0, 1,
    fonte(
      'design', 'o especulativo bey × bey quica pela aproximação dos centros, não pela velocidade do ponto girando',
      'conserto do F1 da revisão total; decisão do dono'
    )
  ),
  choqueNormalPorForca: faixa(
    0, 1,
    fonte(
      'design', 'normal limitada pela força da pancada: toque leve quase radial, golpe forte com o flanco (smash)',
      'pedido do dono, 05-10-2026; decisão do dono'
    )
  ),
  choqueVelocidadeForte: faixa(
    0.2, 2,
    fonte(
      'design', 'aproximação dos centros (m/s) a partir da qual vale a normal do flanco inteira',
      'pancadas medidas: leves < 0,1 m/s, médias 0,1–0,6, fortes 0,6–1,3'
    )
  ),
  // claude---(calibrar-pontas) toggle (sem tuning fica desligado): "crista que segura" (src/regras/crista-segura.ts). Os beys baixos
  // (track 85, x-d) cruzam a Tornado Ridge andando (0,1–0,3 m/s, na ponta ou na roda), rodam por fora raspando a roda e tombam
  // ou saem sozinhos; a saída por golpe cruza no ar a 0,5–3 m/s. Com ela, quem chega abaixo de vPassa para antes do pico
  cristaSegura: faixa(0, 1, fonte('design', 'a Tornado Ridge real prende a ponta (pedido do dono, 05-10-2026)', 'regra de jogo; decisão do dono')),
  cristaSeguraVelocidade: faixa(
    0.2, 1,
    fonte(
      'design', 'velocidade radial a partir da qual o bey passa a crista (abaixo dela, para antes do pico)', 'auto-KO cruza a 0,1–0,4 m/s; golpe a 0,5–3 m/s'
    )
  ),
  // claude---(calibrar-pontas) toggle (sem tuning fica desligado; só na batalha, com a pós-rodada): quem para segue com colisão
  paradoSegue: faixa(
    0, 1, fonte('design', 'o bey parado (sem giro ou tombado) segue simulado e desliza até assentar (pedido do dono, 05-10-2026)', 'decisão do dono')
  ),
  restituicao: faixa(0.1, 0.4, fonte('estimativa', 'plástico e borracha contra a tigela')),
  // claude---(ponta-johnson) anguloTransicaoFlat aposentado: a transição face → borda da ponta plana sai da elasticidade
  // abaixo (k = (4/3)·E*·a³, punção plana inclinada; src/content/rigidez-ponta.ts)
  lancadorRpm: arcade.lancador.rpmMax, // claude---(catalogo) a fonte de verdade é data/arcade.ts (faixaRpm 4000–5500, WBO)
  materiais,
  madeira,
  mesa,
  elasticidade,
  contatoMacio: {
    // claude---(f2b-ligar) desligado por padrão (decisão do coordenador, rodada 3): com o especulativo rígido em s/h a
    // borracha para na superfície antes de comprimir, e a mola não muda o choque (docs/superpowers/plans/2026-10-02-f2b-ligar.md)
    ligado: false,
    vReferencia: faixa(0.5, 2, fonte('estimativa', 'velocidade relativa normal de um choque típico bey × bey')),
    massaReferencia: faixa(
      0.005, 0.02, fonte('estimativa', 'massa efetiva normal no ponto do choque bey × bey', 'massa reduzida ~20 g; o braço do ponto baixa (spec F2b §2)')
    ),
    raioBorracha: faixaMm(3, 10, fonte('estimativa', 'raio local da borracha da roda', 'medir na malha, junto com a espessura')),
  },
});
