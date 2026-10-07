// claude---(a1-colunas)
// Unidade SI de cada campo do catálogo (saiu de parametros.ts pelo limite de 200 linhas).

/** Unidade SI por campo. Campo novo sem unidade aqui = erro (obriga a escolher). `1` = adimensional. */
const UNIDADES: Record<string, string> = {
  // claude---(crista-ressalto) claude---(integra-assets)
  massa: 'kg', raio: 'm', raioGiro: 'm', estabilidadeLivre: '1', altura: 'm', flancoDentro: 'm', flancoFora: 'm', alturaDaRoda: 'm', clearWheelSobARoda: 'm',
  trackSobARoda: 'm', faceSobARoda: 'm', margemFora: 'm',
  atritoApice: '1', raioGiroApice: 'm', anelRaio: 'm', anelFolga: 'm', anelAtrito: '1', anelRaioGiro: 'm', anelCorrecaoMaxima: 'm/s',
  pontaCsComposta: '0/1', // claude---(ray-striker)
  atrito: '1', restituicao: '1', escoamento: 'm/s', arFormato: '1', contatoBolaExato: '0/1', choqueSemQuiqueEspeculativo: '0/1',
  choqueFechamentoGeometrico: '0/1', correcaoChaoMaxima: 'm/s', normalGradienteExato: '0/1', arSoNoEixo: '0/1', choqueNormalLimitada: '0/1',
  choqueTangenteMax: '1', choqueNormalPorForca: '0/1', choqueQuiqueGeometrico: '0/1', choqueVelocidadeForte: 'm/s', cristaSegura: '0/1',
  cristaSeguraVelocidade: 'm/s', paradoSegue: '0/1', escala: '1', escalaAltura: '1',
  // claude---(atributos-tipo) claude---(arcade-regras) claude---(ponta-johnson) sem anguloTransicaoFlat; claude---(arcade-choque) forca, ar;
  // claude---(arcade-feel) firmeza claude---(ima-centro) aceleracao, inicio
  // claude---(opcoes-j) sem conservar, folga, handicapMassa, a fórmula por tipo e soPrimeiro
  // claude---(arcade-status) modelo claude---(lancamento-forca) for
  lancadorRpm: 'rad/s', forcaMin: '1', forcaMax: '1', forcaJogador: '1', forca: 'N', aceleracao: 'm/s²', inicio: '1', ar: '1', ponta: '1', pancada: '1',
  parede: '1', modelo: '0/1/2', notaK: '1/nota', /* claude---(atributos-v3) */ recuo: '1', inclinacao: '1', elastico: '1/s',
  tetoElastico: '1', /* claude---(balanceamento-v3) */ ganho: '1', pressao: '1', desgaste: '1', janela: 's',
  firmeza: '1/s', amortecimento: '1/s', tracao: '1', velocidade: '1', hp: '1', escalaDano: 'rad/s/(N·s)', tetoDano: '1', rampa: 's',
  pisoAtributo: '1', tetoAtributo: '1', empurraoTipo: '1', limiteMin: '1', limiteMax: '1', atkBase: '1', atkTopo: '1', defBase: '1', defTopo: '1', staBase: 's',
  staTopo: 's', pesoSmash: '1', pesoRedonda: '1', pesoForma: '1', pesoBorracha: '1',
  medianaAtk: '1', escalaAtk: '1',
  medianaDef: '1', escalaDef: '1', medianaSta: 's', escalaSta: 's', staRelativa: '1' /* claude---(sta-relativa) */, familia: '1' /* claude---(busca-familia) */,
  teto: '1' /* claude---(teto-devolucao) */, coiceBase: '1', coiceRearme: 'passos', coiceVmin: 'm/s' /* claude---(coice-base) */,
  fRef: 'N', muRef: 'kg', vRef: 'm/s', fMax: 'N', fAbertura: 'N', aberturaS: 's', // claude---(atributos-v4)
  kD: '1', piso: '0/1', fMin: 'N', notaKSta: '1/nota', kE: '1', kR: '1', gMax: '1', // claude---(atributos-v4) o T3, o piso, o T5 e o T2
  // claude---(investida-guiada) claude---(cpu-esperta) claude---(batalha-serie-relogio) claude---(batalha-ativa)
  inicial: '1', enchePorSegundo: '1/s', porBatida: '1', custo: '1', duracao: 's', impulso: 'm/s', custoGiro: '1', ataque: '1', defesa: '1', coice: '1',
  devolve: '1', giroPonta: '1', perfeitoS: 's', perfeitoMult: '1', previsao: 's', puxada: '1', velocidadeMax: 'm/s', afastar: '1', bordaFracao: '1',
  puxadaCentro: '1', cadencia: 's', alcance: 'm', perdendo: '1', pBloqueio: '1', erroLeitura: '1', cedeS: 's', ligado: '0/1',
  tetoChoque: '1', preparacaoS: 's', recuperacaoS: 's', recuperacaoErroS: 's', recuperacaoAtrito: '1', recuperacaoDefesa: '1', recuperacaoErroDefesa: '1',
  nivel: '1', reacaoFacil: 's', reacaoMedio: 's', reacaoDificil: 's', erroFacil: '1', erroMedio: '1', erroDificil: '1', velRapida: 'm/s', velLenta: 'm/s',
  teleguiada: '0/1', guiaCadaS: 's', guiaAceleracao: 'm/s²', vazia: '0/1', duasFases: '0/1', travaS: 's', coneCos: '1', toqueCusto: '1', toqueSen: '1',
  statusGolpe: '0/1', statusK: '1', statusPrepS: 's', cadaS: 's', giroMin: '1', serie: '0/1', relogioS: 's', folgaGiro: '1',
  // claude---(gameplay-v2) ligado: toggle; claude---(ponta-johnson) sem anguloTransicaoFlat; claude---(arcade-choque) forca, ar; claude---(arcade-feel) firmeza
  // claude---(controles-manuais) os golpes manuais
  pontosRingOut: 'pontos', pontosSleepOut: 'pontos', pontosParaVencer: 'pontos',
  // claude---(leva-efeitos-sons) toggles dos efeitos e dos sons do 3DS; claude---(leva-lancador-cenario) escolha do cenário claude---(f2b-ligar) contato macio;
  // claude---(pos-rodada) mesa
  E: 'Pa', escolha: '0 a 7', nu: '1', vReferencia: 'm/s', massaReferencia: 'kg', raioBorracha: 'm', largura: 'm', profundidade: 'm', queda: 'm', efeitos: '0/1',
  efeito: '0 a 20', cameraOrbital: '0/1', // claude---(ux-efeitos)
  banco: '0 ou 1', // claude---(sfx-bonitos) o banco de sons: 0 = os de hoje, 1 = o banco CC0
  sons: '0/1', paleta: '1 a 3', comparacao3d: '0/1', variacoes: '0/1', // claude---(selecao-c-padrao) claude---(comparacao-3d) claude---(variacoes-grade)
};
export function unidadeDe(campo: string): string {
  const u = UNIDADES[campo];
  if (u === undefined) throw new Error(`catálogo: campo '${campo}' sem unidade em UNIDADES (src/content/parametros-unidades.ts)`);
  return u;
}
