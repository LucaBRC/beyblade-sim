// claude---(dados-slice)
import { estadio, faixa, faixaMm, fonte, mm, num } from '../../src/content/autoria.ts';

const ESCOAMENTO_PLASTICO = faixa(0.05, 0.5, fonte('estimativa', 'plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza'));

export default estadio({
  id: 'bb10',
  nome: 'BB-10 Attack Type',
  alturas: 'bb10',
  // claude---(estadio-real) o fator dump → medida real (0,9516: parede externa de 357,3 mm → 340 mm da Fandom) já está no
  // pipeline (bb10.alturas.gerado.ts, fatorEscala). Aqui fica 1,0 para não aplicar duas vezes.
  escala: num(1.0, fonte('dump-3ds', 'bb_1', 'a grade gerada já está em medida real; ver fatorEscala no gerado')),
  // claude---(estadio-real) o raio de fora = face de fora da parede, medida no mapa de altura, + esta margem.
  // Arcade: o valor anterior (raioFora fixo de 185 mm) era 6,4 mm além da parede de 178,6 mm; o meio da faixa mantém isso
  margemFora: faixaMm(2.8, 10, fonte('design', 'arcade: margem além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // claude---(estadio-real) Tornado Ridge: o mapa do dump não a traz. Padrões (2,12 mm e 6 mm) em data/tuning/crista-bb10.ts
  crista: {
    raio: mm(125, fonte('fandom', 'Beystadium Attack Type', 'Tornado Ridge de 25 cm de diâmetro')),
    altura: faixaMm(1.5, 3, fonte('design', 'worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums', '2,12 mm; só o resumo da busca confirmou, o tópico não foi lido')),
    // perfil (cosseno elevado) e largura são suposição: a seção da crista não foi achada; faixa centrada em 6 mm
    largura: faixaMm(3, 9, fonte('design', 'suposição: seção da crista sem fonte', 'cosseno elevado; largura de base em torno de 6 mm')),
  },
  // claude---(arena-contato) contorno do bey contra a tigela de plástico. Arcade: o atrito desce abaixo do
  // real (aço × ABS ~0,2–0,45; borracha ~0,6–1,2) para a roda deslizar na rampa em vez de rolar nela e
  // disparar o bey; a calibração escolhe dentro da faixa
  // claude---(restituicao-velocidade) a tigela é de plástico: o escoamento é o dele
  contato: {
    metal: { atrito: faixa(0.02, 0.45, fonte('design', 'arcade: borda desliza; real aço × ABS 0,2–0,45')), restituicao: faixa(0.3, 0.6, fonte('literatura', 'aço × ABS/POM')), escoamento: ESCOAMENTO_PLASTICO },
    plastico: { atrito: faixa(0.02, 0.5, fonte('design', 'arcade: borda desliza; real ABS × ABS 0,25–0,5')), restituicao: faixa(0.3, 0.6, fonte('estimativa', 'plástico duro contra plástico duro')), escoamento: ESCOAMENTO_PLASTICO },
    borracha: { atrito: faixa(0.05, 1.2, fonte('design', 'arcade: borda desliza; real borracha × plástico 0,6–1,2')), restituicao: faixa(0.1, 0.4, fonte('estimativa', 'borracha amortece o impacto')) },
  },
});
