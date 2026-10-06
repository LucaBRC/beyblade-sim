// claude---(dados-slice)
import { estadio, faixa, faixaMm, fonte, mm, num } from '../../src/content/autoria.ts';

const ESCOAMENTO_PLASTICO = faixa(0.05, 0.5, fonte('estimativa', 'plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza'));

// claude---(integra-assets) o contato do BB-10 (piso de plástico) é o mesmo dos estádios do acervo (estadio-*.ts)
export const CONTATO_BB10 = {
    metal: {
      atrito: faixa(0.02, 0.45, fonte('design', 'arcade: borda desliza; real aço × ABS 0,2–0,45')),
      restituicao: faixa(0.3, 0.6, fonte('literatura', 'aço × ABS/POM')), escoamento: ESCOAMENTO_PLASTICO
    },
    plastico: {
      atrito: faixa(0.02, 0.5, fonte('design', 'arcade: borda desliza; real ABS × ABS 0,25–0,5')),
      restituicao: faixa(0.3, 0.6, fonte('estimativa', 'plástico duro contra plástico duro')), escoamento: ESCOAMENTO_PLASTICO
    },
    borracha: {
      atrito: faixa(0.05, 1.2, fonte('design', 'arcade: borda desliza; real borracha × plástico 0,6–1,2')),
      restituicao: faixa(0.1, 0.4, fonte('estimativa', 'borracha amortece o impacto'))
    },
};

export default estadio({
  id: 'bb10',
  nome: 'BB-10 Attack Type',
  alturas: 'bb10',
  // claude---(estadio-real) o dump está em mm reais (peças conferidas); sem fator de escala. O 34 cm da wiki não tem método.
  escala: num(1.0, fonte('dump-3ds', 'bb_1', 'dump em mm reais; ver pipeline/alturas-bb10.ts')),
  // claude---(estadio-real) o raio de fora = face de fora da parede, medida no mapa de altura, + esta margem.
  // Arcade: o valor anterior (raioFora fixo de 185 mm) era 6,4 mm além da parede de 178,6 mm; o meio da faixa mantém isso
  margemFora: faixaMm(2.8, 10, fonte('design', 'arcade: margem além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // claude---(estadio-real) Tornado Ridge: o mapa do dump não a traz. Padrões (2,12 mm; flancos de 2,5 e 17 mm) em data/tuning/crista-bb10.ts
  crista: {
    raio: mm(125, fonte('fandom', 'Beystadium Attack Type', 'Tornado Ridge de 25 cm de diâmetro')),
    altura: faixaMm(
      1.5, 3,
      fonte('design', 'worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums', '2,12 mm; só o resumo da busca confirmou, o tópico não foi lido')
    ),
    // claude---(crista-ressalto) ressalto (Beywiki: foto e diagrama): subida curta por dentro, descida longa por fora; nada mede a forma
    flancoDentro: faixaMm(2.2, 3, fonte('design', 'Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta', 'medido: 1,5 mm → normal.y 0,36 no fatos-contato')),
    flancoFora: faixaMm(
      11.4, 20,
      fonte(
        'design', 'conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação)',
        '1,5·2,12/0,28 = 11,4 mm; padrão 17 mm, margem para não virar platô'
      )
    ),
  },
  // claude---(bacia-bb10) rebaixo central: a malha do dump achatou o centro num disco plano (11,36 mm até r ≈ 91 mm), onde um bey
  // parado fica em equilíbrio em qualquer ponto. O real é tigela moldada ("undisturbed center": sem gimmick, não nivelado).
  // Forma Δ = −D·(1 − (r/R)²)² (src/content/bacia.ts); padrão = meio das faixas (R 110, D 3,4 mm: centro em 7,96 mm,
  // inclinação 0 no centro, pico de 2,7° em r = 64 mm, média de 2,5° em r = 50–90 mm, 1,7° ao chegar na rampa)
  bacia: {
    raioDisco: mm(95, fonte('dump-3ds', 'bb_1', 'plano até r ≈ 91 mm; a rampa de 10,6° prolongada corta o plano em 95,1 mm (src/tools/diag/bacia/perfil.ts)')),
    raio: faixaMm(100, 120, fonte('design', 'nenhuma fonte mede a tigela do BB-10', 'R ≥ disco + 5 mm: o rebaixo ainda inclina ~1° ou mais ao chegar na rampa (sem anel plano); R ≤ 120 < início da crista (122,5 mm): a Tornado Ridge fica como está')),
    profundidade: faixaMm(1.5, 5.3, fonte('design', 'nenhuma fonte mede a profundidade', 'inclinação média em r = 50–90 mm de 1° a 4° em toda a faixa de R: média = D·[(1 − (50/R)²)² − (1 − (90/R)²)²]/40, ≈ 0,0123·D (R 120) a 0,0132·D (R 100); D 1,5 → 1,06°, D 5,3 → 3,99°')),
  },
  // claude---(arena-contato) contorno do bey contra a tigela de plástico. Arcade: o atrito desce abaixo do
  // real (aço × ABS ~0,2–0,45; borracha ~0,6–1,2) para a roda deslizar na rampa em vez de rolar nela e
  // disparar o bey; a calibração escolhe dentro da faixa
  // claude---(restituicao-velocidade) a tigela é de plástico: o escoamento é o dele
  contato: CONTATO_BB10, // claude---(integra-assets)
});
