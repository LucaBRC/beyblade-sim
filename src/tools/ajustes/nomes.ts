// claude---(ajustes)
// Nome legível, contexto (o grupo da aba) e descrição de cada chave do catálogo. Puro.
// Ordem: o texto revisado da janela J (painel-arcade/textos.ts) ganha; senão o nome sai dos trechos da chave
// (SEGMENTOS) e a descrição do último campo (DESCRICOES). O que faltar mostra "sem descrição ainda" e a fonte.
import { SEM_DESCRICAO, TEXTOS } from '../painel-arcade/textos.ts';

/** Nomes do jogo que a janela conhece (bey, ponta, laboratório): id → nome. */
export type NomesDoJogo = (tipo: 'bey' | 'ponta' | 'lab' | 'peca', id: string) => string | undefined;

const SEGMENTOS: Readonly<Record<string, string>> = {
  alturaDaRoda: 'altura da roda', modos: 'modo', ub: 'UB', frameLivre: 'frame livre', raioGiro: 'raio de giro',
  estabilidadeLivre: 'bônus de estabilidade (design)',
  fundo4d: 'fundo 4D', contornoAcimaDe: 'contorno acima de',
  abaixoDe: 'abaixo de', variantes: 'variante', s2d: 'S²D', s: 'S', massaReferencia: 'massa de referência',
  raioBorracha: 'raio da borracha', vReferencia: 'velocidade de referência', E: 'módulo de Young (E)', nu: 'Poisson (ν)',
  restituicao: 'restituição', flancoDentro: 'flanco de dentro', flancoFora: 'flanco de fora', margemFora: 'margem de fora',
  cristas: 'crista', numero: 'número', inclinacao: 'inclinação', concordancia: 'concordância', raioDisco: 'raio do disco',
  raioPiso: 'raio do piso', entalhes: 'entalhe', angulo: 'ângulo', arFormato: 'formato do ar', pontosParaVencer: 'pontos para vencer',
  pontosRingOut: 'pontos por ring out', pontosSleepOut: 'pontos por sleep out', deslizamentoMinimoMs: 'deslizamento mínimo',
  forcaEstadio: 'força no estádio', impulsoBeyBey: 'impulso bey × bey', medio: 'médio', fortissimo: 'fortíssimo',
  // claude---(ima-centro)
  plastico: 'plástico', imaCentro: 'ímã do centro', ligado: 'ligado (0 desliga, 1 liga)', aceleracao: 'aceleração na parede', inicio: 'início (fração do raio)',
  lancador: 'lançador', forcaMin: 'puxão mais fraco', forcaMax: 'puxão mais forte', forcaJogador: 'força do jogador',
  lancadorRpm: 'rpm do lançador',
};

const DESCRICOES: Readonly<Record<string, string>> = {
  atrito: 'Coeficiente de atrito do contato (sem unidade). Mais alto: agarra mais, anda mais e gasta mais giro.',
  raio: 'Raio onde a peça toca: na ponta, a largura do contato com o chão. Mais larga anda mais e gasta mais giro.',
  raioGiro: 'Botão de jogo (fonte design) que mora na ponta: o braço do atrito que come o giro. Menor = a ponta gasta menos giro. É física: muda os replays e a física pura não o desliga.',
  estabilidadeLivre: 'Só de design, não é física: bônus de estabilidade (E) do v3 da antiga ponta solta (ES, EDS, EWD, BD).',
  massa: 'Massa medida da peça (publicada). Medida única: fica só para leitura.',
  altura: 'Altura medida ou, na crista e na parede, a altura do ressalto.',
  alturaDaRoda: 'Altura da roda acima do chão: decide quem bate por cima e quem bate por baixo.',
  frameLivre: 'Quanto o frame do modo gira solto em relação à roda.',
  abaixoDe: 'Abaixo deste giro a ponta troca para a próxima forma (a F:D vira borracha; o UB vira S²D e depois S).',
  contornoAcimaDe: 'Altura acima da qual o contorno da ponta 4D conta como roda.',
  restituicao: 'Quanto da velocidade de aproximação volta depois do choque: 0 gruda, 1 quica tudo.',
  escoamento: 'Velocidade de aproximação a partir da qual o choque perde mais energia (o material escoa).',
  E: 'Módulo de elasticidade do material, usado pelo contato macio.',
  nu: 'Coeficiente de Poisson do material, usado pelo contato macio.',
  vReferencia: 'Choque de referência do contato macio: a velocidade.', massaReferencia: 'Choque de referência do contato macio: a massa.',
  raioBorracha: 'Raio de curvatura da borracha no contato macio.',
  arFormato: 'Formato do arrasto do ar no giro, calibrado pelos tempos reais de giro (npm run calibrar).',
  // claude---(wd-crista) claude---(padroes-dono)
  contatoBolaExato:
    '1 liga o contato exato da ponta bola (WD, B) com o relevo, que evita o salto na Tornado Ridge; 0 volta ao modelo antigo (plano sob o centro). Padrão 1.',
  // claude---(ray-striker)
  pontaCsComposta: '1 liga a ponta composta da CS (ápice de plástico e anel de borracha que toca só acima de ~12,7° de inclinação); 0 é a CS de sempre.',
  flancoDentro: 'Largura da subida da crista, do lado de dentro. Mais curta = subida mais íngreme.',
  flancoFora: 'Largura da descida da crista, do lado de fora.',
  margemFora: 'Folga além da borda antes de contar ring out.',
  // claude---(soleira-ajuste)
  soleira: 'Degrau na boca dos bolsos, em mm (só no estádio Arena; troque com a tecla E): mais alto segura o bey dentro; 0 deixa o bolso aberto.',
  escala: 'Escala do mapa do estádio (medida do arquivo do jogo).',
  escalaAltura: 'Fator só das alturas do estádio (rampa mais íngreme sem mudar o diâmetro).', // claude---(estadios-ajuste)
  largura: 'Largura (da crista, das aberturas ou dos blocos da parede).', fase: 'Ângulo onde começa a primeira abertura ou bloco.',
  numero: 'Quantas aberturas ou blocos a parede tem (número cru: só leitura).', espessura: 'Espessura da parede.',
  inclinacao: 'Inclinação (do piso ou da face da parede).', concordancia: 'Raio da curva que liga o piso à parede.',
  raioDisco: 'Raio do disco plano no meio do piso.', raioPiso: 'Raio do piso até a parede.',
  subida: 'Largura da subida da crista.', descida: 'Largura da descida da crista.',
  angulo: 'Onde fica o entalhe da crista.', borda: 'Largura da borda do entalhe.',
  pontosParaVencer: 'Pontos para vencer a partida (regra WBO). Número cru.', pontosRingOut: 'Pontos por ring out (regra WBO). Número cru.',
  pontosSleepOut: 'Pontos por sleep out (regra WBO). Número cru.',
  deslizamentoMinimoMs: 'Deslizamento mínimo para o VFX contar raspão (medido em 40 duelos).',
  leve: 'Limiar do nível leve do VFX (percentil de 40 duelos).', medio: 'Limiar do nível médio do VFX (percentil de 40 duelos).',
  forte: 'Limiar do nível forte do VFX (percentil de 40 duelos).', fortissimo: 'Limiar do nível fortíssimo do VFX (percentil de 40 duelos).',
  forcaMin: 'Fração do giro máximo no puxão mais fraco (só vale com o toggle "Força do lançamento" ligado).', // claude---(lancamento-forca)
  forcaMax: 'Fração do giro máximo no puxão mais forte (só vale com o toggle "Força do lançamento" ligado).', // claude---(lancamento-forca)
  // claude---(lancamento-forca)
  forcaJogador:
    'A força do seu lançamento (fração do giro máximo, presa entre o puxão mais fraco e o mais forte). Só vale com o toggle "Força do lançamento" ligado.',
};

const PARES: Readonly<Record<string, string>> = { metal: 'metal', plastico: 'plástico', borracha: 'borracha' };
const par = (p: string): string => p.split('-').map((m) => PARES[m] ?? m).join(' × ');
const maiuscula = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const camelo = (s: string): string => s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

/** Trechos da chave → texto: `crista.altura` → "Crista · altura"; `cristas.0.largura` → "Crista 1 · largura". */
export function legivel(trechos: readonly string[]): string {
  const partes: string[] = [];
  for (const t of trechos) {
    if (/^\d+$/.test(t) && partes.length > 0) partes[partes.length - 1] += ` ${Number(t) + 1}`;
    else partes.push(SEGMENTOS[t] ?? (PARES[t] ? PARES[t]! : camelo(t)));
  }
  return maiuscula(partes.join(' · '));
}

const PECAS: Readonly<Record<string, string>> = { faces: 'face', clearWheels: 'clear wheel', metalWheels: 'metal wheel', tracks: 'track' };
const ARCADE: Readonly<Record<string, string>> = {
  imaCentro: 'Ímã do centro', choque: 'Choque', giro: 'Giro', estabilidade: 'Estabilidade', ponta: 'Ponta', jogo: 'Ritmo', lancador: 'Lançador'
};

/** Contexto (o grupo da aba) e o nome curto do item, a partir da chave. */
export function nomear(chave: string, nomes: NomesDoJogo): { contexto: string; nome: string } {
  const s = chave.split('.');
  const [a = '', b = ''] = s;
  const texto = TEXTOS[chave];
  if (a === 'tips') return { contexto: `Ponta ${nomes('ponta', b) ?? b.toUpperCase()}`, nome: legivel(s.slice(2)) };
  if (PECAS[a]) {
    const peca = nomes('peca', `${a}:${b}`) ?? `${maiuscula(PECAS[a]!)} ${b}`;
    return { contexto: 'Peças (medidas publicadas)', nome: `${peca} · ${legivel(s.slice(2)).toLowerCase()}` };
  }
  if (a === 'estadios') return { contexto: b === 'bb10' ? 'BB-10' : nomes('lab', b) ?? b, nome: legivel(s.slice(2)) };
  if (a === 'fisica' && b === 'materiais') return {
    contexto: 'Materiais (pares)', nome: `${maiuscula(par(s[2] ?? ''))} · ${legivel(s.slice(3)).toLowerCase()}`
  };
  if (a === 'fisica' && b === 'elasticidade') return {
    contexto: 'Elasticidade (contato macio)', nome: `${maiuscula(PARES[s[2] ?? ''] ?? s[2] ?? '')} · ${legivel(s.slice(3))}`
  };
  if (a === 'fisica' && b === 'contatoMacio') return { contexto: 'Contato macio (desligado em data/fisica.ts)', nome: legivel(s.slice(2)) };
  if (a === 'fisica') return { contexto: chave === 'fisica.lancadorRpm' ? 'Lançador e ritmo' : 'Física geral', nome: texto?.nome ?? legivel(s.slice(1)) };
  if (a === 'arcade') return { contexto: b === 'jogo' ? 'Lançador e ritmo' : ARCADE[b] ?? legivel([b]), nome: texto?.nome ?? legivel(s.slice(2)) };
  if (a === 'regras') return { contexto: 'Regras (WBO)', nome: legivel(s.slice(1)) };
  if (a === 'vfx') return { contexto: 'Limiares do VFX (medidos)', nome: legivel(s.slice(1)) };
  // bey: uma seção por campo (todas as alturas da roda juntas), o nome do bey no cartão
  const bey = nomes('bey', a);
  if (!bey) return { contexto: 'Outros', nome: legivel(s) };
  if (b === 'modos') return { contexto: 'Modos (tecla K)', nome: `${bey} · ${legivel(s.slice(2))}` };
  return { contexto: legivel(s.slice(1)), nome: bey };
}

// claude---(ima-centro) texto por chave inteira quando o último campo já existe em outro assunto (vReferencia é do contato macio)
const DESCRICAO_DA_CHAVE: Readonly<Record<string, string>> = {
  'arcade.choque.soPrimeiro': 'Teto só no 1º choque: 0 = o teto de força vale em todo choque, o jogo de antes; 1 = vale só no 1º choque de cada par e depois o empurrão segue a velocidade real. Só vira padrão depois que você testar e aprovar.', // claude---(teto-primeiro-choque)
  'arcade.imaCentro.ligado':
    'Liga o ímã do centro (queixa do L-Drago correndo na borda): 0 = desligado, o jogo de antes; 1 = ligado. Só vira padrão depois que você testar e aprovar.',
  'arcade.imaCentro.aceleracao': 'Puxão para o centro (m/s²) com o bey na parede e sem correr em volta. Cresce com o quadrado da distância além do início.',
  'arcade.imaCentro.inicio': 'Fração do raio do estádio onde o ímã começa: de lá para o centro não há força, então quem luta no meio não é freado.',
  'arcade.imaCentro.vReferencia': 'Velocidade em volta do centro (m/s) que dobra o puxão do ímã: segura quem corre colado na borda sem frear quem está parado.',
};

/** A descrição: o texto revisado da J, senão a do último campo, senão "sem descrição ainda". */
export function descrever(chave: string): string {
  const t = TEXTOS[chave];
  if (t) return t.descricao;
  if (DESCRICAO_DA_CHAVE[chave]) return DESCRICAO_DA_CHAVE[chave]!; // claude---(ima-centro)
  return DESCRICOES[chave.slice(chave.lastIndexOf('.') + 1)] ?? SEM_DESCRICAO;
}
