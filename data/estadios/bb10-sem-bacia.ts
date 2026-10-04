// claude---(bb10-variantes) O BB-10 como era até 03-10-2026 às 23h: sem o rebaixo central (a bacia de e92acfb), com o centro plano
// do dump. Pedido do dono (04-10-2026): ver o estádio com e sem a inclinação nova lado a lado (tecla E). Tudo o mais é o bb10.ts.
import { estadio, faixaMm, fonte, mm, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

export default estadio({
  id: 'bb10-sem-bacia',
  nome: 'BB-10 sem a bacia (até 03-10)',
  alturas: 'bb10',
  // claude---(estadio-real) o dump está em mm reais (peças conferidas); sem fator de escala. O 34 cm da wiki não tem método.
  escala: num(1.0, fonte('dump-3ds', 'bb_1', 'dump em mm reais; ver pipeline/alturas-bb10.ts')),
  // claude---(estadio-real) o raio de fora = face de fora da parede, medida no mapa de altura, + esta margem.
  // Arcade: o valor anterior (raioFora fixo de 185 mm) era 6,4 mm além da parede de 178,6 mm; o meio da faixa mantém isso
  margemFora: faixaMm(2.8, 10, fonte('design', 'arcade: margem além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // claude---(estadio-real) Tornado Ridge: o mapa do dump não a traz. Padrões (2,12 mm; flancos de 2,5 e 17 mm) em data/tuning/crista-bb10.ts
  crista: {
    raio: mm(125, fonte('fandom', 'Beystadium Attack Type', 'Tornado Ridge de 25 cm de diâmetro')),
    altura: faixaMm(1.5, 3, fonte('design', 'worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums', '2,12 mm; só o resumo da busca confirmou, o tópico não foi lido')),
    // claude---(crista-ressalto) ressalto (Beywiki: foto e diagrama): subida curta por dentro, descida longa por fora; nada mede a forma
    flancoDentro: faixaMm(2.2, 3, fonte('design', 'Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta', 'medido: 1,5 mm → normal.y 0,36 no fatos-contato')),
    flancoFora: faixaMm(11.4, 20, fonte('design', 'conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação)', '1,5·2,12/0,28 = 11,4 mm; padrão 17 mm, margem para não virar platô')),
  },
  // claude---(arena-contato) contorno do bey contra a tigela de plástico. Arcade: o atrito desce abaixo do
  // real (aço × ABS ~0,2–0,45; borracha ~0,6–1,2) para a roda deslizar na rampa em vez de rolar nela e
  // disparar o bey; a calibração escolhe dentro da faixa
  // claude---(restituicao-velocidade) a tigela é de plástico: o escoamento é o dele
  contato: CONTATO_BB10, // claude---(integra-assets)
});
